import "@/components/landing-v3/v3.css";
import type { Metadata } from "next";
import Link from "next/link";
import { AsyncFont } from "@/components/landing-v2/AsyncFont";
import { AuthLink } from "@/components/landing-v2/AuthLink";
import { Nav } from "@/components/landing-v3/Nav";
import { Footer } from "@/components/landing-v3/Footer";
import { pageMeta } from "@/lib/page-meta";
import { BRAND, SITE_URL } from "@/lib/brand";
import { notFound } from "next/navigation";
import { POSTS, postBySlug } from "@/lib/blog";
import { SERVICES } from "@/lib/services";
import { breadcrumbs, organization, ORG_ID } from "@/lib/structured-data";
import { longDate } from "@/components/landing-v3/date";
import { TRIAL_DAYS } from "@/lib/plan-limits";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => POSTS.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = postBySlug((await params).slug);
  if (!p) return {};
  const meta = pageMeta(p.title, p.description, `/blog/${p.slug}`);
  return { ...meta, openGraph: { ...meta.openGraph, type: "article", publishedTime: p.date, authors: [BRAND.name] } };
}

export default async function PostPage({ params }: Props) {
  const p = postBySlug((await params).slug);
  if (!p) notFound();
  const url = `${SITE_URL}/blog/${p.slug}`;
  const service = SERVICES.find((s) => s.slug === p.service);
  const more = POSTS.filter((o) => o.slug !== p.slug).slice(0, 3);
  const data = [
    organization(),
    breadcrumbs([["Blog", `${SITE_URL}/blog`], [p.title, url]]),
    { "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.description, url, mainEntityOfPage: url, datePublished: p.date, dateModified: p.date, inLanguage: "en", image: `${SITE_URL}/opengraph-image.png`, author: { "@id": ORG_ID }, publisher: { "@id": ORG_ID } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: p.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return (
    <div className="v3">
      <AsyncFont href="https://fonts.googleapis.com/css2?family=Figtree:wght@300..800&display=swap" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      <Nav />
      <main id="main" style={{ paddingTop: 122 }}>
        <article className="wrap post">
          <nav aria-label="Breadcrumb" className="crumbs"><Link href="/">Home</Link> / <Link href="/blog">Blog</Link></nav>
          <h1>{p.title}</h1>
          <p className="by">By the {BRAND.name} team · <time dateTime={p.date}>{longDate(p.date)}</time></p>
          <p className="answer"><b>Short answer:</b> {p.answer}</p>
          {p.sections.map((s) => (
            <section key={s.heading}>
              <h2>{s.heading}</h2>
              {s.text.map((t) => <p key={t}>{t}</p>)}
              {s.list && <ul>{s.list.map((x) => <li key={x}>{x}</li>)}</ul>}
            </section>
          ))}
          <section>
            <h2>Questions and answers</h2>
            {p.faq.map((f) => <div key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>)}
          </section>
          {service && <p className="answer">Related: <Link href={`/services/${service.slug}`}>{service.agent}, {service.name.toLowerCase()}</Link>. See also <Link href="/pricing">plans and pricing</Link>.</p>}
          <section>
            <h2>Read next</h2>
            <ul>{more.map((o) => <li key={o.slug}><Link href={`/blog/${o.slug}`}>{o.title}</Link></li>)}</ul>
          </section>
        </article>
        <section className="closing">
          <h2>Put an AI marketing team to work</h2>
          <p>Start free for {TRIAL_DAYS} days. No credit card required.</p>
          <div className="actions">
            <AuthLink guestHref="/signup" guestLabel="Start free trial" authedLabel="Go to dashboard" className="btn"><i>→</i></AuthLink>
            <Link href="/services" className="btn line">All services <i>→</i></Link>
          </div>
          <img className="pit" src="/art/pit.webp" alt="" width={2048} height={860} loading="lazy" />
        </section>
      </main>
      <Footer />
    </div>
  );
}
