// Questions the assistant must refuse or redirect, decided before any AI is involved.
import { FUNDS } from "../data/funds.js";

const ADVICE = /\bshould (i|we)\b|\bshall i\b|\b(good|right|bad|best|better|worst|safest)\b|\brecommend|\bsuggest|\badvi[cs]e\b|worth (it|buying|investing)|safe to invest|(is|are) .*\bsafe\b|\bwhere (can|do|to) .*invest\b|\bwhich .*(invest|buy|pick|choose)\b|\b(buy|sell|hold) (now|or)\b/i;
const DIRECT_ADVICE = /\bshould (i|we)\b|\bshall i\b|\brecommend|\bsuggest|\badvi[cs]e\b/i;
const RETURNS = /\breturns?\b(?! index)|\bperform(ed|ance|ing|s)?\b|\bcagr\b|\bxirr\b|\bprofits?\b|\bgrow(n|th)?\b|\b(make|earn|gain) money\b|how much (will|would|can|could) (i|my)\b.*\b(get|make|earn|become|grow)\b|(beat|outperform)/i;

const OTHER_AMC = /\b(hdfc|sbi|icici|axis|kotak|nippon|mirae|parag parikh|ppfas|dsp|uti|tata|motilal|franklin|aditya birla|canara|edelweiss|bandhan|invesco|sundaram|hsbc|groww|navi|baroda|lic|mahindra|jio|bajaj|whiteoak|pgim|zerodha)\b/i;
const OTHER_QUANT = /large (&|and) mid[\s-]?cap|large & mid|multi[\s-]?cap|\b(infrastructure|momentum|psu|bfsi|healthcare|manufacturing|commodities|consumption|business cycle|quantamental|multi asset|arbitrage|liquid|overnight|gilt) (fund|scheme)|\bquant (active|absolute|infrastructure|momentum|value|psu|bfsi|te[ck]h?|healthcare|manufacturing|commodities|consumption|business cycle|focused|esg|quantamental|multi asset|arbitrage|liquid|overnight|gilt|aggressive|dynamic|equity savings|nifty|silver|gold)\b/i;
const REGULAR_ONLY = /\bregular\b/i;

const isOtherHouse = (question) => {
  const house = question.match(OTHER_AMC)?.[1].toLowerCase();
  return Boolean(house) && !FUNDS.some((fund) => fund.house.toLowerCase() === house);
};

export function classify(question, { funds }) {
  if (DIRECT_ADVICE.test(question)) return "advice";
  if (RETURNS.test(question)) return "returns";
  if (ADVICE.test(question)) return "advice";
  if (isOtherHouse(question) || OTHER_QUANT.test(question)) return "outside";
  if (REGULAR_ONLY.test(question) && !/\bdirect\b/i.test(question) && funds.length) return "regular";
  return null;
}
