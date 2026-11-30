import { loadPortfolio } from "@/lib/data/repository";
import { hasModel, streamModel } from "@/lib/llm/provider";
import { loadCorpus } from "./corpus";
import { buildPrompt, SentenceBuffer, SYSTEM_RULES, verifySentence } from "./grounding";
import { embedQuestion, fuse, labelled, lexicalSearch, locate, preferAsked, select, vectorSearch, type Hit } from "./retriever";
import { routeQuery, type FixedIntent } from "./router";
import { terms } from "./text";
import { STAGES, type RagEvent, type StageId, type Strength } from "./types";

type Emit = (event: RagEvent) => void;

const FOLLOWUPS = ["What did Sai build at JPMorgan Chase?", "How did Sai reduce hallucinations?", "Which projects show statistics work?", "What did Sai do at NTT Data?"];

async function fixedAnswer(intent: FixedIntent): Promise<string> {
  const { profile } = await loadPortfolio();
  const s = profile.socials;
  switch (intent) {
    case "resume": return "The full résumé is at /resume, ready to read or print.";
    case "github": return `The code is on GitHub: ${s.github}`;
    case "contact": return [s.email && `Email ${s.email}`, s.phone && `call ${s.phone}`, s.linkedin && `or connect on LinkedIn: ${s.linkedin}`].filter(Boolean).join(", ") + ".";
    case "hire": return "Leave your details and Sai will reply to you directly.";
    case "owner": return "That one is Sai's to answer, so I won't guess. You can ask directly below.";
  }
}

function strengthOf(hits: Hit[], coverage: number): Strength {
  const relevance = Math.max(0, ...hits.map((h) => Math.max(h.lexical, h.similarity === null ? 0 : Math.min(1, Math.max(0, (h.similarity - 0.45) / 0.35)))));
  const sources = new Set(hits.map((h) => h.title)).size;
  // Measurable properties of the evidence, not a model's opinion of itself. Weak matches can't read as strong.
  const score = Math.min(0.6 * relevance + 0.25 * coverage + 0.15 * Math.min(1, sources / 2), relevance + 0.25);
  return { score, label: score >= 0.75 ? "Strong" : score >= 0.5 ? "Good" : "Limited", relevance, coverage, sources };
}

/** The passage's own sentences closest to the question, word for word. */
function quote(hit: Hit, query: string): string {
  const wanted = new Set(terms(query));
  const parts = hit.excerpt.split(/(?<=[.!?])\s+|\n+/).filter((p) => p.trim().length > 3);
  const ranked = parts.map((p, i) => ({ p, i, score: terms(p).filter((t) => wanted.has(t)).length })).sort((a, b) => b.score - a.score || a.i - b.i);
  return ranked.slice(0, 2).sort((a, b) => a.i - b.i).map((r) => r.p.trim()).join(" ");
}

