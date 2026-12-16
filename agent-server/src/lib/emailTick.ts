import { env } from "../env.js";

/** Tells the web app it is time to send any due Mr. Email message. Sending happens there because only
 *  the web side holds the Google credentials (same arrangement as lib/googleSync.ts). Not configured
 *  or unreachable is a quiet no-op: the next tick tries again. */
export async function tickEmail(fetchImpl: typeof fetch = fetch): Promise<number> {
  if (!env.WEB_APP_URL || !env.AGENT_SERVER_TOKEN) return 0;
  const res = await fetchImpl(`${env.WEB_APP_URL.replace(/\/+$/, "")}/api/email/run`, {
    method: "POST",
    headers: { "x-agent-token": env.AGENT_SERVER_TOKEN },
    signal: AbortSignal.timeout(65_000),
  });
  // 404: the web app is older than this server and has no Mr. Email yet.
  if (res.status === 404) return 0;
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error ?? `HTTP ${res.status}`);
  return Number(data?.sent) || 0;
}
