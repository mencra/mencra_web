import "./v3.css";
import Link from "next/link";
import type { CSSProperties } from "react";
import { AsyncFont } from "@/components/landing-v2/AsyncFont";
import { AuthLink } from "@/components/landing-v2/AuthLink";
import { ConnectSiteForm } from "@/components/landing-v2/Hero";
import { BRAND } from "@/lib/brand";
import { HOME_TOP } from "@/lib/faq";
import { TRIAL_DAYS } from "@/lib/plan-limits";
import { Footer } from "./Footer";
import { Nav } from "./Nav";
import { TeamMap } from "./TeamMap";
import { AgentPicture } from "./AgentPicture";
import { Screen } from "./Screen";
import { POSTS } from "@/lib/blog";
import { Lightbox } from "./Lightbox";
import { PlanCards, Reveal, Showcase, Team } from "./Interactive";

/** Made-up logos that hold the place until the owner adds real customers'. Hidden from search engines' and screen
 *  readers' text, so nobody is told these are customers. */
const LOGOS: [string, string, string, React.ReactNode][] = [
  ["Lumora", "#4a46c9", "name-wide", <><circle cx="12" cy="12" r="5" /><path d="M12 1v4M12 19v4M1 12h4M19 12h4M4.5 4.5l2.8 2.8M16.7 16.7l2.8 2.8M19.5 4.5l-2.8 2.8M7.3 16.7l-2.8 2.8" stroke="currentColor" strokeWidth="2" /></>],
  ["Quillon", "#12704a", "", <path d="M12 2 22 12 12 22 2 12Zm0 6-4 4 4 4 4-4Z" fillRule="evenodd" />],
  ["VERDAXA", "#1b1a18", "caps", <path d="M2 4h6l4 9 4-9h6L12 22Z" />],
  ["nimbrel", "#0089ab", "", <path d="M7 19a5 5 0 0 1-.5-10A6.5 6.5 0 0 1 19 10.5a4.3 4.3 0 0 1-1 8.5Z" />],
  ["Orvano", "#b33d0a", "", <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 5a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z" fillRule="evenodd" />],
  ["KESTRIQ", "#3859f9", "caps", <path d="M3 3h6v7l7-7h6l-9 9 9 9h-6l-7-7v7H3Z" />],
  ["Fenvia", "#9a6b00", "", <path d="M4 20C4 9 11 4 20 4c0 11-7 16-16 16Zm2-2 9-9" stroke="currentColor" strokeWidth="1.5" />],
  ["solvique", "#c9089c", "", <><rect x="2" y="2" width="9" height="9" rx="2" /><rect x="13" y="13" width="9" height="9" rx="2" /><circle cx="17.5" cy="6.5" r="4.5" /><circle cx="6.5" cy="17.5" r="4.5" /></>],
  ["Marlowin", "#46022f", "serif", <path d="M2 20V4l10 9 10-9v16h-5v-6l-5 4-5-4v6Z" />],
];

const Dummy = ({ n }: { n: number }) => {
  const [name, color, style, mark] = LOGOS[n - 1];
  return (
    <div className="tile" aria-hidden>
      <span className={`dummy ${style}`} style={{ color }}><svg viewBox="0 0 24 24" fill="currentColor">{mark}</svg>{name}</span>
    </div>
  );
};
const Fact = ({ big, text }: { big: string; text: string }) => <div className="tile wide"><b>{big}</b><span>{text}</span></div>;
const LANES = [
  <><Fact big="24/7" text="WhatsApp replies at any hour, once you switch it on." /><Dummy n={1} /><Dummy n={2} /><Dummy n={3} /></>,
  <><Dummy n={4} /><Fact big="2·5·7" text="Follow-ups after 2, 5 and 7 more days if nobody answers." /><Dummy n={5} /><Dummy n={6} /></>,
  <><Dummy n={7} /><Dummy n={8} /><Fact big="8 pm" text="Your daily summary arrives on WhatsApp." /><Dummy n={9} /></>,
];

const FEATURES: { id: string; slug: string; agent: string; tag: string; title: [string, string]; text: string; points: string[]; scene: string; colors: [string, string, string] }[] = [
  { id: "brain", slug: "business-learning", agent: "Mr. Brain", tag: "Your business", title: ["It learns", "what you sell"], text: "Mr. Brain reads up to 300 pages of your website and writes down your services, your customers and the way you speak. The whole team works from it.", points: ["Each fact is kept with the page it came from", "Correct anything it got wrong", "Uses Search Console if you connect it"], scene: "hero", colors: ["#eef7ff", "#001433", "#3859f9"] },
  { id: "keywords", slug: "keyword-research", agent: "Mr. Keyword", tag: "Keywords", title: ["Find what people", "search for"], text: "Mr. Keyword looks for searches that fit your business before an article is started.", points: ["Shows where each keyword came from", "Never invents search numbers", "Fills the pages you are missing"], scene: "write", colors: ["#fff8e6", "#3a2600", "#9a6b00"] },
  { id: "leads", slug: "lead-finding", agent: "Mr. Leads", tag: "Leads", title: ["Find the businesses", "most likely to buy"], text: "Mr. Leads searches public business information, such as maps and listings, for businesses that match your ideal customer.", points: ["Every lead shows why it was chosen", "Remove anyone you do not want contacted", "Runs daily, on weekdays or weekly"], scene: "leads", colors: ["#f4f3f0", "#141311", "#4a46c9"] },
  { id: "whatsapp", slug: "whatsapp", agent: "Mr. WhatsApp", tag: "WhatsApp", title: ["Talk to them", "on WhatsApp"], text: "Leads with WhatsApp get a short first message from your own number, and their replies are answered at any hour.", points: ["Replies in the customer's language", "Sends a meeting link when someone is ready (with Google Calendar)", "Stops as soon as a person asks"], scene: "talk", colors: ["#ecfbf0", "#05260f", "#12704a"] },
  { id: "email", slug: "email", agent: "Mr. Email", tag: "Email", title: ["No WhatsApp?", "It emails them"], text: "Mr. Email writes to them from your own Gmail. You can also send one group email to many people.", points: ["Follow-ups and one inbox for replies", "Every email has an unsubscribe link", "A new address starts with a few emails a day"], scene: "talk", colors: ["#fff3ed", "#381005", "#b33d0a"] },
  { id: "content", slug: "articles", agent: "Mr. Writer", tag: "Articles", title: ["Articles on", "your schedule"], text: "Mr. Writer researches the topic, writes the article in your tone and checks its quality. Nothing is published until you approve it, unless you turn on auto-publish.", points: ["Links to your own pages", "Publishes to WordPress or a webhook", "“Write 2 articles every day at 9” is enough"], scene: "write", colors: ["#fbffe0", "#102b03", "#6f7500"] },
  { id: "seo", slug: "seo-check", agent: "Mr. SEO", tag: "SEO check", title: ["Checked before", "you see it"], text: "When you order an article in the chat or ask for a check, Mr. SEO runs more than 20 on-page checks and gives a score.", points: ["Title, description, headings and links", "Keyword use", "A weak draft can be sent back to be rewritten"], scene: "audit", colors: ["#eafaff", "#00232e", "#00718c"] },
  { id: "stories", slug: "images-and-social", agent: "Mr. Image", tag: "Images & stories", title: ["Pictures and a", "Web Story too"], text: "Order an article in the chat and Mr. Image makes its pictures. It can become a Web Story for you to review, with social drafts that you publish.", points: ["Pictures matched to your headings", "Google Web Story from the article", "Drafts for Facebook, Instagram, LinkedIn and X"], scene: "story", colors: ["#fff0f9", "#46022f", "#c9089c"] },
];

const DAY = [["At your chosen time", "Leads are found and articles prepared"], ["In your sending hours", "First messages and follow-ups go out"], ["Any time", "Customers get an answer and calls are booked"], ["When a person is needed", "Your team gets a WhatsApp alert"], ["Evening", "You get the daily summary, if there was activity"]];

export default function Landing() {
  return (
    <div className="v3">
      <AsyncFont href="https://fonts.googleapis.com/css2?family=Figtree:wght@300..800&display=swap" />
      <Reveal />
      <Lightbox />
      <Nav />
      <main id="main">
        <section className="hero">
          <div className="scene"><img src="/art/hero.webp" srcSet="/art/hero-1100.webp 1100w, /art/hero.webp 2048w" sizes="100vw" alt="" width={2048} height={1000} fetchPriority="high" /></div>
          <div className="fade" />
          <div className="wrap herogrid">
            <h1>Your AI marketing team, day and night</h1>
            <div className="herocopy">
              <p>Finds leads, messages them on WhatsApp and email, writes articles and audits your site.</p>
              <AuthLink guestHref="/signup" guestLabel="Start free trial" authedLabel="Go to dashboard" className="btn white"><i>→</i></AuthLink><br />
              <div className="heroconnect"><ConnectSiteForm label="Connect website" guestOnly /></div>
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
          <h2 className="big reveal">One dashboard for all your marketing</h2>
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
          <h2 className="mid center">What each AI agent does for your business</h2>
          <p className="lead" style={{ maxWidth: 620, marginBottom: 32 }}>Lead generation, WhatsApp and email outreach, keyword research, article writing, SEO checks and website audits, each handled by its own agent.</p>
          <p className="swipehint">Swipe to see each agent →</p>
          <div className="rail">
          {FEATURES.map((f) => (
            <section key={f.id} id={f.id} className="feature" style={{ "--bg": f.colors[0], "--fg": f.colors[1], "--accent": f.colors[2] } as CSSProperties}>
              <div className="txt">
                <span className="tag">{f.agent} · {f.tag}</span>
                <h3 className="mid">{f.title[0]} <span>{f.title[1]}</span></h3>
                <p>{f.text}</p>
                <ul className="checks">{f.points.map((x) => <li key={x}>{x}</li>)}</ul>
                <div className="actions">
                  <AuthLink guestHref="/signup" guestLabel="Start free trial" authedLabel="Go to dashboard" className="btn tint"><i>→</i></AuthLink>
                  <a href="#pricing" className="btn white">See plans</a>
                </div>
              </div>
              <div className="picture framed"><img src={`/art/${f.scene}.webp`} alt="" width={860} height={1120} loading="lazy" /><AgentPicture slug={f.slug} sizes="(max-width: 900px) 90vw, 500px" className="shot" /></div>
            </section>
          ))}
          </div>
        </div>

        <section className="wrap" id="audit">
          <div className="split reveal">
            <div className="top">
              <h2 className="mid">A website audit that <span>shows what to fix</span></h2>
              <div>
                <p>Up to 200 pages are checked for broken links, titles, descriptions and security. Up to 10 are opened in a real Chrome browser for phone speed, errors and Lighthouse results.</p>
                <AuthLink guestHref="/signup" guestLabel="Audit my website" authedLabel="Go to dashboard" className="btn sm"><i>→</i></AuthLink>
              </div>
            </div>
            <div className="picture framed"><img src="/art/audit.webp" alt="" width={1720} height={840} loading="lazy" /><Screen id="audit" sizes="(max-width: 900px) 90vw, 560px" className="shot" /></div>
          </div>
        </section>

        <section className="pad" id="team">
          <h2 className="mid reveal center">Meet the team that works for you</h2>
          <Team />
        </section>

        <section className="wrap pad" id="how">
          <h2 className="mid reveal center">Set it up once, then it runs on your schedule</h2>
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
          <h2 className="mid reveal center">Frequently asked questions</h2>
          <div className="faq">{HOME_TOP.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
          <p className="center" style={{ marginTop: 28 }}><Link href="/faq" className="btn line">View all questions <i>→</i></Link></p>
        </section>

        <section className="wrap center" id="guides" style={{ paddingBottom: 48 }}>
          <p style={{ textDecoration: "underline" }}>{POSTS.map((p) => <Link key={p.slug} href={`/blog/${p.slug}`}>{p.title}</Link>)}</p>
        </section>

        <section className="closing">
          <h2 className="reveal">Your AI marketing team is ready. Let it get to work.</h2>
          <p>Start free for {TRIAL_DAYS} days. No credit card required.</p>
          <div className="actions">
            <AuthLink guestHref="/signup" guestLabel="Start free trial" authedLabel="Go to dashboard" className="btn"><i>→</i></AuthLink>
            <Link href="/contact" className="btn line">Talk to us <i>→</i></Link>
          </div>
          <img className="pit" src="/art/pit.webp" srcSet="/art/pit-1100.webp 1100w, /art/pit.webp 2048w" sizes="100vw" alt="" width={2048} height={860} loading="lazy" />
        </section>
      </main>
      <Footer />
    </div>
  );
}
