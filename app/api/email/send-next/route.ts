import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { emailError } from "@/lib/email/errors";
import { sendNext } from "@/lib/email/outbound";
import { publicBaseUrl } from "@/lib/email/unsubscribe";

/** The owner's "Send to the next lead now": one real email, with every safety check. */
export async function POST(request: NextRequest) {
  const tenantId = await getCurrentTenantId(await createClient());
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  try {
    const r = await sendNext(createAdminClient(), tenantId, { manual: true, baseUrl: publicBaseUrl(request.nextUrl.origin) });
    return r.kind === "sent"
      ? NextResponse.json({ ok: true, to: r.to, subject: r.subject })
      : NextResponse.json({ ok: false, error: r.reason }, { status: 409 });
  } catch (e) {
    return emailError(e);
  }
}
