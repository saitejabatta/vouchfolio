"use client";

import { useState, type FormEvent } from "react";
import { track } from "@/lib/analytics";

export function LeadForm({ question = "" }: { question?: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "sending") return;
    const form = new FormData(e.currentTarget);
    setStatus("sending");
    try {
      const res = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...Object.fromEntries(form), query: question }) });
      if (!res.ok) throw new Error();
      track("lead_captured");
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };
  if (status === "sent") return <p className="lead-sent" role="status">Sent. Sai has your message and will reply by email.</p>;
  return (
    <form className="lead" onSubmit={submit}>
      <label>Your name<input name="name" autoComplete="name" maxLength={200} required /></label>
      <label>Your email<input name="email" type="email" autoComplete="email" maxLength={200} required /></label>
      <label className="lead-wide">Message<textarea name="message" rows={3} maxLength={2000} /></label>
      <button type="submit" className="button" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send message"}</button>
      {status === "error" && <p role="alert">That didn&apos;t send. Check your email address and try again.</p>}
    </form>
  );
}
