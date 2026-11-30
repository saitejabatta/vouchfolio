import { encodeSSE } from "@/lib/rag/events";
import { answer } from "@/lib/rag/orchestrator";
import type { RagEvent } from "@/lib/rag/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Best effort, per instance: enough to stop one client draining the model quota. */
const PER_MINUTE = 15;
const buckets = new Map<string, { tokens: number; at: number }>();

function allow(key: string): boolean {
  const now = Date.now();
  if (buckets.size > 2000) for (const [k, b] of buckets) if (now - b.at > 60_000) buckets.delete(k);
  const b = buckets.get(key) ?? { tokens: PER_MINUTE, at: now };
  const tokens = Math.min(PER_MINUTE, b.tokens + ((now - b.at) / 60_000) * PER_MINUTE);
  buckets.set(key, { tokens: Math.max(0, tokens - 1), at: now });
  return tokens >= 1;
}

/** POST /api/chat { query } → server-sent events, see lib/rag/types.ts. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { query?: unknown } | null;
  const query = typeof body?.query === "string" ? body.query.trim() : "";
  if (!query || query.length > 1000) return Response.json({ error: "Ask a question of 1 to 1000 characters." }, { status: 400 });
  if (!allow(req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for") ?? "unknown")) {
    return Response.json({ error: "That's a lot of questions at once. Try again in a moment." }, { status: 429 });
  }

  const abort = new AbortController();
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const emit = (event: RagEvent) => {
        if (!abort.signal.aborted) controller.enqueue(encoder.encode(encodeSSE(event)));
      };
      try {
        await answer(query, emit, abort.signal);
      } catch (err) {
        if (!abort.signal.aborted) {
          console.error("[chat]", (err as Error).message);
          emit({ type: "error", message: "The answer couldn't be finished. Please try again." });
        }
      } finally {
        if (!abort.signal.aborted) controller.close();
      }
    },
    cancel() {
      abort.abort();
    },
  });
  return new Response(stream, { headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache, no-transform" } });
}
