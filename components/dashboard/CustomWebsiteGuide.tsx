"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import SiteConnect from "@/components/SiteConnect";

/** /dashboard/connect/custom-website — everything needed to connect a website that is not WordPress, in the order
 *  a person does it. The request described here is what lib/site-connect.ts documents; change them together. */

const HOW: [string, string][] = [
  ["MenCra writes", "You order an article, or your schedule prepares one."],
  ["It is sent to your site", "When it is published, MenCra sends it to your website, signed so it cannot be faked."],
  ["Your site shows it", "Your website checks the signature, saves the article and displays it in your own design."],
];

const NEED = [
  "A website whose code can be changed: by you, your developer or the AI tool you built it with.",
  "It must be online. An address on your own computer (localhost) will not work.",
];

const SENDS: [string, string, string][] = [
  ["Connection test", `{"type":"ping"}`, "Reply 200 and change nothing."],
  ["New or updated article", `{"id","type":"article","title","body","images"}`, "Save it under that id. The body is Markdown."],
  ["Remove an article", `{"id","action":"unpublish","body":null}`, "Remove or hide the article with that id."],
];

const HELP: [string, string][] = [
  ["The test says 401", "The key or account ID in your website’s code is not the one in step 1. Copy it again and deploy."],
  ["The test says the endpoint is not there", "The new code is not live yet. Deploy your website, then press Test and connect again."],
  ["The test says 500 or another code", "Your code ran and failed. Ask your developer to look at the website’s server logs."],
  ["It could not reach the website", "The address must be public and start with https://. A firewall or bot protection can also block the request."],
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
      <div data-tag="Publish articles straight to your own website" className="mc-banner mc-slim mc-lime mc-art-write mb-4">
        <div className="min-w-0"><h1>Connect your custom website</h1><p>Two steps: hand one prompt to whoever looks after your website, then type your address.</p></div>
      </div>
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
        <SiteConnect platform="custom" connected={connected} onConnected={() => setConnected(true)} />
      </section>

      <section className="cw-box">
        <h2>What MenCra sends to your website</h2>
        <p>Every request is a POST with a JSON body. The header <code>X-MenCra-Signature-Ed25519</code> is MenCra’s signature of the raw body. Your website checks it with a public key, and checks that the account ID is yours.</p>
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
.cw-row{display:grid;grid-template-columns:170px minmax(0,1fr);gap:4px 14px;padding:12px 0;border-top:1px solid rgba(128,128,160,.2);margin-top:12px;font-size:13px}
.cw-row code{justify-self:start}
.cw-row span{grid-column:2;opacity:.75}
.cw details{border-top:1px solid rgba(128,128,160,.2)}
.cw summary{cursor:pointer;padding:12px 0;font-size:14px;font-weight:600}
.cw details p{padding-bottom:12px}
@media (max-width:760px){.cw-three{grid-template-columns:1fr}.cw-row{grid-template-columns:1fr}.cw-row span{grid-column:1}.cw-box{padding:16px}.cw h1{font-size:22px}}
`;
