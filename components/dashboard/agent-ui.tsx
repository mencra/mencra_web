"use client";
import Link from "next/link";
import { BarChart3, Check, Clock3, Globe, Image as ImageIcon, KeyRound, Mail, PenLine, Search, Send, ShieldCheck, Sparkles, TriangleAlert, Users } from "lucide-react";
import { elapsed, type ActivityItem } from "@/lib/activity";

/** One agent's job as a row: who, what, and where it stands. Used by the progress card and the dashboard list. */

const LOOK: Record<string, [typeof Check, string, string]> = {
  // agent: [icon, colour, what it did when finished]
  boss: [Sparkles, "#6a5af0", "Planned the work"],
  crawler: [Globe, "#0ea5e9", "Read your website"],
  analyst: [BarChart3, "#8b5cf6", "Learned your business"],
  audit: [ShieldCheck, "#f59e0b", "Website audit ready"],
  leads: [Users, "#10b981", "Lead search finished"],
  keyword: [KeyRound, "#3b82f6", "Keywords researched"],
  writer: [PenLine, "#ec4899", "Article written"],
  seo: [Search, "#14b8a6", "SEO check finished"],
  image: [ImageIcon, "#f97316", "Images made"],
  publish: [Send, "#22c55e", "Published"],
  email: [Mail, "#ef4444", "Broadcast sent"],
};

export function AgentRow({ item, now }: { item: ActivityItem; now: number }) {
  const [Icon, color, didIt] = LOOK[item.agent] ?? [Sparkles, "#6a5af0", "Finished"];
  const running = item.status === "running";
  const say = item.status === "done" ? didIt : item.label;
  return (
    <Link href={item.href} className={`ag ag-${item.status}`}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <span className="ag-ico" style={{ color, background: `${color}1f` }}><Icon size={17} strokeWidth={2} /></span>
      <span className="ag-body">
        <span className="ag-name">{item.title}</span>
        <span className="ag-say">{say}{running && item.total && item.done != null ? ` (${item.done}/${item.total})` : ""}</span>
        {running && (
          <span className={item.percent == null ? "ag-bar moving" : "ag-bar"}><i style={{ width: item.percent == null ? "35%" : `${item.percent}%` }} /></span>
        )}
      </span>
      <span className="ag-state">
        {item.status === "done" ? <span className="ag-ok" aria-label="Done"><Check size={13} strokeWidth={3.2} /></span>
          : running ? <><span className="ag-spin" aria-label="Working" /><em>{item.percent != null ? `${item.percent}%` : elapsed(item.startedAt, now)}</em></>
          : item.status === "queued" ? <><Clock3 size={15} /><em>Waiting</em></>
          : <><TriangleAlert size={15} color={item.status === "failed" ? "#ef4444" : "#f59e0b"} /><em>{item.status === "failed" ? "Failed" : "Stuck"}</em></>}
      </span>
    </Link>
  );
}

const CSS = `
.ag{display:flex;align-items:center;gap:11px;padding:9px 10px;border-radius:12px;color:inherit;text-decoration:none;min-width:0;transition:background .15s ease}
.ag:hover{background:rgba(128,128,160,.12)}
.ag-running{background:rgba(106,90,240,.1)}
.ag-ico{display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:10px;flex:none}
.ag-body{flex:1;min-width:0;display:block}
.ag-name{display:block;font-size:13px;font-weight:700;line-height:1.3}
.ag-say{display:block;font-size:12px;opacity:.65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.45}
.ag-bar{display:block;height:3px;margin-top:6px;border-radius:99px;background:rgba(128,128,160,.24);overflow:hidden}
.ag-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#6a5af0,#3b82f6);transition:width .6s ease}
.ag-bar.moving i{animation:ag-run 1.4s ease-in-out infinite}
.ag-state{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:40px;flex:none}
.ag-state em{font-style:normal;font-size:10.5px;opacity:.65;font-variant-numeric:tabular-nums}
.ag-ok{display:flex;align-items:center;justify-content:center;width:21px;height:21px;border-radius:50%;background:#16a34a;color:#fff;animation:ag-pop .4s cubic-bezier(.2,1.6,.4,1)}
.ag-spin{width:17px;height:17px;border-radius:50%;border:2.5px solid rgba(106,90,240,.25);border-top-color:#6a5af0;animation:ag-turn .8s linear infinite}
@keyframes ag-run{0%{transform:translateX(-100%)}100%{transform:translateX(290%)}}
@keyframes ag-turn{to{transform:rotate(360deg)}}
@keyframes ag-pop{from{transform:scale(.3)}to{transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.ag-spin,.ag-ok,.ag-bar.moving i{animation:none}}
`;
