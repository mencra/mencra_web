import { test } from "node:test";
import assert from "node:assert/strict";
import { hasVerifyTag, isPublicHost, sameHost, verifyToken } from "./site-verify";

const token = verifyToken("tenant-a", "key");

test("each workspace gets its own code", () => {
  assert.notEqual(token, verifyToken("tenant-b", "key"));
  assert.equal(token, verifyToken("tenant-a", "key"));
});

test("the tag is found in either attribute order, and only with our code", () => {
  assert.ok(hasVerifyTag(`<head><meta name="mencra-verification" content="${token}"></head>`, token));
  assert.ok(hasVerifyTag(`<meta content='${token}' name='mencra-verification' />`, token));
  assert.ok(!hasVerifyTag(`<meta name="mencra-verification" content="someone-else">`, token));
  assert.ok(!hasVerifyTag(`<!-- <meta name="mencra-verification" content="${token}"> -->`, token));
  assert.ok(!hasVerifyTag(`<p>${token}</p>`, token));
});

test("another host, an IP or a local name is refused", () => {
  assert.ok(sameHost("https://www.a.com/x", "https://a.com"));
  assert.ok(!sameHost("https://a.com", "https://evil.com"));
  assert.ok(isPublicHost("https://a.com"));
  for (const u of ["http://127.0.0.1", "http://169.254.169.254", "http://db.internal", "http://[::1]"]) assert.ok(!isPublicHost(u), u);
});
