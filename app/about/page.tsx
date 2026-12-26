import "@/components/landing-v3/v3.css";
import type { Metadata } from "next";
import Link from "next/link";
import { AsyncFont } from "@/components/landing-v2/AsyncFont";
import { AuthLink } from "@/components/landing-v2/AuthLink";
import { Nav } from "@/components/landing-v3/Nav";
import { Footer } from "@/components/landing-v3/Footer";
import { GROUPS } from "@/lib/services";
import { pageMeta } from "@/lib/page-meta";
import { BRAND, SITE_URL } from "@/lib/brand";
import { TRIAL_DAYS } from "@/lib/plan-limits";
import { breadcrumbs, organization, ORG_ID } from "@/lib/structured-data";

/** Only facts the product itself backs. No team, history, customer numbers or testimonials until the owner supplies real ones. */
export const metadata: Metadata = pageMeta("About MenCra: the AI Marketing Team for Small Business", `Who is behind ${BRAND.name}, what the AI marketing team does for a small business, what you stay in control of and what ${BRAND.name} does not promise.`, "/about");

const url = `${SITE_URL}/about`;
const data = [
  organization(),
  breadcrumbs([["About", url]]),
  { "@context": "https://schema.org", "@type": "AboutPage", name: `About ${BRAND.name}`, url, mainEntity: { "@id": ORG_ID } },
];

const FOR = [
  "Consultants and training providers who need a steady flow of enquiries.",
  "Clinics and local services that get questions outside office hours.",
  "Suppliers and wholesalers looking for businesses to sell to.",
  "Owners who want a website with regular, checked articles.",
];

const HOW = [
  "You enter your website. The team reads it and learns your services and customers.",
  "It finds businesses that match, then messages them on WhatsApp or email.",
  "It writes articles for your approval and audits your website.",
  "You get a daily summary on days with activity.",
];

const CONTROL = [
  "Automatic messaging stays off until you switch it on.",
  "Articles wait for your approval unless you turn on auto-publish.",
  "You choose sending hours and schedules, and can take over any conversation.",
  "You can remove any lead you do not want contacted.",
];

const LIMITS = [
  `${BRAND.name} does not guarantee sales or search rankings.`,
  `${BRAND.name} does not post to social media. It writes drafts and you publish them.`,
  "A paid plan renews every month until you stop it, and you can stop at any time.",
];

export default function AboutPage() {
  return (
    <div className="v3">
      <AsyncFont href="https://fonts.googleapis.com/css2?family=Figtree:wght@300..800&display=swap" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      <Nav />
      <main id="main" style={{ paddingTop: 122 }}>
        <img className="mc-hero-art" src="/art/hero.webp" alt="" />
        <div className="wrap">
          <h1 className="big">About {BRAND.name}: an AI marketing team for small business</h1>
          <p className="lead" style={{ maxWidth: 640 }}>{BRAND.name} is an AI marketing team for a small business. It finds potential customers, messages them on WhatsApp and email, writes articles for your website and checks your website&apos;s health.</p>

          {(BRAND.founder.name || BRAND.legalName || BRAND.country) && (
            <section className="pad narrow">
              <h2 className="mid">Who is behind {BRAND.name}</h2>
              <ul className="ticks">
                {BRAND.founder.name && <li>Founder: {BRAND.founder.url ? <a href={BRAND.founder.url} rel="me noopener" style={{ textDecoration: "underline" }}>{BRAND.founder.name}</a> : BRAND.founder.name}</li>}
                {BRAND.legalName && <li>Operated by {BRAND.legalName}</li>}
                {BRAND.country && <li>Based in {new Intl.DisplayNames(["en"], { type: "region" }).of(BRAND.country) ?? BRAND.country}</li>}
                {BRAND.foundingDate && <li>Founded {BRAND.foundingDate}</li>}
              </ul>
            </section>
          )}

          <section className="pad">
            <h2 className="mid center">What the AI team does</h2>
            <div className="bento">
              {GROUPS.map((g) => (
                <div key={g.id} className="box">
                  <h3>{g.title}</h3>
                  <p>{g.intro}</p>
                  <p style={{ marginTop: 16 }}>{g.services.map((s, i) => <span key={s.slug}>{i > 0 && " · "}<Link href={`/services/${s.slug}`} style={{ textDecoration: "underline" }}>{s.name}</Link></span>)}</p>
                </div>
              ))}
            </div>
            <p className="center" style={{ marginTop: 32, textDecoration: "underline" }}><Link href="/services">All {BRAND.name} services</Link></p>
          </section>

          <section className="pad narrow">
            <h2 className="mid">How it works</h2>
            <ul className="ticks">{HOW.map((x) => <li key={x}>{x}</li>)}</ul>
            <h2 className="mid">Who it is for</h2>
            <ul className="ticks">{FOR.map((x) => <li key={x}>{x}</li>)}</ul>
            <h2 className="mid">You stay in control</h2>
            <ul className="ticks">{CONTROL.map((x) => <li key={x}>{x}</li>)}</ul>
            <h2 className="mid">What we do not promise</h2>
            <ul className="ticks">{LIMITS.map((x) => <li key={x}>{x}</li>)}</ul>
            <h2 className="mid">Contact</h2>
            <p style={{ marginTop: 20 }}>Email <a href={`mailto:${BRAND.supportEmail}`} style={{ textDecoration: "underline" }}>{BRAND.supportEmail}</a> or see <Link href="/contact" style={{ textDecoration: "underline" }}>Contact and support</Link>.{BRAND.legalName && ` ${BRAND.name} is operated by ${BRAND.legalName}.`}</p>
          </section>
        </div>
        <section className="closing">
          <h2>Start your 7-day free trial</h2>
          <p>Put the team to work for your business. Free for {TRIAL_DAYS} days, no credit card required.</p>
          <div className="actions">
            <AuthLink guestHref="/signup" guestLabel="Start your 7-day free trial" authedLabel="Go to dashboard" className="btn"><i>→</i></AuthLink>
            <Link href="/pricing" className="btn line">See plans <i>→</i></Link>
          </div>
          <img className="pit" src="/art/pit.webp" srcSet="/art/pit-1100.webp 1100w, /art/pit.webp 2048w" sizes="100vw" alt="" width={2048} height={860} loading="lazy" />
        </section>
      </main>
      <Footer />
    </div>
  );
}
