/** Block-level rules (developer guide 6.5): these stop approval and publishing. Everything else is only a warning.
 *  Generic: no business words. Pure: the web app has the same file (lib/publish-gate.ts). */
export function publishBlockers(a: { title: string | null; body: string | null; keyword?: string | null; metaDescription: string; slug?: string | null }): string[] {
  const out: string[] = [];
  const body = String(a.body ?? "");
  if (!body.trim()) return ["The article is empty."];
  const words = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const kw = words(String(a.keyword ?? ""));
  // Every word of the keyword, in any order: a natural title is not an exact copy of a search phrase.
  const has = (text: string) => { const t = ` ${words(text)} `; return kw.split(" ").every((w) => t.includes(` ${w}`)); };
  if (kw) {
    if (!has(String(a.title ?? ""))) out.push("The main keyword must be in the title.");
    const intro = words(body.replace(/^#\s.*$/m, "")).split(" ").slice(0, 100).join(" ");
    if (!has(intro)) out.push("The main keyword must be in the first 100 words.");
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

const SMALL = new Set(["a", "an", "and", "as", "at", "but", "by", "for", "in", "of", "on", "or", "the", "to", "vs", "via", "with"]);
/** Section headings in Title Case (guide 6.5), fixed in code instead of blocking on it. */
export const titleCaseH2 = (body: string): string =>
  body.replace(/^(##\s+)(.+)$/gm, (_, mark, text: string) =>
    mark + text.split(" ").map((w, i) => (i > 0 && SMALL.has(w.toLowerCase()) ? w.toLowerCase() : /^\p{Ll}/u.test(w) ? w[0].toUpperCase() + w.slice(1) : w)).join(" "));
