import { pageMeta } from "@/lib/page-meta";
import type { Metadata } from "next";
import { LegalPage, H2, UL } from "@/components/legal/LegalPage";
import { BRAND } from "@/lib/brand";
import { REFUND_DAYS, RESELLER_NOTICE } from "@/lib/legal";

export const metadata: Metadata = pageMeta("Refund Policy | MenCra", `Cancel ${BRAND.name} any time and ask for a full refund within ${REFUND_DAYS} days of a payment. How to ask for a refund and how long it takes.`, "/refund");

export default function RefundPage() {
  return (
    <LegalPage
      faq="refund"
      title="Refund Policy"
      intro={`This page explains how cancelling and refunds work at ${BRAND.name}. We want it to be simple and fair.`}
    >
      <section>
        <H2>1. The free trial</H2>
        <p>The free trial costs nothing and needs no card, so there is nothing to refund. It is the best way to see whether {BRAND.name} suits you before you pay.</p>
      </section>

      <section>
        <H2>2. Cancelling a paid plan</H2>
        <UL items={[
          "You can cancel at any time from your Account page. There is no cancellation fee.",
          "After you cancel, you are not charged again and the team stops starting new work.",
          "Everything the team wrote for you stays yours, on any plan.",
        ]} />
      </section>

      <section>
        <H2>3. Refunds</H2>
        <p>If you ask within {REFUND_DAYS} days of a payment (your first one or a renewal), we refund that payment in full. After {REFUND_DAYS} days we refund when:</p>
        <UL items={[
          "you were charged by mistake, or charged twice for the same period;",
          "you were charged after you cancelled;",
          "the law where you live gives you a right to a refund.",
        ]} />
        <p className="mt-3">{RESELLER_NOTICE} Paddle&apos;s <a className="text-[#5242d8] underline" href="https://www.paddle.com/legal/refund-policy" rel="noopener noreferrer" target="_blank">refund policy</a> also applies to those orders, and nothing here limits your legal rights as a consumer.</p>
      </section>

      <section>
        <H2>4. How to ask</H2>
        <p>
          Write to <a className="text-[#5242d8] underline" href={`mailto:${BRAND.supportEmail}`}>{BRAND.supportEmail}</a> from the email on your account, with the date and amount of the payment. We reply within 5 working days. An approved refund goes back to the original payment method, and your bank may take a few more days to show it.
        </p>
      </section>
    </LegalPage>
  );
}
