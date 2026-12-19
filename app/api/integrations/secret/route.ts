import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { decrypt, encrypt } from "@/lib/crypto";
import { generateWebhookSecret } from "@/lib/webhook";

/** Step 1 of connecting a custom website: the signing secret, BEFORE the connection test, so the customer can put it
 *  on their site and the test can actually pass. While the site is not connected the same secret is shown again.
 *  Once it is connected it is never shown again; `rotate` replaces it. */
export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  const { rotate } = await req.json().catch(() => ({ rotate: false }));

  const { data: row } = await supabase
    .from("integrations")
    .select("id, status, encrypted_credentials")
    .eq("tenant_id", tenantId)
    .eq("type", "webhook")
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const creds = (row?.encrypted_credentials ?? {}) as { url?: string; secret?: string };

  if (creds.secret && !rotate) {
    if (row!.status === "connected") return NextResponse.json({ ok: true, connected: true, secret: null, url: creds.url ?? null });
    return NextResponse.json({ ok: true, connected: false, secret: decrypt(creds.secret), url: creds.url ?? null });
  }

  const secret = generateWebhookSecret();
  const next = { encrypted_credentials: { ...creds, secret: encrypt(secret) }, updated_at: new Date().toISOString() };
  const { error } = row
    ? await supabase.from("integrations").update(next).eq("id", row.id)
    : await supabase.from("integrations").insert({ tenant_id: tenantId, type: "webhook", status: "disconnected", ...next });
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, connected: row?.status === "connected", secret, url: creds.url ?? null });
}
