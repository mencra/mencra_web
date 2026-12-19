"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

/** What Leads, WhatsApp and Email show before the workspace has a website: why, and the one field that opens them. */
export default function WebsiteGate({ what }: { what: string }) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const r = await fetch("/api/onboarding/site", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ websiteUrl: url.trim() }) })
      .then((x) => x.json()).catch(() => null);
    if (!r?.ok) { setBusy(false); return setError(r?.error ?? "Could not save it. Try again."); }
    router.refresh();
  };
  return (
    <div className="lx-card mx-auto mt-10 w-full max-w-[520px] p-6 text-center sm:p-8">
      <h1 style={{ fontSize: 20, fontWeight: 800, lineHeight: 1.3 }}>Add your website to open {what}</h1>
      <p className="mt-2" style={{ fontSize: 13.5, lineHeight: 1.6, opacity: 0.75 }}>
        MenCra reads your website to learn what you sell and who buys it, so it does not message the wrong people with the wrong words.
      </p>
      <form onSubmit={save} className="mt-5 flex flex-col gap-2 sm:flex-row">
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="yourbusiness.com" aria-label="Your website address" required
          style={{ flex: 1, minWidth: 0, height: 46, borderRadius: 12, border: "1.5px solid rgba(128,128,160,.4)", background: "transparent", color: "inherit", padding: "0 14px", fontSize: 14 }} />
        <button type="submit" disabled={busy || !url.trim()} style={{ height: 46, borderRadius: 12, border: 0, background: "#6a5af0", color: "#fff", fontWeight: 700, padding: "0 20px", cursor: "pointer", opacity: busy || !url.trim() ? 0.55 : 1 }}>
          {busy ? "Saving…" : "Add website"}
        </button>
      </form>
      {error && <p role="alert" className="mt-2" style={{ fontSize: 13, color: "#f87171" }}>{error}</p>}
      <p className="mt-4" style={{ fontSize: 12.5, opacity: 0.65 }}>
        Want articles published to it too? <Link href="/dashboard/connect" className="underline">Connect your website</Link>.
      </p>
    </div>
  );
}
