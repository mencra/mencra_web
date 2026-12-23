import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { entitlement, periodStartMs } from "@/lib/plan-limits";
import { emailFirstTimerIds } from "@/lib/email/lead-send";

/** What the plan has been used for in its month (the trial: in its 7 days), against the plan's monthly number, the same numbers the
 *  agent server enforces (lib/plan-limits.ts). Counted here from the database, so the page never promises room the server refuses.
 *  The tenant comes from the signed-in session; the counts use the service role only because some tables have no member read rule. */
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = await createClient();
    const tenantId = await getCurrentTenantId(supabase);
    if (!tenantId) return NextResponse.json({ ok: false, error: "No workspace yet." }, { status: 401 });
    const admin = createAdminClient();

    let t: any = await admin.from("tenants").select("plan, plan_until, created_at").eq("id", tenantId).maybeSingle();
    if (t.error) t = await admin.from("tenants").select("plan, created_at").eq("id", tenantId).maybeSingle();
    const row = t.data as any;
    const ent = entitlement(row?.plan, row?.created_at);
    const since = new Date(periodStartMs(row?.plan, row?.created_at, row?.plan_until)).toISOString();

    const jobs = (agent: string) => admin.from("jobs_log").select("id", { count: "exact", head: true }).eq("tenant_id", tenantId).eq("agent", agent)
      .gte("created_at", since).or("detail->>attempt.is.null,detail->>attempt.eq.1").not("status", "in", "(error,skipped)");
    const [writer, keyword, audit, leads, wa] = await Promise.all([
      jobs("writer"), jobs("keyword"), jobs("audit"),
      // Leads the team found: one typed in by hand is not "found" and does not use the plan's number (the server counts it the same way).
      admin.from("leads").select("id", { count: "exact", head: true }).eq("tenant_id", tenantId).or("source.is.null,source.neq.manual").gte("created_at", since),
      admin.from("wa_outbound_queue").select("id", { count: "exact", head: true }).eq("tenant_id", tenantId).eq("status", "sent").gte("updated_at", since),
    ]);

    const emailNew = await emailFirstTimerIds(admin, tenantId, since).catch(() => null);
    const m = ent.monthly;
    const usage = [
      { agent: "leads", label: "New leads found", used: leads.count ?? 0, cap: m.leads, ok: !leads.error },
      { agent: "whatsapp", label: "First WhatsApp messages", used: wa.count ?? 0, cap: m.whatsappNew, ok: !wa.error },
      { agent: "email", label: "First emails", used: emailNew?.length ?? 0, cap: m.emailNew, ok: emailNew !== null },
      { agent: "writer", label: "Articles written", used: writer.count ?? 0, cap: m.articles, ok: !writer.error },
      { agent: "keyword", label: "Keyword research", used: keyword.count ?? 0, cap: m.keywords, ok: !keyword.error },
      { agent: "audit", label: "Website audits", used: audit.count ?? 0, cap: m.audits, ok: !audit.error },
    ].filter((u) => u.ok).map(({ ok, ...u }) => u);

    return NextResponse.json({ ok: true, period: ent.tier === "trial" ? "trial" : "month", since, usage });
  } catch (e: any) {
    console.error("[api/account/usage] unexpected error:", e?.message ?? e);
    return NextResponse.json({ ok: false, error: "Usage unavailable." }, { status: 500 });
  }
}
