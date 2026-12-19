"use client";
import { celebrateWebsite } from "@/lib/celebrate";
import { useEffect, useState } from "react";
import { ChevronRight, Code2, Globe, Store } from "lucide-react";
import SiteConnect from "@/components/SiteConnect";

/** Connecting a website: choose how it is built, then follow that platform's steps. Every way proves the website is
 *  yours. Used by onboarding and by the pages that stay closed until a website is connected. Colours are inherited. */
type Kind = "wordpress" | "custom" | "other";

const KINDS: { id: Kind; title: string; text: string; Icon: typeof Globe }[] = [
  { id: "wordpress", title: "WordPress", text: "Sign in with an application password. About 2 minutes.", Icon: Globe },
  { id: "custom", title: "Custom website", text: "Next.js, Node, PHP or your own code. Add one small endpoint.", Icon: Code2 },
  { id: "other", title: "Shopify, Wix, Squarespace or other", text: "Paste one line into your site to show it is yours.", Icon: Store },
];

export default function SitePicker({ website, onConnected }: { website?: string; onConnected: () => void }) {
  const [kind, setKind] = useState<Kind | null>(null);
  return (
    <div className="sp">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      {kind === null ? (
        <div className="sp-list">
          {KINDS.map(({ id, title, text, Icon }) => (
            <button key={id} type="button" onClick={() => setKind(id)}>
              <span className="sp-ic"><Icon size={20} /></span>
              <span className="sp-txt"><b>{title}</b><small>{text}</small></span>
              <ChevronRight size={18} />
            </button>
          ))}
        </div>
      ) : (
        <>
          <button type="button" className="sp-back" onClick={() => setKind(null)}>← Choose a different platform</button>
          <h3>{KINDS.find((k) => k.id === kind)!.title}</h3>
          {kind === "other" ? <MetaTag website={website} onConnected={onConnected} /> : <SiteConnect platform={kind} website={website} onConnected={onConnected} />}
        </>
      )}
    </div>
  );
}

function MetaTag({ website, onConnected }: { website?: string; onConnected: () => void }) {
  const [tag, setTag] = useState("");
  const [url, setUrl] = useState(website ?? "");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/site/verify").then((r) => r.json()).then((r) => r.ok && setTag(r.tag)).catch(() => setError("Could not get your code. Reload the page."));
  }, []);
  const verify = async () => {
    setBusy(true);
    setError("");
    const r = await fetch("/api/site/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ websiteUrl: url.trim() }) })
      .then((x) => x.json()).catch(() => null);
    setBusy(false);
    if (!r?.ok) return setError(r?.error ?? "Could not check your website. Try again.");
    celebrateWebsite();
    onConnected();
  };
  return (
    <div className="sp-meta">
      <ol>
        <li>Copy this line.</li>
        <li>Paste it inside the <b>&lt;head&gt;</b> of your home page. Shopify: Online Store → Themes → Edit code → theme.liquid. Wix: Settings → Custom code. Squarespace: Settings → Code injection.</li>
        <li>Publish your site, then press Verify.</li>
      </ol>
      <div className="sp-code">
        <code>{tag || "…"}</code>
        <button type="button" disabled={!tag} onClick={() => navigator.clipboard.writeText(tag).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1800); }).catch(() => {})}>{copied ? "Copied ✓" : "Copy"}</button>
      </div>
      <label>
        <span>Website address</span>
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="yourbusiness.com" />
      </label>
      {error && <p role="alert">{error}</p>}
      <button type="button" className="sp-main" disabled={busy || !url.trim()} onClick={verify}>{busy ? "Checking your website…" : "Verify"}</button>
      <small>Your platform publishes its own blog, so articles you approve in MenCra are copied there by you.</small>
    </div>
  );
}

const CSS = `
.sp{text-align:left;min-width:0}
.sp h3{margin:6px 0 12px;font-size:18px;font-weight:700}
.sp-list{display:flex;flex-direction:column;border:1px solid rgba(128,128,150,.3);border-radius:16px;overflow:hidden}
.sp-list button{display:flex;align-items:center;gap:14px;padding:16px;border:0;border-top:1px solid rgba(128,128,150,.25);background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}
.sp-list button:first-child{border-top:0}
.sp-list button:hover,.sp-list button:focus-visible{background:rgba(106,90,240,.08)}
.sp-ic{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:rgba(106,90,240,.14);color:#6a5af0;flex:none}
.sp-txt{flex:1;min-width:0;display:block}
.sp-txt b{display:block;font-size:15px}
.sp-txt small{display:block;font-size:13px;opacity:.68;line-height:1.45}
.sp-back{border:0;background:none;padding:0;color:#6a5af0;font:inherit;font-size:13.5px;font-weight:600;cursor:pointer}
.sp-meta{display:flex;flex-direction:column;gap:12px;font-size:13.5px;line-height:1.55}
.sp-meta ol{margin:0;padding-left:18px;list-style:decimal;opacity:.85}
.sp-code{display:flex;gap:10px;align-items:center;border-radius:12px;background:#14141f;color:#e8e8f4;padding:10px 12px}
.sp-code code{flex:1;min-width:0;font-size:12px;word-break:break-all}
.sp-code button{flex:none;border:0;border-radius:99px;background:#6a5af0;color:#fff;font:inherit;font-size:12.5px;font-weight:700;padding:6px 14px;cursor:pointer}
.sp-meta label{display:flex;flex-direction:column;gap:5px;font-weight:600;font-size:12.5px}
.sp-meta input{height:46px;border-radius:12px;border:1.5px solid rgba(128,128,160,.4);background:transparent;color:inherit;padding:0 14px;font:inherit;font-size:14px;outline:none}
.sp-meta input:focus{border-color:#6a5af0}
.sp-meta p{margin:0;color:#dc2626;font-weight:600}
.sp-meta small{opacity:.65}
.sp-main{height:46px;border:0;border-radius:99px;background:#6a5af0;color:#fff;font:inherit;font-size:15px;font-weight:700;cursor:pointer}
.sp-main:disabled{opacity:.45;cursor:not-allowed}
`;
