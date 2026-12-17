"use client";
import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/landing-v2/Logo";
import { AuthLink } from "@/components/landing-v2/AuthLink";

const LINKS: [string, string][] = [["AI team", "/#agents"], ["How it works", "/#leads"], ["Website audit", "/#audit"], ["Services", "/services"], ["Pricing", "/pricing"], ["About", "/about"], ["FAQ", "/#faq"]];

export function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="nav">
      <div className="wrap">
        <div className="navbar">
          <Link href="/" className="logo"><Logo size={30} /></Link>
          {LINKS.map(([l, h]) => <a key={h} href={h} className="navlink">{l}</a>)}
          <div className="navend">
            <AuthLink guestHref="/login" guestLabel="Log in" authedLabel={null} className="navlink login" />
            <a href="/#team" className="btn soft sm">Meet the team</a>
            <AuthLink guestHref="/signup" guestLabel="Start free trial" authedLabel="Dashboard" className="btn sm" />
            <button type="button" className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "×" : "≡"}</button>
          </div>
        </div>
        {open && (
          <nav className="drawer" aria-label="Main menu">
            {LINKS.map(([l, h]) => <a key={h} href={h} className="chip" style={{ border: 0 }} onClick={() => setOpen(false)}>{l}</a>)}
            <AuthLink guestHref="/login" guestLabel="Log in" authedLabel={null} className="chip" />
          </nav>
        )}
      </div>
    </header>
  );
}
