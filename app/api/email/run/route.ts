import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendNext } from "@/lib/email/outbound";
import { publicBaseUrl } from "@/lib/email/unsubscribe";

export const maxDuration = 60;
/** Stop starting new tenants after this, so the function is not killed in the middle of a send. */
const BUDGET_MS = 40_000;

/** The heartbeat from agent-server's scheduler. Sending lives here because the web app is the only
 *  side that holds the Google credentials. At most one email per tenant per call. */
export async function POST(request: NextRequest) {
  const secret = process.env.AGENT_SERVER_TOKEN ?? "";
  if (!secret) return NextResponse.json({ ok: false, error: "AGENT_SERVER_TOKEN is not set." }, { status: 503 });
  const given = Buffer.from(request.headers.get("x-agent-token") ?? "");
  const wanted = Buffer.from(secret);
  if (given.length !== wanted.length || !crypto.timingSafeEqual(given, wanted)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const { data, error } = await admin.from("agent_settings").select("tenant_id").eq("agent", "email").eq("enabled", true);
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 });

  // Shuffled, so when the budget runs out it is not always the same tenants left waiting.
  const tenants = (data ?? []).map((r) => r.tenant_id as string).sort(() => Math.random() - 0.5);
  const started = Date.now();
  const baseUrl = publicBaseUrl(request.nextUrl.origin);
  let sent = 0;
  let failed = 0;
  for (const tenantId of tenants) {
    if (Date.now() - started > BUDGET_MS) break;
    try {
      const r = await sendNext(admin, tenantId, { baseUrl });
      if (r.kind === "sent") sent++;
      else if (r.kind === "stopped") { failed++; console.warn(`[email/run] ${tenantId}: ${r.reason}`); }
    } catch (e: any) {
      failed++;
      console.error(`[email/run] ${tenantId}:`, e?.message);
    }
  }
  return NextResponse.json({ ok: true, tenants: tenants.length, sent, failed });
}
