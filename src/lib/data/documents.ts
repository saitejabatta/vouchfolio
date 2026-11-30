import type { PortfolioData } from "./types";

export type SourceType = "profile" | "project" | "skill" | "experience" | "education" | "repo_readme" | "resume";
export type SourceDoc = { sourceType: SourceType; sourceRef: string; title: string; content: string };

export function formatMonth(date?: string): string {
  if (!date) return "Present";
  const [year, month] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).format(Date.UTC(year, (month ?? 1) - 1, 1));
}

/** Portfolio rows as citable documents. Pure: shared by the indexer and the no-database fallback. */
export function portfolioDocs({ profile, projects, skills, experience }: PortfolioData): SourceDoc[] {
  const docs: SourceDoc[] = [
    { sourceType: "profile", sourceRef: "profile", title: "Profile", content: `${profile.name}. ${profile.headline}.\n\n${profile.bio}` },
    {
      sourceType: "profile", sourceRef: "contact", title: "Contact and location",
      content: [
        profile.location && `Location: ${profile.location}`,
        profile.socials.email && `Email: ${profile.socials.email}`,
        profile.socials.phone && `Phone: ${profile.socials.phone}`,
      ].filter(Boolean).join("\n\n"),
    },
  ];

  for (const e of experience) {
    const period = e.startDate ? ` (${formatMonth(e.startDate)} – ${formatMonth(e.endDate)})` : "";
    // One document per highlight: a citation then points at the exact line.
    const label = `${e.role}, ${e.org}${period}`;
    if (!e.highlights.length) docs.push({ sourceType: "experience", sourceRef: label, title: label, content: e.summaryMd ?? label });
    for (const h of e.highlights) docs.push({ sourceType: "experience", sourceRef: label, title: label, content: h });
  }

  for (const p of projects.filter((x) => x.enabled)) {
    docs.push({
      sourceType: "project", sourceRef: p.title, title: p.title,
      content: [
        p.summary,
        p.techStack.length ? `Built with ${p.techStack.join(", ")}.` : "",
        p.descriptionMd,
        p.features?.length ? p.features.map((f) => `- ${f}`).join("\n") : "",
        p.challengesMd && `Challenge: ${p.challengesMd}`,
        p.learningsMd && `Learned: ${p.learningsMd}`,
        p.impactMd && `Impact: ${p.impactMd}`,
      ].filter(Boolean).join("\n\n"),
    });
  }

  const groups = new Map<string, string[]>();
  for (const s of skills.filter((x) => x.enabled)) groups.set(s.category, [...(groups.get(s.category) ?? []), s.name]);
  for (const [category, names] of groups) {
    docs.push({ sourceType: "skill", sourceRef: category, title: `Skills: ${category}`, content: `${category}: ${names.join(", ")}.` });
  }

  for (const ed of profile.site?.education ?? []) {
    docs.push({ sourceType: "education", sourceRef: ed.school, title: "Education", content: `${ed.degree}, ${ed.school}, ${ed.period}.${ed.detail ? ` ${ed.detail}.` : ""}` });
  }
  return docs.filter((d) => d.content.trim());
}
