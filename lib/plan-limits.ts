/** WHAT EACH PLAN ALLOWS — the one place these numbers are written.
 *
 *  The website, the dashboard, the chat and the server that enforces the limits all read this
 *  file, so a page can never promise something the server refuses. agent-server is deployed on
 *  its own and cannot import from here, so it holds an identical copy at
 *  agent-server/src/config/planLimits.ts; a test fails when the two differ.
 *
 *  Plain module with no imports, on purpose. */

/** WHAT A PLAN GIVES EACH MONTH — the numbers on the pricing page and the account page. A "month" is the last 30 days, counted back from
 *  now. The trial has no month of its own: its numbers are its whole 7 days. Replies and follow-ups are never counted. */
export type MonthlyLimits = {
  leads: number;
  whatsappNew: number;
  emailNew: number;
  articles: number;
  audits: number;
  keywords: number;
  images: number;
};
export const MONTH_DAYS = 30;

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

// The DAILY numbers below are a safety ceiling (a burst cannot spend a month in a day, and WhatsApp must not be flooded); the numbers a
// customer buys and sees are the MONTHLY ones further down.
const PRO: DailyLimits = { leads: 100, whatsappNew: 10, emailNew: 15, articles: 5, audits: 2, keywords: 10 };
const MAX: DailyLimits = { leads: 500, whatsappNew: 25, emailNew: 60, articles: 15, audits: 5, keywords: 40 };
const NONE: DailyLimits = { leads: 0, whatsappNew: 0, emailNew: 0, articles: 0, audits: 0, keywords: 0 };

/** The trial can look at Pro's features, but finds only 10 new leads a day and sends fewer first messages. */
export const LIMITS: Record<Tier, DailyLimits> = { trial: { ...PRO, leads: 10, whatsappNew: 5, emailNew: 5, articles: 3, audits: 1, keywords: 5 }, starter: PRO, growth: MAX, expired: NONE };

/** What each plan gives per month (the trial: in total, over its 7 days). */
export const MONTHLY: Record<Tier, MonthlyLimits> = {
  trial: { leads: 70, whatsappNew: 15, emailNew: 20, articles: 5, audits: 2, keywords: 20, images: 5 },
  starter: { leads: 1000, whatsappNew: 150, emailNew: 300, articles: 30, audits: 8, keywords: 100, images: 60 },
  growth: { leads: 5000, whatsappNew: 600, emailNew: 1200, articles: 120, audits: 30, keywords: 500, images: 300 },
  expired: { leads: 0, whatsappNew: 0, emailNew: 0, articles: 0, audits: 0, keywords: 0, images: 0 },
};

export const PRICE_USD = { starter: 5, growth: 15 } as const;

export type Entitlement = { tier: Tier; limits: DailyLimits; monthly: MonthlyLimits; trialDaysLeft: number };

/** What an account may do right now. An unknown sign-up date counts as a running trial: a
 *  missing column must never lock a paying or new customer out. */
export function entitlement(plan: string | null | undefined, createdAt: string | null | undefined, now: number = Date.now()): Entitlement {
  if (plan === "starter" || plan === "growth") return { tier: plan, limits: LIMITS[plan], monthly: MONTHLY[plan], trialDaysLeft: 0 };
  const signedUp = createdAt ? Date.parse(createdAt) : NaN;
  if (!Number.isFinite(signedUp)) return { tier: "trial", limits: LIMITS.trial, monthly: MONTHLY.trial, trialDaysLeft: TRIAL_DAYS };
  const start = Math.max(signedUp, Date.parse(TRIAL_FROM));
  const left = Math.ceil((start + TRIAL_DAYS * 86_400_000 - now) / 86_400_000);
  return left > 0
    ? { tier: "trial", limits: LIMITS.trial, monthly: MONTHLY.trial, trialDaysLeft: Math.min(TRIAL_DAYS, left) }
    : { tier: "expired", limits: LIMITS.expired, monthly: MONTHLY.expired, trialDaysLeft: 0 };
}

/** Where counting starts for the monthly numbers. The trial counts from its first day (its numbers are for all 7 days). A paid plan counts the
 *  last 30 days, but never earlier than the start of the month that was paid for (plan_until is the end of it, plus a day for slow banks), so
 *  work done during the trial does not use up what somebody just paid for. */
export function periodStartMs(plan: string | null | undefined, createdAt: string | null | undefined, planUntil: string | null | undefined, now: number = Date.now()): number {
  const thirty = now - MONTH_DAYS * 86_400_000;
  if (plan === "starter" || plan === "growth") {
    const until = planUntil ? Date.parse(planUntil) : NaN;
    return Number.isFinite(until) ? Math.max(thirty, until - (MONTH_DAYS + 1) * 86_400_000) : thirty;
  }
  const signedUp = createdAt ? Date.parse(createdAt) : NaN;
  return Number.isFinite(signedUp) ? Math.max(signedUp, Date.parse(TRIAL_FROM)) : thirty;
}
