/** What happens when a lead writes back: record it once, then close it, stop it, answer it, or hand it
 *  to a person. Both ways a reply can arrive (read from Gmail, delivered by our domain) end up here.
 *
 *  Rules that do not depend on the model: someone who asked to stop is never written to again; a lead
 *  a person is already handling is never answered by the assistant; an AI draft that breaks a rule is
 *  never sent; the assistant stops after four replies in one conversation. Server-only. */

import crypto from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { decide as defaultDecide, fallbackVerdict, type BrainContext, type Verdict } from "./brain";
import { MailNotSent } from "./gmail";
import { automated, replySubject, type Inbound } from "./inbound";
import { sendToLead, type MxResolver } from "./lead-send";
import { type Mailbox, type sendFromMailbox } from "./mailbox";
import type { EmailSettings } from "./settings";
import { suppress } from "./suppression";
import { firstName } from "./templates";

export const MAX_AI_REPLIES_PER_LEAD = 4;
const REPLY_STEP_BASE = 100;

export type ReplyLead = {
  id: string; name: string | null; company: string | null; designation: string | null; email: string | null;
  stage: string | null; needs_attention: boolean | null; auto_reply_paused_until: string | null;
};

export type Action = "replied" | "escalated" | "closed" | "stopped" | "bounced" | "ignored" | "duplicate";

export type Alert = { title: string; body: string; leadId: string | null; type: "reply" | "hot_lead" | "meeting" | "system" };

export type ReplyDeps = {
  baseUrl: string | null;
  bookingLink: string;
  decide?: (ctx: BrainContext) => Promise<Verdict | null>;
  alert: (tenantId: string, a: Alert) => Promise<void>;
  resolveMx?: MxResolver;
  send?: typeof sendFromMailbox;
  now?: () => Date;
};

const REPLIED_FROM = ["approved", "queued", "contacted", "delivered", "read", "invalid"];
const FINAL = ["won", "opted_out", "lost"];

export async function handleInbound(
  admin: SupabaseClient,
  tenantId: string,
  box: Mailbox,
  settings: EmailSettings,
  lead: ReplyLead,
  inb: Inbound,
  source: "gmail" | "webhook",
  key: string,
  deps: ReplyDeps
): Promise<Action> {
  const now = (deps.now?.() ?? new Date()).toISOString();
  const company = String(lead.company || lead.name || "this lead");

  // 1 · claim the message. Whoever loses the unique key does nothing.
  const claim = await admin
    .from("email_inbound")
    .insert({ tenant_id: tenantId, lead_id: lead.id, message_id: key, from_email: inb.from, subject: inb.subject.slice(0, 300), body: inb.text, source, action: "pending" })
    .select("id")
    .single();
  if (claim.error || !claim.data) {
    if (claim.error?.code === "23505") return "duplicate";
    throw new Error(claim.error?.message ?? "reply could not be recorded");
  }
  const finish = async (action: Exclude<Action, "duplicate">, patch: Record<string, unknown> = {}) => {
    await admin.from("email_inbound").update({ action, ...patch }).eq("id", (claim.data as { id: string }).id);
    return action;
  };
  const leadUpdate = (patch: Record<string, unknown>) =>
    admin.from("leads").update({ ...patch, updated_at: now }).eq("id", lead.id).eq("tenant_id", tenantId);

  // 2 · things that are not a person writing
  if (inb.from === box.email.toLowerCase()) return finish("ignored", { summary: "Our own message" });
  const kind = automated(inb);
  if (kind === "bounce") {
    if (lead.email) await suppress(admin, tenantId, lead.email.toLowerCase(), "bounce");
    await leadUpdate({ stage: "invalid" });
    return finish("bounced", { summary: "The email did not arrive" });
  }
  if (kind === "auto") return finish("ignored", { summary: "Automatic reply" });
  if (!inb.text.trim()) return finish("ignored", { summary: "Empty message" });

  // 3 · what did they mean
  const history = await threadHistory(admin, tenantId, lead.id);
  const verdict =
    (await (deps.decide ?? defaultDecide)({
      leadCompany: company,
      senderName: box.senderName || box.companyName || "",
      myCompany: box.companyName ?? "",
      offer: settings.offer,
      bookingLink: deps.bookingLink,
      thread: [...history.messages, { from: "them" as const, text: inb.text }],
    }).catch(() => null)) ?? fallbackVerdict(inb.text);
  const base = { intent: verdict.intent, summary: verdict.summary };

  const engaged = lead.stage && !FINAL.includes(lead.stage);
  const stage = lead.stage && REPLIED_FROM.includes(lead.stage) ? (verdict.intent === "interested" || verdict.intent === "meeting" ? "interested" : "replied") : undefined;

  // 4 · they asked us to stop: the one rule that always wins
  if (verdict.intent === "stop") {
    await suppress(admin, tenantId, (lead.email ?? inb.from).toLowerCase(), "unsubscribe", lead.id);
    return finish("stopped", base);
  }

  // 5 · they said no
  if (verdict.intent === "declined") {
    await suppress(admin, tenantId, (lead.email ?? inb.from).toLowerCase(), "manual", lead.id);
    await leadUpdate({ replied_at: now, last_intent: "declined", ...(lead.stage && !FINAL.includes(lead.stage) ? { stage: "lost" } : {}), needs_attention: false });
    return finish("closed", base);
  }

  await leadUpdate({ replied_at: now, last_intent: verdict.intent, ...(stage ? { stage } : {}) });

  // 6 · answer, or hand over
  const personHasIt = lead.needs_attention === true || (!!lead.auto_reply_paused_until && Date.parse(lead.auto_reply_paused_until) > Date.parse(now));
  const why =
    verdict.needsHuman || !verdict.reply ? "needs a person's answer"
    : !settings.auto_reply ? "automatic replies are off"
    : personHasIt ? "a person is already handling this lead"
    : history.aiReplies >= MAX_AI_REPLIES_PER_LEAD ? "long conversation"
    : !engaged ? "lead is closed"
    : null;

  if (!why) {
    const sent = await sendReply(admin, tenantId, box, lead, inb, verdict.reply, history, deps);
    if (sent.ok === false) return escalate(`could not send the answer (${sent.reason})`);
    if (verdict.intent === "interested" || verdict.intent === "meeting") {
      await deps.alert(tenantId, { type: verdict.intent === "meeting" ? "meeting" : "hot_lead", title: `${company} wants to talk (email)`, body: verdict.summary, leadId: lead.id });
    }
    return finish("replied", { ...base, reply_id: sent.id });
  }
  return escalate(why);

  async function escalate(reason: string) {
    await leadUpdate({ needs_attention: true, needs_attention_reason: `Email: ${verdict.summary || "replied"}`.slice(0, 200) });
    await deps.alert(tenantId, { type: "reply", title: `${company} replied by email — needs you`, body: `${verdict.summary || inb.text.slice(0, 160)} (${reason})`, leadId: lead.id });
    return finish("escalated", base);
  }
}

