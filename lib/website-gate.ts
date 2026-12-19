/** Leads, WhatsApp and Email open only once the workspace has a website (owner 2026-12-19). A website typed in, or one
 *  connected for publishing, both count. A read that fails never locks anybody out. */
export async function lacksWebsite(supabase: any, tenantId: string): Promise<boolean> {
  const [tenant, connected] = await Promise.all([
    supabase.from("tenants").select("website_url").eq("id", tenantId).maybeSingle(),
    supabase.from("integrations").select("id", { count: "exact", head: true }).eq("tenant_id", tenantId).eq("status", "connected").in("type", ["wordpress", "webhook"]),
  ]);
  if (tenant.error || !tenant.data) return false;
  return !String(tenant.data.website_url ?? "").trim() && !(connected.count > 0);
}
