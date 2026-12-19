"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

/** One small line on the Dashboard page saying the website is not connected, which the owner can close. It also starts
 *  the first round of work once the website has been understood. Shows nothing until it knows, so it never claims
 *  something is missing when it is not. */
type Setup = { website: string | null; understood: boolean; publishing: boolean; onboarded: boolean };

const CLOSED_KEY = "mencra.setupNoticeClosed";

export default function SetupNotice() {
  const [s, setS] = useState<Setup | null>(null);
  const [closed, setClosed] = useState(true);
  useEffect(() => {
    try { setClosed(localStorage.getItem(CLOSED_KEY) === "1"); } catch { setClosed(false); }
  }, []);
  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout>;
    let asked = false;
    const tick = async () => {
      const d = await fetch("/api/setup", { cache: "no-store" }).then((r) => r.json()).catch(() => null);
      if (!alive) return;
      if (d?.ok) {
        setS(d);
        if (d.website && d.understood && !asked) { asked = true; fetch("/api/setup", { method: "POST" }).catch(() => {}); }
      }
      // done when everything is in place; otherwise look again, so the notice goes away by itself
      if (!(d?.ok && d.website && d.understood && d.publishing)) timer = setTimeout(tick, 20_000);
    };
    void tick();
    return () => { alive = false; clearTimeout(timer); };
  }, []);

  if (closed || !s || (s.website && s.publishing)) return null;
  // With no website yet, the guided steps are where one is added; they are closed to an account that has finished them.
  const href = !s.website && !s.onboarded ? "/onboarding" : "/dashboard/connect";
  const close = () => {
    setClosed(true);
    try { localStorage.setItem(CLOSED_KEY, "1"); } catch { /* storage blocked: it closes for this visit */ }
  };
  return (
    <div className="sn" role="status">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <span>
        {s.website ? "Publishing is not connected, so articles cannot go to your website yet." : "Add your website so leads and articles fit your business."}{" "}
        <Link href={href}>{s.website ? "Connect" : "Add website"} →</Link>
      </span>
      <button type="button" onClick={close} aria-label="Close">×</button>
    </div>
  );
}

const CSS = `
.sn{display:flex;align-items:center;gap:10px;margin-bottom:10px;padding:6px 6px 6px 12px;border-radius:10px;border:1px solid rgba(128,128,160,.25);background:rgba(106,90,240,.08);font-size:12.5px;line-height:1.45}
.sn span{flex:1;min-width:0}
.sn a{font-weight:700;color:#8b7bff;white-space:nowrap}
.sn button{flex:none;width:24px;height:24px;border:0;border-radius:50%;background:transparent;color:inherit;font-size:16px;line-height:1;opacity:.6;cursor:pointer}
.sn button:hover{opacity:1;background:rgba(128,128,160,.18)}
`;
