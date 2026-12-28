/** Developer guide P17: several panels ask for the same thing at once. One request is made and shared for a few seconds. */
const cache = new Map<string, { at: number; data: Promise<any> }>();

export function sharedGet(url: string, maxAgeMs = 4000): Promise<any> {
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < maxAgeMs) return hit.data;
  const data = fetch(url, { cache: "no-store" }).then((r) => r.json());
  cache.set(url, { at: Date.now(), data });
  data.catch(() => cache.delete(url)); // a failed request is never remembered
  return data;
}
