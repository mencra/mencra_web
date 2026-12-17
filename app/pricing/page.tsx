import "@/components/landing-v2/landing.css";
import type { Metadata } from "next";
import Link from "next/link";
import { THEME_BOOT } from "@/components/landing-v2/theme";
import { Nav } from "@/components/landing-v2/Nav";
import { Plans } from "@/components/landing-v2/Plans";
import { Footer } from "@/components/landing-v2/Footer";
import { bricolage, jetbrainsMono } from "@/components/landing-v2/fonts";
import { AsyncFont } from "@/components/landing-v2/AsyncFont";
import { pageMeta } from "@/lib/page-meta";
import { PLANS } from "@/lib/plans";
import { TRIAL_DAYS } from "@/lib/plan-limits";
import { REFUND_DAYS, RESELLER_NOTICE } from "@/lib/legal";

export const metadata: Metadata = pageMeta("Pricing", `${PLANS.starter.name} $${PLANS.starter.price} a month, ${PLANS.growth.name} $${PLANS.growth.price} a month, with a ${TRIAL_DAYS}-day free trial. See what each plan includes every day.`, "/pricing");

const link = "font-semibold text-[var(--mk-accent)] underline";

export default function PricingPage() {
  return (
    <div className={`lv2 mk ${bricolage.variable} ${jetbrainsMono.variable}`}>
      <AsyncFont href="https://fonts.googleapis.com/css2?family=Archivo:wght@400..700&family=Bebas+Neue&display=swap" />
      <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      <Nav />
      <main id="main" className="pb-16 pt-12">
        <h1 className="mk-h2 px-6 text-center">MenCra pricing</h1>
        <p className="mx-auto mt-4 max-w-[680px] px-6 text-center text-[17px] leading-[1.6] text-[var(--mk-muted)]">MenCra is software: an AI marketing team you run from your own dashboard. Plans are monthly subscriptions in US dollars.</p>
        <Plans heading={false} />
        <div className="mx-auto mt-14 max-w-[760px] px-6 text-center">
          <section>
            <h2 className="text-[22px] font-bold">Billing, cancelling and refunds</h2>
            <p className="mt-4 text-[15.5px] leading-[1.65] text-[var(--mk-muted)]">You can cancel any time. You can ask for a full refund within {REFUND_DAYS} days of a payment. {RESELLER_NOTICE}</p>
            <p className="mt-3 text-[15.5px]"><Link className={link} href="/refund">Refund Policy</Link> · <Link className={link} href="/terms">Terms &amp; Conditions</Link> · <Link className={link} href="/privacy">Privacy Policy</Link></p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
