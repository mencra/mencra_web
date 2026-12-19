/** Run: npx tsx --test lib/activity.test.ts */
import { test } from "node:test";
import assert from "node:assert/strict";
import { elapsed, keepRun, shapeBroadcast, shapeJob, type JobRow } from "./activity";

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

test("finished agents stay with the run; old finished work alone is not shown", () => {
  const writer = shapeJob(row({ id: "w", agent: "writer" }), NOW)!;
  const planned = shapeJob(row({ id: "b", agent: "boss", status: "success", created_at: ago(120) }), NOW)!;
  const old = shapeJob(row({ id: "o", status: "success", created_at: ago(2 * 3600) }), NOW)!;
  assert.deepEqual(keepRun([], [planned, old]), []);
  const a = keepRun([], [writer, planned, old]);
  assert.deepEqual(a.map((i) => i.id), ["b", "w"]);
  const b = keepRun(a, [{ ...writer, status: "done" }, planned]);
  assert.deepEqual(b.map((i) => i.status), ["done", "done"]);
  // A new run replaces the finished one.
  const later = { ...writer, id: "n", startedAt: new Date(NOW + 3_600_000).toISOString() };
  assert.deepEqual(keepRun(b, [later, planned]).map((i) => i.id), ["n"]);
});

test("broadcasts and elapsed time", () => {
  const b = shapeBroadcast({ id: "c1", name: "Offer", status: "sending", total: 40, created_at: ago(10) }, 10);
  assert.deepEqual([b.percent, b.label], [25, "Broadcast “Offer” — 10 of 40"]);
  assert.equal(elapsed(ago(75), NOW), "1:15");
  assert.equal(elapsed(ago(3700), NOW), "1h 1m");
});
