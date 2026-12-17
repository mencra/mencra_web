"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Users, PenLine, MessageCircle, Mail, Gauge, SearchCheck, CalendarCheck, ClipboardList } from "lucide-react";
import { SERVICES } from "@/lib/services";
import { AGENT_ART } from "./agentIcons";
import { AuthLink } from "./AuthLink";

/** The wide "one team" banner, the team carousel and the "every day" comparison. */
const JOBS = ["lead researcher.", "content writer.", "follow-up reminder.", "email sender.", "website checker."];

function Banner() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % JOBS.length), 2200);
    return () => clearInterval(t);
  }, []);
  return (
    <section className="relative flex min-h-[440px] flex-col justify-between overflow-hidden border-y border-white/10 py-12 max-md:min-h-[340px]">
      <img src="/screens/dashboard.webp" alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover object-top opacity-40" />
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,#0b0b0c_10%,rgba(11,11,12,0.55)_60%,#0b0b0c_100%)]" />
      <div className="mk-wrap relative w-full">
        <p className="text-[18px] text-[#f2eee6]">You want to grow your business, but today you&apos;re also the</p>
        <p className="mk-display lv-fade mt-1 text-[64px] leading-none text-[var(--mk-accent)] max-md:text-[42px]" key={i}>{JOBS[i]}</p>
      </div>
      <p className="mk-wrap mk-display relative w-full text-right text-[102px] leading-[0.9] max-md:text-[56px]">Hand it <span className="text-[var(--mk-accent)]">over.</span></p>
    </section>
  );
}

function Team() {
  const rail = useRef<HTMLUListElement>(null);
  const move = (d: number) => rail.current?.scrollBy({ left: d * 700, behavior: "smooth" });
  return (
    <section id="features" aria-labelledby="team-h" className="mk-sec scroll-mt-[76px]">
      <div className="mk-wrap flex flex-wrap items-end justify-between gap-4">
        <h2 id="team-h" className="mk-h2">Meet your new AI team</h2>
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-[18px] text-[var(--mk-muted)] max-md:text-[16px]">Leads, messages, articles and website checks</p>
          <button type="button" onClick={() => move(-1)} aria-label="Previous agents" className="mk-arrow"><ChevronLeft size={20} /></button>
          <button type="button" onClick={() => move(1)} aria-label="Next agents" className="mk-arrow"><ChevronRight size={20} /></button>
        </div>
      </div>
      <ul ref={rail} className="mk-rail mk-scroll mt-8">
        {SERVICES.map((s) => {
          const { icon: Icon, tint } = AGENT_ART[s.slug];
          return (
            <li key={s.slug} id={s.slug} className="w-[340px] shrink-0 snap-start scroll-mt-[96px] max-[480px]:w-[280px]">
              <Link href={`/services/${s.slug}`} className="group relative flex h-[510px] flex-col justify-end overflow-hidden rounded-[10px] border border-white/10 bg-[#151517] p-6 !text-[#f2eee6] max-[480px]:h-[480px]">
                <span aria-hidden className="absolute inset-0 opacity-70 transition-opacity group-hover:opacity-100" style={{ background: `radial-gradient(120% 70% at 50% 18%, ${tint}55, transparent 70%)` }} />
                <Icon aria-hidden strokeWidth={0.8} className="absolute left-1/2 top-[40px] h-[200px] w-[200px] -translate-x-1/2 transition-transform duration-500 group-hover:scale-105 max-[480px]:top-[24px] max-[480px]:h-[150px] max-[480px]:w-[150px]" style={{ color: tint }} />
                <span className="relative">
                  <span className="mk-display block text-[44px] leading-none">{s.agent}</span>
                  <span className="mt-1 block text-[14px] font-semibold" style={{ color: tint }}>{s.name}</span>
                  <span className="mt-3 block text-[15px] leading-[1.55] text-[var(--mk-muted)]">{s.summary}</span>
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
        return <span key={i} className={`grid aspect-square place-items-center rounded-[5px] ${!lit ? "bg-white/[0.04]" : filled ? (i % 3 ? "bg-[var(--mk-accent)] text-white" : "bg-[#3a2d78] text-[#d9d1ff]") : "bg-white/10 text-[#8b877f]"}`}>{lit && <Icon size={13} />}</span>;
      })}
    </div>
  );
}

function EveryDay() {
  return (
    <section className="mk-sec border-t border-white/10">
      <div className="mk-wrap">
        <div className="mx-auto max-w-[640px] text-center">
          <h2 className="mk-h2">It shows up <span className="text-[var(--mk-accent)]">every day.</span></h2>
          <p className="mt-4 text-[18px] leading-[1.55] text-[var(--mk-muted)]">Every lead, follow-up and article adds up. Set your schedule once and the recurring work keeps running.</p>
        </div>
        <div className="mt-10 grid gap-8 rounded-[20px] bg-[#151517] p-10 lg:grid-cols-2 max-md:p-5">
          <div><p className="mk-mono mb-4 text-[12px] text-[#8b877f]">ON YOUR OWN</p><Grid filled={false} /></div>
          <div><p className="mk-mono mb-4 text-[12px] text-[var(--mk-accent)]">WITH MENCRA</p><Grid filled /></div>
        </div>
        <p className="mt-3 text-center text-[13px] text-[#77736b]">An illustration of scheduled work, not measured results.</p>
      </div>
    </section>
  );
}

export function Services() {
  return (<><Banner /><Team /><EveryDay /></>);
}
