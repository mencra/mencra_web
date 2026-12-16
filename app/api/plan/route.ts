import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";

/** The account's plan and what is left of its trial.
 *
 *  No payment provider is connected yet, so this route cannot GRANT a plan: the owner switches a
 *  paying customer on (supabase/migrations/050_plan_guard.sql has the line). When a provider is
 *  added, its webhook grants plans with the service role. Cancelling is the one change a customer
 *  makes here.
 */

export async function GET() {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });

  const { data, error } = await supabase.from("tenants").select("plan, daily_cap_overrides, created_at").eq("id", tenantId).single();
  if (error) {
    // Migration 009 not applied yet — say so rather than reporting a plan that isn't stored.
    return NextResponse.json({ ok: true, plan: null, needsMigration: /plan|column/i.test(error.message) });
  }
  return NextResponse.json({ ok: true, plan: (data as any)?.plan ?? "free", createdAt: (data as any)?.created_at ?? null, overrides: (data as any)?.daily_cap_overrides ?? {} });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });

  const { plan } = await request.json().catch(() => ({} as any));
  if (plan !== "free") {
    return NextResponse.json({ ok: false, error: "A plan is switched on after payment. Email us to upgrade." }, { status: 403 });
  }

  const { error } = await supabase.from("tenants").update({ plan }).eq("id", tenantId);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true, plan });
}
