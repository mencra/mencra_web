"use client";
import { useEffect, useRef, useState } from "react";
import { AuthLink, usePlan } from "@/components/landing-v2/AuthLink";
import { PLANS, planLines } from "@/lib/plans";
import { MONTHLY, TRIAL_DAYS, type PlanId } from "@/lib/plan-limits";
import { SERVICES } from "@/lib/services";
import { shotProps } from "./Screen";
import { shotUrl } from "@/lib/shots";

/** Fades each `.reveal` block in the first time it is scrolled to. */
export function Reveal() {
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -60px" });
    document.querySelectorAll(".v3 .reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}

/** Screens of the dashboard, made by scripts/art/shots.mjs from the owner's screenshots (demo account). */
const TABS = [
  { id: "dashboard", tab: "Dashboard", tint: "#c4adff", h: "Your whole team on one screen", text: "Every AI agent appears as a card with its current status. Use the chat on the right to give the team work in your own words, and to see what is scheduled next." },
  { id: "leads", tab: "Leads", tint: "#eef773", h: "Every lead in one list", text: "See how many leads you have, who replied and who is waiting for you. Each business has a score and shows where it was found, such as Google Maps, LinkedIn or web search." },
  { id: "whatsapp", tab: "WhatsApp", tint: "#a7e8b5", h: "WhatsApp chats, answered", text: "Your conversations sit in one inbox. Messages marked AI were written by the assistant. Chats that need a person are listed separately, and you can type a reply at any time." },
  { id: "keywords", tab: "Keywords", tint: "#ffd27d", h: "Choose what to write about", text: "Mr. Keyword lists search phrases for your topic and marks the one it selected. You can pick a different one, and a missing search volume is shown as a dash." },
  { id: "article", tab: "Articles", tint: "#ffc1e3", h: "A full draft to review", text: "Mr. Writer produces the article with its title and headings. The activity log shows the quality checks, and the finished draft waits in Approvals for you to read." },
  { id: "images", tab: "Images", tint: "#a9d8ff", h: "Pictures for the article", text: "Mr. Image prepares a main picture, a thumbnail and pictures for the sections, so the article is ready to publish with its images." },
  { id: "audit", tab: "Site audit", tint: "#ffb27d", h: "What is wrong with your website", text: "The audit shows a site health score, the pages it checked and the number of errors, warnings and notices. You can save the report as a PDF or repeat it every week." },
  { id: "schedule", tab: "Schedule", tint: "#c4adff", h: "Set it once", text: "Switch articles, lead finding and site audits on or off, and choose the day, time and amount. The screen shows when the next task will run." },
  { id: "connect", tab: "Connect", tint: "#a7e8b5", h: "Link your accounts", text: "Connect your WhatsApp number, your WordPress site and your Google account once. You can also choose a phone number that receives alerts when a lead wants to talk." },
] as const;

export function Showcase() {
  const [on, setOn] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  /** How far the page scrolls while the panel stays put, and where that stretch begins. */
  const stretch = () => {
    const t = track.current!, p = pin.current!;
    const top = parseFloat(getComputedStyle(p).top) || 0;
    return { from: t.getBoundingClientRect().top + window.scrollY - top, length: t.offsetHeight - p.offsetHeight };
  };
  // The scroll position picks the screen: each one gets an equal share, then the page carries on downwards.
  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const { from, length } = stretch();
      if (length <= 0) return; // too short a window: nothing is pinned, the tabs work by pressing
      const done = Math.min(Math.max((window.scrollY - from) / length, 0), 0.999);
      setOn(Math.floor(done * TABS.length));
    };
    const onScroll = () => (frame ||= requestAnimationFrame(read));
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);
  // Keeps the current tab in view where the row is narrower than its tabs, without moving the page.
  useEffect(() => {
    const row = tabs.current, tab = row?.children[on] as HTMLElement | undefined;
    if (row && tab) row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
  }, [on]);
  const show = (i: number) => {
    const { from, length } = stretch();
    if (length <= 0) return setOn(i);
    window.scrollTo({ top: from + (length * (i + 0.5)) / TABS.length, behavior: "smooth" });
  };
  return (
    <div className="track" ref={track} style={{ "--screens": TABS.length } as React.CSSProperties}>
      <div className="pinned" ref={pin}>
        <div className="tabs" role="tablist" ref={tabs}>
          {TABS.map((x, i) => <button key={x.id} type="button" role="tab" aria-selected={i === on} className="tab" onClick={() => show(i)}>{x.tab}</button>)}
        </div>
        <div className="side">
          {/* Every description stays in the page, so search engines and AI assistants can read all of them. */}
          <div className="shottext">
            {TABS.map((x, i) => <div key={x.id} className={i === on ? "on" : undefined} aria-hidden={i !== on}><h3>{x.h}</h3><p>{x.text}</p></div>)}
          </div>
          <div className="stage">
            <div className="back" style={{ background: TABS[on].tint }} />
            {/* All screens sit on top of each other, so they are already loaded when their turn comes. */}
            <div className="screens" role="tabpanel">
              {TABS.map((x, i) => (
                <picture key={x.id} className={i === on ? "on" : Math.abs(i - on) > 1 ? "far" : undefined} aria-hidden={i !== on}>
                  <a className="open" href={shotUrl(x.id, 2048)} target="_blank" rel="noopener" title="Open full size" tabIndex={i === on ? 0 : -1}>
                    <img {...shotProps(x.id)} sizes="(max-width: 900px) 94vw, 660px" loading="lazy" decoding="async" />
                  </a>
                </picture>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const TINTS = ["#eef7ff", "#fff3ed", "#fbffe0", "#fff0f9", "#f4f3f0"];
export function Team() {
  const row = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState(false);
  /** One card forward or back, going round at either end, so there are always whole cards on screen. */
  const move = (dir: number) => {
    const el = row.current, card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const step = card.offsetWidth + 16, end = el.scrollWidth - el.clientWidth;
    const next = dir > 0 && el.scrollLeft >= end - 4 ? 0 : dir < 0 && el.scrollLeft <= 4 ? end : (Math.round(el.scrollLeft / step) + dir) * step;
    el.scrollTo({ left: next, behavior: "smooth" });
  };
  // Changes by itself; waits while the visitor points at it or uses it, and stays still for people who turn animations off.
  useEffect(() => {
    if (held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => move(1), 3500);
    return () => clearInterval(t);
  }, [held]);
  return (
    <div className="team wrap" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)} onTouchStart={() => setHeld(true)}>
      <div className="slider" ref={row}>
        {SERVICES.map((s, i) => (
          <article key={s.slug} className="member" style={{ background: TINTS[i % TINTS.length] }}>
            <img src={`/agents/${s.slug}-c.svg`} alt="" loading="lazy" />
            <h3>{s.agent}</h3>
            <p><b>{s.name}.</b> {s.summary}</p>
            <a className="btn sm" href={`/services/${s.slug}`}>See what it does <i>→</i></a>
          </article>
        ))}
      </div>
      <div className="arrows"><button type="button" aria-label="Previous" onClick={() => move(-1)}>←</button><button type="button" aria-label="Next" onClick={() => move(1)}>→</button></div>
    </div>
  );
}

const ORDER: PlanId[] = ["starter", "growth"];
/** Free trial, Pro and Max side by side: the trial is the way in, Pro is the highlight for visitors. */
export function PlanCards() {
  const { signedIn, plan } = usePlan();
  return (
    <>
    <div className="plans">
      <div className="plan trial">
        <div><h3 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>Free trial</h3><p>Try the whole team for {TRIAL_DAYS} days</p></div>
        <div><strong>$0</strong> <span>/{TRIAL_DAYS} days, no card</span></div>
        <ul>
          <li>{MONTHLY.trial.leads} new leads found</li>
          <li>{MONTHLY.trial.whatsappNew + MONTHLY.trial.emailNew} new leads messaged ({MONTHLY.trial.whatsappNew} on WhatsApp, {MONTHLY.trial.emailNew} by email)</li>
          <li>{MONTHLY.trial.articles} articles</li>
          <li>{MONTHLY.trial.audits} website audits</li>
          <li>{MONTHLY.trial.keywords} keyword research runs</li>
          <li>{MONTHLY.trial.images} AI images</li>
        </ul>
        <p className="lucky"><b>Feeling lucky?</b> Your free trial may be extended if you are one of our lucky customers.</p>
        <AuthLink guestHref="/signup" guestLabel="Start free trial" authedHref="/dashboard" authedLabel="Go to dashboard" className="btn" />
      </div>
      {ORDER.map((id) => {
        const p = PLANS[id];
        const mine = signedIn && plan === id;
        // The coloured box is the person's own plan when they have one; "Most popular" Pro is the highlight only for visitors and trials.
        const onPaid = signedIn && (plan === "starter" || plan === "growth");
        const hot = onPaid ? mine : id === "starter";
        return (
          <div key={id} className={`plan ${hot ? "hot" : ""}`}>
            <div><h3 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>{p.name}{mine ? " (your plan)" : ""}{id === "starter" && !onPaid ? <span className="badge"> · Most popular</span> : null}</h3><p>{p.tagline}</p></div>
            <div><strong>${p.price}</strong> <span>/month</span></div>
            <ul>{planLines(id).map((l) => <li key={l}>{l}</li>)}</ul>
            <AuthLink guestHref="/signup" guestLabel={`Start free trial, then $${p.price}/month`} authedHref="/dashboard/account#plans" authedLabel={mine ? "Manage plan" : "Choose in account"} className="btn" />
          </div>
        );
      })}
    </div>
    </>
  );
}
