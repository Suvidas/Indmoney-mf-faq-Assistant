// Turns a question into a reply: privacy check, refusals, search, then Gemini.
import { FUNDS, findFund } from "../data/funds.js";
import { SOURCES } from "../data/sources.js";
import { askGemini } from "./gemini.js";
import { BLOCKED_MESSAGE, hasPersonalData } from "./privacy.js";
import { classify } from "./rules.js";
import { search, understand } from "./search.js";

export const NOTE =
  "*Mutual fund investments are subject to market risks, read all scheme-related documents carefully. This assistant shares facts only and does not provide investment advice.";

const link = (id, page) => ({ title: SOURCES[id].title, url: SOURCES[id].url + (page ? `#page=${page}` : "") });

const REFUSALS = {
  returns: { text: "I can't share or compare returns. You can find performance figures in the official factsheet.", link: link("factsheet") },
  advice: { text: "I can only share facts, so I can't say what to buy, sell or choose. AMFI's Investor Corner can help you learn how mutual funds work.", link: link("amfiInvestor") },
  outside: { text: `For now, I only cover these funds: ${FUNDS.map((f) => f.name).join(", ")}. For anything else about mutual funds, try AMFI's Investor Corner.`, link: link("amfiInvestor") },
  unknown: { text: "I don't have that detail. I can answer about the expense ratio, exit load, minimum SIP, lock-in, riskometer, benchmark and statements.", link: link("factsheet") },
  regular: { text: "I only cover the Direct plans of these schemes. Regular plan details are in the official factsheet.", link: link("factsheet") },
};

const refuse = (type) => ({ kind: type, ...REFUSALS[type], note: NOTE });

export async function answer(question, { viewing, ask = askGemini } = {}) {
  if (hasPersonalData(question)) return { kind: "blocked", text: BLOCKED_MESSAGE };

  const meaning = understand(question, findFund(viewing)?.id);
  const refusal = classify(question, meaning);
  if (refusal) return refuse(refusal);

  if (meaning.needsFund || meaning.funds.length > 1) {
    const ids = meaning.funds.length ? meaning.funds : FUNDS.map((f) => f.id);
    const label = meaning.label ?? (meaning.topics.includes("lockin") ? "lock-in period" : null);
    if (label) {
      return {
        kind: "choose",
        text: `Which fund's ${label} would you like?`,
        link: link("factsheet"),
        note: NOTE,
        options: ids.map((id) => ({ label: findFund(id).name, question: `What is the ${label} of ${findFund(id).name}?` })),
      };
    }
  }

  const aboutFund = meaning.onScreen ? /\b(fund|scheme|it|its)\b/i.test(question) : meaning.funds.length;
  const missing = aboutFund ? "unknown" : "outside";
  const passages = search(question, meaning);
  if (!passages.length) return refuse(missing);

  const reply = await ask(question, passages, meaning.onScreen ? findFund(viewing).name : null);
  if (reply && reply.type !== "answer") return refuse(reply.type === "outside" ? missing : reply.type);

  // No usable reply from Gemini: show the best official passage as it is.
  const passage = reply?.passage ?? passages[0];
  return {
    kind: "answer",
    text: reply?.answer ?? passage.text,
    link: link(passage.source, passage.page),
    updated: SOURCES[passage.source].date,
    note: NOTE,
    options: passage.related ? [{ label: passage.related, question: passage.related }] : undefined,
  };
}
