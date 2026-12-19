/** How much work a tenant may start in a day, and the guard that stops a bug bankrupting us.
 *
 *  These are two different things and they were previously one number, which is why a paying
 *  customer got rationed like a trial:
 *
 *  1. PLAN CAPS — commercial. What the customer bought. A free trial is deliberately small;
 *     a paid plan is generous; the top plan has NO daily cap at all (null). This is a product
 *     decision, not an engineering one, and it lives here so it can be changed like one.
 *
 *  2. RUNAWAY GUARD — technical, and it applies to everyone including the top plan and
 *     including custom overrides. It exists for one scenario: a loop or a bad retry policy
 *     enqueuing thousands of jobs in an hour. No human hits it. If it ever fires, something
 *     is broken and the bill would otherwise be enormous. Removing it would mean a single
 *     bug could spend real money without limit, so "unlimited" stops here and nowhere else.
 *
 *  Overrides, most specific wins:
 *      tenants.daily_cap_overrides  ->  DAILY_CAP_* env  ->  the tenant's plan
 *  A cap of `null` at any level means no daily cap for that agent.
 */

import { entitlement, LIMITS } from "./planLimits.js";

export type Plan = "free" | "starter" | "growth";
export const PLANS: Plan[] = ["free", "starter", "growth"];

/** null = no daily cap on that agent for that plan. */
type PlanCaps = Record<string, number | null>;

/** `image` is a different KIND of cap from the rest and the number says so: every other entry
 *  counts JOBS this tenant may start, while `image` counts AI IMAGES GENERATED today (counted
 *  from the media table, lib/media/store.ts's generatedToday). It is small on every plan, even
 *  the top one, because the ceiling is not ours: a free Cloudflare account is 10,000 neurons a
 *  day and one FLUX image costs 172.8 of them — about 57 images a day for the WHOLE platform
 *  (measured 2026-09-05, MASTER_PLAN §19.4.1). Running out is not a failure: the slots fall
 *  back to template cards, thumbnail last, and the run says so (§19.4.4). More Cloudflare
 *  accounts in CLOUDFLARE_ACCOUNTS, or a paid one, is what raises the real ceiling — then
 *  these numbers can go up. */
const PLAN_CAPS: Record<Plan, PlanCaps> = {
  // No plan: the trial is over (a running trial is treated as "starter", see planFor). The
  // dashboard and everything already made stay readable; no new work is started.
  free: { boss: 5, keyword: 0, writer: 0, social: 0, seo: 0, leads: 0, audit: 0, crawler: 1, analyst: 1, publish: 3, image: 0 },

  // Pro, and the 7-day trial. writer / keyword / audit are the numbers on the pricing page (planLimits.ts).
  // `leads` here counts RUNS; how many leads land is leadsPerDayCap below.
  starter: { boss: 40, keyword: LIMITS.starter.keywords, writer: LIMITS.starter.articles, social: 30, seo: 30, leads: 20, audit: LIMITS.starter.audits, crawler: 5, analyst: 10, publish: 30, image: 12 },

  // Max.
  growth: { boss: null, keyword: LIMITS.growth.keywords, writer: LIMITS.growth.articles, social: 60, seo: 60, leads: 50, audit: LIMITS.growth.audits, crawler: 10, analyst: 20, publish: null, image: 25 },
};

/** The plan whose caps apply to a tenant today: a running trial works like Pro. */
export function planFor(plan: string | null | undefined, createdAt?: string | null, now: number = Date.now()): Plan {
  const tier = entitlement(plan, createdAt, now).tier;
  return tier === "growth" ? "growth" : tier === "trial" || tier === "starter" ? "starter" : "free";
}

/** Per hour, every plan, no exceptions. Sized so that a human being cannot reach it and a
 *  runaway loop hits it within a minute or two. The writer is the expensive one — roughly 90s
 *  of a 30B model per article — so it is the tightest. */
const RUNAWAY_PER_HOUR: Record<string, number> = {
  boss: 60,
  // Not a money guard like the rest — a loop here would burn every Cloudflare account in the
  // pool for the day, which no customer could then recover from until midnight UTC.
  image: 120,
  keyword: 400,
  writer: 60,
  social: 200,
  seo: 200,
  leads: 200,
  crawler: 12,
  // Six LLM calls plus an embedding per Search Console query, all through the shared 30 rpm
  // limiter — a loop here would eat the whole NVIDIA budget rather than money, but it would
  // eat it just as completely.
  analyst: 12,
  // The tightest of all, and on purpose: every one of these is a page appearing on a real
  // business's live website. A loop here is not an expensive mistake, it is a public one.
  publish: 30,
};

