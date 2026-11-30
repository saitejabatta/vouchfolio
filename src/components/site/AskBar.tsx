"use client";

import { useState, type FormEvent } from "react";
import { useDesk } from "./useDesk";

export function AskBar({ label, autoFocus = false }: { label: string; autoFocus?: boolean }) {
  const { ask, busy, stop } = useDesk();
  const [value, setValue] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return stop();
    if (!value.trim()) return;
    ask(value);
    setValue("");
  };
  return (
    <form className="ask" onSubmit={submit}>
      <input aria-label={label} placeholder={label} value={value} maxLength={1000} onChange={(e) => setValue(e.target.value)} autoFocus={autoFocus} data-autofocus={autoFocus || undefined} />
      <button type="submit" disabled={!busy && !value.trim()}>{busy ? "Stop" : "Ask"}</button>
    </form>
  );
}
