import { Image as ImageIcon, Check, Plus, ShieldCheck, Hand, ClipboardCheck, Trash2, CalendarClock, BellRing } from "lucide-react";
import { SCREENS } from "@/lib/screens";
import { AGENT_ART } from "./agentIcons";
import { AuthLink } from "./AuthLink";
import { PLANS } from "@/lib/plans";
import { MONTHLY } from "@/lib/plan-limits";

/** The bento of daily jobs, the schedule, the product itself, the plain facts, the connections and what stays in the owner's hands. */
const POINTS: [string, string][] = [
  ["Researches the topic", "Picks topics from your site and search research, and avoids repeating one."],
  ["Writes in your tone", "Links to your own pages."],
  ["Checks the draft", "Quality checks, plus more than 20 SEO checks when you order it in chat."],
  ["Makes the pictures", "Article images with chat orders. Web Stories and social drafts are coming soon."],
  ["Waits for your approval", "Publishes to WordPress or a webhook when you say so."],
];

function Who({ id, name }: { id: string; name: string }) {
  return <p className="flex items-center gap-2 text-[13px] font-semibold text-[var(--mk-muted)]"><img src={`/agents/${id}-c.svg`} alt="" aria-hidden loading="lazy" className="h-8 w-8 rounded-full bg-[var(--mk-card)] object-cover object-top" />{name}</p>;
}
function Cell({ id, who, title, body, children }: { id: string; who: string; title: string; body: string; children: React.ReactNode }) {
  return (
    <article className="mk-card flex flex-col justify-between gap-6 overflow-hidden p-7 max-md:p-5">
      <div className="min-h-0">{children}</div>
      <div><Who id={id} name={who} /><h3 className="mt-3 text-[17px] font-bold">{title}</h3><p className="mt-2 text-[16px] leading-[1.55] text-[var(--mk-muted)]">{body}</p></div>
    </article>
  );
}
const Line = ({ a, b, tag }: { a: string; b: string; tag: string }) => (
  <div className="mb-2 flex items-center justify-between gap-3 rounded-[10px] border border-[var(--mk-line)] bg-[var(--mk-inset)] px-4 py-3">
    <span className="min-w-0"><b className="block text-[13.5px]">{a}</b><span className="block text-[12.5px] text-[var(--mk-muted)]">{b}</span></span>
    <span className="shrink-0 rounded-full bg-[#1d3a27] px-2.5 py-1 text-[11.5px] font-semibold text-[#6ee79b]">{tag}</span>
  </div>
);
const Example = () => <p className="text-right text-[11.5px] text-[var(--mk-muted)]">Example</p>;
/** A picture area. It shows the screenshot listed in lib/screens.ts, or stays an empty frame until there is a sharp one. */
const Shot = ({ id, className = "" }: { id: string; className?: string }) => {
  const s = SCREENS[id];
  if (s) return <img src={s.src} width={s.width} height={s.height} alt={s.alt} loading="lazy" className={`block h-auto w-full rounded-[10px] ${className}`} />;
  return (
    <div data-image-slot={id} className={`grid aspect-video w-full place-items-center rounded-[14px] border border-dashed border-[var(--mk-line)] bg-[var(--mk-soft)] text-[var(--mk-muted)] ${className}`}>
      <ImageIcon size={34} strokeWidth={1.4} aria-hidden />
    </div>
  );
};

