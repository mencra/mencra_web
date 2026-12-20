import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, H2 } from "@/components/legal/LegalPage";
import { BRAND } from "@/lib/brand";
import { pageMeta } from "@/lib/page-meta";
import { PAGE_UPDATED, longDate } from "@/lib/page-dates";
import { SITE_URL } from "@/lib/brand";
import { ORG_ID, organization } from "@/lib/structured-data";

export const metadata: Metadata = pageMeta("Contact MenCra Support: Billing, Refunds, Help", `How to reach ${BRAND.name} support for help with your account, billing, refunds, plan changes and privacy requests. Write to ${BRAND.supportEmail}.`, "/contact");

const link = "text-[#5242d8] underline";

const data = [organization(), { "@context": "https://schema.org", "@type": "ContactPage", name: "Contact MenCra support", url: `${SITE_URL}/contact`, mainEntity: { "@id": ORG_ID } }];

export default function ContactPage() {
  return (
    <LegalPage title="Contact MenCra support" intro={`Write to ${BRAND.name} support from the email on your account and tell us what happened. Include the date and the page you were on, and a screenshot if you can.`} updated={false} faq={null}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      <section><H2>Email support</H2><p><a className={link} href={`mailto:${BRAND.supportEmail}`}>{BRAND.supportEmail}</a></p></section>
      <section><H2>Billing and refunds</H2><p>Include the date and amount of the payment. See the <Link className={link} href="/refund">Refund Policy</Link>.</p></section>
      <section><H2>Privacy and your data</H2><p>You can ask for a copy, a correction or deletion of your data. See the <Link className={link} href="/privacy">Privacy Policy</Link>.</p></section>
      <section><H2>Stop messages from a MenCra user</H2><p>If a business using {BRAND.name} contacted you and you do not want more messages, reply asking them to stop, or write to us with the number or email address that was contacted.</p></section>
      <p className="text-[14px] text-[#525252]">Last updated {longDate(PAGE_UPDATED["/contact"])}</p>
      {BRAND.legalName && <section><H2>Operator</H2><p>{BRAND.name} is operated by {BRAND.legalName}.</p></section>}
    </LegalPage>
  );
}
