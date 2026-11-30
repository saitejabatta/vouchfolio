const STOP = new Set("a an and are as at be been by can could did do does for from give had has have he her him his how i in into is it its me my of on or our sai sai's she show tell than that the their them they this through to use used uses using via was were what when where which who why with work worked you your about any know".split(" "));

export const terms = (text: string) =>
  [...new Set(text.toLowerCase().match(/[a-z0-9][a-z0-9+#.-]*[a-z0-9+#]|[a-z0-9]/g) ?? [])]
    .filter((t) => !STOP.has(t))
    .map((t) => (t.length > 4 ? t.replace(/(ies|s)$/, (m) => (m === "ies" ? "y" : "")) : t));

export const stem = (t: string) => t.replace(/(ations?|ments?|ing|ed|es|e|s)$/, "").slice(0, 7);

/** Visitor vocabulary → the words the sources use. */
const SECTION_TERMS: Record<string, string[]> = {
  education: ["study", "studied", "degree", "university", "college", "school", "gpa", "graduate", "graduated"],
  skill: ["tool", "technology", "stack", "framework", "library"],
};
const alternatives = (t: string) => [t, ...Object.keys(SECTION_TERMS).filter((s) => SECTION_TERMS[s].includes(t))];

/** IDF-weighted share of query terms a passage contains, 0..1. */
export function lexicalScorer(passages: { id: string; text: string }[], query: string): (id: string) => number {
  const bags = new Map(passages.map((p) => [p.id, new Set(terms(p.text).flatMap((t) => [t, stem(t)]))]));
  const wanted = terms(query).map((t) => [...alternatives(t), stem(t)]);
  const has = (bag: Set<string>, options: string[]) => options.some((t) => bag.has(t));
  const weights = wanted.map((w) => Math.log(1 + passages.length / (1 + [...bags.values()].filter((b) => has(b, w)).length)));
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  return (id) => wanted.reduce((sum, w, i) => sum + (has(bags.get(id)!, w) ? weights[i] : 0), 0) / total;
}
