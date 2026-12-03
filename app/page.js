import { ArrowRight, ArrowUpRight, Banknote, Bell, ChartNoAxesCombined, CircleChevronUp, DollarSign, IndianRupee, Search, TrendingUp, UserRound } from "lucide-react";
import Link from "next/link";
import Soon from "../components/Soon.js";
import { FUNDS } from "../data/funds.js";

export default function Home() {
  return (
    <>
      <main className="screen home">
        <header className="top">
          <div className="bar">
            <Soon className="avatar" label="Profile"><UserRound size={20} /></Soon>
            <span className="actions">
              <Soon label="Notifications"><Bell /></Soon>
              <Soon label="Search"><Search /></Soon>
            </span>
          </div>
          <div className="sections">
            <h1>Mutual Funds</h1>
            <Soon>Watchlist</Soon>
            <Soon>NPS <ArrowUpRight size={18} /></Soon>
          </div>
          <div className="portfolio">
            <p>External Portfolio <TrendingUp size={18} /></p>
            <p className="amount">₹•••</p>
          </div>
        </header>

        <div className="chips">
          <Soon>My Funds</Soon>
          <span className="on" aria-current="true">Explore</span>
          <Soon>Orders</Soon>
          <Soon>SIPs</Soon>
        </div>

        <section aria-labelledby="sips">
          <h2 id="sips">SIPs starting at ₹500</h2>
          <ul className="cards">
            {FUNDS.map((fund) => (
              <li key={fund.id}>
                <Link href={`/funds/${fund.id}`}>
                  <span className="logo" aria-hidden="true">q</span>
                  <span className="house">{fund.house}</span>
                  <strong>{fund.short} Fund</strong>
                  <span className="fact"><b>{fund.expense}</b> Expense ratio</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link className="all" href="/funds">View All <ArrowRight size={20} /></Link>
        </section>
      </main>

      <nav className="tabs" aria-label="App">
        <Soon><IndianRupee />INDstocks</Soon>
        <Soon><DollarSign />US Stocks</Soon>
        <Soon><CircleChevronUp />MyIND</Soon>
        <span className="on" aria-current="page"><ChartNoAxesCombined />MutualFund</span>
        <Soon><Banknote />Insta Cash</Soon>
      </nav>
    </>
  );
}
