// Calls Gemini and checks what comes back. Every agent uses this.
// Free models. Each has its own limit, so the second one takes over when the first is busy.
const MODELS = ["gemini-3.5-flash-lite", "gemini-3.6-flash"];
const url = (model) => `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

// Returns Gemini's JSON reply, or null if there is no usable one.
export async function askGemini(instructions, prompt) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const request = {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: instructions }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: "application/json", thinkingConfig: { thinkingLevel: "minimal" } },
    }),
  };
  for (const model of MODELS) {
    try {
      const response = await fetch(url(model), { ...request, signal: AbortSignal.timeout(10000) });
      if (!response.ok) {
        console.error(model, "returned", response.status); // never log the question
        continue;
      }
      const data = await response.json();
      return JSON.parse(data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "");
    } catch (error) {
      console.error(model, "failed:", error.name);
    }
  }
  return null;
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
