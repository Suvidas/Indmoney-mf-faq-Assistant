import { answer } from "../../../lib/answer.js";

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const question = typeof body?.question === "string" ? body.question.trim() : "";
  if (!question || question.length > 300) {
    return Response.json({ error: "Ask a question of up to 300 characters." }, { status: 400 });
  }
  return Response.json(await answer(question, { viewing: body.viewing }), { headers: { "Cache-Control": "no-store" } });
}
