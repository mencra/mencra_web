/** Run: cd agent-server && npx tsx --test src/lib/leads/geoFanOut.test.ts */
import { test } from "node:test";
import assert from "node:assert/strict";
import { expandGeo, withoutGeo, mapsQueries, maxMapsQueries } from "./geoFanOut.js";

test("a known country fans out to its main cities; anything else is searched as given", () => {
  assert.deepEqual(expandGeo("United Arab Emirates"), ["United Arab Emirates", "Dubai", "Abu Dhabi", "Sharjah"]);
  assert.deepEqual(expandGeo("UAE", 1), ["UAE", "Dubai"]);
  assert.deepEqual(expandGeo("Dubai"), ["Dubai"]); // a city stays a city
  assert.deepEqual(expandGeo("Atlantis"), ["Atlantis"]); // unknown place: no guessed cities
  assert.deepEqual(expandGeo(null), [null]);
  assert.deepEqual(expandGeo("  "), [null]);
});

test("a term already tied to the geo is not tied twice", () => {
  assert.equal(withoutGeo("iso consultants in UAE", "UAE"), "iso consultants");
  assert.equal(withoutGeo("iso consultants near UAE", "UAE"), "iso consultants");
  assert.equal(withoutGeo("iso consultants", "UAE"), "iso consultants");
  assert.equal(withoutGeo("in UAE", "UAE"), "in UAE"); // never returns an empty query
  assert.equal(withoutGeo("cafes", null), "cafes");
});

test("queries put the places outermost and respect the cap", () => {
  const q = mapsQueries(["manufacturers in UAE", "trading companies in UAE"], "UAE", 9);
  assert.deepEqual(q.slice(0, 4), ["manufacturers in UAE", "trading companies in UAE", "manufacturers in Dubai", "trading companies in Dubai"]);
  assert.equal(q.length, 8);
  assert.equal(new Set(q.map((x) => x.toLowerCase())).size, q.length);
  assert.equal(mapsQueries(["manufacturers", "trading companies", "clinics"], "UAE", 5).length, 5);
});

test("no geo or a city gives the same queries as before, one place each", () => {
  assert.deepEqual(mapsQueries(["cafes", "bakeries"], null), ["cafes", "bakeries"]);
  assert.deepEqual(mapsQueries(["cafes in Dubai", "bakeries in Dubai"], "Dubai"), ["cafes in Dubai", "bakeries in Dubai"]);
});

test("the query cap can be set from the environment, within 1-20", () => {
  assert.equal(maxMapsQueries({}), 9);
  assert.equal(maxMapsQueries({ LEADS_MAPS_QUERIES: "4" }), 4);
  assert.equal(maxMapsQueries({ LEADS_MAPS_QUERIES: "99" }), 20);
  assert.equal(maxMapsQueries({ LEADS_MAPS_QUERIES: "0" }), 9);
});
