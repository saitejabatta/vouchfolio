import { loadCorpus, type Corpus } from "./corpus";
import { lexicalScorer } from "./text";
import type { Point } from "./types";

export type Hit = { id: string; title: string; kind: string; excerpt: string; similarity: number | null; lexical: number; score: number };

/** What a passage is, in words a visitor would use. */
const KIND_WORDS: Record<string, string> = { project: "Project", repo_readme: "Project README", experience: "Experience", skill: "Skills", education: "Education" };
export const labelled = (p: { kind: string; title: string }) => [KIND_WORDS[p.kind], p.title].filter(Boolean).join(": ");

/** Names are in every source, so leaving the owner's in pulls matches toward nothing in particular. */
const withoutOwner = (q: string) => q.replace(/\b(Sai(?:\s+Teja)?(?:\s+Batta)?)(?:['’]s)?\b\s*/gi, "").trim() || q;

export async function embedQuestion(query: string): Promise<number[]> {
  const { embedQuery } = await import("./embed");
  return embedQuery(withoutOwner(query));
}

const CANDIDATES = 20;

export async function vectorSearch(vector: number[]): Promise<Map<string, number>> {
  const { serviceClient } = await import("./indexer");
  const { data, error } = await serviceClient().rpc("match_chunks", { query_embedding: vector, match_count: CANDIDATES });
  if (error) throw new Error(error.message);
  return new Map(((data ?? []) as { id: string; similarity: number }[]).map((r) => [r.id, r.similarity]));
}

export function lexicalSearch(corpus: Corpus, query: string): Map<string, number> {
  const score = lexicalScorer(corpus.passages.map((p) => ({ id: p.id, text: `${labelled(p)} ${p.excerpt}` })), query);
  return new Map(corpus.passages.map((p) => [p.id, score(p.id)] as const).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]).slice(0, CANDIDATES));
}

/** Reciprocal-rank fusion. */
export function fuse(corpus: Corpus, vector: Map<string, number> | null, lexical: Map<string, number>): Hit[] {
  const rank = (scores: Map<string, number>) => new Map([...scores].sort((a, b) => b[1] - a[1]).map(([id], i) => [id, 1 / (20 + i)]));
  const v = vector ? rank(vector) : new Map<string, number>();
  const l = rank(lexical);
  return corpus.passages
    .map((p) => ({ ...p, similarity: vector?.get(p.id) ?? null, lexical: lexical.get(p.id) ?? 0, score: (v.get(p.id) ?? 0) + (l.get(p.id) ?? 0) }))
    .filter((h) => h.score > 0)
    .sort((a, b) => b.score - a.score);
}

export const MIN_SIMILARITY = 0.6;
export const MIN_LEXICAL = 0.35;
const MAX_PASSAGES = 6;

/** A question about one kind of thing looks there first. */
const ASKS: [RegExp, string[]][] = [[/\bprojects?\b/i, ["project", "repo_readme"]]];
export function preferAsked(hits: Hit[], query: string): Hit[] {
  const kinds = ASKS.find(([p]) => p.test(query))?.[1];
  return kinds ? [...hits].sort((a, b) => Number(kinds.includes(b.kind)) - Number(kinds.includes(a.kind))) : hits;
}

export function select(hits: Hit[]): Hit[] {
  const seen: string[] = [];
  const out: Hit[] = [];
  for (const hit of hits) {
    if ((hit.similarity ?? 0) < MIN_SIMILARITY && hit.lexical < MIN_LEXICAL) continue;
    const key = hit.excerpt.toLowerCase().replace(/\W+/g, "").slice(0, 300);
    if (seen.some((k) => k.includes(key) || key.includes(k))) continue;
    seen.push(key);
    out.push(hit);
    if (out.length === MAX_PASSAGES) break;
  }
  return out;
}

export async function locate(vector: number[]): Promise<Point | null> {
  return (await loadCorpus()).projection?.project(vector) ?? null;
}
