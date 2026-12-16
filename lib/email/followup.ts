/** Follow-ups for leads that never answered: after 2 days, then 5, then 7 (the same ladder as Mr.
 *  WhatsApp). Fixed wording filled with the owner's own offer: nothing is invented. Anyone who
 *  replied, said no, unsubscribed, bounced or is being handled by a person is left alone. */

import type { SupabaseClient } from "@supabase/supabase-js";
import { replySubject } from "./inbound";
import { claimAndSend, type SendDeps, type Sent } from "./ledger";
import type { Mailbox } from "./mailbox";
import type { EmailSettings } from "./settings";
import { normalizeEmail } from "./suppression";
import { firstName, renderTemplate, type Template } from "./templates";

export const FOLLOWUP_BASE_STEP = 10;
export const FOLLOWUP_GAP_HOURS = [48, 120, 168] as const;
/** Still silent this long after the third: the lead is marked lost. */
const LOST_AFTER_HOURS = 72;

export const FOLLOWUP_TEMPLATES: Template[] = [
  { id: "followup-1", name: "Follow-up 1", subject: "x", body: "Hi {{first_name}},\n\nJust checking that my note reached you. {{offer}}\n\nIs this something {{company}} would like to look at? A one-word answer is fine.\n\nBest regards," },
  { id: "followup-2", name: "Follow-up 2", subject: "x", body: "Hi {{first_name}},\n\nOne more thought for {{company}}: {{offer}}\n\nIf it helps, I can write a few lines on how that would work for you, with no obligation. Shall I?\n\nBest regards," },
  { id: "followup-3", name: "Follow-up 3", subject: "x", body: "Hi {{first_name}},\n\nI will not keep writing. If the timing is wrong, that is no problem at all, and if this becomes useful later you can simply reply to this email.\n\nWishing {{company}} all the best," },
];

export function pickFollowup(done: number, hoursSinceLast: number): { action: "send" | "lost" | "none"; which?: 1 | 2 | 3 } {
  if (done >= FOLLOWUP_GAP_HOURS.length) return hoursSinceLast >= LOST_AFTER_HOURS ? { action: "lost" } : { action: "none" };
  return hoursSinceLast >= FOLLOWUP_GAP_HOURS[done] ? { action: "send", which: (done + 1) as 1 | 2 | 3 } : { action: "none" };
}

export type LedgerRow = { lead_id: string; step: number; subject: string | null; thread_id: string | null; created_at: string };
export type Due = { leadId: string; action: "send" | "lost"; which: 1 | 2 | 3; subject: string; threadId: string | null; lastMs: number };

/** Which leads are due, longest waiting first. Pure. Only leads that got a first email count. */
export function planFollowups(rows: LedgerRow[], now: number): Due[] {
  const byLead = new Map<string, LedgerRow[]>();
  for (const r of rows) byLead.set(r.lead_id, [...(byLead.get(r.lead_id) ?? []), r]);
  const due: Due[] = [];
  for (const [leadId, list] of Array.from(byLead.entries())) {
    const first = list.find((r) => r.step === 0);
    if (!first) continue;
    const done = list.filter((r) => r.step >= FOLLOWUP_BASE_STEP && r.step < FOLLOWUP_BASE_STEP + 3).length;
    const lastMs = Math.max(...list.map((r) => Date.parse(r.created_at)));
    const pick = pickFollowup(done, (now - lastMs) / 3_600_000);
    if (pick.action === "none") continue;
    due.push({ leadId, action: pick.action, which: pick.which ?? 3, subject: first.subject ?? "my earlier email", threadId: first.thread_id, lastMs });
  }
  return due.sort((a, b) => a.lastMs - b.lastMs);
}

export type FollowupLead = {
  id: string; name: string | null; company: string | null; designation: string | null; email: string | null;
  stage: string | null; opt_out: boolean | null; needs_attention: boolean | null; last_intent: string | null;
  /** Set when a person has taken over the conversation. */
  auto_reply_paused_until?: string | null;
};

export const mayChase = (l: FollowupLead, now = Date.now()) =>
  l.stage === "contacted" && !l.opt_out && !l.needs_attention && l.last_intent !== "declined" && !(l.auto_reply_paused_until && Date.parse(l.auto_reply_paused_until) > now);

/** Sends at most one follow-up. Returns null when none is due. */
export async function sendDueFollowup(admin: SupabaseClient, tenantId: string, box: Mailbox, settings: EmailSettings, deps: SendDeps, now: number): Promise<Sent | null> {
  const since = new Date(now - 60 * 86_400_000).toISOString();
  const { data, error } = await admin
    .from("email_messages")
    .select("lead_id, step, subject, thread_id, created_at")
    .eq("tenant_id", tenantId)
    .in("step", [0, 10, 11, 12])
    .in("status", ["sent", "unknown", "blocked"])
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(5000);
  if (error) throw new Error(error.message);
  const due = planFollowups((data ?? []) as LedgerRow[], now).slice(0, 100);
  if (!due.length) return null;

  const ids = due.map((d) => d.leadId);
  const [leads, replied] = await Promise.all([
    admin.from("leads").select("id, name, company, designation, email, stage, opt_out, needs_attention, last_intent, auto_reply_paused_until").eq("tenant_id", tenantId).in("id", ids),
    admin.from("email_inbound").select("lead_id").eq("tenant_id", tenantId).in("lead_id", ids).in("action", ["replied", "escalated", "closed", "stopped", "bounced"]),
  ]);
  // "Could not check whether they answered" must never turn into a chase.
  if (leads.error || replied.error) throw new Error((leads.error ?? replied.error)!.message);
  const byId = new Map(((leads.data ?? []) as FollowupLead[]).map((l) => [l.id, l]));
  const answered = new Set((replied.data ?? []).map((r: any) => r.lead_id as string));

  for (const d of due) {
    const lead = byId.get(d.leadId);
    if (!lead || !mayChase(lead, now) || answered.has(d.leadId)) continue;
    if (d.action === "lost") {
      await admin.from("leads").update({ stage: "lost", updated_at: new Date(now).toISOString() }).eq("id", lead.id).eq("tenant_id", tenantId).eq("stage", "contacted");
      continue;
    }
    const to = normalizeEmail(lead.email);
    const company = String(lead.company || lead.name || "").trim();
    if (!to || !company) continue;
    const mail = renderTemplate(FOLLOWUP_TEMPLATES[d.which - 1], {
      first_name: firstName(lead), company, observation: "", offer: settings.offer,
      sender_name: box.senderName || box.companyName || "", my_company: box.companyName ?? "",
    });
    if (mail.ok === false) continue;
    const sent = await claimAndSend(
      admin, tenantId, box,
      { leadId: lead.id, to, step: FOLLOWUP_BASE_STEP + d.which - 1, subject: replySubject(d.subject), text: mail.text, templateId: FOLLOWUP_TEMPLATES[d.which - 1].id, thread: { threadId: d.threadId, inReplyTo: null, references: null } },
      deps
    );
    if (sent.kind === "skipped") continue;
    return sent;
  }
  return null;
}
