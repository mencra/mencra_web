"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { THEME_KEY } from "./theme";

/** Switches the marketing pages between night and day. */
export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.getAttribute("data-mk") === "dark"); }, []);
  const flip = () => {
    const next = !dark;
    setDark(next);
    if (next) document.documentElement.setAttribute("data-mk", "dark");
    else document.documentElement.removeAttribute("data-mk");
    try { localStorage.setItem(THEME_KEY, next ? "dark" : "light"); } catch { /* private mode: the choice lasts for this visit */ }
  };
  return (
    <button type="button" onClick={flip} aria-label={dark ? "Switch to day theme" : "Switch to night theme"} title={dark ? "Day theme" : "Night theme"} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[var(--mk-ink)] hover:bg-[var(--mk-soft)] max-[380px]:h-9 max-[380px]:w-9">
      {dark ? <Sun size={19} aria-hidden /> : <Moon size={19} aria-hidden />}
    </button>
  );
}
