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

export const metadata: Metadata = pageMeta("AI marketing services for small business", `What ${BRAND.name} does: lead finding, WhatsApp and email messaging, keyword research, SEO articles, images and website audits.`, "/services");

const url = `${SITE_URL}/services`;
const data = [
  { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Home", SITE_URL], ["Services", url]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) },
  {
    "@context": "https://schema.org", "@type": "CollectionPage", name: `${BRAND.name} services`, url,
    mainEntity: { "@type": "ItemList", itemListElement: SERVICES.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, url: `${url}/${s.slug}` })) },
  },
];

export default function ServicesPage() {
  return (
    <div className="v3">
      <AsyncFont href="https://fonts.googleapis.com/css2?family=Figtree:wght@300..800&display=swap" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      <Nav />
      <main id="main" style={{ paddingTop: 122 }}>
        <div className="wrap">
          <h1 className="big">{BRAND.name} services</h1>
          <p className="lead" style={{ maxWidth: 600 }}>An AI marketing team for small business. Each member does one job, and each job has its own page.</p>
          {GROUPS.map((g) => (
            <section key={g.id} className="pad" aria-labelledby={g.id}>
              <h2 className="mid" id={g.id}>{g.title}</h2>
              <p style={{ marginTop: 16 }}>{g.intro}</p>
              <div className="bento">
                {g.services.map((s) => (
                  <div key={s.slug} className="box">
                    <h3><Link href={`/services/${s.slug}`}>{s.name}</Link></h3>
                    <p>{s.summary}</p>
                    <p style={{ marginTop: 16, textDecoration: "underline" }}><Link href={`/services/${s.slug}`}>How {s.agent} works</Link></p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
        <section className="closing">
          <h2>Try the team on your own business</h2>
          <p>Start free for {TRIAL_DAYS} days. No credit card required.</p>
          <div className="actions">
            <AuthLink guestHref="/signup" guestLabel="Start free trial" authedLabel="Go to dashboard" className="btn"><i>→</i></AuthLink>
            <Link href="/pricing" className="btn line">See plans <i>→</i></Link>
          </div>
          <img className="pit" src="/art/pit.webp" srcSet="/art/pit-1100.webp 1100w, /art/pit.webp 2048w" sizes="100vw" alt="" width={2048} height={860} loading="lazy" />
        </section>
      </main>
      <Footer />
    </div>
  );
}
