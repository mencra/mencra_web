import Link from "next/link";
import { DEPARTMENTS } from "@/lib/agent-map";
import { AgentPicture, SHOT } from "./AgentPicture";

/** Cards with no dashboard screen get one of the site's own illustrations. */
const ART: Record<string, string> = { "business-learning": "audit", email: "talk", "seo-check": "write", "Meetings, reminders and summaries": "story", "What the audit checks": "leads", "Why it matters": "hero" };
const Art = ({ id, alt }: { id: string; alt: string }) => <img className="peek art" src={`/art/${ART[id]}.webp`} alt={alt} loading="lazy" />;
/** Three lines, then "See more". The whole text stays in the page for search engines. */
const More = ({ of }: { of: string }) => <label className="seemore"><input type="checkbox" aria-label={`Show the full description of ${of}`} /><span /></label>;

export function TeamMap() {
  return (
    <section id="agents" className="wrap pad" aria-labelledby="agents-h">
      <h2 id="agents-h" className="big reveal">AI Marketing Software for Small Business</h2>
      <p className="lead reveal" style={{ maxWidth: 760 }}>MenCra is AI marketing software for small businesses. A team of AI agents finds customers, talks to them on WhatsApp and email, writes articles for your website and checks its health.</p>

      <ol className="flow">
        {DEPARTMENTS.map((d, i) => (
          <li key={d.id} className="dept reveal" style={{ "--c": d.color, "--t": d.tint } as React.CSSProperties}>
            <header><b>{i + 1}</b><div><h3>{d.name}</h3><p>{d.goal}</p></div></header>
            <ul className="people">
              {d.members.map((m) => (
                <li key={m.slug} className="person">
                  <div className={SHOT[m.slug] ? "well" : "well art-well"}>{SHOT[m.slug] ? <AgentPicture slug={m.slug} sizes="(max-width: 820px) 90vw, 480px" className="peek" /> : <Art id={m.slug} alt={`${m.role} by ${m.agent}, illustration`} />}</div>
                  <div className="who"><img src={`/agents/${m.slug}-c.svg`} alt="" width={44} height={44} loading="lazy" /><h4><Link href={`/services/${m.slug}`}>{m.agent}</Link><span className="vh"> – </span><span>{m.role}</span></h4></div>
                  <p className="clamp">{m.does}</p>
                  <More of={m.agent} />
                  {m.helpers && <small>With {m.helpers.map(([name, job], n) => <span key={name}>{n > 0 ? " and " : ""}<b>{name}</b>, who {job}</span>)}.</small>}
                  <Link href={`/services/${m.slug}`} className="more">How {m.agent} works <i aria-hidden>→</i></Link>
                </li>
              ))}
              {d.extra?.map((x) => <li key={x.title} className="person note"><div className="well art-well"><Art id={x.title} alt={`${x.title}, illustration`} /></div><h4>{x.title}</h4><p className="clamp">{x.text}</p><More of={x.title} /></li>)}
            </ul>
          </li>
        ))}
        <li className="dept always reveal">
          <header><b>5</b><div><h3>Set it on a schedule, then get the report</h3><p>Leads, articles and audits repeat daily, on weekdays or weekly. WhatsApp replies go out day and night.</p></div></header>
          <div className="report">
            <ul>
              <li><b>24/7</b> replies to customers, while your WhatsApp stays linked</li>
              <li><b>365</b> days: your schedule keeps running, weekends and holidays too</li>
              <li><b>8 pm</b> your WhatsApp gets the report, on days with activity</li>
              <li><b>Ready?</b> a meeting link is sent when someone wants to talk (with Google Calendar)</li>
            </ul>
            <div className="phone" aria-hidden>
              <span className="bubble">Today&apos;s report: people who wrote, leads that look ready, calls booked.</span>
              <span className="bubble">Demo Clinic wants a meeting.</span>
              <span className="bubble me link">Google Meet link sent</span>
              <small>Example</small>
            </div>
          </div>
        </li>
      </ol>
    </section>
  );
}
