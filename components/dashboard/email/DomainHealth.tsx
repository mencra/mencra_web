"use client";
import { useEffect, useState } from "react";
import { LxInput } from "../ui";
import { call } from "./shared";

/** Is the sending domain trusted, and are replies being caught? Reads public DNS; changes nothing. */

type Check = { id: string; title: string; status: "ok" | "warn" | "missing" | "unknown"; detail: string; fix?: string };

const LOOK: Record<Check["status"], [string, string]> = {
  ok: ["OK", "#4ade80"], warn: ["Check", "#fbbf24"], missing: ["Missing", "#f87171"], unknown: ["Unknown", "#9ca3af"],
};

export default function DomainHealth() {
  const [domain, setDomain] = useState("");
  const [checks, setChecks] = useState<Check[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (d: string) => {
    setBusy(true);
    setError("");
    const r = await call(`/api/email/domain${d ? `?domain=${encodeURIComponent(d)}` : ""}`);
    setBusy(false);
    if (!r.ok) { setError(r.error ?? "Couldn't check."); return; }
    setChecks(r.checks);
    setDomain(r.domain ?? d);
  };
  useEffect(() => { void run(""); }, []);

  return (
    <section className="lx-card space-y-3 p-4">
      <div>
        <div className="lx-12 font-bold">Domain health</div>
        <p className="lx-10 lx-mut">These settings decide whether your email lands in the inbox or in spam.</p>
      </div>
      <div className="flex gap-2">
        <LxInput placeholder="yourcompany.com" value={domain} onChange={(e) => setDomain(e.target.value)} />
        <button className="lx-ghost shrink-0" disabled={busy} onClick={() => run(domain)}>{busy ? "Checking…" : "Check"}</button>
      </div>
      {error && <p className="lx-11" style={{ color: "#f87171" }}>{error}</p>}
      {checks?.map((c) => (
        <div key={c.id} className="lx-in rounded-lg px-3 py-2">
          <div className="flex items-center justify-between gap-2">
            <span className="lx-12 font-bold">{c.title}</span>
            <span className="lx-10 font-bold" style={{ color: LOOK[c.status][1] }}>{LOOK[c.status][0]}</span>
          </div>
          <p className="lx-10 lx-mut mt-1" style={{ overflowWrap: "anywhere" }}>{c.detail}</p>
          {c.fix && <p className="lx-11 mt-1" style={{ overflowWrap: "anywhere" }}>Fix: {c.fix}</p>}
        </div>
      ))}
    </section>
  );
}
