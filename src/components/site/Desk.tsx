"use client";

import { useEffect, useRef, useState } from "react";
import { AskBar } from "./AskBar";
import { KIND, KnowledgeMap } from "./KnowledgeMap";
import { LeadForm } from "./LeadForm";
import { useDesk, type Turn } from "./useDesk";

const ms = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)} s` : `${n < 10 ? n.toFixed(1) : Math.round(n)} ms`);
const MODE = { fixed: "Fixed answer", written: "Every sentence checked against its source", quoted: "Word for word from the sources", unknown: "Not in the sources" } as const;

export function Desk({ prompts }: { prompts: string[] }) {
  const { open, setOpen, turns, map, ask, busy } = useDesk();
  const dialog = useRef<HTMLDialogElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<{ turn: number; n: number } | null>(null);
  const current = turns.at(-1);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      el.querySelector<HTMLInputElement>("[data-autofocus]")?.focus();
    }
    if (!open && el.open) el.close();
  }, [open]);

  const count = turns.length;
  useEffect(() => {
    if (count) end.current?.scrollIntoView({ block: "end" });
  }, [count, current?.state]);

  const announce = !current ? "" : current.state === "running" ? "Looking through the sources" : current.text || current.notice || "";
  return (
    <dialog ref={dialog} className="desk" aria-label="Ask Vouchfolio" onClose={() => setOpen(false)}>
      <header className="desk-bar"><span className="mark"><b>Vouch</b>folio</span><button className="quiet" onClick={() => setOpen(false)}>Close</button></header>
      <div className="desk-body">
        <section className="desk-thread" aria-label="Conversation">
          {!turns.length && <div className="desk-empty"><h2>What would you like to check?</h2><ul>{prompts.map((p) => <li key={p}><button onClick={() => ask(p)}>{p}</button></li>)}</ul></div>}
          {turns.map((t) => <Answer key={t.id} turn={t} picked={picked?.turn === t.id ? picked.n : null} onPick={(n) => setPicked({ turn: t.id, n })} onAsk={ask} busy={busy} />)}
          <div ref={end} />
        </section>
        <aside className="desk-side" aria-label="How this answer was made">
          {map.length > 0 && <KnowledgeMap points={map} query={current?.query} passages={current?.passages} cited={current?.cited} caption={current?.query ? "Your question, placed among everything this site knows." : "Everything this site knows, placed by meaning."} />}
          {current && <Stages turn={current} />}
        </aside>
      </div>
      <footer className="desk-foot"><AskBar label="Ask about Sai's work" autoFocus /></footer>
      <p className="sr-only" role="status">{announce}</p>
    </dialog>
  );
}

function Answer({ turn, picked, onPick, onAsk, busy }: { turn: Turn; picked: number | null; onPick: (n: number) => void; onAsk: (q: string) => void; busy: boolean }) {
  const cite = (n: number, key: number) => (
    <button key={key} className={picked === n ? "cite is-on" : "cite"} onClick={() => onPick(n)} aria-label={`Show source ${n}`}>{n}</button>
  );
  const sources = turn.passages.filter((p) => turn.cited.includes(p.n));
  return (
    <article className="turn" aria-busy={turn.state === "running"}>
      <h2 className="turn-q">{turn.question}</h2>
      <div className="turn-grid">
        <div className="turn-a">
          {turn.text.split("\n\n").filter(Boolean).map((para, i) => (
            <p key={i}>{para.split(/(\[\d+\]|https:\/\/\S+[^\s.,]|\/resume)/).map((part, k) => {
              const n = /^\[(\d+)\]$/.exec(part);
              if (n) return cite(Number(n[1]), k);
              return /^(https:|\/resume)/.test(part) ? <a key={k} href={part}>{part.replace("https://", "")}</a> : part;
            })}</p>
          ))}
          {turn.state === "running" && !turn.text && <p className="turn-wait">Reading the sources…</p>}
          {turn.notice && <p className="turn-notice">{turn.notice}</p>}
          {turn.state === "stopped" && <p className="turn-notice">You stopped this answer.</p>}
          {turn.lead && <LeadForm question={turn.question} />}
          {turn.mode && turn.mode !== "fixed" && (
            <p className="turn-meta">{MODE[turn.mode]}{turn.strength && <>. Evidence: <strong>{turn.strength.label}</strong>, {turn.strength.sources} {turn.strength.sources === 1 ? "source" : "sources"}</>}{turn.ms !== null && <>. {ms(turn.ms)}</>}</p>
          )}
          {turn.followups.length > 0 && <ul className="follow">{turn.followups.map((f) => <li key={f}><button disabled={busy} onClick={() => onAsk(f)}>{f}</button></li>)}</ul>}
        </div>
        {sources.length > 0 && (
          <ol className="notes" aria-label="Sources">
            {sources.map((p) => (
              <li key={p.id} className={picked === p.n ? "note is-on" : "note"}>
                <b>{p.n}</b>
                <div><span>{KIND[p.kind] ?? p.kind}: {p.title}</span><blockquote>{p.excerpt}</blockquote></div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </article>
  );
}

function Stages({ turn }: { turn: Turn }) {
  return (
    <ol className="stages">
      {turn.stages.map((s) => (
        <li key={s.id} className={`stage is-${s.status}`}>
          <span className="stage-dot" aria-hidden="true" />
          <span className="stage-name">{s.label}<span className="sr-only">, {s.status}</span></span>
          <span className="stage-detail">{s.detail}</span>
          <span className="stage-ms">{s.ms !== undefined ? ms(s.ms) : ""}</span>
        </li>
      ))}
    </ol>
  );
}
