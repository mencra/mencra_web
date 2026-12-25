import { test } from "node:test";
import assert from "node:assert/strict";
import { scrapedFirst } from "./sources.js";
import { draftBuyerProfile } from "./buyerProfile.js";
import { emptyProfile } from "../siteProfile.js";

test("scrapedFirst: every web company is tried before the first map pin", () => {
  assert.deepEqual(scrapedFirst(["w0", "w1"], ["m0", "m1"]), ["w0", "w1", "m0", "m1"]);
  assert.deepEqual(scrapedFirst([], ["m0"]), ["m0"]);
});

const profile = { ...emptyProfile(), what_they_do: "ISO certification consulting" };
const draft = {
  offer: "ISO certification",
  buyer_segments: [
    { name: "manufacturing companies", search_terms: ["manufacturer"] },
    { name: "certification bodies", search_terms: ["certification body"] },
  ],
};

test("the second check removes a buyer that sells the offer, and the customers reach the prompt", async () => {
  const prompts: string[] = [];
  const r = await draftBuyerProfile(profile, async (p) => {
    prompts.push(p);
    return prompts.length === 1 ? draft : { segments: [{ name: "Certification Bodies", sells_the_offer: true }, { name: "manufacturing companies", sells_the_offer: false }] };
  }, ["Acme Steel"]);
  assert.ok(r.ok);
  assert.deepEqual(r.buyerProfile.buyer_segments.map((s) => s.name), ["manufacturing companies"]);
  assert.match(prompts[0], /PAST CUSTOMERS.*Acme Steel/);
});

test("the second check never removes the last buyer, and a failed check keeps the draft", async () => {
  let n = 0;
  const all = await draftBuyerProfile(profile, async () => (n++ === 0 ? draft : { segments: [{ name: "manufacturing companies", sells_the_offer: true }, { name: "certification bodies", sells_the_offer: true }] }));
  assert.ok(all.ok && all.buyerProfile.buyer_segments.length === 1);
  let m = 0;
  const failed = await draftBuyerProfile(profile, async () => {
    if (m++ === 0) return draft;
    throw new Error("down");
  });
  assert.ok(failed.ok && failed.buyerProfile.buyer_segments.length === 2);
});
