// Every fund the app and Money Sutra know about.
// To add one: list its official pages in sources.js, then add an entry here.
// Numbers are copied exactly from the official documents. No returns or performance figures.
// match: how people refer to the fund. pages: the PDF page each fact is on.

const exitLoad = (period, load) =>
  `For redemptions / switch outs (including SIP/STP) within ${period} from the date of allotment of units, irrespective of the amount of investment: ${load}.`;

export const FUNDS = [
  {
    id: "quant-large-cap", house: "quant", name: "quant Large Cap Fund", short: "Large Cap", match: /large[\s-]?cap/i,
    expense: "1.50%", exit: exitLoad("15 days", "1%"), exitShort: "1% within 15 days", sip: "₹1000", lump: "₹5000", lockin: "Nil", benchmark: "NIFTY 100 TRI", risk: "very high",
    type: "An open ended equity scheme predominantly investing in large cap stocks",
    sources: { factsheet: "factsheet", page: "pageLarge", sid: "sidLarge", kim: "kimLarge" }, pages: { factsheet: 49, sid: 4 },
  },
  {
    id: "quant-flexi-cap", house: "quant", name: "quant Flexi Cap Fund", short: "Flexi Cap", match: /flexi[\s-]?cap/i,
    expense: "1.12%", exit: exitLoad("15 days", "1%"), exitShort: "1% within 15 days", sip: "₹1000", lump: "₹5000", lockin: "Nil", benchmark: "NIFTY 500 TRI", risk: "very high",
    type: "An open ended dynamic equity scheme investing across large cap, mid cap, small cap stocks",
    sources: { factsheet: "factsheet", page: "pageFlexi", sid: "sidFlexi", kim: "kimFlexi" }, pages: { factsheet: 37, sid: 3 },
    related: "What is the Choti SIP in quant Flexi Cap Fund?",
  },
  {
    id: "quant-elss-tax-saver", house: "quant", name: "quant ELSS Tax Saver Fund", short: "ELSS Tax Saver", match: /\belss\b|tax[\s-]?sav(er|ing)/i,
    expense: "1.29%", exit: "NIL. However, the scheme has lock-in period of 3 years.", exitShort: "Nil", sip: "₹500", lump: "₹500", lockin: "3 Years from the date of allotment of the respective Units", benchmark: "NIFTY 500 TRI", risk: "very high",
    type: "An open ended equity linked saving scheme with a statutory lock in of 3 years and tax benefit",
    sources: { factsheet: "factsheet", page: "pageElss", sid: "sidElss", kim: "kimElss" }, pages: { factsheet: 33, sid: 4 },
  },
  {
    id: "quant-small-cap", house: "quant", name: "quant Small Cap Fund", short: "Small Cap", match: /small[\s-]?cap/i,
    expense: "0.94%", exit: exitLoad("1 year", "1%"), exitShort: "1% within 1 year", sip: "₹1000", lump: "₹5000", lockin: "Nil", benchmark: "NIFTY SMALLCAP 250 TRI", risk: "very high",
    type: "An open ended equity scheme investing in Small Cap portfolio of Equity Shares",
    sources: { factsheet: "factsheet", page: "pageSmall", sid: "sidSmall", kim: "kimSmall" }, pages: { factsheet: 29, sid: 4 },
  },
  {
    id: "quant-mid-cap", house: "quant", name: "quant Mid Cap Fund", short: "Mid Cap", match: /mid[\s-]?cap/i,
    expense: "1.17%", exit: exitLoad("3 months", "0.5%"), exitShort: "0.5% within 3 months", sip: "₹1000", lump: "₹5000", lockin: "Nil", benchmark: "NIFTY MIDCAP 150 TRI", risk: "very high",
    type: "An open ended equity scheme predominantly investing in Mid Cap Stocks",
    sources: { factsheet: "factsheet", page: "pageMid", sid: "sidMid", kim: "kimMid" }, pages: { factsheet: 41, sid: 4 },
  },
];

export const findFund = (id) => FUNDS.find((fund) => fund.id === id);
