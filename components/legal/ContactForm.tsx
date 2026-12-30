"use client";

import { useState } from "react";

export function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", message: "", website: "" });
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setNote("");
    const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }).then((x) => x.json()).catch(() => null);
    setBusy(false);
    if (r?.ok) { setForm({ name: "", email: "", message: "", website: "" }); setNote("Sent. We will reply to your email."); }
    else setNote(r?.error ?? "Could not send it. Check your connection and try again.");
  };
  const box = "w-full rounded-lg border border-[#d4d4d4] bg-white px-3 text-[15px] text-[#171717]";
  const field = (key: "name" | "email", label: string, type: string) => (
    <label className="grid gap-1 text-[14px] font-semibold">
      {label}
      <input required type={type} autoComplete={key} value={form[key]} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} className={`${box} h-11 font-normal`} />
    </label>
  );
  return (
    <form onSubmit={send} className="mt-3 grid max-w-[520px] gap-3">
      {field("name", "Your name", "text")}
      {field("email", "Your email", "email")}
      <label className="grid gap-1 text-[14px] font-semibold">
        Message
        <textarea required minLength={10} rows={5} value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} className={`${box} py-2 font-normal`} />
      </label>
      <input tabIndex={-1} aria-hidden="true" autoComplete="off" value={form.website} onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))} className="hidden" />
      <button type="submit" disabled={busy} className="h-11 w-fit rounded-full bg-[#171717] px-6 text-[14px] font-semibold text-white">{busy ? "Sending…" : "Send message"}</button>
      <p role="status" className="text-[14px]">{note}</p>
    </form>
  );
}
