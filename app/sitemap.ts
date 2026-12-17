import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/brand";
import { SERVICES } from "@/lib/services";
import { POSTS } from "@/lib/blog";

/** Public pages only (the app itself is behind a login and disallowed in robots.ts). */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: [string, number][] = [["", 1], ["/about", 0.6], ["/blog", 0.8], ["/services", 0.9], ["/pricing", 0.9], ["/contact", 0.4], ["/signup", 0.7], ["/help", 0.6], ["/privacy", 0.4], ["/terms", 0.4], ["/refund", 0.4], ...SERVICES.map((s): [string, number] => [`/services/${s.slug}`, 0.8])];
  const posts = POSTS.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: p.date, changeFrequency: "monthly" as const, priority: 0.7 }));
  return [...posts, ...pages.map(([p, priority]) => ({ url: SITE_URL + p, changeFrequency: p === "" ? ("weekly" as const) : ("monthly" as const), priority }))];
}
