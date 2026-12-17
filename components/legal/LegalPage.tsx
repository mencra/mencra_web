import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/MenCraLogo";
import { BRAND } from "@/lib/brand";
import { Footer } from "@/components/landing-v2/Footer";
import { PageFaq } from "@/components/PageFaq";
import { PUBLIC_FAQ } from "@/lib/faq";

export const LEGAL_UPDATED = "17 December 2026";

/** Shared frame for Privacy, Terms and Refund: light page, the logo, a readable column, links between the three. */
export function LegalPage({ title, intro, children, faq, updated = true }: { title: string; intro: string; children: ReactNode; faq: keyof typeof PUBLIC_FAQ | null; updated?: boolean }) {
  return (
    <div className="min-h-screen bg-white text-[#171717]" style={{ colorScheme: "light" }}>
      <header className="border-b border-[#ececec]">
        <div className="mx-auto flex max-w-[860px] items-center justify-between px-6 py-4">
          <Link href="/" aria-label={`${BRAND.name} home`}><Logo size={30} /></Link>
          <Link href="/signup" className="inline-flex h-10 items-center rounded-full bg-[#262626] px-5 text-[14px] font-medium text-white">Start free trial</Link>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-[760px] px-6 pb-20 pt-12">
        <h1 className="text-[34px] font-semibold leading-[1.15] tracking-[-0.02em] max-sm:text-[28px]">{title}</h1>
        {updated && <p className="mt-2 text-[14px] text-[#525252]">Last updated: {LEGAL_UPDATED}</p>}
        <p className="mt-6 text-[16px] leading-[1.7] text-[#404040]">{intro}</p>
        <div className="legal-body mt-8 space-y-8 text-[16px] leading-[1.7] text-[#404040]">{children}</div>
        {faq && <div className="mt-12"><PageFaq items={PUBLIC_FAQ[faq]} /></div>}
        <p className="mt-12 border-t border-[#ececec] pt-6 text-[14px] text-[#525252]">
          Questions about this page? Write to <a className="font-medium text-[#5242d8] underline" href={`mailto:${BRAND.supportEmail}`}>{BRAND.supportEmail}</a>.
        </p>
      </main>
      <Footer />
    </div>
  );
}

export function H2({ children }: { children: ReactNode }) {
  return <h2 className="mb-3 text-[21px] font-semibold leading-[1.3] tracking-[-0.01em] text-[#0a0a0a]">{children}</h2>;
}

export function UL({ items }: { items: ReactNode[] }) {
  return <ul className="list-disc space-y-1.5 pl-6">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>;
}
