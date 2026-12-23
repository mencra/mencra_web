"use client";
import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { PLANS } from "@/lib/store";
import { entitlement } from "@/lib/plan-limits";

/** /dashboard/account, top half: who you are, which plan you are on and how much of it you have used, then the
 *  business and account details. Every value is fetched fresh from the server on open (never a cached copy).
 *  BillingSection, rendered below by app/dashboard/account/page.tsx, owns choosing or changing the plan.
 *  Rebuilt 2026-12-24 (owner: the old page looked messy and unprofessional): one quiet header, one plan card with a
 *  two-column usage grid, and plain label/value lists separated by hairlines instead of icon rows. */

type AccountData = {
  ok: boolean; email: string | null; memberSince: string | null; role: string | null; workspace: string | null;
  website: string | null; businessType: string | null; tenantCreatedAt: string | null; onboarded: boolean;
  plan: string | null; connected: number; awaiting: number;
};
type UsageItem = { agent: string; label: string; used: number; cap: number | null };
type PlanInfo = { plan: string | null; createdAt: string | null; planUntil: string | null; renews: boolean };

const dateFmt = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : null);
const num = (n: number) => n.toLocaleString("en-US");
const MUTED = "var(--lx-mut2, #9a9ab2)";

export default function AccountSection() {
  const [data, setData] = useState<AccountData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [usage, setUsage] = useState<UsageItem[] | null>(null);
  const [period, setPeriod] = useState<"month" | "trial">("month");
  const [info, setInfo] = useState<PlanInfo | null>(null);
  const [spin, setSpin] = useState(false);

  const load = () => {
    setSpin(true);
    fetch("/api/account", { cache: "no-store" }).then((r) => r.json())
      .then((d) => { if (d?.ok) { setData(d); setError(null); } else setError(d?.error ?? "Could not load your account."); })
      .catch((e) => setError(e?.message ?? "Could not load your account."));
    fetch("/api/plan", { cache: "no-store" }).then((r) => r.json())
      .then((d) => d?.ok && setInfo({ plan: d.plan, createdAt: d.createdAt ?? null, planUntil: d.planUntil ?? null, renews: !!d.renews })).catch(() => {});
    setUsage(null);
    fetch("/api/account/usage", { cache: "no-store" }).then((r) => r.json())
      .then((d) => { setUsage(d?.ok ? d.usage : []); setPeriod(d?.period === "trial" ? "trial" : "month"); })
      .catch(() => setUsage([]))
      .finally(() => setSpin(false));
  };
  useEffect(load, []);

  const plan = data?.plan ? PLANS[data.plan] : null;
  const initial = (data?.workspace || data?.email || "?").trim().charAt(0).toUpperCase();
  const ent = info ? entitlement(info.plan, info.createdAt) : null;
  const paid = ent?.tier === "starter" || ent?.tier === "growth";
  const status = !ent ? "" :
    ent.tier === "trial" ? `Free trial · ${ent.trialDaysLeft} ${ent.trialDaysLeft === 1 ? "day" : "days"} left` :
    ent.tier === "expired" ? "Free trial ended" :
    info?.planUntil ? `${info.renews ? "Renews" : "Active until"} ${dateFmt(info.planUntil)}` : "Active";

  return (
    <div className="space-y-5" style={{ maxWidth: 880 }}>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold leading-tight">Account</h1>
          <p className="mt-1 text-[13px]" style={{ color: MUTED }}>Your profile, plan and usage</p>
        </div>
        <button className="lx-ghost inline-flex items-center gap-1.5 text-[12.5px]" onClick={load} aria-label="Refresh">
          <RefreshCw size={13} className={spin ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      {error && <div className="lx-card2 p-4 text-[13px]" style={{ color: "#f87171" }}>{error}</div>}
      {!data && !error && <div className="lx-card2 p-5 text-[13px]" style={{ color: MUTED }}>Loading your account…</div>}

      {data && (
        <>
          <section className="lx-card2 flex flex-wrap items-center gap-4 p-5" aria-label="Profile">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-[18px] font-bold" style={{ background: "var(--lx-border)" }}>{initial}</span>
            <div className="min-w-0 flex-1 basis-52">
              <div className="truncate text-[15px] font-semibold">{data.workspace || data.email}</div>
              <div className="truncate text-[13px]" style={{ color: MUTED }}>{data.email}</div>
            </div>
            <span className="rounded-md border px-2.5 py-1 text-[12px] font-semibold" style={{ borderColor: "var(--lx-border)" }}>{plan?.name ?? data.plan ?? "Unknown"} plan</span>
          </section>

          <section className="lx-card2 p-5" aria-label="Plan and usage">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-[15px] font-semibold">{plan?.name ?? "Plan"}{paid ? "" : ""}</div>
                <div className="mt-0.5 text-[13px]" style={{ color: MUTED }}>{status}{plan?.tagline ? ` · ${plan.tagline}` : ""}</div>
              </div>
              <a href="#plans" className="lx-ghost text-[12.5px]">{paid ? "Change plan" : "Choose a plan"}</a>
            </div>
            {data.plan === null && <div className="mt-2 text-[12.5px]" style={{ color: MUTED }}>Not stored yet. An admin needs to run migration 009.</div>}

            {(usage === null || usage.length > 0) && (
              <div className="mt-5 border-t pt-4" style={{ borderColor: "var(--lx-border)" }}>
                <div className="mb-3 text-[12px] font-medium uppercase tracking-wide" style={{ color: MUTED }}>{period === "trial" ? "Used in your free trial" : "Used this month"}</div>
                {usage === null ? <div className="text-[13px]" style={{ color: MUTED }}>Loading…</div> : (
                  <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                    {usage.map((u) => <Meter key={u.agent} label={u.label} used={u.used} cap={u.cap} />)}
                  </div>
                )}
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <Card title="Your business">
              <Row label="Website" value={data.website ?? "Not connected"} />
              <Row label="Business type" value={data.businessType ?? "Not identified yet"} />
              <Row label="Onboarding" value={data.onboarded ? "Complete" : "Not finished"} tone={data.onboarded ? "good" : undefined} />
              <Row label="Workspace created" value={dateFmt(data.tenantCreatedAt) ?? "—"} />
            </Card>
            <Card title="Account">
              <Row label="Signed in as" value={data.email ?? "—"} />
              <Row label="Member since" value={dateFmt(data.memberSince) ?? "—"} />
              <Row label="Connected apps" value={String(data.connected)} />
              <Row label="Waiting for your approval" value={String(data.awaiting)} tone={data.awaiting > 0 ? "warn" : undefined} />
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="lx-card2 p-5" aria-label={title}>
      <div className="mb-1 text-[14px] font-semibold">{title}</div>
      <div className="divide-y" style={{ borderColor: "var(--lx-border)" }}>{children}</div>
    </section>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone?: "good" | "warn" }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5" style={{ borderColor: "var(--lx-border)" }}>
      <span className="text-[13px]" style={{ color: MUTED }}>{label}</span>
      <span className="min-w-0 truncate text-right text-[13px] font-medium" style={{ color: tone === "good" ? "#4ade80" : tone === "warn" ? "#f59e0b" : undefined }}>{value}</span>
    </div>
  );
}

function Meter({ label, used, cap }: { label: string; used: number; cap: number | null }) {
  const p = cap ? Math.min(1, used / cap) : 0;
  const color = p >= 1 ? "#f87171" : p >= 0.8 ? "#fbbf24" : "#6366f1";
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-[13px]">
        <span>{label}</span>
        <span className="tabular-nums" style={{ color: p >= 1 ? "#f87171" : MUTED }}><b style={{ color: "inherit", fontWeight: 600 }}>{num(used)}</b>{cap != null ? ` / ${num(cap)}` : ""}</span>
      </div>
      {cap != null && (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full" style={{ background: "var(--lx-border)" }} role="progressbar" aria-valuenow={used} aria-valuemax={cap} aria-label={label}>
          <i className="block h-full rounded-full" style={{ width: `${Math.round(p * 100)}%`, background: color }} />
        </div>
      )}
    </div>
  );
}
