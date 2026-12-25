/** Run: cd agent-server && npx tsx --test src/lib/leads/review.test.ts */
import { test } from "node:test";
import assert from "node:assert/strict";

const { sellsSameFromListing } = await import("./pipeline.js");

const gate = { offer: "ISO certification", buyerSegments: ["manufacturers"], competitorSegments: [{ name: "certification bodies", cues: [] }], negativeDomains: [], buyingSignals: [] };
const candidate: any = { name: "Acme Assessors", categories: ["auditor"], website: null };

test("a listing that sells the same thing is ruled out, with the reason", async () => {
  const why = await sellsSameFromListing(candidate, gate, { llmJson: async () => ({ sells_same: true, reason: "they audit for ISO" }) } as any);
  assert.equal(why, "they audit for ISO");
});

test("anything else, including an unreachable model, is not ruled out (the lead then waits in review)", async () => {
  assert.equal(await sellsSameFromListing(candidate, gate, { llmJson: async () => ({ sells_same: false }) } as any), null);
  assert.equal(await sellsSameFromListing(candidate, gate, { llmJson: async () => { throw new Error("down"); } } as any), null);
});
