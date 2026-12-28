import { test } from "node:test";
import assert from "node:assert/strict";
import { similarTopic } from "./similarTopic.js";

test("the same subject with another year is a duplicate", () => {
  assert.ok(similarTopic("Box sizes for online shops 2025", "A guide to box sizes for online shops (2026)"));
});

test("a different angle is not", () => {
  assert.ok(!similarTopic("Box sizes for online shops", "Box printing costs for online shops"));
});
