import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { publicKey } from "@/lib/publish-signature";

/** The two values that go into a custom website's code (neither is a secret), and the connection log. */
export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  const { data: row } = await supabase.from("integrations").select("encrypted_credentials").eq("tenant_id", tenantId).eq("type", "webhook")
    .order("updated_at", { ascending: false }).limit(1).maybeSingle();
  const log = (row?.encrypted_credentials as { log?: unknown[] } | null)?.log ?? [];
  return NextResponse.json({ ok: true, account: tenantId, publicKey: publicKey(), log });
}
