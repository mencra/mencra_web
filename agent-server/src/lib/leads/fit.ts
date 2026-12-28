/** Lead fit model (developer guide 6.1). Pure and generic: every business detail comes from the tenant profile.
 *  The model reads the candidate and reports FACTS; this file turns facts into a label and reasons. */

export type FitLabel = "buyer" | "maybe" | "competitor" | "not_a_fit";

export type FitSettings = {
  weights: { sector: number; size: number; location: number; need: number; alternative: number; readable: number; channel: number; email: number };
  thresholds: { buyer: number; maybe: number };
};

export const FIT_DEFAULTS: FitSettings = {
  weights: { sector: 30, size: 10, location: 15, need: 20, alternative: -20, readable: 10, channel: 5, email: 5 },
  thresholds: { buyer: 60, maybe: 40 },
};

export type FitRules = {
  businessTypes: string[];
  excludedTypes: string[];
  competitorNames: string[];
  excludedDomains: string[];
  sizeRange: [number, number] | null;
  settings?: Partial<FitSettings>;
};

export type FitFacts = {
  name: string;
  domain: string | null;
  sameOffering: boolean;
  businessType: string | null;
  industryMatch: boolean;
  size: number | null;
  inLocation: boolean | null;
  needSignal: boolean;
  hasAlternative: boolean;
  readable: boolean;
  whatsapp: boolean;
  email: boolean;
};

export type FitResult = { label: FitLabel; score: number; reasons: string[] };

const norm = (s: string) => s.trim().toLowerCase();

export function scoreFit(f: FitFacts, r: FitRules): FitResult {
  const w = { ...FIT_DEFAULTS.weights, ...r.settings?.weights };
  const t = { ...FIT_DEFAULTS.thresholds, ...r.settings?.thresholds };
  const out = (label: FitLabel, score: number, ...reasons: string[]): FitResult => ({ label, score, reasons });

  const listed =
    r.competitorNames.map(norm).includes(norm(f.name)) ||
    (!!f.domain && r.excludedDomains.map(norm).includes(norm(f.domain)));
  if (f.sameOffering || listed) return out("competitor", 0, f.sameOffering ? "sells the same service as you" : "on your competitor or excluded list");

  const type = f.businessType ? norm(f.businessType) : null;
  if (type && (r.excludedTypes.map(norm).includes(type) || (r.businessTypes.length && !r.businessTypes.map(norm).includes(type))))
    return out("not_a_fit", 0, `is a ${f.businessType}, not a kind of customer you sell to`);
  if (f.inLocation === false) return out("not_a_fit", 0, "outside your countries or cities");
  if (!f.readable && !f.whatsapp && !f.email) return out("not_a_fit", 0, "no way to contact them");

  let score = 0;
  const reasons: string[] = [];
  const add = (on: boolean, points: number, why: string) => { if (on) { score += points; reasons.push(why); } };
  add(f.industryMatch, w.sector, "in an industry you sell to");
  add(!!r.sizeRange && f.size !== null && f.size >= r.sizeRange[0] && f.size <= r.sizeRange[1], w.size, "right company size");
  add(f.inLocation === true, w.location, "in your area");
  add(f.needSignal, w.need, "their website shows they need it");
  add(f.hasAlternative, w.alternative, "already seems to have a solution");
  add(f.readable, w.readable, "website readable");
  add(f.whatsapp, w.channel, "has WhatsApp");
  add(f.email, w.email, "has email");
  if (!f.readable) reasons.push("website could not be read");

  score = Math.max(0, Math.min(100, score));
  // An unreadable website is never an automatic buyer: the owner approves it (guide P2).
  const label: FitLabel = score >= t.buyer && f.readable ? "buyer" : score >= t.maybe ? "maybe" : "not_a_fit";
  return out(label, score, ...reasons);
}

/** Search queries from the profile, never from a broad buyer type (guide P2, 6.1). */
export function buyerQueries(industries: string[], businessTypes: string[], places: string[], limit = 24): string[] {
  const types = businessTypes.length ? businessTypes : ["company"];
  const where = places.length ? places : [""];
  const out: string[] = [];
  for (const place of where) for (const i of industries) for (const t of types) out.push(`${i} ${t} ${place}`.trim().replace(/\s+/g, " "));
  return [...new Set(out)].slice(0, limit);
}
