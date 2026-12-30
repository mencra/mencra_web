import { publicError } from "@/lib/public-error";
import { NextRequest, NextResponse } from "next/server";
import { sameHost } from "@/lib/site-verify";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { decrypt, encrypt } from "@/lib/crypto";
import { generateWebhookSecret, signPayload } from "@/lib/webhook";
import { enqueueAgentJob } from "@/lib/agent-jobs";
import { resolveWebsiteUrl } from "@/lib/website-url";
import { SIGNATURE_HEADER, signature } from "@/lib/publish-signature";
import { ENDPOINT_PATH } from "@/lib/site-connect";
import { addLog, siteReason } from "@/lib/connection-log";
import { isPublicHost } from "@/lib/site-verify";

/** Everything the Connect page (/app/connect) talks to.
 *
 *  Until now the only way to attach a publishing destination was the one-shot onboarding
 *  wizard — there was no way to change it, add a second one, or see what was attached.
 *  This is that missing surface, and it writes to the same `integrations` table the
 *  publisher already reads (lib/publish.ts).
 *
 *  SECRETS NEVER COME BACK OUT. GET returns type/status/a non-sensitive label only; the
 *  app password and the webhook signing secret are write-only from the browser's point of
 *  view (the signing secret is shown exactly once, at the moment it's generated, because
 *  the customer has to paste it into their own site).
 */

// Not exported: a route module may only export route handlers and Next's own config keys.
const SOCIAL_TYPES = ["social_x", "social_linkedin", "social_facebook", "social_instagram", "social_youtube"] as const;
const ALL_TYPES = ["wordpress", "webhook", ...SOCIAL_TYPES] as const;
type IntegrationType = (typeof ALL_TYPES)[number];

export async function GET() {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });

  const { data, error } = await supabase
    .from("integrations")
    .select("id, type, status, encrypted_credentials, updated_at")
    .eq("tenant_id", tenantId)
    .order("updated_at", { ascending: false });

  if (error) return NextResponse.json({ ok: false, error: publicError(error.message) }, { status: 500 });

  // Onboarding used plain inserts, so a tenant can hold more than one row of a type.
  // Newest wins here, exactly like the publisher's `.find()` would land on it.
  const seen = new Set<string>();
  const items = (data ?? [])
    .filter((row) => row.status !== "disconnected")
    .filter((row) => (seen.has(row.type) ? false : (seen.add(row.type), true)))
    .map((row) => {
      const creds = (row.encrypted_credentials ?? {}) as Record<string, string>;
      return {
        type: row.type,
        status: row.status,
        updatedAt: row.updated_at,
        // A human-readable pointer at WHAT is connected — never the credential itself.
        label: creds.siteUrl ?? creds.url ?? creds.relayUrl ?? null,
        username: creds.username ?? null,
      };
    });

  return NextResponse.json({ ok: true, items });
}

