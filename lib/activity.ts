/** What is working in the background right now, shaped for the panel at the bottom of the dashboard.
 *  Pure. Every number is the worker's own (jobs_log.detail.progress); a job that has not reported a
 *  count has no percentage, never an invented one. */

import { plainError } from "./plain-error";

export type ActivityItem = {
  id: string;
  agent: string;
  title: string;
  label: string;
  status: "queued" | "running" | "done" | "failed" | "stalled";
  /** 0-100, or null when the job has not said how much there is to do. */
  percent: number | null;
  done: number | null;
  total: number | null;
  startedAt: string;
  href: string;
};

export type JobRow = {
  id: string;
  agent: string;
  action: string | null;
  status: string;
  created_at: string;
  progress?: { label?: unknown; done?: unknown; total?: unknown; current?: unknown; at?: unknown } | null;
  message?: string | null;
};

const AGENTS: Record<string, [string, string, string]> = {
  // id: [name, what it is doing when it has not said, page]
  audit: ["Mr. Audit", "Auditing your website", "/dashboard/audit"],
  crawler: ["Site Brain", "Reading your website", "/dashboard/site-brain"],
  analyst: ["Site Brain", "Learning your business", "/dashboard/site-brain"],
  leads: ["Mr. Leads", "Finding leads", "/dashboard/leads"],
  keyword: ["Mr. Keyword", "Researching keywords", "/dashboard"],
  writer: ["Mr. Writer", "Writing an article", "/dashboard/approvals"],
  image: ["Mr. Image", "Making images", "/dashboard/approvals"],
  story: ["Mr. Story", "Building a web story", "/dashboard/approvals"],
  social: ["Miss Social", "Drafting social posts", "/dashboard/approvals"],
  seo: ["Mr. SEO", "Checking SEO", "/dashboard"],
  publish: ["Publisher", "Publishing", "/dashboard"],
  boss: ["MenCra", "Planning the work", "/dashboard"],
};

/** A run that has been silent this long has stopped answering (same limit as the Audit page). */
const STALL_MS = 12 * 60_000;
/** Older "running" rows are leftovers of a dead process, not work. */
const FORGET_MS = 3 * 3_600_000;

const count = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null);

export function shapeJob(row: JobRow, now: number): ActivityItem | null {
  const [title, doing, href] = AGENTS[row.agent] ?? [row.agent.charAt(0).toUpperCase() + row.agent.slice(1), "Working", "/dashboard"];
  const p = row.progress ?? {};
  const started = Date.parse(row.created_at);
  const lastWrite = typeof p.at === "string" ? Date.parse(p.at) : started;
  const active = row.status === "running" || row.status === "queued";
  if (active && now - lastWrite > FORGET_MS) return null;

  const done = count(p.done);
  const total = count(p.total);
  const status: ActivityItem["status"] =
    row.status === "success" ? "done"
    : row.status === "error" || row.status === "skipped" ? "failed"
    : row.status === "queued" ? "queued"
    : now - lastWrite > STALL_MS ? "stalled"
    : "running";
  const said = typeof p.label === "string" && p.label.trim() ? p.label.trim() : "";
  return {
    id: row.id,
    agent: row.agent,
    title,
    label:
      status === "failed" ? plainError(row.message).slice(0, 140)
      : status === "done" ? "Finished"
      : status === "stalled" ? "Not responding"
      : status === "queued" ? "Waiting to start"
      : said || doing,
    status,
    percent: status === "done" ? 100 : total && done != null ? Math.min(99, Math.round((done / total) * 100)) : null,
    done,
    total,
    startedAt: row.created_at,
    href,
  };
}

/** A running email broadcast, which lives in its own table rather than in jobs_log. */
export function shapeBroadcast(c: { id: string; name: string; status: string; total: number; created_at: string; started_at?: string | null }, handled: number): ActivityItem {
  const finished = c.status === "done";
  return {
    id: `broadcast:${c.id}`,
    agent: "email",
    title: "Mr. Email",
    label: finished ? "Finished" : `Broadcast “${c.name}” — ${handled} of ${c.total}`,
    status: finished ? "done" : "running",
    percent: finished ? 100 : c.total ? Math.min(99, Math.round((handled / c.total) * 100)) : null,
    done: handled,
    total: c.total,
    startedAt: c.started_at ?? c.created_at,
    href: "/dashboard/email",
  };
}

export function elapsed(fromIso: string, now: number): string {
  const s = Math.max(0, Math.floor((now - Date.parse(fromIso)) / 1000));
  const m = Math.floor(s / 60);
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}:${String(s % 60).padStart(2, "0")}`;
}

const isActive = (i: ActivityItem) => i.status === "running" || i.status === "queued";
/** How long before the first job still going a finished one may have started and still count as the same run. */
const SAME_RUN_MS = 15 * 60_000;

/** What the progress card shows: everything still going, plus what finished as part of the same run. Finished rows
 *  stay until the card is closed or a new run starts. A job finished long ago, with nothing going, is not news. */
export function keepRun(previous: ActivityItem[], incoming: ActivityItem[]): ActivityItem[] {
  const active = incoming.filter(isActive);
  const known = new Set(previous.map((i) => i.id));
  // The last run is over and a new job has started: begin a fresh list.
  const fresh = previous.length > 0 && !previous.some(isActive) && active.some((i) => !known.has(i.id));
  const next = new Map(fresh ? [] : previous.map((i) => [i.id, i] as const));
  const since = active.length ? Math.min(...active.map((i) => Date.parse(i.startedAt))) - SAME_RUN_MS : null;
  const listed = new Set(incoming.map((i) => i.id));
  next.forEach((i, id) => { if (isActive(i) && !listed.has(id)) next.delete(id); });
  for (const i of incoming) {
    if (isActive(i) || next.has(i.id) || (since != null && Date.parse(i.startedAt) >= since)) next.set(i.id, i);
  }
  return Array.from(next.values()).sort((a, b) => a.startedAt.localeCompare(b.startedAt));
}
