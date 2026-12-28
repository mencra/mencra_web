/** What the owner typed into the business profile (developer guide P29), laid over what Site Brain read from the site.
 *  Pure. Used only for prompts: the result is never saved back into the site profile. */
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.map((x) => String((x as any)?.name ?? x).trim()).filter(Boolean) : []);
const union = (a: unknown, b: unknown) => Array.from(new Set([...strings(a), ...strings(b)]));

export function overlayOwnerProfile<T extends Record<string, any>>(site: T, stored: any): T {
  if (!stored) return site;
  const brand = stored.brand ?? {};
  const out: any = { ...site };
  out.never_say = union(site.never_say, brand.neverSay);
  out.usp = union(brand.claims, site.usp);
  out.competitors = union(site.competitors, stored.competitors?.names);
  if (brand.tone) out.voice = { do: [], dont: [], samples: [], ...(site.voice ?? {}), tone: String(brand.tone) };
  const p = stored.policies ?? {};
  const policies = [["Pricing", p.pricing], ["Refunds", p.refund], ["Cancelling", p.cancel]].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
  if (policies.length) out.pricing = { model: null, range: null, ...(site.pricing ?? {}), note: [site.pricing?.note, ...policies].filter(Boolean).join(". ") };
  return out as T;
}
