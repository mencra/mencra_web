/** Run: npx tsx --test lib/email/compliance.test.ts */
import { test } from "node:test";
import assert from "node:assert/strict";
import { mailDomain, sendToLead } from "./lead-send";
import { normalizeEmail, suppress } from "./suppression";
import { publicBaseUrl, readUnsubscribeToken, unsubscribeToken } from "./unsubscribe";
import type { Mailbox } from "./mailbox";

process.env.CREDENTIALS_ENCRYPTION_KEY = "ab".repeat(32);
delete process.env.APP_PUBLIC_URL;
delete process.env.VERCEL_PROJECT_PRODUCTION_URL;

type Op = { table: string; method: string; args: any[] };

/** A stand-in for the Supabase builder: records the calls, answers per table. */
function fakeDb(answers: Record<string, { data?: any; error?: any }>) {
  const ops: Op[] = [];
  const from = (table: string) => {
    const q: any = new Proxy({}, {
      get(_t, method: string) {
        if (method === "then") return (res: any) => res({ data: null, error: null, ...answers[table] });
        return (...args: any[]) => { ops.push({ table, method, args }); return q; };
      },
    });
    return q;
  };
  return { db: { from } as any, ops };
}

const box: Mailbox = { provider: "gmail", email: "ali@company.com", senderName: "Ali", companyName: "Acme LLC", postalAddress: "Office 1, Dubai", refreshToken: "x", scopes: [] };
const lead = (over: Record<string, unknown> = {}) => ({ leads: { data: { id: "l1", email: "Buyer@Client.ae", opt_out: false, stage: "new", ...over } }, email_suppressions: { data: null } });
const mx = async () => [{ exchange: "mx.client.ae" }];
const mail = { leadId: "l1", subject: "Hello", text: "Body" };

async function attempt(answers: any, opts: { box?: Mailbox; baseUrl?: string | null; resolveMx?: any } = {}) {
  const sent: any[] = [];
  const { db } = fakeDb(answers);
  const result = await sendToLead(db, "t1", opts.box ?? box, mail, {
    baseUrl: opts.baseUrl === undefined ? "https://app.test" : opts.baseUrl,
    resolveMx: opts.resolveMx ?? mx,
    send: async (_b, m) => { sent.push(m); return { id: "m1", threadId: null }; },
  });
  return { result, sent };
}

test("a clean lead gets the footer and one-click unsubscribe headers", async () => {
  const { result, sent } = await attempt(lead());
  assert.equal(result.ok, true);
  assert.equal(sent[0].to, "buyer@client.ae");
  assert.match(sent[0].text, /^Body\n\n--\nAli\nAcme LLC\nOffice 1, Dubai\n/);
  const link = sent[0].headers["List-Unsubscribe"].slice(1, -1);
  assert.ok(sent[0].text.includes(link));
  assert.equal(sent[0].headers["List-Unsubscribe-Post"], "List-Unsubscribe=One-Click");
  assert.deepEqual(readUnsubscribeToken(new URL(link).searchParams.get("token")!), { tenantId: "t1", email: "buyer@client.ae", leadId: "l1" });
});

test("nothing is sent when it should not be", async () => {
  const cases: [string, any, Parameters<typeof attempt>[1]?][] = [
    ["opted_out", lead({ opt_out: true })],
    ["opted_out", lead({ stage: "opted_out" })],
    ["suppressed", { ...lead(), email_suppressions: { data: { email: "buyer@client.ae" } } }],
    ["check_failed", { ...lead(), email_suppressions: { error: { message: "relation does not exist" } } }],
    ["check_failed", { leads: { error: { message: "down" } } }],
    ["no_lead", { leads: { data: null } }],
    ["no_address", lead({ email: "not-an-email" })],
    ["role_address", lead({ email: "no-reply@client.ae" })],
    ["footer_incomplete", lead(), { box: { ...box, postalAddress: null } }],
    ["no_public_url", lead(), { baseUrl: null }],
    ["dead_domain", lead(), { resolveMx: async () => { throw Object.assign(new Error("x"), { code: "ENOTFOUND" }); } }],
  ];
  for (const [code, answers, opts] of cases) {
    const { result, sent } = await attempt(answers, opts);
    assert.equal(result.ok === false ? result.code : "sent", code);
    assert.equal(sent.length, 0, code);
  }
});

test("DNS trouble is 'try later', not a dead address", async () => {
  assert.equal(await mailDomain("a@b.com", async () => { throw Object.assign(new Error("x"), { code: "ETIMEOUT" }); }), "unknown");
  assert.equal(await mailDomain("a@b.com", async () => [{ exchange: "" }]), "dead");
});

test("an unsubscribe closes the lead and overrides a weaker entry; a bounce does neither", async () => {
  const a = fakeDb({});
  await suppress(a.db, "t1", "a_b@client.ae", "unsubscribe", "l1");
  const update = a.ops.find((o) => o.table === "leads" && o.method === "update")!;
  assert.equal(update.args[0].opt_out, true);
  assert.equal(a.ops.find((o) => o.method === "ilike")!.args[1], "a\\_b@client.ae");
  assert.equal(a.ops.find((o) => o.method === "upsert")!.args[1].ignoreDuplicates, false);

  const b = fakeDb({});
  await suppress(b.db, "t1", "a@client.ae", "bounce");
  assert.equal(b.ops.some((o) => o.table === "leads"), false);
  assert.equal(b.ops.find((o) => o.method === "upsert")!.args[1].ignoreDuplicates, true);
});

test("tokens cannot be edited or invented", () => {
  const token = unsubscribeToken({ tenantId: "t1", email: "a@b.com", leadId: null });
  assert.ok(!Buffer.from(token, "base64url").toString("utf8").includes("a@b.com"));
  const raw = Buffer.from(token, "base64url").toString("utf8").split(":");
  raw[2] = (raw[2][0] === "A" ? "B" : "A") + raw[2].slice(1);
  assert.equal(readUnsubscribeToken(Buffer.from(raw.join(":")).toString("base64url")), null);
  assert.equal(readUnsubscribeToken("garbage"), null);
  assert.equal(normalizeEmail("  A@B.Com "), "a@b.com");
});

test("unsubscribe links need a real public https address", () => {
  assert.equal(publicBaseUrl("http://localhost:3000"), null);
  assert.equal(publicBaseUrl("https://localhost:3000"), null);
  assert.equal(publicBaseUrl("https://app.test/x"), "https://app.test");
  process.env.VERCEL_PROJECT_PRODUCTION_URL = "prod.vercel.app";
  assert.equal(publicBaseUrl("https://preview.vercel.app"), "https://prod.vercel.app");
  delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
});
