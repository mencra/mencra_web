"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Users, MessageCircle, Mail, PenLine, Gauge, CalendarCheck } from "lucide-react";
import { AuthLink, useSignedIn } from "./AuthLink";
import { SERVICES } from "@/lib/services";
import { AGENT_ART } from "./agentIcons";

/** "Connect your site" first, account second. The website typed here is kept in this browser (it survives the Google sign-in redirect) and the onboarding's first
 *  step opens with it filled in (components/OnboardingWizard.tsx reads PENDING_SITE_KEY). Signed-in visitors just get the dashboard button. */
export const PENDING_SITE_KEY = "mencra.pendingSite";
export function ConnectSiteForm({ label = "Get started", guestOnly = false }: { label?: string; guestOnly?: boolean }) {
  const signedIn = useSignedIn();
  // Every hook runs before the early return: useSignedIn() starts false and flips to true once the session is read (React error #300 otherwise).
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  if (signedIn && guestOnly) return null;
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
        <input type="text" inputMode="url" autoComplete="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Your business website" aria-label="Your website address" className="mk-input min-w-0 flex-1 max-[480px]:flex-none max-[480px]:w-full" />
        <button type="submit" className="mk-btn shrink-0">{busy ? "Opening…" : label}{!busy && <ArrowRight size={17} />}</button>
      </form>
      {problem && <p role="alert" className="mt-2 text-[13px] font-medium text-[#dc2626]">{problem}</p>}
    </div>
  );
}

/** The team as a row of tall cards: one is open and says what that member does, the rest wait their turn. */
function Accordion() {
  const [on, setOn] = useState(0);
  const [held, setHeld] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  // On a narrow screen the row scrolls sideways: bring the open card into view (the row only, never the page).
  useEffect(() => {
    // Worked out from the index, not from the card's position: the cards are still changing width at this moment.
    // Every card before the open one is closed (96px) with an 8px gap; the open one is 270px on a phone.
    const el = row.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollTo({ left: on * 104 - (el.clientWidth - 270) / 2, behavior: "smooth" });
  }, [on]);
  useEffect(() => {
    if (held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setOn((i) => (i + 1) % SERVICES.length), 3500);
    return () => clearInterval(t);
  }, [held]);
  return (
    <div ref={row} onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} className="mk-scroll flex h-[430px] gap-2 overflow-x-auto max-md:h-[400px]">
      {SERVICES.map((s, i) => {
        const open = i === on;
        const { tint, does } = AGENT_ART[s.slug];
        return (
          <button key={s.slug} type="button" onClick={() => setOn(i)} onFocus={() => setOn(i)} onMouseEnter={() => setOn(i)} aria-expanded={open} aria-label={`${s.agent}: ${s.name}`}
            className={`relative shrink-0 overflow-hidden rounded-[14px] border border-[var(--mk-line)] bg-[var(--mk-card)] text-left transition-[flex-basis] duration-500 lg:min-w-0 lg:shrink ${open ? "basis-[360px] grow max-md:basis-[270px]" : "basis-[96px]"}`}>
            <span className="mk-display absolute left-0 right-0 top-3 z-10 text-center leading-none">
              <span className="block text-[13px] text-[var(--mk-muted)]">Mr.</span>
              <span className={`block ${open ? "text-[30px]" : "text-[17px]"}`}>{s.agent.replace("Mr. ", "")}</span>
            </span>
            {open ? (
              <>
                <img src={`/agents/${s.slug}-c.svg`} alt="" aria-hidden className="absolute left-0 top-[52px] h-[190px] w-full object-contain max-md:h-[170px]" />
                <span className="lv-fade absolute bottom-2 left-[calc(50%-126px)] block w-[252px] xl:left-[calc(50%-170px)] xl:w-[340px] rounded-[10px] border border-[var(--mk-line)] bg-[var(--mk-bg)] p-3.5">
                  <span className="block text-[14px] font-bold" style={{ color: tint }}>{s.name}</span>
                  {does.map(([Icon, text]) => <span key={text} className="mt-2 flex gap-2 text-[13px] leading-[1.4] text-[var(--mk-ink)]"><Icon size={15} className="mt-[2px] shrink-0" style={{ color: tint }} aria-hidden />{text}</span>)}
                </span>
              </>
            ) : (
              <img src={`/agents/${s.slug}.svg`} alt="" aria-hidden className="absolute bottom-0 left-1/2 w-[182px] max-w-none -translate-x-1/2" />
            )}
          </button>
        );
      })}
    </div>
  );
}

const SELLS = [[Users, "Lead finding"], [MessageCircle, "WhatsApp replies"], [Mail, "Email outreach"], [PenLine, "SEO articles"], [Gauge, "Website audit"], [CalendarCheck, "Meeting booking"]] as const;
const TOOLS = ["WhatsApp", "Gmail", "Google Calendar", "Search Console", "Analytics", "WordPress", "Webhooks"];

export function Hero() {
  return (
    <section className="mk-wrap pb-12 pt-10 text-center max-md:pt-7">
      <h1 className="mk-display mx-auto max-w-[920px] text-[clamp(44px,6.4vw,82px)] leading-[0.94]">Your <span className="text-[var(--mk-accent)]">AI marketing team</span> that keeps working, day and night</h1>
      <p className="mx-auto mt-4 max-w-[700px] text-[17px] leading-[1.55] text-[var(--mk-muted)]">MenCra finds customers, talks to them on WhatsApp and email, writes articles for your website and sends you a summary of the day. You switch it on, set the rules, and step in only when you are needed.</p>
      <ul className="mt-5 flex flex-wrap justify-center gap-2" aria-label="Services">
        {SELLS.map(([Icon, label]) => <li key={label} className="flex items-center gap-2 rounded-full border border-[var(--mk-line)] bg-[var(--mk-card)] px-3.5 py-2 text-[14px] font-semibold"><Icon size={16} className="text-[var(--mk-accent)]" aria-hidden />{label}</li>)}
      </ul>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
        <AuthLink guestHref="/signup" guestLabel="Start your 7-day free trial" authedLabel="Go to dashboard" className="mk-btn !min-h-[52px] !px-7" />
        <span className="text-[13px] text-[var(--mk-muted)]">No credit card · From $5 a month</span>
      </div>
      <div className="mt-9 max-md:mt-7"><Accordion /></div>
      <ul className="mt-9 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-[17px] font-semibold text-[var(--mk-muted)]">
        <li className="text-[13px] font-medium">Works with</li>
        {TOOLS.map((t) => <li key={t}>{t}</li>)}
        <li><Link href="/#pricing" className="text-[13px] font-medium text-[var(--mk-accent)] hover:underline">See pricing</Link></li>
      </ul>
    </section>
  );
}
