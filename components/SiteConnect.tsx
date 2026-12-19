"use client";
import { useState } from "react";
import { aiPrompt, ENDPOINT_PATH, EXPRESS_ROUTE, NEXT_ROUTE, PHP_ROUTE } from "@/lib/site-connect";

/** Connecting a website, in one place for onboarding and the Connect page. Colours are inherited, so it sits on the
 *  light onboarding card and on the dark dashboard alike. */
export type Platform = "wordpress" | "custom";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return res.json();
}

function Copy({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="sc-btn" onClick={() => navigator.clipboard.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1800); }).catch(() => {})}>
      {done ? "Copied ✓" : label}
    </button>
  );
}

export default function SiteConnect({ platform, website, onConnected }: { platform: Platform; website?: string; onConnected: () => void }) {
  const base = (website ?? "").trim().replace(/\/+$/, "");
  const [form, setForm] = useState({ siteUrl: base, username: "", appPassword: "", url: base ? `${/^https?:/.test(base) ? base : `https://${base}`}${ENDPOINT_PATH}` : "" });
  const [secret, setSecret] = useState<string | null>(null);
  const [has, setHas] = useState(false);
  const [way, setWay] = useState<"ai" | "manual">("ai");
  const [lang, setLang] = useState<"next" | "express" | "php">("next");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const getSecret = async (rotate = false) => {
    setError("");
    const r = await post("/api/integrations/secret", { rotate }).catch(() => null);
    if (!r?.ok) return setError(r?.error ?? "Could not create the secret. Try again.");
    setSecret(r.secret);
    setHas(true);
    if (r.url) setForm((f) => ({ ...f, url: r.url }));
  };

  const connect = async () => {
    setBusy(true);
    setError("");
    const body = platform === "wordpress" ? { type: "wordpress", siteUrl: form.siteUrl, username: form.username, appPassword: form.appPassword } : { type: "webhook", url: form.url };
    const r = await post("/api/integrations", body).catch(() => null);
    setBusy(false);
    if (!r?.ok) return setError(r?.error ?? "Could not connect. Try again.");
    onConnected();
  };

  const input = (key: keyof typeof form, label: string, placeholder: string, type = "text") => (
    <label className="sc-field">
      <span>{label}</span>
      <input type={type} value={form[key]} placeholder={placeholder} autoComplete="off" onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} />
    </label>
  );
  const code = lang === "next" ? NEXT_ROUTE : lang === "express" ? EXPRESS_ROUTE : PHP_ROUTE;

  return (
    <div className="sc">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      {platform === "wordpress" ? (
        <>
          <ol className="sc-how">
            <li>In WordPress open <b>Users → Profile</b>.</li>
            <li>Under <b>Application Passwords</b>, type the name “MenCra” and press <b>Add New</b>.</li>
            <li>Copy the password it shows and paste it below. Your normal login password will not work.</li>
          </ol>
          {input("siteUrl", "Website address", "https://yourbusiness.com")}
          {input("username", "WordPress username", "admin")}
          {input("appPassword", "Application password", "xxxx xxxx xxxx xxxx xxxx xxxx", "password")}
        </>
      ) : (
        <>
          <h4><i>1</i> Get your secret</h4>
          <p>It proves to your website that an article really came from MenCra.</p>
          {secret ? (
            <>
              <div className="sc-code one"><code>MENCRA_WEBHOOK_SECRET={secret}</code><Copy text={`MENCRA_WEBHOOK_SECRET=${secret}`} /></div>
              <p>Add this line to your website’s environment variables (for example in Vercel). Keep it private.</p>
            </>
          ) : has ? (
            <p>This website already has a secret, which is not shown again. <button type="button" className="sc-link" onClick={() => getSecret(true)}>Make a new one</button> (then update it on your website).</p>
          ) : (
            <button type="button" className="sc-btn" onClick={() => getSecret()}>Show my secret</button>
          )}

          <h4><i>2</i> Add the endpoint to your website</h4>
          <p className="sc-note">📝 <b>Choose your existing blog.</b> Articles must be saved where your blog posts already are, so they show on the same blog page. Do not make a second blog.</p>
          <div className="sc-tabs">
            <button type="button" aria-pressed={way === "ai"} onClick={() => setWay("ai")}>With an AI tool</button>
            <button type="button" aria-pressed={way === "manual"} onClick={() => setWay("manual")}>Manually</button>
          </div>
          {way === "ai" ? (
            <>
              <p>Copy this prompt and give it to Claude Code, Cursor or another AI coding tool inside your website’s project, or send it to your developer. Then deploy.</p>
              <div className="sc-code"><pre>{aiPrompt()}</pre><Copy text={aiPrompt()} label="Copy prompt" /></div>
            </>
          ) : (
            <>
              <div className="sc-tabs small">
                {(["next", "express", "php"] as const).map((l) => <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>{l === "next" ? "Next.js" : l === "express" ? "Node / Express" : "PHP"}</button>)}
              </div>
              <div className="sc-code"><pre>{code}</pre><Copy text={code} label="Copy code" /></div>
              <ol className="sc-how">
                <li>Find where your <b>existing blog posts</b> are saved (database, CMS or files).</li>
                <li>In the TODO lines, save MenCra’s article <b>in that same place</b>, so it appears on your current blog page.</li>
                <li>Set the secret and deploy. No blog yet? Make a <b>/blog</b> page first.</li>
              </ol>
            </>
          )}

          <h4><i>3</i> Test and connect</h4>
          {input("url", "Endpoint address", `https://yourbusiness.com${ENDPOINT_PATH}`)}
        </>
      )}
      {error && <p className="sc-error" role="alert">{error}</p>}
      <button type="button" className="sc-main" disabled={busy || (platform === "wordpress" ? !form.siteUrl || !form.username || !form.appPassword : !form.url)} onClick={connect}>
        {busy ? "Testing the connection…" : "Test and connect"}
      </button>
    </div>
  );
}

const CSS = `
.sc{display:flex;flex-direction:column;gap:10px;text-align:left;font-size:13.5px;line-height:1.55;min-width:0}
.sc p{margin:0;opacity:.75}
.sc h4{margin:10px 0 0;display:flex;align-items:center;gap:9px;font-size:14.5px;font-weight:700}
.sc h4 i{display:grid;place-items:center;width:22px;height:22px;border-radius:99px;background:#6a5af0;color:#fff;font-style:normal;font-size:12px}
.sc-how{margin:0;padding-left:18px;list-style:decimal;opacity:.85}
.sc-field{display:flex;flex-direction:column;gap:5px;font-weight:600;font-size:12.5px}
.sc-field input{height:44px;border-radius:12px;border:1.5px solid rgba(128,128,160,.35);background:transparent;color:inherit;padding:0 14px;font:inherit;font-size:14px;outline:none;width:100%}
.sc-field input:focus{border-color:#6a5af0}
.sc-code{position:relative;border-radius:14px;background:#14141f;color:#e8e8f4;padding:12px;min-width:0}
.sc-code pre{margin:0;max-height:190px;overflow:auto;white-space:pre-wrap;word-break:break-word;font-size:11.5px;line-height:1.6;padding-bottom:6px}
.sc-code code{display:block;font-size:12px;word-break:break-all;padding-bottom:8px}
.sc-btn{border:0;border-radius:99px;background:#6a5af0;color:#fff;font:inherit;font-size:12.5px;font-weight:700;padding:7px 16px;cursor:pointer;align-self:flex-start}
.sc-link{background:none;border:0;padding:0;color:#6a5af0;font:inherit;font-weight:700;cursor:pointer;text-decoration:underline}
.sc-tabs{display:flex;gap:6px;flex-wrap:wrap}
.sc-tabs button{border:1.5px solid rgba(128,128,160,.35);background:transparent;color:inherit;border-radius:99px;padding:7px 16px;font:inherit;font-size:13px;font-weight:600;cursor:pointer}
.sc-tabs button[aria-pressed="true"]{border-color:#6a5af0;background:rgba(106,90,240,.14)}
.sc-tabs.small button{padding:4px 12px;font-size:12px}
.sc-note{opacity:1!important;border:1.5px solid rgba(106,90,240,.45);background:rgba(106,90,240,.09);border-radius:12px;padding:10px 12px}
.sc-error{color:#dc2626;opacity:1!important;font-weight:600}
.sc-main{margin-top:8px;height:48px;border-radius:99px;border:0;background:#6a5af0;color:#fff;font:inherit;font-size:15px;font-weight:700;cursor:pointer}
.sc-main:disabled{opacity:.45;cursor:not-allowed}
`;
