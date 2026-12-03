import { CalendarDays, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { FUNDS } from "../../data/funds.js";

export default function FundList() {
  return (
    <main className="screen list">
      <Link className="back" href="/" aria-label="Back to Mutual Funds"><ChevronLeft size={30} /></Link>
      <span className="picture" aria-hidden="true"><CalendarDays size={34} /></span>
      <h1>Explore SIPs starting <span>₹500</span></h1>
      <p className="count">{FUNDS.length} Funds</p>
      <ul>
        {FUNDS.map((fund) => (
          <li key={fund.id}>
            <Link href={`/funds/${fund.id}`}>
              <span className="logo" aria-hidden="true">q</span>
              <span className="name"><span className="house">{fund.house}</span><strong>{fund.short} Fund</strong></span>
              <span className="fact"><b>{fund.expense}</b> Expense ratio</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
