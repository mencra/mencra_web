/** Test fixtures (developer guide, Appendix E): three different businesses, to prove nothing is written for one customer. */
import type { FitRules } from "../lib/leads/fit.js";

type Fixture = { name: string; industries: string[]; places: string[]; rules: FitRules };

export const TENANT_FIXTURES: Fixture[] = [
  { name: "certification marketplace", industries: ["food manufacturing", "software"], places: ["Dubai"],
    rules: { businessTypes: ["company"], excludedTypes: ["association", "government"], competitorNames: ["Example Certification Body"], excludedDomains: ["consultant.example"], sizeRange: [5, 250] } },
  { name: "dental booking software", industries: ["dentistry"], places: ["Karachi"],
    rules: { businessTypes: ["clinic"], excludedTypes: ["association"], competitorNames: ["Example Clinic Software"], excludedDomains: [], sizeRange: [1, 30] } },
  { name: "packaging supplier", industries: ["e-commerce", "food production"], places: ["Riyadh"],
    rules: { businessTypes: ["company"], excludedTypes: ["print shop"], competitorNames: [], excludedDomains: ["boxes.example"], sizeRange: null } },
];
