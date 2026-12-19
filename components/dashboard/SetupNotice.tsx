"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

/** Says, on every dashboard page, what is not connected yet, and starts the first round of work once the website has
 *  been understood. Shows nothing until it knows, so it never claims something is missing when it is not. */
type Setup = { website: string | null; understood: boolean; publishing: boolean };

export default function SetupNotice({ compact = false }: { compact?: boolean }) {
  const [s, setS] = useState<Setup | null>(null);
  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    let asked = false;
    const tick = async () => {
      const d = await fetch("/api/setup", { cache: "no-store" }).then((r) => r.json()).catch(() => null);
      if (!alive) return;
      if (d?.ok) {
        setS(d);
        if (!compact && d.website && d.understood && !asked) { asked = true; fetch("/api/setup", { method: "POST" }).catch(() => {}); }
      }
      // done when everything is in place; otherwise look again, so the notice goes away by itself
      if (!(d?.ok && d.website && d.understood && d.publishing)) timer = setTimeout(tick, 20_000);
    };
    void tick();
    return () => { alive = false; clearTimeout(timer); };
  }, [compact]);

  if (!s || (s.website && s.publishing)) return null;
  // inside the chat panel: one line, always above the conversation
  if (compact) {
    return (
      <Link href="/dashboard/connect" className="lx-11 mx-3 mt-2 block rounded-xl px-3 py-2 font-semibold" style={{ border: "1px solid rgba(251,191,36,.45)", background: "rgba(251,191,36,.1)" }}>
        {s.website ? "Publishing is not connected." : "No website connected yet."} Connect now →
      </Link>
    );
  }
  const steps: [boolean, string][] = [[!!s.website, "Add your website"], [s.publishing, "Connect publishing (WordPress or custom site)"]];
  return (
    <div className="sn" role="status">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div>
        <b>{s.website ? "Your website is not connected for publishing" : "You have not connected a website yet"}</b>
        <p>
          {s.website
            ? "The team can research and write, but approved articles cannot go to your website until you connect it."
            : "The team cannot read your site, audit it or publish to it. Leads and articles are based only on what you tell it."}
        </p>
        <ul>{steps.map(([done, label]) => <li key={label} className={done ? "done" : ""}>{done ? "✓" : "○"} {label}</li>)}</ul>
      </div>
      <Link href="/dashboard/connect">Connect now →</Link>
    </div>
  );
}

const CSS = `
.sn{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:12px;padding:12px 16px;border-radius:16px;border:1px solid rgba(251,191,36,.45);background:rgba(251,191,36,.1);font-size:13px;line-height:1.5}
.sn>div{flex:1;min-width:220px}
.sn b{font-size:13.5px}
.sn p{margin:2px 0 6px;opacity:.75}
.sn ul{display:flex;gap:6px 16px;flex-wrap:wrap;margin:0;padding:0;list-style:none;font-weight:600;font-size:12px}
.sn li.done{opacity:.55}
.sn a{flex:none;border-radius:99px;background:#6a5af0;color:#fff;font-weight:700;padding:9px 18px;text-decoration:none}
`;
