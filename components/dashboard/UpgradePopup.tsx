"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { entitlement, type Entitlement } from "@/lib/plan-limits";
import { planLines, PLANS } from "@/lib/plans";

/** The offer to buy, shown to trial and ended-trial accounts on the dashboard: at most once a day, never on the first
 *  day, and not on the account page where the plans already are. Every number comes from the plan files; no countdown
 *  or "offer" that is not real. */
const KEY = "mencra.upgradeSeen";

export default function UpgradePopup() {
  const [e, setE] = useState<Entitlement | null>(null);
  const box = useRef<HTMLDialogElement>(null);
  const path = usePathname();

  useEffect(() => {
    if (path?.startsWith("/dashboard/account")) return;
    const today = new Date().toDateString();
    try { if (localStorage.getItem(KEY) === today) return; } catch { return; }
    let alive = true;
    const t = setTimeout(async () => {
      const d = await fetch("/api/plan", { cache: "no-store" }).then((r) => r.json()).catch(() => null);
      if (!alive || !d?.ok || !d.plan) return;
      const got = entitlement(d.plan, d.createdAt);
      if (got.tier === "expired" || (got.tier === "trial" && got.trialDaysLeft < 7)) {
        try { localStorage.setItem(KEY, today); } catch { /* shown again next visit */ }
        setE(got);
      }
    }, 6000);
    return () => { alive = false; clearTimeout(t); };
  }, [path]);

  useEffect(() => { if (e && !box.current?.open) box.current?.showModal(); }, [e]);

  if (!e) return null;
  const ended = e.tier === "expired";
  const left = e.trialDaysLeft;
  return (
    <dialog ref={box} className="up" aria-labelledby="up-title" onClose={() => setE(null)} onClick={(ev) => { if (ev.target === ev.currentTarget) box.current?.close(); }}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="up-in">
        <button type="button" className="up-x" aria-label="Close" onClick={() => box.current?.close()}>×</button>
        <span className="up-tag">{ended ? "Your free trial has ended" : `${left} ${left === 1 ? "day" : "days"} left in your free trial`}</span>
        <h2 id="up-title">{ended ? "Start your AI marketing team again" : "Keep your AI marketing team working"}</h2>
        <p>{ended ? "Everything already made for you is still here. Choose a plan to start new work." : "Choose a plan before the trial ends so new work does not stop."}</p>
        <div className="up-plans">
          {(["starter", "growth"] as const).map((id) => (
            <div key={id} className={id === "starter" ? "up-plan hot" : "up-plan"}>
              <b>{PLANS[id].name}</b>
              <strong>${PLANS[id].price}<small>/month</small></strong>
              <ul>{planLines(id).map((l) => <li key={l}>{l}</li>)}</ul>
              <Link href="/dashboard/account#plans" onClick={() => box.current?.close()}>Get {PLANS[id].name}</Link>
            </div>
          ))}
        </div>
        <button type="button" className="up-later" onClick={() => box.current?.close()}>Maybe later</button>
      </div>
    </dialog>
  );
}

const CSS = `
.up{border:0;padding:0;background:transparent;max-width:min(600px,calc(100vw - 24px));width:100%;margin:auto}
.up::backdrop{background:rgba(8,8,14,.7);backdrop-filter:blur(3px)}
.up-in{position:relative;background:#fff;color:#0a0a0a;border-radius:28px;padding:28px 26px 18px;text-align:center;animation:up-in .35s cubic-bezier(.2,.8,.3,1)}
@keyframes up-in{from{opacity:0;transform:translateY(16px) scale(.97)}to{opacity:1;transform:none}}
.up-x{position:absolute;top:12px;right:14px;border:0;background:none;font-size:24px;line-height:1;cursor:pointer;color:#737373}
.up-tag{display:inline-block;background:#efecff;color:#4c3fd0;font-size:12px;font-weight:700;border-radius:99px;padding:5px 13px}
.up h2{font-size:25px;line-height:1.2;font-weight:700;letter-spacing:-.02em;margin:12px 0 6px}
.up p{font-size:14px;line-height:1.55;color:#666;margin:0 0 16px}
.up-plans{display:grid;grid-template-columns:1fr 1fr;gap:12px;text-align:left}
.up-plan{display:flex;flex-direction:column;border-radius:20px;background:#f4f3f0;padding:16px;border:2px solid transparent}
.up-plan.hot{border-color:#6a5af0;background:#f7f5ff}
.up-plan strong{font-size:32px;font-weight:700;margin:2px 0 8px}
.up-plan strong small{font-size:13px;font-weight:500;color:#737373}
.up-plan ul{list-style:none;margin:0 0 14px;padding:0;font-size:12.5px;line-height:1.5;color:#444}
.up-plan li{padding-left:16px;position:relative;margin-bottom:4px}
.up-plan li::before{content:"✓";position:absolute;left:0;color:#16a34a;font-weight:700}
.up-plan a{margin-top:auto;text-align:center;border-radius:99px;background:#262626;color:#fff;font-weight:700;font-size:14px;padding:11px;text-decoration:none}
.up-plan.hot a{background:#6a5af0}
.up-later{margin-top:10px;border:0;background:none;color:#737373;font:inherit;font-size:13px;cursor:pointer;padding:6px 12px}
@media (max-width:520px){.up-plans{grid-template-columns:1fr}.up-in{padding:24px 16px 14px;max-height:88vh;overflow-y:auto}}
@media (prefers-reduced-motion:reduce){.up-in{animation:none}}
`;
