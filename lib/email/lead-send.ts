/** THE ONE DOOR to a lead's inbox. Templates, AI replies, follow-ups and broadcasts all send through
 *  sendToLead, so the do-not-email list, the opt-out flag, the footer and the unsubscribe headers
 *  cannot be forgotten by a new feature. The footer is added here, by code, never by a model.
 *
 *  Server-only. `admin` is the service-role client. */

import { resolveMx as dnsResolveMx } from "node:dns/promises";
import type { SupabaseClient } from "@supabase/supabase-js";
import { sendFromMailbox, type Mailbox } from "./mailbox";
import { isSuppressed, normalizeEmail } from "./suppression";
import { unsubscribeUrl } from "./unsubscribe";
import { entitlement, periodStartMs, monthlyResetMs, nextDayResetMs, limitMessage } from "../plan-limits";

export type BlockCode = "plan_limit" | "no_lead" | "no_address" | "role_address" | "opted_out" | "suppressed" | "footer_incomplete" | "no_public_url" | "dead_domain" | "check_failed";

export type LeadSendResult =
  | { ok: true; id: string; threadId: string | null; to: string }
  /** retry: true means "we could not check", not "never". */
  | { ok: false; code: BlockCode; reason: string; retry: boolean };

/** Addresses that are machines or complaint desks, never a person to sell to. */
const ROLE = /^(no-?reply|do-?not-?reply|mailer-daemon|postmaster|abuse|bounces?|unsubscribe)([+._-][^@]*)?@/;

export type MxResolver = (domain: string) => Promise<{ exchange: string }[]>;

/** Catches mistyped and dead domains before they become bounces, which damage the sender's
 *  reputation. "unknown" (DNS trouble) is not "dead". */
export async function mailDomain(email: string, resolveMx: MxResolver = dnsResolveMx): Promise<"ok" | "dead" | "unknown"> {
  try {
    const records = await resolveMx(email.split("@")[1]);
    return records.some((r) => r.exchange && r.exchange !== ".") ? "ok" : "dead";
  } catch (e: any) {
    return e?.code === "ENOTFOUND" || e?.code === "ENODATA" ? "dead" : "unknown";
  }
}

export function footerFor(box: Pick<Mailbox, "senderName" | "companyName" | "postalAddress">, link: string, short = false): string {
  // Inside a running conversation a full legal block under every line reads like a robot: a signature and the way out are enough.
  if (short) return ["--", [box.senderName, box.companyName].filter(Boolean).join(", "), `To stop receiving our emails: ${link}`].join("\n");
  return [
    "--",
    ...[box.senderName, box.companyName, box.postalAddress].filter(Boolean),
    "",
    `You received this business email from ${box.companyName}. To stop receiving our emails, unsubscribe here:`,
    link,
  ].join("\n");
}

/** People emailed for the FIRST time since a moment: those with a message since then and none before it. null = could not be counted. */
export async function emailFirstTimerIds(admin: SupabaseClient, tenantId: string, sinceIso: string): Promise<string[] | null> {
  const rows = () => admin.from("email_messages").select("lead_id").eq("tenant_id", tenantId).in("status", ["sending", "sent", "unknown"]).limit(20000);
  const recent = await rows().gte("created_at", sinceIso);
  if (recent.error) return null;
  const ids = Array.from(new Set(((recent.data ?? []) as { lead_id: string }[]).map((r) => r.lead_id)));
  const older = ids.length ? await rows().lt("created_at", sinceIso).in("lead_id", ids) : { data: [], error: null };
  if (older.error) return null;
  const known = new Set(((older.data ?? []) as { lead_id: string }[]).map((r) => r.lead_id));
  return ids.filter((id) => !known.has(id));
}

/** The plan's number of people emailed for the FIRST time per day. Replies and follow-ups to
 *  somebody already written to are never held back by it. Returns why not, or null. A count that
 *  cannot be taken lets the email go: the mailbox's own daily limit still applies. */
