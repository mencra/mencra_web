"use client";
import { sharedGet } from "@/lib/shared-get";
import { useEffect, useState } from "react";
import type { ActivityItem } from "@/lib/activity";
import { AgentRow } from "./agent-ui";

/** The agents at the bottom of the dashboard: who is working now, then who finished in the last 3 hours. Only what
 *  the job log reports; when it cannot be read it says so, instead of claiming nobody is working. */
export default function AgentWork() {
  const [items, setItems] = useState<ActivityItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    let alive = true;
    let ticks = 0, busy = true;
    const load = async (now = false) => {
      // Developer guide P17: every 5 s only while a job runs, every 30 s when idle.
      if (document.hidden || (!now && !busy && ++ticks % 6 !== 0)) return;
      const d = await sharedGet("/api/dashboard/activity").catch(() => null);
      if (!alive) return;
      if (d?.ok) { setItems(d.items); busy = d.items.some((i: any) => i.status === "running" || i.status === "queued"); }
      setFailed(!d?.ok);
      setNow(Date.now());
    };
    const wake = () => void load(true);
    wake();
    const t = setInterval(() => void load(), 5000);
    document.addEventListener("visibilitychange", wake);
    return () => { alive = false; clearInterval(t); document.removeEventListener("visibilitychange", wake); };
  }, []);
  if (!items && !failed) return null;

  const all = failed ? [] : items ?? [];
  const working = all.filter((i) => i.status === "running");
  const waiting = all.filter((i) => i.status === "queued");
  // The latest finished job of each agent that is not busy again, from the last 3 hours.
  const seen = new Set([...working, ...waiting].map((i) => i.agent));
  const finished = all.filter((i) => {
    if (i.status === "running" || i.status === "queued" || seen.has(i.agent) || now - Date.parse(i.startedAt) > 3 * 3_600_000) return false;
    seen.add(i.agent);
    return true;
  });

  const list = (title: string, rows: ActivityItem[]) => rows.length > 0 && (
    <>
      <h3>{title}</h3>
      <div className="aw">{rows.map((i) => <AgentRow key={i.id} item={i} now={now} />)}</div>
    </>
  );

  return (
    <section className="lx-card mt-3 p-4 awx" aria-live="polite">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <header>
        <h2 className="text-sm font-bold">Agent activity</h2>
        <span className={working.length ? "awx-chip on" : "awx-chip"}>{failed ? "Checking…" : working.length ? `${working.length} working` : "Idle"}</span>
      </header>
      {failed ? (
        <p className="lx-12 lx-mut mt-2">Could not check what the agents are doing. Trying again.</p>
      ) : !working.length && (
        <p className="lx-12 lx-mut mt-2">No agent is working right now.</p>
      )}
      {list("Working now", working)}
      {list("Up next", waiting)}
      {list("Finished in the last 3 hours", finished)}
    </section>
  );
}

const CSS = `
.awx header{display:flex;align-items:center;justify-content:space-between}
.awx-chip{font-size:11px;font-weight:700;border-radius:99px;padding:3px 10px;background:rgba(128,128,160,.16)}
.awx-chip.on{background:rgba(106,90,240,.18);color:#8b7cf6}
.awx h3{margin:12px 0 4px;font-size:10.5px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;opacity:.5}
.aw{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:4px}
`;
