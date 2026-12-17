"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Users, PenLine, MessageCircle, Mail, Gauge, SearchCheck, CalendarCheck, ClipboardList, Brain } from "lucide-react";
import { PRICE_USD, TRIAL_DAYS } from "@/lib/plan-limits";
import { SERVICES } from "@/lib/services";
import { AGENT_ART } from "./agentIcons";
import { AuthLink } from "./AuthLink";

/** What gets automated (a diagram), the team carousel and the "every day" comparison. */
const FLOW: { icon: typeof Users; who: string; title: string; auto: string; when: string; tint: string }[] = [
  { icon: Brain, who: "Mr. Brain", title: "Learns your business", auto: "Reads your website, services, customers and tone", when: "Once, then you correct it", tint: "#2563eb" },
  { icon: Users, who: "Mr. Leads and Mr. Keyword", title: "Finds opportunities", auto: "New businesses to contact and search topics to write about", when: "On your schedule", tint: "#ea580c" },
  { icon: MessageCircle, who: "Mr. WhatsApp and Mr. Email", title: "Starts conversations", auto: "First messages to new leads", when: "Inside your sending hours", tint: "#16a34a" },
  { icon: CalendarCheck, who: "Mr. WhatsApp", title: "Replies and books calls", auto: "Answers, follows up and books a Google Meet", when: "Any time, day or night", tint: "#0891b2" },
  { icon: PenLine, who: "Mr. Writer, Mr. SEO and Mr. Image", title: "Prepares content", auto: "Writes and checks articles for your approval", when: "On your schedule", tint: "#7c3aed" },
  { icon: ClipboardList, who: "Mr. Audit and the team", title: "Checks and reports", auto: "Website problems and a summary of the day", when: "Scheduled, and every evening", tint: "#9333ea" },
];

