/** The long explanation on each /services page: how a member works step by step and how that helps a business.
 *  Checked against agent-server/src on 2026-12-17. Do not add claims: nothing here may promise leads, sales or rankings. */
export type Guide = {
  intro: string;
  steps: [string, string][];
  grows: [string, string][];
  example: string;
  limits: string[];
};

export const GUIDES: Record<string, Guide> = {
  "business-learning": {
    intro: "Every other member of the team needs to know your business first. Mr. Brain reads your website and writes down what you sell, who buys it and how you talk, so later work is about your business and not a generic one.",
    steps: [
      ["You enter your website", "One address is enough to start. There is nothing to install."],
      ["It reads your pages", "Up to 300 pages are read. If you connect Search Console, the searches you already appear for are read too."],
      ["It writes your Site Brain", "Services, customers, tone and topics. Each fact is kept with the page it came from, and a fact with no source is left out."],
      ["You correct it", "Fix anything that is wrong. The team uses your correction from then on."],
    ],
    grows: [
      ["Messages sound like you", "First messages and replies are written from your own services, not from a template about somebody else."],
      ["Better targeting", "Lead finding starts from the customers your website says you serve."],
      ["Fewer wrong articles", "Topics that do not fit your business are dropped before anything is written."],
    ],
    example: "A training centre enters its website. Mr. Brain lists its courses, the cities it serves and the kind of students it speaks to. The owner corrects one course name, and every later article and message uses the corrected name.",
    limits: ["It only knows what your website, your connections and you tell it."],
  },
  "keyword-research": {
    intro: "Writing is only useful when somebody is searching for the subject. Mr. Keyword looks for real searches that fit your business before an article is started.",
    steps: [
      ["It starts from your site", "With no topic given, it looks first at searches you are already seen for but have no page about, then rotates through your main subjects."],
      ["It gathers real phrases", "From keyword data where it is connected, your Search Console, and Google's own search suggestions. AI ideas are the last resort."],
      ["It checks the fit", "Each phrase is compared with your business. Phrases that do not fit are dropped, with the reason."],
      ["You choose, or it writes", "Ask only for research, pick a keyword from the list, or let a scheduled run carry on by itself."],
    ],
    grows: [
      ["Write what buyers search", "Your articles answer questions people actually type."],
      ["Fill the gaps", "Searches you show up for without a matching page are the first ones suggested."],
      ["No made-up numbers", "You see where each phrase came from, so you can decide with real information."],
    ],
    example: "A dental clinic asks for keywords. It gets phrases about appointments and treatments it actually offers, each marked with its source. A phrase with no measured volume shows no number.",
    limits: ["It does not track your Google ranking position.", "Search volume is shown only when a data source measured it."],
  },
  "lead-finding": {
    intro: "Mr. Leads builds the list of businesses you could sell to, from public business information, and tells you why each one is on it.",
    steps: [
      ["You describe the customer", "Or it takes the description from your Site Brain. With neither, it asks you a question instead of guessing."],
      ["It searches public sources", "Maps, business listings and business websites."],
      ["It screens and explains", "Duplicates and people who asked not to be contacted are left out. Each lead shows why it was chosen."],
      ["You stay in charge", "Remove anyone you do not want contacted. The rest are ready for WhatsApp or email."],
    ],
    grows: [
      ["A list that keeps filling", "Run it daily, on weekdays or weekly, without searching by hand."],
      ["Time for selling", "You spend your time on the people who answer, not on collecting names."],
      ["Reasons you can check", "You can see why a business was picked before anything is sent to it."],
    ],
    example: "A wholesaler wants shops in one city. The list fills with matching businesses, each with its public phone or email and the reason it matched.",
    limits: ["The daily number of your plan is a maximum, and one run finds at most 50.", "Finding a business does not mean it will buy."],
  },
  whatsapp: {
    intro: "Mr. WhatsApp starts the conversation from your own number, answers at any hour and moves interested people towards a call.",
    steps: [
      ["You link your number", "Scan a QR code. Nothing is sent until you switch sending on."],
      ["It sends a first message", "One person at a time, inside your sending hours and within your daily limit."],
      ["It replies and follows up", "Answers in the customer's language. With no answer it writes again after 2 days, then 5 days later, then 7 days after that."],
      ["It books and reports", "With Google Calendar connected it offers free times, books a Google Meet and sends reminders. You get an evening summary when there was activity."],
    ],
    grows: [
      ["No customer left waiting", "Questions at night or on a holiday still get an answer."],
      ["Follow-up that happens", "Interested people are not forgotten because you were busy."],
      ["You step in at the right time", "Your team gets an alert when a person is needed, and the assistant steps back when you take over."],
    ],
    example: "A customer writes at 11 pm asking about price. The answer comes from your business information. They ask to talk, pick a free time, and receive the meeting link.",
    limits: ["This is not the official WhatsApp Business API, and WhatsApp can restrict numbers that send unwanted messages.", "Your number must stay linked and the service running."],
  },
  email: {
    intro: "For leads who are not on WhatsApp, Mr. Email writes from your own Gmail, follows up and can send one group email to many people.",
    steps: [
      ["You connect Gmail", "Emails leave from your own address. Automatic sending is off until you switch it on."],
      ["You set the templates", "Introduction and follow-ups, with your business name and an unsubscribe link."],
      ["It sends slowly at first", "A new address starts with a few emails a day, so mail is less likely to land in spam."],
      ["Replies come to one inbox", "If you allow reading replies, simple ones can be answered and the rest come to you."],
    ],
    grows: [
      ["Reach more leads", "Businesses without WhatsApp are not lost."],
      ["One message to many", "Send a group email for an offer or an update."],
      ["Clean list", "Anyone who unsubscribes is never emailed again."],
    ],
    example: "Ten new leads have only an email address. Each gets an introduction during the day; those who do not answer get a follow-up later.",
    limits: ["Business email addresses only.", "Delivery to the inbox cannot be guaranteed."],
  },
  articles: {
    intro: "Mr. Writer researches a subject, writes the article in your voice, checks it and publishes it after you approve.",
    steps: [
      ["It picks the topic", "Your topic, or the best one from keyword research. If you already have a page on it, it tells you instead of writing a copy."],
      ["It researches and writes", "Sources are opened and read, and links point to your own pages where they fit."],
      ["It runs a quality check", "Length, placeholder text, repeated paragraphs and more. A failed draft is never published by itself."],
      ["You approve", "Read, edit, approve or reject. It goes to WordPress or your webhook."],
    ],
    grows: [
      ["A website that stays active", "New, useful pages appear on your schedule."],
      ["Answers that bring visitors", "Each article answers a question a buyer may search for."],
      ["Control of your name", "Nothing goes live without you unless you turn on auto-publish."],
    ],
    example: "You say: write 2 articles every day at 9. Each morning two drafts wait in Approvals. You fix one line, approve, and they appear on your website.",
    limits: ["No article is guaranteed to rank.", "Scheduled articles get writing and the quality check; images and the SEO check run with chat orders."],
  },
  "seo-check": {
    intro: "Mr. SEO is the second pair of eyes on a draft. It measures the page the way search engines read it, before you are asked to approve.",
    steps: [
      ["It reads the draft", "Straight from your article list."],
      ["It runs more than 20 checks", "Title, description, headings, links and keyword use, each with a measured value."],
      ["It gives a score and fixes", "Every problem comes with what to change."],
      ["It can send it back", "A weak draft is rewritten up to two times."],
    ],
    grows: [
      ["Fewer weak pages", "Problems are caught before visitors and search engines see them."],
      ["Clear reasons", "You learn what a good page needs, not just a number."],
      ["Less editing by hand", "Common mistakes are corrected by the rewrite."],
    ],
    example: "A draft has a title that is too long and no link to your service page. The check says so, and the rewrite fixes both.",
    limits: ["A high score is not a promise of ranking.", "It runs when you order an article in the chat or ask for a check."],
  },
  "images-and-social": {
    intro: "A plain wall of text is hard to read. Mr. Image makes the pictures for an article, turns it into a Web Story and drafts the social posts.",
    steps: [
      ["It plans the pictures", "A thumbnail and a main picture, plus more for longer sections, each tied to a real heading."],
      ["It makes them", "AI generated, licensed stock or a title card, and the source of each is recorded."],
      ["It builds a Web Story", "A new cover and opening picture, then the article's own pictures."],
      ["It drafts posts", "For Facebook, Instagram, LinkedIn and X. You copy and post them."],
    ],
    grows: [
      ["Pages people read", "Pictures that match the section make long articles easier."],
      ["One article, more places", "The same work becomes a story and social posts."],
      ["Saves design time", "You do not open a design tool for every article."],
    ],
    example: "An article with four sections gets a thumbnail, a main picture and section pictures, a story to review and four post drafts.",
    limits: ["It does not post to social media.", "It runs with articles you order in the chat.", "Web Stories are not guaranteed to appear in Google Discover."],
  },
  "website-audit": {
    intro: "Mr. Audit finds what is broken or quietly losing you visitors, and says how to fix it.",
    steps: [
      ["It maps your site", "From your sitemap, or the pages already read."],
      ["It reads up to 200 pages", "Broken links, hidden pages, robots.txt, titles, descriptions and security."],
      ["It opens up to 10 in real Chrome", "Phone speed on a slow 4G connection, errors, screenshots and Lighthouse checks."],
      ["You get the list", "Each problem with how to fix it, and suggested titles and descriptions."],
    ],
    grows: [
      ["Visitors stay", "A faster page that works on a phone loses fewer people."],
      ["Search engines can read you", "Hidden or broken pages are found before they cost you traffic."],
      ["A clear to-do list", "Your developer gets exact problems instead of a vague complaint."],
    ],
    example: "A site has two broken links and a slow home page on phones. The report names the links, shows the screenshot and measures the speed.",
    limits: ["It reports problems; it does not change your website.", "Visitor speed data appears only when Google has enough visits for your site."],
  },
};
