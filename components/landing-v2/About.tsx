import { Check } from "lucide-react";
import { Screenshot } from "./Screenshot";

/** How the team works together, the schedule, what stays in the owner's hands, and what it connects to. */
const FLOW = [
  ["Understand your business", "Mr. Brain learns your website, services, ideal customers and brand tone."],
  ["Research and find opportunities", "Mr. Keyword researches search topics while Mr. Leads discovers potential business customers."],
  ["Start customer conversations", "Mr. WhatsApp and Mr. Email contact suitable prospects using your settings."],
  ["Handle replies and meetings", "They answer incoming messages, follow up and help arrange meetings."],
  ["Prepare website content", "Mr. Writer, Mr. SEO and Mr. Image prepare and check content for review and publishing."],
  ["Monitor and report", "Mr. Audit checks website health and the team sends activity summaries."],
];
const SCHEDULE = [
  ["Lead finding", "Daily, weekdays or weekly"], ["Article writing", "Daily, weekdays or weekly"], ["Website audits", "Daily, weekdays or weekly"],
  ["WhatsApp replies", "Any time, day or night, while connected and running"], ["First messages", "Within your sending hours"],
  ["Follow-ups", "After 2 days, then 5 days later, then 7 days after that, if there is no reply"], ["Daily summary", "Evenings with WhatsApp activity, 8 pm by default"],
];
const CONTROL = [
  "Set daily, weekday or weekly schedules; pause or change them at any time", "Review, edit, approve or reject article drafts", "Take over a customer conversation and the assistant steps back",
  "Remove leads that should not be contacted", "Choose whether articles need approval or publish automatically", "Get a team alert when a person is needed, and read daily reports",
];
const TOOLS = ["Your website", "WhatsApp", "Gmail", "Google Calendar", "Google Search Console", "Google Analytics", "WordPress", "Website webhook"];

const wrap = "mx-auto w-full max-w-[1200px] px-6 max-[601px]:px-4";
const h2 = "ls-serif text-[46px] leading-[1.1] max-md:text-[31px]";

export function About() {
  return (
    <>
      <section className="bg-[#0f1b2d] py-24 max-md:py-14">
        <div className={wrap}>
          <h2 className={`${h2} max-w-[720px] text-white`}>From finding customers to managing your marketing. One connected team.</h2>
          <ol className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 max-md:mt-8">
            {FLOW.map(([t, b], i) => (
              <li key={t} className="border-t border-white/20 pt-5">
                <span className="ls-serif text-[30px] text-[#b3a5ff]">{i + 1}</span>
                <h3 className="mt-2 text-[19px] font-semibold text-white">{t}</h3>
                <p className="mt-2 text-[15px] leading-[1.6] text-[#c3cad8]">{b}</p>
              </li>
            ))}
          </ol>
          <p className="mt-10 text-[14px] text-[#98a2b8]">Some work runs on a schedule; other jobs run when you order them in the chat.</p>
        </div>
      </section>

      <section id="schedule" className={`${wrap} grid scroll-mt-[84px] gap-12 py-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] max-md:py-14`}>
        <div>
          <h2 className={`${h2} text-[#0f1b2d]`}>Set your schedule. Your team handles the routine.</h2>
          <p className="mt-4 text-[17px] leading-[1.6] text-[#4a5568]">Choose what your team should do, when it should work and how often. You can also just say it in the chat: &ldquo;write 2 articles every day at 9&rdquo;.</p>
        </div>
        <dl className="self-start overflow-hidden rounded-2xl border border-[#e7e3d8] bg-white">
          {SCHEDULE.map(([what, when]) => (
            <div key={what} className="grid gap-x-5 border-b border-[#f0ede4] px-5 py-4 last:border-b-0 sm:grid-cols-[150px_minmax(0,1fr)]">
              <dt className="text-[15px] font-semibold text-[#0f1b2d]">{what}</dt><dd className="text-[15px] leading-[1.5] text-[#4a5568]">{when}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="border-t border-[#e7e3d8] bg-white py-24 max-md:py-14">
        <div className={wrap}>
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <h2 className={`${h2} text-[#0f1b2d]`}>Automation without losing control.</h2>
              <p className="mt-4 text-[17px] leading-[1.6] text-[#4a5568]">MenCra handles the repetitive work. You stay in charge of the decisions that matter.</p>
            </div>
            <ul className="grid content-start gap-3">
              {CONTROL.map((c) => <li key={c} className="flex items-start gap-3 text-[16px] leading-[1.55] text-[#1f2937]"><Check size={19} className="mt-[3px] shrink-0 text-[#5b46d8]" aria-hidden />{c}</li>)}
            </ul>
          </div>
          <div className="mt-20 max-md:mt-12">
            <h2 className={`${h2} text-[#0f1b2d]`}>Your entire marketing workflow. One dashboard.</h2>
            <div className="mt-8"><Screenshot id="dashboard" /></div>
            <h3 className="mt-6 text-[18px] font-semibold text-[#0f1b2d]">Connect the tools your business already uses</h3>
            <ul className="mt-3 flex flex-wrap gap-2.5">
              {TOOLS.map((t) => <li key={t} className="rounded-full border border-[#e0dccf] bg-[#fbfaf7] px-4 py-2 text-[14.5px] font-medium text-[#0f1b2d]">{t}</li>)}
            </ul>
            <p className="mt-3 text-[14px] text-[#6b7280]">Every connection is optional and can be disconnected.</p>
          </div>
        </div>
      </section>
    </>
  );
}
