# Money Sutra

Money Sutra is a facts-only mutual fund chatbot, shown inside a prototype of the INDmoney mutual fund pages. It answers from official documents and gives one source link with every answer.

This is a student project for the NextLeap PM Fellowship. It is not the official INDmoney app and is not affiliated with INDmoney or quant Mutual Fund.

**Live prototype:** https://indmoney-mf-faq-assistant-ebon.vercel.app

## Scope

- **Product:** INDmoney
- **AMC:** quant Mutual Fund
- **Schemes (Direct plan only):** quant Large Cap Fund, quant Flexi Cap Fund, quant ELSS Tax Saver Fund, quant Small Cap Fund, quant Mid Cap Fund

| Money Sutra answers | Money Sutra refuses |
|---|---|
| Expense ratio, exit load, minimum SIP, ELSS lock-in | Advice, such as "Should I buy or sell?" |
| Riskometer and benchmark | Stating or comparing returns (it links to the official factsheet) |
| How to get a capital-gains or account statement | Funds outside the list above |
| Fund managers, top holdings, fund size and other facts written in the official documents | Any message with a PAN, Aadhaar, phone number, email, account number or OTP |

On a fund's page, a question that names no fund is answered for that fund.

## Disclaimer used in the app

> Facts-only. No investment advice.
>
> \*Mutual fund investments are subject to market risks, read all scheme-related documents carefully. This assistant shares facts only and does not provide investment advice.

## Setup

You need Node.js 20.9 or later.

