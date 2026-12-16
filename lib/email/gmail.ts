/** Gmail driver for Mr. Email. Sends over HTTPS (the host blocks SMTP ports on its lower plans) and
 *  asks for SEND-ONLY access: this product cannot read the customer's inbox with this grant.
 *
 *  The grant is separate from the Search Console / Calendar one (lib/google.ts): its own consent,
 *  its own refresh token, its own row, so connecting or dropping one never touches the other. It
 *  reuses the same OAuth client and redirect URI, so there is nothing new to configure in env. */

import { buildMime, type OutgoingMail } from "./mime";

export const SCOPE_GMAIL_SEND = "https://www.googleapis.com/auth/gmail.send";
/** Needed only to see replies. Google calls it a restricted scope: until the app is verified it works for
 *  the test users listed in the Cloud console. Mr. Email only ever opens threads of its own emails. */
export const SCOPE_GMAIL_READ = "https://www.googleapis.com/auth/gmail.readonly";

export function gmailConsentUrl(clientId: string, redirect: string, state: string, withReplies = false): string {
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirect,
    response_type: "code",
    scope: `openid email ${SCOPE_GMAIL_SEND}${withReplies ? ` ${SCOPE_GMAIL_READ}` : ""}`,
    access_type: "offline",
    // select_account: the mailbox to send from is often not the account used for Analytics.
    prompt: "select_account consent",
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
}

/** The message certainly did NOT leave, so it is safe to try again later. Any other error from a send
 *  may have happened after Gmail accepted it. */
export class MailNotSent extends Error {}

/** Turns Google's wording into the one thing the owner can do about it. */
export function explainGmailError(status: number, message: string): string {
  if (/invalid_grant|expired or revoked/i.test(message)) {
    return "Google ki permission khatam ho gayi hai. Email dobara connect karein.";
  }
  if (/has not been used|is disabled|SERVICE_DISABLED/i.test(message)) {
    return "Google Cloud project mein Gmail API band hai. Google Cloud console mein 'Gmail API' enable karein, 2-3 minute baad dobara try karein.";
  }
  if (/insufficient.*scope|insufficient permission/i.test(message)) {
    return "Email bhejne ki permission nahi mili. Dobara connect karein aur 'Send email' wala box tick rakhein.";
  }
  if (status === 429 || /rate limit|quota/i.test(message)) {
    return "Gmail ki bhejne ki limit poori ho gayi. Kuch der baad try karein.";
  }
  return `Gmail ne email nahi bheji: ${message || `error ${status}`}`;
}

export async function gmailSend(
  accessToken: string,
  mail: OutgoingMail,
  fetchImpl: typeof fetch = fetch,
  /** Put the message in an existing conversation. */
  threadId?: string | null
): Promise<{ id: string; threadId: string | null }> {
  const raw = Buffer.from(buildMime(mail), "utf8").toString("base64url");
  const res = await fetchImpl("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
    body: JSON.stringify(threadId ? { raw, threadId } : { raw }),
    cache: "no-store",
    signal: AbortSignal.timeout(20000),
  });
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok || !data?.id) {
    const why = explainGmailError(res.status, String(data?.error?.message ?? ""));
    throw res.status >= 400 && res.status < 500 ? new MailNotSent(why) : new Error(why);
  }
  return { id: data.id, threadId: data.threadId ?? null };
}
