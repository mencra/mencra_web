import { test } from "node:test";
import assert from "node:assert/strict";
import { outsideArea } from "./fit.js";
import { countryFrom } from "./sources.js";
import { nameKey } from "./compliance.js";

const uae = "United Arab Emirates";

test("another country is dropped on an address, phone code, web ending or country folder", () => {
  assert.ok(outsideArea(uae, { address: "Andheri, Mumbai" }, countryFrom));
  assert.ok(outsideArea(uae, { phone: "+91 98765 43210" }, countryFrom));
  assert.ok(outsideArea(uae, { website: "https://example.co.in" }, countryFrom));
  assert.ok(outsideArea(uae, { website: "https://www.example.com/en-in/contact" }, countryFrom));
});

test("nothing is dropped on a guess", () => {
  assert.equal(outsideArea(uae, { address: "Al Quoz, Dubai", phone: "+91 1" }, countryFrom), null);
  assert.equal(outsideArea(uae, { phone: "04 123 4567", website: "https://example.com" }, countryFrom), null);
  assert.equal(outsideArea(null, { phone: "+91 98765 43210" }, countryFrom), null);
});

test("one business under two spellings is one name", () => {
  assert.equal(nameKey("Delta Food Industries L.L.C"), nameKey("Delta Food Industries FZC"));
});
