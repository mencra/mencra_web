"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { ActivityItem } from "@/lib/activity";

/** The agents working right now, at the bottom of the dashboard. Only jobs the job log reports as running are
 *  listed; when the log cannot be read it says that, instead of claiming nobody is working. */
export default function AgentWork() {
  const [items, setItems] = useState<ActivityItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let alive = true;
    const load = async () => {
      if (document.hidden) return;
      const d = await fetch("/api/dashboard/activity", { cache: "no-store" }).then((r) => r.json()).catch(() => null);
      if (!alive) return;
      if (d?.ok) setItems(d.items);
      setFailed(!d?.ok);
    };
    void load();
    const t = setInterval(load, 5000);
    document.addEventListener("visibilitychange", load);
    return () => { alive = false; clearInterval(t); document.removeEventListener("visibilitychange", load); };
  }, []);
  if (!items && !failed) return null;
  const working = failed ? [] : (items ?? []).filter((i) => i.status === "running");
  const waiting = failed ? 0 : (items ?? []).filter((i) => i.status === "queued").length;
  return (
    <section className="lx-card mt-3 p-4" aria-live="polite">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <h2 className="text-sm font-bold">Agents working now</h2>
      {failed ? (
        <p className="lx-12 lx-mut mt-1">Could not check what the agents are doing. Trying again.</p>
      ) : !working.length ? (
        <p className="lx-12 lx-mut mt-1">No agent is working right now.</p>
      ) : (
        <ul className="aw">
          {working.map((i) => (
            <li key={i.id}>
              <Link href={i.href}>
                <span className="aw-top"><b>{i.title}</b><em>{i.percent != null ? `${i.percent}%` : "Working"}</em></span>
                <span className="aw-say">{i.label}</span>
                <span className={i.percent == null ? "aw-bar moving" : "aw-bar"}><i style={{ width: i.percent == null ? "35%" : `${i.percent}%` }} /></span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {waiting > 0 && <p className="lx-11 lx-mut mt-2">{waiting} {waiting === 1 ? "job is" : "jobs are"} waiting to start.</p>}
    </section>
  );
}

const CSS = `
.aw{list-style:none;margin:10px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}
.aw a{display:block;padding:10px 12px;border-radius:12px;border:1px solid var(--lx-border);color:inherit;text-decoration:none;font-size:12px}
.aw a:hover{border-color:#6a5af0}
.aw-top{display:flex;justify-content:space-between;gap:8px}
.aw-top em{font-style:normal;font-weight:700;color:#8b7cf6;white-space:nowrap}
.aw-say{display:block;margin:2px 0 8px;opacity:.65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.aw-bar{display:block;height:4px;border-radius:99px;background:rgba(128,128,160,.22);overflow:hidden}
.aw-bar i{display:block;height:100%;border-radius:99px;background:#6a5af0;transition:width .5s ease}
.aw-bar.moving i{animation:awm 1.3s ease-in-out infinite}
@keyframes awm{0%{transform:translateX(-100%)}100%{transform:translateX(290%)}}
`;
