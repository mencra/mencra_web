import { BRAND, SITE_URL } from "@/lib/brand";
import { PLANS } from "@/lib/plans";
import { HOME_FAQ } from "@/lib/faq";
import { SERVICES } from "@/lib/services";
import { DEPARTMENTS } from "@/lib/agent-map";

/** schema.org JSON-LD for the home page: who we are (Organization), what the product is and what it costs (SoftwareApplication, with the REAL
 *  plan prices from lib/plans.ts), and the FAQ the page shows (FAQPage). Search engines use it for rich results. */
export function homeStructuredData() {
  const faq = Object.values(HOME_FAQ).flat();
  return [
    { "@context": "https://schema.org", "@type": "ItemList", name: `${BRAND.name} AI agents`, itemListElement: DEPARTMENTS.flatMap((d) => d.members.map((m) => ({ d, m }))).map(({ d, m }, i) => ({ "@type": "ListItem", position: i + 1, name: `${m.agent} (${d.name})`, description: m.does, url: `${SITE_URL}/services/${m.slug}` })) },
    { "@context": "https://schema.org", "@type": "WebSite", name: BRAND.name, alternateName: BRAND.domain, url: SITE_URL },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: BRAND.name,
      url: SITE_URL,
      logo: `${SITE_URL}/brand/mencra-mark-512.png`,
      email: BRAND.supportEmail,
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: BRAND.name,
      url: SITE_URL,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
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
