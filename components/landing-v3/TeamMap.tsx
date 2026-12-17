import Link from "next/link";
import { DEPARTMENTS, type Demo } from "@/lib/agent-map";

/** A small picture of each member at work, so the job is understood before the sentence is read. Example content only. */
function Picture({ demo }: { demo: Demo }) {
  switch (demo) {
    case "brain": return <><span className="pill">Your services</span><span className="pill">Your customers</span><span className="pill">Your tone</span></>;
    case "keyword": return <><span className="line search">dentist near me</span><span className="line">teeth cleaning cost <em>Search Console</em></span></>;
    case "leads": return <><span className="line">Demo Clinic <em className="ok">match</em></span><span className="line">Sample Traders <em className="ok">match</em></span></>;
    case "whatsapp": return <><span className="bubble">What does it cost?</span><span className="bubble me">Here are the details. Shall we talk?</span><span className="bubble me link">Meeting link</span></>;
    case "email": return <><span className="line">✉ One email <em>to your whole group</em></span><span className="line">Follow-up <em>in 2 days</em></span></>;
    case "writer": return <><span className="line">How to choose a supplier</span><span className="bar" /><span className="bar short" /><span className="pill ok">Quality check passed</span></>;
    case "seo": return <><span className="line">Title <em className="ok">✓</em></span><span className="line">Headings <em className="ok">✓</em></span><span className="line">Internal links <em className="warn">add 1</em></span></>;
    case "image": return <><span className="shots"><i /><i /><i /></span><span className="pill">Web Story</span><span className="pill">Social drafts</span></>;
    case "audit": return <><span className="line">Broken links <em className="warn">2 found</em></span><span className="line">Phone speed <em className="warn">slow</em></span><span className="line">Page titles <em className="ok">good</em></span></>;
  }
}

export function TeamMap() {
  return (
    <section id="agents" className="wrap pad" aria-labelledby="agents-h">
      <h2 id="agents-h" className="big reveal">What your AI team does all day</h2>
      <p className="lead reveal" style={{ maxWidth: 620 }}>MenCra is an AI marketing team for your company. It learns your services, finds who is likely to buy, talks to them, writes your articles and checks your website.</p>

      <ol className="flow">
        {DEPARTMENTS.map((d, i) => (
          <li key={d.id} className="dept reveal" style={{ "--c": d.color, "--t": d.tint } as React.CSSProperties}>
            <header><b>{i + 1}</b><div><h3>{d.name}</h3><p>{d.goal}</p></div></header>
            <div className="people">
              {d.members.map((m) => (
                <article key={m.slug} className="person">
                  <div className="who"><img src={`/agents/${m.slug}-c.svg`} alt="" width={56} height={56} loading="lazy" /><h4><Link href={`/services/${m.slug}`}>{m.agent}</Link></h4></div>
                  <p>{m.does}</p>
                  <div className="demo" aria-hidden><Picture demo={m.demo} /></div>
                  {m.helpers && <ul className="helpers">{m.helpers.map(([name, job]) => <li key={name}><b>{name}</b> {job}</li>)}</ul>}
                </article>
              ))}
            </div>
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
