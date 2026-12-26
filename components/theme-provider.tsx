"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { ThemeProvider as NextThemesProvider, type ThemeProviderProps } from "next-themes";

/** Every dashboard page except the home one (the AI Agent Network) is light and uses the redesign in app/redesign.css. */
export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  const path = usePathname();
  const inner = !!path && path.startsWith("/dashboard/");
  // White or Black, chosen on the Account page. Black is the same pages with the colours turned over (app/redesign.css).
  const [black, setBlack] = React.useState(false);
  React.useEffect(() => {
    const read = () => { try { setBlack(localStorage.getItem("mc-mode") === "black"); } catch { /* storage blocked */ } };
    read();
    window.addEventListener("mc-mode", read);
    window.addEventListener("storage", read);
    return () => { window.removeEventListener("mc-mode", read); window.removeEventListener("storage", read); };
  }, []);
  React.useEffect(() => {
    document.documentElement.classList.toggle("mc-inner", inner);
    document.documentElement.classList.toggle("mc-black", inner && black);
  }, [inner, black]);
  return <NextThemesProvider {...props} forcedTheme={inner ? "light" : undefined}>{children}</NextThemesProvider>;
}
