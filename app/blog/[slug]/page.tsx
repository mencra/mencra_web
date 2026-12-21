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
import { Screen } from "@/components/landing-v3/Screen";
import { Lightbox } from "@/components/landing-v3/Lightbox";
import { shotUrl } from "@/lib/shots";
import { breadcrumbs, organization, ORG_ID } from "@/lib/structured-data";
import { longDate } from "@/components/landing-v3/date";
import { TRIAL_DAYS } from "@/lib/plan-limits";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => POSTS.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = postBySlug((await params).slug);
  if (!p) return {};
  const meta = pageMeta(p.metaTitle, p.description, `/blog/${p.slug}`);
  return { ...meta, keywords: p.keywords, authors: [{ name: BRAND.name, url: `${SITE_URL}/about` }], openGraph: { ...meta.openGraph, type: "article", publishedTime: p.date, modifiedTime: p.updated ?? p.date, authors: [BRAND.name] } };
}

export default async function PostPage({ params }: Props) {
  const p = postBySlug((await params).slug);
  if (!p) notFound();
  const url = `${SITE_URL}/blog/${p.slug}`;
  const more = POSTS.filter((o) => o.slug !== p.slug).slice(0, 3);
  const words = [p.answer, ...(p.takeaways ?? []), ...p.sections.flatMap((s) => [s.heading, ...s.text, ...(s.list ?? []), ...(s.table ? [s.table.caption, ...s.table.head, ...s.table.rows.flat()] : [])]), ...p.faq.flatMap((f) => [f.q, f.a])].join(" ").split(/\s+/).length;
  const data = [
    organization(),
    breadcrumbs([["Blog", `${SITE_URL}/blog`], [p.title, url]]),
    { "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.description, url, mainEntityOfPage: url, datePublished: p.date, dateModified: p.updated ?? p.date, inLanguage: "en", image: `${SITE_URL}${shotUrl(p.cover, 2048)}`, about: { "@id": ORG_ID }, keywords: p.keywords.join(", "), wordCount: words, articleSection: p.category, ...(p.sources?.length ? { citation: p.sources.map(([name, href]) => ({ "@type": "CreativeWork", name, url: href })) } : {}), isAccessibleForFree: true, isPartOf: { "@type": "Blog", name: `${BRAND.name} blog`, url: `${SITE_URL}/blog` }, author: BRAND.founder.name ? { "@type": "Person", name: BRAND.founder.name, ...(BRAND.founder.url ? { sameAs: BRAND.founder.url } : {}) } : { "@id": ORG_ID }, publisher: { "@id": ORG_ID } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: p.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return (
    <div className="v3">
      <AsyncFont href="https://fonts.googleapis.com/css2?family=Figtree:wght@300..800&display=swap" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      <Nav />
      <Lightbox />
      <main id="main" style={{ paddingTop: 122 }}>
        <article className="wrap post">
          <nav aria-label="Breadcrumb" className="crumbs"><Link href="/">Home</Link> / <Link href="/blog">Blog</Link></nav>
          <h1>{p.title}</h1>
          <p className="by">By {BRAND.founder.name ? <>{BRAND.founder.name}, <Link href="/about">{BRAND.name}</Link></> : <>the <Link href="/about">{BRAND.name} team</Link></>} · Updated <time dateTime={p.updated ?? p.date}>{longDate(p.updated ?? p.date)}</time> · {Math.ceil(words / 220)} min read</p>
          <p className="answer"><b>Short answer:</b> {p.answer}</p>
          {p.takeaways && (
            <section className="keys" aria-labelledby="keys-h">
              <h2 id="keys-h">Key takeaways</h2>
              <ul>{p.takeaways.map((t) => <li key={t}>{t}</li>)}</ul>
            </section>
          )}
          <nav aria-label="On this page" className="toc">
            <b>On this page</b>
            <ol>{p.sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.heading}</a></li>)}<li><a href="#faq">Questions and answers</a></li></ol>
          </nav>
          {p.sections.map((s) => (
            <section key={s.id} id={s.id}>
              <h2>{s.heading}</h2>
              {s.text.map((t) => <p key={t}>{t}</p>)}
              {s.table && (
                <div className="scroll">
                  <table className="cmp">
                    <caption>{s.table.caption}</caption>
                    <thead><tr>{s.table.head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
                    <tbody>{s.table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>)}</tr>)}</tbody>
                  </table>
                </div>
              )}
              {s.list && <ul>{s.list.map((x) => <li key={x}>{x}</li>)}</ul>}
              {s.links && <p className="more">Read more: {s.links.map(([label, href], i) => <span key={href}>{i > 0 && " · "}<Link href={href}>{label}</Link></span>)}</p>}
              {s.shot && <figure className="postshot"><Screen id={s.shot} sizes="(max-width: 820px) 94vw, 760px" /></figure>}
            </section>
          ))}
          <section id="faq">
            <h2>Questions and answers</h2>
            {p.faq.map((f) => <div key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>)}
          </section>
          {p.sources && p.sources.length > 0 && (
            <section id="sources">
              <h2>Sources</h2>
              <p>Facts in this article that are not about {BRAND.name} come from these official pages, checked on {longDate(p.updated ?? p.date)}.</p>
              <ul>{p.sources.map(([label, href]) => <li key={href}><a href={href} rel="noopener noreferrer" target="_blank">{label}</a></li>)}</ul>
            </section>
          )}
          <section className="answer">
            <h2>About this article</h2>
            <p>Written and published by the {BRAND.name} team, the makers of the product, so read it as our own description rather than an independent review. The features, prices and daily limits are taken from the product itself, and what {BRAND.name} does not do is listed above. The screenshots are from a demo account, with numbers and account details blurred.</p>
            <p>Found something wrong or out of date? <Link href="/contact">Tell us</Link> or write to <a href={`mailto:${BRAND.supportEmail}`}>{BRAND.supportEmail}</a>.</p>
          </section>
          <section>
            <h2>Explore each agent</h2>
            <p className="chiprow">{SERVICES.map((x) => <Link key={x.slug} href={`/services/${x.slug}`}>{x.agent}</Link>)}<Link href="/pricing">Plans and pricing</Link><Link href="/about">About {BRAND.name}</Link></p>
          </section>
          {more.length > 0 && (
            <section>
              <h2>Read next</h2>
              <ul className="nextlist">{more.map((o) => <li key={o.slug}><Link href={`/blog/${o.slug}`}>{o.title}</Link></li>)}</ul>
            </section>
          )}
        </article>
        <section className="closing">
          <h2>Put an AI marketing team to work</h2>
          <p>Start free for {TRIAL_DAYS} days. No credit card required.</p>
          <div className="actions">
            <AuthLink guestHref="/signup" guestLabel="Start free trial" authedLabel="Go to dashboard" className="btn"><i>→</i></AuthLink>
            <Link href="/services" className="btn line">All services <i>→</i></Link>
          </div>
          <img className="pit" src="/art/pit.webp" srcSet="/art/pit-1100.webp 1100w, /art/pit.webp 2048w" sizes="100vw" alt="" width={2048} height={860} loading="lazy" />
        </section>
      </main>
      <Footer />
    </div>
  );
}
