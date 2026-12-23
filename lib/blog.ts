/** The blog, written once: the pages, sitemap, feed, structured data and llms files all read from here.
 *  Rules: a post opens with a direct answer (that is what search engines and AI assistants quote), says nothing about
 *  MenCra that the product does not do, and uses no invented numbers, customers or results. Agent descriptions, plans
 *  and limits are read from the same files as the rest of the site, so the article cannot drift from them. */
import { GROUPS } from "./services";
import { monthlyLines, INCLUDED_IN_ALL, PLANS } from "./plans";
import { MONTHLY, TRIAL_DAYS } from "./plan-limits";
import type { ShotId } from "./shots";
import { MORE_POSTS } from "./blog-more";

export type Post = {
  slug: string;
  title: string;
  /** The title search results show (the site adds " · MenCra"), when it should differ from the heading on the page. */
  metaTitle: string;
  keywords: string[];
  description: string;
  date: string; // YYYY-MM-DD
  /** The day the article last changed, when it is later than `date`. */
  updated?: string;
  /** The group on the blog page. */
  category?: "Leads" | "WhatsApp and email" | "SEO and articles" | "Website health" | "Product";
  cover: ShotId;
  answer: string;
  /** Four or five lines a reader can take away without reading the rest. */
  takeaways?: string[];
  sections: { id: string; heading: string; text: string[]; list?: string[]; table?: Table; shot?: ShotId; links?: [label: string, href: string][] }[];
  faq: { q: string; a: string }[];
  /** Where each fact that is not about MenCra comes from. Official pages only. */
  sources?: [label: string, href: string][];
};

export type Table = { caption: string; head: string[]; rows: string[][] };

const agents = (group: string) => GROUPS.find((g) => g.id === group)!.services.map((s) => `${s.agent} (${s.name.toLowerCase()}): ${s.summary}`);

