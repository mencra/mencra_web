import { publicError } from "@/lib/public-error";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { createAdminClient } from "@/lib/supabase/admin";
import { billingCurrency, pricesFor, razorpayConfigured } from "@/lib/billing";

/** The account's plan and what is left of its trial.
 *
 *  This route cannot GRANT a plan: only the payment webhook (/api/billing/...) or the owner does,
 *  with the service role. Cancelling is the one change a customer makes here.
 */

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });

  // plan_until comes from migration 051; before it is applied the plan still loads, just without an end date.
  let q: any = await supabase.from("tenants").select("plan, plan_until, subscription_status, daily_cap_overrides, created_at").eq("id", tenantId).single();
  if (q.error) q = await supabase.from("tenants").select("plan, plan_until, daily_cap_overrides, created_at").eq("id", tenantId).single();
  if (q.error) q = await supabase.from("tenants").select("plan, daily_cap_overrides, created_at").eq("id", tenantId).single();
  const { data, error } = q;
  if (error) {
    // Migration 009 not applied yet — say so rather than reporting a plan that isn't stored.
    return NextResponse.json({ ok: true, plan: null, needsMigration: /plan|column/i.test(error.message) });
  }
  let plan = (data as any)?.plan ?? "free";
  const until: string | null = (data as any)?.plan_until ?? null;
  // A paid plan whose 30 days are over stops here at once (the daily job in vercel.json also sweeps).
  if ((plan === "starter" || plan === "growth") && until && Date.parse(until) < Date.now()) {
    await createAdminClient().from("tenants").update({ plan: "free", plan_until: null }).eq("id", tenantId);
    plan = "free";
  }
  return NextResponse.json({ ok: true, plan, planUntil: plan === "free" ? null : until, renews: plan !== "free" && (data as any)?.subscription_status === "active", pay: { enabled: razorpayConfigured(), currency: billingCurrency(request.headers.get("x-vercel-ip-country")), prices: await pricesFor(billingCurrency(request.headers.get("x-vercel-ip-country"))) }, createdAt: (data as any)?.created_at ?? null, overrides: (data as any)?.daily_cap_overrides ?? {} });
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
  if (error) return NextResponse.json({ ok: false, error: publicError(error.message) }, { status: 500 });

  return NextResponse.json({ ok: true, plan });
}
