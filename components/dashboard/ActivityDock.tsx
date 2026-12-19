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

  if (!entries.length) return null;
  const heading = working.length ? `${working.length} agent task${working.length === 1 ? "" : "s"} running` : "Agent work";

  return (
    <div className={`adock ${open ? "open" : ""}`} role="status" aria-live="polite">
      <button className="adock-head" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        {working.length > 0 && <span className="adock-spin" aria-hidden />}
        <b>{heading}{open && <small>{finished} of {entries.length} finished</small>}</b>
        <span className="adock-chev" aria-hidden>{open ? "✕" : "▴"}</span>
      </button>
      {open && (
        <ul>
          {entries.map((e) => (
            <li key={e.id}>
              <Link href={e.href}>
                <div className="adock-top">
                  <i style={{ background: DOT[e.status] }} />
                  <b>{e.title}</b>
                  <span>{e.percent != null && e.status !== "done" ? `${e.percent}% · ` : ""}{e.status === "running" || e.status === "queued" ? elapsed(e.startedAt, now) : e.status === "done" ? "Done" : e.status === "failed" ? "Failed" : "Stuck"}</span>
                </div>
                <p>{e.label}{e.total && e.done != null && e.status === "running" ? ` (${e.done}/${e.total})` : ""}</p>
                <div className={`adock-bar ${e.percent == null && e.status === "running" ? "moving" : ""}`}>
                  <i style={{ width: e.percent != null ? `${e.percent}%` : e.status === "running" ? "35%" : "0%", background: DOT[e.status] }} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <style>{`
        .adock{position:fixed;right:16px;bottom:72px;z-index:39;width:min(360px,calc(100vw - 32px));border-radius:14px;overflow:hidden;
          background:#14141f;color:#ececf4;border:1px solid rgba(139,92,246,.35);box-shadow:0 14px 40px rgba(0,0,0,.45);font-size:12px}
        .light .adock{background:#fff;color:#1a1a24;border-color:#d9d9ea;box-shadow:0 14px 40px rgba(20,20,60,.16)}
        .adock-head{display:flex;align-items:center;gap:9px;width:100%;padding:10px 14px;background:transparent;border:0;color:inherit;font:inherit;cursor:pointer;text-align:left}
        .adock-head b{flex:1}
        .adock-spin{width:12px;height:12px;border-radius:50%;border:2px solid rgba(139,92,246,.3);border-top-color:#8b5cf6;animation:adock-turn .8s linear infinite}
        @keyframes adock-turn{to{transform:rotate(360deg)}}
        .adock ul{list-style:none;margin:0;padding:0;max-height:min(46vh,340px);overflow-y:auto}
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
        .adock.open{top:12px;bottom:12px;right:12px;display:flex;flex-direction:column;border-radius:20px;font-size:13px;animation:adock-in .35s cubic-bezier(.2,.8,.3,1)}
        .adock.open .adock-head{padding:16px 18px}
        .adock.open ul{flex:1;max-height:none}
        .adock-head small{display:block;font-weight:500;opacity:.6;margin-top:2px}
        @keyframes adock-in{from{transform:translateX(110%)}to{transform:none}}
        @media (max-width:640px){.adock.open{top:auto;left:8px;right:8px;width:auto;max-height:60vh}}
        @media (prefers-reduced-motion:reduce){.adock.open,.adock-spin,.adock-bar.moving i{animation:none}}
      `}</style>
    </div>
  );
}
