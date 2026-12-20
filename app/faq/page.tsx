import { pageMeta } from "@/lib/page-meta";
import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { PageFaq } from "@/components/PageFaq";
import { BRAND } from "@/lib/brand";
import { HOME_FAQ } from "@/lib/faq";

export const metadata: Metadata = pageMeta("MenCra FAQ: Plans, WhatsApp, Email, Articles, Audits", `Answers about ${BRAND.name} plans and price, finding leads, WhatsApp and email messaging, articles and website audits, in plain words.`, "/faq");

/** Search engines read the same questions the page shows. */
const data = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: Object.values(HOME_FAQ).flat().map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };

export default function FaqPage() {
  return (
    <LegalPage title="MenCra frequently asked questions" intro={`Answers to the questions people ask most about ${BRAND.name}.`} updated={false} faq={null}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      {Object.entries(HOME_FAQ).map(([topic, items]) => <PageFaq key={topic} title={topic} items={items} />)}
    </LegalPage>
  );
}
