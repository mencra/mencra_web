import { test } from "node:test";
import assert from "node:assert/strict";
import { articleFields, canonicalFor } from "./articlePayload.js";
import { slugify } from "./dedupe.js";

test("byline leaves the body, description is a summary, symbols stay out of the slug", () => {
  const para = "What a certificate costs a small business depends on staff count, sites and the standard you choose, and this guide shows each part clearly.";
  const f = articleFields("T", `# T\n\n*Last updated: 28 December 2026 · By Acme*\n\n${para}\n`, null);
  assert.ok(!f.body.includes("Last updated"));
  assert.equal(f.author?.name, "Acme");
  assert.ok(f.metaDescription.length <= 155 && f.metaDescription.startsWith("What a certificate"));
  assert.equal(slugify("Acme™ pricing® guide"), "acme-pricing-guide");
});

test("a canonical is sent only when the site's address pattern is certain", () => {
  const two = [{ slug: "a", url: "https://x.example/blog/a" }, { slug: "b", url: "https://x.example/blog/b/" }];
  assert.equal(canonicalFor(two, "new"), "https://x.example/blog/new");
  assert.equal(canonicalFor(two.slice(0, 1), "new"), undefined);
  assert.equal(canonicalFor([two[0], { slug: "b", url: "https://x.example/news/b" }], "new"), undefined);
});
