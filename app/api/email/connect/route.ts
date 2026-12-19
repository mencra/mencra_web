import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { googleConfigured, redirectUri } from "@/lib/google";
import { gmailConsentUrl } from "@/lib/email/gmail";

/** "Connect Gmail" — send the user to Google's consent screen for send-only mail access.
 *  Google returns to the same callback as the other Google connect; the state cookie set here
 *  (g_mail_state) is what tells that route this round trip was for the mailbox. */
export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.redirect(new URL("/login", request.url));

  if (!googleConfigured()) {
    return NextResponse.redirect(new URL("/dashboard/connect?email=not_configured", request.url));
  }

  const state = crypto.randomBytes(24).toString("hex");
  const res = NextResponse.redirect(
    gmailConsentUrl(process.env.GOOGLE_CLIENT_ID!, redirectUri(request.nextUrl.origin), state, request.nextUrl.searchParams.get("replies") === "1")
  );
  res.cookies.set("g_from", request.nextUrl.searchParams.get("from") === "onboarding" ? "onboarding" : "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 600 });
  res.cookies.set("g_mail_state", state, {
    httpOnly: true,
    secure: request.nextUrl.protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  return res;
}
