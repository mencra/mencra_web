"use client";
import { useEffect, useState } from "react";
import { BRAND } from "@/lib/brand";
import { useStore } from "@/lib/store";
import { INCLUDED_IN_ALL, PLANS, planLines } from "@/lib/plans";
import { entitlement, TRIAL_DAYS } from "@/lib/plan-limits";

/** /dashboard/account: the plan, what it allows, and how to change it.
 *
 *  There is no payment provider yet, so there is no card form: a form that takes a card number and charges nothing would be a
 *  lie. Upgrading is an email, and the owner switches the plan on. Cancelling works here. */
export default function BillingSection() {
  const { toast, patch } = useStore();
  const [account, setAccount] = useState<{ plan: string | null; createdAt: string | null } | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/plan", { cache: "no-store" }).then((r) => r.json()).then((d) => d?.ok && setAccount({ plan: d.plan, createdAt: d.createdAt ?? null })).catch(() => {});
  }, []);

  const now = account ? entitlement(account.plan, account.createdAt) : null;
  const paid = now?.tier === "starter" || now?.tier === "growth";
  const status = !now ? "Loading your plan…"
    : now.tier === "trial" ? `Free trial: ${now.trialDaysLeft} ${now.trialDaysLeft === 1 ? "day" : "days"} left, with everything in ${PLANS.starter.name}.`
    : now.tier === "expired" ? "Your free trial has ended. Your work is still here; choose a plan to start new work."
    : `You are on the ${PLANS[now.tier].name} plan, $${PLANS[now.tier].price} a month.`;

  const upgrade = (name: string) => `mailto:${BRAND.supportEmail}?subject=${encodeURIComponent(`Upgrade to ${name}`)}&body=${encodeURIComponent(`Please switch my account to the ${name} plan.\n\nMy account email: `)}`;

  const cancel = async () => {
    setBusy(true);
    const res = await fetch("/api/plan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan: "free" }) }).then((r) => r.json()).catch(() => null);
    setBusy(false);
    setConfirming(false);
    if (!res?.ok) return toast(res?.error || "Could not cancel. Please email us.", "error");
    setAccount((a) => a && { ...a, plan: "free" });
    patch({ plan: "free" });
    toast("Your plan is cancelled.");
  };

  return (
    <div id="plans" className="space-y-4" style={{ maxWidth: 820 }}>
      <h2 className="text-lg font-bold">Plans</h2>
      <p className="text-[14px]" style={{ color: "var(--lx-text)" }}>{status}</p>

      <div className="grid gap-4 sm:grid-cols-2">
        {(["starter", "growth"] as const).map((id) => {
          const p = PLANS[id];
          const current = now?.tier === id;
          return (
            <div key={id} className="lx-card2 flex flex-col p-5" style={current ? { borderColor: "var(--lx-cyan)" } : undefined}>
              <h3 className="text-[17px] font-bold">{p.name}</h3>
              <div className="mt-1 text-[30px] font-extrabold leading-tight">${p.price}<span className="text-[13px] font-medium lx-mut"> /month</span></div>
              <ul className="my-4 flex-1 space-y-2 text-[13.5px]">
                {planLines(id).map((l) => <li key={l} className="flex items-start gap-2"><span aria-hidden style={{ color: "var(--lx-cyan)" }}>✓</span><span>{l}</span></li>)}
              </ul>
              {current
                ? <button className="lx-ghost w-full justify-center" disabled>Current plan</button>
                : <a className="lx-grad w-full rounded-lg px-4 py-2.5 text-center text-[13.5px] font-semibold text-white" href={upgrade(p.name)}>Email us to get {p.name}</a>}
            </div>
          );
        })}
      </div>

      <p className="text-[13px] lx-mut">
        New accounts get {TRIAL_DAYS} days free. Card payment on the website is not available yet: write to {BRAND.supportEmail} and we send the payment details. Also in every plan: {INCLUDED_IN_ALL.join(", ").toLowerCase()}.
      </p>

      {paid && (confirming ? (
        <div className="lx-card2 flex flex-wrap items-center gap-3 p-4 text-[13.5px]">
          <span className="min-w-0 flex-1 basis-60">Cancel your plan? New work stops; everything already made stays.</span>
          <button className="lx-ghost" disabled={busy} onClick={() => setConfirming(false)}>Keep my plan</button>
          <button className="lx-ghost" disabled={busy} style={{ color: "#f87171" }} onClick={cancel}>{busy ? "Cancelling…" : "Yes, cancel"}</button>
        </div>
      ) : (
        <button className="lx-ghost" onClick={() => setConfirming(true)}>Cancel plan</button>
      ))}
    </div>
  );
}
