"use client";

import { track } from "@/lib/analytics";

export function PrintButton() {
  return <button className="button" onClick={() => { track("resume_action", { action: "print" }); window.print(); }}>Print or save as PDF</button>;
}
