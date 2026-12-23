/** Every question and answer on the site, written once. The home page, the public pages, each dashboard page and the search
 *  engines' FAQ data all read from here, so two pages cannot give two different answers. Numbers come from plans.ts. */
import { BRAND } from "./brand";
import { MONTHLY, TRIAL_DAYS } from "./plan-limits";
import { PLANS } from "./plans";
import { REFUND_DAYS } from "./legal";

export type Faq = { q: string; a: string };

const pro = MONTHLY.starter, max = MONTHLY.growth;
const fmt = (x: number) => x.toLocaleString("en-US");
const price = (id: "starter" | "growth") => `$${PLANS[id].price} a month`;
const support = BRAND.supportEmail;

const Q = {
  what: { q: `What is ${BRAND.name}?`, a: `${BRAND.name} is an AI marketing team for a small business. It finds potential customers, messages them on WhatsApp and email, writes articles for your website and checks your website's health.` },
  start: { q: "How do I start?", a: "Enter your website address on the home page. The team reads your site, asks you a few questions and then shows you what it can do first." },
  technical: { q: "Do I need technical skills?", a: "No. You can use the buttons on each page or simply type what you want in the chat." },
  dayNight: { q: "Does it really work day and night?", a: "Yes, once you switch it on. It replies to customers at any hour. New messages and follow-ups go only in your sending hours. Your WhatsApp number must stay linked." },
  askEach: { q: "Are messages sent without asking me each time?", a: "Yes, once automatic messaging is on. New leads are approved by default, so remove any you do not want contacted. It stays off until you switch it on." },
  scheduleIt: { q: "Can I schedule work?", a: "Yes. Lead finding, articles and audits can repeat daily, on weekdays or weekly, and you can order one-time work in the chat." },
  summary: { q: "How will I know what it did?", a: "You get a daily summary, and every day has a report in your dashboard." },
  takeover: { q: "Can I take over a conversation?", a: "Yes. When you handle a chat, the assistant steps back." },
  social: { q: "Do you post on my social media?", a: `No. ${BRAND.name} writes the drafts and you publish them.` },
  guarantee: { q: "Do you guarantee rankings or sales?", a: `No. ${BRAND.name} provides marketing automation, content workflows and website checks; it cannot guarantee sales or search rankings.` },
  language: { q: "Which languages does the chat understand?", a: "English, Hinglish and Roman Urdu." },
  price: { q: "How much does it cost?", a: `${PLANS.starter.name} is ${price("starter")} and ${PLANS.growth.name} is ${price("growth")}. You first get a free ${TRIAL_DAYS}-day trial with up to ${MONTHLY.trial.leads} new leads in those days.` },
  trial: { q: "What is in the free trial?", a: `The features of ${PLANS.starter.name} for ${TRIAL_DAYS} days with no card, finding up to ${MONTHLY.trial.leads} new leads in those days. When the trial ends your work stays readable, and new work starts again once you choose a plan.` },
  pro: { q: `What does ${PLANS.starter.name} include each month?`, a: `${fmt(pro.leads)} new leads, first messages to ${fmt(pro.whatsappNew + pro.emailNew)} of them (${fmt(pro.whatsappNew)} on WhatsApp and ${fmt(pro.emailNew)} by email), ${pro.articles} articles, ${pro.audits} website audits, ${pro.keywords} keyword research runs and ${pro.images} AI images.` },
  max: { q: `What does ${PLANS.growth.name} include each month?`, a: `${fmt(max.leads)} new leads, first messages to ${fmt(max.whatsappNew + max.emailNew)} of them (${fmt(max.whatsappNew)} on WhatsApp and ${fmt(max.emailNew)} by email), ${max.articles} articles, ${max.audits} website audits, ${max.keywords} keyword research runs and ${max.images} AI images.` },
  upgrade: { q: "How do I pay or upgrade?", a: `Open the Account page in your dashboard and choose Pro or Max. You pay online through Razorpay (card, UPI or net banking) and the plan switches on at once. The plan renews every month until you stop it. Billing questions: ${support}.` },
  cancel: { q: "Can I cancel?", a: "Yes, at any time, on the Account page (Stop renewing). Your plan stays on until the end of the month you paid for, then new work pauses. Everything the team already made for you stays yours." },
  replies: { q: "Do replies and follow-ups count in the daily number?", a: "No. The daily number is how many new people are contacted for the first time." },
  research: { q: "Does writing an article use a keyword research run?", a: "When the team picks or researches the topic for an article, that research counts as one keyword research run." },

  leads: { q: "Where do leads come from?", a: "From public business information that matches the ideal customer you describe. You can read each lead and why it was chosen before anything is sent." },
  leadsFewer: { q: "Why did I get fewer leads than I asked for?", a: "The number you ask for in a search is a maximum, and so is your plan's monthly number. Some searches find fewer businesses with a way to contact them, and duplicates are removed." },
  waHow: { q: "How does WhatsApp work?", a: "You link your own WhatsApp number by scanning a QR code. Messages go from that number, inside the sending hours you set." },
  waSafe: { q: "Can WhatsApp restrict my number?", a: "It is possible. WhatsApp does not like unwanted messages, and this connection is not an official WhatsApp Business API. A new number therefore starts with fewer messages, and anyone who asks to stop is never messaged again. Only contact people you have a lawful reason to contact." },
  waAllowed: { q: "Is automated WhatsApp messaging allowed?", a: `WhatsApp limits unwanted and automated messages, and its business rules ask for a person's consent before a business writes to them. ${BRAND.name} links your own number with a QR code, which is not the official WhatsApp Business API, so read WhatsApp's current terms and the law where you work before you start.` },
  waConsent: { q: "Who should I message on WhatsApp?", a: "Only people you have a lawful reason to contact and who would expect to hear from you. Messaging strangers in bulk is what gets numbers restricted." },
  waStop: { q: "What happens when someone asks me to stop?", a: "They are never messaged again. The assistant also steps back when you take over a chat." },
  waLimits: { q: "How many WhatsApp messages are sent each day?", a: `New people are contacted one at a time, with a pause, inside your sending hours. Each month ${PLANS.starter.name} allows ${pro.whatsappNew} first messages and ${PLANS.growth.name} ${max.whatsappNew}, spread over the days, and a new number starts lower. Replies and follow-ups do not count.` },
  afterTrial: { q: "What happens after the 7-day trial?", a: `Your work stays readable. New work (finding leads, sending messages, writing articles) starts again once you choose ${PLANS.starter.name} or ${PLANS.growth.name}. You pay online from the Account page.` },
  noCard: { q: "Do I need a credit card for the trial?", a: `No. The ${TRIAL_DAYS}-day trial needs no card.` },
  countLead: { q: 'What counts as a "new lead" and a "first message"?', a: "A new lead is a business added to your list for the first time. A first message is the first WhatsApp message or email to a new person. Replies and follow-ups to people you already messaged do not count in the daily number." },
  refund: { q: "How do refunds work?", a: `You can ask for a full refund within ${REFUND_DAYS} days of a payment. Write to ${support} with the date and amount of the payment.` },
  waWait: { q: "Why is a WhatsApp message not going out yet?", a: "Messages wait for your sending hours, a pause between messages, the warm-up of a new number and the daily limit of your plan. The WhatsApp page says which one is holding it." },
  emailHow: { q: "How does email work?", a: "You connect your Gmail account. Emails go from your address with your business name and address and an unsubscribe link." },
  emailSlow: { q: "Why are only a few emails sent at first?", a: "A new sending address starts slowly and increases over days, so your emails are less likely to land in spam." },
  emailStop: { q: "What happens when somebody unsubscribes?", a: "Their address goes on your do-not-email list and no further email is sent to it." },

  topics: { q: "Where do article topics come from?", a: "From real search data where it is available. Anything only suggested by AI is labelled and never shown with an invented number." },
  approve: { q: "Will an article go live without me?", a: "Only if you turn on auto-publish. Otherwise every article waits on the Approvals page for you to read, edit, approve or reject." },
  publish: { q: "Where can it publish?", a: "To WordPress, or to any website that can receive a signed webhook." },
  rank: { q: "Will my articles rank on Google?", a: "Nobody can promise that. The team writes from real search topics and checks each draft, and Search Console shows you what actually happens." },
  brain: { q: "What is Site Brain?", a: "What the team has learned from your website: your services, customers and tone. Correct anything wrong there, and later work uses your correction." },

  audit: { q: "What does the website audit check?", a: "Up to 200 pages for broken links, titles, descriptions, security and other search problems, and up to 10 pages in a real browser for speed and errors." },
  auditTime: { q: "How long does an audit take?", a: "Usually 5 to 15 minutes. You can leave the page; the report will be there when it finishes." },
  auditScore: { q: "Why is a speed or visitor number missing?", a: "A number is shown only when it was measured. Some data needs a Google connection or enough visitors." },

  schedule: { q: "What can run by itself?", a: "Finding leads, writing articles, audits, meeting reminders and the daily summary can run on the days and times you set." },
  reports: { q: "What is in a daily report?", a: "What the team did that day: leads found, messages sent, articles prepared and anything waiting for you." },
  connect: { q: "What can I connect?", a: "Your website (WordPress or webhook), WhatsApp, Gmail, Google Calendar, Search Console and Analytics. Each one is optional." },
  disconnect: { q: "Can I disconnect later?", a: "Yes. Disconnect any account on the Connect page and the team stops using it." },
  data: { q: "Who sees my data?", a: "Your data is kept per account and used to run your team. The Privacy Policy lists the services involved." },
  help: { q: "I am stuck. Where do I get help?", a: `Ask in the chat on your dashboard, or write to ${support}.` },
} satisfies Record<string, Faq>;

