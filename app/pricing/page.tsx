import "@/components/landing-v3/v3.css";
import type { Metadata } from "next";
import Link from "next/link";
import { AsyncFont } from "@/components/landing-v2/AsyncFont";
import { Nav } from "@/components/landing-v3/Nav";
import { Footer } from "@/components/landing-v3/Footer";
import { PlanCards } from "@/components/landing-v3/Interactive";
import { pageMeta } from "@/lib/page-meta";
import { INCLUDED_IN_ALL, PLANS } from "@/lib/plans";
import { MONTHLY, TRIAL_DAYS, type MonthlyLimits } from "@/lib/plan-limits";
import { REFUND_DAYS, PAYMENT_NOTICE } from "@/lib/legal";
import { PRICING_FAQ } from "@/lib/faq";
import { BRAND, SITE_URL } from "@/lib/brand";
import { PAGE_UPDATED, longDate } from "@/lib/page-dates";
import { ORG_ID, breadcrumbs } from "@/lib/structured-data";

export const metadata: Metadata = pageMeta(`MenCra Pricing: AI Marketing Plans from $${PLANS.starter.price}/month`, `Compare MenCra Free trial, Pro ($${PLANS.starter.price}/month) and Max ($${PLANS.growth.price}/month): leads, WhatsApp and email messages, articles and audits per month. ${TRIAL_DAYS} days free, no card.`, "/pricing");

const ROWS: [string, (l: MonthlyLimits) => number | string][] = [
  ["New leads found", (l) => l.leads.toLocaleString("en-US")],
  ["First WhatsApp messages", (l) => l.whatsappNew.toLocaleString("en-US")],
  ["First emails", (l) => l.emailNew.toLocaleString("en-US")],
  ["Articles", (l) => l.articles],
  ["Website audits", (l) => l.audits],
  ["Keyword research runs", (l) => l.keywords],
  ["AI images", (l) => l.images],
];
const COLS = [{ id: "free", plan: PLANS.free, lim: MONTHLY.trial }, { id: "starter", plan: PLANS.starter, lim: MONTHLY.starter }, { id: "growth", plan: PLANS.growth, lim: MONTHLY.growth }] as const;

