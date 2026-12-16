/** Run: npx tsx --test lib/email/replies.test.ts */
import { test } from "node:test";
import assert from "node:assert/strict";
import { fallbackVerdict, replyProblem, decide } from "./brain";
import { automated, cleanReply, parseRaw, plainStop, replySubject } from "./inbound";
import { handleInbound, type Alert, type ReplyLead } from "./replies";
import { normalizeSettings } from "./settings";
import type { Mailbox } from "./mailbox";

process.env.CREDENTIALS_ENCRYPTION_KEY = "ab".repeat(32);
delete process.env.EMAIL_REPLY_DOMAIN;

test("quoted history and signatures are cut, the question stays", () => {
  const raw = ["Yes please, how long does it take?", "", "Thanks", "Ahmed", "", "On Fri, Dec 4, 2026 at 10:00 AM Ali <ali@acme.com> wrote:", "> Hi there,", "> We help with ISO"].join("\n");
  assert.equal(cleanReply(raw), "Yes please, how long does it take?\n\nThanks\nAhmed");
  assert.equal(cleanReply("No thanks\n\n-- \nAhmed Khan\nGM"), "No thanks");
  assert.equal(cleanReply("Ok\n\nSent from my iPhone\n\n> old"), "Ok");
  assert.equal(replySubject("Hello"), "Re: Hello");
  assert.equal(replySubject("RE: Hello"), "RE: Hello");
});

test("bounces and automatic replies are not people", () => {
  assert.equal(automated({ from: "mailer-daemon@googlemail.com", subject: "Delivery Status Notification (Failure)", headers: {} }), "bounce");
  assert.equal(automated({ from: "a@b.ae", subject: "Out of office", headers: {} }), "auto");
  assert.equal(automated({ from: "a@b.ae", subject: "Re: hi", headers: { "auto-submitted": "auto-replied" } }), "auto");
  assert.equal(automated({ from: "a@b.ae", subject: "Re: hi", headers: { "auto-submitted": "no" } }), null);
  assert.equal(automated({ from: "ahmed@b.ae", subject: "Re: hi", headers: {} }), null);
});

test("a real message is parsed from raw mail", async () => {
  const raw = ["From: Ahmed <ahmed@gulf.ae>", "To: ali@acme.com", "Subject: Re: quick question", "Message-ID: <abc@gulf.ae>", "In-Reply-To: <orig@acme.com>", "Content-Type: text/plain; charset=utf-8", "", "Sounds good, call me.", "", "On Fri Ali wrote:", "> hi"].join("\r\n");
  const m = await parseRaw(raw);
  assert.equal(m?.from, "ahmed@gulf.ae");
  assert.equal(m?.messageId, "<abc@gulf.ae>");
  assert.equal(m?.text, "Sounds good, call me.");
  assert.equal(await parseRaw("not mail"), null);
});

test("drafts that break a rule are caught", () => {
  const ctx = { offer: "We help with ISO 9001 from AED 5,000.", bookingLink: "https://cal.test/ali" };
  assert.equal(replyProblem("Happy to help. Pick a time at https://cal.test/ali/30min.", ctx), null);
  assert.match(replyProblem("See https://evil.test/x", ctx)!, /link/);
  assert.match(replyProblem("I have attached our brochure.", ctx)!, /file/);
  assert.match(replyProblem("I've sent the details to you.", ctx)!, /sent/);
  assert.match(replyProblem("It costs AED 9,000.", ctx)!, /amount/);
  assert.equal(replyProblem("It starts from AED 5,000.", ctx), null);
  assert.match(replyProblem("We will finish by Friday.", ctx)!, /deadline/);
  assert.match(replyProblem("word ".repeat(130), ctx)!, /long/);
});

test("a price question is always a person's, whatever the model drafted", async () => {
  const answer = async () => JSON.stringify({ intent: "question", summary: "asks price", needs_human: false, reply: "It is quite affordable." });
  const v = await decide({ leadCompany: "G", senderName: "Ali", myCompany: "Acme", offer: "We help with ISO.", bookingLink: "", thread: [{ from: "them", text: "How much does it cost?" }] }, answer as any);
  assert.equal(v?.needsHuman, true);
  assert.equal(v?.reply, "");
  const stop = async () => JSON.stringify({ intent: "stop", summary: "stop", needs_human: false, reply: "Sorry to hear" });
  assert.equal((await decide({ leadCompany: "G", senderName: "A", myCompany: "B", offer: "", bookingLink: "", thread: [{ from: "them", text: "unsubscribe" }] }, stop as any))?.reply, "");
  assert.equal(await decide({ leadCompany: "G", senderName: "A", myCompany: "B", offer: "", bookingLink: "", thread: [] }, async () => null), null);
});

test("without the model only a plain stop is acted on", () => {
  assert.equal(fallbackVerdict("Please unsubscribe me").intent, "stop");
  assert.equal(plainStop("can you stop by our office tomorrow"), false);
  const v = fallbackVerdict("Interested, call me");
  assert.deepEqual([v.intent, v.needsHuman, v.reply], ["other", true, ""]);
});

// ── the whole decision, against a recording database ──────────────────────────────────────────

const box: Mailbox = { provider: "gmail", email: "ali@acme.com", senderName: "Ali", companyName: "Acme", postalAddress: "Dubai", refreshToken: "x", scopes: [] };
const lead = (over: Partial<ReplyLead> = {}): ReplyLead => ({ id: "l1", name: "Gulf", company: "Gulf Trading", designation: null, email: "info@gulf.ae", stage: "contacted", needs_attention: false, auto_reply_paused_until: null, ...over });

