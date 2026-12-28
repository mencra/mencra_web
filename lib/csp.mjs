/** The Content Security Policy, written once for next.config.mjs and middleware.ts.
 *  Developer guide P23: with CSP_NONCE=1 scripts need a per-request nonce instead of 'unsafe-inline'. */
export function buildCsp(nonce) {
  const dev = process.env.NODE_ENV !== "production";
  const inline = nonce ? `'nonce-${nonce}'` : "'unsafe-inline'";
  return [
    "default-src 'self'",
    // googletagmanager: the owner's Tag Manager (components/Analytics.tsx). checkout.razorpay.com: the payment window.
    // accounts.google.com/gsi: Google One Tap (components/GoogleOneTap.tsx).
    `script-src 'self' ${inline} https://accounts.google.com/gsi/client https://www.googletagmanager.com https://checkout.razorpay.com${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://accounts.google.com/gsi/style",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    "media-src 'self' blob: https:",
    // localhost is for the dev server only.
    `connect-src 'self' https: wss:${dev ? " http://localhost:* ws://localhost:*" : ""}`,
    "frame-src 'self' https: blob: data:",
    // PostHog session replay compresses in a worker made from a blob.
    "worker-src 'self' blob:",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");
}
