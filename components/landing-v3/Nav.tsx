"use client";
import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/landing-v2/Logo";
import { AuthLink } from "@/components/landing-v2/AuthLink";
import { SERVICES } from "@/lib/services";

const LINKS: [string, string][] = [["AI team", "/#agents"], ["How it works", "/#leads"], ["Services", "/services"], ["Pricing", "/pricing"], ["Blog", "/blog"], ["About", "/about"], ["FAQ", "/faq"]];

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
                  <ul>{SERVICES.map((s) => <li key={s.slug}><Link href={`/services/${s.slug}`} onClick={close}><b>{s.name}</b><span>{s.agent}</span></Link></li>)}</ul>
                  <Link href="/services" className="btn sm" onClick={close}>All services <i>→</i></Link>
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
