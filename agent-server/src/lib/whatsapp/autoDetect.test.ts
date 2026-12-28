import { test } from "node:test";
import assert from "node:assert/strict";
import { isAutoReply } from "./autoDetect.js";

test("automatic greetings and menus are caught", () => {
  assert.ok(isAutoReply("Thank you for contacting Acme. We will get back to you shortly."));
  assert.ok(isAutoReply("Welcome!\n1. Sales\n2. Support", 5));
  assert.ok(isAutoReply("Our working hours are 9 to 6.", 10));
});

test("people are not mistaken for machines", () => {
  assert.equal(isAutoReply("Yes, what is the price?", 20), false);
  assert.equal(isAutoReply("Our working hours are 9 to 6, call me then", 3600), false);
  assert.equal(isAutoReply("ok thanks"), false);
});
