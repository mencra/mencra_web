import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { entitlement, LIMITS, MONTHLY, periodStartMs, MONTH_DAYS } from "./planLimits.js";
import { capFor, leadsPerDayCap, planFor } from "./caps.js";

const web = fileURLToPath(new URL("../../../lib/plan-limits.ts", import.meta.url));

test("the server's copy of the plan limits is the website's, word for word", { skip: !existsSync(web) }, () => {
  const mine = fileURLToPath(new URL("./planLimits.ts", import.meta.url));
  const norm = (p: string) => readFileSync(p, "utf8").replace(/\r\n/g, "\n");
  assert.equal(norm(mine), norm(web));
});

test("a trial is the Pro plan for seven days, then nothing until a plan is chosen", () => {
  const day = (n: number) => Date.parse("2027-01-01T00:00:00Z") + n * 86_400_000;
  const made = "2027-01-01T00:00:00Z";
  assert.equal(entitlement("free", made, day(0)).trialDaysLeft, 7);
  assert.equal(entitlement("free", made, day(6.9)).tier, "trial");
  assert.equal(entitlement("free", made, day(7)).tier, "expired");
  assert.equal(entitlement("starter", made, day(400)).tier, "starter");
  assert.equal(entitlement("free", "2020-01-01T00:00:00Z", Date.parse("2026-12-18T00:00:00Z")).tier, "trial", "older accounts start their week when the rule does");
});

test("the server enforces exactly what is advertised", () => {
  for (const plan of ["starter", "growth"] as const) {
    assert.equal(capFor("writer", plan), LIMITS[plan].articles);
    assert.equal(capFor("keyword", plan), LIMITS[plan].keywords);
    assert.equal(capFor("audit", plan), LIMITS[plan].audits);
    assert.equal(leadsPerDayCap(plan), LIMITS[plan].leads);
  }
  assert.equal(planFor("free", new Date().toISOString()), "starter");
  for (const k of Object.keys(LIMITS.starter) as (keyof typeof LIMITS.starter)[]) assert.ok(LIMITS.trial[k] <= LIMITS.starter[k], `the trial never gets more ${k} a day than Pro`);
  assert.equal(LIMITS.trial.leads, 10);
  assert.equal(leadsPerDayCap("trial"), 10);
  assert.equal(leadsPerDayCap("trial", null, 500), 10, "a setting cannot raise the trial number");
  assert.equal(planFor("free", "2020-01-01T00:00:00Z", Date.parse("2027-06-01T00:00:00Z")), "free");
  for (const agent of ["writer", "keyword", "audit", "leads"]) assert.equal(capFor(agent, "free"), 0, agent);
  assert.equal(leadsPerDayCap("starter", null, 5000), LIMITS.starter.leads, "a setting may lower the plan's number, never raise it");
});

test("the monthly numbers go up from the trial to Pro to Max, and an ended trial gets none", () => {
  for (const k of Object.keys(MONTHLY.starter) as (keyof typeof MONTHLY.starter)[]) {
    assert.ok(MONTHLY.trial[k] < MONTHLY.starter[k], `${k}: trial below Pro`);
    assert.ok(MONTHLY.starter[k] < MONTHLY.growth[k], `${k}: Pro below Max`);
    assert.equal(MONTHLY.expired[k], 0, `${k}: nothing after the trial`);
  }
  assert.equal(entitlement("growth", null).monthly.leads, 5000);
  assert.equal(entitlement("starter", null).monthly.leads, 1000);
});

test("a month is counted from the paid month, never from the trial", () => {
  const now = Date.parse("2027-02-10T00:00:00Z");
  const day = 86_400_000;
  // Paid with 20 days left on a 30 day pass (+1 day for slow banks): counting started 10 days ago, not 30.
  const until = new Date(now + 21 * day).toISOString();
  assert.equal(periodStartMs("starter", "2026-12-01T00:00:00Z", until, now), now - 10 * day);
  // No end date on file: the last 30 days.
  assert.equal(periodStartMs("growth", "2026-12-01T00:00:00Z", null, now), now - MONTH_DAYS * day);
  // The trial counts from the first day of the trial.
  assert.equal(periodStartMs("free", "2027-02-08T00:00:00Z", null, now), Date.parse("2027-02-08T00:00:00Z"));
});
