import { good, withTenant } from "@/lib/email/api";

/** The inbox: one line per lead there has been email with, newest first, "needs you" on top. */
export async function GET() {
  return withTenant(async (admin, tenantId) => {
    const [out, inn] = await Promise.all([
      admin.from("email_messages").select("lead_id, subject, created_at").eq("tenant_id", tenantId).order("created_at", { ascending: false }).limit(400),
      admin.from("email_inbound").select("lead_id, summary, action, created_at").eq("tenant_id", tenantId).order("created_at", { ascending: false }).limit(400),
    ]);
    const failed = out.error ?? inn.error;
    if (failed) throw new Error(failed.message);

    type Row = { leadId: string; last: string; preview: string; replied: boolean };
    const byLead = new Map<string, Row>();
    for (const m of (inn.data ?? []) as any[]) {
      if (!byLead.has(m.lead_id)) byLead.set(m.lead_id, { leadId: m.lead_id, last: m.created_at, preview: m.summary ?? "", replied: true });
    }
    for (const m of (out.data ?? []) as any[]) {
      const row = byLead.get(m.lead_id);
      if (!row) byLead.set(m.lead_id, { leadId: m.lead_id, last: m.created_at, preview: m.subject ?? "", replied: false });
      else if (m.created_at > row.last) row.last = m.created_at;
    }
    const rows = Array.from(byLead.values()).sort((a, b) => b.last.localeCompare(a.last)).slice(0, 100);
    if (!rows.length) return good({ threads: [] });

    const leads = await admin.from("leads").select("id, company, name, email, stage, needs_attention").eq("tenant_id", tenantId).in("id", rows.map((r) => r.leadId));
    if (leads.error) throw new Error(leads.error.message);
    const byId = new Map((leads.data ?? []).map((l: any) => [l.id, l]));
    const threads = rows
      .filter((r) => byId.has(r.leadId))
      .map((r) => {
        const l: any = byId.get(r.leadId);
        return { ...r, company: l.company || l.name || l.email, email: l.email, stage: l.stage, needsYou: l.needs_attention === true };
      })
      .sort((a, b) => Number(b.needsYou) - Number(a.needsYou) || b.last.localeCompare(a.last));
    return good({ threads });
  });
}
