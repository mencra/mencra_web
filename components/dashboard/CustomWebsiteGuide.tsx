"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import SiteConnect from "@/components/SiteConnect";

/** /dashboard/connect/custom-website — everything needed to connect a website that is not WordPress, in the order
 *  a person does it. The request described here is what lib/site-connect.ts documents; change them together. */

const HOW: [string, string][] = [
  ["MenCra writes", "You order an article, or your schedule prepares one."],
  ["It is sent to your site", "When it is published, MenCra sends it to one address on your website, signed with your secret."],
  ["Your site shows it", "Your website checks the signature, saves the article and displays it in your own design."],
];

const NEED = [
  "A website you can add code to (Next.js, Node, PHP or anything that accepts a POST request).",
  "Access to its environment variables or server settings, to save the secret.",
  "A way to deploy the change. Your address must be public: localhost will not work.",
  "About 15 minutes. An AI coding tool or your developer can do the code part.",
];

const SENDS: [string, string, string][] = [
  ["Connection test", `{"type":"ping","sentAt":"…"}`, "Reply 200 and change nothing."],
  ["New or updated article", `{"id","type":"article","title","body","images"}`, "Save it under that id. The body is Markdown."],
  ["Remove an article", `{"id","action":"unpublish","body":null}`, "Remove or hide the article with that id."],
];

const HELP: [string, string][] = [
  ["The test says 401", "The secret on your website is not the one from step 1. Copy it again, save it as MENCRA_WEBHOOK_SECRET and redeploy."],
  ["The test says 404", "Nothing is at that address. Check the spelling and that the new file is live on your website."],
  ["The test says 500 or another code", "Your code ran and failed. Look at your website’s server logs; a missing environment variable is the usual cause."],
  ["It could not reach the endpoint", "The address must be public and start with https://. A firewall or bot protection can also block the request."],
  ["I lost the secret", "Press “Make a new one” in step 1, then update the value on your website."],
  ["My site is WordPress", "You do not need any code. Use the WordPress card on the Connect page."],
];

export default function CustomWebsiteGuide() {
  const [connected, setConnected] = useState<boolean | null>(null);
  useEffect(() => {
    fetch("/api/integrations").then((r) => r.json()).then((r) => setConnected(!!r.items?.some((i: { type: string; status: string }) => i.type === "webhook" && i.status === "connected"))).catch(() => {});
  }, []);

  return (
    <div className="cw-page -m-3 min-h-[calc(100%+1.5rem)] sm:-m-4 sm:min-h-[calc(100%+2rem)]">
    <div className="cw mx-auto w-full max-w-[880px] px-4 py-8 sm:px-8">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <Link href="/dashboard/connect" className="cw-back">← Back to Connect</Link>
      <h1>Connect your custom website</h1>
      <p className="cw-lead">Add one small endpoint to your website and MenCra can publish articles to it. Follow the steps in order.</p>
      {connected && <p className="cw-ok" role="status">Your website is connected. The steps below are only needed if you want to change it.</p>}

      <div className="cw-three">
        {HOW.map(([title, text], i) => (
          <div key={title} className="cw-box"><i>{i + 1}</i><b>{title}</b><p>{text}</p></div>
        ))}
      </div>

      <section className="cw-box">
        <h2>Before you start</h2>
        <ul className="cw-list">{NEED.map((n) => <li key={n}>{n}</li>)}</ul>
      </section>

      <section className="cw-box">
        <h2>Set it up</h2>
        <SiteConnect platform="custom" onConnected={() => setConnected(true)} />
      </section>

      <section className="cw-box">
        <h2>What MenCra sends to your website</h2>
        <p>Every request is a POST with a JSON body. The header <code>X-MenCra-Signature</code> holds <code>sha256=</code> followed by the HMAC-SHA256 of the raw body, made with your secret.</p>
        {SENDS.map(([name, body, todo]) => (
          <div key={name} className="cw-row"><b>{name}</b><code>{body}</code><span>{todo}</span></div>
        ))}
      </section>

      <section className="cw-box">
        <h2>If something does not work</h2>
        {HELP.map(([q, a]) => (
          <details key={q}><summary>{q}</summary><p>{a}</p></details>
        ))}
      </section>
    </div>
    </div>
  );
}

const CSS = `
/* a white page with dark text, whatever the dashboard theme is */
.cw-page{background:#fff;color:#111118;color-scheme:light}
.cw-box{background:#fff;border:1px solid #e7e7ee;border-radius:16px;box-shadow:0 1px 2px rgba(16,16,32,.04),0 8px 24px rgba(16,16,32,.04)}
.cw h1,.cw h2,.cw b,.cw summary{color:#111118}
.cw a{color:#4f46e5}
.cw .sc input{background:#fff;color:#111118;border-color:#d5d5df}
.cw .sc input::placeholder{color:#9a9aa8}
.cw .sc-tabs button{color:#111118;border-color:#d5d5df}
.cw .sc-tabs button[aria-pressed="true"]{border-color:#6a5af0;background:#efedff}
.cw .sc-code,.cw .sc-code pre,.cw .sc-code code{color:#e8e8f4}
.cw h1{font-size:26px;font-weight:800;letter-spacing:-.02em;margin:10px 0 6px;line-height:1.2}
.cw h2{font-size:17px;font-weight:700;margin:0 0 12px}
.cw p{font-size:13.5px;line-height:1.6;opacity:.75;margin:0}
.cw-lead{max-width:600px}
.cw-back{font-size:13px;font-weight:600;opacity:.7}
.cw-ok{margin-top:14px!important;padding:11px 14px;border-radius:12px;background:rgba(22,163,74,.14);opacity:1!important;font-weight:600}
.cw-three{display:grid;gap:12px;margin-top:18px;grid-template-columns:repeat(3,minmax(0,1fr))}
.cw-box{padding:20px;margin-top:14px;min-width:0}
.cw-three .cw-box{margin:0}
.cw-three i{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#6a5af0;color:#fff;font-style:normal;font-weight:800;font-size:13px;margin-bottom:10px}
.cw-three b{display:block;font-size:14.5px;margin-bottom:4px}
.cw-list{list-style:disc;padding-left:18px;font-size:13.5px;line-height:1.8;opacity:.8}
.cw code{font-size:12px;background:rgba(128,128,160,.16);border-radius:6px;padding:2px 6px;word-break:break-word}
.cw .sc-code code,.cw .sc-code pre{background:transparent;padding-left:0;padding-right:0}
.cw .sc-code pre{max-height:360px;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.28) transparent}
.cw-row{display:grid;grid-template-columns:170px minmax(0,1fr);gap:4px 14px;padding:12px 0;border-top:1px solid rgba(128,128,160,.2);margin-top:12px;font-size:13px}
.cw-row code{justify-self:start}
.cw-row span{grid-column:2;opacity:.75}
.cw details{border-top:1px solid rgba(128,128,160,.2)}
.cw summary{cursor:pointer;padding:12px 0;font-size:14px;font-weight:600}
.cw details p{padding-bottom:12px}
@media (max-width:760px){.cw-three{grid-template-columns:1fr}.cw-row{grid-template-columns:1fr}.cw-row span{grid-column:1}.cw-box{padding:16px}.cw h1{font-size:22px}}
`;
