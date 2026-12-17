"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { AuthLink, useSignedIn } from "./AuthLink";
import { SERVICES } from "@/lib/services";
import { AGENT_ART } from "./agentIcons";

/** "Connect your site" first, account second. The website typed here is kept in this browser (it survives the Google sign-in redirect) and the onboarding's first
 *  step opens with it filled in (components/OnboardingWizard.tsx reads PENDING_SITE_KEY). Signed-in visitors just get the dashboard button. */
export const PENDING_SITE_KEY = "mencra.pendingSite";
export function ConnectSiteForm({ label = "Get started" }: { label?: string }) {
  const signedIn = useSignedIn();
  // Every hook runs before the early return: useSignedIn() starts false and flips to true once the session is read (React error #300 otherwise).
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  if (signedIn) return <AuthLink guestHref="/signup" guestLabel={label} authedLabel="Go to dashboard" className="mk-btn"><ArrowRight size={17} /></AuthLink>;
  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try { if (url.trim()) localStorage.setItem(PENDING_SITE_KEY, url.trim()); } catch { /* private mode: the onboarding just asks again */ }
    // No login screen: a guest workspace is created and signed in here, then the visitor lands on the onboarding's website step.
    try {
      const res = await fetch("/api/guest", { method: "POST" });
      const g = await res.json();
      if (!g?.ok) throw new Error(g?.error || "could not open a workspace");
      const { createClient } = await import("@/lib/supabase/client");
      const { error } = await createClient().auth.signInWithPassword({ email: g.email, password: g.password });
      if (error) throw error;
      window.location.href = "/onboarding";
    } catch (err) {
      setBusy(false);
      setProblem(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  };
  return (
    <div className="w-full">
      <form onSubmit={go} className="flex w-full gap-2 max-[480px]:flex-col">
        <input type="text" inputMode="url" autoComplete="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Your business website" aria-label="Your website address" className="mk-input min-w-0 flex-1" />
        <button type="submit" className="mk-btn shrink-0">{busy ? "Opening…" : label}{!busy && <ArrowRight size={17} />}</button>
      </form>
      {problem && <p role="alert" className="mt-2 text-[13px] font-medium text-[#ff8a8a]">{problem}</p>}
    </div>
  );
}

/** The team as a row of tall cards: one is open and tells what that member does, the rest wait their turn. */
function Accordion() {
  const [on, setOn] = useState(0);
  const row = useRef<HTMLDivElement>(null);
  // On a narrow screen the row scrolls sideways: bring the open card into view (the row only, never the page).
  useEffect(() => {
    const card = row.current?.children[on] as HTMLElement | undefined;
    if (row.current && card && row.current.scrollWidth > row.current.clientWidth) row.current.scrollTo({ left: card.offsetLeft - row.current.offsetLeft, behavior: "smooth" });
  }, [on]);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setOn((i) => (i + 1) % SERVICES.length), 3500);
    return () => clearInterval(t);
  }, [held]);
  return (
    <div ref={row} onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} className="mk-scroll flex h-[400px] gap-2 overflow-x-auto max-md:h-[340px]">
      {SERVICES.map((s, i) => {
        const open = i === on;
        const { tint } = AGENT_ART[s.slug];
        return (
          <button key={s.slug} type="button" onClick={() => setOn(i)} onFocus={() => setOn(i)} onMouseEnter={() => setOn(i)} aria-expanded={open}
            className={`relative shrink-0 overflow-hidden rounded-[10px] text-left transition-[flex-basis] duration-500 lg:min-w-0 lg:shrink ${open ? "basis-[360px] grow max-md:basis-[270px]" : "basis-[92px]"}`}
            style={{ background: "#151517" }}>
            <img src={`/agents/${s.slug}${open ? "-c" : ""}.svg`} alt="" aria-hidden className={`absolute bottom-0 left-1/2 h-full max-w-none -translate-x-1/2 object-cover object-bottom transition-transform duration-500 ${open ? "scale-105" : "scale-110"}`} />
            <span className={`mk-display absolute left-4 top-4 z-10 text-[#f2eee6] leading-none ${open ? "text-[30px]" : "text-[19px]"}`}>{s.agent.replace("Mr. ", "")}</span>
            {open && (
              <span className="lv-fade absolute inset-x-3 bottom-3 z-10 block rounded-[10px] bg-black/75 p-4">
                <span className="block text-[13px] font-semibold" style={{ color: tint }}>{s.name}</span>
                {s.how.slice(0, 3).map((h) => <span key={h} className="mt-1.5 flex gap-2 text-[13.5px] leading-[1.45] text-[#f2eee6]"><Check size={14} className="mt-[3px] shrink-0" style={{ color: tint }} aria-hidden />{h}</span>)}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

const TOOLS = ["WhatsApp", "Gmail", "Google Calendar", "Search Console", "Analytics", "WordPress", "Webhooks"];

export function Hero() {
  return (
    <section className="mk-wrap pb-12 pt-12 max-md:pt-8">
      <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <h1 className="mk-display text-[clamp(52px,8.4vw,102px)] leading-[0.86] max-lg:text-[76px] max-[480px]:text-[52px]">AI agents to <span className="text-[var(--mk-accent)]">grow</span><br />your business</h1>
        <div>
          <p className="text-[18px] leading-[1.55] text-[var(--mk-muted)]">MenCra is a team of AI workers that finds leads, handles WhatsApp and email, writes SEO articles and audits your website, so you can focus on your customers.</p>
          <div className="mt-6"><AuthLink guestHref="/signup" guestLabel="Get started" authedLabel="Go to dashboard" className="mk-btn !min-h-[54px] !px-7" /></div>
          <p className="mt-4 text-[13px] text-[var(--mk-muted)]">7-day free trial · No credit card · From $5 a month</p>
        </div>
      </div>
      <div className="mt-12 max-md:mt-8"><Accordion /></div>
      <ul className="mt-9 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-[17px] font-semibold text-[var(--mk-muted)]">
        <li className="text-[13px] font-medium">Works with</li>
        {TOOLS.map((t) => <li key={t}>{t}</li>)}
        <li><Link href="/#pricing" className="text-[13px] font-medium text-[var(--mk-accent)] hover:underline">See pricing</Link></li>
      </ul>
    </section>
  );
}
