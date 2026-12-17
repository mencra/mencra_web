"use client";
import Link from "next/link";
import { AuthLink } from "./AuthLink";
import { useState } from "react";
import { Logo } from "./Logo";

const LINKS = [
  { href: "/#features", label: "AI team" },
  { href: "/#how", label: "How it works" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
];

export function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <header className="relative z-30 w-full mk-nav py-3 pl-6 pr-6 max-[420px]:px-4 md:px-12 lg:fixed lg:inset-x-0 lg:top-0">
        <div className="mx-auto flex w-full max-w-[1360px] items-center max-lg:gap-3">
          <Link href="/" className="flex shrink-0 items-center"><Logo tone="light" /></Link>
          <div className="flex flex-1 items-center justify-between">
            <nav className="mx-auto flex items-center gap-[44px] max-xl:gap-[32px] max-lg:hidden">
              {LINKS.map(l => (
                <a key={l.href} href={l.href} className="flex min-h-[44px] items-center text-[16px] leading-[24px] font-medium text-[#a39e95] transition-colors hover:text-white">{l.label}</a>
              ))}
            </nav>
            <div className="ml-auto flex items-center gap-2 lg:ml-0">
              <AuthLink guestHref="/login" guestLabel="Log in" authedLabel={null} className="inline-flex h-11 items-center whitespace-nowrap px-3 text-[15px] font-semibold text-[#f2eee6] hover:text-white max-[380px]:px-1 max-[380px]:text-[13px]" />
              <AuthLink guestHref="/signup" guestLabel="Get started" authedLabel="Dashboard" className="inline-flex h-11 items-center whitespace-nowrap rounded-[8px] bg-white/[0.08] px-5 text-[15px] font-semibold text-[#f2eee6] hover:bg-white/15 max-[420px]:px-3 max-[420px]:text-[13px]" />
              <button type="button" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(o => !o)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 max-[420px]:h-10 max-[420px]:w-10 max-[340px]:h-9 max-[340px]:w-9 lg:hidden">
                <span className="relative block h-[14px] w-[18px]">
                  <span className="absolute left-0 block h-[2px] w-full rounded bg-[#f2eee6] transition-transform duration-200" style={{ top: open ? 6 : 0, transform: open ? "rotate(45deg)" : "none" }} />
                  <span className="absolute left-0 top-[6px] block h-[2px] w-full rounded bg-[#f2eee6] transition-opacity duration-200" style={{ opacity: open ? 0 : 1 }} />
                  <span className="absolute left-0 block h-[2px] w-full rounded bg-[#f2eee6] transition-transform duration-200" style={{ top: open ? 6 : 12, transform: open ? "rotate(-45deg)" : "none" }} />
                </span>
              </button>
            </div>
          </div>
        </div>
        <nav aria-label="Main menu" aria-hidden={!open}
          className={`absolute left-0 right-0 top-full flex-col overflow-hidden border-b border-white/10 bg-[#0b0b0c] px-6 shadow-[0_12px_24px_-12px_rgba(15,15,26,0.18)] transition-all duration-300 lg:hidden ${open ? "visible max-h-[420px] opacity-100" : "invisible max-h-0 opacity-0"}`}>
          {LINKS.map(l => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="flex min-h-[48px] items-center border-b border-white/10 text-[16px] font-medium text-[#f2eee6] last:border-b-0">{l.label}</a>
          ))}
        </nav>
      </header>
      <div className="hidden h-[68px] lg:block" aria-hidden="true" />
    </>
  );
}
