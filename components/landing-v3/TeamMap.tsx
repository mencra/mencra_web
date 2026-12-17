import Link from "next/link";
import { DEPARTMENTS } from "@/lib/agent-map";
import { Screen } from "./Screen";

export function TeamMap() {
  return (
    <section id="agents" className="wrap pad" aria-labelledby="agents-h">
      <h2 id="agents-h" className="big reveal">What your AI team does all day</h2>
      <p className="lead reveal" style={{ maxWidth: 620 }}>MenCra is an AI marketing team for your company. It learns your services, finds who is likely to buy, talks to them, writes your articles and checks your website.</p>

      <ol className="flow">
        {DEPARTMENTS.map((d, i) => (
          <li key={d.id} className="dept reveal" style={{ "--c": d.color, "--t": d.tint } as React.CSSProperties}>
            <header><b>{i + 1}</b><div><h3>{d.name}</h3><p>{d.goal}</p></div></header>
            <Screen id={d.shot} crop className="peek" alt={`MenCra screen: ${d.name}`} />
            <ul className="people">
              {d.members.map((m) => (
                <li key={m.slug} className="person">
                  <img src={`/agents/${m.slug}-c.svg`} alt="" width={44} height={44} loading="lazy" />
                  <div>
                    <h4><Link href={`/services/${m.slug}`}>{m.agent}</Link></h4>
                    <p>{m.does}</p>
                    {m.helpers && <small>With {m.helpers.map(([name, job], n) => <span key={name}>{n > 0 ? " and " : ""}<b>{name}</b>, who {job}</span>)}.</small>}
                  </div>
                </li>
              ))}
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
