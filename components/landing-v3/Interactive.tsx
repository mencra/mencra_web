"use client";
import { useEffect, useRef, useState } from "react";
import { AuthLink, usePlan } from "@/components/landing-v2/AuthLink";
import { PLANS, planLines } from "@/lib/plans";
import { TRIAL_DAYS, type PlanId } from "@/lib/plan-limits";
import { SERVICES } from "@/lib/services";

/** Fades each `.reveal` block in the first time it is scrolled to. */
export function Reveal() {
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -60px" });
    document.querySelectorAll(".v3 .reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}

/** Example rows only: the table is labelled "Demo data" on screen. */
const SHEETS = [
  { tab: "Lead finding", tint: "#eef773", title: "New leads", head: ["Business", "Type", "City", "Why chosen", "Status"], rows: [["Demo Dental Clinic", "Clinic", "Lahore", "No booking page on website", "Approved"], ["Sample Traders", "Wholesaler", "Karachi", "Matches your customer", "Approved"], ["Example Academy", "Training centre", "Dubai", "Offers courses you serve", "Approved"], ["Test Consultants", "Agency", "Islamabad", "No recent articles", "Removed by you"]] },
  { tab: "WhatsApp", tint: "#a7e8b5", title: "Conversations", head: ["Lead", "Last message", "Language", "Next step", "Status"], rows: [["Demo Dental Clinic", "What does it cost?", "Roman Urdu", "Price sent", "Replied"], ["Sample Traders", "Can we talk tomorrow?", "English", "Meet link sent", "Booked"], ["Example Academy", "No answer yet", "English", "Follow-up in 2 days", "Waiting"], ["Test Consultants", "Please stop", "English", "Never messaged again", "Stopped"]] },
  { tab: "Email", tint: "#ffb27d", title: "Email outreach", head: ["Lead", "Template", "Sent", "Follow-up", "Status"], rows: [["Sample Foods", "Introduction", "09:10", "In 2 days", "Sent"], ["Demo Studio", "Introduction", "09:25", "In 2 days", "Sent"], ["Example Motors", "Follow-up 1", "09:40", "In 5 days", "Replied"], ["Test Travels", "Group email", "10:00", "None", "Unsubscribed"]] },
  { tab: "Articles", tint: "#c4adff", title: "Article drafts", head: ["Title", "Keyword from", "Quality check", "Publish to", "Status"], rows: [["How to choose a supplier", "Search Console", "Passed", "WordPress", "Needs approval"], ["Clinic booking tips", "AI idea", "Passed", "WordPress", "Approved"], ["Training course guide", "Search data", "Needs fix", "Webhook", "Rewriting"], ["Delivery checklist", "Search Console", "Passed", "WordPress", "Published"]] },
  { tab: "Daily report", tint: "#ffc1e3", title: "Evening summary", head: ["What happened", "Shown as", "Needs you", "Sent to", "Time"], rows: [["People who wrote", "Count", "No", "WhatsApp", "8:00 pm"], ["Leads that look ready", "Names", "Yes", "WhatsApp", "8:00 pm"], ["Calls booked", "List", "No", "WhatsApp", "8:00 pm"], ["Asked to stop", "Names", "No", "WhatsApp", "8:00 pm"]] },
];

export function Showcase() {
  const [on, setOn] = useState(0);
  const s = SHEETS[on];
  return (
    <>
      <div className="tabs" role="tablist">
        {SHEETS.map((x, i) => <button key={x.tab} type="button" role="tab" aria-selected={i === on} className="tab" onClick={() => setOn(i)}>{x.tab}</button>)}
      </div>
      <div className="stage">
        <div className="back" style={{ background: s.tint }} />
        <div className="sheet" key={s.tab} role="tabpanel">
          <header>{s.title}<em>Demo data</em></header>
          <div className="scroll">
            <table>
              <thead><tr>{s.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>{s.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </div>
      </div>
    </>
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
