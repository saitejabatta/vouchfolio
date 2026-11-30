import type { Metadata } from "next";
import { Header } from "@/components/site/Chrome";
import { Desk } from "@/components/site/Desk";
import { PrintButton } from "@/components/site/PrintButton";
import { DeskProvider } from "@/components/site/useDesk";
import { formatMonth } from "@/lib/data/documents";
import { loadPortfolio } from "@/lib/data/repository";
import { knowledgeMap } from "@/lib/rag/corpus";

export const revalidate = 60;
export const metadata: Metadata = { title: "Résumé", description: "Sai Teja Batta's résumé: machine learning engineering, RAG, MLOps.", alternates: { canonical: "/resume" } };

const RESUME_PROJECTS = 4;

export default async function ResumePage() {
  const { profile, projects, skills, experience } = await loadPortfolio();
  const s = profile.socials;
  const groups = new Map<string, string[]>();
  for (const k of skills.filter((x) => x.enabled)) groups.set(k.category, [...(groups.get(k.category) ?? []), k.name]);
  return (
    <DeskProvider map={await knowledgeMap()}>
      <Header home={false} />
      <main id="main" className="resume">
        <div className="resume-tools"><PrintButton />{profile.resumeUrl && <a className="button" href={profile.resumeUrl}>Download file</a>}</div>
        <h1>{profile.name}</h1>
        <p className="resume-head">{profile.headline}</p>
        <p className="resume-contact">{[s.phone, s.email, s.linkedin?.replace("https://www.", "").replace(/\/$/, ""), s.github?.replace("https://", ""), profile.location].filter(Boolean).join("  ·  ")}</p>
        <h2>Summary</h2><p>{profile.bio}</p>
        <h2>Skills</h2><dl>{[...groups].map(([c, n]) => <div key={c}><dt>{c}:</dt> <dd>{n.join(", ")}</dd></div>)}</dl>
        <h2>Experience</h2>
        {experience.map((e) => <section key={e.org}><h3>{e.role}, {e.org}<span>{formatMonth(e.startDate)} – {formatMonth(e.endDate)}</span></h3><ul>{e.highlights.map((h) => <li key={h}>{h}</li>)}</ul></section>)}
        <h2>Projects</h2>
        {projects.slice(0, RESUME_PROJECTS).map((p) => <section key={p.slug}><h3>{p.title}<span>{p.techStack.join(", ")}</span></h3><p>{p.summary}</p></section>)}
        <h2>Education</h2>
        {profile.site?.education?.map((ed) => <section key={ed.school}><h3>{ed.degree}, {ed.school}<span>{ed.period}</span></h3><p>{ed.detail}</p></section>)}
      </main>
      <Desk prompts={profile.site?.suggestedPrompts ?? []} />
    </DeskProvider>
  );
}
