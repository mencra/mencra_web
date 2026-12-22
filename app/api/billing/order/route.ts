import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { billingCurrency, createOrder, isPaidPlan, razorpayConfigured } from "@/lib/billing";

/** Starts a payment: makes a Razorpay order for Pro or Max and returns what the checkout window needs.
 *  The amount comes from lib/billing.ts, never from the browser. */
export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  if (!razorpayConfigured()) return NextResponse.json({ ok: false, error: "Online payment is not open yet. Please email us to change your plan." }, { status: 503 });

  const { plan } = await request.json().catch(() => ({} as any));
  if (!isPaidPlan(plan)) return NextResponse.json({ ok: false, error: "Choose Pro or Max." }, { status: 400 });

  try {
    const currency = billingCurrency(request.headers.get("x-vercel-ip-country"));
    const order = await createOrder(plan, tenantId, currency);
    const admin = createAdminClient();
    const { error } = await admin.from("payments").insert({ tenant_id: tenantId, razorpay_order_id: order.id, plan, amount: order.amount, currency: order.currency });
    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true, orderId: order.id, amount: order.amount, currency: order.currency, keyId: process.env.RAZORPAY_KEY_ID, plan });
  } catch (e: any) {
    console.error("[billing] order failed:", e?.message);
    return NextResponse.json({ ok: false, error: "We could not start the payment. Please try again in a few minutes." }, { status: 502 });
  }
}
