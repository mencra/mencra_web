import { test } from "node:test";
import assert from "node:assert/strict";
import { blogLinks } from "./fetchSite.js";

test("posts linked from the blog index are found, other links are not", async () => {
  const html = '<a href="/blog/new-post">a</a> <a class="x" href="https://example.com/blog/two">b</a> <a href="/about">c</a> <a href="https://other.com/blog/x">d</a> <a href="/blog">e</a>';
  const fake = (async () => new Response(html, { status: 200, headers: { "content-type": "text/html" } })) as unknown as typeof fetch;
  assert.deepEqual(await blogLinks("https://example.com", fake), ["https://example.com/blog/new-post", "https://example.com/blog/two"]);
});