const url = `${SITE_URL}/pricing`;
const data = [
  breadcrumbs([["Pricing", url]]),
  {
    "@context": "https://schema.org", "@type": "WebPage", "@id": `${url}#webpage`, url, name: "MenCra pricing", isPartOf: { "@id": `${SITE_URL}/#website` }, publisher: { "@id": ORG_ID },
    dateModified: PAGE_UPDATED["/pricing"],
    mainEntity: {
      "@type": "SoftwareApplication", name: BRAND.name, applicationCategory: "BusinessApplication", operatingSystem: "Web",
      offers: [
        { "@type": "Offer", name: `${PLANS.free.name} (${TRIAL_DAYS} days)`, price: "0", priceCurrency: "USD", url },
        { "@type": "Offer", name: PLANS.starter.name, price: PLANS.starter.price.toFixed(2), priceCurrency: "USD", url, priceSpecification: { "@type": "UnitPriceSpecification", price: PLANS.starter.price.toFixed(2), priceCurrency: "USD", billingDuration: "P1M", unitText: "month" } },
        { "@type": "Offer", name: PLANS.growth.name, price: PLANS.growth.price.toFixed(2), priceCurrency: "USD", url, priceSpecification: { "@type": "UnitPriceSpecification", price: PLANS.growth.price.toFixed(2), priceCurrency: "USD", billingDuration: "P1M", unitText: "month" } },
      ],
    },
  },
  { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: PRICING_FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
];

export default function PricingPage() {
  const waitlist = `mailto:${BRAND.supportEmail}?subject=${encodeURIComponent("Join the Pro waitlist")}&body=${encodeURIComponent("Please tell me when I can pay for a plan online. My account email is:")}`;
  return (
    <div className="v3">
      <AsyncFont href="https://fonts.googleapis.com/css2?family=Figtree:wght@300..800&display=swap" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      <Nav />
      <main id="main" className="wrap pricing" style={{ paddingTop: 122, paddingBottom: 64 }}>
        <img className="mc-hero-art" src="/art/hero.webp" alt="" />
        <h1 className="big">MenCra pricing: free for {TRIAL_DAYS} days, then ${PLANS.starter.price} or ${PLANS.growth.price} a month</h1>
        <p className="lead" style={{ maxWidth: 620 }}>MenCra is software: an AI marketing team you run from your own dashboard. Pro is for one business getting started and Max is for finding and messaging more customers. Prices are in US dollars; the payment window shows the exact amount in your own currency (rupees, dirhams or dollars) before you pay. Every number below is a maximum for 30 days.</p>

        <h2 className="vh">Compare the plans</h2>
        <PlanCards />
        <p className="waitlist"><b>Pay online from your dashboard.</b> Start the free trial, then choose Pro or Max on your Account page. Payment is by card, UPI or net banking through Razorpay. Questions about billing: {BRAND.supportEmail}.</p>

        <div className="scroll">
          <table className="cmp">
            <caption>What each plan allows every month (the free trial: in total, over its {TRIAL_DAYS} days)</caption>
            <thead><tr><th scope="col">Per month</th>{COLS.map((c) => <th key={c.id} scope="col" className={c.id === "starter" ? "hot" : undefined}>{c.plan.name}{c.id === "starter" ? " (most popular)" : ""}</th>)}</tr></thead>
            <tbody>
              {ROWS.map(([label, f]) => <tr key={label}><th scope="row">{label}</th>{COLS.map((c) => <td key={c.id} className={c.id === "starter" ? "hot" : undefined}>{f(c.lim)}</td>)}</tr>)}
              <tr><th scope="row">Price</th>{COLS.map((c) => <td key={c.id} className={c.id === "starter" ? "hot" : undefined}>{c.plan.price === 0 ? `Free for ${TRIAL_DAYS} days` : `$${c.plan.price} a month`}</td>)}</tr>
            </tbody>
          </table>
        </div>

        <section className="pad narrow">
          <h2 className="mid">What every plan includes</h2>
          <ul className="ticks">{INCLUDED_IN_ALL.map((x) => <li key={x}>{x}</li>)}</ul>

          <h2 className="mid">Which plan should I choose?</h2>
          <h3 style={{ marginTop: 18 }}>Choose Pro if you are one business starting out</h3>
          <p style={{ marginTop: 6 }}>Pro finds up to {MONTHLY.starter.leads.toLocaleString("en-US")} new leads a month and sends up to {(MONTHLY.starter.whatsappNew + MONTHLY.starter.emailNew).toLocaleString("en-US")} first messages a month. That is enough to learn how MenCra works for your business.</p>
          <h3 style={{ marginTop: 18 }}>Choose Max if you need more leads and messages</h3>
          <p style={{ marginTop: 6 }}>Max finds up to {MONTHLY.growth.leads.toLocaleString("en-US")} new leads a month and sends up to {(MONTHLY.growth.whatsappNew + MONTHLY.growth.emailNew).toLocaleString("en-US")} first messages a month, with more articles and audits.</p>

          <h2 className="mid">Pricing questions</h2>
          {PRICING_FAQ.map((f) => <div key={f.q} style={{ marginTop: 22 }}><h3>{f.q}</h3><p style={{ marginTop: 6 }}>{f.a}</p></div>)}

          <h2 className="mid">Billing, cancelling and refunds</h2>
          <p style={{ marginTop: 20 }}>Plans renew every month until you stop them, and you can stop at any time on the Account page. You can ask for a full refund within {REFUND_DAYS} days of a payment. {PAYMENT_NOTICE}</p>
          <p style={{ marginTop: 16, textDecoration: "underline" }}><Link href="/refund">Refund Policy</Link> · <Link href="/terms">Terms &amp; Conditions</Link> · <Link href="/privacy">Privacy Policy</Link> · <Link href="/services">What each AI agent does</Link></p>
          <p style={{ marginTop: 16, opacity: 0.7 }}>Last updated {longDate(PAGE_UPDATED["/pricing"])}</p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