const pick = (...keys: (keyof typeof Q)[]) => keys.map((k) => Q[k]);

/** Home page, in tabs. */
export const HOME_FAQ: Record<string, Faq[]> = {
  "Getting started": pick("what", "start", "technical", "language"),
  "Working by itself": pick("dayNight", "askEach", "scheduleIt", "summary", "takeover"),
  "Plans & price": pick("price", "trial", "pro", "max", "replies", "upgrade", "cancel"),
  "Leads & messages": pick("leads", "waHow", "waWait", "emailHow", "emailStop"),
  "Using WhatsApp safely": pick("waAllowed", "waSafe", "waConsent", "waStop", "waLimits"),
  "Website & articles": pick("topics", "approve", "publish", "rank", "guarantee", "audit", "social", "connect"),
};

/** The few questions on the home page; every question is on /faq. */
export const HOME_TOP: Faq[] = pick("what", "start", "price", "trial", "askEach", "waSafe", "rank");

/** The questions on /pricing, each one a heading on the page and in its FAQPage data. */
export const PRICING_FAQ: Faq[] = pick("afterTrial", "noCard", "countLead", "cancel", "refund", "upgrade");

/** The other public pages. */
export const PUBLIC_FAQ: Record<string, Faq[]> = {
  signup: pick("trial", "price", "start", "data"),
  login: pick("trial", "upgrade", "help"),
  terms: pick("price", "trial", "cancel", "waSafe", "approve"),
  privacy: pick("data", "disconnect", "connect", "emailStop"),
  refund: pick("trial", "upgrade", "cancel", "help"),
  help: Object.values(HOME_FAQ).flat(),
};

/** One short list per dashboard page, by the part of the address after /dashboard. */
export const APP_FAQ: Record<string, Faq[]> = {
  "": pick("start", "replies", "schedule", "help"),
  leads: pick("leads", "leadsFewer", "pro", "max"),
  whatsapp: pick("waHow", "waWait", "waSafe", "replies"),
  email: pick("emailHow", "emailSlow", "emailStop", "replies"),
  approvals: pick("approve", "publish", "topics", "research"),
  content: pick("approve", "publish", "rank"),
  "site-brain": pick("brain", "data", "help"),
  audit: pick("audit", "auditTime", "auditScore", "help"),
  schedule: pick("schedule", "approve", "help"),
  reports: pick("reports", "schedule", "help"),
  connect: pick("connect", "disconnect", "publish", "data"),
  account: pick("trial", "pro", "max", "upgrade", "cancel", "research"),
};

export const faqFor = (pathname: string): Faq[] => APP_FAQ[pathname.replace(/^\/dashboard\/?/, "").split("/")[0]] ?? APP_FAQ[""];
