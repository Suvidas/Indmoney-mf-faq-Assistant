// Builds what each fund expert knows, from the official PDFs.
// 1. Save the PDFs in documents/, named after their id in data/sources.js (factsheet.pdf, sidLarge.pdf...).
// 2. Run: node scripts/build-experts.mjs   (needs the free pdftotext tool)
// Text is copied as it is. Performance tables are left out, because experts never discuss returns.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { FUNDS } from "../data/funds.js";

const CHUNK = 1100;

function readPages(source) {
  const text = execFileSync("pdftotext", ["-raw", "-enc", "UTF-8", `documents/${source}.pdf`, "-"], { encoding: "utf8", maxBuffer: 1e9 });
  return text.replace(/\r/g, "").replace(/[\uF000-\uF8FF\uFFFD]/g, "•").split("\f");
}

const must = (text, pattern, what) => {
  const found = text.match(pattern)?.[1];
  if (!found) throw new Error(`Not found: ${what}`);
  return found.replace(/\s+/g, " ").trim();
};

// Facts printed on the fund's factsheet pages. `keywords` are words people use for them.
function factsheetFacts(fund, pages) {
  const page = fund.pages.factsheet;
  const [first, second] = [pages[page - 1], pages[page]];
  if (!first.trim().startsWith(fund.name)) throw new Error(`${fund.name} is not on factsheet page ${page}`);
  const managers = [...first.matchAll(/Name of Fund Manager: (.+)\nTotal Experience: (.+)\nManaging Since: (.+)/g)];
  const holdings = [...first.split("Top 10 Holdings")[1].split("Quantitative")[0].matchAll(/^\d+ (.+) ([\d.]+)$/gm)];
  if (!managers.length || holdings.length !== 10) throw new Error(`Managers or holdings missing for ${fund.name}`);
  if (must(first, /Direct Plan \(%\): ([\d.]+)/, "expense ratio") + "%" !== fund.expense) throw new Error(`${fund.name}: expense ratio changed, update data/funds.js`);

  const date = must(first, /\nAUM \((.+?)\):/, "date");
  // value: the bare fact. sentence: the same fact as a full sentence.
  const fact = (id, keywords, value, sentence, on = page) => ({ id, keywords, text: sentence(value), values: { [id]: value }, page: on, source: fund.sources.factsheet, fact: true });
  const list = (rows) => rows.join(", ");
  return [
    fact("managers", "who manages manager managing handles runs", list(managers.map(([, name]) => name)), () => `${fund.name} is managed by ${list(managers.map(([, name, , since]) => `${name} (since ${since})`))}.`),
    fact("experience", "manager experience experienced years", list(managers.map(([, name, years]) => `${name} ${years}`)), (v) => `Total experience of the fund managers of ${fund.name}: ${v}.`),
    fact("holdings", "holdings holds stocks shares companies top 10 biggest largest", list(holdings.map(([, name, share]) => `${name} ${share}`)), (v) => `Top 10 holdings of ${fund.name}, as % of net assets: ${v}.`),
    fact("aum", "aum size assets under management how big corpus fund size", must(first, /\nAUM \([^)]*\): (.+)/, "AUM"), (v) => `The AUM of ${fund.name} is ${v} as on ${date}.`),
    fact("nav", "nav price net asset value unit", must(first, /Direct Growth ([\d.]+)/, "NAV"), (v) => `The NAV of ${fund.name} (Direct Growth) is ${v} as on ${date}.`),
    fact("inception", "inception launched launch start started old allotment when date", must(first, /Allotment: (.+)/, "inception"), (v) => `Date of inception/allotment of ${fund.name}: ${v}.`),
    fact("turnover", "portfolio turnover ratio", must(first, /Equity Turnover: ([\d.]+)/, "turnover"), (v) => `Portfolio turnover ratio (annualized) of ${fund.name}: equity turnover ${v}.`),
    fact("volatility", "standard deviation beta volatility volatile", `standard deviation ${must(second, /Standard Deviation \(%\) ([\d.]+)/, "deviation")}%, beta (NAV based) ${must(second, /Beta \(NAV Based\) ([\d.]+)/, "beta")}`, (v) => `${fund.name}: ${v}.`, page + 1),
  ];
}

