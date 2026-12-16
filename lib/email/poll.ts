/** Picking up replies from the sender's Gmail, and the small helpers both reply routes share. */

import type { SupabaseClient } from "@supabase/supabase-js";
import { callWhatsapp } from "@/lib/whatsapp-proxy";
import { getRaw, listRecent } from "./gmailInbox";
import { parseRaw } from "./inbound";
import { canReadReplies, loadMailbox, mailboxToken } from "./mailbox";
import { handleInbound, type Alert, type ReplyDeps, type ReplyLead } from "./replies";
import { loadSettings } from "./settings";

const PER_TICK = 10;
export const LEAD_COLUMNS = "id, name, company, designation, email, stage, needs_attention, auto_reply_paused_until";

/** Tells the team on WhatsApp (and files the dashboard bell entry) through the agent server. Never throws. */
export async function alertTeam(tenantId: string, a: Alert): Promise<void> {
  try {
    const r = await callWhatsapp(tenantId, "alert", { body: a });
    if (!r.ok) console.warn("[email] team alert not delivered:", r.error);
  } catch (e: any) {
    console.warn("[email] team alert failed:", e?.message);
  }
}

/** The owner's own booking link, set for Mr. WhatsApp. Empty when there is none. */
export async function bookingLinkFor(admin: SupabaseClient, tenantId: string): Promise<string> {
  const { data } = await admin.from("agent_settings").select("settings").eq("tenant_id", tenantId).eq("agent", "whatsapp").maybeSingle();
  const link = String((data?.settings as any)?.booking_link ?? "").trim();
  return /^https:\/\//i.test(link) ? link : "";
}

export async function replyDeps(admin: SupabaseClient, tenantId: string, baseUrl: string | null): Promise<ReplyDeps> {
  return { baseUrl, bookingLink: await bookingLinkFor(admin, tenantId), alert: alertTeam };
}

/** One look at the sender's Gmail for answers to emails Mr. Email sent in the last 30 days. */
export async function pollReplies(admin: SupabaseClient, tenantId: string, baseUrl: string | null): Promise<number> {
  const box = await loadMailbox(admin, tenantId);
  if (!box || !canReadReplies(box)) return 0;

  const since = new Date(Date.now() - 30 * 86_400_000).toISOString();
  const { data: sent, error } = await admin
    .from("email_messages")
    .select("lead_id, thread_id")
    .eq("tenant_id", tenantId)
    // First emails and broadcasts each start a conversation; everything else stays inside one.
    .or("step.eq.0,step.gte.1000")
    .in("status", ["sent", "unknown"])
    .not("thread_id", "is", null)
    .gte("created_at", since)
    .limit(2000);
  if (error) throw new Error(error.message);
  const leadOf = new Map((sent ?? []).map((r: any) => [r.thread_id as string, r.lead_id as string]));
  if (!leadOf.size) return 0;

  const token = await mailboxToken(box);
  const mine = (await listRecent(token)).filter((m) => leadOf.has(m.threadId));
  if (!mine.length) return 0;

  const keys = mine.map((m) => `gmail:${m.id}`);
  const { data: seen } = await admin.from("email_inbound").select("message_id").eq("tenant_id", tenantId).in("message_id", keys);
  const done = new Set((seen ?? []).map((r: any) => r.message_id as string));
  const fresh = mine.filter((m) => !done.has(`gmail:${m.id}`)).slice(0, PER_TICK);
  if (!fresh.length) return 0;

  const [settings, deps] = await Promise.all([loadSettings(admin, tenantId), replyDeps(admin, tenantId, baseUrl)]);
  let handled = 0;
  for (const m of fresh) {
    const inb = await parseRaw(await getRaw(token, m.id));
    const leadId = leadOf.get(m.threadId)!;
    const key = `gmail:${m.id}`;
    if (!inb) {
      // Unreadable: record it so it is not fetched again every five minutes.
      await admin.from("email_inbound").insert({ tenant_id: tenantId, lead_id: leadId, message_id: key, from_email: "unknown", source: "gmail", action: "ignored", summary: "Could not be read" });
      continue;
    }
    const { data: lead } = await admin.from("leads").select(LEAD_COLUMNS).eq("id", leadId).eq("tenant_id", tenantId).maybeSingle();
    if (!lead) continue;
    if ((await handleInbound(admin, tenantId, box, settings, lead as ReplyLead, inb, "gmail", key, deps)) !== "duplicate") handled++;
  }
  return handled;
}
