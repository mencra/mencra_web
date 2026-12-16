/** The unsubscribe link in every email to a lead. The token is encrypted (AES-GCM, so it also cannot
 *  be forged or edited): the address does not sit readable in server logs or browser history, and
 *  nobody can unsubscribe someone else by guessing. It never expires — an old email's link has to
 *  keep working. */

import { decrypt, encrypt } from "@/lib/crypto";

export type UnsubscribeTarget = { tenantId: string; email: string; leadId: string | null };

const PURPOSE = "email-unsubscribe";

export function unsubscribeToken(t: UnsubscribeTarget): string {
  return Buffer.from(encrypt(JSON.stringify({ p: PURPOSE, t: t.tenantId, e: t.email, l: t.leadId })), "utf8").toString("base64url");
}

export function readUnsubscribeToken(token: string): UnsubscribeTarget | null {
  if (!token || token.length > 2000) return null;
  try {
    const o = JSON.parse(decrypt(Buffer.from(token, "base64url").toString("utf8")));
    if (o?.p !== PURPOSE || typeof o.t !== "string" || typeof o.e !== "string") return null;
    return { tenantId: o.t, email: o.e, leadId: typeof o.l === "string" ? o.l : null };
  } catch {
    return null;
  }
}

/** The address the link points at. Null when there is no public https one: a link that only opens on
 *  our own machine is the same as no unsubscribe link. */
export function publicBaseUrl(requestOrigin?: string | null): string | null {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const raw = process.env.APP_PUBLIC_URL || (vercel ? `https://${vercel}` : "") || requestOrigin || "";
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:" || /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(u.hostname)) return null;
    return u.origin;
  } catch {
    return null;
  }
}

export const unsubscribeUrl = (base: string, t: UnsubscribeTarget) => `${base}/api/email/unsubscribe?token=${unsubscribeToken(t)}`;
