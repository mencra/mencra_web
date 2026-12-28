import { publicError } from "@/lib/public-error";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { googleConfigured } from "@/lib/google";
import { deleteMailbox, loadMailbox, saveMailbox } from "@/lib/email/mailbox";
import { oneLine } from "@/lib/email/mime";

/** The Email card on the Connect page. The token never leaves the server. */

async function signedIn() {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  return { supabase, tenantId };
}

const notSignedIn = () => NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
const failed = (e: any) => NextResponse.json({ ok: false, error: publicError(e?.message) ?? "Something went wrong." }, { status: 500 });

export async function GET() {
  const { supabase, tenantId } = await signedIn();
  if (!tenantId) return notSignedIn();
  try {
    const box = await loadMailbox(supabase, tenantId);
    return NextResponse.json({
      ok: true,
      configured: googleConfigured(),
      connected: !!box,
      email: box?.email ?? null,
      senderName: box?.senderName ?? null,
      companyName: box?.companyName ?? null,
      postalAddress: box?.postalAddress ?? null,
      lastTestAt: box?.lastTestAt ?? null,
    });
  } catch (e) {
    return failed(e);
  }
}

export async function PATCH(request: NextRequest) {
  const { supabase, tenantId } = await signedIn();
  if (!tenantId) return notSignedIn();
  try {
    const box = await loadMailbox(supabase, tenantId);
    if (!box) return NextResponse.json({ ok: false, error: "Email is not connected." }, { status: 400 });
    const body = await request.json().catch(() => ({}));
    // Only the fields that were sent change; "" clears one.
    const field = (v: unknown, current: string | null | undefined, max: number) =>
      v === undefined ? current ?? null : oneLine(String(v ?? "")).slice(0, max) || null;
    await saveMailbox(supabase, tenantId, {
      ...box,
      senderName: field(body?.senderName, box.senderName, 80),
      companyName: field(body?.companyName, box.companyName, 120),
      postalAddress: field(body?.postalAddress, box.postalAddress, 200),
    });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return failed(e);
  }
}

export async function DELETE() {
  const { supabase, tenantId } = await signedIn();
  if (!tenantId) return notSignedIn();
  try {
    await deleteMailbox(supabase, tenantId);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return failed(e);
  }
}
