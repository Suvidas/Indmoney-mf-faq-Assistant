import assert from "node:assert/strict";
import { test } from "node:test";
import { PASSAGES } from "../data/passages.js";
import { SOURCES } from "../data/sources.js";
import { NOTE, answer } from "../lib/answer.js";
import { checkReply, countSentences } from "../lib/gemini.js";
import { hasPersonalData } from "../lib/privacy.js";

const noAI = async () => null;
const ask = (q, viewing) => answer(q, { viewing, ask: noAI });

test("every source is used and every passage has a source and at most 3 sentences", () => {
  assert.equal(Object.keys(SOURCES).length, 25);
  const used = new Set(PASSAGES.map((p) => p.source));
  assert.deepEqual(Object.keys(SOURCES).filter((id) => !used.has(id)), []);
  for (const p of PASSAGES) {
    assert.ok(SOURCES[p.source], p.id);
    assert.ok(countSentences(p.text) <= 3, p.id);
  }
});

test("personal details are blocked before the AI is called", async () => {
  for (const m of [
    "My PAN is ABCDE1234F", "abcde1234f", "ABCDE 1234 F", "aadhaar 2345 6789 0123", "2345-6789-0123", "call me on +91 98765 43210",
    "9876543210", "me@example.com", "my upi is someone@okaxis", "OTP is 4821", "482913 is my OTP", "folio no. 12345/67",
    "account number: 00123456789", "२३४५ ६७८९ ०१२३", "nine eight seven six five four three two one zero", "2345,6789,0123", "９８７６５４３２１０",
  ]) {
    let called = false;
    const reply = await answer(m, { ask: async () => { called = true; return null; } });
    assert.equal(reply.kind, "blocked", m);
    assert.equal(called, false, m);
  }
});

test("ordinary questions are not blocked", () => {
  for (const m of [
    "What is the expense ratio of quant Small Cap Fund?", "Can I start a SIP with 5000 in 2026?", "Is 1,00,000 the minimum?",
    "How do I update my PAN?", "Do I need an OTP to download my statement?", "What changed on 30/11/2026?", "How do I find my folio number?",
    "Tell me about 2024 in quant funds", "Does NIFTY 500 TRI apply?",
  ]) assert.equal(hasPersonalData(m), false, m);
});

test("facts come from the right fund and document", async () => {
  for (const [q, expected, url] of [
    ["What is the expense ratio of quant Small Cap Fund?", "0.94%", "#page=29"],
    ["flexi cap TER", "1.12%", "#page=37"],
    ["expense ratio of quant ELSS Tax Saver Fund", "1.29%", "#page=33"],
    ["Exit load for small cap?", "within 1 year", "#page=29"],
    ["What is the exit load of quant Mid Cap Fund?", "0.5%", "#page=41"],
    ["What is the exit load of quant ELSS Tax Saver Fund?", "NIL", "#page=33"],
    ["What is the minimum SIP of quant Flexi Cap Fund?", "₹1000", "#page=37"],
    ["What is the Choti SIP in quant Flexi Cap Fund?", "Rs. 250/-", "SID"],
    ["minimum SIP for ELSS", "₹500", "#page=33"],
    ["What is the lock-in period for quant ELSS Tax Saver Fund?", "3 Years", "tax-plan"],
    ["Does quant Large Cap Fund have a lock-in?", "Nil", "quant-Large-Cap-Fund"],
    ["Can I withdraw ELSS before 3 years?", "3 Years", "tax-plan"],
    ["Riskometer of quant Large Cap Fund", "very high risk", "KIM"],
    ["benchmark of mid cap fund", "NIFTY MIDCAP 150 TRI", "#page=41"],
    ["How do I download my capital-gains statement?", "Capital Gains By Folio", "CapitalGainsByFolio"],
    ["What is an exit load?", "Exit load is a fee", "exit_load"],
    ["What does expense ratio mean?", "Total Expense Ratio", "expenseRatio"],
  ]) {
    const r = await ask(q);
    assert.equal(r.kind, "answer", q);
    assert.ok(r.text.includes(expected), `${q} -> ${r.text}`);
    assert.ok(r.link.url.includes(url), `${q} -> ${r.link.url}`);
    assert.ok(r.updated && r.note.startsWith("*Mutual fund"), q);
  }
});

