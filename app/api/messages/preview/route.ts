import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { callWhatsapp } from "@/lib/whatsapp-proxy";

/** The exact first message the next lead would get (developer guide P3). Reads only; sends nothing. */
export async function POST(req: NextRequest) {
  const tenantId = await getCurrentTenantId(await createClient());
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const r = await callWhatsapp(tenantId, "preview", { method: "POST", body: { skip: Math.max(0, Number(body?.skip) || 0) } });
  return NextResponse.json(r, { status: r.ok ? 200 : r.status ?? 500 });
}
