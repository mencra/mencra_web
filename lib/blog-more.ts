/** Blog articles 2 to 8, from the topic list in the website audit of 2026-12-21. Same rules as lib/blog.ts: a direct answer first, nothing
 *  about MenCra that the product does not do, no invented numbers, customers, prices of other companies or results.
 *  Not written yet because they need facts only the owner has: the comparison with other tools (needs checked facts about them)
 *  and "first customer results" (needs real customers). */
import type { Post } from "./blog";
import { LIMITS, TRIAL_DAYS } from "./plan-limits";

const D = "2026-12-21";

export const MORE_POSTS: Post[] = [
  {
    slug: "whatsapp-marketing-without-getting-restricted",
    category: "WhatsApp and email",
    title: "How to message new leads on WhatsApp without getting restricted",
    metaTitle: "WhatsApp Marketing Without Getting Restricted",
    keywords: ["WhatsApp marketing", "WhatsApp restricted number", "WhatsApp follow-up", "WhatsApp marketing automation", "WhatsApp opt-in"],
    description: "Seven habits that lower the risk of a WhatsApp restriction when you message new leads, and what MenCra does by default. No tool can promise safety.",
    date: D,
    cover: "whatsapp",
    answer: "Nobody can promise that WhatsApp will never restrict a number. You lower the risk by messaging only people who have a reason to expect you, starting slowly, writing messages a person would write, stopping at the first no and never sending the same text to everyone. MenCra builds these habits into Mr. WhatsApp, but the final responsibility stays with you.",
    sections: [
      { id: "why", heading: "Why WhatsApp restricts numbers", text: ["WhatsApp is built for conversations between people who know each other. When many people block or report a number, or when a new number suddenly sends many messages, WhatsApp can limit it or close it.", "WhatsApp's business rules also ask for a person's consent (opt-in) before a business writes to them. Those rules are written mainly for the official WhatsApp Business API. MenCra links your own number with a QR code, which is a different connection, so read WhatsApp's current terms and the law in your country before you start, and ask a lawyer if you are not sure."] },
      { id: "habits", heading: "Seven habits that lower the risk", text: ["None of these is a guarantee. Together they make your number look like a real business talking to real people."], list: ["Message only people with a reason to expect you: they asked, they are in your market and their number is public for business.", "Start slowly. A new number should send a few messages a day and build up over days.", "Send one message at a time, with a pause between them, and only inside normal hours.", "Write a short first message that says who you are and why you write. Avoid links and capital letters in the first message.", "Do not send the same text to everyone. Use the person's business and a real reason.", "Stop at the first no. Anyone who asks to stop is never messaged again.", "Answer replies quickly, because a conversation is the opposite of spam."] },
      { id: "mencra", heading: "What MenCra does by default", links: [["Mr. WhatsApp", "/services/whatsapp"], ["WhatsApp FAQ", "/faq"]], text: ["Mr. WhatsApp follows these habits so that you do not have to remember them. Nothing is sent until you switch sending on."], list: [`A new number starts with fewer messages and builds up.`, `Messages go one at a time, with a pause, inside the sending hours you set.`, `Your plan has a daily maximum for first messages: ${LIMITS.starter.whatsappNew} on Pro and ${LIMITS.growth.whatsappNew} on Max. Replies and follow-ups do not count.`, "Anyone who asks to stop is never messaged again.", "When you take over a chat, the assistant steps back."] },
      { id: "limits", heading: "What no tool can do", text: ["No tool can see inside WhatsApp's decisions. If your number is restricted, the messages stop until WhatsApp lifts it, and sometimes it does not. Do not use a number you cannot afford to lose as your only way of reaching customers, and keep another way to reach people, such as email."] },
    ],
    faq: [
      { q: "Is automated WhatsApp messaging allowed?", a: "WhatsApp limits unwanted and automated messages. Its business rules ask for consent, and the official Business API has its own rules. MenCra uses your own number linked with a QR code, so check WhatsApp's current terms before you start." },
      { q: "How many messages can I send a day?", a: `There is no safe number that WhatsApp publishes. MenCra's daily maximum for first messages is ${LIMITS.starter.whatsappNew} on Pro and ${LIMITS.growth.whatsappNew} on Max, and a new number starts lower.` },
      { q: "What should I do if my number is restricted?", a: "Stop sending, read the message WhatsApp showed you and follow its steps to ask for a review. Switch to email for new leads in the meantime." },
    ],
  },

  {
    slug: "ai-lead-generation-for-small-business",
    category: "Leads",
    title: "AI lead generation for small business: a step-by-step guide",
    metaTitle: "AI Lead Generation for Small Business: Guide",
    keywords: ["AI lead generation", "lead generation for small business", "find customers online", "Google Maps leads", "lead list"],
    description: "Plain guide to AI lead generation for a small business: describe your buyer, search public sources, check each lead and start a conversation.",
    date: D,
    cover: "leads",
    answer: "AI lead generation means describing the customer you want and letting software search public business information, such as maps and listings, for matching companies. A good process has five steps: describe the buyer, search, check the reason for each lead, remove the wrong ones and start a conversation. MenCra's Mr. Leads does the search and the explaining.",
    sections: [
      { id: "step1", heading: "Step 1: describe the customer you want", text: ["The list is only as good as the description. Write who they are in plain words: the kind of business, the city, the size and what problem you solve for them.", "If you do not want to write it, MenCra's Mr. Brain can take the description from your own website. With neither, Mr. Leads asks you a question instead of guessing."], links: [["How Mr. Brain learns your business", "/services/business-learning"]] },
      { id: "step2", heading: "Step 2: search public sources", text: ["Mr. Leads searches public business information: maps, business listings and business websites. It does not use private lists or bought databases. Where a phone number, WhatsApp number or email address is public, it is added to the lead."], list: ["Duplicates are removed", "People who asked not to be contacted are left out", "The daily number of your plan is a maximum, and one run finds at most 50"], links: [["AI lead generation with Mr. Leads", "/services/lead-finding"]] },
      { id: "step3", heading: "Step 3: read the reason for each lead", text: ["Every lead shows why it was chosen. Read a few before you trust the list. If the reasons are wrong, change your description and run again."], shot: "leads" },
      { id: "step4", heading: "Step 4: remove the wrong ones", text: ["New leads are approved by default, so remove any you do not want contacted. A lead is not a customer: finding a business does not mean it will buy."] },
      { id: "step5", heading: "Step 5: start a conversation", text: ["Leads with WhatsApp can get a short first message from your own number. Leads with only an email address get an email from your Gmail. Replies and follow-ups come after that."], links: [["WhatsApp messaging", "/services/whatsapp"], ["Email follow-ups", "/services/email"]] },
      { id: "law", heading: "Check the law before you contact people", text: ["The rules for contacting businesses you have not spoken to before differ by country, and by channel. Collecting public information is not the same as having permission to message. Check the rules where you and the business are, and contact only people you have a lawful reason to contact."] },
    ],
    faq: [
      { q: "How many leads can I find a day?", a: `The free trial allows up to ${LIMITS.trial.leads} new leads a day, Pro ${LIMITS.starter.leads} and Max ${LIMITS.growth.leads}. These are maximums.` },
      { q: "Where do the leads come from?", a: "From public business information such as maps, listings and business websites." },
      { q: "Does MenCra guarantee customers?", a: "No. It finds and contacts businesses. Whether they buy depends on your offer and on them." },
    ],
  },

  {
    slug: "mencra-vs-part-time-marketing-assistant",
    category: "Product",
    title: "MenCra vs hiring a part-time marketing assistant: what each one does",
    metaTitle: "MenCra vs a Part-Time Marketing Assistant",
    keywords: ["marketing assistant vs AI", "AI marketing for small business", "hire marketing assistant", "MenCra"],
    description: "A fair comparison of an AI marketing team and a part-time human assistant: what each does well, what each cannot do, and when to use both.",
    date: D,
    cover: "dashboard",
    answer: "A part-time marketing assistant can use judgement, meet people and understand your market. MenCra does repeated work every day without waiting: finding leads, first messages, follow-ups, article drafts and website checks. For many small businesses the best answer is both: the software does the repeated work and a person decides what to say and to whom.",
    sections: [
      { id: "software", heading: "What MenCra does well", text: ["MenCra is software, so it is good at jobs that repeat."], list: ["Finds new leads on a daily, weekday or weekly schedule", "Sends first messages and follow-ups at the times you choose, and answers replies at any hour", "Drafts articles on your schedule and checks them before you see them", "Audits your website and lists what to fix", "Sends you a daily summary"] },
      { id: "person", heading: "What a person does better", text: ["A human assistant can do what software should not be trusted with."], list: ["Judge whether a lead is right for you", "Call someone, or meet them", "Write a message for a delicate situation", "Understand your market, your competitors and your local area", "Handle a complaint"] },
      { id: "not", heading: "What MenCra does not do", text: ["Knowing the limits makes the comparison honest."], list: ["It does not guarantee leads, sales or Google rankings.", "It does not post to social media for you: you post the drafts.", "It does not replace a person who talks to customers when a person is needed. It tells your team when one is."] },
      { id: "cost", heading: "Cost and time", links: [["MenCra pricing", "/pricing"]], text: [`MenCra costs $5 a month on Pro and $15 a month on Max after a free ${TRIAL_DAYS}-day trial. What a part-time assistant costs depends on your country, the hours and their skills, so work that number out for yourself and compare the tasks, not only the price.`] },
      { id: "both", heading: "Using both", text: ["A practical split: the software finds leads, sends the first message and drafts the articles. The person reads the replies that matter, approves the articles and handles the calls. The assistant spends the time on the work that needs a person."] },
    ],
    faq: [
      { q: "Can MenCra replace a marketing assistant?", a: "It can take over repeated tasks. It does not replace judgement, meetings or calls." },
      { q: "Do I have to approve what it does?", a: "Articles wait for your approval unless you turn on auto-publish. Automatic messaging stays off until you switch it on." },
    ],
  },

  {
    slug: "2-5-7-day-follow-up-method",
    category: "WhatsApp and email",
    title: "The 2-5-7 day follow-up method for WhatsApp and email",
    metaTitle: "The 2-5-7 Day Follow-Up Method",
    keywords: ["follow-up method", "WhatsApp follow-up", "email follow-up", "sales follow-up schedule", "2-5-7 follow-up"],
    description: "A simple follow-up schedule: write again after 2 days, then 5 days later, then 7 days after that. Why it works, what to say, and when to stop.",
    date: D,
    cover: "whatsapp",
    answer: "The 2-5-7 method is a follow-up schedule for people who did not answer your first message: write again after 2 days, then 5 days after that, then 7 days after that. Each message adds something new, the last one says you will stop, and anyone who says no is never contacted again. MenCra's Mr. WhatsApp uses this schedule.",
    sections: [
      { id: "why", heading: "Why follow up at all", text: ["Most people do not answer the first message. It is not a no. They were busy, or the message came at the wrong moment. A single polite follow-up reaches many of them. Three is the most you should send, because after that it becomes pressure."] },
      { id: "schedule", heading: "The schedule", text: ["Wait 2 days, then 5 more, then 7 more. Each wait starts from your previous message."], list: ["Day 0: the first message, short and specific.", "Day 2: a gentle reminder with one new detail.", "Day 7 (5 days after that): one question that is easy to answer.", "Day 14 (7 days after that): a polite last message saying you will not write again."] },
      { id: "say", heading: "What to say each time", text: ["Each follow-up should give the person a reason to answer, not just repeat the first message."], list: ["Follow-up 1: add one useful fact about their business.", "Follow-up 2: ask a yes or no question.", "Follow-up 3: say this is the last message and how to reach you if they change their mind."] },
      { id: "stop", heading: "When to stop", text: ["Stop when they answer, even if the answer is no. Stop when they ask you to stop. Stop after the third follow-up. Never write to someone who asked not to be contacted."] },
      { id: "mencra", heading: "How MenCra does it", links: [["Mr. WhatsApp", "/services/whatsapp"], ["Mr. Email", "/services/email"]], text: ["Mr. WhatsApp follows up after 2 days, then 5 days later, then 7 days after that, if there is no answer, inside your sending hours. Follow-ups do not count in the daily number of first messages. Mr. Email sends follow-ups on the days you set in its templates."] },
    ],
    faq: [
      { q: "How many follow-ups should I send?", a: "Three at most. After the third, stop." },
      { q: "Does a follow-up count in my daily limit?", a: "No. The daily number is how many new people are contacted for the first time." },
    ],
  },

  {
    slug: "roman-urdu-hinglish-whatsapp-templates",
    category: "WhatsApp and email",
    title: "Roman Urdu and Hinglish WhatsApp message templates for business",
    metaTitle: "Roman Urdu and Hinglish WhatsApp Templates",
    keywords: ["Roman Urdu WhatsApp message", "Hinglish WhatsApp message", "WhatsApp business templates", "WhatsApp message template"],
    description: "Short WhatsApp message templates in Roman Urdu and Hinglish for a first message, a follow-up and a meeting request. Copy, change and test them.",
    date: D,
    cover: "whatsapp",
    answer: "A good business WhatsApp message is short, says who you are, says why you are writing and asks one easy question. These templates are written in Roman Urdu and Hinglish for a first message, a follow-up and a meeting request. Change the words in brackets, test them on a few people first and stop when someone says no.",
    sections: [
      { id: "rules", heading: "Four rules for any template", text: ["Whatever the language, these four rules matter more than the words."], list: ["Say who you are and your business name in the first line.", "Say why you are writing in one sentence.", "Ask one question that can be answered with a word.", "Make it easy to say no."] },
      { id: "roman-urdu", heading: "Roman Urdu templates", text: ["Replace the words in brackets."], list: ["First message: Assalam o Alaikum [naam] sahab. Main [aapka naam] hoon, [business ka naam] se. Hum [kya karte hain] mein kaam karte hain. Kya main aapko is baare mein 2 minute mein bata sakta hoon?", "Follow-up: Assalam o Alaikum [naam] sahab, pichhle message ka follow-up hai. [ek nayi baat]. Kya aap ke liye yeh munasib waqt hai?", "Meeting: [naam] sahab, kya aap [din] ko [waqt] par 15 minute ki call ke liye free hain?", "Last message: Aap ko dobara tang nahi karunga. Agar kabhi zaroorat ho to isi number par likh dein. Shukriya."] },
      { id: "hinglish", heading: "Hinglish templates", text: ["The same four messages, in Hinglish."], list: ["First message: Namaste [naam] ji. Main [aapka naam] hoon, [business ka naam] se. Hum [kya karte hain] karte hain. Kya main aapko 2 minute mein iske baare mein bata sakta hoon?", "Follow-up: Namaste [naam] ji, pichhle message ka follow-up hai. [ek nayi baat]. Kya abhi baat karna theek rahega?", "Meeting: [naam] ji, kya aap [din] ko [time] par 15 minute ki call ke liye free hain?", "Last message: Main aapko dobara message nahi karunga. Agar kabhi zaroorat ho to isi number par likh dijiye. Dhanyavaad."] },
      { id: "mencra", heading: "How MenCra helps", links: [["Mr. WhatsApp", "/services/whatsapp"], ["Chat manager", "/faq"]], text: ["Mr. WhatsApp writes the first message from what your website says about your business and answers replies in the customer's language. Your chat manager in the dashboard understands English, Hinglish and Roman Urdu. Read a few real messages during the free trial and correct anything that does not sound like you."] },
    ],
    faq: [
      { q: "Can MenCra reply in Roman Urdu or Hinglish?", a: "The chat manager understands English, Hinglish and Roman Urdu. Mr. WhatsApp answers customers in the language they write in. Test it on a few chats in your own language during the free trial." },
      { q: "Should I use the same template for everyone?", a: "No. Change at least the person's name and one detail about their business, because identical messages look like spam." },
    ],
  },

  {
    slug: "website-audit-checklist-for-small-business",
    category: "Website health",
    title: "Free website audit checklist for small business owners",
    metaTitle: "Free Website Audit Checklist for Small Business",
    keywords: ["website audit checklist", "free website audit", "website SEO checklist", "small business website check", "Lighthouse"],
    description: "A free checklist you can follow today: links, titles, speed on a phone, security and what search engines can read. Plus what an automatic audit adds.",
    date: D,
    cover: "audit",
    answer: "A website audit is a check of your pages for broken links, missing titles, slow loading on a phone, security gaps and anything that stops search engines reading you. You can do the basics by hand with this checklist in under an hour. MenCra's Mr. Audit does it for up to 200 pages and tests 10 in real Chrome.",
    sections: [
      { id: "links", heading: "1. Links and pages", text: ["Click through your own site as a visitor would."], list: ["Open your main menu links and the links in your footer: none should show an error page.", "Search Google for site:yourdomain.com and see if the pages you expect appear.", "Check that your robots.txt file does not block pages you want found.", "Check that you have a sitemap and that it lists your real pages."] },
      { id: "titles", heading: "2. Titles and descriptions", text: ["Every page needs its own title and description."], list: ["Each page has a different title.", "Titles are short enough to show in search results.", "Each page has its own description of about one or two sentences.", "Each page has one main heading that says what the page is about."] },
      { id: "speed", heading: "3. Speed on a phone", text: ["Most visitors use a phone, often on a slow connection. Open your home page on your phone with Wi-Fi off, and test it with Google's PageSpeed Insights or Lighthouse in Chrome. Look at the biggest pictures first: they are the most common reason for a slow page."] },
      { id: "security", heading: "4. Security", text: ["Your site should open with https, and the padlock should not show a warning. Check that old addresses with http go to the https version."] },
      { id: "read", heading: "5. Can search engines and AI assistants read you?", text: ["Your important text should be in the page itself and not only inside pictures or loaded by a script. View the page source, or turn off JavaScript, and check that the main text is still there."] },
      { id: "mencra", heading: "What an automatic audit adds", links: [["Website audit tool", "/services/website-audit"]], shot: "audit", text: ["By hand you can check a few pages. Mr. Audit reads up to 200 pages for broken links, hidden pages, robots.txt, sitemap, titles, descriptions and security, then opens up to 10 in real Chrome for phone speed, errors, screenshots and Lighthouse results. The report lists each problem with how to fix it. It reports problems; it does not change your website."] },
    ],
    faq: [
      { q: "How long does a website audit take?", a: "By hand, the basics take under an hour. MenCra's audit usually takes 5 to 15 minutes, and you can leave the page while it runs." },
      { q: "Is a Lighthouse score enough?", a: "No. It is one measurement on one page. A full audit also reads many pages for links, titles, security and other problems." },
    ],
  },

  {
    slug: "whatsapp-marketing-for-clinics-consultants-local-services",
    category: "WhatsApp and email",
    title: "WhatsApp marketing for clinics, consultants and local services",
    metaTitle: "WhatsApp Marketing for Clinics and Consultants",
    keywords: ["WhatsApp marketing for clinics", "WhatsApp for consultants", "WhatsApp for local business", "WhatsApp appointment booking"],
    description: "How a clinic, a consultant and a local service can each use WhatsApp to answer questions, follow up and book appointments, and what to be careful about.",
    date: D,
    cover: "whatsapp",
    answer: "Clinics, consultants and local services all win or lose on how fast they answer a question and how well they follow up. WhatsApp suits all three because customers already use it. The jobs are the same: answer quickly, follow up politely, book the appointment and know when a person must step in. Be careful with health and personal information.",
    sections: [
      { id: "clinics", heading: "Clinics: answers and appointments", text: ["A clinic gets the same questions every day: what do you treat, where are you, when are you open, how do I book. Mr. WhatsApp can answer questions that your website already answers, and offer free times from Google Calendar for an appointment.", "Be careful: do not send or ask for medical details in an automatic chat. Hand anything medical to a person."], list: ["Opening hours, location and services from your website", "A free time offered from your calendar, and a reminder a day and an hour before", "A WhatsApp alert to your team when a person is needed"] },
      { id: "consultants", heading: "Consultants: the first conversation", text: ["A consultant sells trust. The first message should be short and specific, and the follow-up should add something useful. Use the 2-5-7 follow-up schedule and move interested people to a short call.", "Your Site Brain lets the messages speak about your actual services and not a template."], links: [["The 2-5-7 day follow-up method", "/blog/2-5-7-day-follow-up-method"]] },
      { id: "local", heading: "Local services: quotes and bookings", text: ["Customers of a local service want a price, a time and a yes. Mr. WhatsApp can answer common questions at any hour, and when the customer is ready it offers a time for a call."], list: ["Answers at night and on holidays", "Follow-up with people who asked for a quote and went quiet", "A summary in the evening of who wrote and who looks ready"] },
      { id: "careful", heading: "What to be careful about", text: ["Contact only people you have a lawful reason to contact, honour every request to stop and remember that WhatsApp can restrict a number that sends unwanted messages. MenCra's connection is not the official WhatsApp Business API."], links: [["Using WhatsApp safely", "/blog/whatsapp-marketing-without-getting-restricted"], ["Mr. WhatsApp", "/services/whatsapp"]] },
    ],
    faq: [
      { q: "Can MenCra book appointments?", a: "With Google Calendar connected it offers free times, books a Google Meet and sends reminders a day and an hour before." },
      { q: "Should an automatic chat handle medical questions?", a: "No. Let it answer questions about hours and services, and hand anything medical to a person." },
    ],
  },
];
