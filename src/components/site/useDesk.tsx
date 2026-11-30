"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { track } from "@/lib/analytics";
import { parseSSE } from "@/lib/rag/events";
import type { MapPoint } from "@/lib/rag/corpus";
import { STAGES, type AnswerMode, type Passage, type Point, type RagEvent, type StageId, type StageStatus, type Strength } from "@/lib/rag/types";

export type StageView = { id: StageId; label: string; does: string; status: StageStatus; detail: string; ms?: number };
export type Turn = {
  id: number;
  question: string;
  text: string;
  stages: StageView[];
  passages: Passage[];
  query: Point | null;
  cited: number[];
  mode: AnswerMode | null;
  strength: Strength | null;
  followups: string[];
  notice: string | null;
  lead: boolean;
  ms: number | null;
  state: "running" | "done" | "stopped" | "error";
};

export function newTurn(id: number, question: string): Turn {
  return {
    id, question, text: "", passages: [], query: null, cited: [], mode: null, strength: null, followups: [], notice: null, lead: false, ms: null, state: "running",
    stages: STAGES.map((s) => ({ ...s, status: "idle", detail: s.does })),
  };
}

/** Pure: a turn is fully determined by the events received. */
export function applyEvent(turn: Turn, event: RagEvent): Turn {
  switch (event.type) {
    case "stage":
      return { ...turn, stages: turn.stages.map((s) => (s.id === event.stage ? { ...s, status: event.status, detail: event.detail, ms: event.ms } : s)) };
    case "passages": return { ...turn, passages: event.passages, query: event.query };
    case "token": return { ...turn, text: turn.text + event.token };
    case "citations": return { ...turn, cited: event.cited };
    case "lead": return { ...turn, lead: true };
    case "notice": return { ...turn, notice: event.message };
    case "done": return { ...turn, mode: event.mode, strength: event.strength, followups: event.followups, ms: event.ms, state: "done" };
    case "error": return endTurn({ ...turn, notice: event.message }, "error");
  }
}

/** Nothing may keep looking busy after the stream has ended. */
export function endTurn(turn: Turn, state: "stopped" | "error"): Turn {
  return {
    ...turn, state,
    stages: turn.stages.map((s) => (s.status === "active" ? { ...s, status: state === "stopped" ? "stopped" : "failed", detail: state === "stopped" ? "Stopped" : "Connection lost" } : s.status === "idle" ? { ...s, detail: "Not reached" } : s)),
  };
}

type Desk = {
  turns: Turn[];
  open: boolean;
  busy: boolean;
  map: MapPoint[];
  ask: (question: string) => void;
  stop: () => void;
  setOpen: (open: boolean) => void;
};

const DeskContext = createContext<Desk | null>(null);

export function DeskProvider({ map, children }: { map: MapPoint[]; children: React.ReactNode }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const running = useRef<AbortController | null>(null);
  const nextId = useRef(1);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const stop = useCallback(() => running.current?.abort(), []);

  const ask = useCallback(async (raw: string) => {
    const question = raw.trim();
    if (!question || running.current) return;
    const abort = new AbortController();
    running.current = abort;
    const id = nextId.current++;
    const update = (fn: (t: Turn) => Turn) => setTurns((all) => all.map((t) => (t.id === id ? fn(t) : t)));
    setOpen(true);
    setBusy(true);
    setTurns((all) => [...all, newTurn(id, question)]);
    track("query_asked", { query: question });

    try {
      const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query: question }), signal: abort.signal });
      if (!res.ok || !res.body) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error ?? "The assistant isn't reachable right now.");
      }
      const reader = res.body.pipeThrough(new TextDecoderStream() as ReadableWritablePair<string, Uint8Array>).getReader();
      let buffer = "", finished = false;
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        const parsed = parseSSE(buffer + value);
        buffer = parsed.rest;
        for (const event of parsed.events) {
          update((t) => applyEvent(t, event));
          finished ||= event.type === "done" || event.type === "error";
        }
      }
      if (!finished) throw new Error("The connection dropped before the answer finished.");
    } catch (err) {
      const stopped = abort.signal.aborted;
      update((t) => endTurn(stopped ? t : { ...t, notice: (err as Error).message }, stopped ? "stopped" : "error"));
    } finally {
      running.current = null;
      setBusy(false);
    }
  }, []);

  const value = useMemo(() => ({ turns, open, busy, map, ask: (q: string) => void ask(q), stop, setOpen }), [turns, open, busy, map, ask, stop]);
  return <DeskContext.Provider value={value}>{children}</DeskContext.Provider>;
}

export function useDesk() {
  const desk = useContext(DeskContext);
  if (!desk) throw new Error("useDesk must be used within <DeskProvider>");
  return desk;
}
