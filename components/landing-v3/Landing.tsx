import "./v3.css";
import Link from "next/link";
import type { CSSProperties } from "react";
import { AsyncFont } from "@/components/landing-v2/AsyncFont";
import { AuthLink } from "@/components/landing-v2/AuthLink";
import { ConnectSiteForm } from "@/components/landing-v2/Hero";
import { BRAND } from "@/lib/brand";
import { HOME_FAQ } from "@/lib/faq";
import { TRIAL_DAYS } from "@/lib/plan-limits";
import { Footer } from "./Footer";
import { Nav } from "./Nav";
import { TeamMap } from "./TeamMap";
import { Screen } from "./Screen";
import { PlanCards, Reveal, Showcase, Team } from "./Interactive";

/** Dummy customer logos: the owner replaces these with real ones. */
const Dummy = ({ n }: { n: number }) => <div className="tile"><span className="dummy">Your logo {n}</span></div>;
const Fact = ({ big, text }: { big: string; text: string }) => <div className="tile wide"><b>{big}</b><span>{text}</span></div>;
const LANES = [
  <><Fact big="24/7" text="WhatsApp replies at any hour, once you switch it on." /><Dummy n={1} /><Dummy n={2} /><Dummy n={3} /></>,
  <><Dummy n={4} /><Fact big="2·5·7" text="Follow-ups after 2, 5 and 7 more days if nobody answers." /><Dummy n={5} /><Dummy n={6} /></>,
  <><Dummy n={7} /><Dummy n={8} /><Fact big="8 pm" text="Your daily summary arrives on WhatsApp." /><Dummy n={9} /></>,
];

const FEATURES: { id: string; anchor?: string; tag: string; title: [string, string]; text: string; points: string[]; scene: string; shot: string; colors: [string, string, string] }[] = [
  { id: "leads", tag: "Leads", title: ["Find the businesses", "most likely to buy"], text: "MenCra reads your website, learns what you sell and who buys it, then searches public business information for matching customers.", points: ["Every lead shows why it was chosen", "Remove anyone you do not want contacted", "Runs daily, on weekdays or weekly"], scene: "leads", shot: "leads", colors: ["#eef7ff", "#001433", "#3859f9"] },
  { id: "whatsapp", anchor: "email", tag: "Conversations", title: ["Talk on WhatsApp,", "or by email"], text: "Leads with WhatsApp get a short first message from your own number. The others get an email from your Gmail. You can also send one group email to many people.", points: ["Replies in the customer's language", "Sends a meeting link when someone is ready (with Google Calendar)", "Stops as soon as a person asks"], scene: "talk", shot: "whatsapp", colors: ["#fff3ed", "#381005", "#b33d0a"] },
  { id: "content", tag: "Articles", title: ["Keywords and articles", "on your schedule"], text: "It finds what people search for, writes the article in your tone and checks its quality. Nothing is published until you approve it, unless you turn on auto-publish.", points: ["Shows where each keyword came from", "Publishes to WordPress or a webhook", "“Write 2 articles every day at 9” is enough"], scene: "write", shot: "keywords", colors: ["#fbffe0", "#102b03", "#6f7500"] },
  { id: "stories", tag: "Images & stories", title: ["Pictures and a", "Web Story too"], text: "Order an article in the chat and MenCra makes its pictures, turns it into a Web Story for you to review and drafts social posts that you publish.", points: ["Pictures matched to your headings", "Google Web Story from the article", "Drafts for Facebook, Instagram, LinkedIn and X"], scene: "story", shot: "images", colors: ["#fff0f9", "#46022f", "#c9089c"] },
];

const DAY = [["At your chosen time", "Leads are found and articles prepared"], ["In your sending hours", "First messages and follow-ups go out"], ["Any time", "Customers get an answer and calls are booked"], ["When a person is needed", "Your team gets a WhatsApp alert"], ["Evening", "You get the daily summary, if there was activity"]];

