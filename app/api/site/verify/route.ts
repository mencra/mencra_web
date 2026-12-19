import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { normalizeSiteUrl } from "@/lib/crawl";
import { enqueueAgentJob } from "@/lib/agent-jobs";
import { hasVerifyTag, isPublicHost, META_NAME, sameHost, verifyToken } from "@/lib/site-verify";

/** Connecting a website by meta tag (the WordPress and custom-website ways are in /api/integrations). The address is
 *  saved only after the tag is found on it, so nobody can attach a website that is not theirs. */
export const dynamic = "force-dynamic";

async function session() {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  return tenantId ? { supabase, tenantId, token: verifyToken(tenantId, process.env.SUPABASE_SERVICE_ROLE_KEY!) } : null;
}

export async function GET() {
  const s = await session();
  if (!s) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  return NextResponse.json({ ok: true, tag: `<meta name="${META_NAME}" content="${s.token}">` });
}

export async function POST(req: NextRequest) {
  const s = await session();
  if (!s) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  const body = await req.json().catch(() => ({} as { websiteUrl?: unknown }));
  const site = normalizeSiteUrl(typeof body.websiteUrl === "string" ? body.websiteUrl : "");
  if (!site || !isPublicHost(site)) return NextResponse.json({ ok: false, error: "That doesn't look like a website address." }, { status: 400 });
  const home = new URL(site).origin;

  let html = "";
  try {
    const res = await fetch(home, { cache: "no-store", redirect: "follow", headers: { "User-Agent": "MenCra-verification" }, signal: AbortSignal.timeout(15000) });
    if (!res.ok) return NextResponse.json({ ok: false, error: `Your website answered ${res.status}, so the tag could not be checked.` });
    if (res.url && !sameHost(res.url, home)) return NextResponse.json({ ok: false, error: `That address forwards to ${new URL(res.url).hostname}. Enter that address instead.` });
    html = (await res.text()).slice(0, 1_000_000);
  } catch {
    return NextResponse.json({ ok: false, error: "Could not open your website. Check the address and try again." });
  }
  if (!hasVerifyTag(html, s.token)) return NextResponse.json({ ok: false, error: "The tag is not on your home page yet. Paste it inside <head>, publish your site, then try again." });

  const { error } = await s.supabase.from("tenants").update({ website_url: home }).eq("id", s.tenantId);
  if (error) return NextResponse.json({ ok: false, error: "Couldn't save your website." }, { status: 500 });
  // The crawler starts Mr. Brain when it finishes, so this one job reads and understands the site.
  await enqueueAgentJob("crawler", s.tenantId, { taskLabel: "Reading your site" });
  return NextResponse.json({ ok: true, websiteUrl: home });
}
