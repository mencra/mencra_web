import "@/components/landing-v3/v3.css";
import Link from "next/link";
import type { ReactNode } from "react";
import { AsyncFont } from "@/components/landing-v2/AsyncFont";
import { Nav } from "@/components/landing-v3/Nav";
import { Footer } from "@/components/landing-v3/Footer";
import { PageFaq } from "@/components/PageFaq";
import { BRAND } from "@/lib/brand";
import { PUBLIC_FAQ } from "@/lib/faq";
import LegalToc from "./LegalToc";

export const LEGAL_UPDATED = "17 December 2026";

/** The tabs across the top of every policy page. A tab is lit when the page title matches. */
const TABS: [string, string, string][] = [["Privacy Policy", "/privacy", "Privacy Policy"], ["Terms & Conditions", "/terms", "Terms & Conditions"], ["Refund Policy", "/refund", "Refund Policy"], ["Contact", "/contact", "Contact MenCra support"]];

/** Shared frame for Privacy, Terms, Refund, Contact and FAQ. Redesigned 2026-12-24 (owner: make it look like a professional policy
 *  centre): the site's own menu, tabs between the policies, a sticky "On this page" list on the left and a wide, calm reading column. */
export function LegalPage({ title, intro, children, faq, updated = true }: { title: string; intro: string; children: ReactNode; faq: keyof typeof PUBLIC_FAQ | null; updated?: boolean }) {
  return (
    <div className="v3 legal">
      <AsyncFont href="https://fonts.googleapis.com/css2?family=Figtree:wght@300..800&display=swap" />
      <Nav />
      <main id="main">
        <div className="wrap">
          <nav className="legal-tabs" aria-label="Policies">
            {TABS.map(([label, href, match]) => <Link key={href} href={href} aria-current={title === match ? "page" : undefined}>{label}</Link>)}
          </nav>
          <img className="mc-hero-art" src="/art/hero.webp" alt="" />
          <header className="legal-head">
            <h1>{title}</h1>
            {updated && <p className="legal-date">Last updated {LEGAL_UPDATED}</p>}
            <p className="legal-intro">{intro}</p>
          </header>
          <div className="legal-grid">
            <aside><LegalToc /></aside>
            <div className="legal-main">
              <div className="legal-body">{children}</div>
              {faq && <div className="legal-faq"><PageFaq items={PUBLIC_FAQ[faq]} /></div>}
              <p className="legal-foot">Questions about this page? Write to <a href={`mailto:${BRAND.supportEmail}`}>{BRAND.supportEmail}</a>.</p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export function H2({ children }: { children: ReactNode }) {
  return <h2>{children}</h2>;
}

export function UL({ items }: { items: ReactNode[] }) {
  return <ul>{items.map((x, i) => <li key={i}>{x}</li>)}</ul>;
}
