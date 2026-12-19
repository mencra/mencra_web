import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { publicKey } from "@/lib/publish-signature";

/** The two values that go into a custom website's code. Neither is a secret. */
export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  return NextResponse.json({ ok: true, account: tenantId, publicKey: publicKey() });
}
