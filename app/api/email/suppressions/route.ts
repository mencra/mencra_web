import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { listSuppressions, normalizeEmail, suppress, unsuppress, type SuppressionReason } from "@/lib/email/suppression";

/** The owner's view of the "do not email" list. The tenant comes from the session, never from the
 *  request; the service-role client is needed because the table accepts no browser writes. */

const REASONS: SuppressionReason[] = ["manual", "bounce", "complaint"];

async function tenant() {
  return getCurrentTenantId(await createClient());
}
const notSignedIn = () => NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
const bad = (error: string) => NextResponse.json({ ok: false, error }, { status: 400 });

function failed(e: any) {
  const msg = String(e?.message ?? "");
  const missing = /email_suppressions/.test(msg) && /does not exist|schema cache|not find/i.test(msg);
  return NextResponse.json({ ok: false, error: missing ? "Database migration 046 has not been applied yet." : msg || "Something went wrong." }, { status: 500 });
}

export async function GET() {
  const tenantId = await tenant();
  if (!tenantId) return notSignedIn();
  try {
    return NextResponse.json({ ok: true, ...(await listSuppressions(createAdminClient(), tenantId)) });
  } catch (e) {
    return failed(e);
  }
}

export async function POST(request: NextRequest) {
  const tenantId = await tenant();
  if (!tenantId) return notSignedIn();
  const body = await request.json().catch(() => ({}));
  const email = normalizeEmail(body?.email);
  if (!email) return bad("Enter a valid email address.");
  const reason = REASONS.includes(body?.reason) ? (body.reason as SuppressionReason) : "manual";
  try {
    await suppress(createAdminClient(), tenantId, email, reason);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return failed(e);
  }
}

export async function DELETE(request: NextRequest) {
  const tenantId = await tenant();
  if (!tenantId) return notSignedIn();
  const email = normalizeEmail(request.nextUrl.searchParams.get("email"));
  if (!email) return bad("Enter a valid email address.");
  try {
    const removed = await unsuppress(createAdminClient(), tenantId, email);
    return removed ? NextResponse.json({ ok: true }) : bad("This can't be removed: the person asked to stop themselves.");
  } catch (e) {
    return failed(e);
  }
}
