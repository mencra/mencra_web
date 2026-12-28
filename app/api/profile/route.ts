import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";

const SECTIONS = ["identity", "offering", "ideal_customer", "competitors", "brand", "channels", "content_rules", "policies"] as const;
const NOT_READY = "The business profile is not switched on for this server yet.";

/** The customer's business profile (developer guide P29). PUT replaces only the sections sent. */
export async function GET() {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  const { data, error } = await supabase.from("tenant_profile").select("*").eq("tenant_id", tenantId).maybeSingle();
  if (error) { console.error("[profile] read", error.message); return NextResponse.json({ ok: false, error: NOT_READY }, { status: 503 }); }
  return NextResponse.json({ ok: true, profile: data ?? {} });
}

export async function PUT(request: NextRequest) {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const row: Record<string, unknown> = {};
  for (const k of SECTIONS) if (body?.[k] && typeof body[k] === "object" && !Array.isArray(body[k])) row[k] = body[k];
  if (!Object.keys(row).length || JSON.stringify(row).length > 50_000) return NextResponse.json({ ok: false, error: "Nothing valid to save." }, { status: 400 });
  const { error } = await supabase.from("tenant_profile").upsert({ tenant_id: tenantId, ...row, updated_at: new Date().toISOString() });
  if (error) { console.error("[profile] write", error.message); return NextResponse.json({ ok: false, error: NOT_READY }, { status: 503 }); }
  return NextResponse.json({ ok: true });
}
