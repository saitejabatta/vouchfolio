import type { Metadata } from "next";
import { Header } from "@/components/site/Chrome";
import { Desk } from "@/components/site/Desk";
import { DeskProvider } from "@/components/site/useDesk";
import { loadPortfolio } from "@/lib/data/repository";
import { knowledgeMap } from "@/lib/rag/corpus";
import { STAGES } from "@/lib/rag/types";

export const revalidate = 60;
const description = "How Vouchfolio answers: eight measured stages, and a check that withholds any sentence its source doesn't support.";
export const metadata: Metadata = {
  title: "How it works", description, alternates: { canonical: "/about" },
  openGraph: { title: "How Vouchfolio works", description, url: "/about" },
  twitter: { card: "summary_large_image", title: "How Vouchfolio works", description },
};

const DETAIL: Record<(typeof STAGES)[number]["id"], string> = {
  route: "Contact, résumé and GitHub requests get a fixed answer and never reach a model. Salary, visa and personal preferences are never inferred.",
  embed: "Gemini turns the question into a 768-number vector, using the same model that indexed the sources.",
  vector: "Postgres with pgvector returns the nearest passages by cosine distance.",
  lexical: "A second ranking scores passages by the rare words they share with the question, so exact names aren't lost.",
  fuse: "The two rankings are merged by reciprocal rank.",
  select: "Weak matches and near duplicates go. If nothing is left, the answer is that the sources don't say.",
  write: "Gemini drafts from the selected passages only, citing a passage for every sentence. If it's down, you get the passages word for word.",
  verify: "Each sentence is checked before you see it: its numbers, names and key verbs must appear in the passage it cites. Failures are withheld and counted.",
};

export default async function AboutPage() {
  const { profile } = await loadPortfolio();
  return (
    <DeskProvider map={await knowledgeMap()}>
      <Header home={false} />
      <main id="main" className="about">
        <h1>An answer is only as good as its source.</h1>
        <p className="about-lead">Vouchfolio is a portfolio that has to back itself up. Ask it something and it runs these eight steps. Each reports its own time as it finishes, and a step that didn&apos;t run says so.</p>
        <ol className="about-steps">{STAGES.map((s) => <li key={s.id}><h2>{s.label}</h2><p>{DETAIL[s.id]}</p></li>)}</ol>
        <h2>What the check can&apos;t do</h2>
        <p>It compares words, numbers and names, so it stops invented facts and inflated verbs. It can&apos;t judge meaning. Two true facts joined misleadingly could still pass, which is why every source is shown beside the answer.</p>
        <h2>The map</h2>
        <p>Each mark is a real passage, positioned by reducing its 768-number embedding to two with principal component analysis. Your question goes through the same projection. Two dimensions lose detail, so the ranking uses all 768.</p>
        <p><a href="https://github.com/saitejabatta/nexus-portfolio">Read the code</a></p>
      </main>
      <Desk prompts={profile.site?.suggestedPrompts ?? []} />
    </DeskProvider>
  );
}
