"use client";
import { useState } from "react";
import { BRAND } from "@/lib/brand";

/** Developer guide P1: until Google approves the app, say so wherever Google is connected.
 *  Set NEXT_PUBLIC_GOOGLE_VERIFIED=1 once approved and this disappears everywhere. */
export function GoogleAccessNotice({ className = "" }: { className?: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "sent" | "failed">("idle");
  const [error, setError] = useState("");
  if (process.env.NEXT_PUBLIC_GOOGLE_VERIFIED === "1") return null;

  const send = async () => {
    setState("busy"); setError("");
    const r = await fetch("/api/integrations/google/request-access", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) }).catch(() => null);
    const d = await r?.json().catch(() => null);
    if (d?.ok) return setState("sent");
    setError(d?.error ?? "Could not send the request.");
    setState(r?.status === 400 ? "idle" : "failed");
  };

  return (
    <div role="status" className={`rounded-xl border px-4 py-3 text-left text-[13px] ${className}`} style={{ borderColor: "#f0d58a", background: "#fff7e0", color: "#7a5b00" }}>
      <p>Google has not approved {BRAND.name} yet. Connecting may show &quot;Access blocked&quot;. Request access and we will add your Google email.</p>
      {state === "sent" ? (
        <p className="mt-2 font-semibold">Request received. Try connecting again after we confirm.</p>
      ) : (
        <form className="mt-2 flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); void send(); }}>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your Google email" aria-label="Your Google email" className="min-w-0 flex-1 basis-[200px] rounded-lg border border-[#e4d7a8] bg-white px-3 py-2 text-[13px]" style={{ background: "#fff", color: "#1b1a18" }} />
          <button type="submit" disabled={state === "busy"} className="rounded-full bg-[#1b1a18] px-4 py-2 text-[13px] font-semibold text-white disabled:opacity-50">{state === "busy" ? "Sending…" : "Request access"}</button>
        </form>
      )}
      {error && <p className="mt-2">{error} {state === "failed" && <a className="underline" href={`mailto:${BRAND.supportEmail}?subject=Google%20access%20request`}>Email us instead</a>}</p>}
    </div>
  );
}
