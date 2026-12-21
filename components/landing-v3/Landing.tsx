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
import { Screen, shotProps } from "./Screen";
import { POSTS } from "@/lib/blog";
import { Lightbox } from "./Lightbox";
import { BarChart3, BellRing, BookOpen, BrainCircuit, CalendarCheck, Mail, Megaphone, MessageCircle, PenLine, ScanSearch, Share2, Sparkles, Target, TextSearch, type LucideIcon } from "lucide-react";
import { PlanCards, Reveal, Showcase, Team } from "./Interactive";

/** What the team does on its own, one card each, in the strip under the first heading. Every line is something the product does today
 *  (each one is described on its own page further down). The invented customer logos that stood here until 2026-12-21 are gone: a visitor must
 *  never be led to think made-up companies are customers. Real customer logos go here only with the customer's permission. */
const AUTOMATED: { icon: LucideIcon; name: string; text: string; hue: string }[][] = [
  [
    { icon: Target, name: "Finds leads", text: "Businesses likely to buy, with a reason why each fits.", hue: "#4a46c9" },
    { icon: MessageCircle, name: "WhatsApp chats", text: "Messages leads and answers replies at any hour.", hue: "#12704a" },
    { icon: Mail, name: "Email chats", text: "Writes and follows up from your own Gmail.", hue: "#b33d0a" },
    { icon: Megaphone, name: "Email broadcast", text: "One group email to many, with an unsubscribe link.", hue: "#9a6b00" },
    { icon: CalendarCheck, name: "Books calls", text: "Offers free times and sends the Meet link.", hue: "#0b5fa5" },
    { icon: BellRing, name: "Reminders and alerts", text: "Reminds leads 24 h and 1 h before; alerts you when a person is needed.", hue: "#c2410c" },
    { icon: BarChart3, name: "Daily report", text: "A summary of your day, sent to you on WhatsApp.", hue: "#035d44" },
  ],
  [
    { icon: PenLine, name: "Writes articles", text: "In your tone. You approve before it goes live.", hue: "#6f7500" },
    { icon: Sparkles, name: "Makes pictures", text: "Images for each article, matched to its headings.", hue: "#c9089c" },
    { icon: TextSearch, name: "Finds keywords", text: "The searches your customers type, that fit your business.", hue: "#3859f9" },
    { icon: ScanSearch, name: "Checks your website", text: "Audits up to 200 pages and shows what to fix.", hue: "#00718c" },
    { icon: BrainCircuit, name: "Learns your business", text: "Reads your site so every message sounds like you.", hue: "#6d28d9" },
    { icon: Share2, name: "Social drafts", text: "Posts for Facebook, Instagram, LinkedIn and X to review.", hue: "#be185d" },
    { icon: BookOpen, name: "Web Stories", text: "Turns an article into a Google Web Story.", hue: "#0f766e" },
  ],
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

/** The three articles shown on the home page: the product, the first thing customers ask for, and the safest way to use WhatsApp. */
const HOME_POSTS = ["what-is-mencra", "ai-lead-generation-for-small-business", "whatsapp-marketing-without-getting-restricted"].flatMap((slug) => POSTS.filter((p) => p.slug === slug));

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
            <h1>AI marketing software that finds customers and talks to them for you</h1>
            <div className="herocopy">
              <p><b>Your AI marketing team, day and night.</b> It finds leads, messages them on WhatsApp and email, writes articles and audits your site.</p>
              <AuthLink guestHref="/signup" guestLabel="Start free trial" authedLabel="Go to dashboard" className="btn white"><i>→</i></AuthLink><br />
              <div className="heroconnect"><span className="heroor">Or let it read your website first:</span><ConnectSiteForm label="Check my website free" guestOnly /></div>
              <small>{TRIAL_DAYS} days free. No credit card.</small>
            </div>
          </div>
        </section>

        <div className="wrap panel">
          <p>Built for consultants, clinics, local services and suppliers. Set it once and <b>it keeps working</b>.</p>
          <h2 className="autohead">Everything MenCra does for you, automatically</h2>
          <p className="autosub">Your AI team works in the background, all day, so you do not have to. Each card is one job it does for you.</p>
          <div className="marquee auto" role="list" aria-label="What MenCra does for you">
            {AUTOMATED.map((row, r) => (
              <div key={r} className={`lane${r % 2 ? " rev" : ""}`}>
                {[0, 1].map((copy) => (
                  <div key={copy} className="group" aria-hidden={copy === 1 ? true : undefined}>
                    {row.map(({ icon: Icon, name, text, hue }) => (
                      <div key={name} className="tile job" role={copy === 0 ? "listitem" : undefined} style={{ "--hue": hue } as CSSProperties}>
                        <span className="ico"><Icon size={22} strokeWidth={2} aria-hidden="true" /></span>
                        <span className="jt"><b>{name}</b><span>{text}</span></span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ))}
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
          <h2 className="mid reveal center">MenCra pricing: free for 7 days, then $5 or $15 a month</h2>
          <p className="lead">Every number is a daily maximum.</p>
          <PlanCards />
        </section>

        <section className="wrap pad" id="faq">
          <h2 className="mid reveal center">Frequently asked questions</h2>
          <div className="faq">{HOME_TOP.map((f) => <details key={f.q}><summary><h3>{f.q}</h3></summary><p>{f.a}</p></details>)}</div>
          <p className="center" style={{ marginTop: 28 }}><Link href="/faq" className="btn line">View all questions <i>→</i></Link></p>
        </section>

        <section className="wrap center pad" id="guides" style={{ paddingBottom: 56 }}>
          <h2 className="mid reveal">From the {BRAND.name} blog</h2>
          <p className="lead" style={{ maxWidth: 560, margin: "0 auto" }}>Plain guides on finding customers, WhatsApp and email follow-ups, articles and website health.</p>
          <ul className="blogcards">
            {HOME_POSTS.map((p) => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`} className="blogcard">
                  <span className="cv"><img {...shotProps(p.cover)} sizes="(max-width: 900px) 90vw, 380px" alt="" loading="lazy" /></span>
                  <span className="bd">
                    <span className="cat">{p.category}</span>
                    <h3>{p.title}</h3>
                    <p>{p.description}</p>
                    <span className="rd">Read the article →</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p style={{ marginTop: 28 }}><Link href="/blog" className="btn line">All articles <i>→</i></Link></p>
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
