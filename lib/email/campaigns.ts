/** Phase 6: groups and broadcasts.
 *
 *  Who a broadcast can reach: leads with a business address that were approved (or already emailed and
 *  never said no). Never anyone who opted out, is on the do-not-email list, has a personal mailbox,
 *  or is in a conversation. The owner must tick that they have a lawful reason to write. Sending obeys
 *  the same hours and daily limit as everything else, so a large broadcast takes several days.
 *  Server-only. */

import type { SupabaseClient } from "@supabase/supabase-js";
import { planWaCheck, type LeadWaRow } from "@/lib/phone-wa";
import { claimAndSend, type SendDeps } from "./ledger";
import type { Mailbox } from "./mailbox";
import { PERSONAL_DOMAINS, sendingState } from "./outbound";
import { insideSendingHours, type EmailSettings } from "./settings";
import { normalizeEmail } from "./suppression";
import { firstName, renderTemplate, templateProblem, type Template } from "./templates";

export const GROUP_KINDS = ["all", "segment", "country", "city", "class", "manual"] as const;
export type GroupRef = { kind: (typeof GROUP_KINDS)[number]; value: string };

/** Stages a broadcast may go to: approved and not yet answered. */
const AUDIENCE_STAGES = ["approved", "contacted", "delivered", "read", "invalid"];
const PER_TICK = 4;

export type CampaignLead = LeadWaRow & {
  name: string | null; company: string | null; designation: string | null; email: string | null;
  source_segment: string | null; city: string | null; classification: string | null; approved_at: string | null; needs_attention: boolean | null;
};

const COLUMNS = "id, name, company, designation, email, phone, whatsapp, country, wa_status, wa_checked_at, stage, replied_at, source_segment, city, classification, approved_at, needs_attention";
const FIELD = { segment: "source_segment", country: "country", city: "city", class: "classification" } as const;

export function cleanGroups(raw: unknown): GroupRef[] {
  return (Array.isArray(raw) ? raw : [])
    .filter((g: any) => g && (GROUP_KINDS as readonly string[]).includes(g.kind) && (g.kind === "all" || String(g.value ?? "").trim()))
    .slice(0, 30)
    .map((g: any) => ({ kind: g.kind, value: g.kind === "all" ? "" : String(g.value).slice(0, 120) }));
}

export const inGroups = (l: CampaignLead, groups: GroupRef[], manual: Map<string, Set<string>>) =>
  groups.some((g) => (g.kind === "all" ? true : g.kind === "manual" ? !!manual.get(g.value)?.has(l.id) : String(l[FIELD[g.kind]] ?? "") === g.value));

/** Pure: who of these leads a broadcast may be sent to. */
export function pickRecipients(
  rows: CampaignLead[],
  opts: { groups: GroupRef[]; manual: Map<string, Set<string>>; suppressed: Set<string>; includeWhatsapp: boolean; now?: number }
): CampaignLead[] {
  const plan = planWaCheck(rows, { stored: true, now: opts.now });
  const unasked = new Set(Array.from(plan.ask.values()).flat());
  const seen = new Set<string>();
  return rows.filter((l) => {
    const email = normalizeEmail(l.email);
    if (!email || seen.has(email) || opts.suppressed.has(email) || PERSONAL_DOMAINS.has(email.split("@")[1])) return false;
    if (!AUDIENCE_STAGES.includes(String(l.stage)) || (l.stage === "invalid" && !(l.wa_status === "no" && l.approved_at))) return false;
    if (l.needs_attention || l.replied_at) return false;
    if (!opts.includeWhatsapp && l.stage !== "invalid" && (plan.statuses[l.id] === "yes" || unasked.has(l.id))) return false;
    if (!inGroups(l, opts.groups, opts.manual)) return false;
    seen.add(email);
    return true;
  });
}

export async function manualMembers(admin: SupabaseClient, tenantId: string): Promise<Map<string, Set<string>>> {
  const { data, error } = await admin.from("email_group_members").select("group_id, lead_id").eq("tenant_id", tenantId).limit(20000);
  if (error) throw new Error(error.message);
  const out = new Map<string, Set<string>>();
  for (const r of (data ?? []) as { group_id: string; lead_id: string }[]) {
    if (!out.has(r.group_id)) out.set(r.group_id, new Set());
    out.get(r.group_id)!.add(r.lead_id);
  }
  return out;
}

async function emailLeads(admin: SupabaseClient, tenantId: string): Promise<CampaignLead[]> {
  const { data, error } = await admin.from("leads").select(COLUMNS).eq("tenant_id", tenantId).eq("opt_out", false).not("email", "is", null).limit(5000);
  if (error) throw new Error(error.message);
  return (data ?? []) as CampaignLead[];
}

