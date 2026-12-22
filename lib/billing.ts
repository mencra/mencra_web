import { createHmac, timingSafeEqual } from "node:crypto";
import { PRICE_USD } from "./plan-limits";

/** Online payments through Razorpay. Server-only: it reads secret keys.
 *
 *  A paid plan is a 30-day pass: the customer pays, the plan is switched on until `plan_until`, and they pay again to continue.
 *  The charge currency follows the visitor's country: India pays in rupees, the UAE in dirhams, everyone else in US dollars.
 *  Anything but rupees needs "International payments" switched on in the Razorpay account. */

export type PaidPlan = "starter" | "growth";
export const PLAN_DAYS = 30;

export type Currency = "INR" | "USD" | "AED";

/** ONE price per plan, in US dollars: PRICE_USD in lib/plan-limits.ts. Change it there and every currency follows.
 *  Other currencies are that price times the day's exchange rate, rounded to a tidy number. */
const FALLBACK_RATES: Record<string, number> = { INR: 90, AED: 3.6725 }; // only if the rate service is down
let rateCache: { at: number; rates: Record<string, number> } | null = null;

async function usdRates(): Promise<Record<string, number>> {
  if (rateCache && Date.now() - rateCache.at < 12 * 3_600_000) return rateCache.rates;
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", { signal: AbortSignal.timeout(4000), cache: "no-store" });
    const j: any = await res.json();
    if (j?.result === "success" && j.rates?.INR > 0 && j.rates?.AED > 0) {
      rateCache = { at: Date.now(), rates: { INR: Number(j.rates.INR), AED: Number(j.rates.AED) } };
      return rateCache.rates;
    }
  } catch { /* use the last good rate, or the fallback */ }
  return rateCache?.rates ?? FALLBACK_RATES;
}

/** The price in whole currency units: dollars as set; rupees rounded up to the next 10 minus 1 (449); dirhams rounded up to a whole number. */
export function convertPrice(usd: number, currency: Currency, rate: number): number {
  if (currency === "USD") return usd;
  const x = usd * rate;
  return currency === "INR" ? Math.ceil(x / 10) * 10 - 1 : Math.ceil(x);
}

export async function priceFor(plan: PaidPlan, currency: Currency): Promise<number> {
  if (currency === "USD") return PRICE_USD[plan];
  return convertPrice(PRICE_USD[plan], currency, (await usdRates())[currency]);
}

export async function pricesFor(currency: Currency): Promise<Record<PaidPlan, number>> {
  return { starter: await priceFor("starter", currency), growth: await priceFor("growth", currency) };
}

export const isPaidPlan = (p: unknown): p is PaidPlan => p === "starter" || p === "growth";

/** The currency for a visitor, from their two-letter country code (Vercel sends it as x-vercel-ip-country).
 *  RAZORPAY_CURRENCY (INR, USD or AED), if set, forces one currency for everybody: use it while international payments are not approved. */
export function billingCurrency(country?: string | null): Currency {
  const forced = String(process.env.RAZORPAY_CURRENCY || "").toUpperCase();
  if (forced === "INR" || forced === "USD" || forced === "AED") return forced;
  const c = String(country || "").toUpperCase();
  return c === "IN" ? "INR" : c === "AE" ? "AED" : c ? "USD" : "INR";
}

/** Smallest unit (paise, cents, fils) Razorpay wants. */
export const amountFor = async (plan: PaidPlan, currency: Currency = billingCurrency()) => Math.round((await priceFor(plan, currency)) * 100);

export function razorpayConfigured(): boolean {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

const auth = () => "Basic " + Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");

/** Creates a Razorpay order for one plan. Returns the order id the checkout window needs. */
export async function createOrder(plan: PaidPlan, tenantId: string, currency: Currency = billingCurrency()): Promise<{ id: string; amount: number; currency: string }> {
  const amount = await amountFor(plan, currency);
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { Authorization: auth(), "Content-Type": "application/json" },
    body: JSON.stringify({ amount, currency, receipt: `${tenantId.slice(0, 8)}-${Date.now()}`.slice(0, 40), notes: { tenantId, plan } }),
    cache: "no-store",
  });
  const j: any = await res.json().catch(() => ({}));
  if (!res.ok || !j?.id) throw new Error(`Razorpay order failed (${res.status}): ${j?.error?.description ?? "no reason given"}`);
  return { id: j.id, amount, currency };
}

