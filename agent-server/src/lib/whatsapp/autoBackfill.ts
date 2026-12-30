/** Replies stored before automatic ones were recognised (re-test 30 Dec, R2). Marks each, and takes back the reply count and
 *  the "Needs you" flag from a lead that has only ever sent automatic messages. Deletes nothing. */
import { supabase } from "../../supabase.js";
import { isAutoReply } from "./autoDetect.js";

let running = false;

export async function backfillAutoReplies(limit = 200): Promise<number> {
  if (running) return 0;
  running = true;
  try {
    // A missing column (migration 056 not applied) reads as nothing to do.
    const { data, error } = await supabase.from("outreach_messages").select("id, tenant_id, lead_id, body").eq("direction", "in").is("is_auto", null).limit(limit);
    if (error || !data?.length) return 0;
    const touched = new Map<string, string>();
    for (const m of data as { id: string; tenant_id: string; lead_id: string | null; body: string | null }[]) {
      const automatic = isAutoReply(m.body ?? "");
      await supabase.from("outreach_messages").update({ is_auto: automatic }).eq("id", m.id);
      if (automatic && m.lead_id) touched.set(m.lead_id, m.tenant_id);
    }
    for (const [leadId, tenantId] of Array.from(touched)) await clearIfOnlyAutomatic(tenantId, leadId);
    return data.length;
  } finally {
    running = false;
  }
}

async function clearIfOnlyAutomatic(tenantId: string, leadId: string): Promise<void> {
  const { data } = await supabase.from("outreach_messages").select("body, is_auto").eq("tenant_id", tenantId).eq("lead_id", leadId).eq("direction", "in").limit(200);
  const rows = (data ?? []) as { body: string | null; is_auto: boolean | null }[];
  if (!rows.length || !rows.every((r) => r.is_auto ?? isAutoReply(r.body ?? ""))) return;
  const { data: lead } = await supabase.from("leads").select("stage").eq("id", leadId).eq("tenant_id", tenantId).maybeSingle();
  // A stage past "replied" or "in conversation" was set by something real (a meeting, a sale): left alone.
  if (!["replied", "in_conversation", "contacted", "delivered", "read"].includes(String((lead as any)?.stage))) return;
  const stage = ["replied", "in_conversation"].includes(String((lead as any).stage)) ? "contacted" : (lead as any).stage;
  await supabase.from("leads").update({ stage, replied_at: null, needs_attention: false, needs_attention_reason: null, updated_at: new Date().toISOString() }).eq("id", leadId).eq("tenant_id", tenantId);
}
