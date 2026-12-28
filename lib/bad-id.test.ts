import { test } from "node:test";
import assert from "node:assert/strict";
import { badId } from "./bad-id";

test("only a malformed id is refused", () => {
  assert.equal(badId("/api/leads/abc"), true);
  assert.equal(badId("/api/content/1%20or%201/approve"), true);
  assert.equal(badId("/api/leads/board"), false);
  assert.equal(badId("/api/content/3f2b1c9a-1111-4222-8333-444455556666"), false);
  assert.equal(badId("/api/leads"), false);
});
