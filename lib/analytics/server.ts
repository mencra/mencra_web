import { PostHog } from "posthog-node";

/**
 * Server-side events (payments and other facts the browser cannot be trusted to report). Same rules as lib/analytics/track.ts:
 * ids, counts and plan names only. Never throws and never waits more than 1.5 s, so tracking cannot slow or break a request.
 */
let ph: PostHog | null = null;

export async function captureServer(distinctId: string | null | undefined, event: string, properties: Record<string, unknown> = {}): Promise<void> {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key || !distinctId) return;
  try {
    ph ??= new PostHog(key, { host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com", flushAt: 1, flushInterval: 0 });
    await Promise.race([ph.captureImmediate({ distinctId, event, properties: { ...properties, source: "server" } }), new Promise((r) => setTimeout(r, 1500))]);
  } catch { /* never break the request */ }
}

/** A confirmed payment (called after the plan was switched on). The person is the workspace owner's user id. Amount is in major units. */
export async function trackPayment(admin: any, tenantId: string, plan: string, amountMinor: number, currency: string, mode: "subscription" | "one_month"): Promise<void> {
  try {
    const { data } = await admin.from("memberships").select("user_id").eq("tenant_id", tenantId).order("created_at", { ascending: true }).limit(1).maybeSingle();
    await captureServer(data?.user_id, "payment_success", {
      plan: plan === "growth" ? "max" : "pro", amount: Math.round(amountMinor) / 100, currency: String(currency).toUpperCase(), mode,
    });
  } catch { /* never break billing */ }
}
