/** Block-level rules (developer guide 6.5): these stop approval and publishing. Everything else is only a warning.
 *  Generic: no business words. Pure: the web app has the same file (lib/publish-gate.ts). */
export function publishBlockers(a: { title: string | null; body: string | null; keyword?: string | null; metaDescription: string; slug?: string | null }): string[] {
  const out: string[] = [];
  const body = String(a.body ?? "");
  if (!body.trim()) return ["The article is empty."];
  const kw = String(a.keyword ?? "").trim();
  if (kw) {
    if (!hasKeyword(String(a.title ?? ""), kw)) out.push("The main keyword must be in the title.");
    if (!hasKeyword(opening(body), kw)) out.push("The main keyword must be in the first 100 words.");
  }
  const h1 = (body.match(/^#\s+\S/gm) ?? []).length;
  if (h1 > 1) out.push("Only one main heading (H1) is allowed.");
  const h2 = (body.match(/^##\s+\S/gm) ?? []).length;
  if (h2 < 5 || h2 > 10) out.push(`The article needs 5 to 10 section headings; it has ${h2}.`);
  if (a.metaDescription.length < 120 || a.metaDescription.length > 155) out.push("The meta description must be 120 to 155 characters.");
  if (a.slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.slug)) out.push("The page address may use only small letters, numbers and hyphens.");
  if (/\[(insert|your|add|todo)[^\]]*\](?!\()|lorem ipsum|as an ai (language )?model|\{\{[^}]+\}\}/i.test(body)) out.push("The text still has placeholder or AI wording in it.");
  return out;
}

const flat = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
/** Every word of the keyword, in any order: a natural title is not an exact copy of a search phrase. The one rule both the
 *  writing check and the Approve button use. */
export const hasKeyword = (text: string, keyword: string): boolean => { const t = ` ${flat(text)} `; return flat(keyword).split(" ").every((w) => t.includes(` ${w}`)); };
/** The first 100 words of the article, its title line left out. */
export const opening = (body: string): string => flat(body.replace(/^#\s.*$/m, "")).split(" ").slice(0, 100).join(" ");

const ASKING = /^(?:please\s+)?(?:write\s+(?:me\s+)?(?:an?\s+)?(?:article|blog(?:\s+post)?|post)\s+(?:about|on)\s+|what\s+(?:is|are)\s+|how\s+(?:to|do|does|can)\s+|why\s+(?:is|are|do|does)\s+|(?:is|are|can|do|does|should)\s+|which\s+|when\s+(?:to|do|does|is)\s+)/i;
const FILLER = new Set(["a", "an", "the", "i", "my", "our", "your", "you", "we", "need", "needs", "does", "do", "is", "are"]);
/** A search phrase from a long question ("What is X and why does a business need it?" → "X"). A short topic stays as it is. */
export function shortKeyword(topic: string): string {
  const t = topic.trim();
  if (t.split(/\s+/).length <= 6 && !/[?]$/.test(t)) return t;
  const cut = t.replace(/[?!.]+$/, "").split(/[?:;,]|\s(?:and|aur)\s+(?=why|how|what|when|which|is|do|does|can)/i)[0]!.trim().replace(ASKING, "");
  const kept = cut.split(/\s+/).filter((w) => !FILLER.has(w.toLowerCase())).slice(0, 5);
  return kept.length ? kept.join(" ") : t;
}

const SMALL = new Set(["a", "an", "and", "as", "at", "but", "by", "for", "in", "of", "on", "or", "the", "to", "vs", "via", "with"]);
/** Section headings in Title Case (guide 6.5), fixed in code instead of blocking on it. */
export const titleCaseH2 = (body: string): string =>
  body.replace(/^(##\s+)(.+)$/gm, (_, mark, text: string) =>
    mark + text.split(" ").map((w, i) => (i > 0 && SMALL.has(w.toLowerCase()) ? w.toLowerCase() : /^\p{Ll}/u.test(w) ? w[0].toUpperCase() + w.slice(1) : w)).join(" "));
