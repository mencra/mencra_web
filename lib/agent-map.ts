/** The team by department, with the names from the owner's document (2026-12-17). The home page section and the
 *  structured data read from here, so people, search engines and AI assistants get the same words. */
export type Member = { agent: string; slug: string; role: string; does: string; helpers?: [string, string][] };
export type Department = { id: string; name: string; goal: string; color: string; tint: string; shot: string; members: Member[]; extra?: { title: string; text: string }[] };

export const DEPARTMENTS: Department[] = [
  {
    id: "acquisition", name: "Customer acquisition", goal: "Knows your business and finds who can buy", color: "#3859f9", tint: "#eef7ff", shot: "leads",
    members: [
      { agent: "Mr. Brain", slug: "business-learning", role: "AI business research", does: "AI business research for your marketing: Mr. Brain reads your website and learns what you sell, who buys it and how you speak. Every message and article is then written from these facts, and you can correct anything that is wrong.", helpers: [["Mr. Crawler", "reads your website pages"]] },
      { agent: "Mr. Keyword", slug: "keyword-research", role: "Keyword research tool", does: "Keyword research shows what your customers type into Google. Mr. Keyword finds search phrases that fit your business and shows where each one came from, so every SEO article starts with a clear topic." },
      { agent: "Mr. Leads", slug: "lead-finding", role: "AI lead generation", does: "AI lead generation for small businesses: describe your ideal customer and Mr. Leads searches public sources such as Google Maps and the web. Each lead comes with a score and the reason it was chosen." },
    ],
  },
  {
    id: "communication", name: "Customer communication", goal: "Talks to them and books the meeting", color: "#b33d0a", tint: "#fff3ed", shot: "whatsapp",
    members: [
      { agent: "Mr. WhatsApp", slug: "whatsapp", role: "WhatsApp marketing", does: "WhatsApp marketing from your own number: Mr. WhatsApp sends the first message, answers customer questions day or night and follows up if there is no reply. You can read every chat and take over at any time." },
      { agent: "Mr. Email", slug: "email", role: "AI email marketing", does: "Email marketing for leads who are not on WhatsApp: Mr. Email writes from your own Gmail address, sends follow-ups and collects replies in one inbox. Every email includes an unsubscribe link." },
    ],
    extra: [{ title: "Meetings, reminders and summaries", text: "When someone is ready to talk, you do not have to exchange messages to agree on a time. With Google Calendar connected, MenCra offers your free times and sends a video meeting link. It reminds them before the meeting and sends you a daily summary when there was activity." }],
  },
  {
    id: "content", name: "Content and search visibility", goal: "Writes what your buyers search for", color: "#6f7500", tint: "#fbffe0", shot: "article",
    members: [
      { agent: "Mr. Writer", slug: "articles", role: "AI article writer", does: "An AI article writer for your business website: Mr. Writer researches the topic and writes a clear, SEO-friendly article with proper headings. You review the facts and approve it before it is published.", helpers: [["Mr. QA", "checks content quality"], ["Mr. Publish", "handles publishing"]] },
      { agent: "Mr. SEO", slug: "seo-check", role: "On-page SEO checker", does: "On-page SEO makes a page easier for Google to understand. Mr. SEO checks your article's title, description, headings, links and keywords, gives it a score and shows what to improve." },
      { agent: "Mr. Image", slug: "images-and-social", role: "Article images", does: "Images for your blog articles, a main picture and section pictures. Mr. Image creates a main picture and section pictures, and can prepare a Google Web Story and social media drafts for you to publish.", helpers: [["Mr. Story", "creates Google Web Stories"], ["Miss Social", "prepares social post drafts"]] },
    ],
  },
  {
    id: "health", name: "Website health", goal: "Finds what is wrong with your website", color: "#00718c", tint: "#eafaff", shot: "audit",
    members: [
      { agent: "Mr. Audit", slug: "website-audit", role: "Website SEO audit", does: "A website SEO audit finds problems that cost you visitors. Mr. Audit checks for broken links, missing titles, security gaps and slow pages, then lists how to fix each one, the most serious first." },
    ],
    extra: [{ title: "What the audit checks", text: "It looks for things that can put visitors off or stop Google from showing a page: links that lead nowhere, missing page titles, security gaps and pages that load slowly on a phone." }, { title: "Why it matters", text: "Visitors often leave a slow or broken page, and you may never know why. Fixing the most serious problems first gives them a better reason to stay." }],
  },
];
