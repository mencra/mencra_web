"use client";

import { useEffect, useState } from "react";

/** The business profile the owner types (developer guide P29). Lead fit, articles and replies read it.
 *  Hidden until the server has the profile table (migration 054). */
const FIELDS: [section: string, key: string, label: string, list: boolean][] = [
  ["ideal_customer", "industries", "Industries you sell to", true],
  ["ideal_customer", "businessTypes", "Business types you want as customers", true],
  ["ideal_customer", "places", "Countries or cities you sell in", true],
  ["competitors", "excludedTypes", "Business types to leave out", true],
  ["competitors", "names", "Your competitors", true],
  ["brand", "tone", "Tone of voice", false],
  ["brand", "claims", "Claims you can back up", true],
  ["brand", "neverSay", "Never say", true],
  ["brand", "byline", "Author name on articles", false],
  ["policies", "pricing", "Pricing answer", false],
  ["policies", "refund", "Refund answer", false],
  ["policies", "cancel", "Cancellation answer", false],
];

export default function BusinessProfile() {
  const [profile, setProfile] = useState<Record<string, any> | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/profile").then((r) => r.json()).then((d) => {
      if (!d.ok) return;
      setProfile(d.profile ?? {});
      setValues(Object.fromEntries(FIELDS.map(([s, k, , list]) => {
        const v = d.profile?.[s]?.[k];
        return [`${s}.${k}`, list ? (Array.isArray(v) ? v.join(", ") : "") : String(v ?? "")];
      })));
    }).catch(() => {});
  }, []);
  if (!profile) return null;

  const save = async () => {
    setBusy(true); setNote("");
    // Read again first, so a logo or colour saved above is not overwritten.
    const fresh = await fetch("/api/profile").then((r) => r.json()).catch(() => null);
    if (!fresh?.ok) { setBusy(false); setNote("Could not save it. Try again."); return; }
    const body: Record<string, any> = {};
    for (const [s, k, , list] of FIELDS) {
      const raw = values[`${s}.${k}`] ?? "";
      body[s] = { ...(body[s] ?? fresh.profile?.[s] ?? {}), [k]: list ? raw.split(",").map((x) => x.trim()).filter(Boolean) : raw.trim() || null };
    }
    // Saving is the owner's confirmation of what MenCra had filled in by itself.
    body.ideal_customer.derived = false;
    const r = await fetch("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then((x) => x.json()).catch(() => null);
    setBusy(false);
    setNote(r?.ok ? "Saved." : r?.error ?? "Could not save it. Try again.");
    if (r?.ok) setProfile(body);
  };

  return (
    <details open={!!profile.ideal_customer?.derived} className="mb-4 rounded-2xl border border-[#e4e2de] bg-white p-4 text-[#1b1a18]">
      <summary className="cursor-pointer text-[15px] font-bold">Your business profile</summary>
      <p className="mt-1 text-[12.5px] text-[#6b6862]">Lead search, articles and replies use these. Separate several entries with commas.</p>
      {profile.ideal_customer?.derived && <p role="status" className="mt-2 rounded-lg bg-[#fff7e0] px-3 py-2 text-[12.5px] text-[#7a5b00]">MenCra filled in who you sell to from your website. Please check the industries, places and competitors, then press Save.</p>}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {FIELDS.map(([s, k, label]) => (
          <label key={`${s}.${k}`} className="grid gap-1 text-[12.5px] font-semibold">
            {label}
            <input value={values[`${s}.${k}`] ?? ""} onChange={(e) => setValues((v) => ({ ...v, [`${s}.${k}`]: e.target.value }))}
              className="h-11 rounded-lg border border-[#e4e2de] px-3 font-normal" style={{ background: "#fff", color: "#1b1a18" }} />
          </label>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-3">
        <button type="button" disabled={busy} onClick={() => void save()} className="h-11 rounded-full px-5 text-[13px] font-semibold text-white" style={{ background: "#1b1a18" }}>{busy ? "Saving…" : "Save profile"}</button>
        <span role="status" className="text-[12.5px]">{note}</span>
      </div>
    </details>
  );
}
