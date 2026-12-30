import { test } from "node:test";
import assert from "node:assert/strict";
import { isCallToAction, pricedOnly } from "./analyst.js";

test("slogans are not products", () => {
  for (const s of ["Start Free Gap Analysis", "Chat with Sara", "Find ISO Solutions", "Track Your Journey"]) assert.ok(isCallToAction(s), s);
  assert.ok(!isCallToAction("Payroll setup"));
});

test("with prices on the site only priced offerings stay; without any, all stay", () => {
  const pages = [{ url: "a", title: "Plans", text: "Starter AED 500 per month" }, { url: "b", title: "About", text: "Our story of careful work" }];
  const list = [{ name: "Starter", url: "a" }, { name: "Careful work", url: "b" }];
  assert.deepEqual(pricedOnly(list, pages).map((o) => o.name), ["Starter"]);
  assert.equal(pricedOnly(list, [pages[1]]).length, 2);
});
