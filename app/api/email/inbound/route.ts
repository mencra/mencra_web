import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { parseRaw } from "@/lib/email/inbound";
import { loadMailbox, sendFromMailbox } from "@/lib/email/mailbox";
import { LEAD_COLUMNS, replyDeps } from "@/lib/email/poll";
import { handleInbound, type ReplyLead } from "@/lib/email/replies";
import { loadSettings } from "@/lib/email/settings";
import { publicBaseUrl } from "@/lib/email/unsubscribe";

export const maxDuration = 60;
const MAX_BODY = 4_000_000;

/** Replies delivered by our own domain (Cloudflare Email Worker, see docs/email-replies.md). The
 *  sender's address is the lead's private return address r-<token>@<EMAIL_REPLY_DOMAIN>; the token
 *  says which email this answers. Anything we do not recognise is dropped without an error, so the
 *  address cannot be used to find out what exists. */
export async function POST(request: NextRequest) {
  const secret = process.env.EMAIL_INBOUND_SECRET ?? "";
  if (!secret) return NextResponse.json({ ok: false, error: "EMAIL_INBOUND_SECRET is not set." }, { status: 503 });
  const given = Buffer.from(request.headers.get("x-email-secret") ?? "");
  const wanted = Buffer.from(secret);
  if (given.length !== wanted.length || !crypto.timingSafeEqual(given, wanted)) return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });

  const dropped = NextResponse.json({ ok: true, handled: false });
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) return dropped;
  const body = await request.json().catch(() => null);
  const token = /^r-([a-f0-9]{18})@/i.exec(String(body?.to ?? ""))?.[1]?.toLowerCase();
  if (!token || typeof body?.raw !== "string") return dropped;

  const admin = createAdminClient();
  const { data: row } = await admin.from("email_messages").select("tenant_id, lead_id").eq("reply_token", token).maybeSingle();
  if (!row) return dropped;
  const tenantId = row.tenant_id as string;

  const inb = await parseRaw(new Uint8Array(Buffer.from(body.raw, "base64")));
  const [box, settings, { data: lead }] = await Promise.all([
    loadMailbox(admin, tenantId),
    loadSettings(admin, tenantId),
    admin.from("leads").select(LEAD_COLUMNS).eq("id", row.lead_id).eq("tenant_id", tenantId).maybeSingle(),
  ]);
  if (!inb || !box || !lead) return dropped;

  const key = inb.messageId || `sha:${crypto.createHash("sha256").update(body.raw).digest("hex")}`;
  const action = await handleInbound(admin, tenantId, box, settings, lead as ReplyLead, inb, "webhook", key, await replyDeps(admin, tenantId, publicBaseUrl(request.nextUrl.origin)));

  // The reply came to us and not to the owner's inbox, so the owner gets a copy there. Once per message.
  if (action !== "duplicate" && action !== "ignored" && action !== "bounced") {
    await sendFromMailbox(box, {
      to: box.email,
      subject: `[Reply from ${(lead as ReplyLead).company ?? inb.from}] ${inb.subject}`.slice(0, 200),
      text: `${inb.from} wrote:\n\n${inb.text}\n\n— Mr. Email: ${action === "replied" ? "answered automatically" : action === "escalated" ? "needs you" : action}.`,
    }).catch((e) => console.warn("[email/inbound] owner copy failed:", e?.message));
  }
  return NextResponse.json({ ok: true, handled: true, action });
}
