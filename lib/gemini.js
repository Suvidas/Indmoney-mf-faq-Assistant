// Calls Gemini and checks what comes back. Every agent uses this.
const MODEL = "gemini-3.5-flash-lite";
const URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

// Returns Gemini's JSON reply, or null if there is no usable one.
export async function askGemini(instructions, prompt) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  try {
    const response = await fetch(URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: instructions }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" },
      }),
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) {
      console.error("Gemini returned", response.status); // never log the question
      return null;
    }
    const data = await response.json();
    return JSON.parse(data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "");
  } catch (error) {
    console.error("Gemini request failed:", error.name);
    return null;
  }
}

export const countSentences = (text) =>
  text.replace(/\b(Rs|Re|No|etc|Ltd|Co|Cr|Mr|Ms|Mrs|Dr)\./g, "$1").split(/[.!?]+["')]*(?:\s+|$)/).filter((s) => s.trim()).length;

const numbers = (text) =>
  (text.replace(/(\d),(?=\d)/g, "$1").match(/\d+(?:\.\d+)?/g) ?? []).map((n) => n.replace(/^0+(?=\d)/, ""));

// Returns a checked { type, passage, answer }, or null if the answer can't be trusted.
export function checkReply(reply, passages) {
  if (["returns", "advice", "outside"].includes(reply?.type)) return { type: reply.type };
  const passage = passages.find((p) => p.id === reply?.passage);
  const answer = typeof reply?.answer === "string" ? reply.answer.trim().replace(/(\d) ?per ?cent\b/gi, "$1%") : "";
  if (reply?.type !== "answer" || !passage || !answer) return null;
  if (/\breturns?\b/i.test(answer) && /\d/.test(answer)) return { type: "returns" };
  const allowed = new Set(numbers(passage.text));
  if (!numbers(answer).every((n) => allowed.has(n))) return null;
  if (countSentences(answer) > 3 || /https?:|www\./i.test(answer)) return null;
  return { type: "answer", passage, answer };
}
