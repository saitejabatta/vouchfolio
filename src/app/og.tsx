import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

export function ogCard(title: string, sweep: string, foot: string) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#e9eeea", color: "#14201d", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", fontSize: 34, fontWeight: 700 }}><span style={{ background: "#eef23a", padding: "0 8px" }}>Vouch</span><span>folio</span></div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 84, fontWeight: 700, lineHeight: 1.08, letterSpacing: -3 }}>
          <span>{title}</span>
          <span style={{ display: "flex" }}><span style={{ background: "#eef23a", padding: "0 14px", marginLeft: -14 }}>{sweep}</span></span>
        </div>
        <div style={{ display: "flex", fontSize: 30, color: "#465650" }}>{foot}</div>
      </div>
    ),
    OG_SIZE,
  );
}
