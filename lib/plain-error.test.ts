import { test } from "node:test";
import assert from "node:assert/strict";
import { OUR_SIDE, plainError } from "./plain-error";

test("technical errors never reach the customer; our own sentences do", () => {
  assert.equal(plainError('Found 38 page(s) but could not index any. First error: NVIDIA NIM embeddings failed (410): {"status":410}'), OUR_SIDE);
  assert.equal(plainError(null), OUR_SIDE);
  assert.equal(plainError("Daily limit reached on the starter plan."), "Daily limit reached on the starter plan.");
});
