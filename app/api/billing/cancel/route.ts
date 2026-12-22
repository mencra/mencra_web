import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { cancelSubscription } from "@/lib/billing";

/** Stops renewal. The plan stays on until the month already paid for ends. */
export async function POST() {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  const admin = createAdminClient();
  const { data } = await admin.from("tenants").select("razorpay_subscription_id").eq("id", tenantId).maybeSingle();
  const id = (data as any)?.razorpay_subscription_id;
  if (!id) return NextResponse.json({ ok: false, error: "There is no monthly plan to stop." }, { status: 400 });
  if (!(await cancelSubscription(id))) return NextResponse.json({ ok: false, error: "We could not stop it. Please email us." }, { status: 502 });
  await admin.from("tenants").update({ subscription_status: "cancelled" }).eq("id", tenantId);
  return NextResponse.json({ ok: true });
}
