"use client";
import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { INCLUDED_IN_ALL, PLANS, planLines } from "@/lib/plans";
import { TRIAL_DAYS, type PlanId } from "@/lib/plan-limits";
import { usePlan } from "./AuthLink";

/** Free trial, Pro and Max. Every number comes from lib/plan-limits.ts, the file the server enforces. */
const ORDER: PlanId[] = ["free", "starter", "growth"];

/** `heading={false}` on the pricing page, which has its own page heading. */
export function Plans({ heading = true }: { heading?: boolean }) {
  const { signedIn, plan } = usePlan();
  const current = signedIn && plan ? plan : undefined;

  return (
    <section id="pricing" aria-labelledby={heading ? "plans-h" : undefined} aria-label={heading ? undefined : "Plans"} className="sec-plans mx-auto w-full max-w-[1200px] scroll-mt-[76px] px-6 max-[601px]:px-4">
      {heading && (
      <div className="mx-auto flex max-w-[760px] flex-col items-center gap-4 text-center">
        <h2 id="plans-h" className="mk-h2">One AI marketing team. Simple monthly pricing.</h2>
        <p className="text-[18px] leading-[1.55] text-[var(--mk-muted)]">Start with a {TRIAL_DAYS}-day free trial and choose the daily capacity that fits your business. The numbers below are per day.</p>
      </div>
      )}

      <div className="mt-12 grid gap-5 max-lg:mx-auto max-lg:max-w-[460px] lg:grid-cols-3 max-md:mt-8">
        {ORDER.map((id) => {
          const p = PLANS[id];
          const hot = id === "growth";
          const isCurrent = current === id;
          const href = id === "free" || !signedIn ? "/signup" : "/dashboard/account#plans";
          const label = id !== "free" && signedIn ? `Upgrade to ${p.name}` : `Start Your ${TRIAL_DAYS}-Day Free Trial`;
          return (
            <div key={id} className={`relative flex flex-col rounded-[20px] border bg-[var(--mk-card)] p-7 max-md:p-5 ${hot ? "border-[#8b6cff] shadow-[0_18px_44px_-12px_rgba(139,108,255,0.35)]" : "border-[var(--mk-line)]"}`}>
              {(isCurrent || (!current && hot)) && (
                <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-[#8b6cff] px-3 py-1 text-[12px] font-medium text-white">{isCurrent ? "Your plan" : "Most leads"}</span>
              )}
              <h3 className="text-[20px] font-semibold text-[var(--mk-ink)]">{p.name}</h3>
              <p className="mt-1 text-[14px] text-[var(--mk-muted)]">{p.tagline}</p>
              <div className="mt-4 flex items-baseline gap-1.5 text-[var(--mk-ink)]">
                <strong className="text-[46px] font-semibold leading-none tracking-[-1.5px]">${p.price}</strong>
                <span className="text-[15px] text-[var(--mk-muted)]">{id === "free" ? `for ${TRIAL_DAYS} days` : "/month"}</span>
              </div>
              <ul className="mt-6 grid flex-1 content-start gap-3 text-[15px] leading-[1.45] text-[var(--mk-ink)]">
                {planLines(id).map((l) => (
                  <li key={l} className="flex items-start gap-2.5"><CircleCheck size={18} strokeWidth={1.8} aria-hidden className="mt-[1px] shrink-0 text-[#8b6cff]" /><span>{l}</span></li>
                ))}
              </ul>
              {isCurrent && id !== "free" ? (
                <span className="mt-7 flex h-12 w-full items-center justify-center rounded-full border border-[#8b6cff] text-[15px] font-medium text-[#cbbdff]">Current plan</span>
              ) : (
                <Link href={href} className={`mt-7 flex h-12 w-full items-center justify-center rounded-full text-[15px] font-semibold transition-colors ${hot ? "bg-[#8b6cff] text-white hover:bg-[#7a59f5]" : "bg-[var(--mk-soft)] text-[var(--mk-ink)] hover:brightness-95"}`}>{label}</Link>
              )}
            </div>
          );
        })}
      </div>

      <div className="mx-auto mt-8 max-w-[900px] rounded-[20px] border border-[var(--mk-line)] bg-[var(--mk-card)] p-6 max-md:p-5">
        <p className="text-[15px] font-semibold text-[var(--mk-ink)]">Also in every plan</p>
        <ul className="mt-3 grid gap-2 text-[15px] text-[var(--mk-muted)] sm:grid-cols-2">
          {INCLUDED_IN_ALL.map((x) => <li key={x} className="flex gap-2"><CircleCheck size={17} strokeWidth={1.8} aria-hidden className="mt-[2px] shrink-0 text-[#8b6cff]" />{x}</li>)}
        </ul>
      </div>
    </section>
  );
}
