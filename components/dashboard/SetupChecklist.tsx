"use client";
import { sharedGet } from "@/lib/shared-get";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Check, ChevronDown, CircleDashed, Loader2, TriangleAlert } from "lucide-react";
import type { Step } from "@/lib/setup-steps";

/** The first round of work, step by step, on the dashboard. While it is open it starts each step as soon as
 *  what it needs is ready. Gone once every step is done. */
export default function SetupChecklist() {
  const [steps, setSteps] = useState<Step[] | null>(null);
  // Open for the first two days after the website was first read, folded after that. Opening it by hand is respected.
  const [open, setOpen] = useState(true);
  const decided = useRef(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  // How long to wait before asking again, set by what the last answer said. null = stop asking.
  const nextIn = useRef<number | null>(10_000);

  const load = useCallback(async () => {
    const d = await sharedGet("/api/setup", 2000).catch(() => null);
    if (!d?.ok) return;
    setSteps(d.steps);
    // 2026-12-22 egress audit: this used to ask every 10 s for as long as the page was open, even after every step was done and nothing was shown. Now: once
    // everything is done it stops; while something is working it asks every 10 s; otherwise once a minute.
    const states = (d.steps as Step[]).map((s) => s.state);
    nextIn.current = states.every((s) => s === "done") ? null : states.includes("running") || states.includes("next") ? 10_000 : 60_000;
    if (!decided.current) {
      decided.current = true;
      setOpen(!d.since || Date.now() - Date.parse(d.since) < 2 * 86_400_000);
    }
    const list = d.steps as Step[];
    if (list.some((s) => s.state === "next")) {
      await fetch("/api/setup", { method: "POST" }).catch(() => {});
    }
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;
    const loop = async () => {
      if (stopped) return;
      if (!document.hidden) await load();
      if (stopped || nextIn.current == null) return;
      timer = setTimeout(loop, nextIn.current);
    };
    void loop();
    const onVisible = () => { if (!document.hidden && nextIn.current != null) { clearTimeout(timer); void loop(); } };
    document.addEventListener("visibilitychange", onVisible);
    return () => { stopped = true; clearTimeout(timer); document.removeEventListener("visibilitychange", onVisible); };
  }, [load]);

  if (!steps || steps.every((s) => s.state === "done")) return null;
  const done = steps.filter((s) => s.state === "done").length;
  const retry = async (run: string) => {
    setBusy(run);
    setError("");
    const r = await fetch("/api/setup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ retry: run }) }).then((x) => x.json()).catch(() => null);
    if (!r?.ok) setError(r?.error ?? "Could not start it. Try again.");
    await load();
    setBusy("");
  };

  return (
    <section className="lx-card mb-3 p-4">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <button type="button" className="sl-head" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span><b>Getting your team ready</b><small>{done} of {steps.length} done</small></span>
        <span className="sl-bar"><i style={{ width: `${(done / steps.length) * 100}%` }} /></span>
        <ChevronDown size={16} style={{ transform: open ? "rotate(180deg)" : "none" }} />
      </button>
      {steps.some((s) => s.state === "running" || s.state === "next") && (
        <p className="sl-wait" role="status">Please wait a little while MenCra reads your website and gets to work. We check every page to keep the quality high, so it can take a while.</p>
      )}
      {open && (
        <ol className="sl-list">
          {steps.map((s) => (
            <li key={s.id} className={s.state}>
              <span className="sl-ic">
                {s.state === "done" ? <Check size={13} strokeWidth={3} /> : s.state === "running" ? <Loader2 size={14} className="animate-spin" /> : s.state === "problem" ? <TriangleAlert size={13} /> : <CircleDashed size={14} />}
              </span>
              <span className="sl-txt"><b>{s.title}</b><small>{s.note}</small></span>
              {s.state === "problem" && s.run ? <button type="button" className="sl-act" disabled={!!busy} onClick={() => retry(s.run!)}>{busy === s.run ? "Starting…" : "Try again"}</button>
                : s.state === "you" && s.href ? <Link className="sl-act" href={s.href}>Set up</Link>
                : <em>{s.state === "done" ? "Done" : s.state === "running" ? "Working" : "Pending"}</em>}
            </li>
          ))}
        </ol>
      )}
      {error && <p className="sl-err" role="alert">{error}</p>}
    </section>
  );
}

const CSS = `
.sl-head{display:flex;align-items:center;gap:14px;width:100%;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;padding:0}
.sl-head b{display:block;font-size:14.5px}
.sl-head small{display:block;font-size:12px;opacity:.65}
.sl-bar{flex:1;height:8px;border-radius:99px;background:rgba(128,128,160,.2);overflow:hidden}
.sl-bar i{display:block;height:100%;background:#6a5af0;border-radius:99px;transition:width .5s}
.sl-wait{margin:12px 0 0;padding:10px 12px;border-radius:10px;background:rgba(106,90,240,.14);font-size:12.5px;line-height:1.5}
.sl-list{list-style:none;margin:12px 0 0;padding:0}
.sl-list li{display:flex;align-items:center;gap:11px;padding:9px 0;border-top:1px solid rgba(128,128,160,.16)}
.sl-ic{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:rgba(128,128,160,.16);flex:none}
.sl-list li.done .sl-ic{background:#22c55e;color:#fff}
.sl-list li.running .sl-ic{background:rgba(106,90,240,.22);color:#8b7cf6}
.sl-list li.problem .sl-ic{background:rgba(239,68,68,.18);color:#ef4444}
.sl-txt{flex:1;min-width:0}
.sl-txt b{display:block;font-size:13px}
.sl-txt small{display:block;font-size:11.5px;opacity:.65;line-height:1.45}
.sl-list li.problem .sl-txt small{color:#ef4444;opacity:1}
.sl-list em{font-style:normal;font-size:11.5px;font-weight:600;opacity:.6}
.sl-act{flex:none;border:0;border-radius:99px;background:#6a5af0;color:#fff!important;font:inherit;font-size:12px;font-weight:700;padding:5px 13px;cursor:pointer;text-decoration:none}
.sl-err{margin:8px 0 0;font-size:12px;color:#ef4444}
`;
