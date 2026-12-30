import { test } from "node:test";
import assert from "node:assert/strict";
import { shortKeyword, publishBlockers, titleCaseH2 } from "./publishGate.js";

const body = `# Dental booking software guide\n\nDental booking software saves clinics time.\n\n${[1, 2, 3, 4, 5].map((n) => `## Part ${n}\n\nText.`).join("\n\n")}`;
const ok = { title: "Dental booking software guide", body, keyword: "dental booking software", metaDescription: "x".repeat(130), slug: "dental-booking-software" };

test("a sound article passes; each broken rule is named", () => {
  assert.deepEqual(publishBlockers(ok), []);
  assert.match(publishBlockers({ ...ok, title: "Another title" }).join(), /keyword must be in the title/);
  assert.match(publishBlockers({ ...ok, metaDescription: "short" }).join(), /meta description/);
  assert.match(publishBlockers({ ...ok, body: body + "\n\n[Insert name]" }).join(), /placeholder/);
  assert.equal(titleCaseH2("## how to choose a system for the clinic"), "## How to Choose a System for the Clinic");
});

test("a long question becomes a short search phrase; a short topic stays", () => {
  assert.equal(shortKeyword("What is an ISO 9001 gap analysis and why does a small business need one?"), "ISO 9001 gap analysis");
  assert.equal(shortKeyword("dental booking software"), "dental booking software");
});