export default function Landing() {
  return (
    <div className="v3">
      <AsyncFont href="https://fonts.googleapis.com/css2?family=Figtree:wght@300..800&display=swap" />
      <Reveal />
      <Nav />
      <main id="main">
        <section className="hero">
          <div className="scene"><img src="/art/hero.webp" alt="" width={2048} height={1000} fetchPriority="high" /></div>
          <div className="fade" />
          <div className="wrap herogrid">
            <h1>Your AI team,<br />day and night</h1>
            <div className="herocopy">
              <p>Find customers, message them, publish articles and audit your website.</p>
              <AuthLink guestHref="/signup" guestLabel="Start free trial" authedLabel="Go to dashboard" className="btn white"><i>→</i></AuthLink><br />
              <a href="#team" className="btn lime">Meet the team <i>→</i></a>
              <small>{TRIAL_DAYS} days free. No credit card.</small>
            </div>
          </div>
        </section>

        <div className="wrap panel">
          <p>Built for consultants, clinics, local services and suppliers. Set it once and <b>it keeps working</b>.</p>
          <div className="marquee">
            {LANES.map((lane, i) => <div key={i} className="lane">{[0, 1, 2, 3].map((copy) => <div key={copy} className="group" aria-hidden={copy > 0}>{lane}</div>)}</div>)}
          </div>
        </div>

        <TeamMap />

        <section className="wrap pad" id="product">
          <h2 className="big reveal">One team does your marketing</h2>
          <p className="lead reveal">From finding a lead to booking the meeting, see it all in one place.</p>
          <Showcase />
        </section>

        <section className="wrap pad center" id="chat">
          <h2 className="mid reveal">What do you want to grow?</h2>
          <div className="order"><ConnectSiteForm label="Start with my website" /></div>
          <div className="chips">
            {[["Find new leads", "#leads"], ["Answer on WhatsApp", "#whatsapp"], ["Send group emails", "#email"], ["Write articles", "#content"], ["Audit my website", "#audit"]].map(([l, h]) => <a key={h} href={h} className="chip">{l}</a>)}
          </div>
        </section>

        <div className="wrap pad">
          {FEATURES.map((f) => (
            <section key={f.id} id={f.id} className="feature" style={{ "--bg": f.colors[0], "--fg": f.colors[1], "--accent": f.colors[2] } as CSSProperties}>
              <div className="txt">
                {f.anchor && <span id={f.anchor} />}
                <span className="tag">{f.tag}</span>
                <h3 className="mid">{f.title[0]} <span>{f.title[1]}</span></h3>
                <p>{f.text}</p>
                <ul className="checks">{f.points.map((x) => <li key={x}>{x}</li>)}</ul>
                <div className="actions">
                  <AuthLink guestHref="/signup" guestLabel="Start free trial" authedLabel="Go to dashboard" className="btn tint"><i>→</i></AuthLink>
                  <a href="#pricing" className="btn white">See plans</a>
                </div>
              </div>
              <div className="picture framed"><img src={`/art/${f.scene}.webp`} alt="" width={860} height={1120} loading="lazy" /><Screen id={f.shot} crop className="shot" alt={`MenCra screen: ${f.tag}`} /></div>
            </section>
          ))}
        </div>

        <section className="wrap" id="audit">
          <div className="split reveal">
            <div className="top">
              <h3 className="mid">A website audit that <span>shows what to fix</span></h3>
              <div>
                <p>Up to 200 pages are checked for broken links, titles, descriptions and security. Up to 10 are opened in a real Chrome browser for phone speed, errors and Lighthouse results.</p>
                <AuthLink guestHref="/signup" guestLabel="Audit my website" authedLabel="Go to dashboard" className="btn sm"><i>→</i></AuthLink>
              </div>
            </div>
            <div className="picture"><img src="/art/audit.webp" alt="" width={1720} height={840} loading="lazy" /></div>
          </div>
        </section>

        <section className="pad" id="team">
          <h2 className="mid reveal center">Meet the team that works for you</h2>
          <Team />
        </section>

        <section className="wrap pad" id="how">
          <h2 className="mid reveal center">Set it up once</h2>
          <div className="bento">
            <div className="box span2 reveal"><h3>A normal day</h3><ul>{DAY.map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ul></div>
            <div className="box yellow reveal"><h3>Your rules</h3><p>Choose sending hours and schedules, approve articles, take over any chat, and pause or change anything whenever you like.</p></div>
            <div className="box peach reveal"><h3>Your accounts</h3><p>Website, WhatsApp, Gmail, Google Calendar, Search Console, Analytics and WordPress. Each one is optional.</p></div>
            <div className="box span2 reveal"><h3>What is {BRAND.name}?</h3><p>{BRAND.name} is an AI marketing team for small businesses. It finds businesses that could become customers, messages them on WhatsApp and email, answers their replies, books meetings, writes search-focused articles for your website and audits the website. You get a daily summary and approve articles before they are published.</p></div>
          </div>
        </section>

        <section className="wrap pad" id="pricing">
          <h2 className="mid reveal center">Simple monthly pricing</h2>
          <p className="lead">Every number is a daily maximum.</p>
          <PlanCards />
        </section>

        <section className="wrap pad" id="faq">
          <h2 className="mid reveal center">Questions</h2>
          <div className="faq">{Object.values(HOME_FAQ).flat().map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
        </section>

        <section className="closing">
          <h2 className="reveal">Your AI marketing team is ready. Let it get to work.</h2>
          <p>Start free for {TRIAL_DAYS} days. No credit card required.</p>
          <div className="actions">
            <AuthLink guestHref="/signup" guestLabel="Start free trial" authedLabel="Go to dashboard" className="btn"><i>→</i></AuthLink>
            <Link href="/contact" className="btn line">Talk to us <i>→</i></Link>
          </div>
          <img className="pit" src="/art/pit.webp" alt="" width={2048} height={860} loading="lazy" />
        </section>
      </main>
      <Footer />
    </div>
  );
}
