// Questions Money Sutra must refuse or redirect, decided before any AI is involved.
import { FUNDS } from "../data/funds.js";

const ADVICE = /\bshould (i|we)\b|\bshall i\b|\b(good|bad|best|better|worst|safest)\b|\bright (fund|scheme|time|choice|for me)\b|\brecommend|\bsuggest|\badvi[cs]e\b|worth (it|buying|investing)|safe to invest|(is|are) .*\bsafe\b|\bwhere (can|do|to) i? ?.*invest\b|\bwhich .*(invest|buy|pick|choose)\b|\b(buy|sell|hold) (now|or)\b/i;
const DIRECT_ADVICE = /\bsuit(s|ed|able)?\b.*\b(me|my|i)\b|\bshould (i|we)\b|\bshall i\b|\brecommend|\bsuggest|\badvi[cs]e\b/i;
const RETURNS = /\breturns?\b(?! index)|\bperform(ed|ance|ing|s)?\b|\bcagr\b|\bxirr\b|\bprofits?\b|\bgrow(n|th)?\b(?! (option|plan))|\b(make|earn|gain) money\b|how much (will|would|can|could) (i|my)\b.*\b(get|make|earn|become|grow)\b|(beat|outperform)/i;

const OTHER_AMC = /\b(hdfc|sbi|icici|axis|kotak|nippon|mirae|parag parikh|ppfas|dsp|uti|tata|motilal|franklin|aditya birla|canara|edelweiss|bandhan|invesco|sundaram|hsbc|groww|navi|baroda|lic|mahindra|jio|bajaj|whiteoak|pgim|zerodha)\b/i;
const OTHER_QUANT = /\blarge (&|and) mid[\s-]?cap (fund|scheme)\b|\blarge & mid[\s-]?cap(?! (funds|schemes))|multi[\s-]?cap (fund|scheme)|\bquant (active|absolute|multi[\s-]?cap|infrastructure|momentum|value|psu|bfsi|te[ck]h?|healthcare|manufacturing|commodities|consumption|business cycle|focused|esg|quantamental|multi asset|arbitrage|liquid|overnight|gilt|aggressive|dynamic|equity savings|nifty|silver|gold)\b|\b(infrastructure|momentum|psu|bfsi|healthcare|manufacturing|commodities|consumption|business cycle|quantamental|multi asset|arbitrage|liquid|overnight|gilt) (fund|scheme)\b/i;
// "Does it hold ICICI?" or "does it invest in liquid funds?" is about the fund on screen.
const ABOUT_HOLDINGS = /\b(invest(s|ed|ing)?|holds?|holdings?|own(s|ed)?|exposure|stocks?|shares|portfolio|top 10)\b/i;

function isOtherFund(question) {
  const house = question.match(OTHER_AMC)?.[1].toLowerCase();
  return (Boolean(house) && !FUNDS.some((fund) => fund.house.toLowerCase() === house)) || OTHER_QUANT.test(question);
}

export function classify(question, hasFund) {
  if (DIRECT_ADVICE.test(question)) return "advice";
  if (RETURNS.test(question)) return "returns";
  if (ADVICE.test(question)) return "advice";
  if (isOtherFund(question) && !(hasFund && ABOUT_HOLDINGS.test(question))) return "outside";
  if (/\bregular\b/i.test(question) && !/\bdirect\b/i.test(question) && hasFund) return "regular";
  return null;
}

// On a fund's page: does the question point to some other fund, or to several?
// "ER of Samco fund" and "all funds" do. "Who is the fund manager?" doesn't.
const SEVERAL = /\b(all|every|each|other|another|both)\s+(of\s+)?(the\s+|these\s+|five\s+|5\s+|your\s+)*(quant\s+)?(mutual\s+)?(funds?|schemes?)\b(?!\s+managers?)|\bcompare\b/i;
const UNKNOWN_NAME = /\b(?:of|for|about)\s+(?:the\s+)?(?!(?:this|that|the|a|my|mutual|quant|your|same|current|total|net|open|fund|scheme)\b)[a-z]+\s+(?:mutual\s+)?(?:funds?|schemes?)\b(?!\s+(?:managers?|size|house|category|type))/i;
// "Can I switch to another scheme?" is still about the fund on screen.
const MOVING = /\b(switch|transfer|move|shift|stp)/i;
export const mentionsOtherFunds = (question) => !MOVING.test(question) && (SEVERAL.test(question) || UNKNOWN_NAME.test(question));

// Does the question ask about every fund? "ER of all five of these", "each fund's AUM", "which fund has the lowest ER?"
const GROUP = /\b(all|every|each)\s+((of|the|these|those|your|quant|mutual|direct|five|5|different|available|other)\s+)*(funds?|schemes?)\b(?!\s+(managers?|size|house))/i;
const FIVE = /\b(all\s+(the\s+)?|these\s+|those\s+)(five|5)\b(?!\s+(fund\s+)?managers)|\b(five|5)\s+(quant\s+)?(mutual\s+)?(funds|schemes)\b|\ball\s+of\s+(them|these|those)\b/i;
const ENDS_WITH_ALL = /(^|[^s])\s*\ball\W*$/i;
const COMPARISON = /\bwhich\s+(fund|scheme|one)\b.*\b(lowest|highest|cheapest|least|most|biggest|largest|smallest|lower|higher)\b|\bcompare\b(?!.*\b(benchmark|this|it)\b)/i;
export const wantsAllFunds = (question) => [GROUP, FIVE, ENDS_WITH_ALL, COMPARISON].some((pattern) => pattern.test(question));