/** Groups that build themselves from the leads: every new lead lands in them without anyone doing anything. */
export function autoGroups(rows: Pick<CampaignLead, "source_segment" | "country" | "city" | "classification">[]) {
  const count = (pick: (r: (typeof rows)[number]) => string | null) => {
    const m = new Map<string, number>();
    for (const r of rows) {
      const v = String(pick(r) ?? "").trim();
      if (v) m.set(v, (m.get(v) ?? 0) + 1);
    }
    return Array.from(m.entries()).map(([value, n]) => ({ value, count: n })).sort((a, b) => b.count - a.count).slice(0, 25);
  };
  return { segment: count((r) => r.source_segment), country: count((r) => r.country), city: count((r) => r.city), class: count((r) => r.classification) };
}

export async function loadAutoGroups(admin: SupabaseClient, tenantId: string) {
  return autoGroups(await emailLeads(admin, tenantId));
}

export async function resolveRecipients(admin: SupabaseClient, tenantId: string, groups: GroupRef[], includeWhatsapp: boolean): Promise<CampaignLead[]> {
  const [rows, manual, sup] = await Promise.all([
    emailLeads(admin, tenantId),
    manualMembers(admin, tenantId),
    admin.from("email_suppressions").select("email").eq("tenant_id", tenantId).limit(20000),
  ]);
  if (sup.error) throw new Error(sup.error.message);
  return pickRecipients(rows, { groups, manual, suppressed: new Set((sup.data ?? []).map((r: any) => r.email as string)), includeWhatsapp });
}

export const campaignTemplate = (c: { name: string; subject: string; body: string }): Template => ({ id: "campaign", name: c.name, subject: c.subject, body: c.body });

export function campaignProblem(c: { name?: unknown; subject?: unknown; body?: unknown }): string | null {
  const p = templateProblem(c);
  if (p) return p;
  return /\{\{\s*observation\s*\}\}/.test(`${c.subject} ${c.body}`) ? "{{observation}} can't be used in a broadcast." : null;
}

export function renderCampaign(c: { name: string; subject: string; body: string }, lead: Pick<CampaignLead, "name" | "company" | "designation">, settings: EmailSettings, box: Pick<Mailbox, "senderName" | "companyName">) {
  return renderTemplate(campaignTemplate(c), {
    first_name: firstName(lead), company: String(lead.company || lead.name || "").trim(), observation: "", offer: settings.offer,
    sender_name: box.senderName || box.companyName || "", my_company: box.companyName ?? "",
  });
}

type Campaign = { id: string; name: string; subject: string; body: string; step: number; status: string };

/** Sends the next few of one running broadcast. */
export async function tickCampaign(admin: SupabaseClient, tenantId: string, box: Mailbox, settings: EmailSettings, deps: SendDeps & { nowMs?: number }): Promise<number> {
  const now = deps.nowMs ?? Date.now();
  if (!insideSendingHours(settings, now)) return 0;
  const running = await admin.from("email_campaigns").select("id, name, subject, body, step, status").eq("tenant_id", tenantId).eq("status", "sending").order("started_at", { ascending: true }).limit(1);
  if (running.error) throw new Error(running.error.message);
  const campaign = (running.data?.[0] ?? null) as Campaign | null;
  if (!campaign) return 0;

  const state = await sendingState(admin, tenantId, settings, now);
  const room = Math.min(PER_TICK, state.cap - state.sentToday);
  if (room <= 0) return 0;

  const pending = await admin.from("email_campaign_recipients").select("lead_id").eq("campaign_id", campaign.id).eq("status", "pending").limit(room);
  if (pending.error) throw new Error(pending.error.message);
  if (!pending.data?.length) {
    await admin.from("email_campaigns").update({ status: "done", finished_at: new Date(now).toISOString() }).eq("id", campaign.id).eq("status", "sending");
    return 0;
  }

  let sent = 0;
  for (const { lead_id } of pending.data as { lead_id: string }[]) {
    const mark = (status: "sent" | "skipped", reason: string | null = null) =>
      admin.from("email_campaign_recipients").update({ status, reason, ...(status === "sent" ? { sent_at: new Date(now).toISOString() } : {}) }).eq("campaign_id", campaign.id).eq("lead_id", lead_id);
    const { data: lead, error } = await admin.from("leads").select("id, name, company, designation, email, replied_at, needs_attention").eq("id", lead_id).eq("tenant_id", tenantId).maybeSingle();
    if (error) throw new Error(error.message);
    const to = normalizeEmail((lead as any)?.email);
    // They may have written to us since the broadcast was started.
    if (!lead || !to || (lead as any).replied_at || (lead as any).needs_attention) { await mark("skipped", "Already in conversation with this lead, or no address"); continue; }
    const mail = renderCampaign(campaign, lead as any, settings, box);
    if (mail.ok === false) { await mark("skipped", `${mail.missing} is empty`); continue; }
    const r = await claimAndSend(admin, tenantId, box, { leadId: lead_id, to, step: campaign.step, subject: mail.subject, text: mail.text, templateId: "campaign" }, deps);
    if (r.kind === "stopped") {
      console.warn(`[email] campaign ${campaign.id} paused for now: ${r.reason}`);
      break;
    }
    if (r.kind === "sent") { sent++; await mark("sent"); } else await mark("skipped", r.reason);
  }
  return sent;
}
