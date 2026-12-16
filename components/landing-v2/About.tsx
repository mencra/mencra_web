import Link from "next/link";

/** How it starts, what then runs by itself, what the owner receives and what can be connected. */
const STEPS = [
  ["Enter your website", "The team reads it and learns what you sell. No sign-up is needed to begin."],
  ["Connect and set rules", "Link WhatsApp or Gmail, describe your ideal customer, pick the days and sending hours."],
  ["Switch it on", "It works on your schedule. You step in only when you are needed."],
];
const RUNS = [
  ["Leads", "Finds businesses that match your customer and adds them to your list.", "On your schedule"],
  ["First messages", "Sends a short first message on WhatsApp, or an email to leads who are not on WhatsApp.", "Inside your sending hours"],
  ["Conversations", "Answers customers who write on WhatsApp, in their language. Email replies can be answered too.", "Any time, day or night"],
  ["Follow-ups", "Writes again after 2 days, then 5 days later, then 7 days after that, if there is no answer.", "Inside your sending hours"],
  ["Meetings", "Offers free times from Google Calendar, books a Google Meet and sends reminders.", "During the conversation"],
  ["Articles", "Picks topics, writes and checks them. Publishes only after your approval, unless you turn on auto-publish.", "On your schedule"],
  ["Website audit", "Checks your website and lists the problems.", "Weekly, or on your schedule"],
  ["Daily summary", "Sends what happened today and what needs you.", "Every evening there is activity"],
];
const SUMMARY = ["How many people wrote and how many were answered", "Which leads look ready", "Which calls are booked, and which are tomorrow", "Who was passed to a person", "Who asked to stop"];
const CONNECT = [
  ["Your website", "The team reads it and learns your business"], ["WhatsApp", "Messages, replies, alerts and the daily summary"],
  ["Gmail", "Sends emails from your own address"], ["Google Calendar", "Finds free times and books Google Meet calls"],
  ["Search Console and Analytics", "Your real search and visitor numbers, for better topics"], ["WordPress or a webhook", "Publishes approved articles"],
];
const ALSO = [
  ["Chat manager", "Ask for work or ask questions in English, Hinglish or Roman Urdu."],
  ["Schedules and Autopilot", "Daily, weekdays or weekly. Or say it: “write 2 articles every day at 9”."],
  ["Approvals", "Read, edit, approve or reject articles before they go out."],
  ["Team memory and reports", "Edit what the team knows about you, and read what was done each day."],
];

const wrap = "mx-auto w-full max-w-[1200px] px-6 max-[601px]:px-4";

export function About() {
  return (
    <>
      <section id="how" className="scroll-mt-[84px] border-y border-[#e5e5ea] bg-[#f7f7f9] py-20 max-md:py-12">
        <div className={wrap}>
          <h2 className="lv-h2">How it works</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {STEPS.map(([title, body], i) => (
              <li key={title} className="border-t-2 border-[#4a3ac4] pt-4">
                <h3 className="text-[18px] font-semibold text-[#111114]">{i + 1}. {title}</h3>
                <p className="mt-2 text-[15px] leading-[1.6] text-[#3f3f47]">{body}</p>
              </li>
            ))}
          </ol>

          <h3 className="mt-14 text-[26px] font-semibold text-[#0b0b10] max-md:mt-10 max-md:text-[21px]">What runs by itself</h3>
          <dl className="mt-5 overflow-hidden rounded-xl border border-[#dcdce2] bg-white">
            {RUNS.map(([work, what, when]) => (
              <div key={work} className="grid gap-x-6 gap-y-1 border-b border-[#ececf0] px-5 py-4 last:border-b-0 md:grid-cols-[170px_minmax(0,1fr)_220px]">
                <dt className="text-[15px] font-semibold text-[#111114]">{work}</dt>
                <dd className="text-[15px] leading-[1.55] text-[#3f3f47]">{what}</dd>
                <dd className="text-[14px] font-medium text-[#4a3ac4] md:text-right">{when}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-14 grid gap-12 max-md:mt-10 lg:grid-cols-2">
            <div>
              <h3 className="text-[22px] font-semibold text-[#0b0b10]">Your evening summary</h3>
              <p className="mt-2 text-[15px] leading-[1.6] text-[#3f3f47]">At 8 pm by default, your team numbers get a WhatsApp summary:</p>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] text-[#27272e]">{SUMMARY.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
            <div>
              <h3 className="text-[22px] font-semibold text-[#0b0b10]">What you can connect</h3>
              <dl className="mt-2">
                {CONNECT.map(([what, use]) => (
                  <div key={what} className="border-b border-[#e0e0e6] py-2.5 last:border-b-0">
                    <dt className="text-[15px] font-semibold text-[#111114]">{what}</dt><dd className="text-[14.5px] text-[#4b4b53]">{use}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-2 text-[14px] text-[#5d646d]">Every connection is optional and can be disconnected. See our <Link href="/privacy" className="font-semibold text-[#4a3ac4] hover:underline">Privacy Policy</Link>.</p>
            </div>
          </div>

          <h3 className="mt-14 text-[22px] font-semibold text-[#0b0b10] max-md:mt-10">Also included</h3>
          <dl className="mt-4 grid gap-x-10 gap-y-5 sm:grid-cols-2">
            {ALSO.map(([t, b]) => <div key={t}><dt className="text-[15px] font-semibold text-[#111114]">{t}</dt><dd className="mt-1 text-[15px] leading-[1.55] text-[#4b4b53]">{b}</dd></div>)}
          </dl>
        </div>
      </section>
    </>
  );
}
