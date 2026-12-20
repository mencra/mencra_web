"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const GTM_ID = "GTM-NR2LKN6D";

/**
 * Google Analytics for the public pages of mencra.com. The dashboard is left out on purpose: its
 * links and forms carry our customers' leads (phone numbers, email addresses), which must not reach Analytics.
 *
 * Tag Manager is loaded late on purpose (website audit, 2026-12-21: it cost the home page about 420 ms of blocked time on a phone).
 * It starts at the visitor's first scroll, tap, key press or pointer move, or after 6 seconds if there is none.
 * The visit is still counted; only the load of the script moves out of the way of the page's first seconds.
 */
export function Analytics() {
  const path = usePathname();
  const off = process.env.NODE_ENV !== "production" || path.startsWith("/dashboard");
  useEffect(() => {
    if (off || document.getElementById("gtm-lib")) return;
    const w = window as unknown as { dataLayer?: unknown[] };
    let started = false;
    const events = ["scroll", "pointerdown", "keydown", "touchstart", "mousemove"] as const;
    const start = () => {
      if (started) return;
      started = true;
      events.forEach((e) => window.removeEventListener(e, start));
      clearTimeout(timer);
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      const s = document.createElement("script");
      s.id = "gtm-lib";
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
      document.head.appendChild(s);
    };
    const timer = setTimeout(start, 6000);
    events.forEach((e) => window.addEventListener(e, start, { passive: true, once: true }));
    return () => { clearTimeout(timer); events.forEach((e) => window.removeEventListener(e, start)); };
  }, [off]);
  return null;
}
