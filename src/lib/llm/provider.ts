/** Gemini over REST, with a model chain and retries. Throws only when every model is down. */
const MODEL_CHAIN = () =>
  [process.env.GEMINI_MODEL, "gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-2.5-flash"].filter(
    (m, i, all): m is string => !!m && all.indexOf(m) === i,
  );
const RETRYABLE = new Set([429, 500, 502, 503, 504]);
const ATTEMPTS = 2;

export const hasModel = () => Boolean(process.env.GEMINI_API_KEY);

class ModelError extends Error {
  constructor(readonly status: number) {
    super(`model ${status}`);
  }
}

async function* streamOnce(model: string, system: string, prompt: string, signal: AbortSignal): AsyncGenerator<string> {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { temperature: 0 } }),
    signal: AbortSignal.any([signal, AbortSignal.timeout(40_000)]),
  });
  if (!res.ok || !res.body) throw new ModelError(res.status);

  const reader = res.body.pipeThrough(new TextDecoderStream() as ReadableWritablePair<string, Uint8Array>).getReader();
  let buffer = "";
  const parse = (line: string) => {
    if (!line.startsWith("data:")) return "";
    const event = JSON.parse(line.slice(5)) as { candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[] };
    return (event.candidates?.[0]?.content?.parts ?? []).filter((p) => !p.thought && p.text).map((p) => p.text).join("");
  };
  for (;;) {
    const { value, done } = await reader.read();
    buffer += value ?? "";
    const lines = buffer.split("\n");
    buffer = done ? "" : (lines.pop() ?? "");
    for (const line of lines) {
      const text = parse(line.trim());
      if (text) yield text;
    }
    if (done) return;
  }
}

export async function* streamModel(system: string, prompt: string, signal: AbortSignal, onModel: (model: string) => void): AsyncGenerator<string> {
  for (const model of MODEL_CHAIN()) {
    for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
      let emitted = false;
      try {
        for await (const text of streamOnce(model, system, prompt, signal)) {
          if (!emitted) onModel(model);
          emitted = true;
          yield text;
        }
        if (emitted) return;
        break; // empty answer: next model
      } catch (err) {
        signal.throwIfAborted();
        if (emitted) throw err; // never splice two models into one answer
        const status = err instanceof ModelError ? err.status : 0;
        console.warn(`[model] ${model} attempt ${attempt}:`, status || (err as Error).message);
        if (!RETRYABLE.has(status) || attempt === ATTEMPTS) break;
        await new Promise((r) => setTimeout(r, 500));
      }
    }
  }
  throw new Error("every model failed");
}
