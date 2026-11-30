export type FixedIntent = "resume" | "github" | "contact" | "hire" | "owner";
export type Route = { fixed: FixedIntent } | { fixed: null };

const PATTERNS: [RegExp, FixedIntent][] = [
  // Never inferred: these are the owner's to answer.
  [/\b(salary|compensation|visa|sponsorship|work authorization|favou?rite|hardest|relocat\w*)\b/, "owner"],
  [/^(\/resume|(show|open|download|see|view|get)( me)?( the| sai'?s| your)? (resume|résumé|cv))$/, "resume"],
  [/^(\/github|(show|open|see|view)( me)?( the| sai'?s| your)? (github|repositories|repos)( profile)?)$/, "github"],
  [/^(\/contact|contact( sai)?|how (can|do) i (contact|reach|email|call) (sai|you)|what is (sai'?s|your) (email|phone number|phone))$/, "contact"],
  [/^(let'?s (talk|connect)|i'?d like to (connect|talk|hire sai|hire you)|i want to (hire|interview) (sai|you)|hire (sai|you)|is sai open to work|is sai available)$/, "hire"],
];

/** Strict on purpose: only claims a question when a fixed answer fully covers it. */
export function routeQuery(message: string): Route {
  const q = message.toLowerCase().trim().replace(/’/g, "'").replace(/[?.!\s]+$/, "");
  return { fixed: PATTERNS.find(([p]) => p.test(q))?.[1] ?? null };
}
