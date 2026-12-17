/** The team by department, with the names from the owner's document (2026-12-17). The home page section and the
 *  structured data read from here, so people, search engines and AI assistants get the same words. */
export type Member = { agent: string; slug: string; does: string; helpers?: [string, string][] };
export type Department = { id: string; name: string; goal: string; color: string; tint: string; shot: string; members: Member[]; extra?: { title: string; text: string }[] };

export const DEPARTMENTS: Department[] = [
  {
    id: "acquisition", name: "Customer acquisition", goal: "Knows your business and finds who can buy", color: "#3859f9", tint: "#eef7ff", shot: "leads",
    members: [
      { agent: "Mr. Brain", slug: "business-learning", does: "Reads up to 300 pages of your website and notes your services, your customers and the way you write. This profile is called the Site Brain, and the whole team works from it. You can correct anything it got wrong.", helpers: [["Mr. Crawler", "reads your website pages"]] },
      { agent: "Mr. Keyword", slug: "keyword-research", does: "Suggests search phrases that fit your business and shows which one it chose for your article. Where no measured search volume is available, it shows a dash instead of inventing a number." },
      { agent: "Mr. Leads", slug: "lead-finding", does: "Finds businesses that match your ideal customer in public sources such as maps and web search. Each lead has a score and a source, and you can message it or remove it from the list." },
    ],
  },
  {
    id: "communication", name: "Customer communication", goal: "Talks to them and books the meeting", color: "#b33d0a", tint: "#fff3ed", shot: "whatsapp",
    members: [
      { agent: "Mr. WhatsApp", slug: "whatsapp", does: "Sends the first message from your own number, answers replies at any hour and follows up if there is no answer. Messages written by AI are marked, and you can take over any chat." },
      { agent: "Mr. Email", slug: "email", does: "Writes to leads who are not on WhatsApp, from your own Gmail address. It sends follow-ups or one group email, adds an unsubscribe link to every message and collects the replies in one inbox." },
    ],
    extra: [{ title: "Meetings, reminders and summaries", text: "When a lead wants to talk, MenCra offers free times from your Google Calendar and sends a Google Meet link. Mr. Reminder sends a reminder before the meeting, and Mr. Digest sends you a summary on days with activity." }],
  },
  {
    id: "content", name: "Content and search visibility", goal: "Writes what your buyers search for", color: "#6f7500", tint: "#fbffe0", shot: "article",
    members: [
      { agent: "Mr. Writer", slug: "articles", does: "Researches the topic and writes a full article with clear headings, then checks its quality. The draft waits for your approval before it is published to WordPress or a webhook, unless you turn on auto-publish.", helpers: [["Mr. QA", "checks content quality"], ["Mr. Publish", "handles publishing"]] },
      { agent: "Mr. SEO", slug: "seo-check", does: "Runs more than 20 on-page checks on a draft, including the title, meta description, headings, links and keyword use, and gives it a score. It runs when you order an article in the chat or ask for a check." },
      { agent: "Mr. Image", slug: "images-and-social", does: "Makes a main picture, a thumbnail and section pictures for an article you order in the chat. The article can also become a Google Web Story and social post drafts, which you publish yourself.", helpers: [["Mr. Story", "creates Google Web Stories"], ["Miss Social", "prepares social post drafts"]] },
    ],
  },
  {
    id: "health", name: "Website health", goal: "Finds what is wrong with your website", color: "#0089ab", tint: "#eafaff", shot: "audit",
    members: [
      { agent: "Mr. Audit", slug: "website-audit", does: "Checks your website and reports a health score with errors, warnings and notices. It explains how to fix each problem, and the report can be saved as a PDF or repeated every week." },
    ],
    extra: [{ title: "What the audit checks", text: "Up to 200 pages are checked for broken links, titles, descriptions, sitemap, robots.txt and security. Up to 10 of them are opened in a real Chrome browser to measure speed on a phone and to find errors." }, { title: "Why it matters", text: "A broken link, a missing title or a slow page can cost you visitors. The report lists the most serious problems first, so you know what to fix before anything else." }],
  },
];
