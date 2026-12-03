// Every page the assistant is allowed to use. Official sites only: quant Mutual Fund, AMFI, SEBI.
// `date` is the document's own date, or the day it was read if the page shows none.
const READ = "3 December 2026";
const SID = "https://quantmutual.com/Admin/SIDPdf/";
const SEBI = "https://investor.sebi.gov.in/";
const AMFI = "https://www.amfiindia.com/";

export const SOURCES = {
  factsheet: { title: "quant Mutual Fund factsheet, December 2026", url: "https://quantmutual.com/Admin/Factsheet/quant_Factsheet_-_December_2026.pdf", date: "30 November 2026" },

  pageLarge: { title: "quant Large Cap Fund scheme page", url: "https://quantmutual.com/equity/quant-Large-Cap-Fund", date: READ },
  pageFlexi: { title: "quant Flexi Cap Fund scheme page", url: "https://quantmutual.com/equity/Quant-flexi-cap-fund", date: READ },
  pageElss: { title: "quant ELSS Tax Saver Fund scheme page", url: "https://quantmutual.com/equity/tax-plan", date: READ },
  pageSmall: { title: "quant Small Cap Fund scheme page", url: "https://quantmutual.com/equity/income-bond", date: READ },
  pageMid: { title: "quant Mid Cap Fund scheme page", url: "https://quantmutual.com/equity/Opportunities-Fund", date: READ },

  sidLarge: { title: "quant Large Cap Fund SID", url: SID + "SID%20quant%20Large%20Cap%20Fund%20September%202026.pdf", date: "30 November 2026" },
  sidFlexi: { title: "quant Flexi Cap Fund SID", url: SID + "SID%20quant%20Flexi%20Cap%20Fund%20September%202026.pdf", date: "30 November 2026" },
  sidElss: { title: "quant ELSS Tax Saver Fund SID", url: SID + "SID%20quant%20ELSS%20Tax%20Saver%20Fund%20September%202026.pdf", date: "30 November 2026" },
  sidSmall: { title: "quant Small Cap Fund SID", url: SID + "SID%20quant%20Small%20Cap%20Fund%20September%202026.pdf", date: "27 November 2026" },
  sidMid: { title: "quant Mid Cap Fund SID", url: SID + "SID%20quant%20Mid%20Cap%20Fund%20September%202026.pdf", date: "30 November 2026" },

  kimLarge: { title: "quant Large Cap Fund KIM", url: SID + "KIM_quant%20Large%20Cap%20Fund_SEPT%20%202026.pdf", date: "30 November 2026" },
  kimFlexi: { title: "quant Flexi Cap Fund KIM", url: SID + "KIM_quant_Flexi_Cap_Fund_Sept_2026.pdf", date: "30 November 2026" },
  kimElss: { title: "quant ELSS Tax Saver Fund KIM", url: SID + "KIM_quant%20ELSS%20Tax%20Saver%20Fund_Sep%2026.pdf", date: "30 November 2026" },
  kimSmall: { title: "quant Small Cap Fund KIM", url: SID + "KIM_quant_Small_Cap_Fund_%20Sep_2026.pdf", date: "30 November 2026" },
  kimMid: { title: "quant Mid Cap Fund KIM", url: SID + "KIM_quant%20Mid%20Cap%20Fund_Sept%20%202026.pdf", date: "30 November 2026" },

  capitalGains: { title: "quant Mutual Fund: Capital Gains By Folio", url: "https://invest.quantmutualfund.com/General/CapitalGainsByFolio", date: READ },

  amfiInvestor: { title: "AMFI Investor Corner", url: AMFI + "investor", date: READ },
  amfiExpense: { title: "AMFI: Expense Ratio", url: AMFI + "investor/knowledge-center-info?zoneName=expenseRatio", date: READ },
  amfiRisks: { title: "AMFI: Risks in Mutual Funds", url: AMFI + "investor/knowledge-center-info?zoneName=riskInMutualFunds", date: READ },

  sebiRisk: { title: "SEBI Investor: Understanding the Riskometer", url: SEBI + "riskometer.html", date: READ },
  sebiExit: { title: "SEBI Investor: Exit Load", url: SEBI + "exit_load.html", date: READ },
  sebiElss: { title: "SEBI Investor: A Guide to ELSS", url: SEBI + "elss.html", date: READ },
  sebiDirect: { title: "SEBI Investor: Regular and Direct Mutual Funds", url: SEBI + "regular_and_direct_mutual_funds.html", date: READ },
  sebiCas: { title: "SEBI Investor: Consolidated Account Statement", url: SEBI + "consolidated_account_statement.html", date: READ },
};
