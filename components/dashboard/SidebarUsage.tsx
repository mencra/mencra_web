"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { entitlement } from "@/lib/plan-limits";
import { PLANS } from "@/lib/plans";

/** The usage block inside the sidebar's System Status card: the plan, and how much of it is used, by the plan's own
 *  limits (the same numbers the server enforces, from /api/account/usage). Fetched once, again when the tab is opened
 *  again and when `refreshKey` changes (a job finished). It never polls. */
type Row = { agent: string; label: string; used: number; cap: number | null };
const MUTED = "#9a9ab2";
/** One-word names: the sidebar is too narrow for the full labels, which wrapped onto two lines. */
const SHORT: Record<string, string> = { leads: "Leads", whatsapp: "WhatsApp", email: "Emails", writer: "Articles", keyword: "Keywords", audit: "Audits" };

export default function SidebarUsage({ refreshKey = 0 }: { refreshKey?: number }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [acct, setAcct] = useState<{ plan: string | null; createdAt: string | null } | null>(null);

  const load = useCallback(() => {
    fetch("/api/plan", { cache: "no-store" }).then((r) => r.json()).then((d) => d?.ok && setAcct({ plan: d.plan, createdAt: d.createdAt ?? null })).catch(() => {});
    fetch("/api/account/usage", { cache: "no-store" }).then((r) => r.json()).then((d) => d?.ok && setRows(d.usage)).catch(() => {});
  }, []);
  useEffect(() => {
    load();
    const again = () => { if (document.visibilityState === "visible") load(); };
    document.addEventListener("visibilitychange", again);
    return () => document.removeEventListener("visibilitychange", again);
  }, [load, refreshKey]);

  if (!rows || !acct?.plan) return null;
  const ent = entitlement(acct.plan, acct.createdAt);
  const name = ent.tier === "trial" ? "Free trial" : ent.tier === "expired" ? "Trial ended" : `${PLANS[ent.tier as "starter" | "growth"].name} plan`;
  const sub = ent.tier === "trial" ? `${ent.trialDaysLeft} ${ent.trialDaysLeft === 1 ? "day" : "days"} left` : null;
  const meters = rows.filter((r) => r.cap && r.cap > 0);

  return (
    <div className="mt-3 border-t pt-3" style={{ borderColor: "var(--lx-border)" }}>
      <div className="flex items-center justify-between gap-2 whitespace-nowrap lx-11">
        <span className="font-semibold">{name}</span>
        {sub && <span style={{ color: MUTED }}>{sub}</span>}
      </div>
      <div className="mt-2.5 space-y-2.5">
        {meters.map((r) => {
          const p = Math.min(1, r.used / (r.cap as number));
          const color = p >= 1 ? "#f87171" : p >= 0.8 ? "#fbbf24" : "#6366f1";
          return (
            <div key={r.agent} title={`${r.label}: ${r.used.toLocaleString("en-US")} of ${(r.cap as number).toLocaleString("en-US")}`}>
              <div className="flex items-center justify-between gap-2 whitespace-nowrap lx-10">
                <span className="min-w-0 truncate" style={{ color: MUTED }}>{SHORT[r.agent] ?? r.label}</span>
                <span className="shrink-0 font-medium tabular-nums" style={{ color: p >= 1 ? "#f87171" : undefined }}>{r.used.toLocaleString("en-US")} / {(r.cap as number).toLocaleString("en-US")}</span>
              </div>
              <div className="mt-1 h-[3px] overflow-hidden rounded-full" style={{ background: "var(--lx-border)" }}>
                <i className="block h-full rounded-full" style={{ width: `${Math.round(p * 100)}%`, background: color }} />
              </div>
            </div>
          );
        })}
      </div>
      <Link href="/dashboard/account" className="mt-2.5 inline-block lx-10" style={{ color: MUTED }}>Plan and usage →</Link>
    </div>
  );
}
