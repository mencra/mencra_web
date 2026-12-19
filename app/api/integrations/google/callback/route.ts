import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { exchangeCode, listGa4Properties, listSearchConsoleSites, loadGoogle, packCreds, saveGoogle } from "@/lib/google";
import { sameHost } from "@/lib/site-verify";
import type { SupabaseClient } from "@supabase/supabase-js";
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
  const home = request.cookies.get("g_from")?.value === "onboarding" ? "/onboarding?step=apps&" : "/dashboard/connect?";
  const back = (status: string) => NextResponse.redirect(new URL(`${home}${isMail ? "email" : "google"}=${status}`, request.url));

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

    const creds = packCreds(token.refresh_token, scopes, email, existing ?? undefined);
    // Pick this website's own Search Console entry (and the only Analytics property), so nothing has to be chosen by hand.
    await saveGoogle(supabase, tenantId, { ...creds, ...(await pickForSite(supabase, tenantId, token.access_token, creds)) });

    const res = back("connected");
    res.cookies.set("g_oauth_state", "", { path: "/", maxAge: 0 });
    return res;
  } catch (e: any) {
    console.error("[google/callback] token exchange failed:", e?.message);
    return back("error");
  }
}

async function pickForSite(supabase: SupabaseClient, tenantId: string, access: string, creds: { gscSiteUrl?: string | null; ga4PropertyId?: string | null }) {
  const picked: { gscSiteUrl?: string; ga4PropertyId?: string } = {};
  const { data } = await supabase.from("tenants").select("website_url").eq("id", tenantId).maybeSingle();
  const website = data?.website_url as string | undefined;
  if (website && !creds.gscSiteUrl) {
    const sites = await listSearchConsoleSites(access).catch(() => []);
    const match = sites.find((s) => {
      try { return sameHost(s.siteUrl.replace(/^sc-domain:/, "https://"), website); } catch { return false; }
    });
    if (match) picked.gscSiteUrl = match.siteUrl;
  }
  if (!creds.ga4PropertyId) {
    const properties = await listGa4Properties(access).catch(() => []);
    if (properties.length === 1) picked.ga4PropertyId = properties[0].property;
  }
  return picked;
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
