// Understanding a question and finding passages for it, by keywords.
import { FUNDS } from "../data/funds.js";

const HOUSES = [...new Set(FUNDS.map((fund) => fund.house))];

// "large, mid and small cap stocks" are kinds of company, not our funds.
const KINDS_OF_COMPANY = /(?:\b(?:large|mid|small)(?:[\s-]?cap)?\b[\s,&\/]*(?:(?:and|or)\s+)?)+(?=(?:stock|compan|share|equit|securit|index|segment))/gi;
// "large, mid and small cap" names three funds, so the first two need their "cap" back.
const SHARED_CAP = /\b(large|mid|small|flexi)(?=\s*(?:,\s*and|,\s*or|,|&|\/|and|or)\s*(?:large|mid|small|flexi)\b)/gi;
const EXCEPT = /\b(?:except|excluding|apart from|other than|but not)\b/i;

// Funds named in the question. "All except ELSS" means the others.
// "HDFC small cap" keeps only HDFC's, once HDFC funds are added.
export function namedFunds(question) {
  const text = question.replace(KINDS_OF_COMPANY, "").replace(SHARED_CAP, "$1 cap");
  const houses = HOUSES.filter((house) => new RegExp(`\\b${house}\\b`, "i").test(text));
  const named = (part) => FUNDS.filter((f) => f.match.test(part) && (!houses.length || houses.includes(f.house)));
  const [before, after = ""] = text.split(EXCEPT);
  const left = named(after);
  const chosen = left.length ? (named(before).length ? named(before) : FUNDS).filter((f) => !left.includes(f)) : named(text);
  return chosen.map((f) => f.id);
}

// The quick facts people ask for most. Those with a `label` differ from fund to fund.
const TOPICS = {
  expense: { title: "expense ratio (Direct Plan)", label: "expense ratio", pattern: /expense|\bt?er\b|\bfees?\b/i },
  exit: { title: "exit load", label: "exit load", pattern: /exit|\bload\b|early (redemption|withdrawal)/i },
  sip: { title: "minimum SIP", label: "minimum SIP", pattern: /\bsips?\b|systematic investment/i },
  choti: { pattern: /chh?oti/i },
  minimum: { title: "minimum investment", label: "minimum investment", pattern: /minimum|\bmin\b|lump\s?sum|smallest amount|least amount/i },
  benchmark: { title: "benchmark", label: "benchmark", pattern: /benchmark/i },
  risk: { title: "riskometer level", label: "riskometer level", pattern: /risk/i },
  redemption: { title: "redemption time", label: "redemption time", pattern: /redeem|redemption|withdraw/i },
  lockin: { title: "lock-in period", pattern: /lock(ed)?[\s-]?in|lock(ed)?\b/i },
  gains: { pattern: /capital[\s-]?gains?.*(statement|report|download)|(statement|report|download).*capital[\s-]?gains?/i },
  statement: { pattern: /statement/i },
  cas: { pattern: /\bcas\b|consolidated/i },
  direct: { pattern: /\bdirect\b.*\bregular\b|\bregular\b.*\bdirect\b|what (is|are) (a |the )?direct/i },
  elss: { pattern: /what (is|are|does) (an? )?elss|elss (mean|stand)/i },
  managers: { title: "fund managers", pattern: /\bmanag(e|es|er|ers|ed)\b|who runs/i },
  experience: { title: "fund managers' experience", pattern: /\bexperienced?\b/i },
  holdings: { title: "top 10 holdings (% of net assets)", pattern: /\bholdings?\b|\bholds?\b|\bstocks?\b|\bshares\b/i },
  aum: { title: "fund size (AUM)", pattern: /\baum\b|fund size|size of|assets under|how (big|large)/i },
  nav: { title: "NAV (Direct Growth)", pattern: /\bnav\b|net asset value/i },
  inception: { title: "launch date", pattern: /\binception\b|\blaunch|\bstarted\b|how old/i },
  turnover: { title: "equity turnover ratio", pattern: /turnover/i },
  volatility: { title: "standard deviation and beta", pattern: /standard deviation|\bbeta\b|volatil/i },
  objective: { title: "investment objective", pattern: /\bobjective|\baim\b|\bgoal/i },
  learn: { pattern: /\blearn\b|investor education/i },
  about: { title: "fund type", pattern: /tell me about (this|the|quant)|what (kind|type) of (fund|scheme)|category/i },
};

