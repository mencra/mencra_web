/** What is working in the background right now, shaped for the panel at the bottom of the dashboard.
 *  Pure. Every number is the worker's own (jobs_log.detail.progress); a job that has not reported a
 *  count has no percentage, never an invented one. */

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
      status === "failed" ? String(row.message ?? "Could not finish").slice(0, 140)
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

/** What the panel shows: everything still going, plus what it watched finish a moment ago. A job
 *  that was already finished when the page opened is not news and is not shown. */
export function mergeActivity(
  previous: Map<string, { item: ActivityItem; finishedAt: number | null }>,
  incoming: ActivityItem[],
  now: number,
  keepMs = 12_000
): Map<string, { item: ActivityItem; finishedAt: number | null }> {
  const next = new Map<string, { item: ActivityItem; finishedAt: number | null }>();
  for (const item of incoming) {
    const before = previous.get(item.id);
    const finished = item.status === "done" || item.status === "failed";
    if (!finished) next.set(item.id, { item, finishedAt: null });
    else if (before) {
      const finishedAt = before.finishedAt ?? now;
      // A failure stays a minute: it is the one thing a person has to read.
      if (now - finishedAt < (item.status === "failed" ? 60_000 : keepMs)) next.set(item.id, { item, finishedAt });
    }
  }
  return next;
}
