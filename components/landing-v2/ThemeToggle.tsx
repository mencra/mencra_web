"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { THEME_KEY } from "./theme";

/** Switches the marketing pages between night and day. */
export function ThemeToggle() {
  const [light, setLight] = useState(false);
  useEffect(() => { setLight(document.documentElement.getAttribute("data-mk") === "light"); }, []);
  const flip = () => {
    const next = !light;
    setLight(next);
    if (next) document.documentElement.setAttribute("data-mk", "light");
    else document.documentElement.removeAttribute("data-mk");
    try { localStorage.setItem(THEME_KEY, next ? "light" : "dark"); } catch { /* private mode: the choice lasts for this visit */ }
  };
  return (
    <button type="button" onClick={flip} aria-label={light ? "Switch to night theme" : "Switch to day theme"} title={light ? "Night theme" : "Day theme"} className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[var(--mk-ink)] hover:bg-[var(--mk-soft)] max-[380px]:h-9 max-[380px]:w-9">
      {light ? <Moon size={19} aria-hidden /> : <Sun size={19} aria-hidden />}
    </button>
  );
}
