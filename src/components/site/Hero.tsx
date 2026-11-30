"use client";

import { useState } from "react";
import { AskBar } from "./AskBar";
import { KnowledgeMap } from "./KnowledgeMap";
import { useDesk } from "./useDesk";

export type Claim = { text: string; source: { label: string; line: string } };

export function Hero({ lead, claims, location, prompts }: { lead: string; claims: Claim[]; location?: string; prompts: string[] }) {
  const { map, ask } = useDesk();
  const [open, setOpen] = useState<number | null>(null);
  const source = open === null ? null : claims[open].source;
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <h1 id="hero-title">Sai Teja Batta builds machine learning that can <span className="sweep">show its work.</span></h1>
        <p className="hero-lead">{lead}</p>
        <ul className="claims">
          {claims.map((c, i) => (
            <li key={c.text}><button className={open === i ? "claim is-on" : "claim"} aria-expanded={open === i} aria-controls="slip" onClick={() => setOpen(open === i ? null : i)}><span>{c.text}</span></button></li>
          ))}
        </ul>
        <div id="slip" aria-live="polite">
          {source && <div className="slip"><span>{source.label}</span><blockquote>{source.line}</blockquote></div>}
        </div>
        <AskBar label="Ask about Sai's work" />
        <ul className="prompts">{prompts.slice(0, 4).map((p) => <li key={p}><button onClick={() => ask(p)}>{p}</button></li>)}</ul>
        {location && <p className="hero-place">Based in {location.replace(/ \d{5}/, "").replace(", United States", "")}</p>}
      </div>
      {map.length > 0 && <div className="hero-map"><KnowledgeMap points={map} caption="Everything this site knows, placed by meaning. Ask something and your question lands here." /></div>}
    </section>
  );
}
