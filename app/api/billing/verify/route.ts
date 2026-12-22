import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { applyPayment, verifyPaymentSignature } from "@/lib/billing";

/** The checkout window calls this when the customer has paid. The signature proves Razorpay made the ids; applyPayment then asks
 *  Razorpay itself whether the money was captured before it switches the plan on. */
export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });

  const b = await request.json().catch(() => ({} as any));
  const orderId = String(b.razorpay_order_id || ""), paymentId = String(b.razorpay_payment_id || ""), signature = String(b.razorpay_signature || "");
  if (!verifyPaymentSignature(orderId, paymentId, signature)) return NextResponse.json({ ok: false, error: "Payment could not be confirmed." }, { status: 400 });

  const admin = createAdminClient();
  // The order must belong to the signed-in account.
  const { data: own } = await admin.from("payments").select("tenant_id").eq("razorpay_order_id", orderId).maybeSingle();
  if (!own || own.tenant_id !== tenantId) return NextResponse.json({ ok: false, error: "Payment could not be confirmed." }, { status: 400 });

  const r = await applyPayment(admin, orderId, paymentId);
  if (!r.ok) return NextResponse.json({ ok: false, error: "We could not confirm the payment yet. If money was taken, your plan will switch on within a few minutes, or email us." }, { status: 202 });
  return NextResponse.json({ ok: true, plan: r.plan });
}
