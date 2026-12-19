/** What happened between MenCra and a custom website, newest first, kept on the tenant's webhook row so no table is
 *  needed. Same code in agent-server/src/lib/connectionLog.ts. */
export type LogEntry = { at: string; what: "connect" | "publish" | "unpublish"; ok: boolean; url: string; message: string };

export async function addLog(supabase: any, tenantId: string, entry: Omit<LogEntry, "at">): Promise<void> {
  try {
    const { data: row } = await supabase.from("integrations").select("id, encrypted_credentials").eq("tenant_id", tenantId).eq("type", "webhook")
      .order("updated_at", { ascending: false }).limit(1).maybeSingle();
    const creds = row?.encrypted_credentials ?? {};
    const encrypted_credentials = { ...creds, log: [{ at: new Date().toISOString(), ...entry }, ...(creds.log ?? [])].slice(0, 15) };
    // updated_at is left alone: it says when the connection last changed, not when it was last used.
    if (row) await supabase.from("integrations").update({ encrypted_credentials }).eq("id", row.id);
    else await supabase.from("integrations").insert({ tenant_id: tenantId, type: "webhook", status: "disconnected", encrypted_credentials });
  } catch { /* a log must never break the thing it records */ }
}

/** A website's own short "error" text, when it sends one as JSON. */
export async function siteReason(res: Response): Promise<string> {
  const data = await res.json().catch(() => null);
  return typeof data?.error === "string" ? ` Your website says: “${data.error.slice(0, 200)}”` : "";
}
