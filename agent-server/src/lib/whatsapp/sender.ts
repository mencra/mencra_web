import { loadTenantProfile } from "../tenantProfile.js";
import { supabase } from "../../supabase.js";
import { loadActiveProfile } from "../siteProfile.js";
import { senderIdentity } from "../leads/identity.js";

export const NO_SENDER_NAME = "Add your name in Site Brain (\"Your name\") before sending. Leads see it in the first message.";

/** What still has to be filled in before anything is sent (guide P3): name, products, countries. null = ready. */
export async function missingSetup(tenantId: string): Promise<string | null> {
  const [name, profile, site] = await Promise.all([senderName(tenantId), loadTenantProfile(tenantId), loadActiveProfile(tenantId).catch(() => null)]);
  const geoScope = ((site?.profile as any)?.buyer_profile?.geo_scope ?? []) as unknown[];
  const missing = [
    !name && "your name",
    !profile.offering.items.length && "your products or services",
    !profile.ideal_customer.places.length && !geoScope.length && "your countries",
  ].filter(Boolean);
  return missing.length ? `Before sending, add: ${missing.join(", ")}.` : null;
}

/** The person the messages are from, or null. No name = no first message goes out (guide P3). */
export async function senderName(tenantId: string): Promise<string | null> {
  const { data: tenant } = await supabase.from("tenants").select("name, website_url, icp_profile").eq("id", tenantId).maybeSingle();
  const profile = (await loadActiveProfile(tenantId).catch(() => null))?.profile as any;
  return senderIdentity(tenant as any, profile?.owner_name).personName;
}
