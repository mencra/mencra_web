/** Whether the first reading of a website is still going, in words the chat can repeat. */
import type { SupabaseClient } from "@supabase/supabase-js";

const STEPS: Record<string, string> = { crawler: "reading the website", analyst: "understanding the business", audit: "auditing the website" };

export async function setupProgress(supabase: SupabaseClient, tenantId: string): Promise<string | null> {
  try {
    const since = new Date(Date.now() - 45 * 60_000).toISOString();
    const { data } = await supabase.from("jobs_log").select("agent").eq("tenant_id", tenantId).in("agent", Object.keys(STEPS)).in("status", ["queued", "running"]).gte("created_at", since);
    const now = Array.from(new Set((data ?? []).map((r: { agent: string }) => STEPS[r.agent])));
    return now.length ? `STILL PROCESSING: ${now.join(", ")}. Tell the user it is still in progress (the dashboard shows it) and to ask again in a few minutes. Do NOT say the site has no services or details.` : null;
  } catch {
    return null;
  }
}
