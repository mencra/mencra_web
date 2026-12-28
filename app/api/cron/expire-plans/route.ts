import { publicError } from "@/lib/public-error";
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/** Once a day (vercel.json): accounts whose 30 days are over go back to no plan. Vercel sends CRON_SECRET as a bearer token. */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ ok: false }, { status: 401 });
  const { data, error } = await createAdminClient().from("tenants").update({ plan: "free", plan_until: null })
    .in("plan", ["starter", "growth"]).not("plan_until", "is", null).lt("plan_until", new Date().toISOString()).select("id");
  if (error) return NextResponse.json({ ok: false, error: publicError(error.message) }, { status: 500 });
  return NextResponse.json({ ok: true, expired: data?.length ?? 0 });
}
