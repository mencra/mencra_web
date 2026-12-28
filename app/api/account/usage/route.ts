import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { planUsage } from "@/lib/plan-usage";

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

    const { period, since, usage } = await planUsage(admin, tenantId);
    return NextResponse.json({ ok: true, period, since, usage });
  } catch (e: any) {
    console.error("[api/account/usage] unexpected error:", e?.message ?? e);
    return NextResponse.json({ ok: false, error: "Usage unavailable." }, { status: 500 });
  }
}
