/** The blog, written once: the pages, sitemap, feed, structured data and llms files all read from here.
 *  Rules: each post opens with a direct answer (that is what search engines and AI assistants quote), says nothing
 *  about MenCra that lib/services.ts does not say, and uses no invented numbers, customers or results. */
export type Post = {
  slug: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  service: string; // slug of the agent page this post leads to
  answer: string;
  sections: { heading: string; text: string[]; list?: string[] }[];
  faq: { q: string; a: string }[];
};

export const POSTS: Post[] = [
  {
    slug: "what-is-an-ai-marketing-team",
    title: "What is an AI marketing team for a small business?",
    description: "An AI marketing team is a set of software agents that each do one marketing job. See which jobs they can take over, what stays with you and how to choose one.",
    date: "2026-12-18",
    service: "business-learning",
    answer: "An AI marketing team is software made of several agents, each with one job: learning your business, finding leads, messaging them, writing articles and checking your website. It does the repeating work on a schedule, while you set the rules and handle the people who are ready to buy.",
    sections: [
      { heading: "How is it different from a chatbot or a single AI writer?", text: ["A chatbot waits for a question. A writing tool waits for a prompt. A team of agents carries work from one step to the next: what it learns from your website decides which businesses it looks for, what it writes to them and which article topics make sense."] },
      { heading: "Which jobs can it take over?", text: ["These are the jobs that repeat every week and are easy to put off:"], list: ["Building a list of businesses that could become customers", "Sending a first message and following up", "Answering common questions outside office hours", "Researching topics and drafting articles", "Checking the website for broken links and slow pages"] },
      { heading: "What stays with you?", text: ["Decisions stay yours. You choose who should be contacted, approve what gets published, set the hours messages may be sent and take over a conversation when it matters. No tool can promise sales or a Google ranking, so treat any such promise as a warning sign."] },
      { heading: "How to choose one", text: ["Ask four questions before you connect anything:"], list: ["Can you see why each lead was chosen?", "Is automatic sending off until you switch it on?", "Does it stop when somebody asks to stop?", "Are prices and daily limits written down?"] },
    ],
    faq: [
      { q: "Does an AI marketing team replace a marketing person?", a: "It takes over repeating tasks. Strategy, relationships and final approval still need a person." },
      { q: "Do I need technical skills?", a: "With MenCra, no. You enter your website address and use buttons or a chat." },
    ],
  },
  {
    slug: "find-business-leads-small-business",
    title: "How to find business leads for a small company",
    description: "Build a lead list from public business information: describe your customer, search the right sources, screen the list and note why each one fits.",
    date: "2026-12-18",
    service: "lead-finding",
    answer: "Start by writing down who your best customer is (type of business, city, size and the problem you solve), then search public sources such as maps, business directories and company websites for matches. Keep only businesses you can name a reason for, and remove duplicates and anyone who asked not to be contacted.",
    sections: [
      { heading: "Describe the customer before you search", text: ["Look at the customers you already like working with. Write one sentence: who they are, where they are and what they need from you. A narrow sentence gives a better list than a wide one."] },
      { heading: "Where to look", text: ["Public business information is enough to begin:"], list: ["Map listings for businesses in your area", "Industry and chamber of commerce directories", "Company websites with a contact page", "Public company pages on professional networks"] },
      { heading: "Screen the list", text: ["A short list you trust beats a long one you do not. For each entry note one reason it fits, and check that there is a public way to reach it. Delete the rest."] },
      { heading: "Keep it lawful and polite", text: ["Rules on contacting businesses differ by country. Contact only people you have a lawful reason to contact, say who you are, and stop as soon as somebody asks."] },
      { heading: "Doing it every week without doing it by hand", text: ["MenCra's lead finder searches public business information on the days you choose, shows why each lead was chosen and lets you remove any you do not want. The daily number of a plan is a maximum, not a promise."] },
    ],
    faq: [
      { q: "Is it better to buy a lead list?", a: "Bought lists are often old and you cannot see why a name is on them. A smaller list you built from current public information is easier to trust and to explain." },
      { q: "How many leads do I need?", a: "Only as many as you can answer well. Start with a few each day and increase when replies are handled." },
    ],
  },
  {
    slug: "whatsapp-follow-up-small-business",
    title: "WhatsApp follow-up: what to send and when",
    description: "How to follow up on WhatsApp without annoying people: the first message, sensible gaps, when to stop and how to protect your number.",
    date: "2026-12-18",
    service: "whatsapp",
    answer: "Send a short first message that says who you are and why you are writing, then follow up a few times with growing gaps (for example after 2 days, then 5, then 7 more) and stop when the person asks or stays silent. Keep daily volume low, especially on a new number.",
    sections: [
      { heading: "The first message", text: ["Three lines are enough: your name and business, why you chose to write to them, and one easy question. Do not send a price list or several links to someone who does not know you."] },
      { heading: "When to follow up", text: ["Give people time. Growing gaps feel patient rather than pushy. Each follow-up should add something: an answer to a likely doubt, an example, or an offer of a call."] },
      { heading: "When to stop", text: ["Stop at the first request to stop, and do not write again. After the last planned follow-up, leave it."] },
      { heading: "Protect your number", text: ["WhatsApp can restrict numbers that send unwanted messages. Start a new number slowly, write individually and only to people you have a lawful reason to contact."] },
      { heading: "Answering at night and on holidays", text: ["MenCra's WhatsApp agent sends first messages inside your sending hours, answers replies at any hour in the customer's language, follows up and can book a Google Meet when Google Calendar is connected. It is not the official WhatsApp Business API."] },
    ],
    faq: [
      { q: "Can WhatsApp restrict my number for follow-ups?", a: "It can if people did not want the messages. Low volume, relevant messages and stopping when asked reduce the risk." },
      { q: "What if a lead is not on WhatsApp?", a: "Use a business email address instead, with a clear subject and an unsubscribe link." },
    ],
  },
  {
    slug: "get-your-business-recommended-by-ai",
    title: "How to help AI assistants find your business",
    description: "What makes a website easy for ChatGPT, Claude, Gemini and Perplexity to read and quote: crawler access, clear answers and structured data.",
    date: "2026-12-18",
    service: "website-audit",
    answer: "Let AI crawlers read your public pages, state plainly what you do, for whom, where and at what price, answer real customer questions on the page, add accurate structured data and earn mentions on other trusted websites. No one can guarantee that an assistant will recommend you.",
    sections: [
      { heading: "Let the crawlers in", text: ["Check robots.txt. If it blocks crawlers such as GPTBot, OAI-SearchBot, ClaudeBot or PerplexityBot, their assistants may not read your pages. Text that appears only after a login or inside an image is also hard to read."] },
      { heading: "Write answers, not slogans", text: ["Assistants quote clear sentences. Put the answer first, then the detail:"], list: ["What you sell and who it is for", "The places you serve", "Prices or how a price is decided", "What you do not do", "How to contact you"] },
      { heading: "Add structured data", text: ["Organization, Service, FAQ and Article markup in JSON-LD tells machines what each page is about. Mark up only what is visible and true on the page."] },
      { heading: "Be mentioned elsewhere", text: ["Assistants also rely on what other sites say. Accurate directory listings, a business profile, real customer reviews and articles that mention you all help. Never publish invented reviews."] },
      { heading: "Check your site", text: ["MenCra's website audit looks at how ready a site is to be read and quoted by AI assistants, together with broken links, titles, descriptions and speed."] },
    ],
    faq: [
      { q: "Is an llms.txt file required?", a: "No. It is a proposed convention that gives a short plain-text summary of a site. It is cheap to add, but it does not replace clear pages." },
      { q: "How long does it take?", a: "There is no fixed time. Search engines and assistants update on their own schedules." },
    ],
  },
  {
    slug: "website-seo-audit-checklist",
    title: "Website SEO audit checklist for small businesses",
    description: "Check these first: crawling and indexing, page titles and descriptions, broken links, phone speed, security and whether your content answers what people search.",
    date: "2026-12-18",
    service: "website-audit",
    answer: "A useful SEO audit checks, in this order: whether search engines can read your pages, whether each page has a clear title and description, whether links work, how fast pages load on a phone, whether the site is secure and whether the content answers what people search for.",
    sections: [
      { heading: "Can the pages be found?", text: ["Look at robots.txt, the sitemap and any noindex tags. A page that cannot be crawled cannot rank, however good it is."] },
      { heading: "Titles and descriptions", text: ["Each page needs its own title that says what the page is, and a description that gives a reason to open it. Duplicates make pages compete with each other."] },
      { heading: "Links and errors", text: ["Fix broken links and pages that return errors. Link related pages to each other with words that describe the destination."] },
      { heading: "Speed on a phone", text: ["Test as a phone on a slow connection, not only on your office computer. Large images and heavy scripts are common causes of slowness."] },
      { heading: "Security and trust", text: ["Use HTTPS on every page and show who runs the business and how to reach them."] },
      { heading: "Let a tool do the first pass", text: ["MenCra reads up to 200 pages, then opens up to 10 of them in a real Chrome browser with Lighthouse and lists each problem with how to fix it."] },
    ],
    faq: [
      { q: "How often should I audit my website?", a: "After larger changes, and on a regular schedule such as monthly." },
      { q: "Will fixing audit issues put me first on Google?", a: "Not by itself. It removes obstacles; ranking also depends on content, competition and reputation." },
    ],
  },
];

export const postBySlug = (slug: string) => POSTS.find((p) => p.slug === slug);
