import { test } from "node:test";
import assert from "node:assert/strict";
import { funnelOf } from "./pipeline.js";
import { mergeResults } from "./topup.js";
import { fetchPageForResearch } from "./sources.js";

const result = (stages: string[], leads: any[] = [], needsBroaderQuery = false) => ({
  leads, needsBroaderQuery,
  dropped: stages.map((stage) => ({ name: "x", domain: null, stage: stage as any, reason: "r" })),
  stats: { considered: stages.length + leads.length, researched: 0, qualified: 0, drafted: 0 },
  region: {} as any,
});

test("the funnel counts why leads were rejected", () => {
  const f = funnelOf(result(["competitor", "competitor", "unfit", "research", "duplicate"], [{ classification: "buyer" }, { classification: "unclear" }]), 7);
  assert.deepEqual(f, { checked: 7, passed: 2, sells_same: 2, not_a_fit: 1, unreadable: 2, already_listed: 1, needs_broader_query: false });
});

test("a later round that finds a lead clears the broader-query flag", () => {
  assert.equal(mergeResults(result([], [], true), result([], [{}])).needsBroaderQuery, false);
});

test("an address that is only in a mailto link is read", async () => {
  const fake = (async (url: string) => url.endsWith("/robots.txt")
    ? new Response("", { status: 404 })
    : new Response('<title>T</title><body><p>We make boxes.</p><a href="mailto:sales@boxes.example?subject=hi">Write to us</a></body>', { headers: { "content-type": "text/html" } })) as typeof fetch;
  const r = await fetchPageForResearch("https://boxes.example/", fake);
  assert.ok(r.ok && r.page.text.includes("sales@boxes.example"));
});
