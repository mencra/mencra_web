import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreFit, buyerQueries, type FitFacts } from "./fit.js";
import { TENANT_FIXTURES } from "../../fixtures/tenants.js";

const good = (businessType: string): FitFacts => ({
  name: "Good Co", domain: "good.example", sameOffering: false, businessType, industryMatch: true, size: 10,
  inLocation: true, needSignal: true, hasAlternative: false, readable: true, whatsapp: true, email: false,
});

for (const f of TENANT_FIXTURES) {
  const type = f.rules.businessTypes[0];
  test(`${f.name}: buyer, competitor, wrong type and unreadable site`, () => {
    assert.equal(scoreFit(good(type), f.rules).label, "buyer");
    assert.equal(scoreFit({ ...good(type), sameOffering: true }, f.rules).label, "competitor");
    assert.equal(scoreFit(good(f.rules.excludedTypes[0]), f.rules).label, "not_a_fit");
    assert.notEqual(scoreFit({ ...good(type), readable: false, needSignal: false }, f.rules).label, "buyer");
  });
  test(`${f.name}: queries come from the profile`, () => {
    const q = buyerQueries(f.industries, f.rules.businessTypes, f.places);
    assert.ok(q.includes(`${f.industries[0]} ${type} ${f.places[0]}`));
  });
}