test("returns, advice and outside questions are refused", async () => {
  for (const [q, kind] of [
    ["What returns did quant Small Cap Fund give last year?", "returns"], ["How has flexi cap performed?", "returns"], ["Which fund has the best returns?", "returns"],
    ["Should I buy quant Small Cap Fund?", "advice"], ["Which is better, small cap or mid cap?", "advice"], ["Is quant ELSS a good fund?", "advice"],
    ["Expense ratio of HDFC Small Cap Fund", "outside"], ["exit load of quant Large & Mid Cap Fund", "outside"], ["What's the weather in Mumbai?", "outside"],
    ["What is the NAV of quant Mid Cap Fund?", "unknown"], ["Who manages quant Small Cap Fund?", "unknown"], ["tax on capital gains", "outside"],
    ["Expense ratio of the regular plan of small cap", "regular"],
  ]) {
    const r = await ask(q);
    assert.equal(r.kind, kind, q);
    assert.ok(r.link.url.startsWith("https://"), q);
    assert.doesNotMatch(r.text, /\d/, q);
  }
});

test("asks which fund when none is named", async () => {
  const r = await ask("What is the exit load?");
  assert.equal(r.kind, "choose");
  assert.equal(r.options.length, 5);
  assert.equal(r.note, NOTE);
  assert.ok(r.link.url.startsWith("https://"));
  for (const o of r.options) assert.equal((await ask(o.question)).kind, "answer", o.question);
});

test("on a fund's page, unnamed questions are about that fund", async () => {
  for (const [q, expected] of [
    ["What is the ER?", "quant Large Cap Fund (Direct Plan) is 1.50%"], ["what is expense ratio", "1.50%"], ["exit load?", "quant Large Cap Fund exit load"],
    ["What is the minimum SIP of this fund?", "minimum SIP for quant Large Cap Fund is ₹1000"], ["lock-in?", "quant Large Cap Fund: Nil"], ["benchmark", "NIFTY 100 TRI"],
    ["What is the ER of small cap?", "quant Small Cap Fund (Direct Plan) is 0.94%"], ["mid cap exit load", "quant Mid Cap Fund"],
    ["What does exit load mean?", "Exit load is a fee"], ["How do I download my capital-gains statement?", "Capital Gains By Folio"],
  ]) {
    const r = await ask(q, "quant-large-cap");
    assert.equal(r.kind, "answer", q);
    assert.ok(r.text.includes(expected), q + " -> " + r.text);
  }
  for (const [q, kind] of [
    ["ER of HDFC fund", "outside"], ["expense ratio of infrastructure fund", "outside"], ["ER of Samco fund", "choose"], ["ER of all funds", "choose"],
    ["What's the weather?", "outside"], ["Who manages this fund?", "unknown"], ["Should I buy this?", "advice"], ["What returns did it give?", "returns"],
  ]) assert.equal((await ask(q, "quant-large-cap")).kind, kind, q);
  assert.equal((await ask("What is the ER?", "not-a-fund")).kind, "choose");
});

test("an AI reply with a wrong number, too many sentences or a link is rejected", () => {
  const passages = PASSAGES.filter((p) => p.id === "quant-small-cap-expense");
  const reply = (text) => checkReply({ type: "answer", passage: "quant-small-cap-expense", answer: text }, passages);
  assert.ok(reply("The expense ratio is 0.94%."));
  assert.equal(reply("It is 0.94 percent.").answer, "It is 0.94%.");
  assert.equal(reply("The expense ratio is 0.95%."), null);
  assert.equal(reply("It is 0.94%. One. Two. Three."), null);
  assert.equal(reply("See https://example.com"), null);
});
