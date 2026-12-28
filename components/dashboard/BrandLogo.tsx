"use client";
import { useEffect, useState } from "react";

/** Brand assets (developer guide P7): the owner uploads the real logo. MenCra never draws one. */
export function BrandLogo() {
  const [url, setUrl] = useState<string | null>(null);
  const [ready, setReady] = useState(false); // hidden until the server has the profile table (migration 054)
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [brand, setBrand] = useState<Record<string, unknown>>({});
  const [color, setColor] = useState("");

  useEffect(() => {
    fetch("/api/profile").then((r) => r.json()).then((d) => { if (d.ok) { setReady(true); setUrl(d.profile?.brand?.logoUrl ?? null); setBrand(d.profile?.brand ?? {}); setColor(d.profile?.brand?.colors?.[0] ?? ""); } }).catch(() => {});
  }, []);
  if (!ready) return null;

  const upload = async (file: File) => {
    setBusy(true); setError("");
    const form = new FormData();
    form.set("file", file);
    const r = await fetch("/api/profile/logo", { method: "POST", body: form }).then((x) => x.json()).catch(() => null);
    setBusy(false);
    if (r?.ok) { setUrl(r.logoUrl); setBrand((b) => ({ ...b, logoUrl: r.logoUrl })); } else setError(r?.error ?? "Could not upload the logo.");
  };

  return (
    <section className="mb-4 flex flex-wrap items-center gap-4 rounded-2xl border border-[#e4e2de] bg-white p-4 text-[#1b1a18]">
      {url && <img src={url} alt="Your logo" className="h-14 w-14 rounded-lg object-contain" />}
      <div className="min-w-0 flex-1">
        <h2 className="text-[15px] font-bold">Your logo</h2>
        <p className="text-[12.5px] text-[#6b6862]">Upload the real file. PNG, JPG or WebP, up to 2 MB.</p>
        {error && <p className="text-[12.5px] text-[#b42318]">{error}</p>}
      </div>
      <label className="flex items-center gap-2 text-[12.5px] font-semibold">
        Brand colour
        <input type="color" value={color || "#8b5cf6"} onChange={(e) => setColor(e.target.value)} onBlur={async () => {
          if (!color) return;
          const next = { ...brand, colors: [color] };
          const r = await fetch("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ brand: next }) }).then((x) => x.json()).catch(() => null);
          if (r?.ok) setBrand(next); else setError(r?.error ?? "Could not save the colour.");
        }} className="h-9 w-12 cursor-pointer rounded border border-[#e4e2de] bg-white p-1" />
      </label>
      <label className="cursor-pointer rounded-full border border-[#e4e2de] px-4 py-2 text-[13px] font-semibold">
        {busy ? "Uploading…" : url ? "Change" : "Upload"}
        <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(f); }} />
      </label>
    </section>
  );
}
