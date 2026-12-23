/** Blog articles 2 to 8. Same rules as lib/blog.ts: a direct answer first, nothing about MenCra that the product does not do, no invented
 *  numbers, customers, prices of other companies or results. Every fact that is not about MenCra is checked against the official page it is
 *  linked to under "sources" (checked 2026-12-22). Each section opens with a one or two sentence answer, so the heading can be quoted on its own.
 *  Not written yet because they need facts only the owner has: the comparison with other tools (needs checked facts about them) and
 *  "first customer results" (needs real customers). */
import type { Post } from "./blog";
import { MONTHLY, TRIAL_DAYS } from "./plan-limits";

const D = "2026-12-21";
const U = "2026-12-22";

const META_OPT_IN: [string, string] = ["Meta: getting opt-in for WhatsApp", "https://developers.facebook.com/docs/whatsapp/overview/getting-opt-in"];
const WA_POLICY: [string, string] = ["WhatsApp Business policy", "https://business.whatsapp.com/policy"];
const CAN_SPAM: [string, string] = ["FTC: CAN-SPAM Act compliance guide for business", "https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business"];

export const MORE_POSTS: Post[] = [
  {
    slug: "whatsapp-marketing-without-getting-restricted",
    category: "WhatsApp and email",
    title: "How to message new leads on WhatsApp without getting restricted",
    metaTitle: "WhatsApp Marketing Without Getting Restricted",
    keywords: ["WhatsApp marketing", "WhatsApp restricted number", "WhatsApp follow-up", "WhatsApp marketing automation", "WhatsApp opt-in", "WhatsApp business number banned"],
    description: "Seven habits that lower the risk of a WhatsApp restriction when you message new leads, a table of what to do and avoid, and what MenCra does by default.",
    date: D,
    updated: U,
    cover: "whatsapp",
    answer: "Nobody can promise that WhatsApp will never restrict a number. You lower the risk by messaging only people who have a reason to expect you, starting slowly, writing messages a person would write, stopping at the first no and never sending the same text to everyone. MenCra builds these habits into Mr. WhatsApp, but the final responsibility stays with you.",
    takeaways: [
      "WhatsApp restricts numbers that people block or report, and numbers that suddenly send many messages.",
      "Message only people with a reason to expect you, and name your business in the first line.",
      "Start slowly, send one message at a time, and stop at the first no.",
      "MenCra's Mr. WhatsApp does this by default, but no tool can promise that a number will never be restricted.",
    ],
    sections: [
      { id: "why", heading: "Why does WhatsApp restrict numbers?", text: [
        "WhatsApp can limit or close a number when many people block or report it, or when a new number suddenly sends a lot of messages. WhatsApp is built for conversations between people who know each other, so unwanted messages are the thing it works hardest against.",
        "Three situations cause most of the trouble:",
      ], list: ["A new number that sends dozens of messages on its first day.", "The same text sent to many people, especially with a link in it.", "People who did not expect the message and press Block or Report."] },
      { id: "optin", heading: "What does \"a reason to expect you\" mean?", text: [
        "It means the person asked, or has a clear business reason to hear from you. Meta's documentation for the official WhatsApp Business Platform says a business must get opt-in before it sends business-initiated messages outside the 24-hour customer-service window, and that the opt-in must make clear which business the person is hearing from.",
        "Those rules are written for the official Business API. MenCra links your own number with a QR code, which is a different connection, so read WhatsApp's current terms and the law in your country before you start, and ask a lawyer if you are not sure.",
      ], links: [["WhatsApp FAQ", "/faq"]] },
      { id: "habits", heading: "Seven habits that lower the risk", text: ["None of these is a guarantee. Together they make your number look like a real business talking to real people."], table: {
        caption: "Habits that lower the risk of a WhatsApp restriction",
        head: ["Habit", "Why it matters", "What MenCra does"],
        rows: [
          ["Message people who expect you", "Fewer blocks and reports", "You describe the customer you want, and every lead shows why it was chosen"],
          ["Start slowly on a new number", "A sudden burst looks like spam", "A new number starts with fewer messages and builds up"],
          ["One message at a time, with a pause", "Bursts look automated", "Messages go one at a time with a pause between them"],
          ["Only in normal hours", "Night-time messages annoy people", "Sending only happens inside the hours you set"],
          ["Short, specific first message", "People answer a person, not a broadcast", "The first message is written from what your website says about your business"],
          ["Never send the same text to everyone", "Identical messages are easy to spot", "Each message uses the person's business and a real reason"],
          ["Stop at the first no", "Blocks and reports cost the most", "Anyone who asks to stop is never messaged again"],
        ],
      } },
      { id: "first", heading: "How do you write a first message that does not look like spam?", text: [
        "Say who you are, why you are writing and ask one easy question, in three or four lines. Leave out links and capital letters in the first message, and give the person a simple way to say no.",
      ], table: {
        caption: "Two versions of the same first message (example names)",
        head: ["Looks like spam", "Looks like a person"],
        rows: [
          ["HELLO!!! BEST OFFER FOR YOUR BUSINESS, CLICK HERE NOW", "Hello Sara, I am Omar from Bright Dental Supplies. I saw that your clinic opened a second branch. Would it help if I sent you our price list?"],
          ["The same message to 500 numbers", "A message that names the person's business and one real reason"],
          ["No name, no reason, a link", "Your name, your business, one question, no link"],
        ],
      } },
      { id: "mencra", heading: "What does MenCra do by default?", links: [["Mr. WhatsApp", "/services/whatsapp"], ["WhatsApp FAQ", "/faq"]], text: ["Mr. WhatsApp follows these habits so that you do not have to remember them. Nothing is sent until you switch sending on."], list: [
        "A new number starts with fewer messages and builds up.",
        "Messages go one at a time, with a pause, inside the sending hours you set.",
        `Your plan has a monthly maximum for first messages, spread over the days: ${MONTHLY.starter.whatsappNew} on Pro and ${MONTHLY.growth.whatsappNew} on Max. Replies and follow-ups do not count.`,
        "Anyone who asks to stop is never messaged again.",
        "When you take over a chat, the assistant steps back.",
      ] },
      { id: "restricted", heading: "What should you do if your number is restricted?", text: ["Stop sending, read the message WhatsApp showed you and follow its steps to ask for a review. Use email for new leads while you wait."], list: [
        "Stop all sending from that number, including follow-ups.",
        "Read the exact message WhatsApp shows in the app.",
        "Follow the steps in the app to request a review, and wait for the answer.",
        "Reach new leads by email in the meantime.",
        "When you start again, begin slowly and review who you are messaging.",
      ] },
      { id: "limits", heading: "What can no tool do?", text: ["No tool can see inside WhatsApp's decisions. If your number is restricted, the messages stop until WhatsApp lifts it, and sometimes it does not. Do not use a number you cannot afford to lose as your only way of reaching customers, and keep another way to reach people, such as email."] },
    ],
    faq: [
      { q: "Is automated WhatsApp messaging allowed?", a: "WhatsApp limits unwanted and automated messages. Its business rules ask for consent, and the official Business API has its own rules. MenCra uses your own number linked with a QR code, so check WhatsApp's current terms before you start." },
      { q: "How many first messages can I send?", a: `WhatsApp does not publish a safe number. MenCra's maximum for first messages is ${MONTHLY.starter.whatsappNew} a month on Pro and ${MONTHLY.growth.whatsappNew} a month on Max, and a new number starts lower.` },
      { q: "Do replies count in the daily limit?", a: "No. The limit is for people contacted for the first time. Replies and follow-ups do not count." },
      { q: "What should I do if my number is restricted?", a: "Stop sending, read the message WhatsApp showed you and follow its steps to ask for a review. Switch to email for new leads in the meantime." },
      { q: "Can I use my personal number?", a: "It works, but it is a risk: if the number is restricted you lose it for personal use too. A separate business number is safer." },
      { q: "Does MenCra use the official WhatsApp Business API?", a: "No. It links your own WhatsApp number with a QR code, like WhatsApp Web." },
    ],
    sources: [META_OPT_IN, WA_POLICY],
  },

  {
    slug: "ai-lead-generation-for-small-business",
    category: "Leads",
    title: "AI lead generation for small business: a step-by-step guide",
    metaTitle: "AI Lead Generation for Small Business: Guide",
    keywords: ["AI lead generation", "lead generation for small business", "find customers online", "Google Maps leads", "lead list", "B2B lead generation"],
    description: "A step-by-step guide to AI lead generation for a small business: describe your buyer, search public sources, check each lead, remove the wrong ones and start a conversation.",
    date: D,
    updated: U,
    cover: "leads",
    answer: "AI lead generation means describing the customer you want and letting software search public business information, such as maps and listings, for matching companies. A good process has five steps: describe the buyer, search, check the reason for each lead, remove the wrong ones and start a conversation. MenCra's Mr. Leads does the search and explains each lead.",
    takeaways: [
      "The quality of a lead list depends on how well you describe your buyer.",
      "Public sources, such as maps, business listings and business websites, are enough to find matching companies.",
      "Read the reason for each lead before you trust the list, and remove the wrong ones.",
      "A lead is not a customer. Check the rules for contacting businesses where you and they are.",
    ],
    sections: [
      { id: "what", heading: "What is AI lead generation?", text: [
        "AI lead generation is software that finds businesses likely to buy from you, using the description of your ideal customer. Instead of buying a list, you describe the buyer in plain words and the software searches public information for matches, then explains why each one fits.",
        "It saves the slowest part of selling: the searching. It does not replace the part that needs a person, which is deciding who is worth a conversation.",
      ] },
      { id: "steps", heading: "What are the five steps?", text: ["Follow the same five steps whatever tool you use."], table: {
        caption: "The five steps of AI lead generation, and who does each one in MenCra",
        head: ["Step", "What happens", "Who does it"],
        rows: [
          ["1. Describe the buyer", "You write who they are: kind of business, city, size, problem you solve", "You, or Mr. Brain from your website"],
          ["2. Search public sources", "Maps, business listings and business websites are searched for matches", "Mr. Leads"],
          ["3. Read the reasons", "Each lead shows why it was chosen", "You"],
          ["4. Remove the wrong ones", "Leads you do not want contacted are removed", "You"],
          ["5. Start a conversation", "A short first message on WhatsApp or email, then follow-ups", "Mr. WhatsApp and Mr. Email"],
        ],
      } },
      { id: "step1", heading: "Step 1: How do you describe the customer you want?", text: [
        "Write who they are in plain words: the kind of business, the city, the size and what problem you solve for them. The more specific you are, the better the list.",
        "If you do not want to write it, MenCra's Mr. Brain can take the description from your own website. With neither, Mr. Leads asks you a question instead of guessing.",
      ], table: {
        caption: "A weak and a strong description of the same buyer (examples)",
        head: ["Weak", "Strong"],
        rows: [
          ["Small businesses", "Dental clinics with two to five dentists in Karachi that do not yet offer online booking"],
          ["Companies that need marketing", "Accounting firms in Dubai that serve small companies and have an out-of-date website"],
        ],
      }, links: [["How Mr. Brain learns your business", "/services/business-learning"]] },
      { id: "step2", heading: "Step 2: Where do the leads come from?", text: ["Mr. Leads searches public business information: maps, business listings and business websites. It does not use private lists or bought databases. Where a phone number, WhatsApp number or email address is public, it is added to the lead."], list: ["Duplicates are removed", "People who asked not to be contacted are left out", "One run finds at most 50 leads, and your plan has a daily maximum"], table: {
        caption: "Maximum of new leads: per month for Pro and Max, in total for the free trial",
        head: ["Free trial", "Pro", "Max"],
        rows: [[String(MONTHLY.trial.leads), MONTHLY.starter.leads.toLocaleString("en-US"), MONTHLY.growth.leads.toLocaleString("en-US")]],
      }, links: [["AI lead generation with Mr. Leads", "/services/lead-finding"]] },
      { id: "step3", heading: "Step 3: Why read the reason for each lead?", text: ["Every lead shows why it was chosen, so you can judge the match in seconds. Read a few before you trust the list. If the reasons are wrong, change your description and run again."], shot: "leads" },
      { id: "step4", heading: "Step 4: Which leads should you remove?", text: ["Remove any business you do not want contacted. New leads are approved by default, so this step is yours. A lead is not a customer: finding a business does not mean it will buy."] },
      { id: "step5", heading: "Step 5: How do you start the conversation?", text: ["Leads with WhatsApp can get a short first message from your own number. Leads with only an email address get an email from your Gmail. Replies and follow-ups come after that."], links: [["WhatsApp messaging", "/services/whatsapp"], ["Email follow-ups", "/services/email"], ["The 2-5-7 day follow-up method", "/blog/2-5-7-day-follow-up-method"]] },
      { id: "law", heading: "Is it legal to contact the leads you find?", text: [
        "It depends on the country and on the channel. Collecting public information is not the same as having permission to message, so check the rules where you and the business are.",
        "For email to people in the United States, the FTC's CAN-SPAM guide asks for a valid postal address in each commercial email and an easy way to opt out. Other countries have different rules, and WhatsApp has its own policies. Contact only people you have a lawful reason to contact.",
      ] },
    ],
    faq: [
      { q: "How many leads can I find?", a: `The free trial allows up to ${MONTHLY.trial.leads} new leads in its days, Pro ${MONTHLY.starter.leads.toLocaleString("en-US")} a month and Max ${MONTHLY.growth.leads.toLocaleString("en-US")} a month. These are maximums, and one run finds at most 50.` },
      { q: "Where do the leads come from?", a: "From public business information such as maps, listings and business websites." },
      { q: "Does MenCra guarantee customers?", a: "No. It finds and contacts businesses. Whether they buy depends on your offer and on them." },
      { q: "Can I choose which city or kind of business?", a: "Yes. You describe the buyer in plain words, including the place, or let Mr. Brain take the description from your website." },
      { q: "Will it contact leads on its own?", a: "Messaging stays off until you switch it on. Even then, you can remove any lead first." },
      { q: "Is this the same as buying a lead list?", a: "No. Nothing is bought. Leads are found from public information when you ask, and each one comes with the reason it was chosen." },
    ],
    sources: [CAN_SPAM],
  },

  {
    slug: "mencra-vs-part-time-marketing-assistant",
    category: "Product",
    title: "MenCra vs hiring a part-time marketing assistant: what each one does",
    metaTitle: "MenCra vs a Part-Time Marketing Assistant",
    keywords: ["marketing assistant vs AI", "AI marketing for small business", "hire marketing assistant", "AI vs human marketing", "MenCra"],
    description: "A fair, task-by-task comparison of an AI marketing team and a part-time human assistant: what each does well, what neither can do, and why many businesses use both.",
    date: D,
    updated: U,
    cover: "dashboard",
    answer: "A part-time marketing assistant can use judgement, meet people and understand your market. MenCra does repeated work every day without waiting: finding leads, first messages, follow-ups, article drafts and website checks. For many small businesses the best answer is both: the software does the repeated work and a person decides what to say and to whom.",
    takeaways: [
      "Software is better at work that repeats every day. A person is better at judgement, calls and delicate situations.",
      `MenCra costs $5 a month on Pro and $15 a month on Max after a free ${TRIAL_DAYS}-day trial.`,
      "Compare tasks, not only price: a person's cost depends on your country, the hours and their skills.",
      "A practical split: the software finds leads and drafts, the person decides and talks to people.",
    ],
    sections: [
      { id: "table", heading: "Task by task: who does what better?", text: ["The honest answer is that it depends on the task. This table shows where each one is strong."], table: {
        caption: "MenCra and a part-time marketing assistant, task by task",
        head: ["Task", "MenCra", "Part-time assistant"],
        rows: [
          ["Finding new leads every day", "Yes, on a daily, weekday or weekly schedule", "Possible, but it takes hours of searching"],
          ["Answering a customer at 2 am", "Yes, once switched on", "Only within working hours"],
          ["First messages and follow-ups", "At the times you set, with a pause between messages", "Yes, by hand"],
          ["Drafting articles on a schedule", "Yes, checked before you see it, and waiting for your approval", "Yes, slower"],
          ["Checking the website for problems", "Up to 200 pages, 10 in a real Chrome browser", "By hand, a few pages at a time"],
          ["Judging whether a lead suits you", "Shows the reason, you decide", "Yes"],
          ["Calling or meeting a customer", "No", "Yes"],
          ["A delicate message or a complaint", "No: it alerts your team", "Yes"],
          ["Knowing your local market", "Learns from your website only", "Yes"],
        ],
      } },
      { id: "software", heading: "What does MenCra do well?", text: ["MenCra is software, so it is good at jobs that repeat."], list: ["Finds new leads on a daily, weekday or weekly schedule", "Sends first messages and follow-ups at the times you choose, and answers replies at any hour", "Drafts articles on your schedule and checks them before you see them", "Audits your website and lists what to fix", "Sends you a daily summary"] },
      { id: "person", heading: "What does a person do better?", text: ["A human assistant can do what software should not be trusted with."], list: ["Judge whether a lead is right for you", "Call someone, or meet them", "Write a message for a delicate situation", "Understand your market, your competitors and your local area", "Handle a complaint"] },
      { id: "not", heading: "What does MenCra not do?", text: ["Knowing the limits makes the comparison honest."], list: ["It does not guarantee leads, sales or Google rankings.", "It does not post to social media for you: you post the drafts.", "It does not replace a person who talks to customers when a person is needed. It tells your team when one is."] },
      { id: "cost", heading: "How do you compare the cost?", links: [["MenCra pricing", "/pricing"]], text: [
        `MenCra costs $5 a month on Pro and $15 a month on Max after a free ${TRIAL_DAYS}-day trial. What a part-time assistant costs depends on your country, the hours and their skills, so work that number out for yourself.`,
        "Then compare the work, not only the price: list the tasks in the table above, mark which ones repeat every day, and count the hours they take now.",
      ] },
      { id: "both", heading: "Why do many businesses use both?", text: ["A practical split: the software finds leads, sends the first message and drafts the articles. The person reads the replies that matter, approves the articles and handles the calls. The assistant spends the time on the work that needs a person."] },
    ],
    faq: [
      { q: "Can MenCra replace a marketing assistant?", a: "It can take over repeated tasks. It does not replace judgement, meetings or calls." },
      { q: "Do I have to approve what it does?", a: "Articles wait for your approval unless you turn on auto-publish. Automatic messaging stays off until you switch it on." },
      { q: "How much does MenCra cost?", a: `The first ${TRIAL_DAYS} days are free with no card. After that Pro is $5 a month and Max is $15 a month.` },
      { q: "Does it work when I am asleep?", a: "Once switched on, it answers customers at any hour. New messages and follow-ups go only in the sending hours you set." },
      { q: "What if I want a person to take over a chat?", a: "You can take over any chat, and the assistant steps back. Your team also gets a WhatsApp alert when a person is needed." },
    ],
  },

  {
    slug: "2-5-7-day-follow-up-method",
    category: "WhatsApp and email",
    title: "The 2-5-7 day follow-up method for WhatsApp and email",
    metaTitle: "The 2-5-7 Day Follow-Up Method",
    keywords: ["follow-up method", "WhatsApp follow-up", "email follow-up", "sales follow-up schedule", "2-5-7 follow-up", "how many follow-ups"],
    description: "A simple follow-up schedule: write again after 2 days, then 5 days later, then 7 days after that. A day-by-day table, what to say each time and when to stop.",
    date: D,
    updated: U,
    cover: "whatsapp",
    answer: "The 2-5-7 method is a follow-up schedule for people who did not answer your first message: write again after 2 days, then 5 days after that, then 7 days after that. Each message adds something new, the last one says you will stop, and anyone who says no is never contacted again. MenCra's Mr. WhatsApp uses this schedule.",
    takeaways: [
      "Wait 2 days, then 5 more, then 7 more. Three follow-ups at most.",
      "Each message must add something new: a fact, an easy question, a polite goodbye.",
      "Stop at the first answer, even a no, and never write to someone who asked you to stop.",
      "For email, include your postal address and an easy way to opt out.",
    ],
    sections: [
      { id: "why", heading: "Why follow up at all?", text: ["Most people do not answer the first message. It is not a no. They were busy, or the message came at the wrong moment. A single polite follow-up reaches many of them. Three is the most you should send, because after that it becomes pressure."] },
      { id: "schedule", heading: "What is the 2-5-7 schedule, day by day?", text: ["Wait 2 days, then 5 more, then 7 more. Each wait starts from your previous message."], table: {
        caption: "The 2-5-7 follow-up schedule (example messages)",
        head: ["Message", "When", "Purpose", "Example"],
        rows: [
          ["First message", "Day 0", "Introduce yourself with one clear reason", "Hello Sara, I am Omar from Bright Dental Supplies. May I send you our price list?"],
          ["Follow-up 1", "Day 2 (2 days later)", "A gentle reminder with one new fact", "Hello Sara, following up on my message. We deliver to clinics in your area within two days."],
          ["Follow-up 2", "Day 7 (5 days after that)", "An easy yes-or-no question", "Would it be useful if I sent the list this week?"],
          ["Follow-up 3", "Day 14 (7 days after that)", "A polite last message", "I will not write again. If you ever need supplies, you can reach me on this number."],
        ],
      } },
      { id: "say", heading: "What should each follow-up say?", text: ["Each follow-up should give the person a reason to answer, not just repeat the first message."], list: ["Follow-up 1: add one useful fact about their business or yours.", "Follow-up 2: ask a question that can be answered with yes or no.", "Follow-up 3: say this is the last message and how to reach you if they change their mind."] },
      { id: "stop", heading: "When should you stop?", text: ["Stop when they answer, even if the answer is no. Stop when they ask you to stop. Stop after the third follow-up. Never write to someone who asked not to be contacted."] },
      { id: "channels", heading: "Does the schedule differ on WhatsApp and email?", text: ["The timing is the same. What changes is the format and the rules."], table: {
        caption: "WhatsApp and email compared for follow-ups",
        head: ["", "WhatsApp", "Email"],
        rows: [
          ["Length", "Two to four short lines", "A short subject and a few lines"],
          ["Tone", "Like a message from a person", "A little more formal"],
          ["Opt-out", "Stop at the first no", "An easy way to opt out in every email"],
          ["Rules to check", "WhatsApp's terms and policies", "Your country's email rules, such as a postal address in each commercial email in the United States"],
        ],
      } },
      { id: "mencra", heading: "How does MenCra do it?", links: [["Mr. WhatsApp", "/services/whatsapp"], ["Mr. Email", "/services/email"]], text: ["Mr. WhatsApp follows up after 2 days, then 5 days later, then 7 days after that, if there is no answer, inside your sending hours. Follow-ups do not count in the daily number of first messages. Mr. Email sends follow-ups on the days you set in its templates, and every email has an unsubscribe link."] },
    ],
    faq: [
      { q: "How many follow-ups should I send?", a: "Three at most. After the third, stop." },
      { q: "Does a follow-up count in my daily limit?", a: "No. The daily number is how many new people are contacted for the first time." },
      { q: "Should I follow up if they read my message and did not answer?", a: "Yes, once, politely. A read message is not a no." },
      { q: "What if they answer no?", a: "Thank them and stop. They are not contacted again." },
      { q: "Can I change the days?", a: "In Mr. Email you set the follow-up days in the templates. Mr. WhatsApp uses the 2-5-7 schedule." },
    ],
    sources: [CAN_SPAM],
  },

  {
    slug: "roman-urdu-hinglish-whatsapp-templates",
    category: "WhatsApp and email",
    title: "Roman Urdu and Hinglish WhatsApp message templates for business",
    metaTitle: "Roman Urdu and Hinglish WhatsApp Templates",
    keywords: ["Roman Urdu WhatsApp message", "Hinglish WhatsApp message", "WhatsApp business templates", "WhatsApp message template", "Roman Urdu business message"],
    description: "Copy-ready WhatsApp templates in Roman Urdu and Hinglish for a first message, a price question, a follow-up, a meeting and a reminder, with the English meaning of each.",
    date: D,
    updated: U,
    cover: "whatsapp",
    answer: "A good business WhatsApp message is short, says who you are, says why you are writing and asks one easy question. These templates are written in Roman Urdu and Hinglish for a first message, a price question, a follow-up, a meeting request and a reminder. Change the words in brackets, test them on a few people first and stop when someone says no.",
    takeaways: [
      "Say who you are, why you write and ask one easy question.",
      "Change at least the name and one detail, because identical messages look like spam.",
      "Match the language the customer writes in, and the level of respect they use.",
      "Test a template on a few people first.",
    ],
    sections: [
      { id: "rules", heading: "What four rules apply to every template?", text: ["Whatever the language, these four rules matter more than the words."], list: ["Say who you are and your business name in the first line.", "Say why you are writing in one sentence.", "Ask one question that can be answered with a word.", "Make it easy to say no."] },
      { id: "templates", heading: "What are the templates in Roman Urdu and Hinglish?", text: ["Replace the words in brackets. The last column says what the message means, so you can check it before you send it."], table: {
        caption: "Business WhatsApp templates in Roman Urdu and Hinglish",
        head: ["Message", "Roman Urdu", "Hinglish", "Meaning in English"],
        rows: [
          ["First message", "Assalam o Alaikum [naam] sahab. Main [aapka naam] hoon, [business ka naam] se. Hum [kya karte hain] mein kaam karte hain. Kya main aap ko is baare mein 2 minute mein bata sakta hoon?", "Namaste [naam] ji. Main [aapka naam] hoon, [business ka naam] se. Hum [kya karte hain] karte hain. Kya main aapko 2 minute mein iske baare mein bata sakta hoon?", "Greeting, who you are, what you do, a two-minute request"],
          ["Price question", "[Naam] sahab, [service] ki fees [raqam] se shuru hoti hain. Final raqam aap ki zaroorat par depend karti hai. Kya main aap se 2 sawal pooch sakta hoon?", "[Naam] ji, [service] ki fees [amount] se start hoti hai. Final amount aapki requirement par depend karta hai. Kya main 2 sawal pooch sakta hoon?", "A starting price, then a question to understand the need"],
          ["Follow-up", "Assalam o Alaikum [naam] sahab, pichhle message ka follow-up hai. [ek nayi baat]. Kya aap ke liye yeh munasib waqt hai?", "Namaste [naam] ji, pichhle message ka follow-up hai. [ek nayi baat]. Kya abhi baat karna theek rahega?", "A reminder with one new fact and an easy question"],
          ["Meeting", "[Naam] sahab, kya aap [din] ko [waqt] par 15 minute ki call ke liye free hain?", "[Naam] ji, kya aap [din] ko [time] par 15 minute ki call ke liye free hain?", "A specific time for a short call"],
          ["Reminder", "[Naam] sahab, yaad dihani: aap ki appointment [din] ko [waqt] par hai. Agar waqt badalna ho to bata dein.", "[Naam] ji, reminder: aapki appointment [din] ko [time] par hai. Time change karna ho to bata dijiye.", "An appointment reminder with a way to change it"],
          ["Last message", "Aap ko dobara tang nahi karunga. Agar kabhi zaroorat ho to isi number par likh dein. Shukriya.", "Main aapko dobara message nahi karunga. Agar kabhi zaroorat ho to isi number par likh dijiye. Dhanyavaad.", "A polite goodbye that leaves the door open"],
        ],
      } },
      { id: "style", heading: "How do you choose the right tone?", text: ["Use the respect the customer uses. If they write \"sahab\" or \"ji\", answer in the same way. Keep the message in the script and language they used: if a customer writes in Roman Urdu, do not answer in formal English."], list: ["Use their name once, at the start.", "Avoid capital letters and many exclamation marks.", "Do not put a link in the first message.", "Keep each message under four lines."] },
      { id: "test", heading: "How do you test a template?", text: ["Send it to a few people first and watch the replies. If nobody answers, shorten it or change the question. If someone is confused, change the sentence they did not understand."] },
      { id: "mencra", heading: "How does MenCra help?", links: [["Mr. WhatsApp", "/services/whatsapp"], ["Chat manager", "/faq"]], text: ["Mr. WhatsApp writes the first message from what your website says about your business and answers replies in the customer's language. Your chat manager in the dashboard understands English, Hinglish and Roman Urdu. Read a few real messages during the free trial and correct anything that does not sound like you."] },
    ],
    faq: [
      { q: "Can MenCra reply in Roman Urdu or Hinglish?", a: "The chat manager understands English, Hinglish and Roman Urdu. Mr. WhatsApp answers customers in the language they write in. Test it on a few chats in your own language during the free trial." },
      { q: "Should I use the same template for everyone?", a: "No. Change at least the person's name and one detail about their business, because identical messages look like spam." },
      { q: "Is Roman Urdu the same as Hinglish?", a: "No. Roman Urdu is Urdu written in English letters. Hinglish mixes Hindi and English, also in English letters. Many words are shared, but some are not." },
      { q: "Should I write in the Urdu or Hindi script instead?", a: "Write in the script your customer uses. Many people type in English letters on a phone, so Roman Urdu and Hinglish are common in business chats." },
    ],
  },

  {
    slug: "website-audit-checklist-for-small-business",
    category: "Website health",
    title: "Free website audit checklist for small business owners",
    metaTitle: "Free Website Audit Checklist for Small Business",
    keywords: ["website audit checklist", "free website audit", "website SEO checklist", "small business website check", "Lighthouse", "Core Web Vitals"],
    description: "A free website audit checklist you can follow today: links, titles, descriptions, speed on a phone with Google's Core Web Vitals numbers, security and what search engines can read.",
    date: D,
    updated: U,
    cover: "audit",
    answer: "A website audit is a check of your pages for broken links, missing titles, slow loading on a phone, security gaps and anything that stops search engines reading you. You can do the basics by hand with this checklist in under an hour. MenCra's Mr. Audit does it for up to 200 pages and tests 10 in real Chrome.",
    takeaways: [
      "Check links, titles and descriptions, speed on a phone, security and whether search engines can read your text.",
      "Google's \"good\" Core Web Vitals are: largest content under 2.5 seconds, interaction delay under 200 milliseconds and layout shift under 0.1.",
      "Titles and descriptions are cut by width, not by a fixed number of characters. Put the main point first.",
      "An automatic audit checks many more pages than you can by hand. It reports problems and does not change your website.",
    ],
    sections: [
      { id: "list", heading: "What should a website audit check?", text: ["Seven things cover most small-business websites."], table: {
        caption: "Website audit checklist",
        head: ["Check", "How to check it", "What good looks like"],
        rows: [
          ["Links", "Click your menu and footer links", "No page shows an error"],
          ["Indexing", "Search Google for site:yourdomain.com", "The pages you expect appear"],
          ["Titles", "Look at the browser tab of each page", "Each page has its own title that says what it is"],
          ["Descriptions", "View the page source and search for \"description\"", "Each page has its own one or two sentence summary"],
          ["Speed on a phone", "Test with PageSpeed Insights or Lighthouse", "Meets Google's Core Web Vitals numbers (below)"],
          ["Security", "Look at the padlock and try the http address", "https everywhere, and http goes to https"],
          ["Readable text", "Turn off JavaScript or view the page source", "Your main text is still there"],
        ],
      } },
      { id: "links", heading: "1. Links and pages", text: ["Click through your own site as a visitor would, and make sure search engines can find the same pages."], list: ["Open your main menu links and the links in your footer: none should show an error page.", "Search Google for site:yourdomain.com and see if the pages you expect appear.", "Check that your robots.txt file does not block pages you want found.", "Check that you have a sitemap and that it lists your real pages."] },
      { id: "titles", heading: "2. How long should a title and a description be?", text: [
        "There is no fixed length. Google cuts titles and descriptions to fit the width of the screen, so put the main point first and keep each one short. Google says it mainly builds the snippet from the content of the page, and uses the description when it describes the page better.",
        "Every page needs its own title and description, and one main heading that says what the page is about.",
      ], list: ["Each page has a different title.", "Titles are short enough to show in search results.", "Each page has its own description of about one or two sentences.", "Each page has one main heading."] },
      { id: "speed", heading: "3. What speed does Google call good?", text: [
        "Google's Core Web Vitals call a page good when its main content shows in 2.5 seconds or less, when it reacts to a tap or click within 200 milliseconds and when its layout moves by no more than 0.1. These are measured on real visitors, at the 75th percentile.",
        "Most visitors use a phone, often on a slow connection. Open your home page on your phone with Wi-Fi off, and test it with PageSpeed Insights or Lighthouse in Chrome. Look at the biggest pictures first: they are the most common reason for a slow page.",
      ], table: {
        caption: "Google's Core Web Vitals thresholds",
        head: ["Measure", "What it means", "Good", "Poor"],
        rows: [
          ["Largest Contentful Paint (LCP)", "How fast the main content appears", "2.5 seconds or less", "More than 4 seconds"],
          ["Interaction to Next Paint (INP)", "How fast the page reacts to a tap or click", "200 milliseconds or less", "More than 500 milliseconds"],
          ["Cumulative Layout Shift (CLS)", "How much the page jumps around while loading", "0.1 or less", "More than 0.25"],
        ],
      } },
      { id: "security", heading: "4. Is your website secure?", text: ["Your site should open with https, and the padlock should not show a warning. Check that old addresses with http go to the https version."] },
      { id: "read", heading: "5. Can search engines and AI assistants read you?", text: ["Your important text should be in the page itself and not only inside pictures or loaded by a script. View the page source, or turn off JavaScript, and check that the main text is still there."] },
      { id: "mencra", heading: "What does an automatic audit add?", links: [["Website audit tool", "/services/website-audit"]], shot: "audit", text: ["By hand you can check a few pages. Mr. Audit reads up to 200 pages for broken links, hidden pages, robots.txt, sitemap, titles, descriptions and security, then opens up to 10 in real Chrome for phone speed, errors, screenshots and Lighthouse results. The report lists each problem with how to fix it. It reports problems; it does not change your website."] },
    ],
    faq: [
      { q: "How long does a website audit take?", a: "By hand, the basics take under an hour. MenCra's audit usually takes 5 to 15 minutes, and you can leave the page while it runs." },
      { q: "Is a Lighthouse score enough?", a: "No. It is one measurement on one page. A full audit also reads many pages for links, titles, security and other problems." },
      { q: "How long should a title be?", a: "Google gives no fixed length. It cuts titles to fit the screen width, so put the main point first and keep it short." },
      { q: "How often should I audit my website?", a: "After any big change, and regularly in between. In MenCra the audit can repeat on a schedule." },
      { q: "Will the audit change my website?", a: "No. It reports problems and how to fix them. You or your developer make the changes." },
    ],
    sources: [
      ["web.dev: Web Vitals", "https://web.dev/articles/vitals"],
      ["Google Search Central: title links", "https://developers.google.com/search/docs/appearance/title-link"],
      ["Google Search Central: snippets", "https://developers.google.com/search/docs/appearance/snippet"],
      ["PageSpeed Insights", "https://pagespeed.web.dev/"],
    ],
  },

  {
    slug: "whatsapp-marketing-for-clinics-consultants-local-services",
    category: "WhatsApp and email",
    title: "WhatsApp marketing for clinics, consultants and local services",
    metaTitle: "WhatsApp Marketing for Clinics and Consultants",
    keywords: ["WhatsApp marketing for clinics", "WhatsApp for consultants", "WhatsApp for local business", "WhatsApp appointment booking", "WhatsApp for small business"],
    description: "How a clinic, a consultant and a local service can each use WhatsApp to answer questions, follow up and book appointments, what to automate, and what to hand to a person.",
    date: D,
    updated: U,
    cover: "whatsapp",
    answer: "Clinics, consultants and local services all win or lose on how fast they answer a question and how well they follow up. WhatsApp suits all three because customers already use it. The jobs are the same: answer quickly, follow up politely, book the appointment and know when a person must step in. Be careful with health and personal information.",
    takeaways: [
      "Answer common questions fast, follow up politely and book the appointment.",
      "Automate what your website already answers. Hand medical, legal and complaint questions to a person.",
      "With Google Calendar connected, MenCra offers free times, books a Google Meet and sends reminders a day and an hour before.",
      "Contact only people you have a lawful reason to contact, and honour every request to stop.",
    ],
    sections: [
      { id: "table", heading: "What should each kind of business automate?", text: ["The table shows what suits software and what should always go to a person."], table: {
        caption: "WhatsApp: what to automate and what to hand to a person",
        head: ["Business", "Questions people ask", "Good to automate", "Hand to a person"],
        rows: [
          ["Clinic", "What do you treat, where are you, when are you open, how do I book", "Hours, location, services, free appointment times, reminders", "Anything medical, test results, complaints"],
          ["Consultant", "What exactly do you do, how much, can we talk", "A short first message, follow-ups, a link to book a call", "The first real conversation, pricing negotiation"],
          ["Local service", "Can you come, how much, when", "Common questions at night, follow-up after a quote, a time for a call", "Special jobs, disputes, last-minute changes"],
        ],
      } },
      { id: "clinics", heading: "How can a clinic use WhatsApp?", text: ["A clinic gets the same questions every day: what do you treat, where are you, when are you open, how do I book. Mr. WhatsApp can answer questions that your website already answers, and offer free times from Google Calendar for an appointment.", "Be careful: do not send or ask for medical details in an automatic chat. Hand anything medical to a person."], list: ["Opening hours, location and services from your website", "A free time offered from your calendar, and a reminder a day and an hour before", "A WhatsApp alert to your team when a person is needed"] },
      { id: "consultants", heading: "How can a consultant use WhatsApp?", text: ["A consultant sells trust. The first message should be short and specific, and the follow-up should add something useful. Use the 2-5-7 follow-up schedule and move interested people to a short call.", "Your Site Brain lets the messages speak about your actual services and not a template."], links: [["The 2-5-7 day follow-up method", "/blog/2-5-7-day-follow-up-method"]] },
      { id: "local", heading: "How can a local service use WhatsApp?", text: ["Customers of a local service want a price, a time and a yes. Mr. WhatsApp can answer common questions at any hour, and when the customer is ready it offers a time for a call."], list: ["Answers at night and on holidays", "Follow-up with people who asked for a quote and went quiet", "A summary in the evening of who wrote and who looks ready"] },
      { id: "careful", heading: "What should you be careful about?", text: ["Contact only people you have a lawful reason to contact, honour every request to stop and remember that WhatsApp can restrict a number that sends unwanted messages. MenCra's connection is not the official WhatsApp Business API, so read WhatsApp's current terms."], links: [["Using WhatsApp safely", "/blog/whatsapp-marketing-without-getting-restricted"], ["Mr. WhatsApp", "/services/whatsapp"]] },
    ],
    faq: [
      { q: "Can MenCra book appointments?", a: "With Google Calendar connected it offers free times, books a Google Meet and sends reminders a day and an hour before." },
      { q: "Should an automatic chat handle medical questions?", a: "No. Let it answer questions about hours and services, and hand anything medical to a person." },
      { q: "What happens when a person is needed?", a: "Your team gets a WhatsApp alert and the assistant steps back while you handle the chat." },
      { q: "Does it reply at night?", a: "Once switched on, it answers customers at any hour. New messages and follow-ups go only in your sending hours." },
      { q: "Is it the official WhatsApp Business API?", a: "No. MenCra links your own number with a QR code, so read WhatsApp's current terms before you start." },
    ],
    sources: [META_OPT_IN, WA_POLICY],
  },
];
