"use client";
import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/landing-v2/Logo";
import { AuthLink } from "@/components/landing-v2/AuthLink";
import { GROUPS, SERVICES } from "@/lib/services";
import { BrainCircuit, Mail, MessageCircle, PenLine, SearchCheck, ShieldCheck, Sparkles, Target, TextSearch, ArrowRight, type LucideIcon } from "lucide-react";

/** One icon and one colour per service, so the menu can be scanned by shape rather than read line by line. */
const ICON: Record<string, [LucideIcon, string]> = {
  "business-learning": [BrainCircuit, "#6d28d9"], "keyword-research": [TextSearch, "#3859f9"], "lead-finding": [Target, "#4a46c9"],
  whatsapp: [MessageCircle, "#12704a"], email: [Mail, "#b33d0a"], articles: [PenLine, "#6f7500"],
  "seo-check": [SearchCheck, "#00718c"], "images-and-social": [Sparkles, "#c9089c"], "website-audit": [ShieldCheck, "#035d44"],
};

const LINKS: [string, string][] = [["Services", "/services"], ["Pricing", "/pricing"], ["Blog", "/blog"], ["About", "/about"], ["FAQ", "/faq"]];

export function Nav() {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const close = () => { setMenu(false); (document.activeElement as HTMLElement | null)?.blur(); };
  return (
    <header className="nav">
      <div className="wrap">
        <div className="navbar">
          <Link href="/" className="logo"><Logo size={30} /></Link>
          {LINKS.map(([l, h]) => h !== "/services" ? <a key={h} href={h} className="navlink">{l}</a> : (
            <div key={h} className={menu ? "drop open" : "drop"} onKeyDown={(e) => e.key === "Escape" && close()} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setMenu(false)}>
              <button type="button" className="navlink" aria-expanded={menu} aria-controls="services-menu" onClick={() => setMenu(!menu)}>{l} <i aria-hidden>▾</i></button>
              {/* Always in the page, so search engines can follow every link. */}
              <div className="dropmenu" id="services-menu">
                <div>
                  <div className="mgrid">
                    {GROUPS.filter((g) => g.services.length).map((g) => (
                      <section key={g.id} className="mgroup" aria-label={g.title}>
                        <h3>{g.title}</h3>
                        <ul>
                          {g.services.map((s) => {
                            const [Icon, hue] = ICON[s.slug] ?? [Sparkles, "#4a46c9"];
                            return (
                              <li key={s.slug}>
                                <Link href={`/services/${s.slug}`} onClick={close}>
                                  <span className="mi" style={{ background: hue }}><Icon size={18} strokeWidth={2} aria-hidden="true" /></span>
                                  <span className="mt"><b>{s.name}</b><span>{s.agent}</span></span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </section>
                    ))}
                  </div>
                  <Link href="/services" className="mall" onClick={close}><span>See all services<small>What each AI agent does, and what it needs from you</small></span><ArrowRight size={18} aria-hidden="true" /></Link>
                </div>
              </div>
            </div>
          ))}
          <div className="navend">
            <AuthLink guestHref="/login" guestLabel="Log in" authedLabel={null} className="navlink login" />
            <a href="/#team" className="btn soft sm">Meet the team</a>
            <AuthLink guestHref="/signup" guestLabel="Start free trial" authedLabel="Dashboard" className="btn sm" />
            <button type="button" className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "×" : "≡"}</button>
          </div>
        </div>
        {open && (
          <nav className="drawer" aria-label="Main menu">
            {LINKS.map(([l, h]) => h !== "/services" ? <a key={h} href={h} className="chip" style={{ border: 0 }} onClick={() => setOpen(false)}>{l}</a> : (
              <details key={h} className="drawersub">
                <summary className="chip" style={{ border: 0 }}>{l} ▾</summary>
                {SERVICES.map((s) => <Link key={s.slug} href={`/services/${s.slug}`} className="chip" style={{ border: 0 }} onClick={() => setOpen(false)}>{s.name}</Link>)}
                <Link href="/services" className="btn sm" onClick={() => setOpen(false)}>All services <i>→</i></Link>
              </details>
            ))}
            <AuthLink guestHref="/login" guestLabel="Log in" authedLabel={null} className="chip" />
          </nav>
        )}
      </div>
    </header>
  );
}
