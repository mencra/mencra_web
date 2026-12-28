"use client";
import { useEffect, useState } from "react";

const split = (v: string) => v.split(/[,\n]/).map((x) => x.trim()).filter(Boolean);
const names = (v: unknown) => (Array.isArray(v) ? v.map((x: any) => String(x?.name ?? x)).join(", ") : "");

/** Developer guide W2: what must be filled in before any message is sent. Saved after each step. */
export function SetupPopup({ onDone, onClose }: { onDone: () => void; onClose: () => void }) {
  const [step, setStep] = useState(1);
  const [f, setF] = useState({ owner_name: "", offerings: "", geo: "", competitors: "", never_say: "" });
  const [saved, setSaved] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/site-brain").then((r) => r.json()).then((d) => {
      const p = d?.profile ?? {};
      setSaved(p);
      setF({ owner_name: p.owner_name ?? "", offerings: names(p.offerings), geo: p.geo ?? "", competitors: names(p.competitors), never_say: names(p.never_say) });
    }).catch(() => setError("Could not load your details."));
  }, []);

  const next = async () => {
    setError("");
    if (step === 1 && !f.owner_name.trim()) return setError("Enter your name.");
    if (step === 2 && (!split(f.offerings).length || !f.geo.trim())) return setError("Enter what you sell and at least one country.");
    const edits: Record<string, unknown> =
      step === 1 ? { owner_name: f.owner_name }
      : step === 2 ? { geo: f.geo, ...(f.offerings !== names(saved?.offerings) ? { offerings: split(f.offerings).map((name) => ({ name, url: null, kind: "service" })) } : {}) }
      : { competitors: split(f.competitors), never_say: split(f.never_say) };
    setBusy(true);
    const r = await fetch("/api/site-brain", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ edits }) }).then((x) => x.json()).catch(() => null);
    setBusy(false);
    if (!r?.ok) return setError(r?.error ?? "Could not save.");
    if (step < 3) setStep(step + 1); else onDone();
  };

  const input = (key: keyof typeof f, label: string, hint?: string) => (
    <label className="mt-3 block text-[13px] font-semibold">
      {label}
      <input value={f[key]} onChange={(e) => setF((s) => ({ ...s, [key]: e.target.value }))} placeholder={hint} className="mt-1 w-full rounded-lg border border-[#e4e2de] px-3 py-2 text-[13px] font-normal" style={{ background: "#fff", color: "#1b1a18" }} />
    </label>
  );
  const btn = "rounded-full border border-[#e4e2de] px-4 py-2 text-[13px] font-semibold disabled:opacity-50";

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label="Set up before sending">
      <div className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 text-[#1b1a18] shadow-xl">
        <p className="text-[12px] text-[#6b6862]">Step {step} of 3</p>
        <h3 className="text-[16px] font-bold">{step === 1 ? "Who is sending?" : step === 2 ? "What you sell and where" : "Who to avoid"}</h3>
        {step === 1 && input("owner_name", "Your name", "Leads see it in the first message")}
        {step === 2 && <>{input("offerings", "Your products or services", "Separate with commas")}{input("geo", "Countries", "Separate with commas")}</>}
        {step === 3 && <>{input("competitors", "Competitors (optional)", "Separate with commas")}{input("never_say", "Things we must never say (optional)", "Separate with commas")}</>}
        {error && <p className="mt-3 text-[13px] text-[#b42318]">{error}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className={btn} onClick={onClose}>Later</button>
          <button type="button" className="rounded-full bg-[#1b1a18] px-4 py-2 text-[13px] font-semibold text-white disabled:opacity-50" disabled={busy || !saved} onClick={next}>{busy ? "Saving…" : step < 3 ? "Next" : "Finish"}</button>
        </div>
      </div>
    </div>
  );
}
