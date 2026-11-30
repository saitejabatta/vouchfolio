import { loadPortfolio } from "@/lib/data/repository";

/** Canonical site URL. Set NEXT_PUBLIC_SITE_URL in production (Vercel domain). */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://battasaiteja.dev";

/** JSON-LD Person + WebSite structured data for rich search results. */
export async function personJsonLd() {
  const { profile, skills } = await loadPortfolio();
  const { github, linkedin, website } = profile.socials;
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    description: profile.bio,
    jobTitle: profile.headline,
    url: SITE_URL,
    knowsAbout: skills.map((s) => s.name),
    sameAs: [github, linkedin, website].filter(Boolean),
    email: profile.socials.email,
  };
}
