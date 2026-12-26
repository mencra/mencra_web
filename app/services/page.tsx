import "@/components/landing-v3/v3.css";
import type { Metadata } from "next";
import Link from "next/link";
import { AsyncFont } from "@/components/landing-v2/AsyncFont";
import { AuthLink } from "@/components/landing-v2/AuthLink";
import { Nav } from "@/components/landing-v3/Nav";
import { Footer } from "@/components/landing-v3/Footer";
import { GROUPS, SERVICES } from "@/lib/services";
import { pageMeta } from "@/lib/page-meta";
import { BRAND, SITE_URL } from "@/lib/brand";
import { TRIAL_DAYS } from "@/lib/plan-limits";
import { SERVICE_SEO } from "@/lib/service-seo";
import { PAGE_UPDATED, longDate } from "@/lib/page-dates";
import { organization } from "@/lib/structured-data";

export const metadata: Metadata = pageMeta("AI Marketing Services for Small Business | MenCra", "Nine AI agents for small business marketing: lead generation, WhatsApp and email follow-up, keyword research, SEO articles, images and website audits.", "/services");

const url = `${SITE_URL}/services`;
const data = [
  organization(),
  { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Home", SITE_URL], ["Services", url]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) },
  {
    "@context": "https://schema.org", "@type": "CollectionPage", name: `${BRAND.name} services`, url,
    mainEntity: { "@type": "ItemList", itemListElement: SERVICES.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: `${url}/${s.slug}` })) },
  },
];

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export default function ServicesPage() {
  return (
    <div className="v3">
      <AsyncFont href="https://fonts.googleapis.com/css2?family=Figtree:wght@300..800&display=swap" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      <Nav />
      <main id="main" style={{ paddingTop: 122 }}>
        <img className="mc-hero-art" src="/art/pit.webp" alt="" />
        <div className="wrap">
          <h1 className="big">AI marketing services for small business</h1>
          <p className="lead" style={{ maxWidth: 600 }}>Nine AI agents, one dashboard. Each agent does one job of a small business's marketing, and each job has its own page.</p>
          {GROUPS.map((g) => (
            <section key={g.id} className="pad" aria-labelledby={g.id}>
              <h2 className="mid" id={g.id}>{g.title}</h2>
              <p style={{ marginTop: 16 }}>{g.intro}</p>
              <div className="bento">
                {g.services.map((s) => (
                  <div key={s.slug} className="box">
                    <h3><Link href={`/services/${s.slug}`}>{cap(SERVICE_SEO[s.slug].phrase)}</Link></h3>
                    <p><b>{s.agent}: {s.name}.</b> {s.summary}</p>
                    <p style={{ marginTop: 16, textDecoration: "underline" }}><Link href={`/services/${s.slug}`}>How {s.agent} works</Link></p>
                  </div>
                ))}
              </div>
            </section>
          ))}
          <section className="pad narrow">
            <h2 className="mid">How the services work together</h2>
            <p style={{ marginTop: 16 }}>Mr. Brain learns your business from your website, and the rest of the team starts from what he learned. Mr. Leads and Mr. Keyword use it to find customers and topics, Mr. WhatsApp and Mr. Email talk to the customers, Mr. Writer, Mr. SEO and Mr. Image make the articles, and Mr. Audit checks that your website is healthy. You see all of it on one dashboard and in a daily report. <Link href="/pricing" style={{ textDecoration: "underline" }}>See the plans</Link>.</p>
            <p style={{ marginTop: 16, opacity: 0.7 }}>Last updated {longDate(PAGE_UPDATED["/services"])}</p>
          </section>
        </div>
        <section className="closing">
          <h2>Start your 7-day free trial</h2>
          <p>Start free for {TRIAL_DAYS} days. No credit card required.</p>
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
