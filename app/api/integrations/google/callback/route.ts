import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { exchangeCode, loadGoogle, packCreds, saveGoogle } from "@/lib/google";
import { encrypt } from "@/lib/crypto";
import { SCOPE_GMAIL_SEND } from "@/lib/email/gmail";
import { loadMailbox, saveMailbox } from "@/lib/email/mailbox";

/** Step 2 — Google sends the user back here with ?code=. Swap it for a refresh token,
 *  store it encrypted, and drop the user back on /dashboard/connect where they pick which
 *  property/site to read.
 *
 *  "Connect Gmail" (app/api/email/connect) comes back here too, so one redirect URI in the Google
 *  Cloud console serves both. It has its own state cookie and is stored separately. */
export async function GET(request: NextRequest) {
  const returned = request.nextUrl.searchParams.get("state");
  const isMail = !!returned && returned === request.cookies.get("g_mail_state")?.value;
  const cookieName = isMail ? "g_mail_state" : "g_oauth_state";
  const back = (status: string) => NextResponse.redirect(new URL(`/dashboard/connect?${isMail ? "email" : "google"}=${status}`, request.url));

  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.redirect(new URL("/login", request.url));

  const params = request.nextUrl.searchParams;
  if (params.get("error")) return back(params.get("error") === "access_denied" ? "denied" : "error");

  const cookieState = request.cookies.get(cookieName)?.value;
  if (!returned || !cookieState || returned !== cookieState) return back("bad_state");

  const code = params.get("code");
  if (!code) return back("error");

  try {
    const token = await exchangeCode(code, request.nextUrl.origin);
    if (!token.refresh_token) {
      // Happens when the account already authorised this app and Google decided not to
      // re-issue one. Revoking at myaccount.google.com/permissions and retrying fixes it.
      return back("no_refresh_token");
    }

    if (isMail) {
      const scopes = (token.scope ?? "").split(" ").filter(Boolean);
      // Google lets the user untick a permission and still press Continue.
      if (!scopes.includes(SCOPE_GMAIL_SEND)) return back("no_send_permission");
      const address = readEmailFromIdToken(token.id_token);
      if (!address) return back("error");
      const previous = await loadMailbox(supabase, tenantId);
      await saveMailbox(supabase, tenantId, {
        provider: "gmail",
        email: address,
        senderName: previous?.senderName ?? null,
        companyName: previous?.companyName ?? null,
        postalAddress: previous?.postalAddress ?? null,
        refreshToken: encrypt(token.refresh_token),
        scopes,
      });
      const done = back("connected");
      done.cookies.set(cookieName, "", { path: "/", maxAge: 0 });
      return done;
    }

    // Keep whichever property/site was already chosen, so re-consenting (e.g. to add
    // Business Profile) doesn't silently reset the selection and stop the daily sync.
    const existing = await loadGoogle(supabase, tenantId);
    const email = readEmailFromIdToken(token.id_token);
    const scopes = (token.scope ?? "").split(" ").filter(Boolean);

    await saveGoogle(supabase, tenantId, packCreds(token.refresh_token, scopes, email, existing ?? undefined));

    const res = back("connected");
    res.cookies.set("g_oauth_state", "", { path: "/", maxAge: 0 });
    return res;
  } catch (e: any) {
    console.error("[google/callback] token exchange failed:", e?.message);
    return back("error");
  }
}

/** The id_token is a JWT from Google over TLS in a request we initiated, and it is used
 *  only to label the connection ("connected as you@business.com") — so the payload is read
 *  without signature verification rather than pulling in a JWKS client for a display string.
 *  Nothing is authorised on the strength of it. */
function readEmailFromIdToken(idToken?: string): string | null {
  if (!idToken) return null;
  try {
    const payload = JSON.parse(Buffer.from(idToken.split(".")[1], "base64").toString("utf8"));
    return typeof payload?.email === "string" ? payload.email : null;
  } catch {
    return null;
  }
}