type History = { messages: BrainContext["thread"]; aiReplies: number; threadId: string | null; subject: string };

async function threadHistory(admin: SupabaseClient, tenantId: string, leadId: string): Promise<History> {
  const [out, inn] = await Promise.all([
    admin.from("email_messages").select("step, subject, body, thread_id, created_at, status").eq("tenant_id", tenantId).eq("lead_id", leadId).in("status", ["sent", "unknown"]).order("created_at", { ascending: true }).limit(20),
    admin.from("email_inbound").select("body, created_at, action").eq("tenant_id", tenantId).eq("lead_id", leadId).in("action", ["replied", "escalated", "closed"]).order("created_at", { ascending: true }).limit(20),
  ]);
  const sent = (out.data ?? []) as { step: number; subject: string | null; body: string | null; thread_id: string | null; created_at: string }[];
  const got = (inn.data ?? []) as { body: string | null; created_at: string }[];
  const messages = [
    ...sent.map((m) => ({ at: m.created_at, from: "us" as const, text: String(m.body ?? "") })),
    ...got.map((m) => ({ at: m.created_at, from: "them" as const, text: String(m.body ?? "") })),
  ].sort((a, b) => a.at.localeCompare(b.at)).slice(-10).map(({ from, text }) => ({ from, text }));
  // The newest conversation: a broadcast starts its own.
  const last = [...sent].reverse().find((m) => m.thread_id) ?? sent[sent.length - 1];
  return { messages, aiReplies: sent.filter((m) => m.step >= REPLY_STEP_BASE && m.step < 300).length, threadId: last?.thread_id ?? null, subject: last?.subject ?? "your email" };
}

async function sendReply(
  admin: SupabaseClient,
  tenantId: string,
  box: Mailbox,
  lead: ReplyLead,
  inb: Inbound,
  reply: string,
  history: History,
  deps: ReplyDeps
): Promise<{ ok: true; id: string } | { ok: false; reason: string }> {
  const subject = replySubject(history.subject);
  const text = `Hi ${firstName(lead)},\n\n${reply.trim()}\n\nBest regards,`;
  const replyDomain = process.env.EMAIL_REPLY_DOMAIN?.trim();
  const token = replyDomain ? crypto.randomBytes(9).toString("hex") : null;

  const claim = await admin
    .from("email_messages")
    .insert({ tenant_id: tenantId, lead_id: lead.id, step: REPLY_STEP_BASE + history.aiReplies, to_email: String(lead.email).toLowerCase(), subject, body: text, status: "sending", reply_token: token })
    .select("id")
    .single();
  if (claim.error || !claim.data) return { ok: false, reason: claim.error?.code === "23505" ? "already answered" : claim.error?.message ?? "not recorded" };
  const id = (claim.data as { id: string }).id;

  try {
    const r = await sendToLead(
      admin, tenantId, box,
      { leadId: lead.id, subject, text, shortFooter: true, replyTo: token ? `r-${token}@${replyDomain}` : null, thread: { threadId: history.threadId, inReplyTo: inb.messageId || null, references: inb.references ?? inb.inReplyTo } },
      { baseUrl: deps.baseUrl, resolveMx: deps.resolveMx, send: deps.send }
    );
    if (r.ok === false) {
      await admin.from("email_messages").delete().eq("id", id);
      return { ok: false, reason: r.reason };
    }
    await admin.from("email_messages").update({ status: "sent", provider_id: r.id, thread_id: r.threadId, sent_at: new Date().toISOString() }).eq("id", id);
    return { ok: true, id };
  } catch (e: any) {
    // A certain refusal can be dropped; anything else may have left, so it stays and is never retried.
    if (e instanceof MailNotSent) await admin.from("email_messages").delete().eq("id", id);
    else await admin.from("email_messages").update({ status: "unknown", error: String(e?.message ?? "").slice(0, 500) }).eq("id", id);
    return { ok: false, reason: String(e?.message ?? "send failed") };
  }
}
