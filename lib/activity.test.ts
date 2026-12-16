/** Run: npx tsx --test lib/activity.test.ts */
import { test } from "node:test";
import assert from "node:assert/strict";
import { elapsed, mergeActivity, shapeBroadcast, shapeJob, type JobRow } from "./activity";

const NOW = Date.parse("2026-12-16T12:00:00Z");
const ago = (s: number) => new Date(NOW - s * 1000).toISOString();
const row = (over: Partial<JobRow> = {}): JobRow => ({ id: "j1", agent: "audit", action: "audit", status: "running", created_at: ago(60), progress: null, ...over });

test("a percentage appears only when the job reported a count", () => {
  assert.equal(shapeJob(row(), NOW)!.percent, null);
  const j = shapeJob(row({ progress: { label: "Checking pages", done: 30, total: 120, at: ago(5) } }), NOW)!;
  assert.deepEqual([j.title, j.label, j.percent, j.status, j.href], ["Mr. Audit", "Checking pages", 25, "running", "/dashboard/audit"]);
  assert.equal(shapeJob(row({ progress: { done: 120, total: 120, at: ago(5) } }), NOW)!.percent, 99);
});

test("silent runs are called stuck, and ancient ones are not shown", () => {
  assert.equal(shapeJob(row({ created_at: ago(20 * 60) }), NOW)!.status, "stalled");
  assert.equal(shapeJob(row({ created_at: ago(5 * 3600) }), NOW), null);
  assert.equal(shapeJob(row({ status: "error", message: "No website connected" }), NOW)!.label, "No website connected");
  assert.equal(shapeJob(row({ agent: "newbot" }), NOW)!.title, "Newbot");
});

test("only work that was watched running is announced as finished, then leaves", () => {
  const running = shapeJob(row(), NOW)!;
  const finished = shapeJob(row({ status: "success" }), NOW)!;
  assert.equal(mergeActivity(new Map(), [finished], NOW).size, 0);
  const a = mergeActivity(new Map(), [running], NOW);
  const b = mergeActivity(a, [finished], NOW + 1000);
  assert.equal(b.get("j1")!.item.status, "done");
  assert.equal(mergeActivity(b, [finished], NOW + 20_000).size, 0);
});

test("broadcasts and elapsed time", () => {
  const b = shapeBroadcast({ id: "c1", name: "Offer", status: "sending", total: 40, created_at: ago(10) }, 10);
  assert.deepEqual([b.percent, b.label], [25, "Broadcast “Offer” — 10 of 40"]);
  assert.equal(elapsed(ago(75), NOW), "1:15");
  assert.equal(elapsed(ago(3700), NOW), "1h 1m");
});
