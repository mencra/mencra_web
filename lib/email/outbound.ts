/** First emails to new leads: who is due, what they get, and sending it exactly once.
 *
 *  Who gets one (the owner's rule): a lead a human APPROVED, that has a business email, and that
 *  Mr. WhatsApp cannot reach. A lead that can be on WhatsApp belongs to Mr. WhatsApp.
 *
 *  Server-only. `admin` is the service-role client. */

import crypto from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { planWaCheck, type LeadWaRow } from "@/lib/phone-wa";
import { MailNotSent } from "./gmail";
import { sendDueFollowup } from "./followup";
import { sendToLead, type LeadSendResult, type MxResolver } from "./lead-send";
import { loadMailbox, type Mailbox, type sendFromMailbox } from "./mailbox";
import { observationLine } from "./personalise";
import { activeTemplates, insideSendingHours, loadSettings, localDayStartMs, minGapMinutes, saveSettings, todaysCap, type EmailSettings } from "./settings";
import { normalizeEmail } from "./suppression";
import { firstName, renderTemplate, usesVariable, type Template } from "./templates";

/** A free-provider address is somebody's own mailbox, not a business's (same rule the lead pipeline
 *  applies when it collects addresses). */
export const PERSONAL_DOMAINS = new Set([
  "gmail.com", "googlemail.com", "yahoo.com", "yahoo.co.uk", "yahoo.co.in", "ymail.com", "hotmail.com", "hotmail.co.uk", "outlook.com", "live.com",
  "msn.com", "aol.com", "icloud.com", "me.com", "mac.com", "proton.me", "protonmail.com", "gmx.com", "gmx.de", "mail.com", "yandex.com", "yandex.ru",
  "rediffmail.com", "qq.com", "163.com",
]);

/** After Gmail refuses, wait this long instead of failing again every few minutes. */
const ERROR_BACKOFF_MS = 30 * 60_000;

export type EmailLead = LeadWaRow & {
  name: string | null;
  company: string | null;
  designation: string | null;
  email: string | null;
  observation: string | null;
};

export type Audience = { ready: EmailLead[]; waitingForWhatsappCheck: number; onWhatsapp: number; personalAddress: number };

/** Sorts approved, never-contacted leads into who may be emailed and why the others may not. Pure. */
export function pickAudience(rows: EmailLead[], taken: { leadIds: Set<string>; emails: Set<string> }, now = Date.now()): Audience {
  const plan = planWaCheck(rows, { stored: true, now });
  const unasked = new Set(Array.from(plan.ask.values()).flat());
  const out: Audience = { ready: [], waitingForWhatsappCheck: 0, onWhatsapp: 0, personalAddress: 0 };
  const seen = new Set(taken.emails);
  for (const l of rows) {
    const email = normalizeEmail(l.email);
    if (!email || taken.leadIds.has(l.id)) continue;
    const notOnWa = l.stage === "invalid" && l.wa_status === "no";
    if (!notOnWa && plan.statuses[l.id] === "yes") { out.onWhatsapp++; continue; }
    if (!notOnWa && unasked.has(l.id)) { out.waitingForWhatsappCheck++; continue; }
    if (PERSONAL_DOMAINS.has(email.split("@")[1])) { out.personalAddress++; continue; }
    if (seen.has(email)) continue;
    seen.add(email);
    out.ready.push({ ...l, email });
  }
  return out;
}

export async function loadAudience(admin: SupabaseClient, tenantId: string): Promise<Audience> {
  const [leads, sent] = await Promise.all([
    admin
      .from("leads")
      .select("id, name, company, designation, email, phone, whatsapp, country, wa_status, wa_checked_at, stage, replied_at, observation")
      .eq("tenant_id", tenantId)
      .eq("opt_out", false)
      .is("contacted_at", null)
      .not("email", "is", null)
      // "invalid" + wa_status "no": approved, then found not to be on WhatsApp. Exactly Mr. Email's lead.
      .or("stage.eq.approved,and(stage.eq.invalid,wa_status.eq.no,approved_at.not.is.null)")
      .order("icp_score", { ascending: false, nullsFirst: false })
      .limit(300),
    admin.from("email_messages").select("lead_id, to_email").eq("tenant_id", tenantId).limit(10000),
  ]);
  if (leads.error) throw new Error(leads.error.message);
  if (sent.error) throw new Error(sent.error.message);
  const rows = (sent.data ?? []) as { lead_id: string; to_email: string }[];
  return pickAudience((leads.data ?? []) as EmailLead[], { leadIds: new Set(rows.map((r) => r.lead_id)), emails: new Set(rows.map((r) => r.to_email)) });
}

