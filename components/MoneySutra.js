"use client";

import { SendHorizontal, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BLOCKED_MESSAGE, hasPersonalData } from "../lib/privacy.js";

const GREETING = "Hey, hi! I'm Money Sutra, the AI chatbot of INDmoney. What would you like to discuss?";
const EXAMPLES = {
  fund: ["What is the expense ratio?", "What is the exit load?", "How do I download my capital-gains statement?"],
  general: ["What is the expense ratio of quant Small Cap Fund?", "What is the ELSS lock-in period?", "How do I download my capital-gains statement?"],
};

const Logo = () => (
  <svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 4C8.8 4 3.5 8.7 3.5 14.8c0 3.3 1.6 6.2 4.2 8.2L7 28l5.2-2.8c1.2.3 2.5.4 3.8.4 7.200 0 12.500-4.700 12.500-10.800S23.200 4 16 4Z" />
    <path d="M11.500 9.800h9M11.500 13.300h9M11.500 9.800h2.700c4.600 0 4.600 7 0 7h-2.700l5.800 4.700" />
  </svg>
);

export default function MoneySutra({ funds }) {
  const path = usePathname();
  const fund = funds.find(({ id }) => path === `/funds/${id}`); // the fund on screen, if any
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const lastPath = useRef(null);
  const launcher = useRef(null);
  const panel = useRef(null);
  const log = useRef(null);

  // While the chat is open, the page behind it can't be reached.
  useEffect(() => {
    document.getElementById("app").inert = open;
    if (!open) return;
    panel.current.focus();
    const onBack = () => {
      setOpen(false);
      requestAnimationFrame(() => launcher.current?.focus());
    };
    window.addEventListener("popstate", onBack);
    return () => window.removeEventListener("popstate", onBack);
  }, [open]);

  // Show the newest question and its answer.
  useEffect(() => {
    const last = log.current?.querySelector(".entry:last-child");
    if (last) log.current.scrollTop = last.offsetTop - 16;
  }, [entries, open]);

  // Opening the chat adds a step to the history, so the phone's Back button closes it
  // and the fund page stays. The Close button takes the same step back.
  function show() {
    // A different page starts a new chat, so one fund's answers never show on another's page.
    if (lastPath.current !== path) setEntries([]);
    lastPath.current = path;
    window.history.pushState(null, "");
    setOpen(true);
  }
  const close = () => window.history.back();

  // chosen: the fund tapped after "Which fund are you asking about?"
  async function ask(text, chosen) {
    const question = text.trim();
    if (!question || busy) return;
    setDraft("");
    const id = crypto.randomUUID();

    // Personal details stop here: the message is not sent, shown or kept.
    if (hasPersonalData(question)) {
      setEntries((all) => [...all, { id, reply: { kind: "blocked", text: BLOCKED_MESSAGE } }]);
      return;
    }

    const last = entries.at(-1);
    const previous = last?.reply?.kind === "choose" ? last.asked : undefined; // lets "all of them" complete it
    setEntries((all) => [...all, { id, asked: question, question: chosen ? chosen.label : question }]);
    setBusy(true);
    let reply;
    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, viewing: fund?.id, chosen: chosen?.fund, previous }),
      });
      reply = await response.json();
      if (!response.ok) reply = { kind: "error", text: reply.error };
    } catch {
      reply = { kind: "error", text: "The answer didn't load. Check your connection and ask again." };
    }
    setEntries((all) => all.map((entry) => (entry.id === id ? { ...entry, reply } : entry)));
    setBusy(false);
  }

  if (!open) {
    return (
      <button type="button" className="launcher" ref={launcher} onClick={show} aria-label="Chat with Money Sutra">
        <Logo />
      </button>
    );
  }

  return (
    <div className="backdrop" onClick={(event) => event.target === event.currentTarget && close()}>
      <section className="chat" role="dialog" aria-modal="true" aria-labelledby="chat-title" tabIndex={-1} ref={panel} onKeyDown={(event) => event.key === "Escape" && close()}>
        <header>
          <span className="badge"><Logo /></span>
          <h2 id="chat-title">Money Sutra</h2>
          <button type="button" onClick={close} aria-label="Close chat"><X size={22} strokeWidth={2.75} /></button>
        </header>

        <div className="log" ref={log} aria-live="polite">
          <div className="welcome">
            <p className="bubble">{GREETING}</p>
            <ul className="options">
              {EXAMPLES[fund ? "fund" : "general"].map((example) => (
                <li key={example}><button type="button" onClick={() => ask(example)} disabled={busy}>{example}</button></li>
              ))}
            </ul>
            <p className="facts-only">Facts-only. No investment advice.</p>
          </div>
          {entries.map((entry) => (
            <div className="entry" key={entry.id}>
              {entry.question && <p className="bubble mine">{entry.question}</p>}
              {entry.reply ? <Reply reply={entry.reply} onAsk={ask} busy={busy} /> : <p className="bubble">Checking the official documents…</p>}
            </div>
          ))}
        </div>

        <form onSubmit={(event) => { event.preventDefault(); ask(draft); }}>
          <div className="row">
            <input aria-label="Your question" value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={300} autoComplete="off" placeholder="Ask about a fund" />
            <button type="submit" disabled={busy || !draft.trim()} aria-label="Send"><SendHorizontal size={20} /></button>
          </div>
          <p>Don't share your PAN, Aadhaar, phone, email, account number or OTP.</p>
        </form>
      </section>
    </div>
  );
}

function Reply({ reply, onAsk, busy }) {
  return (
    <>
      <div className={`bubble ${reply.kind}`}>
        <p>{reply.text}</p>
        {reply.items && (
          <dl className="facts">
            {reply.items.map((item) => (
              <div key={item.fund}>
                <dt>{item.fund}</dt>
                <dd>{item.value}</dd>
                {item.links.map((l) => <dd className="source" key={l.title}>Source: <a href={l.url} target="_blank" rel="noreferrer">{l.title}</a></dd>)}
              </div>
            ))}
          </dl>
        )}
        {reply.link && <p className="source">Source: <a href={reply.link.url} target="_blank" rel="noreferrer">{reply.link.title}</a></p>}
        {reply.updated && <p className="source">Last updated from sources: {reply.updated}</p>}
        {reply.note && <p className="note">{reply.note}</p>}
      </div>
      {reply.options && (
        <ul className="options">
          {reply.options.map((option) => (
            <li key={option.label}><button type="button" onClick={() => onAsk(option.question, option.fund ? option : undefined)} disabled={busy}>{option.label}</button></li>
          ))}
        </ul>
      )}
    </>
  );
}
