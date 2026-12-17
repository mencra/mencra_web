import Link from "next/link";
import { Mail } from "lucide-react";
import { AuthLink } from "./AuthLink";
import { Logo } from "./Logo";
import { BRAND } from "@/lib/brand";
import { TRIAL_DAYS } from "@/lib/plan-limits";
import { SERVICES } from "@/lib/services";

/** One footer for the home page and the public pages: who we are, where to go, and the legal pages. */
const COLUMNS: { title: string; links: [string, string][] }[] = [
  { title: "Services", links: SERVICES.map((s): [string, string] => [s.name, `/services/${s.slug}`]) },
  { title: "Product", links: [["How it works", "/#how"], ["Pricing", "/pricing"], ["Questions", "/#faq"]] },
  { title: "Support", links: [["Help", "/help"], ["Contact", "/contact"], ["Log in", "/login"], ["Start free trial", "/signup"]] },
  { title: "Legal", links: [["Privacy Policy", "/privacy"], ["Terms & Conditions", "/terms"], ["Refund Policy", "/refund"]] },
];

export function Footer() {
  return (
    <footer className="sec-footer w-full bg-[var(--mk-footer,#0a0a0b)] text-[var(--mk-muted,#c9c9d1)] max-lg:pb-24">
      <div className="mx-auto max-w-[1200px] px-6 py-14 max-[601px]:px-4">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_repeat(4,minmax(0,1fr))] max-lg:grid-cols-2 max-[480px]:gap-8">
          <div className="max-lg:col-span-2">
            <span className="inline-block rounded-xl bg-white px-3 py-2"><Logo size={34} /></span>
            <p className="mt-4 max-w-[300px] text-[14.5px] leading-[1.65]">{BRAND.tagline}. Lead finding, messaging, articles and website checks in one place.</p>
            <a href={`mailto:${BRAND.supportEmail}`} className="mt-4 inline-flex min-h-11 items-center gap-2 text-[14.5px] font-medium text-[var(--mk-ink,#fff)] hover:underline"><Mail size={17} aria-hidden />{BRAND.supportEmail}</a>
          </div>
          {COLUMNS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h2 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--mk-ink,#fff)]">{c.title}</h2>
              <ul className="mt-3">
                {c.links.map(([label, href]) => <li key={href}><Link href={href} className="inline-flex min-h-[34px] items-center text-[14.5px] text-[var(--mk-muted,#b4b4bf)] hover:text-[var(--mk-ink)]">{label}</Link></li>)}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--mk-line)] pt-6">
          <p className="text-[13px] text-[var(--mk-muted,#9a9aa6)]">© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</p>
          <AuthLink guestHref="/signup" guestLabel={`Try it free for ${TRIAL_DAYS} days`} authedLabel="Go to dashboard" className="inline-flex h-11 items-center rounded-full bg-white px-5 text-[14px] font-semibold text-[#0b0b10] hover:bg-[#ececf0]" />
        </div>
      </div>
    </footer>
  );
}
