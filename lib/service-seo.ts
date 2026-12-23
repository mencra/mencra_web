/** The search-facing text of each /services page: title, description, H1, the direct answer, two sections that say what the member
 *  actually does, and the questions people ask. From the website audit of 2026-12-21 (mencra site issues/MenCra Fix Plan).
 *  The wording follows lib/services.ts and lib/agent-guides.ts. Do not add claims: no promise of leads, sales or rankings,
 *  no invented numbers, customers or results. Daily numbers are read from lib/plan-limits.ts. */
import { MONTHLY, TRIAL_DAYS } from "./plan-limits";
import { PLANS } from "./plans";

export type ServiceSeo = {
  /** Shown in search results. Under 60 characters, with the brand. */
  metaTitle: string;
  /** Under 155 characters. */
  metaDescription: string;
  /** The one H1: the main search phrase in plain words. */
  h1: string;
  /** The phrase this page is about (also in the first paragraph, one H2 and the description). */
  phrase: string;
  /** "What is {what}?" */
  what: string;
  /** 40 to 60 words. The first thing under the question: search engines and AI assistants quote it. */
  answer: string;
  sections: { h: string; p: string[]; list?: string[] }[];
  exampleHeading: string;
  faqHeading: string;
  faq: { q: string; a: string }[];
  /** One sentence on the daily number of this member, or null when it has none of its own. */
  daily: string | null;
  /** Related pages: [label, href]. */
  related: [string, string][];
};

const per = (field: "leads" | "whatsappNew" | "emailNew" | "articles" | "audits" | "keywords", what: string) =>
  `The ${PLANS.free.name.toLowerCase()} allows up to ${MONTHLY.trial[field]} ${what} in its ${TRIAL_DAYS} days, ${PLANS.starter.name} up to ${MONTHLY.starter[field].toLocaleString("en-US")} a month and ${PLANS.growth.name} up to ${MONTHLY.growth[field].toLocaleString("en-US")} a month. These are maximums, not promises.`;

