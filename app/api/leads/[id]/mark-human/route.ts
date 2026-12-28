import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { createAdminClient } from "@/lib/supabase/admin";

/** The owner says a person wrote what looked automatic (developer guide P4): count it as a reply. */
export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const tenantId = await getCurrentTenantId(await createClient());
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  const admin = createAdminClient();
  const now = new Date().toISOString();
  const { data: lead } = await admin.from("leads").select("stage").eq("id", params.id).eq("tenant_id", tenantId).maybeSingle();
  if (!lead) return NextResponse.json({ ok: false, error: "Lead not found." }, { status: 404 });
  const patch: Record<string, unknown> = { replied_at: now, updated_at: now };
  if (["approved", "queued", "contacted", "delivered", "read", "lost"].includes(String((lead as any).stage))) patch.stage = "replied";
  const { error } = await admin.from("leads").update(patch).eq("id", params.id).eq("tenant_id", tenantId);
  if (error) { console.error("[mark-human]", error.message); return NextResponse.json({ ok: false, error: "Could not update it. Try again." }, { status: 500 }); }
  // Before migration 056 there is no column; the lead is still counted as replied.
  await admin.from("outreach_messages").update({ is_auto: false }).eq("lead_id", params.id).eq("tenant_id", tenantId).eq("direction", "in");
  return NextResponse.json({ ok: true });
}
