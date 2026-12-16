/** The "never email this address again" list (migration 046). Every function takes the SERVICE ROLE
 *  client: the table has no write policy, and the caller has already established the tenant. */

import type { SupabaseClient } from "@supabase/supabase-js";
import { isEmailAddress } from "./mime";

export type SuppressionReason = "unsubscribe" | "complaint" | "bounce" | "manual";

/** The recipient's own words. Nobody on the sending side may take these back. */
export const PERMANENT: SuppressionReason[] = ["unsubscribe", "complaint"];

export function normalizeEmail(v: unknown): string | null {
  const e = String(v ?? "").trim().toLowerCase();
  return isEmailAddress(e) ? e : null;
}

const escapeLike = (v: string) => v.replace(/[\\%_]/g, "\\$&");

/** Throws when the list cannot be read: "could not check" must never be read as "not on it". */
export async function isSuppressed(admin: SupabaseClient, tenantId: string, email: string): Promise<boolean> {
  const { data, error } = await admin.from("email_suppressions").select("email").eq("tenant_id", tenantId).eq("email", email).maybeSingle();
  if (error) throw new Error(error.message);
  return !!data;
}

export async function suppress(
  admin: SupabaseClient,
  tenantId: string,
  email: string,
  reason: SuppressionReason,
  leadId: string | null = null
): Promise<void> {
  const permanent = PERMANENT.includes(reason);
  // Someone who asked to stop is also closed as a lead, so WhatsApp and the follow-ups see it too.
  // A bounce or a manual entry says nothing about the person, only about this address.
  if (permanent) {
    const now = new Date().toISOString();
    const { error } = await admin
      .from("leads")
      .update({ opt_out: true, opt_out_at: now, stage: "opted_out", updated_at: now })
      .eq("tenant_id", tenantId)
      .ilike("email", escapeLike(email));
    if (error) throw new Error(error.message);
  }
  // A permanent reason overwrites a weaker one; a weaker one never overwrites what is there.
  const { error } = await admin
    .from("email_suppressions")
    .upsert({ tenant_id: tenantId, email, reason, lead_id: leadId }, { onConflict: "tenant_id,email", ignoreDuplicates: !permanent });
  if (error) throw new Error(error.message);
}

/** Only entries the owner made themselves (or a bounce they want to retry) can be removed. */
export async function unsuppress(admin: SupabaseClient, tenantId: string, email: string): Promise<boolean> {
  const { data, error } = await admin
    .from("email_suppressions")
    .delete()
    .eq("tenant_id", tenantId)
    .eq("email", email)
    .in("reason", ["manual", "bounce"])
    .select("email");
  if (error) throw new Error(error.message);
  return !!data?.length;
}

export async function listSuppressions(admin: SupabaseClient, tenantId: string) {
  const { data, error, count } = await admin
    .from("email_suppressions")
    .select("email, reason, created_at", { count: "exact" })
    .eq("tenant_id", tenantId)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(error.message);
  return { items: data ?? [], total: count ?? data?.length ?? 0 };
}
