"use client";

import { useState } from "react";
import type { MapPoint } from "@/lib/rag/corpus";
import type { Passage, Point } from "@/lib/rag/types";

const W = 640, H = 480, PAD = 34;
const at = (p: Point) => ({ cx: PAD + p.x * (W - PAD * 2), cy: PAD + (1 - p.y) * (H - PAD * 2) });

export const KIND: Record<string, string> = {
  experience: "Experience", project: "Project", repo_readme: "README", skill: "Skills", education: "Education", profile: "Profile", resume: "Résumé",
};
const SHAPE: Record<string, "dot" | "square" | "ring"> = { experience: "dot", profile: "dot", education: "dot", resume: "dot", project: "square", repo_readme: "square", skill: "ring" };

type Props = { points: MapPoint[]; query?: Point | null; passages?: Passage[]; cited?: number[]; caption: string };

/** Every mark is a real passage, placed by its real embedding. */
export function KnowledgeMap({ points, query = null, passages = [], cited = [], caption }: Props) {
  const [focus, setFocus] = useState<string | null>(null);
  const rank = new Map(passages.map((p) => [p.id, p.n]));
  const shown = points.find((p) => p.id === focus);
  const asked = passages.length > 0;

  return (
    <figure className="kmap">
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`${caption} ${points.length} passages.`}>
        {query && points.filter((p) => rank.has(p.id)).map((p) => {
          const a = at(query), b = at(p), used = cited.includes(rank.get(p.id)!);
          return <line key={p.id} className={used ? "kmap-line is-cited" : "kmap-line"} x1={a.cx} y1={a.cy} x2={b.cx} y2={b.cy} pathLength={1} />;
        })}
        {points.map((p) => {
          const { cx, cy } = at(p);
          const n = rank.get(p.id);
          const cls = ["kmap-point", `is-${SHAPE[p.kind] ?? "dot"}`, n ? "is-hit" : asked ? "is-dim" : "", n && cited.includes(n) ? "is-cited" : "", focus === p.id ? "is-focus" : ""].join(" ");
          return (
            <g key={p.id} className={cls} onPointerEnter={() => setFocus(p.id)} onPointerLeave={() => setFocus(null)} onClick={() => setFocus(p.id)}>
              <circle className="kmap-hit" cx={cx} cy={cy} r={13} />
              {SHAPE[p.kind] === "square" ? <rect x={cx - 4.5} y={cy - 4.5} width={9} height={9} /> : <circle cx={cx} cy={cy} r={SHAPE[p.kind] === "ring" ? 4.5 : 5} />}
              {n && <text x={cx + 9} y={cy - 7}>{n}</text>}
            </g>
          );
        })}
        {query && (() => { const { cx, cy } = at(query); return <g className="kmap-query"><circle cx={cx} cy={cy} r={9} /><path d={`M${cx - 4} ${cy}h8M${cx} ${cy - 4}v8`} /></g>; })()}
      </svg>
      <figcaption>
        {shown ? <><strong>{KIND[shown.kind] ?? shown.kind}: {shown.title}</strong> {shown.excerpt}</> : <>{caption}</>}
      </figcaption>
      <ul className="kmap-key" aria-hidden="true"><li><i className="is-dot" />Career</li><li><i className="is-square" />Project</li><li><i className="is-ring" />Skills</li>{query && <li><i className="is-query" />Your question</li>}</ul>
    </figure>
  );
}
