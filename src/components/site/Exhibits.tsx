"use client";

import { useState } from "react";

type DotExhibit = { id: string; title: string; before: number; after: number; unit: string; line: string };

/** 100 dots, so one dot is one percent. */
function Dots({ value, was, label }: { value: number; was: number; label: string }) {
  return (
    <div className="dots" role="img" aria-label={label}>
      {Array.from({ length: 100 }, (_, i) => <i key={i} className={i < value ? (i >= was ? "is-new" : "is-on") : ""} />)}
    </div>
  );
}

const DOTS: DotExhibit[] = [
  { id: "grounded", title: "Grounded answers", before: 78, after: 93, unit: "of 100 answers grounded", line: "raising grounded-answer accuracy from 78% to 93%" },
  { id: "f1", title: "Document classification", before: 82, after: 91, unit: "macro-F1 × 100", line: "raising macro-F1 from 0.82 to 0.91" },
  { id: "routing", title: "Document routing", before: 76, after: 89, unit: "F1 × 100", line: "took F1 from 0.76 to 0.89" },
];

function BeforeAfter({ exhibits }: { exhibits: DotExhibit[] }) {
  const [index, setIndex] = useState(0);
  const [after, setAfter] = useState(true);
  const e = exhibits[Math.min(index, exhibits.length - 1)];
  const value = after ? e.after : e.before;
  return (
    <article className="exhibit">
      <div className="exhibit-tabs" role="group" aria-label="Result">{exhibits.map((x, i) => <button key={x.id} aria-pressed={i === index} onClick={() => setIndex(i)}>{x.title}</button>)}</div>
      <p className="exhibit-figure"><strong>{value}</strong> {e.unit}</p>
      <Dots value={value} was={e.before} label={`${value} ${e.unit}`} />
      <div className="exhibit-foot">
        <div className="toggle" role="group" aria-label="Before or after"><button aria-pressed={!after} onClick={() => setAfter(false)}>Before</button><button aria-pressed={after} onClick={() => setAfter(true)}>After</button></div>
        <p>Résumé: “…{e.line}…”</p>
      </div>
    </article>
  );
}

const normal = (x: number, mean: number, sd: number) => Math.exp(-((x - mean) ** 2) / (2 * sd * sd)) / (sd * 2.5066);
const tail = (t: number, mean: number, sd: number) => {
  let area = 0;
  for (let x = t; x <= 1.4; x += 0.002) area += normal(x, mean, sd) * 0.002;
  return Math.min(1, area);
};
const LEGIT = { mean: 0.32, sd: 0.13, n: 9900 };
const FRAUD = { mean: 0.68, sd: 0.14, n: 100 };
const curve = (d: typeof LEGIT, peak: number) =>
  Array.from({ length: 101 }, (_, i) => `${i ? "L" : "M"}${i * 6} ${(190 - (normal(i / 100, d.mean, d.sd) / 3.1) * peak).toFixed(1)}`).join("");

/** A toy for feeling the trade-off behind the fraud work. Synthetic by construction, and labelled so. */
function ThresholdLab() {
  const [t, setT] = useState(0.55);
  const caught = Math.round(tail(t, FRAUD.mean, FRAUD.sd) * FRAUD.n);
  const alarms = Math.round(tail(t, LEGIT.mean, LEGIT.sd) * LEGIT.n);
  const precision = caught + alarms ? Math.round((caught / (caught + alarms)) * 100) : 0;
  return (
    <article className="exhibit">
      <h3>Move the threshold</h3>
      <p>10,000 transactions, 100 of them fraud. Where would you draw the line?</p>
      <svg className="lab" viewBox="0 0 600 200" role="img" aria-label={`At threshold ${t.toFixed(2)}: ${caught} of 100 frauds caught, ${alarms} good customers flagged.`}>
        <path className="lab-legit" d={`${curve(LEGIT, 170)}L600 190L0 190Z`} />
        <path className="lab-fraud" d={`${curve(FRAUD, 120)}L600 190L0 190Z`} />
        <line x1={t * 600} x2={t * 600} y1={4} y2={190} />
      </svg>
      <input type="range" min={0.2} max={0.9} step={0.01} value={t} onChange={(e) => setT(Number(e.target.value))} aria-label="Fraud score threshold" aria-valuetext={`${t.toFixed(2)}, ${caught} frauds caught, ${alarms} false alarms`} />
      <dl className="lab-read"><div><dt>Frauds caught</dt><dd>{caught} of 100</dd></div><div><dt>Good customers flagged</dt><dd>{alarms.toLocaleString("en-US")}</dd></div><div><dt>Precision</dt><dd>{precision}%</dd></div></dl>
      <p className="exhibit-note">Invented data, to show the trade-off only. It isn&apos;t from any employer.</p>
    </article>
  );
}

export function Exhibits({ lines }: { lines: string[] }) {
  const supported = DOTS.filter((d) => lines.some((l) => l.includes(d.line)));
  return (
    <section className="band" id="exhibits" aria-labelledby="exhibits-title">
      <h2 id="exhibits-title">See it, then question it</h2>
      <div className="exhibits">{supported.length > 0 && <BeforeAfter exhibits={supported} />}<ThresholdLab /></div>
    </section>
  );
}
