/** Single source of truth for the brand. Everything on the home page (nav, hero, footer, FAQ, legal pages, metadata, sitemap, social image)
 *  reads from this file — change it here only.
 *
 *  The product is MenCra, at mencra.com (decided 2026-11-16; it replaces the earlier working names GrowthTeam AI and MrLxwa). */
export const BRAND = {
  name: "MenCra",
  short: "MenCra",
  tagline: "Your AI marketing team for small business",
  domain: "mencra.com",
  /** Create this inbox (or forward it to yours) BEFORE launch: it is printed in the footer, the legal pages and the agency offer. */
  supportEmail: "support@mencra.com",
  /** The person or company that runs the service, as on their ID or registration. Payment reviewers look for it in the Terms.
   *  Empty until the owner gives it: nothing is printed rather than a guess. */
  legalName: "MenCra Team" as string,
  /** The registered postal address, printed on the Contact page. Empty until the owner gives it. */
  address: "" as string,
  /** Facts about the company that search engines and AI assistants use to tell who is behind the site (website audit, 2026-12-21, F5 and F7).
   *  Empty until the owner gives them: nothing is printed or put in the page's data rather than a guess. Fill these in, nothing else needs to change. */
  founder: { name: "", url: "" } as { name: string; url: string },
  /** "YYYY-MM" */
  foundingDate: "" as string,
  /** Country the company is based in, e.g. "PK". */
  country: "IN" as string,
  /** Full web addresses of MenCra's own profiles: LinkedIn, X, YouTube, Crunchbase, Product Hunt, G2... Only profiles that really exist. */
  profiles: [] as string[],
} as const;

export const SITE_URL = `https://${BRAND.domain}`;
