/** The one profile every business rule reads (developer guide P29, 6.0). Stored values win over what Site Brain found;
 *  where neither says anything the default applies. */
import { overlayOwnerProfile } from "./ownerOverlay.js";
import { supabase } from "../supabase.js";
import { loadActiveProfile } from "./siteProfile.js";
import { FIT_DEFAULTS, type FitRules, type FitSettings } from "./leads/fit.js";

export type TenantProfile = {
  identity: { businessName: string | null; ownerName: string | null; ownerRole: string | null; website: string | null; languages: string[] };
  offering: { items: { name: string; price?: string; bestFor?: string }[] };
  ideal_customer: { industries: string[]; businessTypes: string[]; sizeRange: [number, number] | null; places: string[]; buyerIntent: string[]; objections: string[] };
  competitors: { names: string[]; excludedDomains: string[]; excludedTypes: string[]; partnerTypes: string[] };
  brand: { logoUrl: string | null; colors: string[]; tone: string | null; byline: string | null; neverSay: string[]; claims: string[] };
  channels: { timezone: string; sendingHours: [number, number]; dailyLimit: number | null; optOutText: string | null };
  content_rules: { languages: string[]; wordRange: [number, number]; publishMode: "manual" | "auto" };
  policies: { refund: string | null; cancel: string | null; pricing: string | null };
  fit: FitSettings;
};

const list = (v: unknown): string[] => (Array.isArray(v) ? v.map((x) => String((x as any)?.name ?? (x as any)?.question ?? x).trim()).filter(Boolean) : []);

export async function loadTenantProfile(tenantId: string): Promise<TenantProfile> {
  const [{ data: tenant }, site, stored] = await Promise.all([
    supabase.from("tenants").select("name, website_url").eq("id", tenantId).maybeSingle(),
    loadActiveProfile(tenantId).catch(() => null),
    // Missing table (migration 054 not applied yet) reads as "nothing stored".
    supabase.from("tenant_profile").select("*").eq("tenant_id", tenantId).maybeSingle().then((r) => r.data as any, () => null),
  ]);
  const s = (site?.profile ?? {}) as any;
  const p = (stored ?? {}) as any;
  const base: TenantProfile = {
    identity: { businessName: tenant?.name ?? null, ownerName: s.owner_name ?? null, ownerRole: null, website: tenant?.website_url ?? null, languages: s.language ? [String(s.language)] : [] },
    offering: { items: (s.offerings ?? []).map((o: any) => ({ name: String(o?.name ?? o) })) },
    ideal_customer: { industries: [], businessTypes: [], sizeRange: null, places: s.geo ? [String(s.geo)] : [], buyerIntent: list(s.buyer_intent), objections: list(s.objections) },
    competitors: { names: list(s.competitors), excludedDomains: [], excludedTypes: [], partnerTypes: [] },
    brand: { logoUrl: null, colors: [], tone: s.voice?.tone ?? null, byline: null, neverSay: list(s.never_say), claims: list(s.usp) },
    channels: { timezone: "UTC", sendingHours: [9, 21], dailyLimit: null, optOutText: null },
    content_rules: { languages: s.language ? [String(s.language)] : ["English"], wordRange: [600, 2500], publishMode: "manual" },
    policies: { refund: null, cancel: null, pricing: null },
    fit: FIT_DEFAULTS,
  };
  const out: any = { ...base };
  for (const k of Object.keys(base)) if (p[k] && typeof p[k] === "object") out[k] = { ...(base as any)[k], ...p[k] };
  return out as TenantProfile;
}

export const fitRules = (p: TenantProfile): FitRules => ({
  businessTypes: p.ideal_customer.businessTypes,
  excludedTypes: p.competitors.excludedTypes,
  competitorNames: p.competitors.names,
  excludedDomains: p.competitors.excludedDomains,
  sizeRange: p.ideal_customer.sizeRange,
  settings: p.fit,
});

/** The site profile as prompts should see it: the owner's own entries laid over it. */
export async function loadPromptProfile(tenantId: string) {
  const [row, stored] = await Promise.all([
    loadActiveProfile(tenantId),
    supabase.from("tenant_profile").select("brand, competitors, policies").eq("tenant_id", tenantId).maybeSingle().then((r) => r.data as any, () => null),
  ]);
  return row ? { ...row, profile: overlayOwnerProfile(row.profile, stored) } : row;
}