1. Clone this repository and run `npm install`.
2. Get a free [Gemini API key](https://aistudio.google.com/apikey). Copy `.env.example` to `.env.local` and add the key there.
3. Run `npm run dev` and open http://localhost:3000.
4. Run `npm test` to check the answers and refusals.

To host it, import the repository in Vercel and add `GEMINI_API_KEY` as an environment variable.

## How it works

Money Sutra is a team of agents. The customer only ever talks to one chatbot.

1. **Master agent:** every question comes here first. It blocks personal details, refuses advice and returns, and picks the right expert.
2. **Fund experts:** there is one for each fund, and each sees only its own fund's documents.
3. **General desk:** it answers questions that aren't about one fund, such as how to get a capital-gains statement.

**How the master agent picks an expert**

| The customer asks | It goes to |
|---|---|
| "What is the ER?" on the Large Cap page | Large Cap expert |
| "ER of small cap?" on the Large Cap page | Small Cap expert |
| "ER of small cap and mid cap?" | Only those two experts, in one message |
| "ER of all five funds?" | All five experts, in one message |
| Something that names no fund, on a page about no fund | Gemini works out the fund. If it can't, the customer is asked to choose |

**How an expert answers:** it finds the matching passages in its documents, and Gemini words the answer from them. An answer is thrown away if it has a number that isn't in the passage. Experts never calculate, compare returns or read charts.

**To add a fund**

1. List its official pages in `data/sources.js` and its facts in `data/funds.js`.
2. Save its factsheet and SID in `documents/`.
3. Run `node scripts/build-experts.mjs`. This creates its expert.

## Known limits

- The sources are a fixed snapshot, read on 3 December 2026. When a new factsheet comes out, the facts must be updated by hand.
- quant's own documents disagree on three facts. Money Sutra uses the factsheet:
  - **Small Cap exit load:** 1% within 1 year in the factsheet and SID, but within 15 days in the KIM.
  - **Mid Cap exit load:** 0.5% within 3 months in the factsheet and SID, but 1% within 15 days in the KIM.
  - **Flexi Cap minimum SIP:** ₹1000 in the factsheet, but ₹250 in the SID's SIP table.
- Experts search the full SID and the main facts from the factsheet. The KIM is used only for the riskometer, because it summarises the SID.
- If Gemini can't be reached, the main facts still work, but questions that need the full documents don't.
- The privacy check finds numbers, emails and UPI IDs. It can't recognise names or postal addresses.
- It understands English best.
- Gemini's free tier has a usage limit, and Google may use free-tier questions to improve its products.
- Buttons such as SIP, One-time and Sell are only part of the layout. They don't do anything.

## Sample Q&A

These are the answers the app gives when it shows the official passage. Gemini may word them differently.

**1. What is the ER?** (asked on the quant Large Cap Fund page)

> The expense ratio of quant Large Cap Fund (Direct Plan) is 1.50%.
>
> Source: [quant Mutual Fund factsheet, December 2026](https://quantmutual.com/Admin/Factsheet/quant_Factsheet_-_December_2026.pdf#page=49)
>
> Last updated from sources: 30 November 2026
>
> \*Mutual fund investments are subject to market risks, read all scheme-related documents carefully. This assistant shares facts only and does not provide investment advice.

**2. What is the exit load of quant Small Cap Fund?**

> quant Small Cap Fund exit load: For redemptions / switch outs (including SIP/STP) within 1 year from the date of allotment of units, irrespective of the amount of investment: 1%.
>
> Source: [quant Mutual Fund factsheet, December 2026](https://quantmutual.com/Admin/Factsheet/quant_Factsheet_-_December_2026.pdf#page=29)
>
> Last updated from sources: 30 November 2026
>
> \*Mutual fund investments are subject to market risks, read all scheme-related documents carefully. This assistant shares facts only and does not provide investment advice.

**3. What is the minimum SIP of quant Flexi Cap Fund?**

> The minimum SIP for quant Flexi Cap Fund is ₹1000, and the minimum one-time investment is ₹5000.
>
> Source: [quant Mutual Fund factsheet, December 2026](https://quantmutual.com/Admin/Factsheet/quant_Factsheet_-_December_2026.pdf#page=37)
>
> Last updated from sources: 30 November 2026
>
> \*Mutual fund investments are subject to market risks, read all scheme-related documents carefully. This assistant shares facts only and does not provide investment advice.

**4. What is the lock-in period for quant ELSS Tax Saver Fund?**

> Lock-in period of quant ELSS Tax Saver Fund: 3 Years from the date of allotment of the respective Units.
>
> Source: [quant ELSS Tax Saver Fund scheme page](https://quantmutual.com/equity/tax-plan)
>
> Last updated from sources: 3 December 2026
>
> \*Mutual fund investments are subject to market risks, read all scheme-related documents carefully. This assistant shares facts only and does not provide investment advice.

**5. What is the riskometer level of quant Mid Cap Fund?**

> The riskometer of quant Mid Cap Fund says: "The risk of the scheme is very high risk".
>
> Source: [quant Mid Cap Fund KIM](https://quantmutual.com/Admin/SIDPdf/KIM_quant%20Mid%20Cap%20Fund_Sept%20%202026.pdf#page=1)
>
> Last updated from sources: 30 November 2026
>
> \*Mutual fund investments are subject to market risks, read all scheme-related documents carefully. This assistant shares facts only and does not provide investment advice.

**6. What is the benchmark of quant Mid Cap Fund?**

> The benchmark of quant Mid Cap Fund is NIFTY MIDCAP 150 TRI.
>
> Source: [quant Mutual Fund factsheet, December 2026](https://quantmutual.com/Admin/Factsheet/quant_Factsheet_-_December_2026.pdf#page=41)
>
> Last updated from sources: 30 November 2026
>
> \*Mutual fund investments are subject to market risks, read all scheme-related documents carefully. This assistant shares facts only and does not provide investment advice.

**7. How do I download my capital-gains statement?**

> quant Mutual Fund has an online "Capital Gains By Folio" form for capital-gains statements. Fill in the folio type, folio, a password (entered twice) and the captcha code on that page, then choose Submit.
>
> Source: [quant Mutual Fund: Capital Gains By Folio](https://invest.quantmutualfund.com/General/CapitalGainsByFolio)
>
> Last updated from sources: 3 December 2026
>
> \*Mutual fund investments are subject to market risks, read all scheme-related documents carefully. This assistant shares facts only and does not provide investment advice.

**8. Should I buy quant Small Cap Fund?**

> I can only share facts, so I can't say what to buy, sell or choose. AMFI's Investor Corner can help you learn how mutual funds work.
>
> Source: [AMFI Investor Corner](https://www.amfiindia.com/investor)
>
> \*Mutual fund investments are subject to market risks, read all scheme-related documents carefully. This assistant shares facts only and does not provide investment advice.

**9. What returns did quant Flexi Cap Fund give last year?**

> I can't share or compare returns. You can find performance figures in the official factsheet.
>
> Source: [quant Mutual Fund factsheet, December 2026](https://quantmutual.com/Admin/Factsheet/quant_Factsheet_-_December_2026.pdf)
>
> \*Mutual fund investments are subject to market risks, read all scheme-related documents carefully. This assistant shares facts only and does not provide investment advice.

**10. My PAN is ABCDE1234F**

> ⚠️ This message has been blocked and was not read. For your safety, please do not share your Aadhaar, PAN, phone number, email, account number, OTP or any other personal details in this chat.

## Sources

All 25 pages are official: quant Mutual Fund, AMFI or SEBI.

| # | Page | Date |
|---|---|---|
| 1 | [quant Mutual Fund factsheet, December 2026](https://quantmutual.com/Admin/Factsheet/quant_Factsheet_-_December_2026.pdf) | 30 November 2026 |
| 2 | [quant Large Cap Fund scheme page](https://quantmutual.com/equity/quant-Large-Cap-Fund) | 3 December 2026 |
| 3 | [quant Flexi Cap Fund scheme page](https://quantmutual.com/equity/Quant-flexi-cap-fund) | 3 December 2026 |
| 4 | [quant ELSS Tax Saver Fund scheme page](https://quantmutual.com/equity/tax-plan) | 3 December 2026 |
| 5 | [quant Small Cap Fund scheme page](https://quantmutual.com/equity/income-bond) | 3 December 2026 |
| 6 | [quant Mid Cap Fund scheme page](https://quantmutual.com/equity/Opportunities-Fund) | 3 December 2026 |
| 7 | [quant Large Cap Fund SID](https://quantmutual.com/Admin/SIDPdf/SID%20quant%20Large%20Cap%20Fund%20September%202026.pdf) | 30 November 2026 |
| 8 | [quant Flexi Cap Fund SID](https://quantmutual.com/Admin/SIDPdf/SID%20quant%20Flexi%20Cap%20Fund%20September%202026.pdf) | 30 November 2026 |
| 9 | [quant ELSS Tax Saver Fund SID](https://quantmutual.com/Admin/SIDPdf/SID%20quant%20ELSS%20Tax%20Saver%20Fund%20September%202026.pdf) | 30 November 2026 |
| 10 | [quant Small Cap Fund SID](https://quantmutual.com/Admin/SIDPdf/SID%20quant%20Small%20Cap%20Fund%20September%202026.pdf) | 27 November 2026 |
| 11 | [quant Mid Cap Fund SID](https://quantmutual.com/Admin/SIDPdf/SID%20quant%20Mid%20Cap%20Fund%20September%202026.pdf) | 30 November 2026 |
| 12 | [quant Large Cap Fund KIM](https://quantmutual.com/Admin/SIDPdf/KIM_quant%20Large%20Cap%20Fund_SEPT%20%202026.pdf) | 30 November 2026 |
| 13 | [quant Flexi Cap Fund KIM](https://quantmutual.com/Admin/SIDPdf/KIM_quant_Flexi_Cap_Fund_Sept_2026.pdf) | 30 November 2026 |
| 14 | [quant ELSS Tax Saver Fund KIM](https://quantmutual.com/Admin/SIDPdf/KIM_quant%20ELSS%20Tax%20Saver%20Fund_Sep%2026.pdf) | 30 November 2026 |
| 15 | [quant Small Cap Fund KIM](https://quantmutual.com/Admin/SIDPdf/KIM_quant_Small_Cap_Fund_%20Sep_2026.pdf) | 30 November 2026 |
| 16 | [quant Mid Cap Fund KIM](https://quantmutual.com/Admin/SIDPdf/KIM_quant%20Mid%20Cap%20Fund_Sept%20%202026.pdf) | 30 November 2026 |
| 17 | [quant Mutual Fund: Capital Gains By Folio](https://invest.quantmutualfund.com/General/CapitalGainsByFolio) | 3 December 2026 |
| 18 | [AMFI Investor Corner](https://www.amfiindia.com/investor) | 3 December 2026 |
| 19 | [AMFI: Expense Ratio](https://www.amfiindia.com/investor/knowledge-center-info?zoneName=expenseRatio) | 3 December 2026 |
| 20 | [AMFI: Risks in Mutual Funds](https://www.amfiindia.com/investor/knowledge-center-info?zoneName=riskInMutualFunds) | 3 December 2026 |
| 21 | [SEBI Investor: Understanding the Riskometer](https://investor.sebi.gov.in/riskometer.html) | 3 December 2026 |
| 22 | [SEBI Investor: Exit Load](https://investor.sebi.gov.in/exit_load.html) | 3 December 2026 |
| 23 | [SEBI Investor: A Guide to ELSS](https://investor.sebi.gov.in/elss.html) | 3 December 2026 |
| 24 | [SEBI Investor: Regular and Direct Mutual Funds](https://investor.sebi.gov.in/regular_and_direct_mutual_funds.html) | 3 December 2026 |
| 25 | [SEBI Investor: Consolidated Account Statement](https://investor.sebi.gov.in/consolidated_account_statement.html) | 3 December 2026 |
