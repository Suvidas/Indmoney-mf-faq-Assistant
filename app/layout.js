import { Figtree } from "next/font/google";
import MoneySutra from "../components/MoneySutra.js";
import { FUNDS } from "../data/funds.js";
import "./globals.css";

const figtree = Figtree({ subsets: ["latin"], display: "swap" });

export const metadata = {
  title: "Money Sutra: mutual fund facts (student prototype)",
  description: "A student prototype of a facts-only mutual fund chatbot. Not the official INDmoney app.",
};

export const viewport = { themeColor: "#233463" };

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN">
      <body className={figtree.className}>
        <div className="phone">
          <div className="app" id="app">{children}</div>
          <MoneySutra funds={FUNDS.map(({ id, name }) => ({ id, name }))} />
          <p className="soon" id="soon" popover="auto">This part isn't in the prototype. Try the Money Sutra chat instead.</p>
        </div>
      </body>
    </html>
  );
}
