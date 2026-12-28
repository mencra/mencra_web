import { test } from "node:test";
import assert from "node:assert/strict";
import { labelKeywords } from "./keywordLabels.js";

test("keywords get only known intent and fit words", async () => {
  const list: any[] = [{ keyword: "buy boxes" }, { keyword: "what is a box" }];
  await labelKeywords(list, "We make boxes", async () => ({ labels: [{ n: 1, intent: "buyer", fit: "high" }, { n: 2, intent: "maybe", fit: "low" }, { n: 9, fit: "high" }] }));
  assert.deepEqual(list, [{ keyword: "buy boxes", intent: "buyer", fit: "high" }, { keyword: "what is a box", fit: "low" }]);
});

test("a failed model call leaves the keywords as they were", async () => {
  const list = [{ keyword: "a" }];
  await labelKeywords(list, "We make boxes", async () => { throw new Error("down"); });
  assert.deepEqual(list, [{ keyword: "a" }]);
});
