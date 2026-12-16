import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { shapeBroadcast, shapeJob, type ActivityItem, type JobRow } from "@/lib/activity";

/** Every agent's background work, for the panel at the bottom of the dashboard. Polled, so it reads
 *  only the small `progress` part of each row, never the whole receipt. */

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });

  const now = Date.now();
  const since = new Date(now - 3 * 3_600_000).toISOString();
  const [jobs, broadcasts] = await Promise.all([
    supabase
      .from("jobs_log")
      .select("id, agent, action, status, created_at, progress:detail->progress, message:detail->>message")
      .eq("tenant_id", tenantId)
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(30),
    supabase.from("email_campaigns").select("id, name, status, total, created_at, started_at").eq("tenant_id", tenantId).in("status", ["sending", "done"]).order("created_at", { ascending: false }).limit(3),
  ]);
  if (jobs.error) return NextResponse.json({ ok: false, error: jobs.error.message }, { status: 500 });

  const items: ActivityItem[] = ((jobs.data ?? []) as unknown as JobRow[]).map((r) => shapeJob(r, now)).filter(Boolean) as ActivityItem[];
  // The email tables may not exist yet; that must not hide everyone else's work.
  for (const c of broadcasts.data ?? []) {
    const { count } = await supabase.from("email_campaign_recipients").select("lead_id", { count: "exact", head: true }).eq("campaign_id", c.id).neq("status", "pending");
    items.push(shapeBroadcast(c as any, count ?? 0));
  }
  return NextResponse.json({ ok: true, items });
}
