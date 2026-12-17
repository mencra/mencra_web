"use client";
import { AuthLink, useSignedIn } from "./AuthLink";
import { useState } from "react";
import { ArrowRight, ArrowDown, Check } from "lucide-react";

/** The first screen answers, in this order: what this is, what it does for you, and what to do next. One picture of the product
 *  (clearly marked as an example), no carousel. */

/** "Connect your site" first, account second. The visitor types their website here; it is kept in this browser (it survives the Google sign-in redirect) and the onboarding's first
 *  step opens with it already filled in (components/OnboardingWizard.tsx reads PENDING_SITE_KEY). Signed-in visitors just get the dashboard button. */
export const PENDING_SITE_KEY = "mencra.pendingSite";
function ConnectSiteForm() {
  const signedIn = useSignedIn();
  // EVERY hook runs before the early return below. useSignedIn() starts false and flips to true once the session is read, so a hook placed after the
  // `if (signedIn) return` ran on the first render and not on the next one: React error #300 ("rendered fewer hooks than expected").
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  if (signedIn) {
    return <AuthLink guestHref="/signup" guestLabel="Connect your site" authedLabel="Go to dashboard" className="inline-flex h-12 items-center gap-2 rounded-full bg-[#111114] pl-6 pr-[22px] text-[16px] font-semibold text-white hover:bg-[#2b2b33]"><ArrowRight size={18} /></AuthLink>;
  }
  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try { if (url.trim()) localStorage.setItem(PENDING_SITE_KEY, url.trim()); } catch { /* private mode: the onboarding just asks again */ }
    // No login or register screen, ever: a guest workspace is created and signed in right here, then the visitor lands on the onboarding's website step.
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
    <div className="w-full max-w-[520px]">
      <form onSubmit={go} className="flex w-full items-center gap-2 rounded-full border border-[#d4d4d8] bg-white p-1.5 pl-5 shadow-[0_10px_30px_-14px_rgba(40,30,110,0.35)] max-sm:flex-col max-sm:rounded-3xl max-sm:p-3">
        <input type="text" inputMode="url" autoComplete="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="yourbusiness.com" aria-label="Your website address"
          style={{ background: "transparent", color: "#0a0a0a", border: "none" }} className="h-11 min-w-0 flex-1 !bg-transparent !shadow-none text-[16px] outline-none placeholder:text-[#8d8d95] max-sm:w-full" />
        <button type="submit" className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-[#111114] px-5 text-[15px] font-semibold text-white hover:bg-[#2b2b33] max-sm:w-full max-sm:justify-center">
          {busy ? "Opening…" : "Start Your 7-Day Free Trial"}{!busy && <ArrowRight size={17} />}
        </button>
      </form>
      {problem && <p role="alert" className="mt-2 text-[13px] font-medium text-[#c81e1e]">{problem}</p>}
      <p className="mt-3 text-center text-[14px] text-[#4a5568]">Enter your website. The team starts by reading it.</p>
    </div>
  );
}

const CHIPS = [["lead-finding", "Find leads"], ["whatsapp", "WhatsApp replies"], ["email", "Email outreach"], ["articles", "SEO articles"], ["website-audit", "Website audit"], ["keyword-research", "Keyword research"]];
const TRUST = ["7-day free trial", "No credit card required", "Your schedule, your rules", "Human control when needed"];

export function Hero() {
  return (
    <section className="w-full px-6 pb-16 pt-12 text-center max-[601px]:px-4 max-md:pb-12 max-md:pt-9">
      <p className="text-[14px] font-semibold text-[#4a37c2]">Your AI marketing team, working 24/7</p>
      <h1 className="ls-serif mx-auto mt-4 max-w-[1000px] text-[58px] leading-[1.08] text-[#0f1b2d] max-lg:text-[50px] max-[480px]:text-[32px]">Your entire marketing team. <span className="block text-[#5b46d8]">Working every day. Automatically.</span></h1>
      <p className="mx-auto mt-6 max-w-[720px] text-[19px] leading-[1.6] text-[#4a5568] max-md:text-[16px]">MenCra finds new customers, starts WhatsApp and email conversations, handles replies, writes SEO articles and audits your website. Set your schedule and rules, and let your AI team handle the recurring marketing work.</p>

      <div className="mx-auto mt-10 max-w-[860px] rounded-[28px] bg-[#e9e5fb] p-8 max-md:mt-7 max-md:p-4">
        <div className="flex justify-center"><ConnectSiteForm /></div>
        <ul className="mt-5 flex flex-wrap justify-center gap-2.5">
          {CHIPS.map(([id, label]) => <li key={id}><a href={`/#${id}`} className="inline-flex min-h-11 items-center rounded-full bg-white px-4 text-[14.5px] font-medium text-[#0f1b2d] hover:bg-[#f7f5ff]">{label}</a></li>)}
        </ul>
      </div>

      <ul className="mx-auto mt-6 flex max-w-[860px] flex-wrap justify-center gap-x-7 gap-y-2 text-[14.5px] font-medium text-[#1f2937]">
        {TRUST.map((t) => <li key={t} className="flex items-center gap-2"><Check size={16} className="text-[#5b46d8]" aria-hidden />{t}</li>)}
      </ul>
      <a href="/#how" className="mt-5 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-[#4a37c2] hover:underline">See how MenCra works<ArrowDown size={16} aria-hidden /></a>
    </section>
  );
}
