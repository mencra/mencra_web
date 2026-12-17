import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/brand";

/** Public pages are open to search engines and AI assistants alike; the signed-in app and the API are not.
 *  The AI crawlers are named so that nobody reading this file has to guess whether they are welcome. */
const AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "CCBot"];
const disallow = ["/app/", "/dashboard/", "/api/"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow }, { userAgent: AI_BOTS, allow: "/", disallow }],
    sitemap: [`${SITE_URL}/sitemap.xml`, `${SITE_URL}/image-sitemap.xml`],
    host: SITE_URL,
  };
}
