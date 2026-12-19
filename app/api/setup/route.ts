import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { enqueueAgentJob } from "@/lib/agent-jobs";

/** What is set up in this workspace, for the notice on the dashboard.
 *  POST starts the first round of work once the team has understood the website: the lead search,
 *  only if it has never run. Nothing here sends a message to anybody or publishes anything. */
export const dynamic = "force-dynamic";

async function state() {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return null;
  const [tenant, brain, publishing] = await Promise.all([
    supabase.from("tenants").select("website_url, onboarded").eq("id", tenantId).maybeSingle(),
    supabase.from("site_profiles").select("tenant_id", { count: "exact", head: true }).eq("tenant_id", tenantId).eq("active", true),
    supabase.from("integrations").select("id", { count: "exact", head: true }).eq("tenant_id", tenantId).eq("status", "connected").in("type", ["wordpress", "webhook"]),
  ]);
  // A failed read is not the same as "not connected": say nothing rather than something wrong.
  if (tenant.error || publishing.error) return { supabase, tenantId, unknown: true as const };
  return { supabase, tenantId, unknown: false as const, website: (tenant.data?.website_url as string | null) || null, onboarded: tenant.data?.onboarded === true, understood: (brain.count ?? 0) > 0, publishing: (publishing.count ?? 0) > 0 };
}

export async function GET() {
  const s = await state();
  if (!s) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  if (s.unknown) return NextResponse.json({ ok: false, error: "Could not read your setup." }, { status: 500 });
  return NextResponse.json({ ok: true, website: s.website, onboarded: s.onboarded, understood: s.understood, publishing: s.publishing });
}

export async function POST() {
  const s = await state();
  if (!s) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  if (s.unknown || !s.website || !s.understood) return NextResponse.json({ ok: true, started: [] });
  const started: string[] = [];
  // The first audit is queued by Mr. Brain itself (agent-server/src/agents/analyst.ts).
  for (const [type, label] of [["leads", "First lead search"]] as const) {
    const { count, error } = await s.supabase.from("jobs_log").select("id", { count: "exact", head: true }).eq("tenant_id", s.tenantId).eq("agent", type);
    if (error || count) continue;
    if ((await enqueueAgentJob(type, s.tenantId, { taskLabel: label })).ok) started.push(type);
  }
  return NextResponse.json({ ok: true, started });
}
