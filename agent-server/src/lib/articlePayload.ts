/** The structured fields a published article carries (developer guide 6.6), so the customer's site never has to fall back
 *  to its own defaults. Sent beside the old fields, which stay. Pure: the web app has the same file (lib/article-payload.ts). */
import { titleCaseH2 } from "./publishGate.js";
export function articleFields(title: string | null, body: string | null, meta: Record<string, any> | null, now: Date = new Date()) {
  // The "Last updated" line is data, not text: it leaves the body and travels as dateModified / author.
  const stamp = /^[ \t]*\*Last updated: [^*]+?(?: · By ([^*]+))?\*[ \t]*\r?$/m;
  // A login name ("jsmith2") is not a byline: only something written like a name is sent.
  const by = String(body ?? "").match(stamp)?.[1]?.trim() ?? "";
  const author = /[\s\p{Lu}]/u.test(by) ? by : null;
  const clean = String(body ?? "").replace(new RegExp(stamp.source + "\\r?\\n?", "gm"), "");

  const plain = (s: string) => s.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_`>#]/g, "").replace(/\s+/g, " ").trim();
  const firstParagraph = plain(clean.split(/\n\s*\n/).find((p) => p.trim() && !/^\s*(#|!|\||[-*] |\d+\. )/.test(p)) ?? "");
  let description = plain(String(meta?.metaDescription ?? ""));
  if (description.length < 120 || description.length > 155) {
    const from = description.length > 155 ? description : firstParagraph;
    description = from.length > 155 ? `${from.slice(0, 154).replace(/\s+\S*$/, "")}…` : from;
  }

  const faq = Array.from(clean.matchAll(/^###?\s+(.+\?)\s*\n+([^#\n][^\n]*)/gm)).map((m) => ({ q: plain(m[1]), a: plain(m[2]) }));
  const own = String(meta?.siteUrl ?? "");
  const sources = Array.from(new Set(Array.from(clean.matchAll(/(?<!!)\[[^\]]+\]\((https?:\/\/[^)\s]+)\)/g)).map((m) => m[1]).filter((u) => !own || !u.startsWith(own))));

  return {
    body: titleCaseH2(clean),
    metaTitle: plain(String(meta?.metaTitle ?? title ?? "")),
    metaDescription: description,
    h1: plain(clean.match(/^#\s+(.+)$/m)?.[1] ?? title ?? ""),
    author: author ? { name: author } : null,
    datePublished: String(meta?.publishedAt ?? now.toISOString()),
    dateModified: now.toISOString(),
    faq,
    sources,
  };
}

/** Receivers read different names for the same fields; sending only one of them left the site using its own default. */
export function payloadAliases(f: ReturnType<typeof articleFields>) {
  return { description: f.metaDescription, excerpt: f.metaDescription, meta_description: f.metaDescription, meta_title: f.metaTitle, authorName: f.author?.name ?? null };
}

/** The folder a website keeps its articles in, read from its sitemap: the usual article folder holding the most pages. */
export function canonicalFromSitemap(urls: string[], slug: string | null | undefined): string | undefined {
  if (!slug) return undefined;
  const count = new Map<string, number>();
  for (const url of urls) {
    const m = url.replace(/\/+$/, "").match(/^(https?:\/\/[^/]+(?:\/[a-z]{2})?\/(?:blog|blogs|articles|news|posts|insights|resources)\/)[^/?#]+$/i);
    if (m) count.set(m[1], (count.get(m[1]) ?? 0) + 1);
  }
  const best = Array.from(count).sort((a, b) => b[1] - a[1])[0];
  return best && best[1] >= 2 ? `${best[0]}${slug}` : undefined;
}

/** The article's own address, only when the site's pattern is certain: at least two published articles
 *  whose live address ends with their slug, all under the same folder. Otherwise nothing is sent (guide P6). */
export function canonicalFor(published: { slug?: string | null; url?: string | null }[], slug: string | null | undefined): string | undefined {
  if (!slug) return undefined;
  const prefixes = published.flatMap((p) => {
    const url = String(p.url ?? "").replace(/\/+$/, "");
    return p.slug && url.endsWith(`/${p.slug}`) && /^https?:\/\//.test(url) ? [url.slice(0, -p.slug.length)] : [];
  });
  return prefixes.length >= 2 && prefixes.every((x) => x === prefixes[0]) ? `${prefixes[0]}${slug}` : undefined;
}
