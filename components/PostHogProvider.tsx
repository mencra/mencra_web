"use client";

import { sharedGet } from "@/lib/shared-get";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { attachClient, track } from "@/lib/analytics/track";

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const PLAN_NAME: Record<string, string> = { free: "free", starter: "pro", growth: "max" };

/**
 * PostHog for product analytics (who signs up, where setup stops, what breaks). Loaded late on purpose, like Tag Manager
 * in components/Analytics.tsx: it starts at the visitor's first scroll, tap, key press or pointer move, or after 6 s,
 * so the page's first seconds are not slowed (website audit, 2026-12-21).
 *
 * Privacy (customers' leads and chats are on these pages):
 *  - autocapture OFF: only the events we name are sent;
 *  - the address is sent without its query string;
 *  - session replay (if switched on in PostHog) masks every input and all text;
 *  - the person is the Supabase user id, never an email. Plan and signup answers (country, business type, goal, source) are the only person data.
 *  - everything goes through our own domain (/ingest), not straight to PostHog.
 * Off in development unless NEXT_PUBLIC_POSTHOG_DEV=1. Visit any page with ?internal=1 once to mark this browser as the team's: its events are tagged is_internal.
 */
export default function PostHogProvider() {
  const path = usePathname();

  useEffect(() => {
    if (!KEY) return;
    if (process.env.NODE_ENV !== "production" && !process.env.NEXT_PUBLIC_POSTHOG_DEV) return;
    let started = false;
    const events = ["scroll", "pointerdown", "keydown", "touchstart", "mousemove"] as const;
    const stop = () => { events.forEach((e) => window.removeEventListener(e, start)); clearTimeout(timer); };

    async function start() {
      if (started) return;
      started = true;
      stop();
      const { default: posthog } = await import("posthog-js");
      posthog.init(KEY!, {
        api_host: "/ingest",
        ui_host: "https://us.posthog.com",
        autocapture: false,
        capture_pageview: false,
        capture_pageleave: false,
        person_profiles: "identified_only",
        persistence: "localStorage+cookie",
        disable_surveys: true,
        session_recording: { maskAllInputs: true, maskTextSelector: "*" },
        sanitize_properties: (p) => {
          for (const k of ["$current_url", "$referrer"]) if (typeof p[k] === "string") p[k] = (p[k] as string).split("?")[0].split("#")[0];
          return p;
        },
      });
      try {
        if (new URLSearchParams(location.search).get("internal") === "1") localStorage.setItem("mencra.internal", "1");
        if (localStorage.getItem("mencra.internal") === "1") posthog.register({ is_internal: true });
      } catch { /* storage blocked */ }
      attachClient(posthog);

      // Who is this? The Supabase session is read locally (no network); the person is the user id only.
      try {
        const { createClient } = await import("@/lib/supabase/client");
        const sb = createClient();
        const identify = async (user: { id: string; user_metadata?: any } | null | undefined) => {
          if (!user) return;
          const s = user.user_metadata?.signup || {};
          posthog.identify(user.id, { country: s.country, business_type: s.businessType, goal: s.goal, source: s.source });
          const r = await sharedGet("/api/plan", 15000).catch(() => null);
          if (r?.ok && r.plan) posthog.setPersonProperties({ plan: PLAN_NAME[r.plan] ?? r.plan, is_paying: r.plan === "starter" || r.plan === "growth" });
        };
        const { data } = await sb.auth.getSession();
        await identify(data.session?.user);
        sb.auth.onAuthStateChange((evt, session) => {
          if (evt === "SIGNED_OUT") posthog.reset();
          else if (evt === "SIGNED_IN") void identify(session?.user);
        });
      } catch { /* analytics must never break the page */ }
    }

    const timer = setTimeout(start, 6000);
    events.forEach((e) => window.addEventListener(e, start, { passive: true, once: true }));

    // Which signup, login, pricing and contact buttons are pressed, without touching every component.
    const onClick = (ev: MouseEvent) => {
      const a = (ev.target as Element | null)?.closest?.("a");
      const href = a?.getAttribute("href") || "";
      if (a && /^\/(signup|login|pricing|contact)/.test(href)) {
        track("cta_clicked", { href: href.split("?")[0], label: (a.textContent || "").trim().slice(0, 40), page: location.pathname });
      }
    };
    document.addEventListener("click", onClick, true);
    return () => { stop(); document.removeEventListener("click", onClick, true); };
  }, []);

  // One page view per page the visitor opens (no query string).
  useEffect(() => {
    track("$pageview");
    if (path === "/pricing") track("pricing_viewed");
  }, [path]);

  return null;
}
