/** The tenant's connected sending mailbox. Server-only: it decrypts the refresh token.
 *
 *  Stored in `integrations` (type "gmail"), one per tenant. `provider` is what picks the driver, so
 *  a second kind of mailbox (own domain) is a new branch in sendFromMailbox, not a new feature. */

import type { SupabaseClient } from "@supabase/supabase-js";
import { accessTokenFor } from "@/lib/google";
import { MailNotSent, explainGmailError, gmailSend } from "./gmail";
import type { OutgoingMail } from "./mime";

export const MAILBOX_TYPE = "gmail";

export type Mailbox = {
  provider: "gmail";
  email: string;
  senderName: string | null;
  /** Printed in the footer of every email to a lead; nothing is sent to a lead without both. */
  companyName?: string | null;
  postalAddress?: string | null;
  refreshToken: string; // encrypted at rest
  scopes: string[];
  lastTestAt?: string | null;
};

export async function loadMailbox(supabase: SupabaseClient, tenantId: string): Promise<Mailbox | null> {
  const { data, error } = await supabase
    .from("integrations")
    .select("encrypted_credentials")
    .eq("tenant_id", tenantId)
    .eq("type", MAILBOX_TYPE)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  // A failed read is not "not connected": saying so would send the owner to reconnect a working mailbox.
  if (error) throw new Error(error.message);
  const box = data?.encrypted_credentials as Mailbox | undefined;
  return box?.refreshToken ? box : null;
}

export async function saveMailbox(supabase: SupabaseClient, tenantId: string, box: Mailbox): Promise<void> {
  // Insert first, then drop the older rows: a failed insert leaves the old connection working.
  const { data, error } = await supabase
    .from("integrations")
    .insert({
      tenant_id: tenantId,
      type: MAILBOX_TYPE,
      status: "connected",
      encrypted_credentials: box as unknown as Record<string, unknown>,
      updated_at: new Date().toISOString(),
    })
    .select("id")
    .single();
  if (error || !data) throw new Error(error?.message ?? "The mailbox was not saved.");
  await supabase.from("integrations").delete().eq("tenant_id", tenantId).eq("type", MAILBOX_TYPE).neq("id", data.id);
}

export async function deleteMailbox(supabase: SupabaseClient, tenantId: string): Promise<void> {
  // Deliberately no call to Google's revoke endpoint: revoking drops the whole grant for this app
  // on that account, which would also cut the tenant's Calendar and Search Console connection.
  const { error } = await supabase.from("integrations").delete().eq("tenant_id", tenantId).eq("type", MAILBOX_TYPE);
  if (error) throw new Error(error.message);
}

export async function mailboxToken(box: Mailbox): Promise<string> {
  try {
    return await accessTokenFor({ refreshToken: box.refreshToken, scopes: box.scopes });
  } catch (e: any) {
    throw new MailNotSent(explainGmailError(401, String(e?.message ?? "")));
  }
}

export async function sendFromMailbox(
  box: Mailbox,
  mail: Omit<OutgoingMail, "from">,
  opts: { threadId?: string | null } = {}
): Promise<{ id: string; threadId: string | null }> {
  const token = await mailboxToken(box);
  return gmailSend(token, { ...mail, from: { email: box.email, name: box.senderName } }, fetch, opts.threadId);
}

/** Can this mailbox see replies? Only when the owner gave the extra permission. */
export const canReadReplies = (box: Pick<Mailbox, "scopes">) => (box.scopes ?? []).includes("https://www.googleapis.com/auth/gmail.readonly");
