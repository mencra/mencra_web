import "@/components/landing-v3/v3.css";
import type { Metadata } from "next";
import Link from "next/link";
import { AsyncFont } from "@/components/landing-v2/AsyncFont";
import { AuthLink } from "@/components/landing-v2/AuthLink";
import { Nav } from "@/components/landing-v3/Nav";
import { Footer } from "@/components/landing-v3/Footer";
import { pageMeta } from "@/lib/page-meta";
import { BRAND, SITE_URL } from "@/lib/brand";
import { POSTS } from "@/lib/blog";
import { breadcrumbs, organization, ORG_ID } from "@/lib/structured-data";
import { longDate } from "@/components/landing-v3/date";
import { shotProps } from "@/components/landing-v3/Screen";
import { SERVICES } from "@/lib/services";

const description = "Guides on AI lead generation, WhatsApp and email follow-up, SEO articles and website audits for small business owners.";
const CATEGORIES = ["Leads", "WhatsApp and email", "SEO and articles", "Website health", "Product"] as const;
export const metadata: Metadata = { ...pageMeta("MenCra Blog: AI Marketing for Small Business", description, "/blog"), alternates: { canonical: "/blog", languages: { en: "/blog", "x-default": "/blog" }, types: { "application/rss+xml": "/blog/feed.xml" } } };

const url = `${SITE_URL}/blog`;
const data = [
  organization(),
  breadcrumbs([["Blog", url]]),
  { "@context": "https://schema.org", "@type": "Blog", name: `${BRAND.name} blog`, url, description, inLanguage: "en", publisher: { "@id": ORG_ID }, blogPost: POSTS.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: `${url}/${p.slug}`, datePublished: p.date })) },
];

export default function BlogPage() {
  return (
    <div className="v3">
      <AsyncFont href="https://fonts.googleapis.com/css2?family=Figtree:wght@300..800&display=swap" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      <Nav />
      <main id="main" style={{ paddingTop: 122 }}>
        <img className="mc-hero-art" src="/art/pit.webp" alt="" />
        <div className="wrap">
          <header className="blh">
            <h1>{BRAND.name} blog: AI marketing for small business</h1>
            <p>{description}</p>
          </header>
          {POSTS[0] && (
            <Link href={`/blog/${POSTS[0].slug}`} className="leadpost">
              <span className="pic"><img {...shotProps(POSTS[0].cover)} sizes="(max-width: 900px) 92vw, 640px" alt="" /></span>
              <span className="txt">
                <span className="meta"><b>{POSTS[0].category}</b> · <time dateTime={POSTS[0].updated ?? POSTS[0].date}>{longDate(POSTS[0].updated ?? POSTS[0].date)}</time></span>
                <h2>{POSTS[0].title}</h2>
                <p>{POSTS[0].answer}</p>
                <span className="go">Read the post <i aria-hidden>→</i></span>
              </span>
            </Link>
          )}
          <h2 className="subh">Latest</h2>
          <ul className="pgrid">
            {POSTS.slice(1).map((p) => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`} className="pc">
                  <span className="pic"><img {...shotProps(p.cover)} sizes="(max-width: 900px) 92vw, 380px" alt="" loading="lazy" /></span>
                  <span className="meta"><b>{p.category}</b> · <time dateTime={p.updated ?? p.date}>{longDate(p.updated ?? p.date)}</time></span>
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                </Link>
              </li>
            ))}
          </ul>
          <section className="pad">
            <h2 className="subh">Guides by topic</h2>
            <div className="topics">
              {CATEGORIES.map((c) => {
                const list = POSTS.filter((p) => p.category === c);
                return list.length ? <div key={c} className="topic"><h3>{c}</h3><ul>{list.map((p) => <li key={p.slug}><Link href={`/blog/${p.slug}`}>{p.title}</Link></li>)}</ul></div> : null;
              })}
            </div>
          </section>
          <section className="pad">
            <h2 className="subh">Meet the agents</h2>
            <p className="chiprow center">{SERVICES.map((x) => <Link key={x.slug} href={`/services/${x.slug}`}>{x.agent}: {x.name}</Link>)}</p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
