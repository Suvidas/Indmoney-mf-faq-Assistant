import assert from "node:assert/strict";
import { test } from "node:test";
import { KNOWLEDGE } from "../data/experts/index.js";
import { FUNDS } from "../data/funds.js";
import { PASSAGES } from "../data/passages.js";
import { SOURCES } from "../data/sources.js";
import { NOTE, answer } from "../lib/master.js";
import { checkReply, countSentences } from "../lib/gemini.js";
import { hasPersonalData } from "../lib/privacy.js";

const noAI = async () => null;
const ask = (q, viewing) => answer(q, { viewing, ai: noAI });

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
    const reply = await answer(m, { ai: async () => { called = true; return null; } });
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
    ["What is the tax saving fund lock in?", "3 Years", "tax-plan"],
    ["Can I withdraw ELSS before 3 years?", "3 Years", "tax-plan"],
    ["Riskometer of quant Large Cap Fund", "very high risk", "KIM"],
    ["benchmark of mid cap fund", "NIFTY MIDCAP 150 TRI", "#page=41"],
    ["How do I download my capital-gains statement?", "Capital Gains By Folio", "CapitalGainsByFolio"],
    ["What is the NAV of quant Mid Cap Fund?", "244.08", "#page=41"],
    ["Who manages quant Small Cap Fund?", "Sandeep Tandon", "#page=29"],
    ["top holdings of quant Large Cap Fund", "Jio Platforms Limited 9.29", "#page=49"],
    ["fund size of elss", "13,628.12 Cr", "#page=33"],
    ["When was quant Flexi Cap Fund launched?", "17 October 2008", "#page=37"],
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
    ["Should I buy quant Small Cap Fund?", "advice"], ["Which is better, small cap or mid cap?", "advice"], ["Is quant ELSS a good fund?", "advice"], ["Is this fund suitable for me?", "advice"],
    ["Expense ratio of HDFC Small Cap Fund", "outside"], ["exit load of quant Large & Mid Cap Fund", "outside"], ["What's the weather in Mumbai?", "outside"],
    ["tax on capital gains", "outside"],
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
  assert.equal(r.options.length, 6);
  assert.equal(r.note, NOTE);
  assert.ok(r.link.url.startsWith("https://"));
  for (const o of r.options) assert.equal((await answer(o.question, { chosen: o.fund, ai: noAI })).kind, "answer", o.question);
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
    ["ER of HDFC fund", "outside"], ["expense ratio of infrastructure fund", "outside"], ["ER of Samco fund", "choose"], ["ER of all funds", "answer"],
    ["Who is the fund manager?", "answer"], ["What is the fund size?", "answer"], ["Does it hold ICICI?", "answer"], ["zebra crossing colour", "unknown"], ["Should I buy this?", "advice"], ["What returns did it give?", "returns"],
  ]) assert.equal((await ask(q, "quant-large-cap")).kind, kind, q);
  assert.equal((await ask("What is the ER?", "not-a-fund")).kind, "choose");
});

test("the master sends each question to the right expert, who sees only its own fund", async () => {
  const consulted = async (q, options) => {
    const seen = [];
    await answer(q, { ...options, ai: async (instructions, prompt) => { seen.push({ instructions, prompt }); return null; } });
    return seen.filter((s) => /the expert on/.test(s.instructions));
  };
  for (const [q, viewing, expert] of [
    ["What is the ER?", "quant-large-cap", "quant Large Cap Fund"], ["Who can invest?", "quant-elss-tax-saver", "quant ELSS Tax Saver Fund"],
    ["fund manager of small cap", "quant-large-cap", "quant Small Cap Fund"], ["Does it invest in small cap stocks?", "quant-flexi-cap", "quant Flexi Cap Fund"],
  ]) {
    const calls = await consulted(q, { viewing });
    assert.ok(calls.length, q);
    for (const { instructions, prompt } of calls) {
      assert.ok(instructions.includes("the expert on " + expert), q);
      for (const other of FUNDS.filter((f) => f.name !== expert)) assert.ok(!prompt.includes("(" + other.name + " SID)"), q + " saw " + other.name);
    }
  }
  assert.equal((await consulted("Can NRIs invest in the small cap and mid cap funds?")).length, 2);
});

test("two funds in one question get one combined answer", async () => {
  const r = await ask("ER of small cap and mid cap");
  assert.equal(r.kind, "answer");
  assert.deepEqual(r.items.map((i) => i.value), ["0.94%", "1.17%"]);
  assert.ok(r.link.url.includes("Factsheet"));
});