export const SERVICE_SEO: Record<string, ServiceSeo> = {
  whatsapp: {
    metaTitle: "WhatsApp Marketing Automation with AI | MenCra",
    metaDescription: "AI WhatsApp marketing from your own number: first messages, replies at any hour, follow-ups and meeting booking. You can read every chat. 7-day free trial.",
    h1: "WhatsApp marketing automation with AI for small business",
    phrase: "WhatsApp marketing automation",
    what: "WhatsApp marketing automation",
    answer: "WhatsApp marketing automation is software that sends the first WhatsApp message to a lead, answers replies, follows up and books meetings. MenCra does this from your own number with Mr. WhatsApp, and you can read every chat and take over whenever you want.",
    sections: [
      { h: "What you can automate on WhatsApp", p: ["Mr. WhatsApp does the repeated work of a conversation and leaves the decisions to you. You choose when messages may go out, how many new people are contacted each day and whether sending is switched on at all."], list: ["The first message to a new lead, one person at a time, inside your sending hours", "Answers to questions at any hour, in the customer's language, from what your website says about your business", "Follow-ups after 2 days, then 5 days later, then 7 days after that, if nobody answers", "Free meeting times from Google Calendar, a Google Meet link and reminders a day and an hour before", "A WhatsApp alert to your team when a person is needed, and a summary in the evening when there was activity"] },
      { h: "Using WhatsApp safely: consent, limits and stop messages", p: ["WhatsApp does not like unwanted messages, and its business rules ask for a person's consent before a business writes to them. MenCra links your own number with a QR code. That is not the official WhatsApp Business API, which has its own rules, so read WhatsApp's current terms and the law where you work before you start, and ask a lawyer if you are not sure.", "These are the protections built in. None of them is a promise that WhatsApp will never restrict a number."], list: ["Nothing is sent until you switch sending on", "A new number starts with fewer messages and builds up", "Messages go one at a time, with a pause between them, inside your sending hours", "Anyone who asks to stop is never messaged again", "When you take over a chat, the assistant steps back", "Contact only people you have a lawful reason to contact"] },
    ],
    exampleHeading: "Example: a clinic that books appointments",
    faqHeading: "WhatsApp automation FAQ",
    faq: [
      { q: "Is automated WhatsApp messaging allowed?", a: "WhatsApp limits unwanted and automated messages, and its business rules ask for consent. MenCra uses your own number linked with a QR code, not the official WhatsApp Business API, so the risk is yours to weigh. Check WhatsApp's current terms before you start." },
      { q: "Will my number be banned?", a: "It is possible. WhatsApp can restrict a number that sends unwanted messages. MenCra starts a new number slowly, sends one message at a time inside your sending hours and never messages someone who asked to stop, but it cannot promise that a number will not be restricted." },
      { q: "Which languages can it reply in?", a: "It answers in the language the customer writes in. Test it with a few chats in your own language during the free trial before you rely on it." },
    ],
    daily: per("whatsappNew", "new leads messaged on WhatsApp"),
    related: [["AI email follow-ups", "/services/email"], ["AI lead generation", "/services/lead-finding"], ["Frequently asked questions", "/faq"]],
  },

  "lead-finding": {
    metaTitle: "AI Lead Generation for Small Business | MenCra",
    metaDescription: "Describe your ideal customer. MenCra finds matching businesses from public sources like Google Maps, scores each lead and says why. Free for 7 days.",
    h1: "AI lead generation for small business",
    phrase: "AI lead generation",
    what: "AI lead generation",
    answer: "AI lead generation is software that searches public business information, such as maps and listings, finds companies that match your ideal customer and adds them to your list with a reason for each one. MenCra does this with Mr. Leads, on the schedule you choose.",
    sections: [
      { h: "Where Mr. Leads finds businesses", p: ["Mr. Leads looks only at public business information. You describe the customer you want, or it takes the description from what it learned about your business, and it searches for matching companies.", "If it has neither a description nor a Site Brain, it asks you a question instead of guessing."], list: ["Maps and business listings", "The websites of the businesses it finds", "A phone number, WhatsApp number or email address, where one is public", "Never a private list or a purchased database"] },
      { h: "How each lead is scored and explained", p: ["Every lead on your list shows why it was chosen, so you can judge it before anything is sent. A lead also gets a score for how well it fits what you described."], list: ["Duplicates are removed", "People who asked not to be contacted are left out", "New leads are approved by default; remove any you do not want contacted", "The rest are ready for WhatsApp or email"] },
    ],
    exampleHeading: "Example: a consultant finds local clinics",
    faqHeading: "Lead generation FAQ",
    faq: [
      { q: "Where does the lead data come from?", a: "From public business information such as maps, listings and business websites. MenCra does not sell or buy contact lists." },
      { q: "Is it legal to contact these businesses?", a: "That depends on your country and on how you contact them. MenCra only collects public information and leaves out people who asked to stop, but the rules for cold messages differ, so check the law where you and the business are before you send." },
      { q: "How many leads can I get a day?", a: `${per("leads", "new leads")} One search can ask for up to 100, and some searches find fewer businesses with a public way to contact them.` },
    ],
    daily: per("leads", "new leads"),
    related: [["WhatsApp marketing automation", "/services/whatsapp"], ["AI email follow-ups", "/services/email"], ["AI business research", "/services/business-learning"]],
  },

  email: {
    metaTitle: "AI Email Outreach and Follow-Ups | MenCra",
    metaDescription: "Send outreach and follow-up emails from your own Gmail address, with templates, group emails, unsubscribe links and one inbox for replies. Free for 7 days.",
    h1: "AI email marketing and follow-ups from your own Gmail",
    phrase: "AI email marketing",
    what: "AI email marketing",
    answer: "AI email marketing here means software that writes and sends first emails and follow-ups from your own address, collects replies in one inbox and stops writing to anyone who unsubscribes. MenCra does this with Mr. Email, for leads who are not on WhatsApp.",
    sections: [
      { h: "How to keep emails out of the spam folder", p: ["No tool can guarantee that an email reaches the inbox. These habits make it more likely, and Mr. Email follows them by default."], list: ["Emails leave from your own Gmail address, not from a shared one", "A new sending address starts with a few emails a day and builds up over days", "Business email addresses only", "Every email carries your business name and an unsubscribe link", "Automatic sending stays off until you switch it on"] },
      { h: "Sending limits and unsubscribe handling", p: ["Replies and follow-ups to people you already wrote to do not count in the daily number. Only first emails to new people do.", "When someone unsubscribes, their address goes on your do-not-email list and nothing more is sent to it. If you allow Mr. Email to read replies, simple ones can be answered and the others come to you."], list: ["Templates for the introduction and the follow-ups", "Group emails for an offer or an update", "A short summary of the day's emails"] },
    ],
    exampleHeading: "Example: a supplier emails new leads each day",
    faqHeading: "Email outreach FAQ",
    faq: [
      { q: "Do emails come from my own address?", a: "Yes. You connect your Gmail account and every email leaves from your address, with your business name and an unsubscribe link." },
      { q: "What are the daily sending limits?", a: `${per("emailNew", "new leads emailed")} A new address starts lower and increases over days.` },
      { q: "How does unsubscribe work?", a: "Each email has an unsubscribe link. When someone uses it, their address goes on your do-not-email list and no further email is sent to it." },
    ],
    daily: per("emailNew", "new leads emailed"),
    related: [["WhatsApp marketing automation", "/services/whatsapp"], ["AI lead generation", "/services/lead-finding"], ["Frequently asked questions", "/faq"]],
  },

  "keyword-research": {
    metaTitle: "AI Keyword Research for Small Business | MenCra",
    metaDescription: "Find the phrases your customers type into Google, with the source of each idea, and turn them into articles. Based on your website. Free for 7 days.",
    h1: "AI keyword research for small business websites",
    phrase: "AI keyword research",
    what: "AI keyword research",
    answer: "AI keyword research is a way to find the search phrases your customers use, starting from your own website and what you already published, so every article begins with a clear topic. MenCra does this with Mr. Keyword and shows where each phrase came from.",
    sections: [
      { h: "Where the keywords come from", p: ["Mr. Keyword uses real data first and AI ideas last. A phrase that only an AI suggested is marked as such and never shown with a search number.", "With no topic given, it looks first at searches your site already appears for but has no page about, then moves through your main subjects."], list: ["Keyword data, where it is connected", "Your Google Search Console, if you connect it", "Google's own search suggestions", "AI ideas, as the last resort and labelled"] },
      { h: "From keyword to published article", p: ["Each phrase is compared with your business, and phrases that do not fit are dropped with the reason. You can then choose one in three ways."], list: ["Ask only for research and read the list", "Pick a keyword and let Mr. Writer write the article", "Let a scheduled run carry on by itself"] },
    ],
    exampleHeading: "Example: a clinic finds article topics",
    faqHeading: "Keyword research FAQ",
    faq: [
      { q: "Does it show search volume?", a: "Only when a data source measured it. A phrase with no measured volume shows no number, and MenCra never invents one." },
      { q: "How many runs can I do a day?", a: per("keywords", "keyword research runs") },
      { q: "Can it pick the topic and write the article?", a: "Yes. When Mr. Writer researches the topic for an article, that research counts as one keyword research run, and you still approve the article before it is published." },
    ],
    daily: per("keywords", "keyword research runs"),
    related: [["AI SEO article writer", "/services/articles"], ["On-page SEO checker", "/services/seo-check"], ["AI business research", "/services/business-learning"]],
  },

  articles: {
    metaTitle: "AI SEO Article Writer with Approval | MenCra",
    metaDescription: "MenCra researches a topic, writes the article in your tone, checks quality and publishes to WordPress only after you approve. Try free for 7 days.",
    h1: "AI SEO article writer that waits for your approval",
    phrase: "AI SEO article writer",
    what: "an AI SEO article writer",
    answer: "An AI SEO article writer is a tool that researches a topic, writes a full article in your voice, checks its quality and publishes it to your website. MenCra does this with Mr. Writer, and nothing goes live until you approve it, unless you turn on auto-publish.",
    sections: [
      { h: "Can AI-written articles rank on Google?", p: ["Nobody can promise that, and MenCra does not. Google says it ranks helpful pages written for people, whoever or whatever wrote them. What MenCra can do is start from topics people really search for, keep each article tied to your business and check the draft before you see it.", "Search Console shows you what actually happens after publishing."], list: ["Topics come from real search data where it is available", "Each article links to your own pages where they fit", "If you already have a page on a topic, you are told instead of getting a copy", "A quality check looks at length, placeholder text, repeated paragraphs and more", "A draft that fails the check is never published by itself"] },
      { h: "Publishing to WordPress or a webhook", p: ["Approved articles go to WordPress, or to any website that can receive a signed webhook. A published article can be taken down again."], list: ["Read, edit, approve or reject every article on the Approvals page", "Auto-publish is your choice and is off by default", "Scheduled articles, for example two every day at 9, wait for you in the same place"] },
    ],
    exampleHeading: "Example: a local service posts articles every week",
    faqHeading: "AI article writer FAQ",
    faq: [
      { q: "Will an article go live without my approval?", a: "Only if you turn on auto-publish. Otherwise every article waits on the Approvals page for you to read, edit, approve or reject." },
      { q: "Does it add images?", a: "Pictures are made by Mr. Image when you order an article in the chat. Scheduled articles get the writing and the quality check." },
      { q: "Which languages can it write in?", a: "It writes in the language of your website and your brief. Order one article in your language during the free trial and judge the result yourself before you schedule more." },
    ],
    daily: per("articles", "articles"),
    related: [["AI keyword research", "/services/keyword-research"], ["On-page SEO checker", "/services/seo-check"], ["Article images and web stories", "/services/images-and-social"]],
  },

  "seo-check": {
    metaTitle: "On-Page SEO Checker, 20+ Checks | MenCra",
    metaDescription: "Check an article for title, description, headings, links and keyword use with 20+ on-page SEO checks and a score, with clear fixes. Try free for 7 days.",
    h1: "On-page SEO checker with 20+ checks and a score",
    phrase: "on-page SEO checker",
    what: "an on-page SEO checker",
    answer: "An on-page SEO checker reads a draft and checks its title, meta description, headings, links and keyword use, then gives a score and says what to fix. MenCra does this with Mr. SEO, who runs more than 20 checks before you are asked to approve an article.",
    sections: [
      { h: "The 20+ checks, listed by group", p: ["Each check has a measured value, so you see why a draft lost points and not only the number."], list: ["Title: present, and a length search results can show", "Meta description: present and the right length", "Headings: one main heading and a sensible order below it", "Links: links to your own pages and to sources", "Keyword use: the phrase is in the places it belongs and is not stuffed", "Length and structure of the text"] },
      { h: "How the score works and what happens next", p: ["The score sums up the checks, and every problem comes with what to change. A high score is not a promise of ranking: it means the page has no known on-page mistakes.", "A weak draft can be sent back to be rewritten, up to two times, before it reaches you."], list: ["It runs when you order an article in the chat or ask for an SEO check", "Common mistakes are corrected by the rewrite", "You still decide what is published"] },
    ],
    exampleHeading: "Example: an article that scores higher after the rewrite",
    faqHeading: "SEO checker FAQ",
    faq: [
      { q: "Can I check an article I wrote myself?", a: "You can ask for an SEO check in the chat. Mr. SEO reads the draft and gives the score and the fixes in the same way." },
      { q: "What does the score mean?", a: "It sums up more than 20 on-page checks. A higher score means fewer on-page problems. It does not predict where Google will rank the page." },
      { q: "Does it fix the problems for me?", a: "A weak draft can be sent back to be rewritten up to two times. Otherwise you get the list of fixes and decide what to change." },
    ],
    daily: null,
    related: [["AI SEO article writer", "/services/articles"], ["Website audit tool", "/services/website-audit"], ["AI keyword research", "/services/keyword-research"]],
  },

  "website-audit": {
    metaTitle: "Website Audit with Lighthouse and DevTools | MenCra",
    metaDescription: "MenCra reads up to 200 pages, tests 10 in real Chrome with Lighthouse, and lists every problem with how to fix it. Try free for 7 days.",
    h1: "Website audit tool that tests your pages in real Chrome",
    phrase: "website audit tool",
    what: "a website audit",
    answer: "A website audit checks your pages for speed, accessibility, search problems and technical errors, and lists what to fix. MenCra's audit tool, Mr. Audit, reads up to 200 pages and opens up to 10 of them in a real Chrome browser with Lighthouse, then gives each problem with how to fix it.",
    sections: [
      { h: "What the website audit checks", p: ["The audit has two parts. The first reads many pages quickly. The second opens a few pages the way a visitor's phone would."], list: ["Up to 200 pages for broken links, hidden pages, robots.txt, sitemap, titles, descriptions and security", "Up to 10 pages in real Chrome: speed as a phone on a slow 4G connection, errors and screenshots", "Real visitor speed from Google, when your site has enough visitors", "How ready your site is to be read and quoted by AI assistants", "Suggested better page titles and descriptions"] },
      { h: "What the audit report looks like", p: ["The report lists each problem with how to fix it, the most serious first. A number is shown only when it was measured, so a missing speed figure means it could not be measured, not that it is zero.", "The audit reports problems. It does not change your website."], list: ["Problem, where it is and how to fix it", "Screenshots and Lighthouse results for the pages opened in Chrome", "A list your developer can work through"] },
    ],
    exampleHeading: "Example: a clinic site with broken links and slow phone pages",
    faqHeading: "Website audit FAQ",
    faq: [
      { q: "How long does an audit take?", a: "Usually 5 to 15 minutes. You can leave the page, and the report will be there when it finishes." },
      { q: "Does it fix the problems?", a: "No. It reports each problem and how to fix it. Your developer or your website tool makes the change." },
      { q: "Is a Lighthouse score enough?", a: "A Lighthouse score is one measurement, taken on one page. The audit also reads up to 200 pages for broken links, titles, security and other problems that a single score does not show." },
    ],
    daily: per("audits", "website audits"),
    related: [["On-page SEO checker", "/services/seo-check"], ["AI business research", "/services/business-learning"], ["AI keyword research", "/services/keyword-research"]],
  },

  "business-learning": {
    metaTitle: "AI That Learns Your Business Website | MenCra",
    metaDescription: "MenCra reads up to 300 pages of your website and builds a Site Brain: what you sell, who buys and how you speak. You can correct it. Try free for 7 days.",
    h1: "AI that learns your business from your website",
    phrase: "AI business research",
    what: "a Site Brain",
    answer: "AI business research starts with your own website. MenCra's Mr. Brain reads up to 300 pages and writes a short profile called the Site Brain: what you sell, who buys it and how you write. Every message and article then starts from this profile, and you can correct it.",
    sections: [
      { h: "What a Site Brain contains", p: ["The Site Brain is the memory the whole team works from. Each fact is kept with the page it came from, and a fact with no source is left out."], list: ["Your services and what each one is", "The customers you serve", "Your tone of voice", "The topics your site covers", "The searches you already appear for, if you connect Google Search Console"] },
      { h: "How you correct what it learned", p: ["The Site Brain can be wrong, because a website can be old, vague or contradict itself. That is why you can read it and fix it.", "From then on the team uses your correction. A wrong fact is not repeated in a message or an article."], list: ["Open the Site Brain in your dashboard", "Change or remove what is wrong", "Later messages, leads and articles use the corrected version"] },
    ],
    exampleHeading: "Example: a consultant fixes two wrong facts",
    faqHeading: "Business learning FAQ",
    faq: [
      { q: "How many pages does it read?", a: "Up to 300 pages of your website. If you connect Google Search Console, the searches you already appear for are read too." },
      { q: "Can I edit what it learned?", a: "Yes. You can correct anything that is wrong, and the team uses your correction from then on." },
      { q: "Does it need my login?", a: "No. It reads the public pages of your website from the address you enter. Connecting Search Console is optional." },
    ],
    daily: null,
    related: [["AI lead generation", "/services/lead-finding"], ["AI keyword research", "/services/keyword-research"], ["Website audit tool", "/services/website-audit"]],
  },

  "images-and-social": {
    metaTitle: "AI Article Images, Web Stories, Social Drafts | MenCra",
    metaDescription: "Pictures for each article heading, a Google Web Story and draft posts for Facebook, Instagram, LinkedIn and X for you to review. Try free for 7 days.",
    h1: "AI article images, web stories and social post drafts",
    phrase: "AI article images",
    what: "an AI image and web story maker",
    answer: "An AI article image maker creates a main picture and section pictures for each article, plus a Google Web Story and draft social posts. MenCra does this with Mr. Image when you order an article in the chat. You review everything, and nothing is posted for you.",
    sections: [
      { h: "What is a Google Web Story?", p: ["A Web Story is a short, swipeable, full-screen story that can show in Google results. Mr. Image builds one from your article, with a new cover and opening picture followed by the article's own pictures.", "You review the story before you use it. Google does not promise that a Web Story will appear in Discover or anywhere else."], list: ["A cover and an opening picture", "The article's own pictures in order", "A story for you to review and publish"] },
      { h: "Social post drafts (nothing is posted for you)", p: ["Mr. Image drafts posts for Facebook, Instagram, LinkedIn and X from the article. You copy a draft and post it yourself. MenCra does not post to social media for you."], list: ["A thumbnail, a main picture and pictures for longer sections", "Pictures are AI generated, licensed stock or a title card, matched to your headings, and the source of each is recorded"] },
    ],
    exampleHeading: "Example: one article becomes pictures, a story and four posts",
    faqHeading: "Images and social FAQ",
    faq: [
      { q: "Does MenCra post to social media?", a: "No. It writes the drafts for Facebook, Instagram, LinkedIn and X, and you post them yourself." },
      { q: "Do the pictures match my article?", a: "Each picture is tied to a real heading of the article: a thumbnail, a main picture and pictures for longer sections. You read the article and its pictures before anything is published." },
      { q: "Who owns the images?", a: "The source of each picture is recorded: AI generated, licensed stock or a title card. Read the Terms of Service and check the licence of any stock picture before you reuse it elsewhere." },
    ],
    daily: null,
    related: [["AI SEO article writer", "/services/articles"], ["On-page SEO checker", "/services/seo-check"], ["Frequently asked questions", "/faq"]],
  },
};

export const trialLine = `Start free for ${TRIAL_DAYS} days. No credit card required.`;
