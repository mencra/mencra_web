import { NextRequest } from "next/server";
import { bad, good, isUuid, withTenant } from "@/lib/email/api";
import { replySubject } from "@/lib/email/inbound";
import { claimAndSend } from "@/lib/email/ledger";
import { loadMailbox } from "@/lib/email/mailbox";
import { normalizeEmail } from "@/lib/email/suppression";
import { publicBaseUrl } from "@/lib/email/unsubscribe";

/** One conversation. POST { action: "reply", text } sends the owner's own answer;
 *  { action: "handled" } clears "needs you" without sending. */

type Params = { params: { leadId: string } };

export async function GET(_request: NextRequest, { params }: Params) {
  return withTenant(async (admin, tenantId) => {
    if (!isUuid(params.leadId)) return bad("Lead not found.", 404);
    const [out, inn] = await Promise.all([
      admin.from("email_messages").select("step, subject, body, status, error, created_at").eq("tenant_id", tenantId).eq("lead_id", params.leadId).order("created_at").limit(50),
      admin.from("email_inbound").select("from_email, subject, body, action, created_at").eq("tenant_id", tenantId).eq("lead_id", params.leadId).order("created_at").limit(50),
    ]);
    const failed = out.error ?? inn.error;
    if (failed) throw new Error(failed.message);
    const messages = [
      ...(out.data ?? []).map((m: any) => ({ from: "us", who: m.step >= 300 && m.step < 1000 ? "You" : "Mr. Email", subject: m.subject, text: m.body, note: m.status === "sent" ? "" : m.error || m.status, at: m.created_at })),
      ...(inn.data ?? []).map((m: any) => ({ from: "them", who: m.from_email, subject: m.subject, text: m.body, note: "", at: m.created_at })),
    ].sort((a, b) => a.at.localeCompare(b.at));
    return good({ messages });
  });
}

export async function POST(request: NextRequest, { params }: Params) {
  const body = await request.json().catch(() => ({}));
  return withTenant(async (admin, tenantId) => {
    if (!isUuid(params.leadId)) return bad("Lead not found.", 404);
    const lead = await admin.from("leads").select("id, email, stage").eq("id", params.leadId).eq("tenant_id", tenantId).maybeSingle();
    if (lead.error) throw new Error(lead.error.message);
    if (!lead.data) return bad("Lead not found.", 404);
    const settle = (extra: Record<string, unknown> = {}) =>
      admin.from("leads").update({ needs_attention: false, needs_attention_reason: null, updated_at: new Date().toISOString(), ...extra }).eq("id", params.leadId).eq("tenant_id", tenantId);

    if (body?.action === "handled") {
      const { error } = await settle();
      if (error) throw new Error(error.message);
      return good();
    }

    const text = String(body?.text ?? "").trim().slice(0, 5000);
    if (text.length < 2) return bad("Write your reply.");
    const box = await loadMailbox(admin, tenantId);
    if (!box) return bad("Email is not connected.");
    const to = normalizeEmail(lead.data.email);
    if (!to) return bad("This lead's email is not valid.");

    const [out, inn] = await Promise.all([
      admin.from("email_messages").select("step, subject, thread_id").eq("tenant_id", tenantId).eq("lead_id", params.leadId).order("created_at", { ascending: false }).limit(50),
      admin.from("email_inbound").select("message_id, subject").eq("tenant_id", tenantId).eq("lead_id", params.leadId).order("created_at", { ascending: false }).limit(1),
    ]);
    const failed = out.error ?? inn.error;
    if (failed) throw new Error(failed.message);
    const sent = (out.data ?? []) as { step: number; subject: string | null; thread_id: string | null }[];
    const last = sent.find((m) => m.thread_id) ?? sent[0];
    const messageId = String((inn.data?.[0] as any)?.message_id ?? "");
    const mine = sent.filter((m) => m.step >= 300 && m.step < 1000).map((m) => m.step);

    // A first message from Compose has its own subject and carries the full footer; a reply keeps the conversation's.
    const fresh = !sent.length && !inn.data?.length;
    const subject = String(body?.subject ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, 150);

    const r = await claimAndSend(
      admin, tenantId, box,
      {
        leadId: params.leadId,
        to,
        step: Math.max(299, ...mine) + 1,
        subject: fresh && subject ? subject : replySubject(last?.subject ?? (inn.data?.[0] as any)?.subject ?? "your email"),
        text,
        shortFooter: !fresh,
        thread: { threadId: last?.thread_id ?? null, inReplyTo: messageId.startsWith("<") ? messageId : null, references: null },
      },
      { baseUrl: publicBaseUrl(request.nextUrl.origin) }
    );
    if (r.kind !== "sent") return bad(r.reason, 409);
    // A person has this conversation now: the assistant stays out for a week.
    await settle({ auto_reply_paused_until: new Date(Date.now() + 7 * 86_400_000).toISOString() });
    return good();
  });
}
