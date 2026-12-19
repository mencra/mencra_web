"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { ActivityItem } from "@/lib/activity";

/** Every agent and the state of its latest job, at the bottom of the dashboard. All of it comes from the job log;
 *  an agent without a recent job says so instead of showing a made-up status. */
const TEAM: [agent: string, name: string, job: string, href: string][] = [
  ["crawler", "Site Brain", "Reads your website", "/dashboard/site-brain"],
  ["analyst", "Mr. Brain", "Learns your business", "/dashboard/site-brain"],
  ["audit", "Mr. Audit", "Checks your website", "/dashboard/audit"],
  ["leads", "Mr. Leads", "Finds leads", "/dashboard/leads"],
  ["keyword", "Mr. Keyword", "Researches keywords", "/dashboard"],
  ["writer", "Mr. Writer", "Writes articles", "/dashboard/approvals"],
  ["seo", "Mr. SEO", "Checks articles", "/dashboard/approvals"],
  ["image", "Mr. Image", "Makes pictures", "/dashboard/approvals"],
  ["publish", "Publisher", "Publishes approved articles", "/dashboard/approvals"],
];
const STATE: Record<ActivityItem["status"], [string, string]> = {
  queued: ["Waiting", "#a1a1b5"], running: ["Working", "#6a5af0"], done: ["Done", "#22c55e"], failed: ["Failed", "#f87171"], stalled: ["Stuck", "#fbbf24"],
};

export default function AgentWork() {
  const [items, setItems] = useState<ActivityItem[] | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () => !document.hidden && fetch("/api/dashboard/activity", { cache: "no-store" }).then((r) => r.json()).then((d) => alive && d.ok && setItems(d.items)).catch(() => {});
    load();
    const t = setInterval(load, 8000);
    return () => { alive = false; clearInterval(t); };
  }, []);
  if (!items) return null;
  return (
    <section className="lx-card mt-3 p-4">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <h2 className="text-sm font-bold">All agent work</h2>
      <p className="lx-11 lx-mut mt-0.5">The latest job of each agent in the last 3 hours.</p>
      <ul className="aw">
        {TEAM.map(([agent, name, job, href]) => {
          const it = items.find((i) => i.agent === agent); // newest first
          const [word, color] = it ? STATE[it.status] : ["No recent job", "#8b8ba3"];
          const pct = it?.percent ?? (it?.status === "done" ? 100 : 0);
          return (
            <li key={agent}>
              <Link href={href}>
                <span className="aw-top"><b>{name}</b><em style={{ color }}>{word}{it?.status === "running" && it.percent != null ? ` · ${it.percent}%` : ""}</em></span>
                <span className="aw-say">{it && it.status !== "done" ? it.label : job}</span>
                <span className={`aw-bar ${it?.status === "running" && it.percent == null ? "moving" : ""}`}><i style={{ width: it?.status === "running" && it.percent == null ? "35%" : `${pct}%`, background: color }} /></span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const CSS = `
.aw{list-style:none;margin:12px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
.aw a{display:block;padding:10px 12px;border-radius:12px;border:1px solid var(--lx-border);color:inherit;text-decoration:none;font-size:12px}
.aw a:hover{border-color:#6a5af0}
.aw-top{display:flex;justify-content:space-between;gap:8px}
.aw-top em{font-style:normal;font-weight:700;white-space:nowrap}
.aw-say{display:block;margin:2px 0 8px;opacity:.65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.aw-bar{display:block;height:4px;border-radius:99px;background:rgba(128,128,160,.22);overflow:hidden}
.aw-bar i{display:block;height:100%;border-radius:99px;transition:width .5s ease}
.aw-bar.moving i{animation:awm 1.3s ease-in-out infinite}
@keyframes awm{0%{transform:translateX(-100%)}100%{transform:translateX(290%)}}
`;
