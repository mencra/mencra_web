"use client";
import { useState, type ReactNode } from "react";
import { Check, CircleDashed, Copy as CopyIcon, Minus, Plus, Sparkles } from "lucide-react";
import { aiPrompt, ENDPOINT_PATH, EXPRESS_ROUTE, NEXT_ROUTE, PHP_ROUTE } from "@/lib/site-connect";

/** Connecting a website, in one place for onboarding and the Connect page. Colours are inherited, so it sits on the
 *  light onboarding card and on the dark dashboard alike. */
export type Platform = "wordpress" | "custom";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return res.json();
}

function Copy({ text, onCopy }: { text: string; onCopy?: () => void }) {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className="sc-copy" aria-label="Copy" title="Copy" onClick={() => navigator.clipboard.writeText(text).then(() => { setDone(true); onCopy?.(); setTimeout(() => setDone(false), 1800); }).catch(() => {})}>
      {done ? <><Check size={16} /> Copied</> : <><CopyIcon size={16} /> Copy</>}
    </button>
  );
}

/** A prompt or code to copy: label, copy button, and the text in its own scroll area. */
function Snippet({ label, text, onCopy }: { label: ReactNode; text: string; onCopy?: () => void }) {
  return (
    <div className="sc-box">
      <div className="sc-boxhead"><span>{label}</span><Copy text={text} onCopy={onCopy} /></div>
      <pre>{text}</pre>
      {text.split("\n").length > 9 && <small>Scroll to read more ↓</small>}
    </div>
  );
}

type Status = "Not started" | "In progress" | "Done";

/** One numbered, collapsible step with its state, one under the other. */
function Step({ n, title, about, status, open, onToggle, children }: { n: number; title: string; about: string; status: Status; open: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <section className="sc-step">
      <button type="button" className="sc-stephead" aria-expanded={open} onClick={onToggle}>
        {open ? <Minus size={17} /> : <Plus size={17} />}
        <span>
          <span className="sc-title"><b>0{n}</b><b>{title}</b><em className={status === "Done" ? "done" : ""}>{status === "Done" ? <Check size={12} strokeWidth={3} /> : <CircleDashed size={12} />}{status}</em></span>
          <span className="sc-about">{about}</span>
        </span>
      </button>
      {open && <div className="sc-body">{children}</div>}
    </section>
  );
}

