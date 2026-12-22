import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { enqueueAgentJob, type AgentJobType } from "@/lib/agent-jobs";
import { nextRuns, setupSteps, type Facts, type Job } from "@/lib/setup-steps";

/** What is set up in this workspace: for the dashboard notice and the setup checklist.
 *  POST starts the ready steps of the first round of work, or one failed step again ({retry}). Nothing here sends a
 *  message to anybody or publishes anything. */
export const dynamic = "force-dynamic";

const JOBS = ["crawler", "analyst", "audit", "leads", "boss", "keyword", "writer"] as const;
const LABEL: Record<string, string> = { crawler: "Reading your site", analyst: "Understanding your site", audit: "First website audit", leads: "First lead search", boss: "First article" };

async function state() {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return null;
  const count = (table: string) => supabase.from(table).select("tenant_id", { count: "exact", head: true }).eq("tenant_id", tenantId);
  const [tenant, pages, brain, audits, leads, articles, integrations, wa, mail, ...jobs] = await Promise.all([
    supabase.from("tenants").select("website_url, onboarded").eq("id", tenantId).maybeSingle(),
    count("site_pages"),
    count("site_profiles").eq("active", true),
    count("site_audits"),
    count("leads"),
    count("content_items").eq("type", "article"),
    // Only the kind of each connection: the stored credentials were being downloaded here on every check just to be ignored.
    supabase.from("integrations").select("type").eq("tenant_id", tenantId).eq("status", "connected"),
    supabase.from("whatsapp_sessions").select("status").eq("tenant_id", tenantId).maybeSingle(),
    // Three yes/no facts about the mailbox, not the whole credentials object.
    supabase.from("integrations").select("rt:encrypted_credentials->>refreshToken, cn:encrypted_credentials->>companyName, pa:encrypted_credentials->>postalAddress").eq("tenant_id", tenantId).eq("type", "gmail").order("updated_at", { ascending: false }).limit(1).maybeSingle(),
    // The newest job of each kind, and of its receipt only the four fields the checklist reads (the whole receipt is up to 8 KB).
    ...JOBS.map((agent) => supabase.from("jobs_log").select("status, created_at, progress:detail->progress, message:detail->>message, note:detail->>note, reason:detail->>reason").eq("tenant_id", tenantId).eq("agent", agent).order("created_at", { ascending: false }).limit(1).maybeSingle()),
  ]);
  // When the website was first read: the list stays open for the first two days, then starts folded.
  const first = await supabase.from("jobs_log").select("created_at").eq("tenant_id", tenantId).eq("agent", "crawler").order("created_at", { ascending: true }).limit(1).maybeSingle();
  // A failed read is not the same as "not connected": say nothing rather than something wrong.
  if (tenant.error || integrations.error) return { supabase, tenantId, unknown: true as const };

  const job = (row: any): Job => {
    if (!row) return null;
    return { status: row.status, at: row.progress?.at ?? row.created_at, message: row.message ?? row.note ?? row.reason ?? null };
  };
  const rows = integrations.data ?? [];
  const has = (type: string) => rows.some((r) => r.type === type);
  const mailbox = { refreshToken: (mail.data as any)?.rt, companyName: (mail.data as any)?.cn, postalAddress: (mail.data as any)?.pa } as Record<string, unknown>;
  const facts: Facts = {
    website: !!tenant.data?.website_url,
    pages: pages.count ?? 0,
    understood: (brain.count ?? 0) > 0,
    audits: audits.count ?? 0,
    leads: leads.count ?? 0,
    articles: articles.count ?? 0,
    publishing: has("wordpress") || has("webhook"),
    whatsapp: wa.data?.status === "connected",
    email: !!(mailbox.refreshToken && mailbox.companyName && mailbox.postalAddress),
    google: has("google"),
    jobs: Object.fromEntries(JOBS.map((a, i) => [a, job(jobs[i]?.data)])) as Facts["jobs"],
  };
  return { supabase, tenantId, unknown: false as const, since: (first.data?.created_at as string | undefined) ?? null, onboarded: tenant.data?.onboarded === true, website: (tenant.data?.website_url as string | null) || null, facts };
}

export async function GET() {
  const s = await state();
  if (!s) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  if (s.unknown) return NextResponse.json({ ok: false, error: "Could not read your setup." }, { status: 500 });
  return NextResponse.json({ ok: true, website: s.website, onboarded: s.onboarded, understood: s.facts.understood, publishing: s.facts.publishing, since: s.since, steps: setupSteps(s.facts) });
}

export async function POST(req: NextRequest) {
  const s = await state();
  if (!s) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  if (s.unknown) return NextResponse.json({ ok: false, error: "Could not read your setup." }, { status: 500 });
  const { retry } = await req.json().catch(() => ({ retry: null }));
  const steps = setupSteps(s.facts);
  // A retry only for a step that really has a problem, so this cannot be used to start jobs over and over.
  const types = retry ? steps.flatMap((x) => (x.state === "problem" && x.run === retry ? [x.run!] : [])) : nextRuns(steps);
  // Full quality: every page is read and audited. Only the first article is limited to one.
  const SIZE: Record<string, Record<string, number>> = { boss: { count: 1 } };
  const results = await Promise.all(types.map((t) => enqueueAgentJob(t as AgentJobType, s.tenantId, { taskLabel: LABEL[t], setup: true, ...SIZE[t] })));
  const failed = results.find((r) => !r.ok);
  return NextResponse.json({ ok: !failed, started: types.filter((_, i) => results[i].ok), error: failed && !failed.ok ? failed.error : undefined });
}