function Flow() {
  return (
    <section id="what" aria-labelledby="what-h" className="mk-sec scroll-mt-[76px] border-t border-[var(--mk-line)]">
      <div className="mk-wrap">
        <div className="mx-auto max-w-[760px] text-center">
          <h2 id="what-h" className="mk-h2">What is <span className="text-[var(--mk-accent)]">MenCra?</span></h2>
          <p className="mt-4 text-[18px] leading-[1.55] text-[var(--mk-muted)]">MenCra is an AI marketing team for small businesses. It finds businesses that could become customers, messages them on WhatsApp and email, answers their replies, books meetings, writes search-focused articles for the business website and audits the website. The owner receives a daily summary and approves articles before they are published.</p>
          <p className="mt-3 text-[15px] leading-[1.55] text-[var(--mk-muted)]">Made for consultants and agencies, clinics and training centres, local service businesses, suppliers and wholesalers. Pro costs ${PRICE_USD.starter} a month and Max ${PRICE_USD.growth} a month, with a {TRIAL_DAYS}-day free trial.</p>
          <h3 className="mk-display mt-12 text-[38px] leading-none">What runs by itself</h3>
        </div>
        <ol className="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {FLOW.map((f, i) => (
            <li key={f.title} className="mk-card relative p-6">
              {i < FLOW.length - 1 && (
                <svg aria-hidden viewBox="0 0 40 16" className={`absolute -right-10 top-1/2 h-4 w-10 -translate-y-1/2 text-[var(--mk-accent)] max-lg:hidden ${i % 3 === 2 ? "hidden" : ""}`}><path d="M4 8h28M26 3l7 5-7 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              )}
              <div className="flex items-center justify-between">
                <span className="grid h-14 w-14 place-items-center rounded-2xl" style={{ background: `${f.tint}1a`, color: f.tint }}><f.icon size={28} strokeWidth={1.7} aria-hidden /></span>
                <span className="mk-display text-[40px] leading-none text-[var(--mk-muted)] opacity-40">{i + 1}</span>
              </div>
              <h3 className="mt-5 text-[19px] font-bold">{f.title}</h3>
              <p className="mt-1 text-[13px] font-semibold" style={{ color: f.tint }}>{f.who}</p>
              <p className="mt-2 text-[15px] leading-[1.55] text-[var(--mk-muted)]">{f.auto}</p>
              <p className="mt-4 inline-flex rounded-full bg-[var(--mk-soft)] px-3 py-1 text-[12.5px] font-semibold">{f.when}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Team() {
  const rail = useRef<HTMLUListElement>(null);
  const held = useRef(false);
  const move = (d: number) => {
    const el = rail.current;
    if (!el) return;
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    if (d > 0 && end) el.scrollTo({ left: 0, behavior: "smooth" });
    else el.scrollBy({ left: d * 290, behavior: "smooth" });
  };
  // Slides one card every few seconds; stops while the pointer or keyboard is on it, and for people who asked for less motion.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => { if (!held.current) move(1); }, 2800);
    return () => clearInterval(t);
  }, []);
  const hold = (v: boolean) => () => { held.current = v; };
  return (
    <section id="features" aria-labelledby="team-h" className="mk-sec scroll-mt-[76px] border-t border-[var(--mk-line)]">
      <div className="mk-wrap flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="team-h" className="mk-h2">Meet your new AI team</h2>
          <p className="mt-3 text-[17px] text-[var(--mk-muted)]">Nine AI agents. Each one has a clear job.</p>
        </div>
        <div className="flex gap-3">
          <button type="button" onClick={() => move(-1)} aria-label="Previous agents" className="mk-arrow"><ChevronLeft size={20} /></button>
          <button type="button" onClick={() => move(1)} aria-label="Next agents" className="mk-arrow"><ChevronRight size={20} /></button>
        </div>
      </div>
      <ul ref={rail} onMouseEnter={hold(true)} onMouseLeave={hold(false)} onFocus={hold(true)} onBlur={hold(false)} onTouchStart={hold(true)} className="mk-rail mk-scroll mt-8">
        {SERVICES.map((s) => {
          const { tint, does } = AGENT_ART[s.slug];
          return (
            <li key={s.slug} id={s.slug} className="w-[280px] shrink-0 snap-start scroll-mt-[96px]">
              <Link href={`/services/${s.slug}`} className="mk-card flex h-full flex-col overflow-hidden !rounded-[14px] transition-transform hover:-translate-y-1">
                <span className="block h-[190px] overflow-hidden" style={{ background: `${tint}14` }}>
                  <img src={`/agents/${s.slug}-c.svg`} alt={`${s.agent}, ${s.name}`} loading="lazy" className="h-[250px] w-full object-contain object-top" />
                </span>
                <span className="flex grow flex-col p-5">
                  <span className="mk-display block text-[30px] leading-none">{s.agent}</span>
                  <span className="mt-1 block text-[13.5px] font-bold" style={{ color: tint }}>{s.name}</span>
                  <span className="mt-3 block grow">
                    {does.map(([Icon, text]) => <span key={text} className="mt-2.5 flex gap-2.5 text-[13.5px] leading-[1.45] text-[var(--mk-muted)]"><Icon size={16} className="mt-[2px] shrink-0" style={{ color: tint }} aria-hidden />{text}</span>)}
                  </span>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold">Learn more<ArrowRight size={15} aria-hidden /></span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-10 flex justify-center"><AuthLink guestHref="/signup" guestLabel="Get started" authedLabel="Go to dashboard" className="mk-btn" /></div>
    </section>
  );
}

const WORK = [Users, PenLine, MessageCircle, Mail, Gauge, SearchCheck, CalendarCheck, ClipboardList];
function Grid({ filled }: { filled: boolean }) {
  return (
    <div className="grid grid-cols-10 gap-1.5 max-md:grid-cols-7" aria-hidden>
      {Array.from({ length: 70 }, (_, i) => {
        const Icon = WORK[(i * 7 + (i >> 3)) % WORK.length];
        const lit = filled || [4, 13, 27, 31, 46, 52, 68].includes(i);
        return <span key={i} className={`grid aspect-square place-items-center rounded-[5px] ${!lit ? "bg-[var(--mk-soft)]" : filled ? (i % 3 ? "bg-[var(--mk-accent)] text-white" : "bg-[#3a2d78] text-[#d9d1ff]") : "bg-white/10 text-[var(--mk-muted)]"}`}>{lit && <Icon size={13} />}</span>;
      })}
    </div>
  );
}

function EveryDay() {
  return (
    <section className="mk-sec border-t border-[var(--mk-line)]">
      <div className="mk-wrap">
        <div className="mx-auto max-w-[640px] text-center">
          <h2 className="mk-h2">It shows up <span className="text-[var(--mk-accent)]">every day.</span></h2>
          <p className="mt-4 text-[18px] leading-[1.55] text-[var(--mk-muted)]">Every lead, follow-up and article adds up. Set your schedule once and the recurring work keeps running.</p>
        </div>
        <div className="mt-10 grid gap-8 rounded-[20px] bg-[var(--mk-card)] p-10 lg:grid-cols-2 max-md:p-5">
          <div><p className="mk-mono mb-4 text-[12px] text-[var(--mk-muted)]">ON YOUR OWN</p><Grid filled={false} /></div>
          <div><p className="mk-mono mb-4 text-[12px] text-[var(--mk-accent)]">WITH MENCRA</p><Grid filled /></div>
        </div>
        <p className="mt-3 text-center text-[13px] text-[var(--mk-muted)]">An illustration of scheduled work, not measured results.</p>
      </div>
    </section>
  );
}

export function Services() {
  return (<><Flow /><Team /><EveryDay /></>);
}