export function findTopics(question, funds = []) {
  const topics = Object.keys(TOPICS).filter((id) => TOPICS[id].pattern.test(question));
  // Taking money out of the ELSS fund is first of all a lock-in question.
  if (funds.some((id) => /elss/.test(id)) && topics.includes("redemption") && !/how long|days/i.test(question)) return ["lockin"];
  return topics.length > 1 ? topics.filter((id) => id !== "about") : topics;
}

export const topicLabel = (topics) => topics.map((id) => TOPICS[id].label).find(Boolean);

export const topicTitle = (topic) => TOPICS[topic].title;

// The bare facts for a question's topics: [{ topic, value, passage }].
export function bareFacts(passages, topics) {
  const wanted = topics.includes("sip") ? topics.filter((t) => t !== "minimum") : topics;
  return wanted.flatMap((topic) => {
    const passage = passages.find((p) => p.values?.[topic]);
    return passage ? [{ topic, value: passage.values[topic], passage }] : [];
  });
}

// Quick facts: passages tagged with the question's topics.
export function byTopic(passages, topics) {
  const score = (p) => p.topics.filter((t) => topics.includes(t)).length + (topics.includes(p.topics[0]) ? 2 : 0);
  return passages
    .filter((p) => p.topics.some((t) => topics.includes(t)))
    .map((p) => ({ p, score: score(p) }))
    .sort((a, b) => b.score - a.score)
    .map(({ p }) => p);
}

const COMMON = new Set("the and for are was were what when where which whom whose why how does did can could will would shall has have had this that these those there their they with from into about your you our its any all not but may per tell give know please want need much many quant mutual fund scheme cap large mid small flexi elss tax saver direct plan is in of to it on my do or an by me be at as we so if no".split(" "));
// Everyday words and the words the documents use for them.
const SAME_AS = {
  complain: "grievance complaint", complaint: "grievance", foreign: "overseas", dividend: "idcw", dividends: "idcw", nri: "nris resident",
  nris: "nri resident", qualification: "education years", registrar: "rta kfin", stop: "pause cancel", withdraw: "redemption", withdrawal: "redemption",
  payout: "redemption dispatch", tax: "taxation", taxed: "taxation", taxes: "taxation", trustee: "trustee company name", allocation: "allocate assets", split: "allocate assets", timing: "cut off", contact: "email phone",
};
const stem = (word) => word.replace(/(ings?|ers?|ed|es|s|e)$/, "");
const terms = (text) => (text.toLowerCase().match(/[a-z0-9]{2,}/g) ?? []).filter((w) => !COMMON.has(w)).map(stem);

// Is the question only about these topics? "ER of all funds" is. "Maximum ER allowed for all funds" isn't.
const FILLER = new Set(terms("except excluding apart than who all every each five 5 these those them both funds schemes ratio total amount level list show details detail current period time date value info names name compare one single message together every other lowest highest lowest cheapest biggest largest smallest least most lower higher minimum top 10 whats collect check tell"));
export function isPlain(question, topics) {
  const rest = topics.reduce((text, topic) => text.replace(new RegExp(`[a-z]*(?:${TOPICS[topic].pattern.source})[a-z]*`, "gi"), " "), question);
  return terms(rest).every((word) => FILLER.has(word));
}

// Whole documents: standard keyword ranking (BM25). Returns passages with a score and how much of the question they match.
export function createIndex(passages) {
  const docs = passages.map((p) => {
    const words = terms(`${p.text} ${p.keywords ?? ""} ${p.keywords ?? ""}`);
    const counts = new Map();
    for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);
    return { p, counts, length: words.length };
  });
  const average = docs.reduce((sum, d) => sum + d.length, 0) / docs.length;
  const seenIn = new Map();
  for (const { counts } of docs) for (const word of counts.keys()) seenIn.set(word, (seenIn.get(word) ?? 0) + 1);

  return (question, limit) => {
    const own = [...new Set(terms(question))];
    const extra = terms((question.toLowerCase().match(/[a-z]+/g) ?? []).map((w) => SAME_AS[w] ?? "").join(" "));
    const asked = [...new Set([...own, ...extra])];
    return docs
      .map(({ p, counts, length }) => {
        let score = 0;
        let matched = 0;
        for (const word of asked) {
          const count = counts.get(word);
          if (!count) continue;
          if (own.includes(word)) matched++;
          const rarity = Math.log(1 + (docs.length - seenIn.get(word) + 0.5) / (seenIn.get(word) + 0.5));
          score += (rarity * count * 2.2) / (count + 1.2 * (0.25 + (0.75 * length) / average));
        }
        return { passage: p, score: p.fact ? score * 1.5 : score, coverage: own.length ? matched / own.length : 0 };
      })
      .filter((hit) => hit.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  };
}
