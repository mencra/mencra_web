/** The team by department, with the names from the owner's document (2026-12-17). The home page section and the
 *  structured data read from here, so people, search engines and AI assistants get the same words. */
export type Demo = "brain" | "keyword" | "leads" | "whatsapp" | "email" | "writer" | "seo" | "image" | "audit";
export type Member = { agent: string; slug: string; does: string; demo: Demo; helpers?: [string, string][] };
export type Department = { id: string; name: string; goal: string; color: string; tint: string; members: Member[] };

export const DEPARTMENTS: Department[] = [
  {
    id: "acquisition", name: "Customer acquisition", goal: "Knows your business and finds who can buy", color: "#3859f9", tint: "#eef7ff",
    members: [
      { agent: "Mr. Brain", slug: "business-learning", demo: "brain", does: "Understands your business, services, target customers and brand tone.", helpers: [["Mr. Crawler", "reads your website pages"]] },
      { agent: "Mr. Keyword", slug: "keyword-research", demo: "keyword", does: "Finds relevant keywords and SEO content opportunities." },
      { agent: "Mr. Leads", slug: "lead-finding", demo: "leads", does: "Finds potential customers matching your ideal customer profile." },
    ],
  },
  {
    id: "communication", name: "Customer communication", goal: "Talks to them and books the meeting", color: "#b33d0a", tint: "#fff3ed",
    members: [
      { agent: "Mr. WhatsApp", slug: "whatsapp", demo: "whatsapp", does: "Sends first messages, handles replies, follow-ups, meeting bookings and reminders.", helpers: [["Mr. Reminder", "reminds before a meeting"], ["Mr. Digest", "sends your daily summary"]] },
      { agent: "Mr. Email", slug: "email", demo: "email", does: "Emails the leads who are not on WhatsApp: outreach, follow-ups, replies and one group email to many people." },
    ],
  },
  {
    id: "content", name: "Content and search visibility", goal: "Writes what your buyers search for", color: "#6f7500", tint: "#fbffe0",
    members: [
      { agent: "Mr. Writer", slug: "articles", demo: "writer", does: "Researches, writes and quality-checks SEO articles.", helpers: [["Mr. QA", "checks content quality"], ["Mr. Publish", "handles publishing"]] },
      { agent: "Mr. SEO", slug: "seo-check", demo: "seo", does: "Checks article titles, meta descriptions, headings, links and keyword usage." },
      { agent: "Mr. Image", slug: "images-and-social", demo: "image", does: "Creates article images and visual content for the articles you order in chat.", helpers: [["Mr. Story", "creates Google Web Stories"], ["Miss Social", "prepares social post drafts"]] },
    ],
  },
  {
    id: "health", name: "Website health", goal: "Finds what is wrong with your website", color: "#0089ab", tint: "#eafaff",
    members: [
      { agent: "Mr. Audit", slug: "website-audit", demo: "audit", does: "Audits your website and detects technical, performance, accessibility and SEO issues." },
    ],
  },
];
