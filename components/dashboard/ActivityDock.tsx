"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { elapsed, mergeActivity, type ActivityItem } from "@/lib/activity";

/** The background-work panel at the bottom of every dashboard page: which agent is working, on
 *  what, how far, and for how long. Hidden when nothing is running. */

const BUSY_MS = 3500;
const IDLE_MS = 10_000;
const DOT: Record<ActivityItem["status"], string> = { queued: "#a1a1b5", running: "#6366f1", done: "#22c55e", failed: "#f87171", stalled: "#fbbf24" };

export default function ActivityDock() {
  const [entries, setEntries] = useState<ActivityItem[]>([]);
  const [open, setOpen] = useState(false);
  const known = useRef(new Set<string>());
  const [now, setNow] = useState(() => Date.now());
  const seen = useRef(new Map<string, { item: ActivityItem; finishedAt: number | null }>());

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      clearTimeout(timer);
      // Nothing is read while the tab is in the background.
      if (document.hidden) return;
      let busy = seen.current.size > 0;
      try {
        const d = await fetch("/api/dashboard/activity", { cache: "no-store" }).then((r) => r.json());
        if (alive && d.ok) {
          seen.current = mergeActivity(seen.current, d.items, Date.now());
          setEntries(Array.from(seen.current.values()).map((e) => e.item));
          busy = seen.current.size > 0;
        }
      } catch {
        // A failed poll keeps what is on screen; the next one tries again.
      }
      if (alive) timer = setTimeout(poll, busy ? BUSY_MS : IDLE_MS);
    };
    const wake = () => { void poll(); };
    void poll();
    document.addEventListener("visibilitychange", wake);
    return () => { alive = false; clearTimeout(timer); document.removeEventListener("visibilitychange", wake); };
  }, []);

  const working = entries.filter((e) => e.status === "running" || e.status === "queued");
  // Opens by itself when a job we have not seen starts; closing it keeps it closed until the next new one.
  useEffect(() => {
    const fresh = working.filter((e) => !known.current.has(e.id));
    fresh.forEach((e) => known.current.add(e.id));
    if (fresh.length) setOpen(true);
  }, [working]);
  const finished = entries.filter((e) => e.status === "done").length;
  useEffect(() => {
    if (!working.length) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [working.length]);

  if (!entries.length || !open) return null;
  const heading = working.length ? `${working.length} agent task${working.length === 1 ? "" : "s"} running` : "Agent work";

  return (
    <div className="adock" role="status" aria-live="polite">
      <div className="adock-head">
        {working.length > 0 && <span className="adock-spin" aria-hidden />}
        <b>{heading}<small>{finished} of {entries.length} finished</small></b>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close">×</button>
      </div>
      <ul>
        {entries.map((e) => (
          <li key={e.id}>
            <Link href={e.href}>
              <div className="adock-top">
                <i style={{ background: DOT[e.status] }} />
                <b>{e.title}</b>
                <span>{e.percent != null && e.status !== "done" ? `${e.percent}% · ` : ""}{e.status === "running" ? elapsed(e.startedAt, now) : e.status === "queued" ? "Waiting" : e.status === "done" ? "Done" : e.status === "failed" ? "Failed" : "Stuck"}</span>
              </div>
              <p>{e.label}{e.total && e.done != null && e.status === "running" ? ` (${e.done}/${e.total})` : ""}</p>
              <div className={`adock-bar ${e.percent == null && e.status === "running" ? "moving" : ""}`}>
                <i style={{ width: e.percent != null ? `${e.percent}%` : e.status === "running" ? "35%" : "0%", background: DOT[e.status] }} />
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <style>{`
        .adock{position:fixed;left:16px;bottom:16px;z-index:60;width:min(320px,calc(100vw - 32px));border-radius:16px;overflow:hidden;
          background:#fff;color:#0f1015;box-shadow:0 2px 6px rgba(14,19,24,.1),0 12px 36px rgba(14,19,24,.28);font-size:12.5px;animation:adock-in .45s cubic-bezier(.16,1,.3,1)}
        .adock-head{display:flex;align-items:center;gap:10px;padding:12px 12px 10px 14px}
        .adock-head b{flex:1;font-size:13.5px}
        .adock-head small{display:block;font-weight:500;font-size:11.5px;color:#6b7280;margin-top:1px}
        .adock-head button{width:28px;height:28px;border:0;border-radius:50%;background:transparent;color:#4b5563;font-size:19px;line-height:1;cursor:pointer}
        .adock-head button:hover{background:#f1f2f4}
        .adock-spin{width:12px;height:12px;border-radius:50%;border:2px solid rgba(139,92,246,.3);border-top-color:#8b5cf6;animation:adock-turn .8s linear infinite}
        @keyframes adock-turn{to{transform:rotate(360deg)}}
        .adock ul{list-style:none;margin:0;padding:0;max-height:min(34vh,200px);overflow-y:auto}
        .adock li{border-top:1px solid rgba(128,128,160,.18)}
        .adock li a{display:block;padding:9px 14px 11px;color:inherit;text-decoration:none}
        .adock li a:hover{background:rgba(139,92,246,.08)}
        .adock-top{display:flex;align-items:center;gap:8px}
        .adock-top i{width:7px;height:7px;border-radius:50%;flex:none}
        .adock-top b{flex:1;min-width:0}
        .adock-top span{opacity:.65;font-variant-numeric:tabular-nums;white-space:nowrap}
        .adock p{margin:3px 0 7px 15px;opacity:.72;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .adock-bar{height:4px;margin-left:15px;border-radius:99px;background:rgba(128,128,160,.22);overflow:hidden}
        .adock-bar i{display:block;height:100%;border-radius:99px;transition:width .5s ease}
        .adock-bar.moving i{animation:adock-slide 1.3s ease-in-out infinite}
        @keyframes adock-slide{0%{transform:translateX(-100%)}100%{transform:translateX(290%)}}
        @keyframes adock-in{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:none}}
        @media (prefers-reduced-motion:reduce){.adock,.adock-spin,.adock-bar.moving i{animation:none}}
      `}</style>
    </div>
  );
}
