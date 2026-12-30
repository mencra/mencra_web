/** Where an article really lives on the customer's own website. A custom site chooses its own path (/blog/…, often
 *  with a shortened slug), so MenCra must never build the address itself: it takes the one the site replies with, or
 *  finds the page in the site's sitemap. Same file in agent-server/src/lib — keep the two alike. */

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const host = (u: URL) => u.hostname.replace(/^www\./, "").toLowerCase();

/** An http address on the same website, or null. */
function onSite(value: unknown, site: string): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const base = new URL(site);
    const u = new URL(value.trim(), base);
    return /^https?:$/.test(u.protocol) && host(u) === host(base) && u.pathname !== "/" ? u.href : null;
  } catch { return null; }
}

/** The page address in the website's answer to a delivered article, if it sent one. */
export async function urlFromReply(res: Response, site: string): Promise<string | null> {
  try {
    const d: any = await res.json();
    return onSite(d?.url ?? d?.link ?? d?.publishedUrl ?? d?.permalink, site);
  } catch { return null; }
}

/** Pick the sitemap entry whose last part is the title's slug, or the start of it (sites cut long slugs short). */
export function matchByTitle(urls: string[], title: string): string | null {
  const want = slug(title);
  if (!want) return null;
  let best: string[] = [];
  let len = 0;
  for (const url of urls) {
    let last = "";
    try { last = slug(decodeURIComponent(new URL(url).pathname.replace(/\/+$/, "").split("/").pop() ?? "")); } catch { continue; }
    if (last !== want && !(last.length >= 40 && want.startsWith(last))) continue;
    if (last.length > len) { best = [url]; len = last.length; }
    else if (last.length === len) best.push(url);
  }
  return new Set(best).size === 1 ? best[0] : null; // two candidates: better none than a wrong page
}

/** Look the article up in the website's sitemaps. */
export async function findInSitemap(site: string, title: string | null): Promise<string | null> {
  if (!title) return null;
  let origin: string;
  try { origin = new URL(site).origin; } catch { return null; }
  for (const path of ["/sitemap-mencra.xml", "/sitemap.xml"]) {
    try {
      const res = await fetch(origin + path, { cache: "no-store", signal: AbortSignal.timeout(6000) });
      if (!res.ok) continue;
      const urls = Array.from((await res.text()).matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g), (m) => m[1]);
      const hit = onSite(matchByTitle(urls, title), site);
      if (hit) return hit;
    } catch { /* this sitemap is not reachable; try the next */ }
  }
  return null;
}

/** Every address in the website's sitemap, or none when it cannot be read. */
export async function sitemapUrls(site: string): Promise<string[]> {
  try {
    const res = await fetch(`${new URL(site).origin}/sitemap.xml`, { cache: "no-store", signal: AbortSignal.timeout(6000) });
    return res.ok ? Array.from((await res.text()).matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g), (m) => m[1]) : [];
  } catch {
    return [];
  }
}