export default function SiteConnect({ platform, website, connected, onConnected }: { platform: Platform; website?: string; connected?: boolean | null; onConnected: () => void }) {
  const [open, setOpen] = useState(1);
  const [copied, setCopied] = useState(false);
  const [ok, setOk] = useState(false);
  const linked = ok || !!connected;
  const toggle = (n: number) => () => setOpen((o) => (o === n ? 0 : n));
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
    setOk(true);
    onConnected();
  };

  const input = (key: keyof typeof form, label: string, placeholder: string, type = "text") => (
    <label className="sc-field">
      <span>{label}</span>
      <input type={type} value={form[key]} placeholder={placeholder} autoComplete="off" onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} />
    </label>
  );
  const code = lang === "next" ? NEXT_ROUTE : lang === "express" ? EXPRESS_ROUTE : PHP_ROUTE;

  const connectButton = (
    <>
      {error && <p className="sc-error" role="alert">{error}</p>}
      <button type="button" className="sc-main" disabled={busy || (platform === "wordpress" ? !form.siteUrl || !form.username || !form.appPassword : !form.url)} onClick={connect}>
        {busy ? "Testing the connection…" : "Test and connect"}
      </button>
    </>
  );
  const state = (done: boolean, started = false): Status => (linked || done ? "Done" : started ? "In progress" : "Not started");

  return (
    <div className="sc">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      {platform === "wordpress" ? (
        <>
          <Step n={1} title="Create an application password" about="A separate password only for MenCra. You can remove it any time." status={state(!!form.appPassword)} open={open === 1} onToggle={toggle(1)}>
            <ol className="sc-how">
              <li>In WordPress open <b>Users → Profile</b>.</li>
              <li>Under <b>Application Passwords</b>, type the name “MenCra” and press <b>Add New</b>.</li>
              <li>Copy the password it shows. Your normal login password will not work.</li>
            </ol>
            <button type="button" className="sc-btn" onClick={() => setOpen(2)}>I have the password →</button>
          </Step>
          <Step n={2} title="Connect your website" about="Enter your details and MenCra checks them with your site." status={state(false, !!(form.username || form.appPassword))} open={open === 2} onToggle={toggle(2)}>
            {input("siteUrl", "Website address", "https://yourbusiness.com")}
            {input("username", "WordPress username", "admin")}
            {input("appPassword", "Application password", "xxxx xxxx xxxx xxxx xxxx xxxx", "password")}
            {connectButton}
          </Step>
        </>
      ) : (
        <>
          <Step n={1} title="Get your secret" about="It proves to your website that an article really came from MenCra." status={state(!!secret || has)} open={open === 1} onToggle={toggle(1)}>
            {secret ? (
              <>
                <Snippet label="Secret" text={`MENCRA_WEBHOOK_SECRET=${secret}`} />
                <p>Add this line to your website’s environment variables (for example in Vercel). Keep it private.</p>
              </>
            ) : has ? (
              <p>This website already has a secret, which is not shown again. <button type="button" className="sc-link" onClick={() => getSecret(true)}>Make a new one</button> (then update it on your website).</p>
            ) : (
              <button type="button" className="sc-btn" onClick={() => getSecret()}>Show my secret</button>
            )}
            {error && <p className="sc-error" role="alert">{error}</p>}
            {(secret || has) && <button type="button" className="sc-btn" onClick={() => setOpen(2)}>Next step →</button>}
          </Step>
          <Step n={2} title="Add the endpoint to your website" about="Articles go into the blog you already have." status={state(false, copied)} open={open === 2} onToggle={toggle(2)}>
            <div className="sc-seg">
              <button type="button" aria-pressed={way === "ai"} onClick={() => setWay("ai")}>✦ AI-assisted</button>
              <button type="button" aria-pressed={way === "manual"} onClick={() => setWay("manual")}>&lt;/&gt; Manual</button>
            </div>
            <p className="sc-note">📝 <b>Choose your existing blog.</b> Articles must be saved where your blog posts already are, so they show on the same blog page. Do not make a second blog.</p>
            {way === "ai" ? (
              <>
                <p>Copy this prompt into Claude Code, Cursor or another AI coding tool inside your website’s project, or send it to your developer. Then deploy.</p>
                <Snippet label={<i className="sc-badge"><Sparkles size={13} /> AI prompt</i>} text={aiPrompt()} onCopy={() => setCopied(true)} />
              </>
            ) : (
              <>
                <div className="sc-seg small">
                  {(["next", "express", "php"] as const).map((l) => <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>{l === "next" ? "Next.js" : l === "express" ? "Node / Express" : "PHP"}</button>)}
                </div>
                <Snippet label="Code" text={code} onCopy={() => setCopied(true)} />
                <ol className="sc-how">
                  <li>Find where your <b>existing blog posts</b> are saved (database, CMS or files).</li>
                  <li>In the TODO lines, save MenCra’s article <b>in that same place</b>, so it appears on your current blog page.</li>
                  <li>Set the secret and deploy. No blog yet? Make a <b>/blog</b> page first.</li>
                </ol>
              </>
            )}
            <button type="button" className="sc-btn" onClick={() => setOpen(3)}>I have deployed it →</button>
          </Step>
          <Step n={3} title="Test and connect" about="MenCra sends a test to your website and checks the answer." status={state(false)} open={open === 3} onToggle={toggle(3)}>
            {input("url", "Endpoint address", `https://yourbusiness.com${ENDPOINT_PATH}`)}
            {connectButton}
          </Step>
        </>
      )}
    </div>
  );
}

