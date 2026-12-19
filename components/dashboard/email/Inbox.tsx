"use client";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { mailCache } from "@/lib/mail-cache";
import { call } from "./shared";
import { MailIcon } from "./mail-ui";

/** Every email conversation, "needs you" first, as a mail list that opens into the conversation. The list itself is
 *  loaded by the page, so changing folders does not load it again. */

export type Thread = { leadId: string; company: string; email: string; preview: string; last: string; needsYou: boolean; replied: boolean; stage: string };
type Message = { from: "us" | "them"; who: string; subject: string | null; text: string | null; note: string; at: string };

const PAGE = 50;
const when = (iso: string) => {
  const d = new Date(iso);
  return d.toDateString() === new Date().toDateString()
    ? d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })
    : d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
};
const readStars = (): string[] => { try { return JSON.parse(localStorage.getItem("mencra.mail.stars") || "[]"); } catch { return []; } };

export default function Inbox({ threads, failed, reload, filter, query }: { threads: Thread[] | null; failed: string; reload: () => Promise<void>; filter: "all" | "needs" | "replied" | "starred"; query: string }) {
  const { toast } = useStore();
  const [open, setOpen] = useState<Thread | null>(null);
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [stars, setStars] = useState<string[]>([]);
  useEffect(() => setStars(readStars()), []);
  useEffect(() => { setPage(0); setPicked([]); }, [query]);

  const star = (id: string) => {
    const next = stars.includes(id) ? stars.filter((x) => x !== id) : [...stars, id];
    setStars(next);
    try { localStorage.setItem("mencra.mail.stars", JSON.stringify(next)); } catch { /* private mode */ }
  };

  const show = async (t: Thread) => {
    setOpen(t);
    setText("");
    setError("");
    const key = `thread:${t.leadId}`;
    setMessages((mailCache.get(key) as Message[] | undefined) ?? null);
    const d = await call(`/api/email/threads/${t.leadId}`);
    if (d.ok) { mailCache.set(key, d.messages); setMessages(d.messages); }
    else setError(d.error ?? "Couldn't load.");
  };

  const act = async (action: "reply" | "handled") => {
    if (!open) return;
    setBusy(true);
    setError("");
    const d = await call(`/api/email/threads/${open.leadId}`, "POST", { action, text });
    setBusy(false);
    if (!d.ok) { setError(d.error ?? "Not done."); return; }
    toast(action === "reply" ? "Reply sent." : "Marked as handled.");
    void reload();
    void show({ ...open, needsYou: false });
  };

  const handlePicked = async () => {
    setBusy(true);
    const done = await Promise.all(picked.map((id) => call(`/api/email/threads/${id}`, "POST", { action: "handled" })));
    setBusy(false);
    const ok = done.filter((d) => d.ok).length;
    toast(ok === picked.length ? "Marked as handled." : `${ok} of ${picked.length} marked. Try the rest again.`);
    setPicked([]);
    void reload();
  };

  if (open) {
    return (
      <>
        <div className="gm-bar">
          <button className="gm-tool" title="Back to the list" aria-label="Back to the list" onClick={() => setOpen(null)}><MailIcon name="back" /></button>
          {open.needsYou && <button className="gm-tool" title="Mark handled" aria-label="Mark handled" disabled={busy} onClick={() => act("handled")}><MailIcon name="check" /></button>}
          <span className="gm-count">{open.stage}</span>
        </div>
        <div className="gm-scroll gm-thread">
          <h2>{messages?.find((m) => m.subject)?.subject ?? open.company}</h2>
          {!messages && <p className="gm-empty">{error || "Loading…"}</p>}
          {messages?.map((m, i) => (
            <article key={i} className="gm-msg">
              <span className="gm-avatar" style={{ background: m.from === "us" ? "#7b57d0" : "#0f9d8a" }}>{(m.who || "?")[0].toUpperCase()}</span>
              <div className="min-w-0 flex-1">
                <header><b>{m.who}{m.from === "them" ? ` <${open.email}>` : ""}</b><span>{new Date(m.at).toLocaleString()}{m.note ? ` · ${m.note}` : ""}</span></header>
                <p>{m.text}</p>
              </div>
            </article>
          ))}
          {messages && (
            <div className="gm-reply">
              <textarea rows={5} aria-label="Reply" placeholder={`Reply to ${open.company}. Your name and the unsubscribe line are added under it.`} value={text} onChange={(e) => setText(e.target.value)} />
              {error && <p style={{ color: "#a50e0e", fontSize: 13 }}>{error}</p>}
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <button className="gm-send" disabled={busy || text.trim().length < 2} onClick={() => act("reply")}>{busy ? "Sending…" : "Send"}</button>
                <span style={{ fontSize: 12, color: "#5f6368" }}>After you reply, Mr. Email stays out of this conversation for 7 days.</span>
              </div>
            </div>
          )}
        </div>
      </>
    );
  }

  const list = (threads ?? [])
    .filter((t) => (filter === "needs" ? t.needsYou : filter === "replied" ? t.replied : filter === "starred" ? stars.includes(t.leadId) : true))
    .filter((t) => !query || `${t.company} ${t.email} ${t.preview}`.toLowerCase().includes(query));
  const rows = list.slice(page * PAGE, (page + 1) * PAGE);
  const all = rows.length > 0 && rows.every((t) => picked.includes(t.leadId));
  return (
    <>
      <div className="gm-bar">
        <input type="checkbox" aria-label="Select all" checked={all} onChange={() => setPicked(all ? [] : rows.map((t) => t.leadId))} />
        <button className="gm-tool" title="Refresh" aria-label="Refresh" onClick={() => void reload()}><MailIcon name="refresh" /></button>
        {picked.length > 0 && <button className="gm-tool" title="Mark handled" aria-label="Mark handled" disabled={busy} onClick={handlePicked}><MailIcon name="check" /></button>}
        <span className="gm-count">{list.length ? `${page * PAGE + 1}–${page * PAGE + rows.length} of ${list.length}` : "0 of 0"}</span>
        <button className="gm-tool" title="Newer" aria-label="Newer" disabled={page === 0} onClick={() => setPage(page - 1)}><MailIcon name="left" /></button>
        <button className="gm-tool" title="Older" aria-label="Older" disabled={(page + 1) * PAGE >= list.length} onClick={() => setPage(page + 1)}><MailIcon name="right" /></button>
      </div>
      <div className="gm-scroll">
        {failed && <p className="gm-empty" style={{ color: "#a50e0e" }}>{failed}</p>}
        {!threads && !failed && Array.from({ length: 8 }).map((_, i) => <div key={i} className="gm-row unread" aria-hidden><span className="gm-skel" style={{ width: 160 }} /><span className="gm-skel" style={{ flex: 1 }} /></div>)}
        {threads && !list.length && <p className="gm-empty">{query ? "No email matches your search." : filter === "needs" ? "Nothing is waiting for you." : filter === "replied" ? "No replies yet." : filter === "starred" ? "No starred conversations." : "Your inbox is empty. Emails to your leads and their replies will appear here."}</p>}
        {rows.map((t) => (
          <div key={t.leadId} className={t.needsYou ? "gm-row unread" : "gm-row"}>
            <input type="checkbox" aria-label={`Select ${t.company}`} checked={picked.includes(t.leadId)} onChange={() => setPicked(picked.includes(t.leadId) ? picked.filter((x) => x !== t.leadId) : [...picked, t.leadId])} />
            <button type="button" className={stars.includes(t.leadId) ? "gm-star on" : "gm-star"} aria-label="Star" aria-pressed={stars.includes(t.leadId)} onClick={() => star(t.leadId)}><MailIcon name="star" size={17} /></button>
            <button type="button" className="gm-open" onClick={() => show(t)}>
              <span className="gm-from">{t.company}</span>
              <span className="gm-sub">{t.preview}</span>
              <span className="gm-date">{when(t.last)}</span>
            </button>
          </div>
        ))}
      </div>
    </>
  );
}
