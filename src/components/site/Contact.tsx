"use client";

import { QRCodeSVG } from "qrcode.react";
import { track } from "@/lib/analytics";
import type { Profile } from "@/lib/data/types";
import { LeadForm } from "./LeadForm";

export function Contact({ profile, url }: { profile: Profile; url: string }) {
  const s = profile.socials;
  return (
    <section className="band contact" id="contact" aria-labelledby="contact-title">
      <div>
        <h2 id="contact-title">Talk to Sai</h2>
        <ul className="contact-list">
          {s.email && <li><span>Email</span><a href={`mailto:${s.email}`}>{s.email}</a></li>}
          {s.phone && <li><span>Phone</span><a href={`tel:${s.phone.replace(/[^+\d]/g, "")}`}>{s.phone}</a></li>}
          {s.linkedin && <li><span>LinkedIn</span><a href={s.linkedin} target="_blank" rel="noreferrer">sai-teja-batta</a></li>}
          {s.github && <li><span>GitHub</span><a href={s.github} target="_blank" rel="noreferrer" onClick={() => track("repo_clicked")}>saitejabatta</a></li>}
          {profile.location && <li><span>Location</span>{profile.location}</li>}
        </ul>
        <div className="qr"><QRCodeSVG value={url} size={84} bgColor="transparent" fgColor="#14201d" title="QR code for this site" /><p>Scan to open this page on a phone.</p></div>
      </div>
      <LeadForm />
    </section>
  );
}
