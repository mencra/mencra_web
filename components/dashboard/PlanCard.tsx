"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { track } from "@/lib/analytics/track";
import { entitlement, MONTHLY } from "@/lib/plan-limits";
import { PLANS } from "@/lib/plans";

/** Dashboard home: which plan this is, how much of it is used, and, when it matters, the way to buy more.
 *
 *  - Free trial: the days left and what the team has already done for them (real counts), with the Pro button.
 *  - Trial ended: the same results and the Pro button.
 *  - Pro: meters; at 80% a gentle note, at 100% a clear stop, both with the Max button.
 *  - Max: meters; at 80% / 100% a note, and an email address for more (there is nothing bigger to sell).
 *  - A paid plan that will not renew and ends within 5 days: the date, and the renew button.
 *  Every number comes from the same files the server enforces (lib/plan-limits.ts). Fetched once and again when the tab is opened
 *  again: it never polls. */

type Row = { agent: string; label: string; used: number; cap: number };
type Acct = { plan: string | null; createdAt: string | null; planUntil: string | null; renews: boolean; pay?: { enabled: boolean; currency: string; prices: Record<string, number> } };

const KEY: Record<string, keyof typeof MONTHLY.starter> = { leads: "leads", whatsapp: "whatsappNew", email: "emailNew", writer: "articles", keyword: "keywords", audit: "audits" };
const SYMBOL: Record<string, string> = { INR: "₹", USD: "$", AED: "AED " };
const fmt = (n: number) => n.toLocaleString("en-US");
const dateOf = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long" });

