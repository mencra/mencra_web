import { test } from "node:test";
import assert from "node:assert/strict";
import { overlayOwnerProfile } from "./ownerOverlay.js";

test("the owner's words and policies are added to the site's", () => {
  const out = overlayOwnerProfile({ never_say: ["cheapest"], usp: [], competitors: [], voice: null, pricing: null }, { brand: { neverSay: ["guaranteed"], tone: "plain" }, policies: { refund: "7 days" } });
  assert.deepEqual(out.never_say, ["cheapest", "guaranteed"]);
  assert.equal((out.voice as any)?.tone, "plain");
  assert.equal((out.pricing as any)?.note, "Refunds: 7 days");
});

test("nothing stored leaves the profile as it was", () => {
  const site = { never_say: ["x"] };
  assert.equal(overlayOwnerProfile(site, null), site);
});
