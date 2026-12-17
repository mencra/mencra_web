/** The team by department, with the names from the owner's document (2026-12-17). The home page section and the
 *  structured data read from here, so people, search engines and AI assistants get the same words. */
export type Member = { agent: string; slug: string; does: string; helpers?: [string, string][] };
export type Department = { id: string; name: string; goal: string; color: string; tint: string; shot: string; members: Member[]; extra?: { title: string; text: string }[] };

export const DEPARTMENTS: Department[] = [
  {
    id: "acquisition", name: "Customer acquisition", goal: "Knows your business and finds who can buy", color: "#3859f9", tint: "#eef7ff", shot: "leads",
    members: [
      { agent: "Mr. Brain", slug: "business-learning", does: "Before anyone can market your business, they need to understand it. Mr. Brain reads your website and notes what you sell, who your customers are and how you talk to them. The rest of the team uses these notes, and you can correct anything that is wrong.", helpers: [["Mr. Crawler", "reads your website pages"]] },
      { agent: "Mr. Keyword", slug: "keyword-research", does: "People type words into Google when they need something. These words are called keywords. Mr. Keyword finds the ones that match your business, so your articles answer questions that people actually ask." },
      { agent: "Mr. Leads", slug: "lead-finding", does: "A lead is a business that might become your customer. Tell Mr. Leads what kind of customer you want, and it searches public places such as Google Maps and the web. You get a list with contact details where they are public, and you can remove anyone you do not want to contact." },
    ],
  },
  {
    id: "communication", name: "Customer communication", goal: "Talks to them and books the meeting", color: "#b33d0a", tint: "#fff3ed", shot: "whatsapp",
    members: [
      { agent: "Mr. WhatsApp", slug: "whatsapp", does: "Writing to every lead and answering each reply takes hours. Mr. WhatsApp does this from your own WhatsApp number: it sends the first message, answers questions day or night and follows up if nobody replies. You can read every chat and reply yourself whenever you want." },
      { agent: "Mr. Email", slug: "email", does: "Some leads have an email address but no WhatsApp. Mr. Email writes to them from your own Gmail and follows up if there is no answer. Every email includes a link to stop receiving them." },
    ],
    extra: [{ title: "Meetings, reminders and summaries", text: "When someone is ready to talk, you do not have to exchange messages to agree on a time. With Google Calendar connected, MenCra offers your free times and sends a video meeting link. It reminds them before the meeting and sends you a daily summary when there was activity." }],
  },
  {
    id: "content", name: "Content and search visibility", goal: "Writes what your buyers search for", color: "#6f7500", tint: "#fbffe0", shot: "article",
    members: [
      { agent: "Mr. Writer", slug: "articles", does: "Helpful articles on your website give people a way to find you on Google. Mr. Writer researches a topic and writes the article for you. You read it first, and it goes on your website after you approve it, unless you turn on automatic publishing.", helpers: [["Mr. QA", "checks content quality"], ["Mr. Publish", "handles publishing"]] },
      { agent: "Mr. SEO", slug: "seo-check", does: "SEO means making a page easy for Google to understand. When you order an article in the chat, Mr. SEO checks its title, description, headings and links. It gives a score and points out what to improve." },
      { agent: "Mr. Image", slug: "images-and-social", does: "An article is easier to read with pictures. When you order an article in the chat, Mr. Image makes a main picture and smaller ones for its sections. It can also prepare a short visual story and social media posts, which you publish yourself.", helpers: [["Mr. Story", "creates Google Web Stories"], ["Miss Social", "prepares social post drafts"]] },
    ],
  },
  {
    id: "health", name: "Website health", goal: "Finds what is wrong with your website", color: "#0089ab", tint: "#eafaff", shot: "audit",
    members: [
      { agent: "Mr. Audit", slug: "website-audit", does: "Your website can have problems you cannot see, such as broken links or slow pages. Mr. Audit tests your pages and lists each problem in order of importance, with the way to fix it." },
    ],
    extra: [{ title: "What the audit checks", text: "It looks for things that can put visitors off or stop Google from showing a page: links that lead nowhere, missing page titles, security gaps and pages that load slowly on a phone." }, { title: "Why it matters", text: "Visitors often leave a slow or broken page, and you may never know why. Fixing the most serious problems first gives them a better reason to stay." }],
  },
];
