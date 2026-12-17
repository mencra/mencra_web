import "@/components/landing-v2/landing.css";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { THEME_BOOT } from "@/components/landing-v2/theme";
import { Nav } from "@/components/landing-v2/Nav";
import { Footer } from "@/components/landing-v2/Footer";
import { Closing } from "@/components/landing-v2/Closing";
import { Screenshot } from "@/components/landing-v2/Screenshot";
import { bricolage, jetbrainsMono } from "@/components/landing-v2/fonts";
import { AsyncFont } from "@/components/landing-v2/AsyncFont";
import { SERVICES } from "@/lib/services";
import { pageMeta } from "@/lib/page-meta";
import { SITE_URL } from "@/lib/brand";

/** One page per service, for people and search engines that arrive looking for that one thing. */
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => SERVICES.map((s) => ({ slug: s.slug }));

const find = (slug: string) => SERVICES.find((s) => s.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const s = find(slug);
  if (!s) return {};
  return pageMeta(`${s.name}: ${s.title}`, s.summary, `/services/${s.slug}`);
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const s = find(slug);
  if (!s) notFound();
  return (
    <div className={`lv2 mk ${bricolage.variable} ${jetbrainsMono.variable}`}>
      <AsyncFont href="https://fonts.googleapis.com/css2?family=Archivo:wght@400..700&family=Bebas+Neue&display=swap" />
      <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Home", "/"], [s.name, `/services/${s.slug}`]].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE_URL + path })) }) }} />
      <Nav />
      <main className="mx-auto w-full max-w-[900px] px-6 py-14 max-[601px]:px-4 max-md:py-9">
        <p className="text-[15px] font-semibold text-[var(--mk-accent)]">{s.agent} · {s.name}</p>
        <h1 className="mt-3 text-[42px] font-semibold leading-[1.15] tracking-[-0.02em] text-[var(--mk-ink)] max-md:text-[29px]">{s.title}</h1>
        <p className="mt-5 text-[18px] leading-[1.65] text-[var(--mk-muted)]">{s.summary}</p>
        <div className="mt-8"><Screenshot id={s.slug} eager /></div>
        <h2 className="mt-10 text-[24px] font-semibold text-[var(--mk-ink)]">How it works</h2>
        <ul className="mt-4 grid gap-3">
          {s.how.map((h) => <li key={h} className="flex items-start gap-3 text-[16px] leading-[1.6] text-[var(--mk-ink)]"><Check size={19} className="mt-[3px] shrink-0 text-[var(--mk-accent)]" aria-hidden />{h}</li>)}
        </ul>
        <h2 className="mt-10 text-[24px] font-semibold text-[var(--mk-ink)]">Why it is different</h2>
        <p className="mt-3 text-[16px] leading-[1.65] text-[var(--mk-muted)]">{s.different}</p>
        <h2 className="mt-10 text-[24px] font-semibold text-[var(--mk-ink)]">What it needs</h2>
        <p className="mt-3 text-[16px] leading-[1.65] text-[var(--mk-muted)]">{s.needs}</p>
        <nav aria-label="Other services" className="mt-12 border-t border-[var(--mk-line)] pt-6">
          <h2 className="text-[18px] font-semibold text-[var(--mk-ink)]">The rest of the team</h2>
          <ul className="mt-2 flex flex-wrap gap-x-6">
            {SERVICES.filter((o) => o.slug !== s.slug).map((o) => <li key={o.slug}><Link href={`/services/${o.slug}`} className="inline-flex min-h-11 items-center text-[15px] font-medium text-[var(--mk-accent)] hover:underline">{o.name}</Link></li>)}
          </ul>
        </nav>
      </main>
      <Closing />
      <Footer />
    </div>
  );
}
