import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { applyPayment, verifyWebhookSignature } from "@/lib/billing";

export const dynamic = "force-dynamic";

/** Razorpay tells us a payment was captured, even if the customer closed the browser before it came back. Signed over the raw body. */
export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (!verifyWebhookSignature(raw, request.headers.get("x-razorpay-signature") || "")) return NextResponse.json({ ok: false }, { status: 400 });

  let event: any;
  try { event = JSON.parse(raw); } catch { return NextResponse.json({ ok: false }, { status: 400 }); }

  if (event?.event === "payment.captured" || event?.event === "order.paid") {
    const p = event?.payload?.payment?.entity;
    if (p?.id && p?.order_id) {
      const r = await applyPayment(createAdminClient(), p.order_id, p.id);
      // A failure answers 500 so Razorpay tries again.
      if (!r.ok && r.error !== "Unknown order.") return NextResponse.json({ ok: false }, { status: 500 });
    }
  }
  return NextResponse.json({ ok: true });
}