test("one detail of every fund comes back in one message", async () => {
  const ER = ["1.50%", "1.12%", "1.29%", "0.94%", "1.17%"];
  for (const q of ["I want expense ratio of all five of these", "expense ratio of all funds", "ER of every funds", "show me each fund's expense ratio", "which fund has the lowest expense ratio", "compare expense ratio", "give me the ER of all 5"]) {
    for (const viewing of [undefined, "quant-large-cap"]) {
      const r = await ask(q, viewing);
      assert.deepEqual(r.items?.map((i) => i.value), ER, q);
      assert.ok(r.link && r.updated && r.note, q);
    }
  }
  for (const [q, value] of [["fund managers of all funds", "Sandeep Tandon"], ["who manages all five funds", "Sandeep Tandon"], ["when were all the funds launched", "2022"], ["riskometer of all funds", "very high"], ["AUM of all funds", "Cr"], ["exit load of all the funds", "1% within"], ["minimum SIP of all funds", "₹"], ["benchmark of every fund", "TRI"]]) {
    const r = await ask(q);
    assert.equal(r.items.length, 5, q);
    assert.ok(r.items.some((i) => i.value.includes(value)), q);
  }
  // Facts from five different documents each carry their own source.
  const lockin = await ask("lock-in period of all funds");
  assert.equal(lockin.items[2].value, "3 Years");
  assert.ok(lockin.items.every((i) => i.links.length === 1));
  assert.equal((await ask("returns of all funds")).kind, "returns");
  assert.equal((await ask("Who are all the fund managers?", "quant-large-cap")).items, undefined);
});

test("only the funds the customer names are collected", async () => {
  for (const [q, funds] of [
    ["ER of small cap and mid cap", "Small Cap, Mid Cap"], ["ER of large, mid and small cap", "Large Cap, Small Cap, Mid Cap"], ["expense ratio of large and mid cap funds", "Large Cap, Mid Cap"],
    ["exit load of flexi cap, elss and small cap", "Flexi Cap, ELSS Tax Saver, Small Cap"], ["benchmark of large cap, flexi cap, small cap and mid cap", "Large Cap, Flexi Cap, Small Cap, Mid Cap"],
    ["ER of all funds except elss", "Large Cap, Flexi Cap, Small Cap, Mid Cap"], ["AUM of small & mid cap", "Small Cap, Mid Cap"],
  ]) {
    for (const viewing of [undefined, "quant-large-cap"]) {
      const r = await ask(q, viewing);
      assert.equal(r.items?.map((i) => FUNDS.find((f) => f.name === i.fund).short).join(", "), funds, q);
    }
  }
  assert.equal((await ask("Can I withdraw from small cap without exit load?")).items, undefined);
  assert.equal((await ask("ER of quant Large & Mid Cap Fund")).kind, "outside");
  assert.equal((await ask("Does it invest in large, mid and small cap stocks?", "quant-flexi-cap")).items, undefined);
});

test("a short reply completes the question that led to 'Which fund?'", async () => {
  const reply = (q, options) => answer(q, { ...options, previous: "What is the ER?", ai: noAI });
  for (const q of ["all", "all of them", "all five", "all five funds"]) assert.equal((await reply(q)).items?.length, 5, q);
  assert.ok((await reply("small cap")).text.includes("0.94%"));
  assert.ok((await reply("exit load of mid cap")).text.includes("exit load"));
  assert.equal((await answer("What is the ER?", { chosen: "all", ai: noAI })).items.length, 5);
});

test("when no fund is clear, the master asks the AI and then follows it", async () => {
  const ai = async (instructions) => (/master agent/.test(instructions) ? { to: "experts", funds: ["quant-small-cap", "made-up"] } : null);
  assert.ok((await answer("smal cp expense ratio", { ai })).text.includes("0.94%"));
  assert.equal((await answer("expense ratio", { ai: async () => ({ to: "outside" }) })).kind, "outside");
});

test("no expert's knowledge contains performance tables", () => {
  for (const [id, knowledge] of Object.entries(KNOWLEDGE)) {
    for (const p of knowledge) assert.doesNotMatch(p.text, /Returns for last|Compounded Annuali|since inception/i, id + " " + p.id);
  }
});

test("an AI reply with a wrong number, too many sentences or a link is rejected", () => {
  const passages = PASSAGES.filter((p) => p.id === "quant-small-cap-expense");
  const reply = (text) => checkReply({ type: "answer", passage: "quant-small-cap-expense", answer: text }, passages);
  assert.ok(reply("The expense ratio is 0.94%."));
  assert.equal(reply("It is 0.94 percent.").answer, "It is 0.94%.");
  assert.equal(reply("The expense ratio is 0.95%."), null);
  assert.equal(reply("It is 0.94%. One. Two. Three."), null);
  assert.equal(reply("Its return was 0.94%.").type, "returns");
  assert.equal(reply("See https://example.com"), null);
});