async function planRoom(admin: SupabaseClient, tenantId: string, leadId: string): Promise<string | null> {
  try {
    let tenant: any = await admin.from("tenants").select("plan, plan_until, created_at").eq("id", tenantId).maybeSingle();
    if (tenant.error) tenant = await admin.from("tenants").select("plan, created_at").eq("id", tenantId).maybeSingle();
    if (tenant.error || !tenant.data) return null;
    const t = tenant.data as any;
    const ent = entitlement(t.plan, t.created_at);
    const allowed = ent.limits.emailNew;
    const dayStart = new Date(new Date().setUTCHours(0, 0, 0, 0)).toISOString();
    const today = await emailFirstTimerIds(admin, tenantId, dayStart);
    // This email's own record is already written, so today's list includes the lead if it is new.
    if (today && today.includes(leadId) && today.length > allowed) {
      return allowed === 0 ? "Your free trial has ended. Choose a plan to email new leads." : limitMessage({ what: "new email leads", cap: allowed, scope: "day", plan: t.plan === "growth" || t.plan === "starter" ? t.plan : "free", resetAt: nextDayResetMs(), trial: ent.tier === "trial" });
    }
    // The plan's number for the whole month (the trial: its 7 days).
    const month = await emailFirstTimerIds(admin, tenantId, new Date(periodStartMs(t.plan, t.created_at, t.plan_until)).toISOString());
    if (month && month.includes(leadId) && month.length > ent.monthly.emailNew) {
      return limitMessage({ what: "new email leads", cap: ent.monthly.emailNew, scope: "month", plan: t.plan === "growth" || t.plan === "starter" ? t.plan : "free", resetAt: monthlyResetMs(t.plan, t.plan_until), trial: ent.tier === "trial" });
    }
    return null;
  } catch {
    return null;
  }
}

export async function sendToLead(
  admin: SupabaseClient,
  tenantId: string,
  box: Mailbox,
  mail: {
    leadId: string;
    subject: string;
    text: string;
    /** A reply inside an existing conversation. */
    thread?: { threadId: string | null; inReplyTo: string | null; references: string | null };
    replyTo?: string | null;
    shortFooter?: boolean;
  },
  opts: { baseUrl: string | null; resolveMx?: MxResolver; send?: typeof sendFromMailbox }
): Promise<LeadSendResult> {
  const no = (code: BlockCode, reason: string, retry = false): LeadSendResult => ({ ok: false, code, reason, retry });

  if (!box.companyName || !box.postalAddress) return no("footer_incomplete", "Add your company name and business address (Connect → Email).");
  if (!opts.baseUrl) return no("no_public_url", "No public https address for the unsubscribe link (APP_PUBLIC_URL).");

  const lead = await admin.from("leads").select("id, email, opt_out, stage").eq("id", mail.leadId).eq("tenant_id", tenantId).maybeSingle();
  if (lead.error) return no("check_failed", "Could not check the lead.", true);
  if (!lead.data) return no("no_lead", "Lead not found.");
  const row = lead.data as { email: string | null; opt_out: boolean | null; stage: string | null };
  const to = normalizeEmail(row.email);
  if (!to) return no("no_address", "This lead's email address is not valid.");
  if (ROLE.test(to)) return no("role_address", "This is not a person's address (no-reply / postmaster).");
  if (row.opt_out || row.stage === "opted_out") return no("opted_out", "This lead asked not to be messaged.");

  const domain = await mailDomain(to, opts.resolveMx);
  if (domain === "dead") return no("dead_domain", "This email's domain does not accept mail (it would bounce).");
  if (domain === "unknown") return no("check_failed", "Could not check the email domain right now.", true);

  // Last thing before sending: someone may have unsubscribed a second ago.
  try {
    if (await isSuppressed(admin, tenantId, to)) return no("suppressed", "This address is on the do-not-email list.");
  } catch (e: any) {
    console.error("[email] suppression check failed (is migration 046 applied?):", e?.message);
    return no("check_failed", "The do-not-email list could not be checked, so nothing was sent.", true);
  }

  const room = await planRoom(admin, tenantId, mail.leadId);
  if (room) return no("plan_limit", room, true);

  const link = unsubscribeUrl(opts.baseUrl, { tenantId, email: to, leadId: mail.leadId });
  const sent = await (opts.send ?? sendFromMailbox)(box, {
    to,
    subject: mail.subject,
    text: `${mail.text.trim()}\n\n${footerFor(box, link, mail.shortFooter)}`,
    replyTo: mail.replyTo ?? null,
    headers: {
      "List-Unsubscribe": `<${link}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      ...(mail.thread?.inReplyTo ? { "In-Reply-To": mail.thread.inReplyTo } : {}),
      ...(mail.thread?.references || mail.thread?.inReplyTo ? { References: [mail.thread.references, mail.thread.inReplyTo].filter(Boolean).join(" ").slice(-900) } : {}),
    },
  }, { threadId: mail.thread?.threadId ?? null });
  return { ok: true, ...sent, to };
}
