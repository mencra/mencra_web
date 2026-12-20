import { BRAND, SITE_URL } from "@/lib/brand";
import { PLANS } from "@/lib/plans";
import { HOME_TOP } from "@/lib/faq";
import { SERVICES } from "@/lib/services";
import { DEPARTMENTS } from "@/lib/agent-map";
import { SHOTS, shotUrl, type ShotId } from "@/lib/shots";

export const ORG_ID = `${SITE_URL}/#organization`;

/** Who publishes the site. Only facts that are true today: add `sameAs` (social profiles), `legalName`, address and
 *  phone when the owner supplies them. */
export function organization() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID,
    name: BRAND.name,
    alternateName: BRAND.domain,
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: `${SITE_URL}/brand/mencra-mark-512.png`, width: 512, height: 512 },
    description: `${BRAND.name} is an AI marketing team for small businesses: lead finding, WhatsApp and email messaging, keyword research, articles and website audits.`,
    email: BRAND.supportEmail,
    ...(BRAND.legalName ? { legalName: BRAND.legalName } : {}),
    ...(BRAND.founder.name ? { founder: { "@type": "Person", name: BRAND.founder.name, ...(BRAND.founder.url ? { sameAs: BRAND.founder.url } : {}) } } : {}),
    ...(BRAND.foundingDate ? { foundingDate: BRAND.foundingDate } : {}),
    ...(BRAND.country ? { address: { "@type": "PostalAddress", addressCountry: BRAND.country } } : {}),
    ...(BRAND.profiles.length ? { sameAs: [...BRAND.profiles] } : {}),
    areaServed: "Worldwide",
    knowsAbout: ["AI marketing", "lead generation", "WhatsApp marketing", "email outreach", "search engine optimisation", "content marketing", "website audit"],
    contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: BRAND.supportEmail, availableLanguage: ["English"] },
  };
}

export const breadcrumbs = (trail: [string, string][]) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Home", SITE_URL], ...trail].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) });

/** schema.org JSON-LD for the home page: who we are (Organization), what the product is and what it costs (SoftwareApplication, with the REAL
 *  plan prices from lib/plans.ts), and the FAQ the page shows (FAQPage). Search engines use it for rich results. */
export function homeStructuredData() {
  const faq = HOME_TOP;
  return [
    { "@context": "https://schema.org", "@type": "ItemList", name: `${BRAND.name} AI agents`, itemListElement: DEPARTMENTS.flatMap((d) => d.members.map((m) => ({ d, m }))).map(({ d, m }, i) => ({ "@type": "ListItem", position: i + 1, name: `${m.agent} (${d.name})`, description: m.does, url: `${SITE_URL}/services/${m.slug}` })) },
    { "@context": "https://schema.org", "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: BRAND.name, alternateName: BRAND.domain, url: SITE_URL, inLanguage: "en", publisher: { "@id": ORG_ID } },
    organization(),
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: BRAND.name,
      url: SITE_URL,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      screenshot: (Object.keys(SHOTS) as ShotId[]).map((id) => ({ "@type": "ImageObject", contentUrl: SITE_URL + shotUrl(id, 2048), caption: SHOTS[id].alt, width: 2048, height: 1560 })),
      featureList: SERVICES.map((s) => `${s.name} (${s.agent}): ${s.summary}`),
      description: "An AI marketing team for small business: lead finding, WhatsApp and email messaging, keyword research, articles, publishing and website audits.",
      offers: Object.values(PLANS).map((p) => ({ "@type": "Offer", name: p.name, price: String(p.price), priceCurrency: "USD" })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];
}
