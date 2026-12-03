// Short passages Money Sutra can answer from, taken from the pages in sources.js.
// fund: which scheme the passage is about (null = general). page: PDF page to open.
// values: the bare fact for each topic, used when one message covers several funds.
// related: a follow-up question to offer under the answer.
import { FUNDS } from "./funds.js";

const fundPassages = FUNDS.flatMap((f) => {
  const { factsheet, page, sid, kim } = f.sources;
  return [
    { id: "expense", topics: ["expense"], source: factsheet, page: f.pages.factsheet, text: `The expense ratio of ${f.name} (Direct Plan) is ${f.expense}.`, values: { expense: f.expense } },
    { id: "exit", topics: ["exit"], source: factsheet, page: f.pages.factsheet, text: `${f.name} exit load: ${f.exit}`, values: { exit: f.exitShort } },
    { id: "minimum", topics: ["sip", "minimum"], source: factsheet, page: f.pages.factsheet, text: `The minimum SIP for ${f.name} is ${f.sip}, and the minimum one-time investment is ${f.lump}.`, values: { sip: f.sip, minimum: `SIP ${f.sip}, one-time ${f.lump}` }, related: f.related },
    { id: "benchmark", topics: ["benchmark"], source: factsheet, page: f.pages.factsheet, text: `The benchmark of ${f.name} is ${f.benchmark}.`, values: { benchmark: f.benchmark } },
    { id: "risk", topics: ["risk"], source: kim, page: 1, text: `The riskometer of ${f.name} says: "The risk of the scheme is ${f.risk} risk".`, values: { risk: `${f.risk} risk` } },
    { id: "about", topics: ["about"], source: page, text: `${f.name}: ${f.type}.`, values: { about: f.type } },
    { id: "lockin", topics: ["lockin"], source: page, text: `Lock-in period of ${f.name}: ${f.lockin}.`, values: { lockin: f.lockin.replace(/ from.*/, "") } },
    { id: "redemption", topics: ["redemption"], source: sid, page: f.pages.sid, text: `${f.name} redemption proceeds are dispatched within 3 working days of the receipt of valid redemption request.`, values: { redemption: "within 3 working days" } },
  ].map((passage) => ({ ...passage, id: `${f.id}-${passage.id}`, fund: f.id }));
});

export const PASSAGES = [
  ...fundPassages,

  { id: "flexi-choti-sip", fund: "quant-flexi-cap", topics: ["choti", "sip"], source: "sidFlexi", page: 8, text: "Choti SIP in quant Flexi Cap Fund: Rs. 250/-, with a minimum of 60 instalments. It is available only to first-time individual investors in the industry." },

  { id: "capital-gains", fund: null, topics: ["gains", "statement"], source: "capitalGains", text: "quant Mutual Fund has an online \"Capital Gains By Folio\" form for capital-gains statements. Fill in the folio type, folio, a password (entered twice) and the captcha code on that page, then choose Submit." },
  { id: "cas-kim", fund: null, topics: ["statement"], source: "kimLarge", page: 15, text: "A Consolidated Account Statement (CAS) covering transactions across all mutual funds is sent by mail or email on or before 15th of the succeeding month to unit holders whose folios had transactions during the month." },
  { id: "cas-sebi", fund: null, topics: ["statement", "cas"], source: "sebiCas", text: "Consolidated Account Statement (CAS) is a single/ combined account statement which shows the details of transactions made by an investor during a month across all Mutual Funds and also other securities held in their demat account(s). In order to get your CAS, you should update your PAN card number with your depository participant /stock broker." },

  { id: "def-expense", fund: null, topics: ["expense"], source: "amfiExpense", text: "All costs for running and managing a mutual fund scheme are collectively referred to as 'Total Expense Ratio' (TER). The TER is calculated as a percentage of the Scheme's average Net Asset Value (NAV)." },
  { id: "def-exit", fund: null, topics: ["exit"], source: "sebiExit", text: "Exit load is a fee imposed by mutual fund companies on investors when they exit or redeem their units before a pre-defined period. It is expressed as a percentage of the redemption value." },
  { id: "def-risk", fund: null, topics: ["risk"], source: "sebiRisk", text: "The Riskometer is a risk-measuring tool used in the mutual fund industry to depict the risk level of a mutual fund scheme. It ranges from low to very high." },
  { id: "def-benchmark", fund: null, topics: ["benchmark"], source: "factsheet", page: 25, text: "Benchmark indices serve as reference points for investors, providing a standard against which they can evaluate a fund's performance." },
  { id: "def-elss", fund: null, topics: ["elss", "lockin"], source: "sebiElss", text: "An ELSS is a diversified equity mutual fund where at least 80% of the corpus is invested in equity and equity-related instruments. It has a lock-in period of three years." },
  { id: "def-direct", fund: null, topics: ["direct"], source: "sebiDirect", text: "In direct plans, investors purchase directly from the Asset Management Company (AMC) without intermediaries. The expense ratio is lower, as no commissions are paid to intermediaries." },
  { id: "def-sip", fund: null, topics: ["sip"], source: "sidLarge", page: 6, text: "SIP is a facility enabling investors to save and invest in the Scheme at frequency/dates prescribed by the Mutual Fund." },
  { id: "general-risks", fund: null, topics: ["risk"], source: "amfiRisks", text: "Mutual Fund Schemes are not guaranteed or assured return products. Investment in Mutual Fund Units involves investment risks, including the possible loss of principal." },
  { id: "learn", fund: null, topics: ["learn"], source: "amfiInvestor", text: "AMFI's Investor Corner is a one-stop hub for mutual fund knowledge, tools, and the latest data." },
];
