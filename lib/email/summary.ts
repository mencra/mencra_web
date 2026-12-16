/** The evening summary: what Mr. Email did today and who is waiting for a person. Sent to the owner's
 *  own mailbox and to the team numbers. Once per local day. Server-only. */

import type { SupabaseClient } from "@supabase/supabase-js";
import { sendFromMailbox, type Mailbox } from "./mailbox";
import { alertTeam } from "./poll";
import { localDayStartMs, saveSettings, type EmailSettings } from "./settings";

export type DayCounts = {
  first: number; followups: number; answered: number; byYou: number; campaign: number;
  replies: number; stopped: number; declined: number; bounced: number;
  needsYou: { company: string; reason: string }[];
};

export function countDay(out: { step: number }[], inbound: { action: string }[], needsYou: DayCounts["needsYou"]): DayCounts {
  const n = (f: (s: number) => boolean) => out.filter((m) => f(m.step)).length;
  const a = (x: string) => inbound.filter((m) => m.action === x).length;
  return {
    first: n((s) => s === 0), followups: n((s) => s >= 10 && s < 20), answered: n((s) => s >= 100 && s < 300), byYou: n((s) => s >= 300 && s < 1000), campaign: n((s) => s >= 1000),
    replies: inbound.filter((m) => !["ignored", "bounced", "pending"].includes(m.action)).length,
    stopped: a("stopped"), declined: a("closed"), bounced: a("bounced"), needsYou,
  };
}

export const nothingHappened = (c: DayCounts) => !(c.first + c.followups + c.answered + c.byYou + c.campaign + c.replies + c.stopped + c.declined + c.bounced + c.needsYou.length);

export function formatSummary(c: DayCounts): string {
  const lines = [
    "Mr. Email — today",
    "",
    `First emails: ${c.first}`,
    `Follow-ups: ${c.followups}`,
    ...(c.campaign ? [`Broadcast emails: ${c.campaign}`] : []),
    `Replies from leads: ${c.replies}`,
    `Answered automatically: ${c.answered}`,
    ...(c.byYou ? [`Answered by you: ${c.byYou}`] : []),
    ...(c.declined ? [`Said no: ${c.declined}`] : []),
    ...(c.stopped ? [`Asked to stop: ${c.stopped}`] : []),
    ...(c.bounced ? [`Bounced: ${c.bounced}`] : []),
  ];
  if (c.needsYou.length) lines.push("", `Waiting for you (${c.needsYou.length}):`, ...c.needsYou.map((n) => `- ${n.company}: ${n.reason.replace(/^Email:\s*/, "")}`));
  return lines.join("\n");
}

const localDate = (ms: number, tz: number) => new Date(ms + tz * 3_600_000).toISOString().slice(0, 10);

export const summaryDue = (s: EmailSettings, now: number) =>
  s.daily_summary && new Date(now + s.tz_offset * 3_600_000).getUTCHours() >= s.summary_hour && s.last_summary !== localDate(now, s.tz_offset);

export async function sendDailySummary(
  admin: SupabaseClient,
  tenantId: string,
  box: Mailbox,
  settings: EmailSettings,
  now = Date.now(),
  deps: { send: typeof sendFromMailbox; alert: typeof alertTeam } = { send: sendFromMailbox, alert: alertTeam }
): Promise<boolean> {
  if (!summaryDue(settings, now)) return false;
  const since = new Date(localDayStartMs(now, settings.tz_offset)).toISOString();
  const [out, inbound, needs] = await Promise.all([
    admin.from("email_messages").select("step").eq("tenant_id", tenantId).in("status", ["sent", "unknown"]).gte("created_at", since).limit(2000),
    admin.from("email_inbound").select("action").eq("tenant_id", tenantId).gte("created_at", since).limit(2000),
    admin.from("leads").select("company, name, needs_attention_reason").eq("tenant_id", tenantId).eq("needs_attention", true).like("needs_attention_reason", "Email:%").limit(10),
  ]);
  const failed = out.error ?? inbound.error ?? needs.error;
  if (failed) throw new Error(failed.message);
  const counts = countDay(
    (out.data ?? []) as { step: number }[],
    (inbound.data ?? []) as { action: string }[],
    (needs.data ?? []).map((l: any) => ({ company: String(l.company || l.name || "Lead"), reason: String(l.needs_attention_reason ?? "") }))
  );

  // Marked first: a failure after this must not repeat the summary every five minutes.
  await saveSettings(admin, tenantId, { ...settings, last_summary: localDate(now, settings.tz_offset) });
  if (nothingHappened(counts)) return false;
  const text = formatSummary(counts);
  await deps.send(box, { to: box.email, subject: "Mr. Email — today's summary", text }).catch((e) => console.warn("[email] summary mail failed:", e?.message));
  await deps.alert(tenantId, { type: "system", title: "Email summary", body: text.slice(0, 390), leadId: null });
  return true;
}
