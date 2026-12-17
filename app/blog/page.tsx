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

const description = "Plain guides for small businesses on finding leads, WhatsApp follow-up, SEO, website audits and being found by AI assistants.";
export const metadata: Metadata = { ...pageMeta("Blog: AI marketing, leads and SEO guides", description, "/blog"), alternates: { canonical: "/blog", languages: { en: "/blog", "x-default": "/blog" }, types: { "application/rss+xml": "/blog/feed.xml" } } };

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
        <div className="wrap">
          <h1 className="big">The {BRAND.name} blog</h1>
          <p className="lead" style={{ maxWidth: 620 }}>{description}</p>
          <ul className="posts pad">
            {POSTS.map((p) => (
              <li key={p.slug} className="box">
                <time dateTime={p.date}>{longDate(p.date)}</time>
                <h2><Link href={`/blog/${p.slug}`}>{p.title}</Link></h2>
                <p>{p.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <Footer />
    </div>
  );
}