export async function answer(query: string, emit: Emit, signal: AbortSignal): Promise<void> {
  const began = performance.now();
  const since = (t: number) => Math.round((performance.now() - t) * 10) / 10;
  const start = (stage: StageId, detail: string) => {
    emit({ type: "stage", stage, status: "active", detail });
    return performance.now();
  };
  const finish = (stage: StageId, detail: string, t: number) => emit({ type: "stage", stage, status: "done", detail, ms: since(t) });
  const skip = (detail: string, ...stages: StageId[]) => stages.forEach((stage) => emit({ type: "stage", stage, status: "skipped", detail }));
  const followups = FOLLOWUPS.filter((f) => f.toLowerCase() !== query.trim().toLowerCase()).slice(0, 3);
  const done = (mode: "fixed" | "written" | "quoted" | "unknown", strength: Strength | null) => emit({ type: "done", mode, strength, followups, ms: since(began) });

  let t = start("route", "Reading the question");
  const { fixed } = routeQuery(query);
  finish("route", fixed ? "A fixed answer covers this" : "Needs evidence", t);
  if (fixed) {
    skip("Not needed", ...STAGES.map((s) => s.id).filter((id) => id !== "route"));
    emit({ type: "token", token: await fixedAnswer(fixed) });
    if (fixed === "hire" || fixed === "owner") emit({ type: "lead" });
    return done("fixed", null);
  }

  let corpus = await loadCorpus();
  let vector: number[] | null = null;
  let near: Map<string, number> | null = null;
  if (corpus.indexed) {
    t = start("embed", "gemini-embedding-2");
    try {
      vector = await embedQuestion(query);
      finish("embed", `${vector.length} dimensions`, t);
      t = start("vector", "pgvector, cosine distance");
      near = await vectorSearch(vector);
      // The index was rebuilt since this server cached it: passage ids no longer line up.
      const known = new Set(corpus.passages.map((p) => p.id));
      if ([...near.keys()].some((id) => !known.has(id))) corpus = await loadCorpus(true);
      finish("vector", `${near.size} nearest of ${corpus.passages.length}`, t);
    } catch (err) {
      signal.throwIfAborted();
      console.warn("[answer] vector path failed:", (err as Error).message);
      const stage = vector ? "vector" : "embed";
      emit({ type: "stage", stage, status: "failed", detail: "Unavailable, using word search" });
      if (!vector) skip("No query vector", "vector");
    }
  } else {
    skip("No vector index available", "embed", "vector");
  }
  signal.throwIfAborted();

  t = start("lexical", "Matching rare words");
  const lexical = lexicalSearch(corpus, query);
  finish("lexical", `${lexical.size} share words`, t);
  t = start("fuse", "Merging rankings");
  const fused = fuse(corpus, near, lexical);
  finish("fuse", near ? `${fused.length} candidates, two rankings` : `${fused.length} candidates, words only`, t);
  t = start("select", "Filtering");
  const hits = select(preferAsked(fused, query));
  finish("select", `${hits.length} kept, ${fused.length - hits.length} dropped`, t);
  emit({
    type: "passages",
    passages: hits.map((h, i) => ({ n: i + 1, id: h.id, title: h.title, kind: h.kind, excerpt: h.excerpt, similarity: h.similarity })),
    query: vector ? await locate(vector) : null,
  });

  const unknown = () => {
    emit({ type: "token", token: "The published sources don't answer that, so I won't guess." });
    done("unknown", null);
  };
  if (!hits.length) {
    skip("Nothing relevant to write from", "write", "verify");
    return unknown();
  }

  const quoted = () => {
    const top = hits.slice(0, 3);
    emit({ type: "token", token: top.map((h, i) => `${quote(h, query)} [${i + 1}]`).join("\n\n") });
    emit({ type: "citations", cited: top.map((_, i) => i + 1) });
    done("quoted", strengthOf(top, 1));
  };
  if (!hasModel()) {
    skip("No model configured, quoting sources", "write", "verify");
    return quoted();
  }

  const writing = start("write", "Waiting for the model");
  const cited = new Set<number>();
  let accepted = 0, withheld = 0, declined = false, verifying: number | null = null, checkMs = 0;
  const evidence = hits.map((h) => ({ title: labelled(h), excerpt: h.excerpt }));
  const buffer = new SentenceBuffer();
  const take = (sentences: string[]) => {
    for (const sentence of sentences) {
      verifying ??= start("verify", "Checking sentences");
      const c = performance.now();
      const verdict = /^INSUFFICIENT\b/.test(sentence) ? null : verifySentence(sentence, evidence);
      checkMs += performance.now() - c;
      if (!verdict) declined = true;
      else if (!verdict.ok) {
        withheld++;
        console.info("[verify] withheld:", verdict.reason);
      } else {
        emit({ type: "token", token: `${accepted ? " " : ""}${verdict.text}` });
        accepted++;
        verdict.cited.forEach((n) => cited.add(n));
      }
    }
  };

  const { profile } = await loadPortfolio();
  let model = "";
  try {
    const system = `${SYSTEM_RULES}${profile.systemPrompt ? `\n\nVoice: ${profile.systemPrompt}` : ""}`;
    for await (const part of streamModel(system, buildPrompt(query, evidence), signal, (m) => (model = m))) take(buffer.push(part));
    take(buffer.flush());
    finish("write", model, writing);
  } catch (err) {
    signal.throwIfAborted();
    console.warn("[answer] generation failed:", (err as Error).message);
    emit({ type: "stage", stage: "write", status: "failed", detail: "Model unavailable" });
    if (!accepted) emit({ type: "notice", message: "The language model is unavailable, so these are the closest passages, word for word." });
  }
  if (verifying === null) skip("Nothing was written", "verify");
  else emit({ type: "stage", stage: "verify", status: "done", detail: `${accepted} passed, ${withheld} withheld`, ms: Math.round(checkMs * 10) / 10 });

  if (accepted) {
    const used = [...cited].sort((a, b) => a - b);
    emit({ type: "citations", cited: used });
    return done("written", strengthOf(used.map((n) => hits[n - 1]), accepted / (accepted + withheld)));
  }
  if (declined) return unknown();
  if (withheld) emit({ type: "notice", message: "The draft didn't pass verification, so these are the closest passages, word for word." });
  quoted();
}
