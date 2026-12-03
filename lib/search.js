// Finds the official passages for a question: first the fund, then the topic, then shared words.
import { FUNDS } from "../data/funds.js";
import { PASSAGES } from "../data/passages.js";

const HOUSES = [...new Set(FUNDS.map((fund) => fund.house))];
const namesHouse = (question, house) => new RegExp("\\b" + house + "\\b", "i").test(question);

// Funds named in the question. "HDFC small cap" keeps only HDFC's, once HDFC funds are added.
function namedFunds(question) {
  const houses = HOUSES.filter((house) => namesHouse(question, house));
  return FUNDS.filter((f) => f.match.test(question) && (!houses.length || houses.includes(f.house))).map((f) => f.id);
}

// Topics with a `label` have a different answer for each fund.
const TOPICS = {
  expense: { label: "expense ratio", pattern: /expense|\bt?er\b|\bfees?\b|\bcharges?\b/i },
  exit: { label: "exit load", pattern: /exit|\bload\b|early (redemption|withdrawal)/i },
  sip: { label: "minimum SIP", pattern: /\bsips?\b|systematic investment/i },
  choti: { pattern: /chh?oti/i },
  minimum: { label: "minimum investment", pattern: /minimum|\bmin\b|lump\s?sum|smallest amount|least amount/i },
  benchmark: { label: "benchmark", pattern: /benchmark|\bindex\b/i },
  risk: { label: "riskometer level", pattern: /risk/i },
  redemption: { label: "redemption time", pattern: /redeem|redemption|withdraw/i },
  lockin: { pattern: /lock(ed)?[\s-]?in|lock(ed)?\b/i },
  gains: { pattern: /capital[\s-]?gains?.*(statement|report|download)|(statement|report|download).*capital[\s-]?gains?/i },
  statement: { pattern: /statement/i },
  cas: { pattern: /\bcas\b|consolidated/i },
  direct: { pattern: /\bdirect\b.*\bregular\b|\bregular\b.*\bdirect\b|what (is|are) (a |the )?direct/i },
  elss: { pattern: /what (is|are|does) (an? )?elss|elss (mean|stand)/i },
  learn: { pattern: /learn|investor education/i },
  about: { pattern: /tell me about|what (kind|type)|category|what is (the )?quant [a-z ]+ fund\s*\??$/i },
};

const DEFINITION = /\bmean(s|ing)?\b|\bdefin|\bexplain\b|what (is|are) (an? )?(exit loads?|expense ratios?|ter|total expense ratio|benchmarks?|riskometers?|sips?)\s*\??$|what (is|are) the riskometer\s*\??$/i;

// "What does exit load mean?" asks about the term itself, even on a fund's page.
const ASKS_MEANING = /\bmean(s|ing)?\b|\bdefin|\bexplain\b|what (is|are) an? /i;
// "axis fund", "all funds", "another scheme": not the fund on screen.
const OTHER_FUND = /\b(all|every|each|other|another|both|compare)\b|\b(?!(?:this|the|that|a|my|mutual|quant|your|same|current|what|of|in|for|is|does|and)\b)[a-z]+ (funds?|schemes?)\b/i;

const words = (text) => new Set(text.toLowerCase().match(/[a-z]{3,}/g) ?? []);

// viewing: the fund whose page the user is on. It is used only when the question names no fund.
export function understand(question, viewing) {
  let funds = namedFunds(question);
  const onScreen = !funds.length && viewing && !ASKS_MEANING.test(question) && !OTHER_FUND.test(question);
  if (onScreen) funds = [viewing];
  let topics = Object.keys(TOPICS).filter((id) => TOPICS[id].pattern.test(question));
  if (topics.length > 1) topics = topics.filter((id) => id !== "about");
  // Taking money out of the ELSS fund is first of all a lock-in question.
  if (funds.some((id) => /elss/.test(id)) && topics.includes("redemption") && !/how long|days/i.test(question)) {
    topics = ["lockin"];
  }
  const definition = DEFINITION.test(question);
  const label = topics.map((id) => TOPICS[id].label).find(Boolean);
  return { funds, topics, onScreen, needsFund: Boolean(label) && !funds.length && !definition, label };
}

export function search(question, { funds, topics }, limit = 6) {
  const asked = words(question);
  return PASSAGES.filter((p) => (!p.fund || funds.includes(p.fund)) && p.topics.some((t) => topics.includes(t)))
    .map((p) => {
      const topicHits = p.topics.filter((t) => topics.includes(t)).length;
      const shared = [...words(p.text)].filter((w) => asked.has(w)).length;
      // The first topic listed on a passage is what it is mainly about.
      const main = topics.includes(p.topics[0]) ? 2 : 0;
      return { ...p, score: (p.fund ? 10 : 0) + topicHits * 2 + main + shared * 0.1 };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
