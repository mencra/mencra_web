"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { keepRun, type ActivityItem } from "@/lib/activity";
import { AgentRow } from "./agent-ui";

/** The progress card in the bottom corner of every dashboard page: each agent of the current run, finished ones
 *  included. It opens when a job starts and stays until closed. */

const BUSY_MS = 3500;
const IDLE_MS = 10_000;

export default function ActivityDock() {
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [small, setSmall] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const run = useRef<ActivityItem[]>([]);
  const closed = useRef(new Set<string>());

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    const poll = async () => {
      clearTimeout(timer);
      // Nothing is read while the tab is in the background.
      if (document.hidden) return;
      try {
        const d = await fetch("/api/dashboard/activity", { cache: "no-store" }).then((r) => r.json());
        if (alive && d.ok) {
          run.current = keepRun(run.current, (d.items as ActivityItem[]).filter((i) => !closed.current.has(i.id)));
          setItems(run.current);
        }
      } catch {
        // A failed poll keeps what is on screen; the next one tries again.
      }
      if (alive) timer = setTimeout(poll, run.current.some((i) => i.status === "running" || i.status === "queued") ? BUSY_MS : IDLE_MS);
    };
    const wake = () => { void poll(); };
    void poll();
    document.addEventListener("visibilitychange", wake);
    return () => { alive = false; clearTimeout(timer); document.removeEventListener("visibilitychange", wake); };
  }, []);

  const working = items.filter((i) => i.status === "running" || i.status === "queued").length;
  useEffect(() => {
    if (!working) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [working]);

  if (!items.length) return null;
  const done = items.filter((i) => i.status === "done").length;
  const problems = items.filter((i) => i.status === "failed" || i.status === "stalled").length;
  const close = () => {
    items.forEach((i) => closed.current.add(i.id));
    run.current = [];
    setItems([]);
  };
  const last = [...items].reverse().find((i) => i.status === "done");
  const turn = (done / items.length) * 360;

  return (
    <aside className="adock" role="status" aria-live="polite">
      <header>
        <span className="adock-ring" style={{ background: `conic-gradient(${working || problems ? "#6a5af0" : "#16a34a"} ${turn}deg, rgba(128,128,160,.25) 0)` }} aria-hidden><i>{done}/{items.length}</i></span>
        <span className="adock-title">
          <b>{working ? "Your team is working" : problems ? "Finished with a problem" : "All done"}</b>
          <small>{done} of {items.length} finished{problems ? ` · ${problems} need${problems === 1 ? "s" : ""} a look` : ""}</small>
        </span>
        <button type="button" onClick={() => setSmall((s) => !s)} aria-label={small ? "Show details" : "Minimise"} aria-expanded={!small}><ChevronDown size={17} style={{ transform: small ? "rotate(180deg)" : "none", transition: "transform .2s ease" }} /></button>
        <button type="button" onClick={close} aria-label="Close"><X size={16} /></button>
      </header>
      {!small && (
        <>
          <div className="adock-list">
            {items.map((i) => <AgentRow key={i.id} item={i} now={now} />)}
          </div>
          {!working && last && <Link className="adock-cta" href={last.href} onClick={close}>Review the result</Link>}
        </>
      )}
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
    </aside>
  );
}

const CSS = `
.adock{position:fixed;left:16px;bottom:16px;z-index:60;width:min(344px,calc(100vw - 32px));border-radius:18px;overflow:hidden;background:#17171f;color:#f4f4f8;border:1px solid rgba(255,255,255,.09);box-shadow:0 2px 8px rgba(0,0,0,.25),0 18px 48px rgba(0,0,0,.45);animation:adock-in .45s cubic-bezier(.16,1,.3,1)}
.light .adock{background:#fff;color:#0f1015;border-color:#e6e7ec;box-shadow:0 2px 6px rgba(14,19,24,.08),0 18px 48px rgba(14,19,24,.2)}
.adock header{display:flex;align-items:center;gap:11px;padding:13px 10px 12px 14px}
.adock-ring{display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;flex:none;transition:background .4s ease}
.adock-ring i{display:flex;align-items:center;justify-content:center;width:29px;height:29px;border-radius:50%;background:#17171f;font-style:normal;font-size:10.5px;font-weight:800}
.light .adock-ring i{background:#fff}
.adock-title{flex:1;min-width:0}
.adock-title b{display:block;font-size:14px;line-height:1.3}
.adock-title small{display:block;font-size:11.5px;opacity:.6}
.adock header button{display:flex;align-items:center;justify-content:center;width:30px;height:30px;border:0;border-radius:50%;background:transparent;color:inherit;opacity:.7;cursor:pointer}
.adock header button:hover{opacity:1;background:rgba(128,128,160,.18)}
.adock-list{max-height:min(44vh,280px);overflow-y:auto;padding:4px 6px 8px;border-top:1px solid rgba(128,128,160,.18)}
.adock-cta{display:block;margin:0 12px 12px;padding:10px;border-radius:10px;text-align:center;font-size:13px;font-weight:700;background:#6a5af0;color:#fff;text-decoration:none}
.adock-cta:hover{background:#5848e0}
@keyframes adock-in{from{opacity:0;transform:translateY(24px) scale(.98)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.adock{animation:none}}
`;
