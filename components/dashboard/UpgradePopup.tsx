"use client";
import { sharedGet } from "@/lib/shared-get";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { entitlement, type Entitlement } from "@/lib/plan-limits";
import { planLines, PLANS } from "@/lib/plans";

/** The offer to buy, shown to trial and ended-trial accounts on the dashboard: at most once a day, never on the first
 *  day, and not on the account page where the plans already are. Every number comes from the plan files; no countdown
 *  or "offer" that is not real. */
const KEY = "mencra.upgradeSeen";

export default function UpgradePopup() {
  const [e, setE] = useState<Entitlement | null>(null);
  const path = usePathname();

  useEffect(() => {
    if (path?.startsWith("/dashboard/account")) return;
    const today = new Date().toDateString();
    try { if (localStorage.getItem(KEY) === today) return; } catch { return; }
    let alive = true;
    let t: ReturnType<typeof setTimeout>;
    const offer = async () => {
      // The progress card uses the same corner and comes first.
      if (document.querySelector(".adock")) { t = setTimeout(offer, 20_000); return; }
      const d = await sharedGet("/api/plan").catch(() => null);
      if (!alive || !d?.ok || !d.plan) return;
      const got = entitlement(d.plan, d.createdAt);
      if (got.tier === "expired" || (got.tier === "trial" && got.trialDaysLeft < 7)) {
        try { localStorage.setItem(KEY, today); } catch { /* shown again next visit */ }
        setE(got);
      }
    };
    t = setTimeout(offer, 6000);
    return () => { alive = false; clearTimeout(t); };
  }, [path]);

  if (!e) return null;
  const ended = e.tier === "expired";
  const left = e.trialDaysLeft;
  const close = () => setE(null);
  return (
    <aside className="up" aria-label="Upgrade your plan">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <button type="button" className="up-x" aria-label="Close" onClick={close}>×</button>
      <span className="up-tag">{ended ? "Free trial ended" : `${left} ${left === 1 ? "day" : "days"} left in your trial`}</span>
      <h2>{ended ? "Start your AI team again" : "Keep your AI team working"}</h2>
      <p><b>{PLANS.starter.name}, ${PLANS.starter.price} a month</b></p>
      <ul>{planLines("starter").slice(0, 3).map((l) => <li key={l}>{l}</li>)}</ul>
      <Link className="up-buy" href="/dashboard/account#plans" onClick={close}>Get {PLANS.starter.name}</Link>
      <Link className="up-more" href="/dashboard/account#plans" onClick={close}>Compare all plans</Link>
    </aside>
  );
}

const CSS = `
.up{position:fixed;left:16px;bottom:16px;z-index:61;width:min(320px,calc(100vw - 32px));background:#fff;color:#0f1015;border-radius:16px;padding:16px;box-shadow:0 2px 6px rgba(14,19,24,.1),0 12px 36px rgba(14,19,24,.28);animation:up-in .5s cubic-bezier(.16,1,.3,1)}
@keyframes up-in{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}
.up-x{position:absolute;top:8px;right:8px;width:28px;height:28px;border:0;border-radius:50%;background:transparent;color:#4b5563;font-size:19px;line-height:1;cursor:pointer}
.up-x:hover{background:#f1f2f4}
.up-tag{display:inline-block;background:#efecff;color:#4c3fd0;font-size:11.5px;font-weight:700;border-radius:99px;padding:4px 10px}
.up h2{font-size:17px;line-height:1.3;font-weight:700;margin:10px 30px 4px 0}
.up p{font-size:13px;margin:0 0 8px}
.up ul{list-style:none;margin:0 0 12px;padding:0;font-size:12.5px;line-height:1.45;color:#4b5563}
.up li{position:relative;padding-left:17px;margin-bottom:3px}
.up li::before{content:"✓";position:absolute;left:0;color:#16a34a;font-weight:700}
.up-buy{display:block;text-align:center;border-radius:10px;background:#6a5af0;color:#fff;font-weight:700;font-size:13.5px;padding:10px;text-decoration:none}
.up-buy:hover{background:#5848e0}
.up-more{display:block;text-align:center;font-size:12px;color:#4b5563;margin-top:9px;text-decoration:none}
@media (prefers-reduced-motion:reduce){.up{animation:none}}
`;
