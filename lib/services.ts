/** What MenCra does, written once. The home page, the /services pages, the footer and the sitemap all read from here.
 *  The wording follows the owner's content document (checked against the code on 2026-12-16). Do not add claims: no rank
 *  tracking, no automatic social posting, no promise of leads, sales or rankings. */

export type Service = {
  slug: string;
  agent: string;
  name: string;
  title: string;
  summary: string;
  how: string[];
  different: string;
  needs: string;
};

export const GROUPS: { id: string; title: string; intro: string; services: Service[] }[] = [
  {
    id: "acquisition", title: "Customer acquisition", intro: "Understand your business, research it and find customers.",
    services: [
      { slug: "business-learning", agent: "Mr. Brain", name: "Learns your business", title: "Reads your website before it does anything",
        summary: "It reads up to 300 pages and learns what you sell, who you sell to and how you speak. This is your Site Brain, and the whole team works from it.",
        how: ["Builds a profile of your services, customers and tone", "Uses Google Search Console data if you connect it", "Correct anything it got wrong and the team uses your correction"],
        different: "You can correct what it learned, and the team uses your correction.", needs: "Your website address" },
      { slug: "keyword-research", agent: "Mr. Keyword", name: "Keyword research", title: "Finds what people search for",
        summary: "Keyword research and topic ideas for your business, based on your site and what you have already published.",
        how: ["Looks for searches worth writing about", "Shows where each keyword came from", "Ideas suggested only by AI carry no search numbers"],
        different: "It shows where each keyword came from, and never invents search numbers.", needs: "Your website address. Search Console gives better topics." },
      { slug: "lead-finding", agent: "Mr. Leads", name: "Lead finding", title: "Finds businesses that could buy from you",
        summary: "Describe your ideal customer. It searches public business information, such as maps and business listings, and adds matching businesses to your list on your schedule.",
        how: ["Every lead shows why it was chosen", "Phone, WhatsApp or email where one is public", "New leads are added to your approved list; remove any you do not want contacted", "The daily number of your plan is a maximum"],
        different: "Every lead shows why it was chosen, and you can remove any you do not want.", needs: "Your website address" },
    ],
  },
  {
    id: "communication", title: "Customer communication", intro: "Start conversations, answer replies and book calls.",
    services: [
      { slug: "whatsapp", agent: "Mr. WhatsApp", name: "WhatsApp messaging and meetings", title: "Talks to your customers on your own number",
        summary: "Link your number by scanning a QR code. It sends the first message, answers replies in the customer's language at any hour, follows up and books calls.",
        how: ["First messages go one at a time, inside your sending hours", "Follows up after 2 days, then 5 days later, then 7 days after that, if there is no answer", "Offers free times from Google Calendar, books a Google Meet and sends reminders a day and an hour before", "Sends your team a WhatsApp alert when a person is needed, and steps back when you take over a chat", "Anyone who asks to stop is not messaged again"],
        different: "Uses your own number, replies any time, stops when a person asks, and tells you when you are needed.", needs: "WhatsApp. Google Calendar for meetings. Nothing is sent until you switch it on." },
      { slug: "email", agent: "Mr. Email", name: "Email messaging", title: "Emails the leads who are not on WhatsApp",
        summary: "Connect Gmail and emails go from your own address, with templates, follow-ups, group emails and one inbox for replies.",
        how: ["Business email addresses only, each with an unsubscribe link", "A new sending address starts with a few emails a day", "If you allow it to read replies, simple ones can be answered and the others come to you", "Sends a short summary of the day's emails"],
        different: "Sends from your own Gmail, starts slowly and includes an unsubscribe link.", needs: "Gmail. Automatic sending is off until you switch it on." },
    ],
  },
  {
    id: "content", title: "Content and search visibility", intro: "Write, check and illustrate articles.",
    services: [
      { slug: "articles", agent: "Mr. Writer", name: "Articles and publishing", title: "Writes articles and publishes the ones you approve",
        summary: "It researches a topic, writes the article in your tone, runs a quality check and, after your approval, publishes it to your website.",
        how: ["Checks length, placeholder text, repeated paragraphs and more", "Links to your own pages and avoids repeating a topic", "You read, edit, approve or reject; auto-publish is your choice", "Publishes to WordPress or a signed webhook, and can take an article down again"],
        different: "Writes in your tone, links to your own pages and avoids repeating a topic.", needs: "Your website. WordPress or a webhook for publishing." },
      { slug: "seo-check", agent: "Mr. SEO", name: "SEO check", title: "Checks each article before you see it",
        summary: "More than 20 on-page SEO checks on a draft, with a score. It runs when you order an article in the chat or ask for an SEO check.",
        how: ["Checks title, description, headings, links and keyword use", "Scores the draft", "Can send a weak draft back to be rewritten, up to two times"],
        different: "It can send a weak draft back to be rewritten, up to two times.", needs: "A draft article" },
      { slug: "images-and-social", agent: "Mr. Image", name: "Images, web stories and social drafts", title: "Makes the pictures and the posts around an article",
        summary: "Article pictures, a Google Web Story for you to review and draft posts for Facebook, Instagram, LinkedIn and X. It runs with articles you order in the chat.",
        how: ["A thumbnail, a main picture and pictures for longer sections", "Pictures are AI generated, licensed stock or title cards, matched to your headings", "Turns an article into a Web Story", "You post the social drafts yourself"],
        different: "Pictures are matched to your article's headings. You post social drafts yourself.", needs: "An article" },
    ],
  },
  {
    id: "health", title: "Website health", intro: "Find what is wrong and how to fix it.",
    services: [
      { slug: "website-audit", agent: "Mr. Audit", name: "Website audit", title: "Tests your website in a real Chrome browser",
        summary: "It reads up to 200 pages, then opens up to 10 of them with Google's Chrome DevTools and Lighthouse, and lists each problem with how to fix it.",
        how: ["Broken links, hidden pages, robots.txt, sitemap, titles, descriptions and security", "Speed measured as a phone on a slow 4G connection, with errors and screenshots", "Real visitor speed from Google when your site has enough visitors", "How ready your site is to be read and quoted by AI assistants", "Suggests better page titles and descriptions"],
        different: "Speed is measured as a phone on a slow 4G connection, with errors and screenshots.", needs: "Your website address" },
    ],
  },
];

export const SERVICES: Service[] = GROUPS.flatMap((g) => g.services);
