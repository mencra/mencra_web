import { NextRequest } from "next/server";
import { bad, good, isUuid, withTenant } from "@/lib/email/api";
import { campaignProblem, cleanGroups, renderCampaign, resolveRecipients } from "@/lib/email/campaigns";
import { footerFor } from "@/lib/email/lead-send";
import { loadMailbox } from "@/lib/email/mailbox";
import { oneLine } from "@/lib/email/mime";
import { loadSettings, todaysCap } from "@/lib/email/settings";

/** Broadcasts. POST { action: "preview" | "create" | "start" | "pause" | "resume" | "cancel" }. */

export async function GET() {
  return withTenant(async (admin, tenantId) => {
    const list = await admin.from("email_campaigns").select("id, name, subject, status, total, created_at, groups").eq("tenant_id", tenantId).order("created_at", { ascending: false }).limit(20);
    if (list.error) throw new Error(list.error.message);
    const campaigns = await Promise.all(
      (list.data ?? []).map(async (c: any) => {
        const count = async (status: string) => (await admin.from("email_campaign_recipients").select("lead_id", { count: "exact", head: true }).eq("campaign_id", c.id).eq("status", status)).count ?? 0;
        const [sent, skipped] = await Promise.all([count("sent"), count("skipped")]);
        return { ...c, sent, skipped };
      })
    );
    return good({ campaigns });
  });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  return withTenant(async (admin, tenantId) => {
    const [box, settings] = await Promise.all([loadMailbox(admin, tenantId), loadSettings(admin, tenantId)]);
    const groups = cleanGroups(body?.groups);
    const draft = {
      name: oneLine(String(body?.name ?? "")).slice(0, 60),
      subject: oneLine(String(body?.subject ?? "")).slice(0, 150),
      body: String(body?.body ?? "").replace(/\r\n/g, "\n").trim().slice(0, 3000),
    };

    if (body?.action === "preview" || body?.action === "create") {
      const problem = campaignProblem(draft);
      if (problem) return bad(problem);
      if (!groups.length) return bad("Kam se kam ek group chunein.");
      const people = await resolveRecipients(admin, tenantId, groups, body.include_whatsapp === true);
      if (body.action === "preview") {
        const lead = people[0] ?? { name: "Sample Trading LLC", company: "Sample Trading LLC", designation: null };
        const who = { senderName: box?.senderName ?? null, companyName: box?.companyName ?? "Your Company", postalAddress: box?.postalAddress ?? "Your business address" };
        const mail = renderCampaign(draft, lead, settings, who);
        if (mail.ok === false) return bad(mail.missing === "offer" ? "Pehle “What you offer” likhein." : `${mail.missing} khali hai.`);
        const cap = todaysCap(settings, Date.now() - 30 * 86_400_000, Date.now());
        return good({ count: people.length, days: Math.ceil(people.length / Math.max(1, cap)), subject: mail.subject, text: `${mail.text}\n\n${footerFor(who, "[unsubscribe link]")}` });
      }
      if (body.consent !== true) return bad("Pehle tick karein ki in logon ko email karne ki wajah aapke paas hai.");
      const last = await admin.from("email_campaigns").select("step").eq("tenant_id", tenantId).order("step", { ascending: false }).limit(1);
      if (last.error) throw new Error(last.error.message);
      const step = Math.max(999, last.data?.[0]?.step ?? 999) + 1;
      const { data, error } = await admin
        .from("email_campaigns")
        .insert({ tenant_id: tenantId, ...draft, name: draft.name, groups, include_whatsapp: body.include_whatsapp === true, consent: true, step })
        .select("id")
        .single();
      if (error) throw new Error(error.message);
      return good({ id: data.id });
    }

    if (!isUuid(body?.id)) return bad("Broadcast nahi mila.");
    const found = await admin.from("email_campaigns").select("id, groups, include_whatsapp, consent, status").eq("id", body.id).eq("tenant_id", tenantId).maybeSingle();
    if (found.error) throw new Error(found.error.message);
    const c = found.data as { id: string; groups: unknown; include_whatsapp: boolean; consent: boolean; status: string } | null;
    if (!c) return bad("Broadcast nahi mila.", 404);
    const move = (from: string[], status: string, extra: Record<string, unknown> = {}) =>
      admin.from("email_campaigns").update({ status, ...extra }).eq("id", c.id).eq("tenant_id", tenantId).in("status", from).select("id");

    if (body.action === "start") {
      if (!box) return bad("Pehle email connect karein.");
      if (!box.companyName || !box.postalAddress) return bad("Company name aur business address bharein (Connect → Email).");
      if (!c.consent) return bad("Consent tick nahi hai.");
      const people = await resolveRecipients(admin, tenantId, cleanGroups(c.groups), c.include_whatsapp);
      if (!people.length) return bad("In groups mein bhejne layak koi lead nahi hai.");
      // Whoever flips the status first owns the start; a double click does nothing.
      const claimed = await move(["draft"], "sending", { started_at: new Date().toISOString(), total: people.length });
      if (claimed.error) throw new Error(claimed.error.message);
      if (!claimed.data?.length) return bad("Ye broadcast pehle hi start ho chuka hai.", 409);
      for (let i = 0; i < people.length; i += 500) {
        const { error } = await admin
          .from("email_campaign_recipients")
          .upsert(people.slice(i, i + 500).map((l) => ({ campaign_id: c.id, lead_id: l.id, tenant_id: tenantId })), { onConflict: "campaign_id,lead_id", ignoreDuplicates: true });
        if (error) {
          await move(["sending"], "draft");
          throw new Error(error.message);
        }
      }
      return good({ total: people.length });
    }

    const moves: Record<string, [string[], string]> = { pause: [["sending"], "paused"], resume: [["paused"], "sending"], cancel: [["draft", "sending", "paused"], "cancelled"] };
    const m = moves[String(body.action)];
    if (!m) return bad("Unknown action.");
    const r = await move(m[0], m[1]);
    if (r.error) throw new Error(r.error.message);
    return r.data?.length ? good() : bad("Is broadcast pe ye abhi nahi ho sakta.", 409);
  });
}
