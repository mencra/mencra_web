import type { Metadata } from "next";
import Landing from "@/components/landing-v3/Landing";
import { homeStructuredData } from "@/lib/structured-data";

// The canonical is the real domain: a copy served from another address (a *.vercel.app preview) is not indexed as a duplicate.
export const metadata: Metadata = { alternates: { canonical: "/", languages: { en: "/", "x-default": "/" } } };

/** Home page. The previous pixel-art landing (components/landing-pixel) is kept in git history. */
export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeStructuredData()).replace(/</g, "\u003c") }} />
      <Landing />
      {/* Google One Tap is not loaded here any more: its script and its 403 console error cost the home page speed and the best-practices score (audit 2026-12-21). It stays on /login and /signup. */}
    </>
  );
}
