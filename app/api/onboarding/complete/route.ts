import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";

/** Marks the onboarding wizard finished. */
export async function POST(request: Request) {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) {
    return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  }

  const { niche, toneProfile, icpProfile } = await request.json().catch(() => ({} as Record<string, unknown>));

  // The website is NOT taken from here: it is saved only by a step that proves it is theirs (/api/integrations or
  // /api/site/verify), which also starts reading it.
  const { error: tenantErr } = await supabase
    .from("tenants")
    .update({
      onboarded: true, // DB is the source of truth now — not just local browser state
      ...(niche ? { niche } : {}),
      ...(toneProfile ? { tone_profile: toneProfile } : {}),
      ...(icpProfile ? { icp_profile: icpProfile } : {}),
    })
    .eq("id", tenantId);

  if (tenantErr) {
    return NextResponse.json({ ok: false, error: tenantErr.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true, tenantId });
}
