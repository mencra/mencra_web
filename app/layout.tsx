import { cspNonce } from "@/lib/nonce";
import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./redesign.css";
import { StoreProvider } from "@/lib/store";
import { BRAND, SITE_URL } from "@/lib/brand";
import { ThemeProvider } from "@/components/theme-provider";
import { Analytics } from "@/components/Analytics";
import PostHogProvider from "@/components/PostHogProvider";

// Self-hosted (app/fonts/README.md): no download from Google at build time, so a Google Fonts hiccup can no longer fail a deployment.
const manrope = localFont({ src: "./fonts/manrope-latin-wght-normal.woff2", weight: "200 800", variable: "--font-manrope", display: "swap", adjustFontFallback: "Arial" });
const jakarta = localFont({ src: "./fonts/plus-jakarta-sans-latin-wght-normal.woff2", weight: "200 800", variable: "--font-jakarta", display: "swap", adjustFontFallback: "Arial" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${BRAND.name}: AI Marketing Software for Small Business`, template: `%s · ${BRAND.name}` },
  description: "AI marketing software for small business: finds leads, follows up on WhatsApp and email, writes SEO articles, audits your site. 7 days free, from $5.",
  applicationName: BRAND.name,
  openGraph: { type: "website", locale: "en_US", url: SITE_URL, siteName: BRAND.name, title: `${BRAND.name}: AI Marketing Software for Small Business`, description: "Find leads, message them on WhatsApp and email, publish articles and fix your website, with one AI marketing team." },
  twitter: { card: "summary_large_image", title: `${BRAND.name}: AI Marketing Software for Small Business`, description: "Find leads, message them on WhatsApp and email, publish articles and fix your website, with one AI marketing team." },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const nonce = cspNonce();
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${manrope.variable} ${jakarta.variable}`}>
        <ThemeProvider nonce={nonce} attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <StoreProvider>{children}</StoreProvider>
        </ThemeProvider>
        <Analytics />
        <PostHogProvider />
      </body>
    </html>
  );
}
