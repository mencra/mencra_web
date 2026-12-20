import { test } from "node:test";
import assert from "node:assert/strict";
import { nextRuns, setupSteps, type Facts } from "./setup-steps";

const now = Date.parse("2026-12-19T12:00:00Z");
const at = (minutesAgo: number) => new Date(now - minutesAgo * 60_000).toISOString();
const facts = (over: Partial<Facts> = {}): Facts => ({
  website: true, pages: 0, understood: false, audits: 0, leads: 0, articles: 0, publishing: false, whatsapp: false, email: false, google: false,
  jobs: { crawler: null, analyst: null, audit: null, leads: null, boss: null, keyword: null, writer: null }, ...over,
});
const state = (f: Facts) => Object.fromEntries(setupSteps(f, now).map((s) => [s.id, s.state]));

test("only reading starts at first; the rest wait for it", () => {
  assert.deepEqual(nextRuns(setupSteps(facts(), now)), ["crawler"]);
  assert.equal(state(facts()).brain, "waiting");
  assert.equal(state(facts()).whatsapp, "you");
});

test("understanding waits for the reading to finish", () => {
  const f = facts({ pages: 5, jobs: { ...facts().jobs, crawler: { status: "running", at: at(1) } } });
  assert.equal(state(f).read, "running");
  assert.deepEqual(nextRuns(setupSteps(f, now)), []);
});

test("once the business is understood, audit, leads and the article start together", () => {
  assert.deepEqual(nextRuns(setupSteps(facts({ pages: 5, understood: true }), now)), ["audit", "leads", "boss"]);
});

test("a failed or dead run shows as a problem and does not block the other steps", () => {
  const f = facts({ pages: 5, understood: true, jobs: { ...facts().jobs, audit: { status: "error", at: at(5), message: "boom" } } });
  assert.equal(state(f).audit, "problem");
  assert.deepEqual(nextRuns(setupSteps(f, now)), ["leads", "boss"]);
  assert.equal(state(facts({ jobs: { ...facts().jobs, crawler: { status: "running", at: at(30) } } })).read, "problem");
});

test("the audit is left to the analyst for two minutes after it finishes", () => {
  const fresh = facts({ pages: 5, understood: true, jobs: { ...facts().jobs, analyst: { status: "success", at: at(1) } } });
  assert.deepEqual(nextRuns(setupSteps(fresh, now)), ["leads", "boss"]);
  const later = facts({ pages: 5, understood: true, jobs: { ...facts().jobs, analyst: { status: "success", at: at(5) } } });
  assert.deepEqual(nextRuns(setupSteps(later, now)), ["audit", "leads", "boss"]);
});
