import type { Claim } from "@/components/site/Hero";
import { formatMonth } from "./documents";
import type { Experience } from "./types";

const WANTED: { text: string; line: string }[] = [
  { text: "RAG that went from 78% to 93% grounded answers", line: "grounded-answer accuracy from 78% to 93%" },
  { text: "fraud models with 19% fewer false positives", line: "reducing false positives 19%" },
  { text: "monitoring that cut production ML incidents 38%", line: "reducing production ML incidents 38%" },
];

/** A headline claim is only clickable if the line backing it is still published. */
export function headlineClaims(experience: Experience[]): Claim[] {
  return WANTED.flatMap(({ text, line }) => {
    for (const e of experience) {
      const source = e.highlights.find((h) => h.includes(line));
      if (source) return [{ text, source: { label: `${e.role}, ${e.org}, ${formatMonth(e.startDate)} to ${e.endDate ? formatMonth(e.endDate) : "present"}`, line: source } }];
    }
    return [];
  });
}
