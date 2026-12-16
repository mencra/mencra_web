import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { emailError } from "./errors";

/** The shape every signed-in email route shares: the tenant comes from the session, never from the
 *  request, and every query below it must filter on that tenant. */
export async function withTenant(run: (admin: ReturnType<typeof createAdminClient>, tenantId: string) => Promise<NextResponse>): Promise<NextResponse> {
  const tenantId = await getCurrentTenantId(await createClient());
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  try {
    return await run(createAdminClient(), tenantId);
  } catch (e) {
    return emailError(e);
  }
}

export const good = (data: Record<string, unknown> = {}) => NextResponse.json({ ok: true, ...data });
export const bad = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });
export const isUuid = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
