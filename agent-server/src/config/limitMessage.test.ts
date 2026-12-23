import test from "node:test";
import assert from "node:assert/strict";
import { limitMessage, monthlyResetMs, nextDayResetMs, resetPhrase } from "./planLimits.js";

const NOW = Date.parse("2026-12-24T10:00:00Z");

test("a paid plan resets on its renewal date; trial and unknown dates have none", () => {
  assert.equal(monthlyResetMs("growth", "2027-01-23T00:00:00Z", NOW), Date.parse("2027-01-23T00:00:00Z"));
  assert.equal(monthlyResetMs("free", "2027-01-23T00:00:00Z", NOW), null);
  assert.equal(monthlyResetMs("growth", null, NOW), null);
  assert.equal(monthlyResetMs("growth", "2026-12-01T00:00:00Z", NOW), null);
});

test("the day resets at the next midnight UTC", () => {
  assert.equal(nextDayResetMs(NOW), Date.parse("2026-12-25T00:00:00Z"));
  assert.equal(resetPhrase(nextDayResetMs(NOW), "day", NOW), "at 12:00 am UTC (in 14 hours)");
});

test("month message says what was used, which plan, and when it comes back", () => {
  const m = limitMessage({ what: "new leads", cap: 5000, scope: "month", plan: "growth", resetAt: Date.parse("2027-01-23T00:00:00Z"), now: NOW });
  assert.equal(m, "You've used all 5,000 new leads for this month on your Max plan. Your limit resets on 23 Jan 2027 (in 30 days).");
});

test("Pro is offered Max, Max is not, trial is told to choose a plan", () => {
  assert.match(limitMessage({ what: "articles", cap: 30, scope: "month", plan: "starter", resetAt: null, now: NOW }), /resets when your plan renews\. Or move to Max/);
  assert.doesNotMatch(limitMessage({ what: "articles", cap: 120, scope: "month", plan: "growth", resetAt: null, now: NOW }), /move to Max/);
  assert.match(limitMessage({ what: "articles", cap: 5, scope: "month", plan: "starter", resetAt: null, trial: true, now: NOW }), /free trial.*Choose Pro or Max/);
});
