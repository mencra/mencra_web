"use client";
import { useEffect, useState } from "react";
import { LxInput, LxSelect } from "./ui";

/** The "do not email" list inside the Email card's window on the Connect page. */

type Entry = { email: string; reason: string; created_at: string };

const REASON_LABEL: Record<string, string> = { unsubscribe: "Unsubscribed", complaint: "Asked to stop", bounce: "Bounced", manual: "Added by you" };

export default function DoNotEmailList({ onToast }: { onToast: (m: string, tone?: "ok" | "error" | "info") => void }) {
  const [items, setItems] = useState<Entry[] | null>(null);
  const [total, setTotal] = useState(0);
  const [email, setEmail] = useState("");
  const [reason, setReason] = useState("manual");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const call = (url: string, init?: RequestInit) =>
    fetch(url, init).then((r) => r.json()).catch(() => ({ ok: false, error: "Network error." }));

  const load = () =>
    call("/api/email/suppressions").then((d) => {
      if (!d.ok) { setMsg(d.error ?? "Couldn't read the list."); return; }
      setItems(d.items);
      setTotal(d.total);
    });

  useEffect(() => { void load(); }, []);

  const change = async (url: string, init: RequestInit, done: string) => {
    setBusy(true);
    setMsg("");
    const res = await call(url, init);
    setBusy(false);
    if (!res.ok) { setMsg(res.error ?? "Something went wrong."); return false; }
    onToast(done);
    void load();
    return true;
  };

  const add = async () => {
    const ok = await change("/api/email/suppressions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, reason }) }, "Added to the do-not-email list.");
    if (ok) setEmail("");
  };

  return (
    <div className="space-y-2">
      <div className="lx-11 font-bold">Do not email{total ? ` (${total})` : ""}</div>
      <p className="lx-10 lx-mut">People who unsubscribe are added automatically. Add an address here if it bounced or someone asked you to stop.</p>
      <LxInput type="email" placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
      <div className="flex gap-2">
        <LxSelect value={reason} onChange={(e) => setReason(e.target.value)}>
          <option value="manual">I do not want to email them</option>
          <option value="bounce">Email bounced</option>
          <option value="complaint">They asked to stop (permanent)</option>
        </LxSelect>
        <button className="lx-ghost shrink-0" disabled={busy || !email.trim()} onClick={add}>Add</button>
      </div>
      {msg && <p className="lx-11" style={{ color: "#f87171" }}>{msg}</p>}
      {items && !items.length && <p className="lx-10 lx-mut">The list is empty.</p>}
      {!!items?.length && (
        <ul className="max-h-40 space-y-1 overflow-y-auto">
          {items.map((i) => (
            <li key={i.email} className="lx-in flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5">
              <span className="lx-11 min-w-0 truncate">{i.email}</span>
              <span className="lx-10 lx-mut flex shrink-0 items-center gap-2">
                {REASON_LABEL[i.reason] ?? i.reason}
                {(i.reason === "manual" || i.reason === "bounce") && (
                  <button className="underline" disabled={busy} onClick={() => change(`/api/email/suppressions?email=${encodeURIComponent(i.email)}`, { method: "DELETE" }, "Removed from the list.")}>Remove</button>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
