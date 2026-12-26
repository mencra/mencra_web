"use client";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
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
    <div className="space-y-5">
      <Appearance />
      <div data-tag="Your plan, usage and profile in one place" className="mc-banner mc-peach mc-art-talk flex items-end justify-between gap-3">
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
          <section className="acc-card flex flex-wrap items-center gap-4" aria-label="Profile">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-[20px] font-bold" style={{ background: "#e4dcff" }}>{initial}</span>
            <div className="min-w-0 flex-1 basis-52">
              <div className="truncate text-[18px] font-semibold">{data.workspace || data.email}</div>
              <div className="truncate text-[14px]" style={{ color: MUTED }}>{data.email}</div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full px-3 py-1.5 text-[12px] font-bold" style={{ background: "#eef773" }}>{plan?.name ?? data.plan ?? "Unknown"} plan</span>
              <a href="#plans" className="rounded-xl px-4 py-2.5 text-[13px] font-semibold" style={{ background: "#1b1a18", color: "#fff" }}>{paid ? "Change plan" : "Choose a plan"}</a>
            </div>
          </section>

          <section aria-label="Plan and usage">
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-[18px] font-semibold">{period === "trial" ? "Used in your free trial" : "Used this month"}</h2>
              <span className="text-[13px]" style={{ color: MUTED }}>{status}{plan?.tagline ? ` · ${plan.tagline}` : ""}</span>
            </div>
            {data.plan === null && <div className="mb-3 text-[13px]" style={{ color: MUTED }}>Not stored yet. An admin needs to run migration 009.</div>}
            {usage === null ? <div className="acc-card text-[13px]" style={{ color: MUTED }}>Loading…</div> : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {usage.map((u, i) => <Meter key={u.agent} label={u.label} used={u.used} cap={u.cap} tint={TINTS[i % TINTS.length]} />)}
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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

const TINTS = ["#eef773", "#e4dcff", "#c9efd6", "#ffe2cf", "#d6e9ff"];

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="acc-card" aria-label={title}>
      <h2 className="mb-2 text-[16px] font-semibold">{title}</h2>
      <div>{children}</div>
    </section>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone?: "good" | "warn" }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3" style={{ borderTop: "1px solid #efede8" }}>
      <span className="shrink-0 text-[13px]" style={{ color: MUTED }}>{label}</span>
      <span className="min-w-0 truncate text-right text-[13px] font-semibold" title={value} style={{ color: tone === "good" ? "#17663a" : tone === "warn" ? "#b45309" : undefined }}>{value}</span>
    </div>
  );
}

function Meter({ label, used, cap, tint }: { label: string; used: number; cap: number | null; tint: string }) {
  const p = cap ? Math.min(1, used / cap) : 0;
  return (
    <div className="rounded-[20px] p-5" style={{ background: tint }}>
      <div className="text-[13px] font-semibold">{label}</div>
      <div className="mt-1 text-[26px] font-bold leading-tight tabular-nums" style={{ color: p >= 1 ? "#b91c1c" : "#1b1a18" }}>{num(used)}{cap != null && <span className="text-[14px] font-medium" style={{ color: "#57554f" }}> / {num(cap)}</span>}</div>
      {cap != null && (
        <div className="mt-3 h-2 overflow-hidden rounded-full" style={{ background: "rgba(27,26,24,.12)" }} role="progressbar" aria-valuenow={used} aria-valuemax={cap} aria-label={label}>
          <i className="block h-full rounded-full" style={{ width: `${used > 0 ? Math.max(2, Math.round(p * 100)) : 0}%`, background: p >= 1 ? "#b91c1c" : "#1b1a18" }} />
        </div>
      )}
    </div>
  );
}

/** White or Black for the whole dashboard, saved on this device. */
function Appearance() {
  const { setTheme } = useTheme();
  const [mode, setMode] = useState<"white" | "black">("white");
  useEffect(() => { try { if (localStorage.getItem("mc-mode") === "black") setMode("black"); } catch { /* storage blocked */ } }, []);
  const pick = (m: "white" | "black") => {
    setMode(m);
    try { localStorage.setItem("mc-mode", m); } catch { /* storage blocked */ }
    window.dispatchEvent(new Event("mc-mode"));
    setTheme(m === "black" ? "dark" : "light");
  };
  return (
    <section className="acc-card flex flex-wrap items-center justify-between gap-3" aria-label="Appearance">
      <div>
        <h2 className="text-[16px] font-bold">Colour</h2>
        <p className="text-[13px]" style={{ color: MUTED }}>Choose a white or black dashboard. Saved on this device.</p>
      </div>
      <div className="flex gap-1 rounded-2xl p-1" style={{ border: "1px solid #e9e7e1" }} role="group" aria-label="Colour">
        {(["white", "black"] as const).map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => pick(m)} className="h-10 rounded-xl px-5 text-[13.5px] font-semibold"
            style={mode === m ? { background: "#1b1a18", color: "#fff" } : { background: "transparent", color: "#57554f" }}>
            {m === "white" ? "White" : "Black"}
          </button>
        ))}
      </div>
    </section>
  );
}
