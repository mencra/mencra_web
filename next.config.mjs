import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Without this, Next.js walks up from this folder looking for a single lockfile to infer the
  // "workspace root" — and D:\Trip_traveling_guide_auto_dashboard has several sibling projects
  // each with their own lockfile, so it gave up and fell back to watching all of D:\ (including
  // system folders like "System Volume Information"). That's what was making every dev-server
  // request take 5-30s and eventually corrupting the webpack cache. Pinning the root to this
  // project folder stops the climb. (Next 14.2.x still nests this under `experimental` — it's a
  // top-level option in newer versions.)
  // staleTimes.dynamic: a dashboard page you opened in the last 30 s comes back from the browser's own cache the instant you click it (a page whose data is read on the server
  // otherwise waits for that request); the page still refreshes its numbers behind the scenes.
  experimental: { outputFileTracingRoot: __dirname, staleTimes: { dynamic: 30, static: 180 } },
  // The old /app/** area was retired in favour of /dashboard/**. Old bookmarks and links already
  // stored in chat messages / emails keep working through these redirects (temporary, 307).
  poweredByHeader: false,
  // PostHog goes through our own domain, so ad blockers do not cut it and the visitor only talks to mencra.com (components/PostHogProvider.tsx).
  skipTrailingSlashRedirect: true,
  async rewrites() {
    return [
      { source: "/ingest/static/:path*", destination: "https://us-assets.i.posthog.com/static/:path*" },
      { source: "/ingest/array/:path*", destination: "https://us-assets.i.posthog.com/array/:path*" },
      { source: "/ingest/:path*", destination: "https://us.i.posthog.com/:path*" },
    ];
  },
  // Security headers on every response (website audit, 2026-11-16: only HSTS was set, and the login page could be framed by any site).
  //  - frame-ancestors 'none' + X-Frame-Options: nothing may embed this app in a frame (clickjacking). The app embeds no iframes of its own.
  //  - script-src keeps 'unsafe-inline' because Next.js writes inline bootstrap scripts; a nonce-based CSP is the next step.
  //  - connect-src is https:/wss: because the dashboard talks to Supabase, the agent server (Socket.io) and Google.
  //  - microphone=(self) is kept for the voice input in the chat.
  async headers() {
    const csp = [
      "default-src 'self'",
      // www.googletagmanager.com: the owner's Google Tag Manager (components/Analytics.tsx).
      // checkout.razorpay.com: the Razorpay payment window script (components/dashboard/BillingSection.tsx); its iframe and calls are covered by frame-src/connect-src https:.
  // accounts.google.com/gsi/*: Google One Tap (components/GoogleOneTap.tsx) loads its script and styles from there; connect-src and frame-src already allow https:.
      `script-src 'self' 'unsafe-inline' https://accounts.google.com/gsi/client https://www.googletagmanager.com https://checkout.razorpay.com${process.env.NODE_ENV === "production" ? "" : " 'unsafe-eval'"}`,
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://accounts.google.com/gsi/style",
      "font-src 'self' data: https://fonts.gstatic.com",
      "img-src 'self' data: blob: https:",
      "media-src 'self' blob: https:",
      // localhost is for the dev server only; a production page has no reason to talk to a program on the visitor's own computer.
      `connect-src 'self' https: wss:${process.env.NODE_ENV === "production" ? "" : " http://localhost:* ws://localhost:*"}`,
      "frame-src 'self' https: blob: data:",
      // PostHog session replay compresses in a worker made from a blob.
      "worker-src 'self' blob:",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
    ].join("; ");
    return [
      // Pictures: kept by the browser for a week, then refreshed in the background. Without this they are asked for again on every visit.
      ...["shots", "art", "agents", "brand"].map((dir) => ({ source: `/${dir}/:file*`, headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=31536000" }] })),
      // The share picture had no cache time at all (website audit, 2026-12-21).
      { source: "/opengraph-image.png", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }] },
      { source: "/.well-known/security.txt", headers: [{ key: "Content-Type", value: "text/plain; charset=utf-8" }] },
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=(), payment=(), usb=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // www.mencra.com showed Vercel's error 402 (a domain pointed at a disabled deployment). Once the name is added to this project in Vercel → Settings → Domains, it goes to the bare domain.
      { source: "/:path*", has: [{ type: "host", value: "www.mencra.com" }], destination: "https://mencra.com/:path*", permanent: true },
      // the first five blog posts were replaced by one article
      ...["what-is-an-ai-marketing-team", "find-business-leads-small-business", "whatsapp-follow-up-small-business", "get-your-business-recommended-by-ai", "website-seo-audit-checklist"].map((slug) => ({ source: `/blog/${slug}`, destination: "/blog/what-is-mencra", permanent: true })),
      { source: "/help", destination: "/faq", permanent: true },
      { source: "/app", destination: "/dashboard", permanent: false },
      { source: "/app/billing", destination: "/dashboard/account", permanent: false },
      { source: "/app/:path*", destination: "/dashboard/:path*", permanent: false },
    ];
  },
};
export default nextConfig;