const SCHEDULE = [
  ["Lead finding, articles, audits", "Daily, weekdays or weekly"], ["WhatsApp replies", "Any time, day or night, while connected and running"],
  ["First messages", "Within your sending hours"], ["Follow-ups", "After 2 days, then 5 days later, then 7 days after that, if there is no reply"], ["Daily summary", "Evenings with WhatsApp activity, 8 pm by default"],
];
const FACTS = [["Your team", "9", "AI agents, each with one job"], ["Always on", "24/7", "WhatsApp replies while connected"], [`On ${PLANS.starter.name}, up to`, `${MONTHLY.starter.leads.toLocaleString("en-US")}`, "new leads a month"], ["Plans from", `$${PLANS.starter.price}`, "a month, after a 7-day free trial"]];
const TOOLS = ["Your website", "WhatsApp", "Gmail", "Google Calendar", "Search Console", "Google Analytics", "WordPress", "Webhook"];
const CONTROL = [
  { icon: CalendarClock, t: "Your schedule", b: "Set daily, weekday or weekly schedules; pause or change them any time." },
  { icon: ClipboardCheck, t: "Your approval", b: "Review, edit, approve or reject article drafts before they go out." },
  { icon: Hand, t: "Take over any chat", b: "Step into a customer conversation and the assistant steps back." },
  { icon: Trash2, t: "Remove any lead", b: "Take out anyone who should not be contacted." },
  { icon: ShieldCheck, t: "Stop means stop", b: "Anyone who asks to stop or unsubscribes is not messaged again." },
  { icon: BellRing, t: "Know when you are needed", b: "Your team gets an alert when a person is needed, and a daily report." },
];

