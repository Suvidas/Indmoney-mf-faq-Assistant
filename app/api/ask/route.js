import { answer } from "../../../lib/master.js";

export async function POST(request) {
  const body = await request.json().catch(() => null);
  const question = typeof body?.question === "string" ? body.question.trim() : "";
  if (!question || question.length > 300) {
    return Response.json({ error: "Ask a question of up to 300 characters." }, { status: 400 });
  }
  const previous = typeof body.previous === "string" ? body.previous.slice(0, 300) : undefined;
  return Response.json(await answer(question, { viewing: body.viewing, chosen: body.chosen, previous }), { headers: { "Cache-Control": "no-store" } });
}
