import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { applySubscriptionCharge, billingCurrency, createSubscription, fetchSubscription, isPaidPlan, razorpayConfigured, verifySubscriptionSignature } from "@/lib/billing";

/** POST {plan}: makes a monthly subscription and returns its id for the checkout window.
 *  POST {razorpay_payment_id, razorpay_subscription_id, razorpay_signature}: the window's "paid" callback; checks the signature and
 *  asks Razorpay for the subscription before it switches the plan on (the webhook does the same for renewals). */
export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  if (!razorpayConfigured()) return NextResponse.json({ ok: false, error: "Online payment is not open yet. Please email us to change your plan." }, { status: 503 });
  const admin = createAdminClient();
  const b = await request.json().catch(() => ({} as any));

  if (b.razorpay_subscription_id) {
    const paymentId = String(b.razorpay_payment_id || ""), subId = String(b.razorpay_subscription_id || "");
    if (!verifySubscriptionSignature(paymentId, subId, String(b.razorpay_signature || ""))) return NextResponse.json({ ok: false, error: "Payment could not be confirmed." }, { status: 400 });
    const sub = await fetchSubscription(subId);
    if (!sub || sub.notes?.tenantId !== tenantId) return NextResponse.json({ ok: false, error: "Payment could not be confirmed." }, { status: 400 });
    const pay = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, { headers: { Authorization: "Basic " + Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64") }, cache: "no-store" }).then((r) => r.json()).catch(() => null);
    if (pay?.id && (pay.status === "captured" || pay.status === "authorized") && (sub.status === "active" || sub.status === "authenticated")) {
      const r = await applySubscriptionCharge(admin, sub, pay);
      if (r.ok) return NextResponse.json({ ok: true, plan: sub.notes.plan });
    }
    return NextResponse.json({ ok: false, error: "We could not confirm the payment yet. If money was taken, your plan switches on within a few minutes, or email us." }, { status: 202 });
  }

  if (!isPaidPlan(b.plan)) return NextResponse.json({ ok: false, error: "Choose Pro or Max." }, { status: 400 });
  try {
    const currency = billingCurrency(request.headers.get("x-vercel-ip-country"));
    const sub = await createSubscription(admin, b.plan, tenantId, currency);
    return NextResponse.json({ ok: true, subscriptionId: sub.id, keyId: process.env.RAZORPAY_KEY_ID, plan: b.plan });
  } catch (e: any) {
    console.error("[billing] subscription failed:", e?.message);
    // The account may not have recurring payments enabled for this currency: the page falls back to a one-month payment.
    return NextResponse.json({ ok: false, fallback: true, error: "We could not start the monthly plan." }, { status: 502 });
  }
}
