"use client";
import { sharedGet } from "@/lib/shared-get";
import { useEffect, useRef, useState } from "react";
import { ChevronUp, X } from "lucide-react";
import { keepRun, type ActivityItem } from "@/lib/activity";
import { AgentRow } from "./agent-ui";

/** The progress card in the bottom corner of every dashboard page: each agent of the current run, finished ones
 *  included. It opens when a job starts and stays until closed. */

const BUSY_MS = 3500;
const IDLE_MS = 10_000;

export default function ActivityDock() {
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [small, setSmall] = useState(true);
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
        const d = await sharedGet("/api/dashboard/activity");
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
  const close = () => {
    items.forEach((i) => closed.current.add(i.id));
    run.current = [];
    setItems([]);
  };
  // The one agent worth showing: working now, else waiting, else the one with a problem, else the last to finish.
  const current =
    items.find((i) => i.status === "running") ?? items.find((i) => i.status === "queued") ??
    items.find((i) => i.status === "failed" || i.status === "stalled") ?? items[items.length - 1];
  const done = items.filter((i) => i.status === "done").length;

  return (
    <aside className="adock" role="status" aria-live="polite">
      {!small && items.length > 1 && (
        <div className="adock-list">
          {items.map((i) => <AgentRow key={i.id} item={i} now={now} />)}
        </div>
      )}
      <div className="adock-bar">
        {(small || items.length === 1) && <AgentRow item={current} now={now} />}
        {!small && items.length > 1 && <b className="adock-count">{done} of {items.length} finished</b>}
        {items.length > 1 && (
          <button type="button" onClick={() => setSmall((s) => !s)} aria-label={small ? "Show all agents" : "Show less"} aria-expanded={!small}>
            <ChevronUp size={14} style={{ transform: small ? "none" : "rotate(180deg)", transition: "transform .2s ease" }} />
          </button>
        )}
        <button type="button" onClick={close} aria-label="Close"><X size={13} /></button>
      </div>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
    </aside>
  );
}

const CSS = `
.adock{position:fixed;left:12px;bottom:12px;z-index:60;width:min(250px,calc(100vw - 24px));border-radius:12px;overflow:hidden;background:#17171f;color:#f4f4f8;border:1px solid rgba(255,255,255,.09);box-shadow:0 10px 28px rgba(0,0,0,.4);animation:adock-in .4s cubic-bezier(.16,1,.3,1)}
.light .adock{background:#fff;color:#0f1015;border-color:#e6e7ec;box-shadow:0 10px 28px rgba(14,19,24,.18)}
.adock-bar{display:flex;align-items:center;gap:2px;padding:4px 6px 4px 4px}
.adock-bar .ag{flex:1}
.adock-bar button{display:flex;align-items:center;justify-content:center;width:22px;height:22px;flex:none;border:0;border-radius:50%;background:transparent;color:inherit;opacity:.65;cursor:pointer}
.adock-bar button:hover{opacity:1;background:rgba(128,128,160,.18)}
.adock-count{flex:1;font-size:11px;padding-left:6px}
.adock-list{max-height:min(36vh,200px);overflow-y:auto;padding:4px;border-bottom:1px solid rgba(128,128,160,.18)}
.adock-list{scrollbar-width:thin;scrollbar-color:rgba(128,128,160,.4) transparent}
.adock-list::-webkit-scrollbar{width:4px}
.adock-list::-webkit-scrollbar-thumb{background:rgba(128,128,160,.4);border-radius:99px}
.adock-list::-webkit-scrollbar-track,.adock-list::-webkit-scrollbar-button{display:none}
.adock .ag{gap:8px;padding:4px 6px;border-radius:8px}
.adock .ag-ico{width:24px;height:24px;border-radius:7px}
.adock .ag-ico svg{width:13px;height:13px}
.adock .ag-name{font-size:11.5px}
.adock .ag-say{font-size:10.5px}
.adock .ag-bar{height:2px;margin-top:3px}
.adock .ag-state{min-width:24px;gap:1px}
.adock .ag-state em{display:none}
.adock .ag-ok{width:15px;height:15px}
.adock .ag-ok svg{width:9px;height:9px}
.adock .ag-spin{width:12px;height:12px;border-width:2px}
@keyframes adock-in{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.adock{animation:none}}
`;
