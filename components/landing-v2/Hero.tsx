"use client";
import { AuthLink, useSignedIn } from "./AuthLink";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Screenshot } from "./Screenshot";
import { SCREENS } from "@/lib/screens";
import { TRIAL_DAYS } from "@/lib/plan-limits";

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
          {busy ? "Opening…" : "Start free trial"}{!busy && <ArrowRight size={17} />}
        </button>
      </form>
      {problem && <p role="alert" className="mt-2 text-[13px] font-medium text-[#c81e1e]">{problem}</p>}
      <p className="mt-3 text-center text-[14px] text-[#5d646d]">{TRIAL_DAYS} days free. No card needed. Enter your website and we start by reading it.</p>
    </div>
  );
}

const PATHS = [["lead-finding", "Find leads"], ["whatsapp", "Message them"], ["articles", "Get found on Google"]];

export function Hero() {
  return (
    <section className="w-full bg-white px-6 pb-16 pt-14 max-[601px]:px-4 max-md:pb-10 max-md:pt-8">
      <div className={`mx-auto grid max-w-[1200px] items-center gap-12 ${SCREENS.dashboard ? "lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]" : ""}`}>
        <div className={`flex flex-col gap-6 ${SCREENS.dashboard ? "items-start" : "items-center text-center"}`}>
          <h1 className="max-w-[820px] text-[52px] font-semibold leading-[1.1] tracking-[-0.025em] text-[#0b0b10] max-lg:text-[40px] max-[480px]:text-[32px]">Your AI marketing team that keeps working, day and night</h1>
          <p className="max-w-[640px] text-[18px] leading-[1.6] text-[#3f3f47] max-md:text-[16px]">MenCra is an AI marketing team for small businesses. It finds businesses that could become customers, messages them on WhatsApp and email, answers their replies, books meetings, writes articles for your website and audits it.</p>
          <ConnectSiteForm />
          <ol className="flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-semibold text-[#111114]">
            {PATHS.map(([id, label], i) => <li key={id}><a href={`/#${id}`} className="inline-flex min-h-11 items-center gap-2 hover:text-[#4a3ac4]"><span className="grid h-7 w-7 place-items-center rounded-full bg-[#111114] text-[13px] text-white">{i + 1}</span>{label}</a></li>)}
          </ol>
        </div>
        <Screenshot id="dashboard" eager />
      </div>
    </section>
  );
}
