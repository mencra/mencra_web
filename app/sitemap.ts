import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/brand";
import { SERVICES } from "@/lib/services";
import { POSTS } from "@/lib/blog";
import { PAGE_UPDATED } from "@/lib/page-dates";

/** Public pages only (the app itself is behind a login and disallowed in robots.ts). /login is left out on purpose (it is noindex).
 *  lastModified is the date the page's wording last changed (lib/page-dates.ts), never the day of the build: a date that always says "today" teaches Google to ignore it. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: [string, number][] = [["", 1], ["/about", 0.6], ["/blog", 0.8], ["/services", 0.9], ["/pricing", 0.9], ["/contact", 0.4], ["/signup", 0.5], ["/faq", 0.6], ["/privacy", 0.4], ["/terms", 0.4], ["/refund", 0.4], ...SERVICES.map((s): [string, number] => [`/services/${s.slug}`, 0.8])];
  const posts = POSTS.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: p.updated ?? p.date, priority: 0.7 }));
  return [...posts, ...pages.map(([p, priority]) => ({ url: SITE_URL + p, lastModified: PAGE_UPDATED[p || "/"] ?? PAGE_UPDATED.default, priority }))];
}