function safeEqualHex(a: string, b: string): boolean {
  const x = Buffer.from(a, "utf8");
  const y = Buffer.from(b, "utf8");
  return x.length === y.length && timingSafeEqual(x, y);
}

/** The browser hands back order id, payment id and a signature; the signature proves Razorpay made them. */
export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string, secret = process.env.RAZORPAY_KEY_SECRET || ""): boolean {
  if (!orderId || !paymentId || !signature || !secret) return false;
  return safeEqualHex(createHmac("sha256", secret).update(`${orderId}|${paymentId}`).digest("hex"), signature);
}

/** Webhook calls are signed over the raw request body with the webhook secret. */
export function verifyWebhookSignature(rawBody: string, signature: string, secret = process.env.RAZORPAY_WEBHOOK_SECRET || ""): boolean {
  if (!rawBody || !signature || !secret) return false;
  return safeEqualHex(createHmac("sha256", secret).update(rawBody).digest("hex"), signature);
}

/** When the plan ends after a payment: 30 days from now, or 30 days after the current end if it is still running (renewing early loses nothing). */
export function nextPlanUntil(currentUntil: string | null | undefined, now: number = Date.now()): string {
  const cur = currentUntil ? Date.parse(currentUntil) : NaN;
  const from = Number.isFinite(cur) && cur > now ? cur : now;
  return new Date(from + PLAN_DAYS * 86_400_000).toISOString();
}

/** Looks the order up at Razorpay (never trusts the browser for the amount or the plan). */
export async function fetchPayment(paymentId: string): Promise<{ id: string; order_id: string; status: string; amount: number; currency: string } | null> {
  const res = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, { headers: { Authorization: auth() }, cache: "no-store" });
  const j: any = await res.json().catch(() => null);
  return res.ok && j?.id ? j : null;
}

/** Marks a payment paid and switches the plan on. Safe to call twice for the same payment (the browser and the webhook both do):
 *  the second call changes nothing. `admin` is the service-role client. */
export async function applyPayment(admin: any, orderId: string, paymentId: string): Promise<{ ok: boolean; plan?: PaidPlan; error?: string }> {
  const { data: order } = await admin.from("payments").select("id, tenant_id, plan, amount, currency, status, razorpay_payment_id").eq("razorpay_order_id", orderId).maybeSingle();
  if (!order) return { ok: false, error: "Unknown order." };
  if (order.status === "paid") return { ok: true, plan: order.plan };

  const live = await fetchPayment(paymentId);
  if (!live || live.order_id !== orderId || live.status !== "captured" || live.amount !== order.amount || live.currency !== order.currency) {
    return { ok: false, error: "Payment not confirmed." };
  }

  // Claim the order first: only the call that flips created -> paid goes on to switch the plan on.
  const { data: claimed } = await admin.from("payments").update({ status: "paid", razorpay_payment_id: paymentId, paid_at: new Date().toISOString() })
    .eq("id", order.id).eq("status", "created").select("id");
  if (!claimed?.length) return { ok: true, plan: order.plan };

  const { data: t } = await admin.from("tenants").select("plan, plan_until").eq("id", order.tenant_id).maybeSingle();
  const sameTier = t?.plan === order.plan;
  const until = nextPlanUntil(sameTier ? t?.plan_until : null);
  const { error } = await admin.from("tenants").update({ plan: order.plan, plan_until: until }).eq("id", order.tenant_id);
  if (error) {
    // Let the next attempt (the webhook retries) finish the job.
    await admin.from("payments").update({ status: "created", paid_at: null }).eq("id", order.id);
    return { ok: false, error: error.message };
  }
  return { ok: true, plan: order.plan };
}