function fakeDb(opts: { duplicate?: boolean } = {}) {
  const writes: { table: string; method: string; arg: any }[] = [];
  const from = (table: string) => {
    let method = "select";
    const q: any = new Proxy({}, {
      get(_t, p: string) {
        if (p === "then") {
          return (res: any) => {
            if (table === "email_inbound" && method === "insert") return res(opts.duplicate ? { data: null, error: { code: "23505", message: "dup" } } : { data: { id: "in1" }, error: null });
            if (table === "email_messages" && method === "insert") return res({ data: { id: "m9" }, error: null });
            if (table === "email_suppressions" && method === "select") return res({ data: null, error: null });
            if (table === "leads" && method === "select") return res({ data: { id: "l1", email: "info@gulf.ae", opt_out: false, stage: "contacted" }, error: null });
            return res({ data: [], error: null });
          };
        }
        return (arg: any) => { if (["insert", "update", "delete", "upsert"].includes(p)) { method = p; writes.push({ table, method: p, arg }); } return q; };
      },
    });
    return q;
  };
  return { db: { from } as any, writes };
}

async function run(text: string, verdict: any, over: { lead?: Partial<ReplyLead>; auto?: boolean; dup?: boolean; headers?: Record<string, string>; from?: string } = {}) {
  const { db, writes } = fakeDb({ duplicate: over.dup });
  const alerts: Alert[] = [];
  const sent: any[] = [];
  const action = await handleInbound(
    db, "t1", box, normalizeSettings({ offer: "We help with ISO.", auto_reply: over.auto ?? true }), lead(over.lead),
    { messageId: "<m1@gulf.ae>", from: over.from ?? "info@gulf.ae", subject: "Re: hi", text, headers: over.headers ?? {}, inReplyTo: null, references: null },
    "gmail", "gmail:1",
    {
      baseUrl: "https://app.test", bookingLink: "", decide: async () => verdict, alert: async (_t, a) => { alerts.push(a); },
      resolveMx: async () => [{ exchange: "mx" }], send: async (_b: any, m: any) => { sent.push(m); return { id: "g1", threadId: "th" }; },
    }
  );
  return { action, writes, alerts, sent };
}
const v = (intent: string, extra: any = {}) => ({ intent, summary: `says ${intent}`, needsHuman: false, reply: "", ...extra });

test("an answer is sent in the same thread, with a short footer, and the team hears about hot leads", async () => {
  const r = await run("Yes, tell me more", v("interested", { reply: "Happy to explain. Which day suits you for a short call?" }));
  assert.equal(r.action, "replied");
  assert.equal(r.sent.length, 1);
  assert.equal(r.sent[0].to, "info@gulf.ae");
  assert.match(r.sent[0].text, /^Hi there,\n\nHappy to explain/);
  assert.match(r.sent[0].text, /To stop receiving our emails: https:\/\/app\.test/);
  assert.equal(r.sent[0].headers["In-Reply-To"], "<m1@gulf.ae>");
  assert.equal(r.alerts[0].type, "hot_lead");
});

test("a request to stop ends all contact and sends nothing", async () => {
  const r = await run("Remove me from your list", v("stop"));
  assert.equal(r.action, "stopped");
  assert.equal(r.sent.length, 0);
  const sup = r.writes.find((w) => w.table === "email_suppressions")!;
  assert.deepEqual([sup.arg.reason, sup.arg.email], ["unsubscribe", "info@gulf.ae"]);
  assert.equal(r.alerts.length, 0);
});

test("a polite no closes the lead without a reply", async () => {
  const r = await run("No thank you", v("declined"));
  assert.equal(r.action, "closed");
  assert.equal(r.sent.length, 0);
  assert.ok(r.writes.some((w) => w.table === "leads" && w.arg.stage === "lost"));
});

test("anything doubtful goes to a person", async () => {
  const price = await run("What is the price?", v("question", { needsHuman: true }));
  assert.equal(price.action, "escalated");
  assert.equal(price.sent.length, 0);
  assert.ok(price.writes.some((w) => w.table === "leads" && w.arg.needs_attention === true));
  assert.equal(price.alerts[0].type, "reply");

  assert.equal((await run("Tell me more", v("interested", { reply: "Sure." }), { auto: false })).action, "escalated");
  assert.equal((await run("Tell me more", v("interested", { reply: "Sure." }), { lead: { needs_attention: true } })).action, "escalated");
  assert.equal((await run("Tell me more", v("interested", { reply: "Sure." }), { lead: { stage: "lost" } })).action, "escalated");
});

test("automatic replies, bounces, our own mail and repeats are not answered", async () => {
  const out = await run("I am away", v("other", { reply: "x" }), { headers: { "auto-submitted": "auto-replied" } });
  assert.deepEqual([out.action, out.sent.length], ["ignored", 0]);
  const bounce = await run("Delivery failed", v("other"), { from: "mailer-daemon@googlemail.com" });
  assert.equal(bounce.action, "bounced");
  assert.ok(bounce.writes.some((w) => w.table === "email_suppressions" && w.arg.reason === "bounce"));
  assert.equal((await run("hi", v("other"), { from: "ali@acme.com" })).action, "ignored");
  const dup = await run("hi", v("interested", { reply: "x" }), { dup: true });
  assert.deepEqual([dup.action, dup.sent.length], ["duplicate", 0]);
});
