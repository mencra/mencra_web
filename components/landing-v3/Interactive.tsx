"use client";
import { useEffect, useRef, useState } from "react";
import { AuthLink, usePlan } from "@/components/landing-v2/AuthLink";
import { PLANS, planLines } from "@/lib/plans";
import { TRIAL_DAYS, type PlanId } from "@/lib/plan-limits";
import { SERVICES } from "@/lib/services";
import { shotProps } from "./Screen";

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
const SHOTS = [
  { id: "dashboard", tab: "Dashboard", tint: "#c4adff", note: "Your AI team in one place, with a chat to give it work." },
  { id: "leads", tab: "Leads", tint: "#eef773", note: "New businesses found for you, each with a score and where it came from." },
  { id: "whatsapp", tab: "WhatsApp", tint: "#a7e8b5", note: "It talks to your leads and answers their replies. You can step in at any time." },
  { id: "keywords", tab: "Keywords", tint: "#ffd27d", note: "Mr. Keyword picks what to write about." },
  { id: "article", tab: "Articles", tint: "#ffc1e3", note: "Mr. Writer writes the article and checks it before you see it." },
  { id: "images", tab: "Images", tint: "#a9d8ff", note: "Mr. Image makes the pictures for the article." },
  { id: "audit", tab: "Site audit", tint: "#ffb27d", note: "Mr. Audit shows what is wrong with a website and how to fix it." },
  { id: "schedule", tab: "Schedule", tint: "#c4adff", note: "Set the job once and it repeats by itself." },
  { id: "connect", tab: "Connect", tint: "#a7e8b5", note: "Link your WhatsApp, website and Google once." },
];

export function Showcase() {
  const [on, setOn] = useState(0);
  const [held, setHeld] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  // Moves to the next screen by itself while it is on view; waits while the visitor points at it or uses it.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => (seen.current = e.isIntersecting), { threshold: 0.3 });
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => seen.current && !document.querySelector("dialog[open]") && setOn((n) => (n + 1) % SHOTS.length), 4000);
    return () => clearInterval(t);
  }, [held, on]);
  return (
    <div className="showcase" ref={box} onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)} onTouchStart={() => setHeld(true)}>
      <div className="tabs" role="tablist">
        {SHOTS.map((x, i) => <button key={x.id} type="button" role="tab" aria-selected={i === on} className="tab" onClick={() => setOn(i)}>{x.tab}</button>)}
      </div>
      <p className="shotnote" aria-live="polite">{SHOTS[on].note}</p>
      <div className="stage">
        <div className="back" style={{ background: SHOTS[on].tint }} />
        {/* All screens sit on top of each other, so they are already loaded when a tab is pressed. */}
        <div className="screens" role="tabpanel">
          {SHOTS.map((x, i) => (
            <picture key={x.id} className={i === on ? "on" : undefined} aria-hidden={i !== on}>
              <a className="open" href={`/shots/${x.id}-2048.webp`} target="_blank" rel="noopener" title="Open full size" tabIndex={i === on ? 0 : -1}>
                <img {...shotProps(x.id)} sizes="(max-width: 1100px) 94vw, 1040px" alt={`MenCra ${x.tab} screen. ${x.note}`} loading="lazy" decoding="async" />
              </a>
            </picture>
          ))}
        </div>
        <a className="zoom open" data-alt={`MenCra ${SHOTS[on].tab} screen`} href={`/shots/${SHOTS[on].id}-2048.webp`} target="_blank" rel="noopener">Open full size ↗</a>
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

const ORDER: PlanId[] = ["free", "starter", "growth"];
export function PlanCards() {
  const { signedIn, plan } = usePlan();
  return (
    <div className="plans">
      {ORDER.map((id) => {
        const p = PLANS[id];
        const mine = signedIn && plan === id;
        return (
          <div key={id} className={`plan ${id === "starter" ? "hot" : ""}`}>
            <div><h2 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>{p.name}{mine ? " (your plan)" : ""}</h2><p>{p.tagline}</p></div>
            <div><strong>${p.price}</strong> <span>{id === "free" ? `for ${TRIAL_DAYS} days` : "/month"}</span></div>
            <ul>{planLines(id).map((l) => <li key={l}>{l}</li>)}</ul>
            <AuthLink guestHref="/signup" guestLabel="Start free trial" authedHref="/dashboard/account#plans" authedLabel={mine ? "Manage plan" : "Choose in account"} className="btn" />
          </div>
        );
      })}
    </div>
  );
}
