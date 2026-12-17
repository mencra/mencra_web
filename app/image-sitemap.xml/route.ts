import { SITE_URL } from "@/lib/brand";
import { SHOTS, shotUrl, type ShotId } from "@/lib/shots";

/** Tells image search which screenshots belong to the home page. Next's own sitemap cannot list images. */
export const dynamic = "force-static";

export function GET() {
  const images = (Object.keys(SHOTS) as ShotId[]).map((id) => `<image:image><image:loc>${SITE_URL}${shotUrl(id, 2048)}</image:loc></image:image>`).join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"><url><loc>${SITE_URL}/</loc>${images}</url></urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml" } });
}
