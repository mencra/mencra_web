import { pageMeta } from "@/lib/page-meta";
import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/LegalPage";
import { PageFaq } from "@/components/PageFaq";
import { BRAND } from "@/lib/brand";
import { HOME_FAQ } from "@/lib/faq";

export const metadata: Metadata = pageMeta("Help and frequently asked questions", `Answers about ${BRAND.name}: plans, leads, WhatsApp, email, articles and website audits.`, "/help");

export default function HelpPage() {
  return (
    <LegalPage title="Help" intro={`Answers to the questions people ask most about ${BRAND.name}.`} updated={false} faq={null}>
      {Object.entries(HOME_FAQ).map(([topic, items]) => <PageFaq key={topic} title={topic} items={items} />)}
    </LegalPage>
  );
}
