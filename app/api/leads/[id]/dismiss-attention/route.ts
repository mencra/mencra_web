import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { createAdminClient } from "@/lib/supabase/admin";

/** Clear a "Needs you" item the owner has seen (developer guide P4, P25). */
export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  if (!/^[0-9a-f-]{36}$/i.test(params.id)) return NextResponse.json({ ok: false, error: "Lead not found." }, { status: 404 });
  const { error } = await createAdminClient().from("leads")
    .update({ needs_attention: false, needs_attention_reason: null, updated_at: new Date().toISOString() })
    .eq("id", params.id).eq("tenant_id", tenantId);
  if (error) { console.error("[dismiss-attention]", error.message); return NextResponse.json({ ok: false, error: "Could not dismiss it. Try again." }, { status: 500 }); }
  return NextResponse.json({ ok: true });
}
