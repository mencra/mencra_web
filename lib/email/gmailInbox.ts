/** Reading replies through the sender's own Gmail. Two calls only: list recent message ids (no
 *  content), then fetch the few that belong to a conversation Mr. Email started. The inbox is never
 *  read beyond that — the caller filters by thread before asking for any message. */

import { explainGmailError } from "./gmail";

const API = "https://gmail.googleapis.com/gmail/v1/users/me";

async function call(token: string, url: string, fetchImpl: typeof fetch): Promise<any> {
  const res = await fetchImpl(url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store", signal: AbortSignal.timeout(20000) });
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(explainGmailError(res.status, String(data?.error?.message ?? "")));
  return data;
}

/** Ids of messages from other people in the last three days: id + thread id only. */
export async function listRecent(token: string, fetchImpl: typeof fetch = fetch): Promise<{ id: string; threadId: string }[]> {
  const out: { id: string; threadId: string }[] = [];
  let page = "";
  for (let i = 0; i < 4; i++) {
    const q = new URLSearchParams({ q: "newer_than:3d -from:me", maxResults: "100", ...(page ? { pageToken: page } : {}) });
    const data = await call(token, `${API}/messages?${q}`, fetchImpl);
    for (const m of data.messages ?? []) if (m?.id && m?.threadId) out.push({ id: m.id, threadId: m.threadId });
    page = data.nextPageToken ?? "";
    if (!page) break;
  }
  return out;
}

export async function getRaw(token: string, id: string, fetchImpl: typeof fetch = fetch): Promise<Uint8Array> {
  const data = await call(token, `${API}/messages/${encodeURIComponent(id)}?format=raw`, fetchImpl);
  return new Uint8Array(Buffer.from(String(data.raw ?? ""), "base64url"));
}
