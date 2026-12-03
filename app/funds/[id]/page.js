import { AlarmClockPlus, ChevronLeft, CircleArrowOutUpRight, HandCoins, Scale, Share, Sprout } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Riskometer from "../../../components/Riskometer.js";
import Soon from "../../../components/Soon.js";
import { FUNDS, findFund } from "../../../data/funds.js";
import { SOURCES } from "../../../data/sources.js";

export const generateStaticParams = () => FUNDS.map(({ id }) => ({ id }));

export default async function FundPage({ params }) {
  const fund = findFund((await params).id);
  if (!fund) notFound();
  const factsheet = SOURCES[fund.sources.factsheet];

  return (
    <>
      <main className="screen fund">
        <div className="bar">
          <Link href="/funds" aria-label="Back to all funds"><ChevronLeft size={30} /></Link>
          <span className="actions">
            <Soon label="Compare"><Scale /></Soon>
            <Soon label="Set an alert"><AlarmClockPlus /></Soon>
            <Soon label="Share"><Share /></Soon>
          </span>
        </div>
        <h1>{fund.name.replace("quant", "Quant")} Direct</h1>
        <p className="benchmark">Benchmark: {fund.benchmark}</p>
        <dl className="stats">
          <div><dt>Expense ratio</dt><dd>{fund.expense}</dd></div>
          <div><dt>Exit load</dt><dd>{fund.exitShort}</dd></div>
          <div><dt>Minimum SIP</dt><dd>{fund.sip}</dd></div>
        </dl>
        <Riskometer level={fund.risk} />
        <section className="sheet">
          <div className="sheet-tabs">
            <span className="on" aria-current="true">Details</span>
            <Soon>Folios</Soon>
            <Soon>Orders</Soon>
          </div>
          <dl className="details">
            <div><dt>Minimum one-time investment</dt><dd>{fund.lump}</dd></div>
            <div><dt>Lock-in period</dt><dd>{fund.lockin.replace(/ from.*/, "")}</dd></div>
          </dl>
          <p className="from">
            Fees and minimums are from the <a href={`${factsheet.url}#page=${fund.pages.factsheet}`} target="_blank" rel="noreferrer">official factsheet</a>, as on {factsheet.date}.
          </p>
        </section>
      </main>
      <div className="invest">
        <Soon className="sip"><Sprout size={22} />SIP</Soon>
        <Soon className="once"><HandCoins size={22} />One-time</Soon>
        <Soon className="sell"><CircleArrowOutUpRight size={22} />Sell</Soon>
      </div>
    </>
  );
}
