"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";

const GTM_ID = "GTM-NR2LKN6D";

/**
 * Google Analytics for the public pages of mencra.com. The dashboard is left out on purpose: its
 * links and forms carry our customers' leads (phone numbers, email addresses), which must not reach Analytics.
 */
export function Analytics() {
  const path = usePathname();
  if (process.env.NODE_ENV !== "production" || path.startsWith("/dashboard")) return null;
  return (
    <>
      <Script id="gtag-lib" src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} strategy="afterInteractive" />
      <Script id="gtag-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
      </Script>
    </>
  );
}
