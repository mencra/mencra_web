/** Claim, send, record: the one way follow-ups, campaigns and the owner's own answers go out.
 *  (First emails do the same in outbound.ts.) The unique keys of email_messages make a double send
 *  impossible; sendToLead keeps the do-not-email list, footer and unsubscribe link. Server-only. */

import crypto from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { MailNotSent } from "./gmail";
import { sendToLead, type MxResolver } from "./lead-send";
import type { Mailbox, sendFromMailbox } from "./mailbox";

export type Outgoing = {
  leadId: string;
  to: string;
  step: number;
  subject: string;
  text: string;
  templateId?: string | null;
  thread?: { threadId: string | null; inReplyTo: string | null; references: string | null } | null;
  shortFooter?: boolean;
};

export type SendDeps = { baseUrl: string | null; resolveMx?: MxResolver; send?: typeof sendFromMailbox };

export type Sent =
  | { kind: "sent"; id: string; to: string }
  /** This lead cannot get this message; try another. */
  | { kind: "skipped"; reason: string }
  /** Something is wrong for every lead: stop. */
  | { kind: "stopped"; reason: string; mailFault: boolean };

export async function claimAndSend(admin: SupabaseClient, tenantId: string, box: Mailbox, m: Outgoing, deps: SendDeps): Promise<Sent> {
  const replyDomain = process.env.EMAIL_REPLY_DOMAIN?.trim();
  const token = replyDomain ? crypto.randomBytes(9).toString("hex") : null;
  const claim = await admin
    .from("email_messages")
    .insert({ tenant_id: tenantId, lead_id: m.leadId, step: m.step, to_email: m.to, template_id: m.templateId ?? null, subject: m.subject, body: m.text, status: "sending", reply_token: token })
    .select("id")
    .single();
  if (claim.error || !claim.data) {
    if (claim.error?.code === "23505") return { kind: "skipped", reason: "This email was already sent to this lead." };
    return { kind: "stopped", reason: claim.error?.message ?? "The send record could not be saved.", mailFault: false };
  }
  const id = (claim.data as { id: string }).id;

  try {
    const r = await sendToLead(
      admin, tenantId, box,
      { leadId: m.leadId, subject: m.subject, text: m.text, replyTo: token ? `r-${token}@${replyDomain}` : null, thread: m.thread ?? undefined, shortFooter: m.shortFooter },
      deps
    );
    if (r.ok === false) {
      if (r.code === "footer_incomplete" || r.code === "no_public_url" || r.retry) {
        await admin.from("email_messages").delete().eq("id", id);
        return { kind: "stopped", reason: r.reason, mailFault: false };
      }
      // Kept as "blocked" so the same lead is not tried again every five minutes.
      await admin.from("email_messages").update({ status: "blocked", error: r.reason }).eq("id", id);
      return { kind: "skipped", reason: r.reason };
    }
    await admin.from("email_messages").update({ status: "sent", provider_id: r.id, thread_id: r.threadId, sent_at: new Date().toISOString() }).eq("id", id);
    return { kind: "sent", id, to: r.to };
  } catch (e: any) {
    const reason = String(e?.message ?? "send failed");
    // Refused for certain: free the claim. Otherwise it may have left, so it stays and is never retried.
    if (e instanceof MailNotSent) await admin.from("email_messages").delete().eq("id", id);
    else await admin.from("email_messages").update({ status: "unknown", error: reason.slice(0, 500) }).eq("id", id);
    return { kind: "stopped", reason, mailFault: true };
  }
}
