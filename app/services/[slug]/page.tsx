import "@/components/landing-v3/v3.css";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AsyncFont } from "@/components/landing-v2/AsyncFont";
import { AuthLink } from "@/components/landing-v2/AuthLink";
import { Nav } from "@/components/landing-v3/Nav";
import { Footer } from "@/components/landing-v3/Footer";
import { Lightbox } from "@/components/landing-v3/Lightbox";
import { Screen } from "@/components/landing-v3/Screen";
import { AgentPicture } from "@/components/landing-v3/AgentPicture";
import { SERVICES } from "@/lib/services";
import { POSTS } from "@/lib/blog";
import type { ShotId } from "@/lib/shots";
import { GUIDES } from "@/lib/agent-guides";
import { pageMeta } from "@/lib/page-meta";
import { SERVICE_SEO } from "@/lib/service-seo";
import { PAGE_UPDATED, longDate } from "@/lib/page-dates";
import { ORG_ID, breadcrumbs, organization } from "@/lib/structured-data";
import { shotUrl } from "@/lib/shots";
import { BRAND, SITE_URL } from "@/lib/brand";
import { TRIAL_DAYS } from "@/lib/plan-limits";
import { PLANS } from "@/lib/plans";

/** One page per team member: what it does, how it works, how that helps a business, and its limits. */
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => SERVICES.map((s) => ({ slug: s.slug }));

const find = (slug: string) => SERVICES.find((s) => s.slug === slug);

const ART: Record<string, string> = { "business-learning": "audit", "keyword-research": "leads", "lead-finding": "leads", whatsapp: "talk", email: "talk", articles: "write", "seo-check": "write", "images-and-social": "story", "website-audit": "audit" };

/** The dashboard screen for each member; those without one yet show none. */
const SHOT: Record<string, ShotId> = { "business-learning": "dashboard", "keyword-research": "keywords", "lead-finding": "leads", whatsapp: "whatsapp", articles: "article", "images-and-social": "images", "website-audit": "audit" };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = find((await params).slug);
  const seo = s && SERVICE_SEO[s.slug];
  return s && seo ? pageMeta(seo.metaTitle, seo.metaDescription, `/services/${s.slug}`) : {};
}

