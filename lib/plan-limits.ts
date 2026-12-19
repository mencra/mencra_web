/** WHAT EACH PLAN ALLOWS — the one place these numbers are written.
 *
 *  The website, the dashboard, the chat and the server that enforces the limits all read this
 *  file, so a page can never promise something the server refuses. agent-server is deployed on
 *  its own and cannot import from here, so it holds an identical copy at
 *  agent-server/src/config/planLimits.ts; a test fails when the two differ.
 *
 *  Plain module with no imports, on purpose. */

export type DailyLimits = {
  /** New leads found per day. */
  leads: number;
  /** People messaged for the FIRST time per day, per channel. Replies and follow-ups are not counted. */
  whatsappNew: number;
  emailNew: number;
  articles: number;
  audits: number;
  keywords: number;
};

/** The ids stored in tenants.plan. "free" is the trial (and, after it ends, no plan). */
export type PlanId = "free" | "starter" | "growth";
export type Tier = "trial" | "starter" | "growth" | "expired";

export const TRIAL_DAYS = 7;
/** Accounts older than this rule get their 7 days counted from the day it started, so nobody
 *  who signed up before it is locked out the moment it ships. */
export const TRIAL_FROM = "2026-12-16T00:00:00Z";

const PRO: DailyLimits = { leads: 100, whatsappNew: 5, emailNew: 5, articles: 5, audits: 1, keywords: 5 };
const MAX: DailyLimits = { leads: 500, whatsappNew: 20, emailNew: 30, articles: 15, audits: 3, keywords: 20 };
const NONE: DailyLimits = { leads: 0, whatsappNew: 0, emailNew: 0, articles: 0, audits: 0, keywords: 0 };

/** The trial is the Pro plan, except that it finds 10 new leads a day instead of 100. */
export const LIMITS: Record<Tier, DailyLimits> = { trial: { ...PRO, leads: 10 }, starter: PRO, growth: MAX, expired: NONE };

export const PRICE_USD = { starter: 5, growth: 15 } as const;

export type Entitlement = { tier: Tier; limits: DailyLimits; trialDaysLeft: number };

/** What an account may do right now. An unknown sign-up date counts as a running trial: a
 *  missing column must never lock a paying or new customer out. */
export function entitlement(plan: string | null | undefined, createdAt: string | null | undefined, now: number = Date.now()): Entitlement {
  if (plan === "starter" || plan === "growth") return { tier: plan, limits: LIMITS[plan], trialDaysLeft: 0 };
  const signedUp = createdAt ? Date.parse(createdAt) : NaN;
  if (!Number.isFinite(signedUp)) return { tier: "trial", limits: LIMITS.trial, trialDaysLeft: TRIAL_DAYS };
  const start = Math.max(signedUp, Date.parse(TRIAL_FROM));
  const left = Math.ceil((start + TRIAL_DAYS * 86_400_000 - now) / 86_400_000);
  return left > 0
    ? { tier: "trial", limits: LIMITS.trial, trialDaysLeft: Math.min(TRIAL_DAYS, left) }
    : { tier: "expired", limits: LIMITS.expired, trialDaysLeft: 0 };
}