export async function POST(request: NextRequest) {
  let fieldWarning: string | undefined;
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const type = String(body?.type ?? "") as IntegrationType;
  if (!ALL_TYPES.includes(type)) {
    return NextResponse.json({ ok: false, error: `Unknown integration type: ${type}` }, { status: 400 });
  }

  // Every branch below verifies the connection first and returns early if it fails, so a
  // row only ever reaches the table as "connected" — the publisher trusts that word.
  const status = "connected";
  let credentials: Record<string, unknown>;
  let revealSecret: string | null = null;

  if (type === "wordpress") {
    const siteUrl = normalizeUrl(body?.siteUrl);
    const username = String(body?.username ?? "").trim();
    const appPassword = String(body?.appPassword ?? "");
    if (!siteUrl || !username || !appPassword) {
      return NextResponse.json({ ok: false, error: "Site URL, username and application password are all required." }, { status: 400 });
    }

    // Verify BEFORE saving. A row saved as `connected` is a promise the publisher relies on.
    const auth = Buffer.from(`${username}:${appPassword}`).toString("base64");
    try {
      const res = await fetch(`${siteUrl}/wp-json/wp/v2/users/me?context=edit`, {
        headers: { Authorization: `Basic ${auth}` },
        cache: "no-store",
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) {
        return NextResponse.json({
          ok: false,
          error: res.status === 401
            ? "WordPress rejected the login. Check the username and application password (paste it with its spaces)."
            : `WordPress answered ${res.status}. A security plugin may be blocking the REST API.`,
        });
      }
      // A real WordPress answers with the signed-in user. A page that says 200 to everything does not.
      const me = await res.json().catch(() => null);
      if (!sameHost(res.url || siteUrl, siteUrl) || typeof me?.id !== "number") {
        return NextResponse.json({ ok: false, error: "That address did not answer as your WordPress site. Check the address (use the one you see in your browser)." });
      }
      // Anyone can register on some sites. Only an account that may publish can connect one.
      if (!me.capabilities?.publish_posts) {
        return NextResponse.json({ ok: false, error: "This WordPress user cannot publish posts. Use an Administrator, Editor or Author account." });
      }
    } catch (e: any) {
      return NextResponse.json({ ok: false, error: `Could not reach the site: ${e?.message ?? "network error"}` });
    }

    credentials = { siteUrl, username, appPassword: encrypt(appPassword) };
  } else if (type === "webhook") {
    let url = normalizeUrl(body?.url);
    if (!url) return NextResponse.json({ ok: false, error: "Enter your website address." }, { status: 400 });
    // Just the website typed: the endpoint is at the address the prompt and sample code use.
    if (new URL(url).pathname === "/") url = `${new URL(url).origin}${ENDPOINT_PATH}`;
    if (!isPublicHost(url)) return NextResponse.json({ ok: false, error: "Enter your public website address." }, { status: 400 });
    const refuse = async (error: string) => {
      await addLog(supabase, tenantId, { what: "connect", ok: false, url: url!, message: error });
      return NextResponse.json({ ok: false, error });
    };

    const ping = (account: string) => JSON.stringify({ type: "ping", account, sentAt: new Date().toISOString() });
    const signed = (payload: string) => ({ [SIGNATURE_HEADER]: signature(payload) });
    const mine = ping(tenantId);
    const result = await send(url, mine, signed(mine));
    if (result.ok) {
      // A dry run: nothing is published. The site lists the article details it uses (guide P6).
      const missing = ["slug", "canonical", "metaDescription", "author", "images"].filter((f) => !result.uses?.includes(f));
      if (missing.length) fieldWarning = result.uses
        ? `Connected, but your website does not use: ${missing.join(", ")}. Run the setup prompt again so articles keep their search details.`
        : "Connected. Your website did not say which article details it uses. Run the setup prompt again to be sure.";
      // A 200 alone proves nothing. The site must refuse a forged request, and one signed for somebody else's account.
      const other = ping("another-account");
      if ((await send(url, mine, { [SIGNATURE_HEADER]: Buffer.alloc(64).toString("base64") })).ok || (await send(url, other, signed(other))).ok) {
        return refuse("Your endpoint accepts requests it should refuse. It must check both the signature and your account ID, and answer 401 otherwise.");
      }
      credentials = { url };
    } else {
      // A website connected the earlier way checks a shared secret instead.
      const { data: existing } = await supabase.from("integrations").select("encrypted_credentials").eq("tenant_id", tenantId).eq("type", "webhook")
        .order("updated_at", { ascending: false }).limit(1).maybeSingle();
      const stored = (existing?.encrypted_credentials as { secret?: string } | null)?.secret;
      if (!stored || !(await pingEndpoint(url, decrypt(stored))).ok || (await pingEndpoint(url, generateWebhookSecret())).ok) {
        return refuse(result.error!);
      }
      credentials = { url, secret: stored };
    }
  } else {
    // Social. There is no OAuth app for X/LinkedIn/Meta yet, so the connection a customer
    // can actually make today is a relay endpoint of their own (Zapier / Make / n8n / their
    // own route). The URL is verified the same way the site webhook is.
    const relayUrl = normalizeUrl(body?.relayUrl);
    if (!relayUrl) return NextResponse.json({ ok: false, error: "Enter your Zapier/Make/n8n webhook URL (https://)." }, { status: 400 });

    const secret = generateWebhookSecret();
    const ping = await pingEndpoint(relayUrl, secret);
    if (!ping.ok) return NextResponse.json({ ok: false, error: ping.error });

    revealSecret = secret;
    credentials = { relayUrl, secret: encrypt(secret), network: type.replace("social_", "") };
  }

  if (type === "webhook") {
    const { data: old } = await supabase.from("integrations").select("encrypted_credentials").eq("tenant_id", tenantId).eq("type", "webhook")
      .order("updated_at", { ascending: false }).limit(1).maybeSingle();
    const log = (old?.encrypted_credentials as { log?: unknown[] } | null)?.log ?? [];
    const entry = { at: new Date().toISOString(), what: "connect", ok: true, url: credentials.url, message: "Connected. The test request was accepted and forged ones were refused." };
    credentials = { ...credentials, log: [entry, ...log].slice(0, 15) };
  }

  // Replace rather than accumulate — one live row per type per tenant.
  await supabase.from("integrations").delete().eq("tenant_id", tenantId).eq("type", type);
  const { error } = await supabase.from("integrations").insert({
    tenant_id: tenantId,
    type,
    status,
    encrypted_credentials: credentials,
    updated_at: new Date().toISOString(),
  });
  if (error) return NextResponse.json({ ok: false, error: publicError(error.message) }, { status: 500 });

  // A CMS/website connection is a promise that the team now knows this business — Site Brain
  // and Memory are both built from `site_pages`, and nothing writes that table except a crawl.
  // Backfill `tenants.website_url` from what was just connected (self-healing, same as an
  // already-broken tenant visiting /dashboard/site-brain — see resolveWebsiteUrl's own
  // comment), then start the crawl if this tenant has never had one. Only once: a tenant that
  // already has pages is being reconnected/re-tested, not onboarded, and must not pay for a
  // fresh 300-page crawl every time they hit "Test & save".
  let crawlStarted = false;
  if (type === "wordpress" || type === "webhook") {
    const site = await resolveWebsiteUrl(supabase, tenantId);
    if (site) {
      const { count } = await supabase.from("site_pages").select("id", { count: "exact", head: true }).eq("tenant_id", tenantId);
      if (!count) {
        const started = await enqueueAgentJob("crawler", tenantId, { taskLabel: "Reading your site" });
        crawlStarted = started.ok;
      }
    }
  }

  return NextResponse.json({ ok: true, type, status, secret: revealSecret, crawlStarted, warning: fieldWarning });
}

export async function DELETE(request: NextRequest) {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });

  const type = request.nextUrl.searchParams.get("type") ?? "";
  if (!ALL_TYPES.includes(type as IntegrationType)) {
    return NextResponse.json({ ok: false, error: `Unknown integration type: ${type}` }, { status: 400 });
  }

  const { error } = await supabase.from("integrations").delete().eq("tenant_id", tenantId).eq("type", type);
  if (error) return NextResponse.json({ ok: false, error: publicError(error.message) }, { status: 500 });
  return NextResponse.json({ ok: true });
}

