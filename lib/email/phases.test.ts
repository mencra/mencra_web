/** Run: npx tsx --test lib/email/phases.test.ts — follow-ups, summary, broadcasts, domain health. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { mayChase, pickFollowup, planFollowups, FOLLOWUP_TEMPLATES, type FollowupLead } from "./followup";
import { countDay, formatSummary, nothingHappened, summaryDue } from "./summary";
import { autoGroups, campaignProblem, cleanGroups, pickRecipients, type CampaignLead } from "./campaigns";
import { checkDomain, checkReplyRouting, cleanDomain } from "./domain";
import { normalizeSettings } from "./settings";
import { templateProblem } from "./templates";

const NOW = Date.parse("2026-12-18T12:00:00Z");
const ago = (hours: number) => new Date(NOW - hours * 3_600_000).toISOString();

test("follow-up ladder: 2 days, 5 days, 7 days, then lost", () => {
  assert.equal(pickFollowup(0, 47).action, "none");
  assert.deepEqual(pickFollowup(0, 48), { action: "send", which: 1 });
  assert.equal(pickFollowup(1, 100).action, "none");
  assert.deepEqual(pickFollowup(2, 168), { action: "send", which: 3 });
  assert.equal(pickFollowup(3, 71).action, "none");
  assert.equal(pickFollowup(3, 72).action, "lost");
  for (const t of FOLLOWUP_TEMPLATES) assert.equal(templateProblem(t), null);
});

test("the gap is counted from our last email, and only first-email leads are chased", () => {
  const row = (lead_id: string, step: number, hours: number) => ({ lead_id, step, subject: "Hello", thread_id: "t", created_at: ago(hours) });
  const due = planFollowups([row("a", 0, 60), row("b", 0, 300), row("b", 10, 10), row("c", 1000, 500), row("d", 0, 400), row("d", 10, 200)], NOW);
  assert.deepEqual(due.map((d) => [d.leadId, d.which]), [["d", 2], ["a", 1]]);
});

test("nobody who answered, opted out or is being handled is chased", () => {
  const l: FollowupLead = { id: "1", name: null, company: "G", designation: null, email: "a@g.ae", stage: "contacted", opt_out: false, needs_attention: false, last_intent: null };
  assert.equal(mayChase(l), true);
  assert.equal(mayChase({ ...l, auto_reply_paused_until: new Date(NOW + 1000).toISOString() }, NOW), false);
  for (const over of [{ stage: "replied" }, { stage: "lost" }, { opt_out: true }, { needs_attention: true }, { last_intent: "declined" }]) assert.equal(mayChase({ ...l, ...over }), false);
});

test("the daily summary counts each kind once", () => {
  const c = countDay(
    [{ step: 0 }, { step: 0 }, { step: 11 }, { step: 101 }, { step: 300 }, { step: 1002 }],
    [{ action: "replied" }, { action: "escalated" }, { action: "stopped" }, { action: "ignored" }],
    [{ company: "Gulf", reason: "Email: asks price" }]
  );
  assert.deepEqual([c.first, c.followups, c.answered, c.byYou, c.campaign, c.replies, c.stopped], [2, 1, 1, 1, 1, 3, 1]);
  assert.match(formatSummary(c), /First emails: 2[\s\S]*Gulf: asks price/);
  assert.equal(nothingHappened(countDay([], [], [])), true);
  const s = normalizeSettings({ tz_offset: 4, summary_hour: 19 });
  assert.equal(summaryDue(s, Date.parse("2026-12-18T14:00:00Z")), false);
  assert.equal(summaryDue(s, Date.parse("2026-12-18T15:30:00Z")), true);
  assert.equal(summaryDue({ ...s, last_summary: "2026-12-18" }, Date.parse("2026-12-18T15:30:00Z")), false);
});

const lead = (over: Partial<CampaignLead>): CampaignLead => ({
  id: "x", name: "G", company: "G", designation: null, email: "info@g.ae", phone: null, whatsapp: null, country: "UAE", wa_status: null, wa_checked_at: null,
  stage: "approved", replied_at: null, source_segment: "Trading", city: "Dubai", classification: null, approved_at: ago(5), needs_attention: false, ...over,
});

test("a broadcast never reaches the people it must not", () => {
  const rows = [
    lead({ id: "ok" }),
    lead({ id: "same-address" }),
    lead({ id: "suppressed", email: "no@g.ae" }),
    lead({ id: "personal", email: "a@gmail.com" }),
    lead({ id: "replied", email: "b@g.ae", replied_at: ago(1) }),
    lead({ id: "unapproved", email: "c@g.ae", stage: "pending_approval" }),
    lead({ id: "needs-person", email: "d@g.ae", needs_attention: true }),
    lead({ id: "on-wa", email: "e@g.ae", whatsapp: "971501234567" }),
    lead({ id: "other-city", email: "f@g.ae", city: "Sharjah" }),
  ];
  const opts = { groups: cleanGroups([{ kind: "city", value: "Dubai" }]), manual: new Map(), suppressed: new Set(["no@g.ae"]), includeWhatsapp: false, now: NOW };
  assert.deepEqual(pickRecipients(rows, opts).map((l) => l.id), ["ok"]);
  assert.deepEqual(pickRecipients(rows, { ...opts, includeWhatsapp: true }).map((l) => l.id), ["ok", "on-wa"]);
  assert.deepEqual(pickRecipients(rows, { ...opts, groups: cleanGroups([{ kind: "manual", value: "g1" }]), manual: new Map([["g1", new Set(["other-city"])]]) }).map((l) => l.id), ["other-city"]);
  assert.deepEqual(pickRecipients(rows, { ...opts, groups: [] }), []);
});

test("groups build themselves and junk group requests are dropped", () => {
  assert.deepEqual(autoGroups([lead({}), lead({ city: "Sharjah" }), lead({})]).city, [{ value: "Dubai", count: 2 }, { value: "Sharjah", count: 1 }]);
  assert.deepEqual(cleanGroups([{ kind: "sql", value: "x" }, { kind: "city", value: "" }, { kind: "all" }]), [{ kind: "all", value: "" }]);
  assert.match(campaignProblem({ name: "n", subject: "s", body: "Hello {{observation}} and more text here" })!, /observation/);
  assert.equal(campaignProblem({ name: "n", subject: "Hi {{company}}", body: "Hello {{first_name}}, we have news for you." }), null);
});

test("domain health names what is missing and how to fix it", async () => {
  const none = Object.assign(new Error("x"), { code: "ENODATA" });
  const r = {
    mx: async () => [{ exchange: "route1.mx.cloudflare.net" }],
    txt: async (d: string) => { if (d === "acme.com") return [["v=spf1 include:_spf.google.com ~all"]]; throw none; },
  };
  const byId = Object.fromEntries((await checkDomain("acme.com", r)).map((c) => [c.id, c]));
  assert.deepEqual([byId.mx.status, byId.spf.status, byId.dkim.status, byId.dmarc.status], ["ok", "ok", "warn", "missing"]);
  assert.match(byId.dmarc.fix!, /v=DMARC1/);
  const two = await checkDomain("acme.com", { mx: r.mx, txt: async () => [["v=spf1 a ~all"], ["v=spf1 mx ~all"]] });
  assert.equal(two.find((c) => c.id === "spf")!.status, "missing");
  const down = await checkDomain("acme.com", { mx: async () => { throw new Error("timeout"); }, txt: async () => { throw new Error("timeout"); } });
  assert.ok(down.every((c) => c.status === "unknown"));
  assert.equal((await checkDomain("gmail.com", r))[0].id, "personal");
  assert.equal(cleanDomain("https://www.Acme.com/about"), "acme.com");
  assert.equal(cleanDomain("not a domain"), null);
  assert.equal((await checkReplyRouting({ domain: "acme.com" }, r)).status, "missing");
  assert.equal((await checkReplyRouting({ domain: "acme.com", secret: "s" }, r)).status, "ok");
});
