import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, H2 } from "@/components/legal/LegalPage";
import { BRAND } from "@/lib/brand";
import { pageMeta } from "@/lib/page-meta";

export const metadata: Metadata = pageMeta("Contact and support", `How to reach ${BRAND.name} support for help with your account, billing, refunds, plan changes and privacy requests.`, "/contact");

const link = "text-[#5242d8] underline";

export default function ContactPage() {
  return (
    <LegalPage title="Contact and support" intro={`Write to ${BRAND.name} from the email on your account and tell us what happened.`} updated={false} faq={null}>
      <section><H2>Email</H2><p><a className={link} href={`mailto:${BRAND.supportEmail}`}>{BRAND.supportEmail}</a></p></section>
      <section><H2>Billing and refunds</H2><p>Include the date and amount of the payment. See the <Link className={link} href="/refund">Refund Policy</Link>.</p></section>
      <section><H2>Privacy and your data</H2><p>You can ask for a copy, a correction or deletion of your data. See the <Link className={link} href="/privacy">Privacy Policy</Link>.</p></section>
      <section><H2>Stop messages</H2><p>If a business using {BRAND.name} contacted you and you do not want more messages, reply asking them to stop, or write to us with the number or email address that was contacted.</p></section>
      {BRAND.legalName && <section><H2>Operator</H2><p>{BRAND.name} is operated by {BRAND.legalName}.</p></section>}
    </LegalPage>
  );
}
