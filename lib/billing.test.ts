import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { amountFor, nextPlanUntil, verifyPaymentSignature, verifyWebhookSignature, PRICES } from "./billing";

test("the payment signature must be Razorpay's", () => {
  const sig = createHmac("sha256", "secret").update("order_1|pay_1").digest("hex");
  assert.equal(verifyPaymentSignature("order_1", "pay_1", sig, "secret"), true);
  assert.equal(verifyPaymentSignature("order_1", "pay_2", sig, "secret"), false);
  assert.equal(verifyPaymentSignature("order_1", "pay_1", "bad", "secret"), false);
  assert.equal(verifyPaymentSignature("order_1", "pay_1", sig, ""), false);
});

test("webhook signature covers the raw body", () => {
  const body = '{"event":"payment.captured"}';
  const sig = createHmac("sha256", "whsec").update(body).digest("hex");
  assert.equal(verifyWebhookSignature(body, sig, "whsec"), true);
  assert.equal(verifyWebhookSignature(body + " ", sig, "whsec"), false);
  assert.equal(verifyWebhookSignature(body, sig, ""), false);
});

test("amounts are in paise / cents", () => {
  assert.equal(amountFor("starter", "INR"), PRICES.INR.starter * 100);
  assert.equal(amountFor("growth", "USD"), 1500);
});

test("30 days from now, or from the current end when renewing early", () => {
  const now = Date.parse("2026-12-22T00:00:00Z");
  assert.equal(nextPlanUntil(null, now), "2027-01-21T00:00:00.000Z");
  assert.equal(nextPlanUntil("2026-12-30T00:00:00Z", now), "2027-01-29T00:00:00.000Z");
  assert.equal(nextPlanUntil("2026-12-01T00:00:00Z", now), "2027-01-21T00:00:00.000Z");
});