export default async function ServicePage({ params }: Props) {
  const s = find((await params).slug);
  if (!s) notFound();
  const guide = GUIDES[s.slug];
  const seo = SERVICE_SEO[s.slug];
  const url = `${SITE_URL}/services/${s.slug}`;
  const updated = PAGE_UPDATED[`/services/${s.slug}`] ?? PAGE_UPDATED.default;
  const shot = SHOT[s.slug];
  const data = [
    organization(),
    breadcrumbs([["Services", `${SITE_URL}/services`], [s.name, url]]),
    {
      "@context": "https://schema.org", "@type": "Service", "@id": `${url}#service`, name: seo.phrase.charAt(0).toUpperCase() + seo.phrase.slice(1), serviceType: seo.phrase,
      description: seo.metaDescription, url, provider: { "@id": ORG_ID }, areaServed: "Worldwide",
      audience: { "@type": "BusinessAudience", audienceType: "Small businesses" },
      ...(shot ? { image: SITE_URL + shotUrl(shot, 2048) } : {}),
      offers: { "@type": "Offer", url: `${SITE_URL}/pricing`, priceCurrency: "USD", price: String(PLANS.free.price), description: `Free for ${TRIAL_DAYS} days, then ${PLANS.starter.name} $${PLANS.starter.price} or ${PLANS.growth.name} $${PLANS.growth.price} a month` },
    },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: seo.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return (
    <div className="v3 agent">
      <AsyncFont href="https://fonts.googleapis.com/css2?family=Figtree:wght@300..800&display=swap" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      <Nav />
      <Lightbox />
      <main id="main">
        <div className="wrap">
          <header className="agenthead">
            <div>
              <span className="tag">Meet {s.agent}</span>
              <h1>{seo.h1}</h1>
              <p>{s.agent} {s.title.charAt(0).toLowerCase() + s.title.slice(1)}. {guide.intro}</p>
              <div className="actions">
                <AuthLink guestHref="/signup" guestLabel="Start your 7-day free trial" authedLabel="Go to dashboard" className="btn"><i>→</i></AuthLink>
                <Link href="/pricing" className="btn white">See plans</Link>
              </div>
            </div>
            <div className="portrait"><img src={`/agents/${s.slug}-c.svg`} alt={`${s.agent}, ${s.name}`} width={360} height={360} /></div>
          </header>

          <section className="pad narrow" aria-labelledby="what">
            <h2 id="what" className="mid">What is {seo.what}?</h2>
            <p className="answer">{seo.answer}</p>
          </section>

          {shot ? (
            <section className="pad">
              <h2 className="mid center">{s.agent} in the MenCra dashboard</h2>
              <div className="screens single"><Screen id={shot} sizes="(max-width: 900px) 94vw, 900px" /></div>
            </section>
          ) : (
            <section className="pad">
              <h2 className="mid center">What {s.agent} works on</h2>
              <AgentPicture slug={s.slug} sizes="560px" className="solo" />
            </section>
          )}

          <section className="pad">
            <h2 className="mid center">How {s.agent} works</h2>
            <ol className="steps">
              {guide.steps.map(([title, text], i) => <li key={title} className="box"><b>{i + 1}</b><h3>{title}</h3><p>{text}</p></li>)}
            </ol>
            <img className="band" src={`/art/${ART[s.slug]}.webp`} alt="" loading="lazy" />
          </section>

          {seo.sections.map((sec) => (
            <section key={sec.h} className="pad narrow">
              <h2 className="mid">{sec.h}</h2>
              {sec.p.map((t) => <p key={t} style={{ marginTop: 16 }}>{t}</p>)}
              {sec.list && <ul className="ticks">{sec.list.map((h) => <li key={h}>{h}</li>)}</ul>}
            </section>
          ))}

          <section className="pad">
            <h2 className="mid center">{seo.exampleHeading}</h2>
            <div className="bento">
              {guide.grows.map(([title, text], i) => <div key={title} className={`box ${["", "yellow", "peach"][i]}`}><h3>{title}</h3><p>{text}</p></div>)}
              <div className="box span2"><h3>{s.agent} in practice</h3><p>{guide.example}</p></div>
              <div className="box yellow"><h3>What {s.agent} needs to start</h3><p>{s.needs}</p></div>
            </div>
          </section>

          <section className="pad narrow">
            <h2 className="mid">Everything {s.agent} does</h2>
            <ul className="ticks">{s.how.map((h) => <li key={h}>{h}</li>)}</ul>
            <h2 className="mid">{s.agent}: limits to know about</h2>
            <ul className="ticks">{guide.limits.map((h) => <li key={h}>{h}</li>)}</ul>
          </section>

          <section className="pad narrow" aria-labelledby="faq">
            <h2 id="faq" className="mid">{seo.faqHeading}</h2>
            {seo.faq.map((f) => <div key={f.q} style={{ marginTop: 22 }}><h3>{f.q}</h3><p style={{ marginTop: 6 }}>{f.a}</p></div>)}
          </section>

          <section className="pad narrow">
            <h2 className="mid">Pricing and daily limits for {seo.phrase}</h2>
            <p style={{ marginTop: 16 }}>{seo.daily ?? `${s.agent} is included in the free trial, ${PLANS.starter.name} and ${PLANS.growth.name}.`} The free trial lasts {TRIAL_DAYS} days and needs no card. After that {PLANS.starter.name} is ${PLANS.starter.price} a month and {PLANS.growth.name} is ${PLANS.growth.price} a month. <Link href="/pricing" style={{ textDecoration: "underline" }}>Compare the plans</Link>.</p>
          </section>

          <nav aria-label="Related pages" className="pad narrow">
            <h2 className="mid">Works with the rest of the MenCra team</h2>
            <ul className="ticks">{seo.related.map(([label, href]) => <li key={href}><Link href={href} style={{ textDecoration: "underline" }}>{label}</Link></li>)}</ul>
            <ul className="chips" style={{ marginTop: 20 }}>{SERVICES.filter((o) => o.slug !== s.slug).map((o) => <li key={o.slug}><Link className="chip" href={`/services/${o.slug}`}>{o.agent}: {o.name}</Link></li>)}</ul>
            <p style={{ marginTop: 20, textDecoration: "underline" }}>{POSTS.map((p) => <Link key={p.slug} href={`/blog/${p.slug}`}>{p.title}</Link>)}</p>
            <p className="small" style={{ marginTop: 20, opacity: 0.7 }}>Last updated {longDate(updated)}</p>
          </nav>
        </div>

        <section className="closing">
          <h2>Start your 7-day free trial</h2>
          <p>Put {s.agent} to work for your business. Free for {TRIAL_DAYS} days, no credit card required.</p>
          <div className="actions">
            <AuthLink guestHref="/signup" guestLabel="Start your 7-day free trial" authedLabel="Go to dashboard" className="btn"><i>→</i></AuthLink>
            <Link href="/contact" className="btn line">Talk to us <i>→</i></Link>
          </div>
          <img className="pit" src="/art/pit.webp" srcSet="/art/pit-1100.webp 1100w, /art/pit.webp 2048w" sizes="100vw" alt="" loading="lazy" />
        </section>
      </main>
      <Footer />
    </div>
  );
}
