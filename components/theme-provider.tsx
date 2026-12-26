"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { ThemeProvider as NextThemesProvider, type ThemeProviderProps } from "next-themes";

/** Every dashboard page except the home one (the AI Agent Network) is light and uses the redesign in app/redesign.css. */
export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  const path = usePathname();
  const inner = !!path && path.startsWith("/dashboard/");
  React.useEffect(() => {
    document.documentElement.classList.toggle("mc-inner", inner);
  }, [inner]);
  return <NextThemesProvider {...props} forcedTheme={inner ? "light" : undefined}>{children}</NextThemesProvider>;
}
