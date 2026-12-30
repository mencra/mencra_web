"use client";
import FirstMessagesToday from "@/components/dashboard/whatsapp/FirstMessagesToday";
import { sharedGet } from "@/lib/shared-get";
import { useEffect, useState } from "react";
import { RefreshCw, ShieldCheck, XCircle, Check, CalendarClock } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { useStore } from "@/lib/store";
import { track } from "@/lib/analytics/track";
import { INCLUDED_IN_ALL, PLANS, planLines } from "@/lib/plans";
import { entitlement, TRIAL_DAYS, MONTHLY } from "@/lib/plan-limits";

/** /dashboard/account: the plan, what it allows, and how to change it.
 *
 *  Paying goes through Razorpay's own checkout window (we never see a card number). When payment is not switched on (no keys on the
 *  server) the buttons fall back to an email. Cancelling works here. */
declare global { interface Window { Razorpay?: any } }

const SYMBOL: Record<string, string> = { INR: "₹", USD: "$", AED: "AED " };

function loadCheckout(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.head.appendChild(s);
  });
}
export default function BillingSection() {
  const { toast, patch } = useStore();
  const [account, setAccount] = useState<{ plan: string | null; createdAt: string | null; planUntil?: string | null; renews?: boolean; pay?: { enabled: boolean; currency: string; prices: Record<string, number> } } | null>(null);
  const [paying, setPaying] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    sharedGet("/api/plan").then((d) => d?.ok && setAccount({ plan: d.plan, createdAt: d.createdAt ?? null, planUntil: d.planUntil ?? null, renews: !!d.renews, pay: d.pay })).catch(() => {});
  }, []);

  const now = account ? entitlement(account.plan, account.createdAt) : null;
  const paid = now?.tier === "starter" || now?.tier === "growth";
  const status = !now ? "Loading your plan…"
    : now.tier === "trial" ? `Free trial: ${now.trialDaysLeft} ${now.trialDaysLeft === 1 ? "day" : "days"} left, with up to ${MONTHLY.trial.leads} new leads in all.`
    : now.tier === "expired" ? "Your free trial has ended. Your work is still here; choose a plan to start new work."
    : `You are on the ${PLANS[now.tier].name} plan${account?.planUntil ? `, ${account.renews ? "renews" : "active until"} ${new Date(account.planUntil).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}` : ""}.`;
  const payOn = Boolean(account?.pay?.enabled);
  const sym = SYMBOL[account?.pay?.currency ?? "INR"] ?? "";

  const upgrade = (name: string) => `mailto:${BRAND.supportEmail}?subject=${encodeURIComponent(`Upgrade to ${name}`)}&body=${encodeURIComponent(`Please switch my account to the ${name} plan.\n\nMy account email: `)}`;

  const buy = async (id: "starter" | "growth") => {
    setPaying(id);
    track("upgrade_clicked", { plan: id === "growth" ? "max" : "pro" });
    try {
      const refresh = () => sharedGet("/api/plan", 0).then((d) => d?.ok && setAccount({ plan: d.plan, createdAt: d.createdAt ?? null, planUntil: d.planUntil ?? null, renews: !!d.renews, pay: d.pay })).catch(() => {});
      // First choice: a monthly plan that renews by itself. If Razorpay cannot set that up for this account or currency, pay for one month.
      const sub = await fetch("/api/billing/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan: id }) }).then((r) => r.json()).catch(() => null);
      if (sub?.ok) {
        if (!(await loadCheckout())) return toast("The payment window could not open. Check your connection and try again.", "error");
        const rzp = new window.Razorpay({
          key: sub.keyId, subscription_id: sub.subscriptionId, name: BRAND.name, image: `${window.location.origin}/brand/mencra-mark-512.png`,
          description: `${PLANS[id].name} plan, renews every month`,
          handler: async (resp: any) => {
            const v = await fetch("/api/billing/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(resp) }).then((r) => r.json()).catch(() => null);
            if (v?.ok) { track("payment_verified", { plan: id === "growth" ? "max" : "pro", mode: "subscription" }); toast(`Thank you. Your ${PLANS[id].name} plan is on and renews every month.`); patch({ plan: id }); refresh(); }
            else toast(v?.error || "We could not confirm the payment yet. If money was taken, your plan switches on within a few minutes.", "error");
          },
          modal: { ondismiss: () => { track("checkout_abandoned", { plan: id === "growth" ? "max" : "pro", mode: "subscription" }); toast("Payment cancelled. Nothing was charged."); } },
          theme: { color: "#5242d8" },
        });
        rzp.on?.("payment.failed", () => { track("payment_failed", { plan: id === "growth" ? "max" : "pro", mode: "subscription" }); toast("The payment did not go through. Please try another card or method.", "error"); });
        track("checkout_opened", { plan: id === "growth" ? "max" : "pro", mode: "subscription" });
        rzp.open();
        return;
      }
      if (sub && sub.ok === false && !sub.fallback) return toast(sub.error || "We could not start the payment. Please try again.", "error");
      const o = await fetch("/api/billing/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ plan: id }) }).then((r) => r.json()).catch(() => null);
      if (!o?.ok) return toast(o?.error || "We could not start the payment. Please try again.", "error");
      if (!(await loadCheckout())) return toast("The payment window could not open. Check your connection and try again.", "error");
      const rzp = new window.Razorpay({
        key: o.keyId, order_id: o.orderId, amount: o.amount, currency: o.currency, name: BRAND.name, image: `${window.location.origin}/brand/mencra-mark-512.png`,
        description: `${PLANS[id].name} plan, 30 days`,
        handler: async (resp: any) => {
          const v = await fetch("/api/billing/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(resp) }).then((r) => r.json()).catch(() => null);
          if (v?.ok) {
            track("payment_verified", { plan: id === "growth" ? "max" : "pro", mode: "one_month" });
            toast(`Thank you. Your ${PLANS[id].name} plan is on.`);
            patch({ plan: id });
            sharedGet("/api/plan", 0).then((d) => d?.ok && setAccount({ plan: d.plan, createdAt: d.createdAt ?? null, planUntil: d.planUntil ?? null, renews: !!d.renews, pay: d.pay })).catch(() => {});
          } else toast(v?.error || "We could not confirm the payment yet. If money was taken, your plan switches on within a few minutes.", "error");
        },
        modal: { ondismiss: () => track("checkout_abandoned", { plan: id === "growth" ? "max" : "pro", mode: "one_month" }) },
        theme: { color: "#5242d8" },
      });
      track("checkout_opened", { plan: id === "growth" ? "max" : "pro", mode: "one_month" });
      rzp.open();
    } finally {
      setPaying(null);
    }
  };

  const cancel = async () => {
    setBusy(true);
    if (account?.renews) {
      const r = await fetch("/api/billing/cancel", { method: "POST" }).then((x) => x.json()).catch(() => null);
      setBusy(false); setConfirming(false);
      if (!r?.ok) return toast(r?.error || "Could not stop it. Please email us.", "error");
      setAccount((a) => a && { ...a, renews: false });
      return toast("Renewal stopped. Your plan stays on until the month you paid for ends.");
    }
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
      <div className="lx-card2 p-5" style={paid ? { borderColor: "var(--lx-cyan)" } : undefined}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[12px] font-semibold uppercase tracking-wide lx-mut">Your plan now</div>
            <div className="mt-0.5 text-[22px] font-extrabold leading-tight">{now ? (now.tier === "expired" ? "No active plan" : PLANS[now.tier === "trial" ? "free" : now.tier].name) : "Loading…"}</div>
            <p className="mt-1 text-[13.5px]" style={{ color: "var(--lx-text)" }}>{status}</p>
            <FirstMessagesToday className="mt-1 text-[13px] lx-mut" />
          </div>
          {paid && account?.planUntil && (
            <div className="flex items-center gap-2 rounded-lg px-3 py-2 text-[12.5px]" style={{ background: "rgba(124,58,237,.12)" }}>
              <CalendarClock size={15} aria-hidden />
              <span>{account.renews ? "Renews" : "Ends"} <b>{new Date(account.planUntil).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</b></span>
            </div>
          )}
        </div>
        {now && now.tier !== "expired" && (
          <ul className="mt-4 grid gap-x-6 gap-y-1.5 border-t pt-4 text-[13px] sm:grid-cols-2" style={{ borderColor: "var(--lx-border)" }}>
            {planLines(now.tier === "trial" ? "free" : now.tier).map((l) => <li key={l} className="flex items-start gap-2"><Check size={14} className="mt-0.5 shrink-0" aria-hidden style={{ color: "var(--lx-cyan)" }} /><span>{l}</span></li>)}
          </ul>
        )}
      </div>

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
                : payOn
                  ? <button className="lx-grad w-full rounded-lg px-4 py-2.5 text-center text-[13.5px] font-semibold text-white" disabled={paying !== null} onClick={() => buy(id)}>
                      {paying === id ? "Opening payment…" : `Get ${p.name}: ${sym}${account?.pay?.prices[id]} a month`}
                    </button>
                  : <a className="lx-grad w-full rounded-lg px-4 py-2.5 text-center text-[13.5px] font-semibold text-white" href={upgrade(p.name)}>Email us to get {p.name}</a>}
            </div>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { Icon: RefreshCw, t: payOn ? "Renews every month" : "Monthly plans", d: payOn ? "Paid automatically until you stop it." : "Write to us to change your plan." },
          { Icon: XCircle, t: "Stop any time", d: "Your plan stays on until the month you paid for ends." },
          { Icon: ShieldCheck, t: "Secure payment", d: `Paid in ${account?.pay?.currency ?? "INR"} through Razorpay. We never see your card.` },
        ].map(({ Icon, t, d }) => (
          <div key={t} className="lx-card2 flex items-start gap-3 p-4">
            <Icon size={18} className="mt-0.5 shrink-0" aria-hidden style={{ color: "var(--lx-cyan)" }} />
            <div><div className="text-[13.5px] font-semibold">{t}</div><div className="mt-0.5 text-[12.5px] lx-mut">{d}</div></div>
          </div>
        ))}
      </div>

      <div>
        <div className="mb-2 text-[12px] font-semibold uppercase tracking-wide lx-mut">In every plan</div>
        <div className="flex flex-wrap gap-2">
          {INCLUDED_IN_ALL.map((x) => <span key={x} className="rounded-full border px-3 py-1 text-[12.5px]" style={{ borderColor: "var(--lx-border)" }}>{x}</span>)}
        </div>
      </div>
      <p className="text-[12px] lx-mut">New accounts get {TRIAL_DAYS} days free, once for each website: connecting the same website from another account does not start a new trial.</p>

      {paid && (account?.renews || !account?.planUntil) && (confirming ? (
        <div className="lx-card2 flex flex-wrap items-center gap-3 p-4 text-[13.5px]">
          <span className="min-w-0 flex-1 basis-60">{account?.renews ? "Stop renewing? Your plan stays on until the month you paid for ends; everything already made stays." : "Cancel your plan? New work stops; everything already made stays."}</span>
          <button className="lx-ghost" disabled={busy} onClick={() => setConfirming(false)}>Keep my plan</button>
          <button className="lx-ghost" disabled={busy} style={{ color: "#f87171" }} onClick={cancel}>{busy ? "Working…" : account?.renews ? "Yes, stop renewing" : "Yes, cancel"}</button>
        </div>
      ) : (
        <button className="lx-ghost" onClick={() => setConfirming(true)}>{account?.renews ? "Stop renewing" : "Cancel plan"}</button>
      ))}
    </div>
  );
}
