/** Labels the leads that were saved before the fit model was on (re-test 30 Dec, R1). Runs a few at a time from the
 *  scheduler until none is left. It only fills the fit columns: nothing is deleted and no stage changes. */
import { supabase } from "../../supabase.js";
import { completeJson } from "../llm.js";
import { loadActiveProfile, buyerProfileUsable } from "../siteProfile.js";
import { ensureIdealCustomer } from "../tenantProfile.js";
import { fitGateExtras } from "../../agents/leads.js";
import { fetchPageForResearch } from "./sources.js";
import { classifyFit, research, sellsSameFromListing, type FitGate, type PipelineDeps } from "./pipeline.js";
import { fitModelOn, scoreFit, type FitResult } from "./fit.js";
import { domainOf } from "./compliance.js";

export type LeadRow = { id: string; tenant_id: string; name?: string | null; company?: string | null; website?: string | null; domain?: string | null; phone?: string | null; email?: string | null };

/** The label for one saved lead, or null when nothing could be asked (tried again later). */
export async function labelLead(row: LeadRow, gate: FitGate, deps: PipelineDeps): Promise<(FitResult & { competitor: boolean }) | null> {
  const name = String(row.company || row.name || "").trim();
  if (!name || !gate.rules) return null;
  const domain = row.domain || domainOf(row.website);
  const candidate = { name, website: row.website ?? null, domain, phone: row.phone ?? null, address: null, categories: [], source: "maps", sourceRef: null, attribution: null } as any;
  const base = { name, domain: domain ?? null, sameOffering: false, businessType: null as string | null, industryMatch: false, size: null as number | null,
    inLocation: null as boolean | null, needSignal: false, hasAlternative: false, readable: false, whatsapp: !!row.phone, email: !!row.email };
  const read = await research(candidate, deps);
  if (!read.ok) {
    const seller = await sellsSameFromListing(candidate, gate, deps);
    const f = scoreFit({ ...base, sameOffering: !!seller }, gate.rules);
    // Nothing is known about an unread business except that it is not a seller: the owner decides.
    return f.label === "competitor" ? { ...f, competitor: true } : { label: "maybe", score: f.score, reasons: ["website could not be read"], competitor: false };
  }
  const v = await classifyFit(read.researched, gate, deps);
  if (v.reason.startsWith("could not classify")) return null;
  const x = v.facts ?? {};
  const f = scoreFit({ ...base, readable: true, email: !!(row.email || read.researched.email), sameOffering: v.verdict === "competitor",
    businessType: typeof x.businessType === "string" ? x.businessType : null, industryMatch: x.industryMatch === true,
    size: typeof x.size === "number" ? x.size : null, inLocation: typeof x.inLocation === "boolean" ? x.inLocation : null,
    needSignal: x.needSignal === true, hasAlternative: x.hasAlternative === true }, gate.rules);
  return { ...f, competitor: f.label === "competitor" };
}

const failed = new Set<string>();
let running = false;

export async function backfillFit(limit = 5): Promise<number> {
  if (running || !fitModelOn()) return 0;
  running = true;
  try {
    // A column that is missing (migration 054 not applied) reads as nothing to do.
    const { data, error } = await supabase.from("leads").select("*").is("fit_label", null).order("created_at", { ascending: false }).limit(limit + failed.size);
    if (error) return 0;
    const rows = ((data ?? []) as LeadRow[]).filter((r) => !failed.has(r.id)).slice(0, limit);
    const gates = new Map<string, FitGate | null>();
    const deps: PipelineDeps = { fetchPage: (u) => fetchPageForResearch(u), llmJson: (p) => completeJson(p), now: () => new Date() };
    let done = 0;
    for (const row of rows) {
      try {
        if (!gates.has(row.tenant_id)) gates.set(row.tenant_id, await gateFor(row.tenant_id));
        const gate = gates.get(row.tenant_id);
        const fit = gate ? await labelLead(row, gate, deps) : null;
        if (!fit) { failed.add(row.id); continue; }
        const { error: saveError } = await supabase.from("leads").update({ fit_label: fit.label, fit_score: fit.score, fit_reasons: fit.reasons, is_competitor: fit.competitor }).eq("id", row.id).eq("tenant_id", row.tenant_id);
        if (saveError) throw new Error(saveError.message);
        done += 1;
      } catch (e) {
        failed.add(row.id);
        console.error(`[backfill] lead ${row.id}: ${(e as Error).message}`);
      }
    }
    return done;
  } finally {
    running = false;
  }
}

async function gateFor(tenantId: string): Promise<FitGate | null> {
  const bp = (await loadActiveProfile(tenantId))?.profile;
  if (!buyerProfileUsable(bp)) return null;
  await ensureIdealCustomer(tenantId, (p) => completeJson(p));
  const p = bp!.buyer_profile!;
  const segments = p.buyer_segments.map((s) => s.name);
  return {
    offer: p.offer,
    buyerSegments: segments,
    competitorSegments: p.competitor_segments.map((s) => ({ name: s.name, cues: s.cues })),
    negativeDomains: [],
    buyingSignals: [],
    ...(await fitGateExtras(tenantId, segments)),
  };
}
