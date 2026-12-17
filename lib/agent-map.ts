/** The team by department, with the names from the owner's document (2026-12-17). The home page section and the
 *  structured data read from here, so people, search engines and AI assistants get the same words. */
export type Member = { agent: string; slug: string; does: string; helpers?: [string, string][] };
export type Department = { id: string; name: string; goal: string; color: string; tint: string; shot: string; members: Member[]; extra?: { title: string; text: string }[] };

export const DEPARTMENTS: Department[] = [
  {
    id: "acquisition", name: "Customer acquisition", goal: "Knows your business and finds who can buy", color: "#3859f9", tint: "#eef7ff", shot: "leads",
    members: [
      { agent: "Mr. Brain", slug: "business-learning", does: "Meet Mr. Brain, your AI business researcher. Before any marketing starts, it reads your website and learns what you sell, who your customers are and how you speak to them. The whole team uses these notes, so messages and articles are about your business and not a general one. You can correct anything that is wrong.", helpers: [["Mr. Crawler", "reads your website pages"]] },
      { agent: "Mr. Keyword", slug: "keyword-research", does: "Meet Mr. Keyword, your AI keyword research tool. Keywords are the words people type into Google when they need something. Mr. Keyword finds the ones that fit your business and shows where each came from, so every SEO article starts with a clear topic." },
      { agent: "Mr. Leads", slug: "lead-finding", does: "Meet Mr. Leads, your AI lead generation assistant. A lead is a business that might become your customer. Describe who you want to sell to, and Mr. Leads searches public sources such as Google Maps and the web. You get a scored list of leads that shows why each one was chosen." },
    ],
  },
  {
    id: "communication", name: "Customer communication", goal: "Talks to them and books the meeting", color: "#b33d0a", tint: "#fff3ed", shot: "whatsapp",
    members: [
      { agent: "Mr. WhatsApp", slug: "whatsapp", does: "Meet Mr. WhatsApp, your AI assistant for WhatsApp marketing. It sends the first message to your leads from your own number, replies to their questions day or night and follows up politely if there is no answer. You can read every chat and take over whenever you like." },
      { agent: "Mr. Email", slug: "email", does: "Meet Mr. Email, your AI email marketing assistant. It writes to leads who are not on WhatsApp, using your own Gmail address, and follows up if they do not reply. Replies come to one inbox, and every email includes an unsubscribe link." },
    ],
    extra: [{ title: "Meetings, reminders and summaries", text: "When someone is ready to talk, you do not have to exchange messages to agree on a time. With Google Calendar connected, MenCra offers your free times and sends a video meeting link. It reminds them before the meeting and sends you a daily summary when there was activity." }],
  },
  {
    id: "content", name: "Content and search visibility", goal: "Writes what your buyers search for", color: "#6f7500", tint: "#fbffe0", shot: "article",
    members: [
      { agent: "Mr. Writer", slug: "articles", does: "Meet Mr. Writer, your AI article writer. It researches your topic and writes a clear, SEO-friendly article with proper headings, in the style of your business. The draft is checked for quality and then waits for you to review it, so you can confirm the facts before it is published.", helpers: [["Mr. QA", "checks content quality"], ["Mr. Publish", "handles publishing"]] },
      { agent: "Mr. SEO", slug: "seo-check", does: "Meet Mr. SEO, your on-page SEO checker. SEO means making a page easy for Google to understand. It checks your article's title, description, headings, links and keywords, gives it a score and shows what to improve so the page has a better chance of being found." },
      { agent: "Mr. Image", slug: "images-and-social", does: "Meet Mr. Image, your AI image creator for articles. It makes a main picture and section pictures that match your headings, which makes an article easier to read. It can also turn the article into a Google Web Story and draft social media posts for you to publish.", helpers: [["Mr. Story", "creates Google Web Stories"], ["Miss Social", "prepares social post drafts"]] },
    ],
  },
  {
    id: "health", name: "Website health", goal: "Finds what is wrong with your website", color: "#0089ab", tint: "#eafaff", shot: "audit",
    members: [
      { agent: "Mr. Audit", slug: "website-audit", does: "Meet Mr. Audit, your website SEO audit tool. It tests your website for broken links, missing titles, security gaps and slow pages. You get a health score and a list of problems, the most serious first, with clear steps to fix each one." },
    ],
    extra: [{ title: "What the audit checks", text: "It looks for things that can put visitors off or stop Google from showing a page: links that lead nowhere, missing page titles, security gaps and pages that load slowly on a phone." }, { title: "Why it matters", text: "Visitors often leave a slow or broken page, and you may never know why. Fixing the most serious problems first gives them a better reason to stay." }],
  },
];