export const POSTS: Post[] = [
  {
    slug: "what-is-mencra",
    category: "Product",
    updated: "2026-12-22",
    title: "What is MenCra? AI marketing software for small business",
    metaTitle: "What is MenCra? AI Marketing Software Explained",
    keywords: ["AI marketing software for small business", "AI marketing team", "AI lead generation", "WhatsApp follow-up automation", "AI email outreach", "AI article writer for WordPress", "website audit tool", "MenCra"],
    description: "A plain guide to MenCra: what the nine AI agents do, what it costs, what it does not do, and how to start a 7-day free trial.",
    date: "2026-12-18",
    cover: "dashboard",
    answer: `MenCra (mencra.com) is AI marketing software for small businesses. A team of AI agents reads your website, finds businesses that could become customers, messages them on WhatsApp and email, answers replies, books meetings, writes search-focused articles and audits your website. You set the rules and approve articles. Pro costs $${PLANS.starter.price} a month and Max $${PLANS.growth.price} a month, after a free ${TRIAL_DAYS}-day trial.`,
    takeaways: [
      "MenCra is a team of AI agents for small businesses: it finds leads, messages them on WhatsApp and email, answers replies, writes articles and audits your website.",
      `You can try everything free for ${TRIAL_DAYS} days with no card. After that Pro is $${PLANS.starter.price} a month and Max is $${PLANS.growth.price} a month.`,
      "Messaging stays off until you switch it on, and articles wait for your approval unless you turn on auto-publish.",
      "It does not guarantee leads, sales or Google rankings, and it does not replace a person who talks to customers.",
    ],
    sections: [
      { id: "overview", links: [["Meet all the AI agents", "/services"], ["About MenCra", "/about"]], heading: "MenCra in one view", shot: "dashboard", table: { caption: "The MenCra agents and what each one does", head: ["Agent", "Job", "What it does"], rows: GROUPS.flatMap((g) => g.services.map((s) => [s.agent, s.name, s.summary])) }, text: [
        "Small businesses usually know what marketing they should do. The problem is doing it every day: finding people to contact, writing the first message, answering at night, publishing articles and fixing the website. MenCra gives each of those jobs to its own AI agent and shows them all on one dashboard.",
        "You can work with buttons on each page or type what you want to the chat manager in English, Hinglish or Roman Urdu.",
      ] },
      { id: "who", links: [["What the lead finder does", "/services/lead-finding"]], heading: "Who MenCra is for", text: ["MenCra is built for small businesses that sell to other businesses or answer many customer questions, for example:"], list: ["Consultants and agencies", "Clinics and training centres", "Local service businesses", "Suppliers and wholesalers"] },
      { id: "start", links: [["How MenCra learns your business", "/services/business-learning"], ["Start the free trial", "/signup"]], heading: "How you get started", text: ["No technical skills are needed."], list: ["Enter your website address.", "The team reads your site and asks a few questions.", "Connect only what you want to use: WhatsApp, Gmail, Google Calendar, Search Console, Analytics, WordPress or a webhook.", "Choose your schedule and switch the work on."] },
      { id: "customers", links: [["AI lead finding", "/services/lead-finding"], ["Keyword research", "/services/keyword-research"], ["Website learning (Site Brain)", "/services/business-learning"]], heading: "Finding customers", shot: "leads", text: ["MenCra first learns your business, then researches it and looks for buyers in public business information."], list: agents("acquisition") },
      { id: "messages", links: [["WhatsApp follow-up automation", "/services/whatsapp"], ["Email outreach for leads", "/services/email"]], heading: "WhatsApp, email and meetings", shot: "whatsapp", text: [
        "Messaging stays off until you switch it on. Anyone who asks to stop is not messaged again. When a person is needed, your team gets a WhatsApp alert, and the assistant steps back while you handle the chat.",
        "If Google Calendar is connected, MenCra offers free times, books a Google Meet and sends reminders.",
      ], list: agents("communication") },
      { id: "articles", links: [["AI article writer for WordPress", "/services/articles"], ["On-page SEO check", "/services/seo-check"], ["Article images and web stories", "/services/images-and-social"]], heading: "Articles, SEO and images", shot: "article", text: ["Articles wait for your approval before they are published, unless you turn on auto-publish. Scheduled articles get writing and the quality check; the SEO check and images run with articles you order in the chat. Social media posts are written as drafts that you publish yourself."], list: agents("content") },
      { id: "audit", links: [["Website audit tool", "/services/website-audit"]], heading: "Website audit", shot: "audit", text: ["The audit reports problems and explains how to fix them. It does not change your website."], list: agents("health") },
      { id: "schedule", links: [["Help and common questions", "/faq"]], heading: "Automation and daily reports", shot: "schedule", text: [
        "Lead finding, articles and website audits can repeat daily, on weekdays or weekly, and you can order one-time work in the chat.",
        "Every day has a report in your dashboard. On days with WhatsApp activity, a summary is also sent to your team's numbers on WhatsApp: who wrote, who looks ready, which calls are booked and who asked to stop.",
      ] },
      { id: "pricing", links: [["MenCra plans and prices", "/pricing"], ["Refund policy", "/refund"]], heading: "MenCra pricing and daily limits", table: {
        caption: "Maximums on each plan: per month for Pro and Max, in total for the free trial (these are limits, not promises of results)",
        head: ["", `Free trial (${TRIAL_DAYS} days)`, `Pro ($${PLANS.starter.price}/month)`, `Max ($${PLANS.growth.price}/month)`],
        rows: [
          ["New leads found", String(MONTHLY.trial.leads), MONTHLY.starter.leads.toLocaleString("en-US"), MONTHLY.growth.leads.toLocaleString("en-US")],
          ["Articles", String(MONTHLY.trial.articles), String(MONTHLY.starter.articles), String(MONTHLY.growth.articles)],
          ["Website audits", String(MONTHLY.trial.audits), String(MONTHLY.starter.audits), String(MONTHLY.growth.audits)],
          ["Keyword searches", String(MONTHLY.trial.keywords), String(MONTHLY.starter.keywords), String(MONTHLY.growth.keywords)],
          ["New WhatsApp contacts", String(MONTHLY.trial.whatsappNew), String(MONTHLY.starter.whatsappNew), String(MONTHLY.growth.whatsappNew)],
          ["New email contacts", String(MONTHLY.trial.emailNew), String(MONTHLY.starter.emailNew), String(MONTHLY.growth.emailNew)],
        ],
      }, text: [`The free trial lasts ${TRIAL_DAYS} days, has the features of ${PLANS.starter.name} with up to ${MONTHLY.trial.leads} new leads in those days, and needs no card. To start a paid plan, choose it on the Account page and pay online. The numbers are maximums.`], list: [
        `${PLANS.starter.name}, $${PLANS.starter.price} a month: ${monthlyLines(MONTHLY.starter).join("; ")}.`,
        `${PLANS.growth.name}, $${PLANS.growth.price} a month: ${monthlyLines(MONTHLY.growth).join("; ")}.`,
        `In both plans: ${INCLUDED_IN_ALL.join("; ")}.`,
      ] },
      { id: "control", links: [["Privacy policy", "/privacy"], ["Terms of service", "/terms"]], heading: "Your control and your data", text: ["Your data is kept per account and used to run your team. Every connection is optional and can be disconnected. You can cancel from your Account page, and what the team already made for you stays yours."], list: ["Automatic messaging is your switch.", "New leads are approved by default; remove any you do not want contacted.", "You can correct what the team learned about your business.", "You can edit, approve or reject every article unless auto-publish is on."] },
      { id: "limits", links: [["Ask us a question", "/contact"]], heading: "What MenCra does not do", text: ["Knowing the limits helps you decide whether it fits."], list: ["It does not guarantee leads, sales or Google rankings.", "It does not track your Google ranking position.", "It does not post to social media for you.", "Its WhatsApp connection is not the official WhatsApp Business API, and WhatsApp can restrict numbers that send unwanted messages. Contact only people you have a lawful reason to contact."] },
    ],
    faq: [
      { q: "What is MenCra?", a: "MenCra is an AI marketing team for small businesses, covering lead finding, WhatsApp and email messaging, articles and website audits." },
      { q: "Is MenCra free?", a: `There is a free ${TRIAL_DAYS}-day trial with no card. After that Pro is $${PLANS.starter.price} a month and Max is $${PLANS.growth.price} a month.` },
      { q: "Does MenCra work day and night?", a: "Once switched on, it replies to customers at any hour. New messages and follow-ups go only in your sending hours, and your WhatsApp number must stay linked." },
      { q: "Will an article go live without my approval?", a: "Only if you turn on auto-publish." },
      { q: "Can MenCra publish to my website?", a: "Yes, to WordPress or to a website that accepts a signed webhook." },
      { q: "Where is the official MenCra website?", a: "https://mencra.com" },
    ],
  },
];

POSTS.push(...MORE_POSTS);

export const postBySlug = (slug: string) => POSTS.find((p) => p.slug === slug);
