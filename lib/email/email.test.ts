/** Run: npx tsx --test lib/email/email.test.ts */
import { test } from "node:test";
import assert from "node:assert/strict";
import { buildMime, encodeHeader, isEmailAddress } from "./mime";
import { SCOPE_GMAIL_SEND, explainGmailError, gmailConsentUrl, gmailSend } from "./gmail";

const base = { from: { email: "ali@company.com", name: "Ali" }, to: "lead@client.ae", subject: "Hello", text: "Line one\nLine two" };

const bodyOf = (mime: string) => Buffer.from(mime.split("\r\n\r\n")[1].replace(/\r\n/g, ""), "base64").toString("utf8");

test("builds headers and a body that survives the round trip", () => {
  const mime = buildMime({ ...base, replyTo: "reply@company.com", text: "Hi 👋\nالسلام عليكم" });
  assert.match(mime, /^From: "Ali" <ali@company\.com>\r\nTo: lead@client\.ae\r\nSubject: Hello\r\nReply-To: reply@company\.com\r\n/);
  assert.equal(bodyOf(mime), "Hi 👋\r\nالسلام عليكم");
});

test("a newline in a subject or sender name cannot add headers", () => {
  const mime = buildMime({ ...base, from: { email: base.from.email, name: "Ali\r\nBcc: x@evil.com" }, subject: "Hi\r\nBcc: spy@evil.com" });
  assert.doesNotMatch(mime, /\r\nBcc:/i);
});

test("bad addresses and reserved headers are refused", () => {
  assert.throws(() => buildMime({ ...base, to: "a@b.com, c@d.com" }), /To is not a valid/);
  assert.throws(() => buildMime({ ...base, to: "a@b.com\r\nBcc: c@d.com" }), /To is not a valid/);
  assert.throws(() => buildMime({ ...base, headers: { Bcc: "c@d.com" } }), /not allowed/);
  assert.match(buildMime({ ...base, headers: { "List-Unsubscribe": "<https://x.test/u>" } }), /\r\nList-Unsubscribe: <https:\/\/x\.test\/u>\r\n/);
  assert.equal(isEmailAddress("no-at-sign"), false);
});

test("long non-ASCII subjects are split into whole-character encoded words", () => {
  const subject = "شركة الاختبار للتجارة العامة — عرض خاص لكم 🎉".repeat(3);
  const encoded = encodeHeader(subject);
  const words = encoded.split("\r\n ");
  assert.ok(words.length > 1 && words.every((w) => w.length <= 75));
  assert.equal(words.map((w) => Buffer.from(w.slice(10, -2), "base64").toString("utf8")).join(""), subject);
});

test("consent asks for send-only mail access, never inbox access", () => {
  const url = new URL(gmailConsentUrl("cid", "https://app.test/api/integrations/google/callback", "s1"));
  assert.equal(url.searchParams.get("scope"), `openid email ${SCOPE_GMAIL_SEND}`);
  assert.equal(url.searchParams.get("access_type"), "offline");
  assert.doesNotMatch(url.searchParams.get("scope")!, /readonly|modify|mail\.google\.com/);
});

test("sends the message base64url encoded", async () => {
  let sent: any;
  const fake = (async (_url: string, init: any) => {
    sent = JSON.parse(init.body);
    return new Response(JSON.stringify({ id: "m1", threadId: "t1" }), { status: 200 });
  }) as unknown as typeof fetch;
  assert.deepEqual(await gmailSend("tok", base, fake), { id: "m1", threadId: "t1" });
  assert.match(Buffer.from(sent.raw, "base64url").toString("utf8"), /Subject: Hello/);
});

test("Google's errors become something the owner can act on", async () => {
  assert.match(explainGmailError(403, "Gmail API has not been used in project 1 before or it is disabled."), /enable/);
  assert.match(explainGmailError(400, "invalid_grant"), /dobara connect/);
  assert.match(explainGmailError(403, "Request had insufficient authentication scopes."), /tick/);
  const fake = (async () => new Response(JSON.stringify({ error: { message: "User-rate limit exceeded" } }), { status: 429 })) as unknown as typeof fetch;
  await assert.rejects(gmailSend("tok", base, fake), /limit/);
});
