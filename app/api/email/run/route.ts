import { publicError } from "@/lib/public-error";
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { tickCampaign } from "@/lib/email/campaigns";
import { loadMailbox } from "@/lib/email/mailbox";
import { sendNext } from "@/lib/email/outbound";
import { loadSettings } from "@/lib/email/settings";
import { sendDailySummary } from "@/lib/email/summary";
import { pollReplies } from "@/lib/email/poll";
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
  const [sending, mailboxes] = await Promise.all([
    admin.from("agent_settings").select("tenant_id").eq("agent", "email").eq("enabled", true),
    admin.from("integrations").select("tenant_id").eq("type", "gmail").eq("status", "connected"),
  ]);
  const error = sending.error ?? mailboxes.error;
  if (error) return NextResponse.json({ ok: false, error: publicError(error.message) }, { status: 500 });

  // Replies are looked for on every connected mailbox, even with automatic sending off. Shuffled, so when the budget runs out it is not always the same tenants left waiting.
  const sends = new Set((sending.data ?? []).map((r) => r.tenant_id as string));
  const tenants = Array.from(new Set([...Array.from(sends), ...(mailboxes.data ?? []).map((r) => r.tenant_id as string)])).sort(() => Math.random() - 0.5);
  const started = Date.now();
  const baseUrl = publicBaseUrl(request.nextUrl.origin);
  let sent = 0;
  let failed = 0;
  let replies = 0;
  for (const tenantId of tenants) {
    if (Date.now() - started > BUDGET_MS) break;
    try {
      replies += await pollReplies(admin, tenantId, baseUrl).catch((e) => { console.warn(`[email/run] replies ${tenantId}: ${e?.message}`); return 0; });
      if (sends.has(tenantId)) {
        const r = await sendNext(admin, tenantId, { baseUrl });
        if (r.kind === "sent") sent++;
        else if (r.kind === "stopped") { failed++; console.warn(`[email/run] ${tenantId}: ${r.reason}`); }
      }
      const [box, settings] = await Promise.all([loadMailbox(admin, tenantId), loadSettings(admin, tenantId)]);
      if (!box) continue;
      // A broadcast runs because the owner started it, with or without automatic sending. Neither step may break the other.
      sent += await tickCampaign(admin, tenantId, box, settings, { baseUrl }).catch((e) => { console.warn(`[email/run] campaign ${tenantId}: ${e?.message}`); return 0; });
      await sendDailySummary(admin, tenantId, box, settings).catch((e) => console.warn(`[email/run] summary ${tenantId}: ${e?.message}`));
    } catch (e: any) {
      failed++;
      console.error(`[email/run] ${tenantId}:`, e?.message);
    }
  }
  return NextResponse.json({ ok: true, tenants: tenants.length, sent, failed, replies });
}
