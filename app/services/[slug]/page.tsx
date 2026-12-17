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
import { BRAND, SITE_URL } from "@/lib/brand";
import { TRIAL_DAYS } from "@/lib/plan-limits";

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
  return s ? pageMeta(`${s.agent}: ${s.name}`, s.summary, `/services/${s.slug}`) : {};
}

export default async function ServicePage({ params }: Props) {
  const s = find((await params).slug);
  if (!s) notFound();
  const guide = GUIDES[s.slug];
  const url = `${SITE_URL}/services/${s.slug}`;
  const data = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Home", SITE_URL], ["Services", `${SITE_URL}/services`], [s.name, url]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) },
    { "@context": "https://schema.org", "@type": "Service", name: s.name, description: s.summary, url, provider: { "@type": "Organization", name: BRAND.name, url: SITE_URL } },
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
              <span className="tag">{s.agent}</span>
              <h1>{s.title}</h1>
              <p>{guide.intro}</p>
              <div className="actions">
                <AuthLink guestHref="/signup" guestLabel="Start free trial" authedLabel="Go to dashboard" className="btn"><i>→</i></AuthLink>
                <Link href="/#pricing" className="btn white">See plans</Link>
              </div>
            </div>
            <div className="portrait"><img src={`/agents/${s.slug}-c.svg`} alt={`${s.agent}, ${s.name}`} width={360} height={360} /></div>
          </header>

          {SHOT[s.slug] ? (
            <section className="pad">
              <h2 className="mid center">What you see in MenCra</h2>
              <div className="screens single"><Screen id={SHOT[s.slug]} sizes="(max-width: 900px) 94vw, 900px" /></div>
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

          <section className="pad">
            <h2 className="mid center">How it helps your business grow</h2>
            <div className="bento">
              {guide.grows.map(([title, text], i) => <div key={title} className={`box ${["", "yellow", "peach"][i]}`}><h3>{title}</h3><p>{text}</p></div>)}
              <div className="box span2"><h3>An example</h3><p>{guide.example}</p></div>
              <div className="box yellow"><h3>What it needs</h3><p>{s.needs}</p></div>
            </div>
          </section>

          <section className="pad narrow">
            <h2 className="mid">Everything it does</h2>
            <ul className="ticks">{s.how.map((h) => <li key={h}>{h}</li>)}</ul>
            <h2 className="mid">Good to know</h2>
            <ul className="ticks">{guide.limits.map((h) => <li key={h}>{h}</li>)}</ul>
          </section>

          {POSTS.some((p) => p.service === s.slug) && (
            <section className="pad narrow">
              <h2 className="mid">Guides for this job</h2>
              <ul className="ticks">{POSTS.filter((p) => p.service === s.slug).map((p) => <li key={p.slug}><Link href={`/blog/${p.slug}`} style={{ textDecoration: "underline" }}>{p.title}</Link></li>)}</ul>
            </section>
          )}

          <nav aria-label="Other team members" className="pad center">
            <h2 className="mid">Meet the rest of the team</h2>
            <ul className="chips">{SERVICES.filter((o) => o.slug !== s.slug).map((o) => <li key={o.slug}><Link className="chip" href={`/services/${o.slug}`}>{o.agent}: {o.name}</Link></li>)}</ul>
          </nav>
        </div>

        <section className="closing">
          <h2>Put {s.agent} to work for your business</h2>
          <p>Start free for {TRIAL_DAYS} days. No credit card required.</p>
          <div className="actions">
            <AuthLink guestHref="/signup" guestLabel="Start free trial" authedLabel="Go to dashboard" className="btn"><i>→</i></AuthLink>
            <Link href="/contact" className="btn line">Talk to us <i>→</i></Link>
          </div>
          <img className="pit" src="/art/pit.webp" alt="" loading="lazy" />
        </section>
      </main>
      <Footer />
    </div>
  );
}
