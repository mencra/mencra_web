/** The first round of work for a new website, in order, with what each step needs. Pure: the facts come from
 *  /api/setup. Reading and understanding go first; audit, leads and the article then run together; the rest need the customer. */

import { plainError } from "./plain-error";

export type StepState = "done" | "running" | "waiting" | "next" | "problem" | "you";
export type Job = { status: string; at: string; message?: string | null } | null;
export type Facts = {
  website: boolean; pages: number; understood: boolean; audits: number; leads: number; articles: number;
  publishing: boolean; whatsapp: boolean; email: boolean; google: boolean;
  jobs: Record<"crawler" | "analyst" | "audit" | "leads" | "boss" | "keyword" | "writer", Job>;
};
export type Step = { id: string; title: string; state: StepState; note: string; href?: string; run?: string };

/** A running job that has said nothing for this long has died, usually because the server restarted. */
const STALL_MS = 12 * 60_000;

const active = (j: Job, now: number) => !!j && (j.status === "running" || j.status === "queued") && now - Date.parse(j.at) < STALL_MS;
const broke = (j: Job, now: number) =>
  !j ? null
  : j.status === "error" || j.status === "skipped" ? plainError(j.message)
  : (j.status === "running" || j.status === "queued") && !active(j, now) ? "It stopped before finishing."
  : null;

export function setupSteps(f: Facts, now = Date.now()): Step[] {
  const steps: Step[] = [{ id: "website", title: "Website connected", state: f.website ? "done" : "you", note: f.website ? "Verified as yours." : "Connect it to start everything else.", href: "/onboarding" }];

  /** A step a job does: done when its result exists; blocked until `needs` is done. */
  const auto = (id: string, title: string, jobs: Job[], done: boolean, needs: boolean, waitFor: string, run: string, href: string, ok: string, empty: string) => {
    const job = jobs.find((j) => active(j, now)) ?? jobs.find(Boolean) ?? null;
    const failed = broke(job, now);
    const s: Step =
      jobs.some((j) => active(j, now)) ? { id, title, state: "running", note: "Working on it now.", href }
      : done ? { id, title, state: "done", note: ok, href }
      : !needs ? { id, title, state: "waiting", note: waitFor }
      : failed ? { id, title, state: "problem", note: failed, href, run }
      : job ? { id, title, state: "problem", note: job.message ? plainError(job.message) : empty, href, run }
      : { id, title, state: "next", note: "Starts by itself.", run };
    steps.push(s);
  };

  const j = f.jobs;
  // The analyst queues the audit itself as it finishes, so nothing below starts while it is still running.
  const known = f.understood && !active(j.analyst, now);
  auto("read", "Read your website", [j.crawler], f.pages > 0, f.website, "Waits for your website.", "crawler", "/dashboard/site-brain", `${f.pages} page(s) read.`, "No page could be read.");
  auto("brain", "Understand your business", [j.analyst], f.understood, f.pages > 0 && !active(j.crawler, now), "Waits for the website to be read.", "analyst", "/dashboard/site-brain", "Your business profile is ready.", "It could not build a profile from those pages.");
  // The analyst queues the first audit itself the moment it finishes; asking for one too would only make a second, refused run.
  const handedOver = j.analyst?.status === "success" && now - Date.parse(j.analyst.at) < 2 * 60_000;
  auto("audit", "Audit your website", [j.audit], f.audits > 0, known && !handedOver, "Waits until your business is understood.", "audit", "/dashboard/audit", "The report is ready.", "No report was produced.");
  auto("leads", "Find leads", [j.leads], f.leads > 0, known, "Waits until your business is understood.", "leads", "/dashboard/leads", `${f.leads} lead(s) found.`, "No lead was found. Open Leads to check who you sell to.");
  auto("article", "Write your first article", [j.writer, j.keyword, j.boss], f.articles > 0, known, "Waits until your business is understood.", "boss", "/dashboard/approvals", "Waiting in Approvals for you.", "No article was written.");

  const mine = (id: string, title: string, done: boolean, ok: string, todo: string, href: string) =>
    steps.push({ id, title, state: done ? "done" : "you", note: done ? ok : todo, href });
  mine("publishing", "Publish articles to your website", f.publishing, "Connected.", "Connect WordPress or your custom site. Until then you copy articles yourself.", "/dashboard/connect");
  mine("whatsapp", "Link WhatsApp", f.whatsapp, "Linked. Nothing is sent until you switch messaging on.", "Needed to message leads and answer them.", "/dashboard/whatsapp");
  mine("email", "Set up email", f.email, "Gmail and company details are in.", "Needs Gmail, your company name and address.", "/dashboard/email");
  mine("google", "Connect Google (optional)", f.google, "Connected.", "Shows which searches bring visitors.", "/dashboard/connect");
  return steps;
}

/** The jobs to start now: every step that is ready and was never tried. */
export function nextRuns(steps: Step[]): string[] {
  return steps.flatMap((s) => (s.state === "next" && s.run ? [s.run] : []));
}
