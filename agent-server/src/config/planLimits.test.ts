import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { entitlement, LIMITS } from "./planLimits.js";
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
  assert.deepEqual(LIMITS.trial, { ...LIMITS.starter, leads: 10 });
  assert.equal(leadsPerDayCap("trial"), 10);
  assert.equal(leadsPerDayCap("trial", null, 500), 10, "a setting cannot raise the trial number");
  assert.equal(planFor("free", "2020-01-01T00:00:00Z", Date.parse("2027-06-01T00:00:00Z")), "free");
  for (const agent of ["writer", "keyword", "audit", "leads"]) assert.equal(capFor(agent, "free"), 0, agent);
  assert.equal(leadsPerDayCap("starter", null, 5000), LIMITS.starter.leads, "a setting may lower the plan's number, never raise it");
});