export type Composed = { ok: true; templateId: string; subject: string; text: string } | { ok: false; reason: string };

export async function composeFirst(
  lead: Pick<EmailLead, "name" | "company" | "designation" | "observation">,
  template: Template,
  settings: EmailSettings,
  box: Pick<Mailbox, "senderName" | "companyName">,
  line: typeof observationLine = observationLine
): Promise<Composed> {
  const company = String(lead.company || lead.name || "").trim();
  const r = renderTemplate(template, {
    first_name: firstName(lead),
    company,
    observation: usesVariable(template, "observation") && company ? await line({ company, observation: lead.observation }) : "",
    offer: settings.offer,
    sender_name: box.senderName || box.companyName || "",
    my_company: box.companyName ?? "",
  });
  if (r.ok === false) return { ok: false, reason: r.missing === "offer" ? "“What you offer” is empty." : r.missing === "my_company" ? "Company name is empty." : "This lead has no company name." };
  return { ok: true, templateId: template.id, subject: r.subject, text: r.text };
}

type Deps = { baseUrl: string | null; resolveMx?: MxResolver; send?: typeof sendFromMailbox; line?: typeof observationLine };

export type Outcome =
  | { kind: "sent"; to: string; subject: string; leadId: string }
  /** This lead cannot be mailed; the next one can be tried. */
  | { kind: "skipped"; reason: string }
  /** Something is wrong for every lead (setup, database, Gmail): stop. */
  | { kind: "stopped"; reason: string; mailFault: boolean };

export async function sendFirstEmail(
  admin: SupabaseClient,
  tenantId: string,
  box: Mailbox,
  settings: EmailSettings,
  lead: EmailLead,
  template: Template,
  deps: Deps
): Promise<Outcome> {
  const mail = await composeFirst(lead, template, settings, box, deps.line);
  if (mail.ok === false) return { kind: "skipped", reason: mail.reason };

  // Claim first. Whoever loses the unique key does not send.
  // When replies are caught by our own domain, each email carries its own private return address.
  const replyDomain = process.env.EMAIL_REPLY_DOMAIN?.trim();
  const replyToken = replyDomain ? crypto.randomBytes(9).toString("hex") : null;
  const claim = await admin
    .from("email_messages")
    .insert({ tenant_id: tenantId, lead_id: lead.id, step: 0, to_email: lead.email, template_id: mail.templateId, subject: mail.subject, body: mail.text, status: "sending", reply_token: replyToken })
    .select("id")
    .single();
  if (claim.error || !claim.data) {
    if (claim.error?.code === "23505") return { kind: "skipped", reason: "This lead has already been emailed." };
    return { kind: "stopped", reason: claim.error?.message ?? "The send record could not be saved.", mailFault: false };
  }
  const row = (patch: Record<string, unknown>) => admin.from("email_messages").update(patch).eq("id", (claim.data as { id: string }).id);
  const release = () => admin.from("email_messages").delete().eq("id", (claim.data as { id: string }).id);

  let result: LeadSendResult;
  try {
    result = await sendToLead(admin, tenantId, box, { leadId: lead.id, subject: mail.subject, text: mail.text, replyTo: replyToken ? `r-${replyToken}@${replyDomain}` : null }, deps);
  } catch (e: any) {
    const reason = String(e?.message ?? "send failed");
    // Refused for certain: free the claim so it can go later. Otherwise it may have left: keep it.
    if (e instanceof MailNotSent) await release();
    else await row({ status: "unknown", error: reason.slice(0, 500) });
    return { kind: "stopped", reason, mailFault: true };
  }

  if (result.ok === false) {
    if (result.code === "footer_incomplete" || result.code === "no_public_url" || result.retry) {
      await release();
      return { kind: "stopped", reason: result.reason, mailFault: false };
    }
    await row({ status: "blocked", error: result.reason });
    return { kind: "skipped", reason: result.reason };
  }

  const now = new Date().toISOString();
  const saved = await row({ status: "sent", provider_id: result.id, thread_id: result.threadId, sent_at: now });
  if (saved?.error) console.error("[email] sent but could not be marked sent:", saved.error.message);
  const moved = await admin.from("leads").update({ stage: "contacted", contacted_at: now, updated_at: now }).eq("id", lead.id).eq("tenant_id", tenantId).in("stage", ["approved", "invalid"]);
  if (moved?.error) console.error("[email] sent but the lead was not moved to contacted:", moved.error.message);
  return { kind: "sent", to: result.to, subject: mail.subject, leadId: lead.id };
}

