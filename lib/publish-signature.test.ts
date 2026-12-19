import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";
import { publicKey, signature } from "./publish-signature";
import { nextRoute } from "./site-connect";

process.env.CREDENTIALS_ENCRYPTION_KEY = "ab".repeat(32);

test("a website can check the signature with only the public key", () => {
  const key = crypto.createPublicKey({ key: Buffer.from(publicKey(), "base64"), format: "der", type: "spki" });
  assert.ok(crypto.verify(null, Buffer.from("hello"), key, Buffer.from(signature("hello"), "base64")));
  assert.ok(!crypto.verify(null, Buffer.from("hellO"), key, Buffer.from(signature("hello"), "base64")));
});

test("the sample code checks the signature, the account and the time", () => {
  const code = nextRoute({ account: "acc-1", publicKey: publicKey() });
  for (const part of ["crypto.verify", 'ACCOUNT = "acc-1"', "data.account !== ACCOUNT", "sentAt"]) assert.ok(code.includes(part), part);
});