export function runawayLimit(agentType: string): number {
  return RUNAWAY_PER_HOUR[agentType] ?? 200;
}

function envOverride(agentType: string): number | null | undefined {
  const raw = process.env[`DAILY_CAP_${agentType.toUpperCase()}`];
  if (raw === undefined || raw === "") return undefined;
  // DAILY_CAP_WRITER=off / unlimited / 0 -> no daily cap for that agent, everywhere.
  if (/^(off|none|unlimited|0)$/i.test(raw.trim())) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

/** Daily cap on the NUMBER OF LEADS (not runs) a tenant may generate (high-quality-leads plan,
 *  Phase 7). The RUN cap above limits how often Mr. Lead starts; this limits how many leads land,
 *  which is what actually spends the Serper free quota. null = no lead cap. */
export const LEADS_PER_DAY: Record<Plan | "trial", number> = {
  // A running trial has Pro's run caps but its own, smaller number of leads.
  trial: LIMITS.trial.leads,
  free: LIMITS.expired.leads,
  starter: LIMITS.starter.leads,
  growth: LIMITS.growth.leads,
};

/** The lead/day cap in force for one tenant. A `leads_per_day` key in daily_cap_overrides (set by
 *  us, for a custom contract) replaces the plan's number; the tenant's own setting can only lower
 *  it. `null` means no cap. */
export function leadsPerDayCap(plan?: string | null, overrides?: Record<string, unknown> | null, explicit?: number | null): number | null {
  let cap: number | null = Object.prototype.hasOwnProperty.call(LEADS_PER_DAY, plan as Plan) ? LEADS_PER_DAY[plan as Plan] : LEADS_PER_DAY.free;
  if (overrides && Object.prototype.hasOwnProperty.call(overrides, "leads_per_day")) {
    const v = overrides["leads_per_day"];
    const n = Number(v);
    if (v === null) cap = null;
    else if (Number.isFinite(n) && n > 0) cap = n;
  }
  if (typeof explicit === "number" && explicit > 0) return cap === null ? explicit : Math.min(cap, explicit);
  return cap;
}

/** The daily cap in force for one tenant + agent. `null` means no daily cap. */
export function capFor(agentType: string, plan?: string | null, overrides?: Record<string, unknown> | null): number | null {
  // 1. Per-tenant override — the custom-contract escape hatch. `null` here is meaningful
  //    ("this client is never capped"), so check for the KEY, not for a truthy value.
  if (overrides && Object.prototype.hasOwnProperty.call(overrides, agentType)) {
    const v = overrides[agentType];
    if (v === null) return null;
    const n = Number(v);
    if (Number.isFinite(n) && n > 0) return n;
  }

  // 2. Deployment-wide env override.
  const env = envOverride(agentType);
  if (env !== undefined) return env;

  // 3. The plan. An unknown plan value is treated as free rather than as unlimited — the
  //    safe direction when the data is wrong.
  //
  //    `??` must not be used to walk this chain. null is a MEANINGFUL value here ("no daily
  //    cap"), and `??` treats it as absent — so growth's `boss: null` fell straight through
  //    to the free plan's 5, and a growth tenant was told "daily limit reached on the growth
  //    plan (limit 5)". Presence of the key is the question, not truthiness of the value.
  const caps = PLAN_CAPS[plan as Plan] ?? PLAN_CAPS.free;
  if (Object.prototype.hasOwnProperty.call(caps, agentType)) return caps[agentType];
  if (Object.prototype.hasOwnProperty.call(PLAN_CAPS.free, agentType)) return PLAN_CAPS.free[agentType];
  return 10;
}

/** What /version reports, so the dashboard can show a tenant their real allowance.
 *  EFFECTIVE, not declared: any DAILY_CAP_* env override is folded in here too, otherwise the
 *  panel would happily show 30 while the server enforced 5. Per-tenant overrides can't be
 *  folded in (they're per row) — the dashboard applies those itself, from the same tenant row.
 */
export const CAP_TABLE = {
  plans: Object.fromEntries(
    Object.entries(PLAN_CAPS).map(([plan, caps]) => [
      plan,
      Object.fromEntries(
        Object.entries(caps).map(([agent, declared]) => {
          const env = envOverride(agent);
          return [agent, env === undefined ? declared : env];
        })
      ),
    ])
  ) as Record<Plan, PlanCaps>,
  runawayPerHour: RUNAWAY_PER_HOUR,
};
