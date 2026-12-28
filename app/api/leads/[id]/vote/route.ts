import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";

/** The owner's thumbs up or down on a lead (developer guide P29). Uses the member's own session, so row security applies. */
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (body?.vote !== "up" && body?.vote !== "down") return NextResponse.json({ ok: false, error: "Choose up or down." }, { status: 400 });
  const { data: lead } = await supabase.from("leads").select("id").eq("id", params.id).eq("tenant_id", tenantId).maybeSingle();
  if (!lead) return NextResponse.json({ ok: false, error: "Lead not found." }, { status: 404 });
  const reason = typeof body.reason === "string" ? body.reason.slice(0, 300) : null;
  const { error } = await supabase.from("lead_feedback").upsert({ tenant_id: tenantId, lead_id: params.id, vote: body.vote, reason }, { onConflict: "tenant_id,lead_id" });
  if (error) { console.error("[lead-vote]", error.message); return NextResponse.json({ ok: false, error: "Lead ratings are not switched on for this server yet." }, { status: 503 }); }
  return NextResponse.json({ ok: true });
}
