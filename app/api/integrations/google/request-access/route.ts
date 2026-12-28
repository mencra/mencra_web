import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { createAdminClient } from "@/lib/supabase/admin";

/** Developer guide P1: save the Google address the owner must add as a test user. */
export async function POST(req: NextRequest) {
  const tenantId = await getCurrentTenantId(await createClient());
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  const email = String((await req.json().catch(() => null))?.email ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    return NextResponse.json({ ok: false, error: "Enter the Google email you want to connect." }, { status: 400 });
  }
  const { error } = await createAdminClient().from("google_access_requests").upsert({ tenant_id: tenantId, google_email: email });
  if (error) { console.error("[google-access]", error.message); return NextResponse.json({ ok: false, error: "Could not save the request." }, { status: 503 }); }
  return NextResponse.json({ ok: true });
}
