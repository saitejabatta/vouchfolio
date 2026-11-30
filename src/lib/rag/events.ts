import type { RagEvent } from "./types";

export const encodeSSE = (event: RagEvent) => `data: ${JSON.stringify(event)}\n\n`;

/** SSE frames may split across network chunks; the unfinished tail is returned as `rest`. */
export function parseSSE(buffer: string): { events: RagEvent[]; rest: string } {
  const frames = buffer.split("\n\n");
  const rest = frames.pop() ?? "";
  const events = frames.filter((f) => f.startsWith("data:")).map((f) => JSON.parse(f.slice(5)) as RagEvent);
  return { events, rest };
}