export function About() {
  return (
    <>
      <section id="how" className="mk-sec scroll-mt-[76px] border-t border-[var(--mk-line)]">
        <div className="mk-wrap">
          <h2 className="mk-h2">Set the schedule. <span className="text-[var(--mk-accent)]">They do the work.</span></h2>
          <p className="mt-4 max-w-[730px] text-[18px] leading-[1.55] text-[var(--mk-muted)]">More conversations, fresher content, a healthier website. Your agents work on your schedule and inside your rules.</p>

          <article className="mk-card mt-10 grid gap-8 overflow-hidden p-7 lg:grid-cols-[minmax(0,1fr)_360px] max-md:p-5">
            <div className="flex flex-col justify-between gap-6">
              <Shot id="articles" className="max-w-[640px]" />
              <div><Who id="articles" name="Mr. Writer" /><h3 className="mt-3 text-[17px] font-bold">SEO articles</h3><p className="mt-2 max-w-[420px] text-[16px] leading-[1.55] text-[var(--mk-muted)]">Researches, writes and checks articles, then sends each draft to you.</p></div>
            </div>
            <div className="flex flex-col gap-2">
              {POINTS.map(([t, b], i) => (
                <details key={t} open={i === 0} className="group rounded-[12px] bg-[var(--mk-inset)] px-4 py-3">
                  <summary className="flex min-h-8 cursor-pointer list-none items-center gap-3 text-[14px] font-semibold"><Plus size={16} aria-hidden className="shrink-0 transition-transform group-open:rotate-45" />{t}</summary>
                  <p className="pl-7 pt-1 text-[14px] leading-[1.55] text-[var(--mk-muted)]">{b}</p>
                </details>
              ))}
            </div>
          </article>

          <div className="mt-3 grid gap-3 lg:grid-cols-3">
            <Cell id="keyword-research" who="Mr. Keyword" title="Keyword research" body="Shows where each keyword came from, and never invents search numbers."><Shot id="keyword-research" /></Cell>
            <Cell id="website-audit" who="Mr. Audit" title="Website audit" body="Tests your pages in a real Chrome browser and says how to fix each problem.">
              <Line a="Broken link" b="A page links nowhere" tag="Error" /><Line a="Slow on phones" b="The main picture loads late" tag="Fix listed" /><Line a="Repeated title" b="Several pages share one" tag="Fix listed" /><Example />
            </Cell>
            <Cell id="lead-finding" who="Mr. Leads" title="Leads" body="Finds businesses that match your ideal customer, with the reason each was chosen.">
              <Line a="Example Dental Clinic" b="Clinics in your city" tag="WhatsApp" /><Line a="Example Accounting Firm" b="Has a website" tag="Email" /><Line a="Example Training Centre" b="Matches your profile" tag="WhatsApp" /><Example />
            </Cell>
            <Cell id="whatsapp" who="Mr. WhatsApp" title="Conversations and meetings" body="Replies in the customer's language, follows up and books a Google Meet.">
              <Line a="Customer" b="Can we talk this week?" tag="Received" /><Line a="Mr. WhatsApp" b="Tuesday 11:00 or Wednesday 3:00?" tag="Replied" /><Line a="Customer" b="Tuesday works." tag="Booked" /><Example />
            </Cell>
            <article id="schedule" className="mk-card scroll-mt-[96px] p-7 lg:col-span-2 max-md:p-5">
              <h3 className="mk-display text-[38px] leading-none">Your schedule</h3>
              <dl className="mt-4">
                {SCHEDULE.map(([a, b]) => <div key={a} className="grid gap-x-5 border-b border-[var(--mk-line)] py-3 last:border-b-0 sm:grid-cols-[220px_minmax(0,1fr)]"><dt className="text-[14.5px] font-bold">{a}</dt><dd className="text-[14.5px] text-[var(--mk-muted)]">{b}</dd></div>)}
              </dl>
            </article>
          </div>
          <div className="mt-10 flex justify-center"><AuthLink guestHref="/signup" guestLabel="Get started" authedLabel="Go to dashboard" className="mk-btn" /></div>
        </div>
      </section>

      <section className="mk-sec">
        <div className="mk-wrap text-center">
          <h2 className="mk-h2">Watch your AI team work</h2>
          <p className="mx-auto mt-4 max-w-[560px] text-[18px] leading-[1.55] text-[var(--mk-muted)]">One dashboard shows every agent, what it is doing and what is waiting for you.</p>
          <div className="mx-auto mt-9 max-w-[960px]"><Shot id="dashboard" /></div>
        </div>
      </section>

      <section className="mk-wrap">
        <div className="rounded-[20px] bg-[linear-gradient(135deg,#8b6cff,#5b3fd6)] p-12 text-white max-md:p-6">
          <h2 className="mk-h2 !text-white">What you get from day one.</h2>
          <ul className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {FACTS.map(([k, v, t]) => <li key={k} className="flex min-h-[200px] flex-col justify-between rounded-[14px] border border-white/30 bg-white/10 p-5"><span className="text-[13px] font-medium">{k}</span><span><b className="mk-display block text-[62px] font-normal leading-none">{v}</b><span className="mt-1 block text-[13.5px]">{t}</span></span></li>)}
          </ul>
        </div>
      </section>

      <section className="mk-sec">
        <div className="mk-wrap">
          <div className="grid items-end gap-6 lg:grid-cols-2">
            <h2 className="mk-h2">Works with the tools <span className="text-[var(--mk-accent)]">you already use</span></h2>
            <p className="max-w-[500px] text-[18px] leading-[1.55] text-[var(--mk-muted)]">Every connection is optional and can be disconnected. Connect only what you want the team to use.</p>
          </div>
          <ul className="mt-9 flex flex-wrap gap-3">
            {TOOLS.map((t) => <li key={t} className="flex items-center gap-2.5 rounded-[12px] bg-[var(--mk-card)] px-5 py-3.5 text-[15px] font-bold"><Check size={17} className="text-[var(--mk-accent)]" aria-hidden />{t}</li>)}
          </ul>
        </div>
      </section>

      <section className="mk-sec border-t border-[var(--mk-line)]">
        <div className="mk-wrap">
          <h2 className="mk-h2">Automation on your terms. <span className="text-[var(--mk-accent)]">You stay in charge.</span></h2>
          <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CONTROL.map((c) => <li key={c.t} className="mk-card p-6"><c.icon size={24} className="text-[var(--mk-accent)]" aria-hidden /><h3 className="mt-4 text-[17px] font-bold">{c.t}</h3><p className="mt-2 text-[15px] leading-[1.55] text-[var(--mk-muted)]">{c.b}</p></li>)}
          </ul>
        </div>
      </section>
    </>
  );
}