export type SendingState = { sentToday: number; cap: number; firstSentMs: number | null; lastSentMs: number | null; total: number };

export async function sendingState(admin: SupabaseClient, tenantId: string, s: EmailSettings, nowMs: number): Promise<SendingState> {
  // Everything that may have reached an inbox counts against the limit, not only confirmed sends.
  const q = () => admin.from("email_messages").select("created_at", { count: "exact" }).eq("tenant_id", tenantId).in("status", ["sending", "sent", "unknown"]);
  const [today, first, last] = await Promise.all([
    q().gte("created_at", new Date(localDayStartMs(nowMs, s.tz_offset)).toISOString()).limit(1),
    q().order("created_at", { ascending: true }).limit(1),
    q().order("created_at", { ascending: false }).limit(1),
  ]);
  const failed = today.error ?? first.error ?? last.error;
  if (failed) throw new Error(failed.message);
  const at = (r: typeof first) => (r.data?.[0] ? Date.parse((r.data[0] as { created_at: string }).created_at) : null);
  const firstSentMs = at(first);
  return { sentToday: today.count ?? 0, cap: todaysCap(s, firstSentMs, nowMs), firstSentMs, lastSentMs: at(last), total: first.count ?? 0 };
}

/** Sends at most ONE first email for the tenant. `manual` is the owner pressing "Send next now":
 *  it ignores the clock and the spacing, never the daily limit or any safety check. */
export async function sendNext(
  admin: SupabaseClient,
  tenantId: string,
  deps: Deps & { manual?: boolean; nowMs?: number }
): Promise<Outcome | { kind: "idle"; reason: string }> {
  const now = deps.nowMs ?? Date.now();
  const idle = (reason: string) => ({ kind: "idle" as const, reason });

  const settings = await loadSettings(admin, tenantId);
  if (!deps.manual) {
    if (!settings.auto_send) return idle("Automatic sending is off.");
    if (!insideSendingHours(settings, now)) return idle("Outside sending hours.");
    if (settings.last_error_at && now - Date.parse(settings.last_error_at) < ERROR_BACKOFF_MS) return idle("Paused after the last error.");
  }
  const box = await loadMailbox(admin, tenantId);
  if (!box) return idle("Email is not connected.");
  const templates = activeTemplates(settings);
  if (!templates.length) return idle("No template is switched on.");

  const state = await sendingState(admin, tenantId, settings, now);
  if (state.sentToday >= state.cap) return idle(`Today's limit is used up (${state.cap}).`);
  if (!deps.manual && state.lastSentMs && now - state.lastSentMs < minGapMinutes(settings, state.cap) * 60_000) return idle("Do email ke beech waqfa.");

  const remember = async (outcome: Outcome) => {
    if (outcome.kind === "stopped" && outcome.mailFault) {
      await saveSettings(admin, tenantId, { ...settings, last_error: outcome.reason.slice(0, 300), last_error_at: new Date(now).toISOString() });
    } else if (outcome.kind === "sent" && settings.last_error) {
      await saveSettings(admin, tenantId, { ...settings, last_error: null, last_error_at: null });
    }
    return outcome;
  };

  // Someone already written to comes before a stranger.
  if (settings.followups && !deps.manual) {
    const chase = await sendDueFollowup(admin, tenantId, box, settings, deps, now);
    if (chase?.kind === "sent") return remember({ kind: "sent", to: chase.to, subject: "follow-up", leadId: "" });
    if (chase?.kind === "stopped") return remember(chase);
  }

  const { ready } = await loadAudience(admin, tenantId);
  let skipped = "";
  for (let i = 0; i < Math.min(5, ready.length); i++) {
    const lead = ready[i];
    // Templates take turns, so their results can be compared.
    const outcome = await sendFirstEmail(admin, tenantId, box, settings, lead, templates[(state.total + i) % templates.length], deps);
    if (outcome.kind === "skipped") { skipped = outcome.reason; continue; }
    return remember(outcome);
  }
  return idle(skipped || "No approved lead is waiting for an email.");
}
