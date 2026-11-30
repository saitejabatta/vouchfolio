import { portfolioDocs } from "@/lib/data/documents";
import { loadPortfolio } from "@/lib/data/repository";
import { pca2, type Projection } from "./projection";
import type { Point } from "./types";

export type CorpusPassage = { id: string; title: string; kind: string; excerpt: string };
export type Corpus = { passages: CorpusPassage[]; projection: Projection | null; indexed: boolean };

const TTL = 60_000;
let cache: { at: number; corpus: Corpus } | null = null;

export const isIndexConfigured = () =>
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.GEMINI_API_KEY);

async function fromIndex(): Promise<Corpus | null> {
  const { serviceClient } = await import("./indexer");
  const { data, error } = await serviceClient()
    .from("chunks")
    .select("id, content, embedding, documents(title, source_type)")
    .not("embedding", "is", null)
    .order("id")
    .limit(600);
  if (error) throw new Error(error.message);
  if (!data?.length) return null;
  const rows = data as unknown as { id: string; content: string; embedding: string | number[]; documents: { title: string; source_type: string } | null }[];
  const passages = rows.map((r) => ({ id: r.id, title: r.documents?.title ?? "Source", kind: r.documents?.source_type ?? "project", excerpt: r.content }));
  const vectors = rows.map((r) => (typeof r.embedding === "string" ? (JSON.parse(r.embedding) as number[]) : r.embedding));
  return { passages, projection: pca2(vectors), indexed: true };
}

/** The published passages. Without an index: the same content, word search only, and no map. */
export async function loadCorpus(fresh = false): Promise<Corpus> {
  if (!fresh && cache && Date.now() - cache.at < TTL) return cache.corpus;
  let corpus: Corpus | null = null;
  if (isIndexConfigured()) {
    corpus = await fromIndex().catch((err: Error) => {
      console.warn("[corpus] index unavailable:", err.message);
      return null;
    });
  }
  if (!corpus) {
    const docs = portfolioDocs(await loadPortfolio());
    corpus = { passages: docs.map((d, i) => ({ id: `local-${i}`, title: d.title, kind: d.sourceType, excerpt: d.content })), projection: null, indexed: false };
  }
  cache = { at: Date.now(), corpus };
  return corpus;
}

export type MapPoint = Point & { id: string; title: string; kind: string; excerpt: string };

export async function knowledgeMap(): Promise<MapPoint[]> {
  const { passages, projection } = await loadCorpus();
  if (!projection) return [];
  return passages.map((p, i) => ({ ...p, excerpt: p.excerpt.slice(0, 240), ...projection.points[i] }));
}
