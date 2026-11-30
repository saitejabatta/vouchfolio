import { Contact } from "@/components/site/Contact";
import { Desk } from "@/components/site/Desk";
import { DeskProvider } from "@/components/site/useDesk";
import { Exhibits } from "@/components/site/Exhibits";
import { Header } from "@/components/site/Chrome";
import { Hero } from "@/components/site/Hero";
import { Marked } from "@/components/site/Marked";
import { headlineClaims } from "@/lib/data/claims";
import { formatMonth } from "@/lib/data/documents";
import { loadPortfolio } from "@/lib/data/repository";
import { knowledgeMap } from "@/lib/rag/corpus";
import { SITE_URL } from "@/lib/seo";

export const revalidate = 60;

export default async function Home() {
  const { profile, projects, skills, experience } = await loadPortfolio();
  const groups = new Map<string, string[]>();
  for (const s of skills.filter((x) => x.enabled)) groups.set(s.category, [...(groups.get(s.category) ?? []), s.name]);
  const prompts = profile.site?.suggestedPrompts ?? [];
  const claims = headlineClaims(experience);
  const years = /(\d+) years/.exec(profile.bio)?.[1];

  return (
    <DeskProvider map={await knowledgeMap()}>
      <Header />
      <main id="main" className="site">
        <Hero lead={`Machine learning engineer${years ? ` with ${years} years in banking and enterprise consulting` : ""}. Three results, with their sources:`} claims={claims} location={profile.location} prompts={prompts} />
        <Exhibits lines={experience.flatMap((e) => e.highlights)} />

        <section className="band" id="experience" aria-labelledby="experience-title">
          <h2 id="experience-title">Experience</h2>
          {experience.map((e) => (
            <article className="role" key={`${e.org}-${e.role}`}>
              <header><h3>{e.role}</h3><p>{e.org}</p><p className="role-when">{formatMonth(e.startDate)} to {formatMonth(e.endDate)}</p></header>
              <ul>{e.highlights.map((h) => <li key={h}><Marked text={h} /></li>)}</ul>
            </article>
          ))}
          {profile.site?.education?.map((ed) => (
            <article className="role" key={ed.school}><header><h3>{ed.degree}</h3><p>{ed.school}</p><p className="role-when">{ed.period}</p></header><p className="role-detail">{ed.detail}</p></article>
          ))}
        </section>

        <section className="band" id="work" aria-labelledby="work-title">
          <h2 id="work-title">Projects</h2>
          <ul className="work">
            {projects.map((p) => (
              <li key={p.slug}>
                <h3>{p.title}</h3>
                <div><p>{p.summary}</p><p className="work-stack">{p.techStack.join(", ")}</p></div>
                <p className="work-links">{p.repoUrl && <a href={p.repoUrl} target="_blank" rel="noreferrer">Code<span className="sr-only"> for {p.title}</span></a>}{p.liveUrl && <a href={p.liveUrl}>Live<span className="sr-only"> site for {p.title}</span></a>}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="band" id="skills" aria-labelledby="skills-title">
          <h2 id="skills-title">Toolkit</h2>
          <dl className="kit">{[...groups].map(([category, names]) => <div key={category}><dt>{category}</dt><dd>{names.join(", ")}</dd></div>)}</dl>
        </section>

        <Contact profile={profile} url={SITE_URL} />
      </main>
      <Desk prompts={prompts} />
    </DeskProvider>
  );
}
