/** Plan names, prices and the words that describe them. The numbers live in ./plan-limits.ts, the same file the server
 *  enforces; every page, the FAQ, the structured data and the chat build their sentences from these two. Plain module (not
 *  "use client") so server code can read it. */
import { MONTHLY, PRICE_USD, TRIAL_DAYS, type MonthlyLimits, type PlanId } from "./plan-limits";

/** Email messaging is promised to a new customer only once it works for them (guide P28): set when Google has approved Gmail. */
export const EMAIL_LIVE = process.env.NEXT_PUBLIC_EMAIL_LIVE === "1";
const TRIAL_FIRST = MONTHLY.trial.whatsappNew + (EMAIL_LIVE ? MONTHLY.trial.emailNew : 0);

export const PLANS: Record<PlanId, { name: string; price: number; tagline: string }> = {
  free: { name: "Free trial", price: 0, tagline: `${TRIAL_DAYS} days to try it with Pro features: ${MONTHLY.trial.leads} new leads, ${MONTHLY.trial.articles} articles and ${TRIAL_FIRST} first messages` },
  starter: { name: "Pro", price: PRICE_USD.starter, tagline: "For one business getting started" },
  growth: { name: "Max", price: PRICE_USD.growth, tagline: "For finding and messaging more customers" },
};

const n = (x: number, one: string, many = one + "s") => `${x.toLocaleString("en-US")} ${x === 1 ? one : many}`;

/** What a plan gives, one line each, in the order a customer cares about. A paid plan counts per month; the trial counts in total over its days. */
export function monthlyLines(l: MonthlyLimits, period = "a month"): string[] {
  return [
    `${n(l.leads, "new lead")} found ${period}`,
    `${(l.whatsappNew + l.emailNew).toLocaleString("en-US")} new leads messaged ${period} (${l.whatsappNew.toLocaleString("en-US")} on WhatsApp${l.emailNew ? `, ${l.emailNew.toLocaleString("en-US")} by email` : ""})`,
    `${n(l.articles, "article")} ${period}`,
    `${n(l.audits, "website audit")} ${period}`,
    `${n(l.keywords, "keyword research run")} ${period}`,
    `${n(l.images, "AI image")} ${period}`,
  ];
}

export const planLines = (id: PlanId): string[] => id === "free" ? monthlyLines(EMAIL_LIVE ? MONTHLY.trial : { ...MONTHLY.trial, emailNew: 0 }, `in your ${TRIAL_DAYS} days`) : monthlyLines(id === "starter" ? MONTHLY.starter : MONTHLY.growth);

/** Included in every plan, with no daily number of its own. */
export const INCLUDED_IN_ALL = [
  "Follow-ups and replies to people you already messaged",
  "Meeting booking with Google Calendar",
  "Publishing to WordPress or a webhook",
  "Chat manager in English, Hinglish or Roman Urdu",
  "Daily report of what was done",
];
