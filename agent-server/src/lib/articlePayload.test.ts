import { test } from "node:test";
import assert from "node:assert/strict";
import { articleFields, canonicalFor, canonicalFromSitemap } from "./articlePayload.js";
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

test("the address comes from the site's own article folder, and a login name is not a byline", () => {
  const urls = ["https://a.test/", "https://a.test/blog/one-two", "https://a.test/blog/three", "https://a.test/about"];
  assert.equal(canonicalFromSitemap(urls, "new-page"), "https://a.test/blog/new-page");
  assert.equal(canonicalFromSitemap(["https://a.test/about"], "new-page"), undefined);
  const f = articleFields("T", "# T\n\n*Last updated: 30 December 2026 · By jsmith*\r\n\nText here.", null);
  assert.equal(f.author, null);
  assert.ok(!f.body.includes("Last updated"));
});
