/** Builds the raw RFC 5322 message a mail driver sends. Pure, so it is tested without a mailbox.
 *
 *  Everything that lands in a header is either validated or stripped of line breaks: a lead's company
 *  name ends up in subjects, and a newline there would let scraped text add its own headers
 *  (a hidden Bcc, say). */

export type OutgoingMail = {
  from: { email: string; name?: string | null };
  to: string;
  subject: string;
  text: string;
  replyTo?: string | null;
  /** Extra headers, e.g. List-Unsubscribe. Names are validated, values flattened to one line. */
  headers?: Record<string, string>;
};

const ADDRESS = /^[^\s@<>(),;:"\\[\]]+@[^\s@<>(),;:"\\[\]]+\.[^\s@<>(),;:"\\[\]]+$/;

export function isEmailAddress(v: unknown): v is string {
  return typeof v === "string" && v.length <= 254 && ADDRESS.test(v);
}

function address(v: string, field: string): string {
  const a = v.trim();
  if (!isEmailAddress(a)) throw new Error(`${field} is not a valid email address.`);
  return a;
}

export function oneLine(v: string): string {
  return v.replace(/[\u0000-\u001f\u007f]+/g, " ").trim();
}

/** RFC 2047 encoded words for anything outside printable ASCII, split on whole characters so no
 *  word goes over the 75-character limit and no UTF-8 sequence is cut in half. */
export function encodeHeader(v: string): string {
  const s = oneLine(v);
  if (/^[\x20-\x7e]*$/.test(s)) return s;
  const words: string[] = [];
  let chunk = "";
  for (const ch of s) {
    if (Buffer.byteLength(chunk + ch, "utf8") > 45) {
      words.push(chunk);
      chunk = "";
    }
    chunk += ch;
  }
  if (chunk) words.push(chunk);
  return words.map((w) => `=?UTF-8?B?${Buffer.from(w, "utf8").toString("base64")}?=`).join("\r\n ");
}

function mailbox(email: string, name?: string | null): string {
  const a = address(email, "From");
  const n = oneLine(name ?? "");
  if (!n) return a;
  const display = /^[\x20-\x7e]*$/.test(n) ? `"${n.replace(/["\\]/g, "\\$&")}"` : encodeHeader(n);
  return `${display} <${a}>`;
}

export function buildMime(mail: OutgoingMail): string {
  const headers = [
    `From: ${mailbox(mail.from.email, mail.from.name)}`,
    `To: ${address(mail.to, "To")}`,
    `Subject: ${encodeHeader(mail.subject)}`,
    ...(mail.replyTo ? [`Reply-To: ${address(mail.replyTo, "Reply-To")}`] : []),
    ...Object.entries(mail.headers ?? {}).map(([k, v]) => {
      if (!/^[A-Za-z0-9-]+$/.test(k) || /^(from|to|cc|bcc|subject|reply-to|content-.*|mime-version)$/i.test(k)) {
        throw new Error(`Header ${k} is not allowed.`);
      }
      return `${k}: ${oneLine(v)}`;
    }),
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
  ];
  const body = Buffer.from(mail.text.replace(/\r?\n/g, "\r\n"), "utf8").toString("base64").replace(/.{76}/g, "$&\r\n");
  return `${headers.join("\r\n")}\r\n\r\n${body}`;
}
