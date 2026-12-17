import "@/components/landing-v3/v3.css";
import type { Metadata } from "next";
import Link from "next/link";
import { AsyncFont } from "@/components/landing-v2/AsyncFont";
import { Nav } from "@/components/landing-v3/Nav";
import { Footer } from "@/components/landing-v3/Footer";
import { PlanCards } from "@/components/landing-v3/Interactive";
import { pageMeta } from "@/lib/page-meta";
import { INCLUDED_IN_ALL, PLANS } from "@/lib/plans";
import { TRIAL_DAYS } from "@/lib/plan-limits";
import { REFUND_DAYS, RESELLER_NOTICE } from "@/lib/legal";

export const metadata: Metadata = pageMeta("Pricing", `${PLANS.starter.name} $${PLANS.starter.price} a month, ${PLANS.growth.name} $${PLANS.growth.price} a month, with a ${TRIAL_DAYS}-day free trial. See what each plan includes every day.`, "/pricing");

export default function PricingPage() {
  return (
    <div className="v3">
      <AsyncFont href="https://fonts.googleapis.com/css2?family=Figtree:wght@300..800&display=swap" />
      <Nav />
      <main id="main" className="wrap" style={{ paddingTop: 122, paddingBottom: 64 }}>
        <h1 className="big">MenCra pricing</h1>
        <p className="lead" style={{ maxWidth: 560 }}>MenCra is software: an AI marketing team you run from your own dashboard. Plans are monthly subscriptions in US dollars.</p>
        <PlanCards />
        <section className="pad narrow">
          <h2 className="mid">Also in every plan</h2>
          <ul className="ticks">{INCLUDED_IN_ALL.map((x) => <li key={x}>{x}</li>)}</ul>
          <h2 className="mid">Billing, cancelling and refunds</h2>
          <p style={{ marginTop: 20 }}>You can cancel any time. You can ask for a full refund within {REFUND_DAYS} days of a payment. {RESELLER_NOTICE}</p>
          <p style={{ marginTop: 16, textDecoration: "underline" }}><Link href="/refund">Refund Policy</Link> · <Link href="/terms">Terms &amp; Conditions</Link> · <Link href="/privacy">Privacy Policy</Link></p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
