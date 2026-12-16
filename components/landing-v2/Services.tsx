import { Users, MessageCircle, Mail, PenLine, Gauge, MessageSquare, Check, type LucideIcon } from "lucide-react";

/** The services, one at a time: a plain name, what it does, what you get, and a small picture of it. A visitor who only reads
 *  the six headings already knows what is sold. Every line describes something that works today; the pictures are examples. */
type Row = { tag?: string; text: string };
type Service = { id: string; icon: LucideIcon; name: string; title: string; body: string; get: string[]; panel: { title: string; rows: Row[] } };

export const SERVICES: Service[] = [
  { id: "leads", icon: Users, name: "Lead finding", title: "Get a list of businesses to sell to, every day", body: "Tell it who your ideal customer is. It searches public business information and brings matching businesses with their contact details.",
    get: ["The reason each business was chosen", "Phone, WhatsApp or email where one is public", "You approve who gets contacted"],
    panel: { title: "Today's leads", rows: [{ text: "A dental clinic in your city", tag: "WhatsApp" }, { text: "An accounting firm nearby", tag: "Email" }, { text: "A training company", tag: "WhatsApp" }] } },
  { id: "whatsapp", icon: MessageCircle, name: "WhatsApp messaging", title: "Start conversations from your own number", body: "Approved leads get a short first message. If they stay quiet it follows up, and when they answer it replies in their language.",
    get: ["Follow-ups after 48 hours, 5 days and 7 days", "Meeting times from your Google Calendar", "A person is told when it cannot answer"],
    panel: { title: "Conversation", rows: [{ text: "Hello, this is Ali from your company…", tag: "Sent" }, { text: "Yes, tell me more about the price", tag: "Reply" }, { text: "Would Tuesday at 11 work for a call?", tag: "Sent" }] } },
  { id: "email", icon: Mail, name: "Email messaging", title: "Email the leads who are not on WhatsApp", body: "Connect your Gmail and first emails go from your own address, with follow-ups and an unsubscribe link.",
    get: ["Ready templates, or write your own", "Replies collected in one inbox", "Unsubscribed addresses are never emailed again"],
    panel: { title: "Email activity", rows: [{ text: "First email to an accounting firm", tag: "Sent" }, { text: "Follow-up due tomorrow", tag: "Planned" }, { text: "One reply needs your answer", tag: "Reply" }] } },
  { id: "content", icon: PenLine, name: "Articles and keywords", title: "Publish articles people are searching for", body: "It picks topics from real search data, writes a draft in your tone with links to your pages, and publishes it when you approve.",
    get: ["Measured search numbers kept apart from AI ideas", "A quality check before you see a draft", "Publishing to WordPress or a webhook"],
    panel: { title: "Article", rows: [{ text: "Topic chosen from search data", tag: "Done" }, { text: "Draft written and checked", tag: "Done" }, { text: "Waiting for your approval", tag: "You" }] } },
  { id: "audit", icon: Gauge, name: "Website audit", title: "Know what is wrong with your website", body: "It reads your pages, tests speed in a real browser and lists each problem with how to fix it, plus better titles and descriptions.",
    get: ["Broken links and search problems", "Speed on a phone, measured", "AI-written page titles you can copy"],
    panel: { title: "Audit report", rows: [{ text: "A link that leads nowhere", tag: "Error" }, { text: "Home page is slow on phones", tag: "Warning" }, { text: "3 pages share one title", tag: "Warning" }] } },
  { id: "chat", icon: MessageSquare, name: "Chat manager", title: "Ask for work in your own words", body: "Type in English, Hinglish or Roman Urdu. It starts the right job, or answers from your own data about leads, messages and your website.",
    get: ["No menus to learn", "Answers from your real records", "A daily report of what was done"],
    panel: { title: "Chat", rows: [{ text: "“Aaj kitne leads aaye?”", tag: "You" }, { text: "Answer read from your leads list", tag: "MenCra" }, { text: "“Meri site slow kyun hai?”", tag: "You" }] } },
];

export function Services() {
  return (
    <section id="features" aria-labelledby="services-h" className="mx-auto w-full max-w-[1200px] scroll-mt-[84px] px-6 py-20 max-[601px]:px-4 max-md:py-12">
      <div className="mx-auto max-w-[720px] text-center">
        <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#5a48d8]">Our services</p>
        <h2 id="services-h" className="lv-h2 mt-3">Six things MenCra does for your business</h2>
        <p className="lv-sub mt-4">Use all six, or switch on only the ones you need.</p>
      </div>

      <nav aria-label="Services" className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
        {SERVICES.map((s) => (
          <a key={s.id} href={`/#${s.id}`} className="flex flex-col items-center gap-2.5 rounded-2xl border border-[#e5e5ea] bg-white px-3 py-4 text-center text-[14px] font-semibold leading-[1.3] text-[#111114] transition-colors hover:border-[#6a5af0] hover:bg-[#faf9ff]">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#efecff] text-[#5a48d8]"><s.icon size={21} aria-hidden /></span>{s.name}
          </a>
        ))}
      </nav>

      <div className="mt-16 grid gap-20 max-md:mt-10 max-md:gap-12">
        {SERVICES.map((s, i) => (
          <article key={s.id} id={s.id} className="grid scroll-mt-[96px] items-center gap-10 lg:grid-cols-2 lg:gap-16 max-md:gap-6">
            <div className={i % 2 ? "lg:order-2" : ""}>
              <p className="flex items-center gap-2 text-[14px] font-semibold text-[#5a48d8]"><s.icon size={17} aria-hidden />{s.name}</p>
              <h3 className="mt-3 text-[30px] font-semibold leading-[1.2] tracking-[-0.015em] text-[#0b0b10] max-md:text-[23px]">{s.title}</h3>
              <p className="mt-4 text-[16px] leading-[1.65] text-[#3f3f47]">{s.body}</p>
              <ul className="mt-5 grid gap-2.5">
                {s.get.map((g) => <li key={g} className="flex items-start gap-2.5 text-[15px] text-[#27272e]"><Check size={18} className="mt-[2px] shrink-0 text-[#5a48d8]" aria-hidden />{g}</li>)}
              </ul>
            </div>
            <div className="rounded-[28px] bg-[linear-gradient(160deg,#f1efff_0%,#e9edff_100%)] p-8 max-md:p-4">
              <div className="rounded-2xl bg-white p-4 shadow-[0_24px_50px_-28px_rgba(60,45,160,0.45)]">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-[14px] font-semibold text-[#111114]">{s.panel.title}</p>
                  <span className="rounded-full bg-[#f4f4f5] px-2 py-0.5 text-[11px] font-medium text-[#5d646d]">Example</span>
                </div>
                <ul className="grid gap-2.5">
                  {s.panel.rows.map((r) => (
                    <li key={r.text} className="flex items-center justify-between gap-3 rounded-xl border border-[#ececf0] px-3.5 py-3 text-[14px] text-[#27272e]">
                      <span className="min-w-0">{r.text}</span>
                      <span className="shrink-0 rounded-full bg-[#efecff] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#4a3ac4]">{r.tag}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