export default function PlanCard() {
  const [acct, setAcct] = useState<Acct | null>(null);
  const [rows, setRows] = useState<Row[] | null>(null);

  const load = useCallback(() => {
    fetch("/api/plan", { cache: "no-store" }).then((r) => r.json()).then((d) => d?.ok && setAcct({ plan: d.plan, createdAt: d.createdAt ?? null, planUntil: d.planUntil ?? null, renews: !!d.renews, pay: d.pay })).catch(() => {});
    fetch("/api/account/usage", { cache: "no-store" }).then((r) => r.json()).then((d) => { if (d?.ok) { setRows(d.usage); } }).catch(() => {});
  }, []);

  useEffect(() => {
    load();
    const again = () => { if (document.visibilityState === "visible") load(); };
    document.addEventListener("visibilitychange", again);
    return () => document.removeEventListener("visibilitychange", again);
  }, [load]);

  if (!acct || !rows || !acct.plan) return null;
  const now = entitlement(acct.plan, acct.createdAt);
  const paid = now.tier === "starter" || now.tier === "growth";
  const price = (id: "starter" | "growth") => (acct.pay?.enabled ? `${SYMBOL[acct.pay.currency] ?? ""}${fmt(acct.pay.prices[id])} a month` : `$${PLANS[id].price} a month`);

  const meters = rows.filter((r) => r.cap > 0);
  const worst = meters.reduce<Row | null>((w, r) => (!w || r.used / r.cap > w.used / w.cap ? r : w), null);
  const pct = worst ? worst.used / worst.cap : 0;
  const used = (agent: string) => rows.find((r) => r.agent === agent)?.used ?? 0;
  const messaged = used("whatsapp") + used("email");
  const shown = [...meters].sort((a, b) => (b.used / b.cap) - (a.used / a.cap)).slice(0, 3);

  const endsSoon = paid && !acct.renews && acct.planUntil && Date.parse(acct.planUntil) - Date.now() < 5 * 86_400_000;
  // A paid month starts again when the one that was paid for ends (a renewal then begins the next).
  const nextStart = paid && acct.planUntil ? dateOf(acct.planUntil) : null;

  let tone: "plain" | "warn" | "stop" = "plain";
  let headline = "";
  let note = "";
  let cta: { label: string; href: string; to: string } | null = null;

  if (now.tier === "trial" || now.tier === "expired") {
    const ended = now.tier === "expired";
    headline = ended ? "Your free trial has ended" : `Free trial: ${now.trialDaysLeft} ${now.trialDaysLeft === 1 ? "day" : "days"} left`;
    const bits = [used("leads") > 0 && `found ${fmt(used("leads"))} leads`, messaged > 0 && `messaged ${fmt(messaged)}`, used("writer") > 0 && `written ${fmt(used("writer"))} ${used("writer") === 1 ? "article" : "articles"}`].filter(Boolean) as string[];
    note = bits.length
      ? `So far your team has ${bits.join(", ")}. ${ended ? "Choose a plan to keep it going." : `Pro keeps it going with ${fmt(MONTHLY.starter.leads)} new leads every month.`}`
      : ended ? "Your work is still here. Choose a plan to start new work." : "Your team is getting started. Everything it does shows up here.";
    tone = ended || now.trialDaysLeft <= 2 || pct >= 0.8 ? "warn" : "plain";
    cta = { label: `Get Pro: ${price("starter")}`, href: "/dashboard/account#plans", to: "pro" };
  } else if (now.tier === "starter" && worst && pct >= 1) {
    tone = "stop"; headline = "Pro limit reached";
    note = `You have used all ${fmt(worst.cap)} of this month's ${worst.label.toLowerCase()}, so that work is paused${nextStart ? ` until ${nextStart}` : ""}. Max gives ${fmt(MONTHLY.growth[KEY[worst.agent]])}.`;
    cta = { label: `Get Max: ${price("growth")}`, href: "/dashboard/account#plans", to: "max" };
  } else if (now.tier === "starter" && worst && pct >= 0.8) {
    tone = "warn"; headline = "Pro: almost at your limit";
    note = `${Math.round(pct * 100)}% of this month's ${worst.label.toLowerCase()} used. Max gives ${fmt(MONTHLY.growth[KEY[worst.agent]])}, so nothing waits.`;
    cta = { label: `Get Max: ${price("growth")}`, href: "/dashboard/account#plans", to: "max" };
  } else if (now.tier === "growth" && worst && pct >= 1) {
    tone = "stop"; headline = "Max limit reached";
    note = `You have used all ${fmt(worst.cap)} of this month's ${worst.label.toLowerCase()}${nextStart ? `; it starts again on ${nextStart}` : ""}. Need more? Write to us and we will help.`;
  } else if (now.tier === "growth" && worst && pct >= 0.8) {
    tone = "warn"; headline = "Max: almost at your limit";
    note = `${Math.round(pct * 100)}% of this month's ${worst.label.toLowerCase()} used.`;
  } else {
    headline = `${PLANS[now.tier as "starter" | "growth"].name} plan`;
    note = acct.planUntil ? `${acct.renews ? "Renews" : "Ends"} on ${dateOf(acct.planUntil)}.` : "";
  }

  if (endsSoon && tone === "plain") {
    tone = "warn"; headline = `${PLANS[now.tier as "starter" | "growth"].name} plan ends soon`;
    note = `It ends on ${dateOf(acct.planUntil!)} and will not renew. Renew now to keep your team working.`;
    cta = { label: "Renew my plan", href: "/dashboard/account#plans", to: now.tier === "growth" ? "max" : "pro" };
  }

  const border = tone === "stop" ? "#f87171" : tone === "warn" ? "#fbbf24" : "var(--lx-border)";
  return (
    <section className="lx-card2 mt-3 p-4" style={{ borderColor: border }} aria-label="Your plan">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-64">
          <div className="text-[14px] font-bold">{headline}</div>
          {note && <p className="mt-1 text-[12.5px]" style={{ color: "var(--lx-text)" }}>{note}</p>}
        </div>
        {cta ? (
          <Link href={cta.href} className="lx-grad shrink-0 rounded-lg px-4 py-2 text-[13px] font-semibold text-white" onClick={() => track("upgrade_prompt_clicked", { from: now.tier, to: cta!.to, usage: Math.round(pct * 100) })}>{cta.label}</Link>
        ) : now.tier === "growth" && tone === "stop" ? (
          <a href={`mailto:support@mencra.com?subject=${encodeURIComponent("More limits on Max")}`} className="lx-ghost shrink-0 text-[13px]">Write to us</a>
        ) : (
          <Link href="/dashboard/account" className="lx-ghost shrink-0 text-[12.5px]">Plan details</Link>
        )}
      </div>
      {shown.length > 0 && (
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {shown.map((r) => {
            const p = Math.min(1, r.used / r.cap);
            const hot = p >= 1 ? "#f87171" : p >= 0.8 ? "#fbbf24" : null;
            return (
              <div key={r.agent}>
                <div className="flex items-center justify-between text-[11.5px]"><span>{r.label}</span><span className="font-semibold" style={{ color: hot ?? undefined }}>{fmt(r.used)} / {fmt(r.cap)}</span></div>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full" style={{ background: "var(--lx-border)" }}>
                  <i className="block h-full rounded-full" style={{ width: `${Math.round(p * 100)}%`, background: hot ?? "linear-gradient(90deg,#2563eb,#22d3ee)" }} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
