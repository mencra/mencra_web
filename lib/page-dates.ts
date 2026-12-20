/** The day each public page's wording last changed. Used for the sitemap and shown on the page ("Last updated"). Change the date when you change the page. */
export const PAGE_UPDATED: Record<string, string> & { default: string } = {
  default: "2026-12-21",
  "/": "2026-12-21",
  "/pricing": "2026-12-21",
  "/services": "2026-12-21",
  "/faq": "2026-12-21",
  "/about": "2026-12-21",
  "/contact": "2026-12-21",
  "/signup": "2026-12-21",
  "/privacy": "2026-12-17",
  "/terms": "2026-12-17",
  "/refund": "2026-12-17",
};

/** "21 December 2026" from "2026-12-21". */
export const longDate = (iso: string) => new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
