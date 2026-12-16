/** Phase 7: is the sender's domain set up so mail is trusted? Reads public DNS only; changes nothing.
 *  SPF, DKIM and DMARC are what decide between the inbox and the spam folder. */

import { resolveMx as dnsMx, resolveTxt as dnsTxt } from "node:dns/promises";
import { PERSONAL_DOMAINS } from "./outbound";

export type Check = { id: string; title: string; status: "ok" | "warn" | "missing" | "unknown"; detail: string; fix?: string };

export type Resolver = { mx: (d: string) => Promise<{ exchange: string }[]>; txt: (d: string) => Promise<string[][]> };
const real: Resolver = { mx: dnsMx, txt: dnsTxt };

export const cleanDomain = (v: unknown): string | null => {
  const d = String(v ?? "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
  return /^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/.test(d) ? d : null;
};

/** null = the lookup itself failed, which is not the same as "no record". */
async function lookup<T>(f: () => Promise<T[]>): Promise<T[] | null> {
  try {
    return await f();
  } catch (e: any) {
    return e?.code === "ENOTFOUND" || e?.code === "ENODATA" ? [] : null;
  }
}

export async function checkDomain(domain: string, r: Resolver = real): Promise<Check[]> {
  if (PERSONAL_DOMAINS.has(domain)) {
    return [{ id: "personal", title: "Personal mailbox", status: "warn", detail: `${domain} belongs to the email provider, so its DNS is already set and you cannot change it. An address on your own domain is trusted more.` }];
  }
  const [mx, txt, dmarc, dkim] = await Promise.all([
    lookup(() => r.mx(domain)),
    lookup(() => r.txt(domain)),
    lookup(() => r.txt(`_dmarc.${domain}`)),
    lookup(() => r.txt(`google._domainkey.${domain}`)),
  ]);
  const join = (rows: string[][] | null) => (rows ?? []).map((x) => x.join(""));
  const unknown = (id: string, title: string): Check => ({ id, title, status: "unknown", detail: "DNS did not answer. Try again in a minute." });

  const hosts = (mx ?? []).map((m) => m.exchange.toLowerCase());
  const google = hosts.some((h) => /google(mail)?\.com$/.test(h));
  const cloudflare = hosts.some((h) => /mx\.cloudflare\.net$/.test(h));
  const spf = join(txt).filter((t) => /^v=spf1(\s|$)/i.test(t));
  const policy = join(dmarc).find((t) => /^v=DMARC1/i.test(t));
  const signed = join(dkim).some((t) => /p=[A-Za-z0-9+/]{20,}/.test(t));

  return [
    mx === null ? unknown("mx", "Receiving mail (MX)")
      : !hosts.length ? { id: "mx", title: "Receiving mail (MX)", status: "missing", detail: "This domain receives no email, so nobody can write to info@ or sales@.", fix: "Cloudflare → Email → Email Routing → Enable (see docs/email-replies.md)." }
      : { id: "mx", title: "Receiving mail (MX)", status: "ok", detail: cloudflare ? "Handled by Cloudflare Email Routing (forwarding)." : google ? "Handled by Google Workspace." : `Handled by ${hosts[0]}.` },
    txt === null ? unknown("spf", "SPF (who may send)")
      : spf.length > 1 ? { id: "spf", title: "SPF (who may send)", status: "missing", detail: "There are two SPF records, which makes both fail.", fix: "Merge them into one record that starts v=spf1." }
      : !spf.length ? { id: "spf", title: "SPF (who may send)", status: "missing", detail: "No SPF record.", fix: `Add a TXT record on ${domain}: v=spf1 include:_spf.google.com ~all (keep any other include: your mail service needs).` }
      : google && !spf[0].includes("_spf.google.com") ? { id: "spf", title: "SPF (who may send)", status: "warn", detail: "SPF does not allow Google, although Google handles this domain's mail.", fix: "Add include:_spf.google.com to the existing SPF record." }
      : { id: "spf", title: "SPF (who may send)", status: "ok", detail: spf[0] },
    dkim === null ? unknown("dkim", "DKIM (signature)")
      : signed ? { id: "dkim", title: "DKIM (signature)", status: "ok", detail: "Google Workspace signing key found." }
      : { id: "dkim", title: "DKIM (signature)", status: "warn", detail: "No Google signing key found. Another mail service may use a different name, which cannot be guessed.", fix: "Google Admin → Apps → Google Workspace → Gmail → Authenticate email → Generate, then add the record it shows." },
    dmarc === null ? unknown("dmarc", "DMARC (policy)")
      : policy ? { id: "dmarc", title: "DMARC (policy)", status: "ok", detail: policy }
      : { id: "dmarc", title: "DMARC (policy)", status: "missing", detail: "No DMARC record. Gmail and Yahoo expect one from senders.", fix: `Add a TXT record on _dmarc.${domain}: v=DMARC1; p=none; rua=mailto:postmaster@${domain}` },
  ];
}

/** The reply-catching setup of our own domain (docs/email-replies.md). */
export async function checkReplyRouting(env: { domain?: string; secret?: string }, r: Resolver = real): Promise<Check> {
  const title = "Catching replies on your domain";
  const domain = cleanDomain(env.domain);
  if (!domain) return { id: "replies", title, status: "warn", detail: "Not set up. Replies are read from Gmail instead.", fix: "Set EMAIL_REPLY_DOMAIN and EMAIL_INBOUND_SECRET on Vercel after the Cloudflare Worker is ready." };
  if (!env.secret) return { id: "replies", title, status: "missing", detail: "EMAIL_REPLY_DOMAIN is set but EMAIL_INBOUND_SECRET is not, so replies would be refused.", fix: "Add EMAIL_INBOUND_SECRET on Vercel and redeploy." };
  const mx = await lookup(() => r.mx(domain));
  if (mx === null) return { id: "replies", title, status: "unknown", detail: "DNS did not answer." };
  return mx.some((m) => /mx\.cloudflare\.net\.?$/i.test(m.exchange))
    ? { id: "replies", title, status: "ok", detail: `${domain} is received by Cloudflare. Make sure the catch-all rule sends to your Worker.` }
    : { id: "replies", title, status: "missing", detail: `${domain} is not received by Cloudflare, so replies to it are lost.`, fix: "Enable Cloudflare Email Routing, or clear EMAIL_REPLY_DOMAIN." };
}
