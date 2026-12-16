/** Reading what a lead wrote back. Pure except for the parser: raw mail in, a clean message out.
 *  The same code serves both ways a reply can arrive (read from Gmail, or delivered by our own domain). */

import PostalMime from "postal-mime";

export type Inbound = {
  messageId: string;
  from: string;
  subject: string;
  /** Only what the person wrote now: no quoted history, no signature. */
  text: string;
  headers: Record<string, string>;
  inReplyTo: string | null;
  references: string | null;
};

export async function parseRaw(raw: string | Uint8Array | ArrayBuffer): Promise<Inbound | null> {
  try {
    const m = await PostalMime.parse(raw as any);
    const from = String(m.from?.address ?? "").trim().toLowerCase();
    if (!from) return null;
    const headers: Record<string, string> = {};
    for (const h of m.headers ?? []) headers[String(h.key).toLowerCase()] = String(h.value);
    const body = m.text?.trim() ? m.text : String(m.html ?? "").replace(/<(style|script)[\s\S]*?<\/\1>/gi, " ").replace(/<br\s*\/?>|<\/p>|<\/div>/gi, "\n").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
    return {
      messageId: String(m.messageId ?? "").trim(),
      from,
      subject: String(m.subject ?? "").trim(),
      text: cleanReply(body),
      headers,
      inReplyTo: m.inReplyTo ? String(m.inReplyTo) : null,
      references: headers["references"] ?? null,
    };
  } catch {
    return null;
  }
}

/** Cuts the quoted conversation and the signature off a reply. When in doubt it keeps text: a reply
 *  with a little extra is far better than one with half the question missing. */
export function cleanReply(raw: string): string {
  const lines = String(raw ?? "").replace(/\r\n?/g, "\n").split("\n");
  const kept: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const next = lines[i + 1] ?? "";
    if (/^\s*>/.test(line)) continue;
    if (/^On .{5,250}wrote:\s*$/i.test(line) || (/^On .{5,250}$/i.test(line) && /^\s*.{0,80}wrote:\s*$/i.test(next))) break;
    if (/^-{2,}\s*(Original Message|Forwarded message)/i.test(line) || /^_{5,}\s*$/.test(line)) break;
    if (/^From:\s.+/i.test(line) && /^(Sent|Date):\s/i.test(next)) break;
    if (/^--\s*$/.test(line)) break;
    if (/^Sent from my (iPhone|iPad|Android|Galaxy|mobile)/i.test(line) || /^Get Outlook for /i.test(line)) break;
    kept.push(line);
  }
  return kept.join("\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, 4000);
}

/** A bounce notice, a vacation or auto reply, or a real person (null). */
export function automated(i: Pick<Inbound, "from" | "subject" | "headers">): "bounce" | "auto" | null {
  const h = i.headers;
  if (/^(mailer-daemon|postmaster)@/i.test(i.from) || /multipart\/report/i.test(h["content-type"] ?? "") && /delivery-status/i.test(h["content-type"] ?? "")) return "bounce";
  if (/\b(undeliverable|undelivered|delivery status notification|returned mail|mail delivery (failed|subsystem)|failure notice)\b/i.test(i.subject) && /^(mailer|postmaster|mail)/i.test(i.from)) return "bounce";
  const auto = (h["auto-submitted"] ?? "").toLowerCase();
  if ((auto && auto !== "no") || /^(bulk|junk|auto_reply|auto-reply)$/i.test(h["precedence"] ?? "") || h["x-autoreply"] || h["x-autorespond"] || h["x-auto-response-suppress"]) return "auto";
  if (/^\s*(automatic reply|auto(matic)?[- ]?reply|autoreply|out of office|ooo)\b/i.test(i.subject)) return "auto";
  return null;
}

/** Only used when the AI is unavailable: the plainest ways of saying "stop". With the AI up, the
 *  AI decides, because "please don't stop the service" contains the same words. */
export function plainStop(text: string): boolean {
  return /\b(unsubscribe|remove me( from)?|take me off|stop (emailing|sending|contacting|writing)|do not (email|contact|write)|don'?t (email|contact|write))\b/i.test(text);
}

export const replySubject = (s: string) => (/^\s*re:/i.test(s) ? s.trim() : `Re: ${s.trim()}`);