const CSS = `
.sc{display:flex;flex-direction:column;text-align:left;font-size:13.5px;line-height:1.55;min-width:0}
.sc p{margin:0;opacity:.75}
.sc-step{border-bottom:1px solid rgba(128,128,160,.24);min-width:0}
.sc-stephead{display:flex;gap:12px;width:100%;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;padding:18px 0}
.sc-stephead>svg{flex:none;margin-top:3px;opacity:.6}
.sc-stephead>span{flex:1;min-width:0;display:block}
.sc-title{display:flex;align-items:center;flex-wrap:wrap;gap:4px 10px;font-size:16px}
.sc-title b{font-weight:700}
.sc-title em{display:inline-flex;align-items:center;gap:5px;font-style:normal;font-size:12px;font-weight:600;border-radius:8px;padding:2px 8px;background:rgba(128,128,160,.14)}
.sc-title em.done{background:rgba(22,163,74,.16);color:#16a34a}
.sc-about{display:block;margin-top:4px;font-size:13.5px;opacity:.72}
.sc-body{display:flex;flex-direction:column;gap:12px;padding:0 0 20px 29px;min-width:0}
.sc-how{margin:0;padding-left:18px;list-style:decimal;opacity:.85}
.sc-field{display:flex;flex-direction:column;gap:5px;font-weight:600;font-size:12.5px}
.sc-field input{height:44px;border-radius:12px;border:1.5px solid rgba(128,128,160,.35);background:transparent;color:inherit;padding:0 14px;font:inherit;font-size:14px;outline:none;width:100%}
.sc-field input:focus{border-color:#6a5af0}
.sc-seg{display:inline-flex;align-self:flex-start;flex-wrap:wrap;gap:2px;padding:4px;border-radius:99px;background:rgba(128,128,160,.14)}
.sc-seg button{border:0;border-radius:99px;background:transparent;color:inherit;font:inherit;font-size:13px;font-weight:600;padding:7px 16px;cursor:pointer}
.sc-seg button[aria-pressed="true"]{background:rgba(106,90,240,.26)}
.sc-seg.small button{font-size:12px;padding:5px 12px}
.sc-box{border-radius:14px;background:rgba(128,128,160,.1);padding:14px 16px;min-width:0}
.sc-boxhead{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px;font-weight:700;font-size:12.5px}
.sc-badge{display:inline-flex;align-items:center;gap:6px;font-style:normal;background:#2c2160;color:#fff;border-radius:99px;padding:5px 12px}
.sc-box pre{margin:0;max-height:240px;overflow:auto;white-space:pre-wrap;word-break:break-word;font-size:12px;line-height:1.7;scrollbar-width:thin;scrollbar-color:rgba(128,128,160,.5) transparent}
.sc-box small{display:block;margin-top:8px;opacity:.6;font-size:12px}
.sc-copy{display:inline-flex;align-items:center;gap:6px;border:0;background:none;color:inherit;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer;opacity:.75}
.sc-copy:hover{opacity:1}
.sc-btn{border:0;border-radius:99px;background:#6a5af0;color:#fff;font:inherit;font-size:13px;font-weight:700;padding:8px 18px;cursor:pointer;align-self:flex-start}
.sc-link{background:none;border:0;padding:0;color:#6a5af0;font:inherit;font-weight:700;cursor:pointer;text-decoration:underline}
.sc-note{opacity:1!important;border:1.5px solid rgba(106,90,240,.45);background:rgba(106,90,240,.09);border-radius:12px;padding:10px 12px}
.sc-error{color:#dc2626;opacity:1!important;font-weight:600}
.sc-main{height:48px;border-radius:99px;border:0;background:#6a5af0;color:#fff;font:inherit;font-size:15px;font-weight:700;cursor:pointer}
.sc-main:disabled{opacity:.45;cursor:not-allowed}
@media (max-width:520px){.sc-body{padding-left:0}.sc-title{font-size:15px}}
`;
