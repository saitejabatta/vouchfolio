export const STAGES = [
  { id: "route", label: "Route", does: "Decide whether a fixed answer covers this" },
  { id: "embed", label: "Embed", does: "Turn the question into a vector" },
  { id: "vector", label: "Vector search", does: "Nearest passages in pgvector" },
  { id: "lexical", label: "Word search", does: "Passages sharing rare words" },
  { id: "fuse", label: "Fuse", does: "Merge both rankings" },
  { id: "select", label: "Select", does: "Drop weak and duplicate passages" },
  { id: "write", label: "Write", does: "Draft from the selected passages only" },
  { id: "verify", label: "Verify", does: "Check each sentence against its citation" },
] as const;

export type StageId = (typeof STAGES)[number]["id"];
export type StageStatus = "idle" | "active" | "done" | "skipped" | "failed" | "stopped";

export type Passage = {
  n: number;
  id: string;
  title: string;
  kind: string;
  excerpt: string;
  /** Cosine similarity; null when only word search ran. */
  similarity: number | null;
};

export type AnswerMode = "fixed" | "written" | "quoted" | "unknown";
export type Strength = { label: "Strong" | "Good" | "Limited"; score: number; relevance: number; coverage: number; sources: number };
export type Point = { x: number; y: number };

/** Stream contract, v1. Durations are measured, never invented. */
export type RagEvent =
  | { type: "stage"; stage: StageId; status: "active" | "done" | "skipped" | "failed"; detail: string; ms?: number }
  | { type: "passages"; passages: Passage[]; query: Point | null }
  | { type: "token"; token: string }
  | { type: "citations"; cited: number[] }
  | { type: "lead" }
  | { type: "notice"; message: string }
  | { type: "done"; mode: AnswerMode; strength: Strength | null; followups: string[]; ms: number }
  | { type: "error"; message: string };