// Section headings, such as "A. HOW WILL THE SCHEME ALLOCATE ITS ASSETS?" or "Who can invest".
const CAPITALS = /^(?:(?:[A-Z]|[IVX]+)\.\s*)?[A-Z][A-Z ,/&'()-]{12,90}\??$/;
const NAMED = /^(?:(?:[A-Z]|[IVX]+|\d{1,2})\.\s*)?(?:Who can(?:not)? invest|Cut off timing|Investment strateg|Asset allocation|How to apply|Contact details|Minimum |Accounts? statements?|SIP Pause|Unclaimed|Dividend policy|Redemption|Listing|Risk factors|Plans and options|Taxation|Switching|Special product).{0,60}$/i;
const isHeadingLine = (line) => CAPITALS.test(line) || NAMED.test(line);

// The SID cut into short pieces, each with its page number and section heading.
function sidPieces(fund, pages) {
  const pieces = [];
  let heading = "";
  let performance = false;
  pages.forEach((raw, index) => {
    if ((raw.match(/\.{10,}/g) ?? []).length > 5) return; // contents page
    let lines = [];
    const save = () => {
      const text = lines.join(" ").replace(/\s+/g, " ").replace(/• ?quant [^•]{3,45}?(Fund|ETF|FOF)(?= ?•| ?$)/g, "").trim();
      if (text.length > 40) pieces.push({ id: "sid-" + (index + 1) + "-" + pieces.length, keywords: heading, text, page: index + 1, source: fund.sources.sid });
      lines = [];
    };
    // The SID's own SIP table can differ from the factsheet, which is the one we quote.
    const page = raw.replace(/Frequency under\s+SIP Facility[\s\S]*?(?=B\. ?Systematic Transfer)/i, "");
    for (const line of page.split("\n").map((l) => l.trim())) {
      if (/HOW HAS THE SCHEME PERFORMED/i.test(line)) performance = true;
      if (/ADDITIONAL SCHEME RELATED/i.test(line)) performance = false;
      // Page numbers, performance tables and the lists of other funds each manager runs.
      if (performance || /^\d+$/.test(line) || /^\W*quant .{3,45}(Fund|ETF|FOF)$/.test(line)) continue;
      const isHeading = isHeadingLine(line);
      const length = lines.join(" ").length;
      if ((isHeading && length > 200) || (length > CHUNK && /[.;:]$/.test(lines.at(-1))) || length > CHUNK * 1.5) save();
      if (isHeading) heading = line;
      lines.push(line);
    }
    save();
  });
  return pieces.filter((p) => !/Returns for last|Compounded Annuali|Absolute Returns/i.test(p.text));
}

const factsheets = {};
for (const fund of FUNDS) {
  const sheet = (factsheets[fund.sources.factsheet] ??= readPages(fund.sources.factsheet));
  const sid = readPages(fund.sources.sid);
  const objective = must(sid.join(" "), /(The (?:primary )?investment objective of the scheme is to[^.]{40,}\.)/i, "objective");
  const knowledge = [
    ...factsheetFacts(fund, sheet),
    { id: "objective", keywords: "objective aim goal purpose", text: `${fund.name}: ${objective}`, values: { objective }, page: fund.pages.sid, source: fund.sources.sid, fact: true },
    ...sidPieces(fund, sid),
  ];
  writeFileSync(`data/experts/${fund.id}.js`, `export default ${JSON.stringify(knowledge, null, 1)};\n`);
  console.log(fund.name, knowledge.length, "passages");
}

// One index, so the app finds every expert's knowledge by fund id.
writeFileSync(
  "data/experts/index.js",
  `// Written by scripts/build-experts.mjs\n${FUNDS.map((f, i) => `import k${i} from "./${f.id}.js";`).join("\n")}\n\nexport const KNOWLEDGE = {\n${FUNDS.map((f, i) => `  "${f.id}": k${i},`).join("\n")}\n};\n`,
);
