/** Plan names, prices and the words that describe them. The numbers live in ./plan-limits.ts, the same file the server
 *  enforces; every page, the FAQ, the structured data and the chat build their sentences from these two. Plain module (not
 *  "use client") so server code can read it. */
import { LIMITS, PRICE_USD, TRIAL_DAYS, type DailyLimits, type PlanId } from "./plan-limits";

export const PLANS: Record<PlanId, { name: string; price: number; tagline: string }> = {
  free: { name: "Free trial", price: 0, tagline: `${TRIAL_DAYS} days with Pro features, ${LIMITS.trial.leads} new leads a day` },
  starter: { name: "Pro", price: PRICE_USD.starter, tagline: "For one business getting started" },
  growth: { name: "Max", price: PRICE_USD.growth, tagline: "For finding and messaging more customers" },
};

const n = (x: number, one: string, many = one + "s") => `${x.toLocaleString("en-US")} ${x === 1 ? one : many}`;

/** What a plan gives per day, one line each, in the order a customer cares about. */
export function dailyLines(l: DailyLimits): string[] {
  return [
    `${n(l.leads, "new lead")} found a day`,
    `${l.whatsappNew + l.emailNew} new leads messaged a day (${l.whatsappNew} on WhatsApp, ${l.emailNew} by email)`,
    `${n(l.articles, "article")} a day`,
    `${n(l.audits, "website audit")} a day`,
    `${n(l.keywords, "keyword research run")} a day`,
  ];
}

export const planLines = (id: PlanId): string[] => dailyLines(id === "starter" ? LIMITS.starter : id === "growth" ? LIMITS.growth : LIMITS.trial);

/** Included in every plan, with no daily number of its own. */
export const INCLUDED_IN_ALL = [
  "Follow-ups and replies to people you already messaged",
  "Meeting booking with Google Calendar",
  "Publishing to WordPress or a webhook",
  "Chat manager in English, Hinglish or Roman Urdu",
  "Daily report of what was done",
];
