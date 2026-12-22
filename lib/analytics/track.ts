/**
 * Browser-side event helper. One door for every event the site sends to PostHog, so the names stay the same everywhere
 * (see docs/analytics-tracking-plan.html and the owner dashboard's lib/words.ts).
 *
 * Safe to call from anywhere in a client component, at any time:
 *  - no PostHog key (local, preview, tracking off)      -> does nothing
 *  - PostHog is still loading (it starts late on purpose) -> the event waits in a small queue and is sent once it is ready
 *
 * RULE: never put an email, phone number, name, lead detail or any message text in `props`. Ids, counts, plan names,
 * page names and short reason codes only. The customers' leads and chats live in our database, not in PostHog.
 */
type Props = Record<string, unknown>;
type Client = { capture: (event: string, props?: Props) => void };

let client: Client | null = null;
const queue: Array<[string, Props | undefined]> = [];

export const trackingOn = () => Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY) && typeof window !== "undefined";

export function track(event: string, props?: Props): void {
  if (!trackingOn()) return;
  if (client) { try { client.capture(event, props); } catch { /* tracking must never break the page */ } return; }
  if (queue.length < 60) queue.push([event, props]);
}

/** Called once by components/PostHogProvider.tsx when PostHog has loaded. */
export function attachClient(c: Client): void {
  client = c;
  for (const [e, p] of queue.splice(0)) { try { c.capture(e, p); } catch { /* ignore */ } }
}

/** A short, safe reason code from an error message (no emails or long text). */
export const reasonOf = (m: unknown): string => String(m ?? "unknown").replace(/\S+@\S+/g, "[email]").slice(0, 80);