/** Bare domains are what people actually type. Every consumer downstream requires a scheme. */
function normalizeUrl(raw: unknown): string | null {
  const v = String(raw ?? "").trim().replace(/\/+$/, "");
  if (!v) return null;
  const withScheme = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  try {
    new URL(withScheme);
    return withScheme;
  } catch {
    return null;
  }
}

async function pingEndpoint(url: string, secret: string) {
  const payload = JSON.stringify({ type: "ping", sentAt: new Date().toISOString() });
  return send(url, payload, { "X-MenCra-Signature": signPayload(secret, payload), "X-MrLxwa-Signature": signPayload(secret, payload) });
}

async function send(url: string, payload: string, headers: Record<string, string>): Promise<{ ok: boolean; error?: string; uses?: string[] }> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: payload,
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    if (res.url && !sameHost(res.url, url)) return { ok: false, error: `That address forwards to ${new URL(res.url).hostname}. Use that address instead.` };
    if (res.status === 401) return { ok: false, error: `Your website refused the test (401). Check that the key and account ID in your code are the ones shown here, and deploy again.${await siteReason(res)}` };
    if (res.status === 404 || res.status === 405) return { ok: false, error: "The endpoint is not on your website yet. Finish step 1, deploy, then try again." };
    if (!res.ok) return { ok: false, error: `Your website answered ${res.status}. It must answer 200.${await siteReason(res)}` };
    const uses = await res.json().then((d) => (Array.isArray(d?.uses) && d.uses.length ? (d.uses as unknown[]).map(String) : undefined), () => undefined);
    return { ok: true, uses };
  } catch (e: any) {
    return { ok: false, error: `Could not reach your website (${e?.message ?? "network error"}). It must be public; localhost will not work.` };
  }
}
