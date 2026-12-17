/** The dashboard screenshots: the file each one is served as (made by scripts/art/shots.mjs) and what it shows.
 *  Alt text, the structured data and the image sitemap all read from here. */
export const SHOTS = {
  dashboard: { file: "mencra-ai-marketing-dashboard", alt: "MenCra AI marketing dashboard with the team of AI agents and a chat to give them work" },
  leads: { file: "mencra-ai-lead-finding", alt: "MenCra lead finding screen: a list of potential customers with a score and source for each lead" },
  whatsapp: { file: "mencra-whatsapp-ai-replies", alt: "MenCra WhatsApp inbox where the AI agent replies to leads and follows up" },
  keywords: { file: "mencra-ai-keyword-research", alt: "MenCra keyword research: keyword opportunities for a new article" },
  article: { file: "mencra-ai-seo-article-writer", alt: "MenCra AI article writer showing a finished SEO article with its headings" },
  images: { file: "mencra-ai-article-images", alt: "Article images made by MenCra: one main picture and smaller pictures for sections" },
  audit: { file: "mencra-website-seo-audit", alt: "MenCra website audit report with site health, crawled pages, errors and warnings" },
  schedule: { file: "mencra-marketing-automation-schedule", alt: "MenCra schedule screen where lead finding, articles and audits repeat automatically" },
  connect: { file: "mencra-integrations-whatsapp-wordpress-google", alt: "MenCra connect screen for WhatsApp, WordPress, Google and other accounts" },
} as const;

export type ShotId = keyof typeof SHOTS;
export const shotUrl = (id: ShotId, width: 640 | 1100 | 2048 = 1100) => `/shots/${SHOTS[id].file}-${width}.webp`;
