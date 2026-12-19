"use client";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { call } from "./shared";
import { MailIcon } from "./mail-ui";

/** Every email conversation, "needs you" first, as a mail list that opens into the conversation. */

type Thread = { leadId: string; company: string; email: string; preview: string; last: string; needsYou: boolean; replied: boolean; stage: string };
type Message = { from: "us" | "them"; who: string; subject: string | null; text: string | null; note: string; at: string };

export default function Inbox({ filter, query, onNeeds }: { filter: "all" | "needs" | "replied"; query: string; onNeeds: (n: number) => void }) {
  const { toast } = useStore();
  const [threads, setThreads] = useState<Thread[] | null>(null);
  const [open, setOpen] = useState<Thread | null>(null);
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = () =>
    call("/api/email/threads").then((d) => {
      if (!d.ok) { setError(d.error ?? "Couldn't load."); return; }
      setThreads(d.threads);
      onNeeds((d.threads as Thread[]).filter((t) => t.needsYou).length);
    });
  useEffect(() => { void load(); }, []);

  const show = async (t: Thread) => {
    setOpen(t);
    setMessages(null);
    setText("");
    setError("");
    const d = await call(`/api/email/threads/${t.leadId}`);
    if (d.ok) setMessages(d.messages);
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
    void load();
    void show({ ...open, needsYou: false });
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
    .filter((t) => (filter === "needs" ? t.needsYou : filter === "replied" ? t.replied : true))
    .filter((t) => !query || `${t.company} ${t.email} ${t.preview}`.toLowerCase().includes(query));
  return (
    <>
      <div className="gm-bar">
        <button className="gm-tool" title="Refresh" aria-label="Refresh" onClick={() => void load()}><MailIcon name="refresh" /></button>
        <span className="gm-count">{list.length} {list.length === 1 ? "conversation" : "conversations"}</span>
      </div>
      <div className="gm-scroll">
        {error && <p className="gm-empty" style={{ color: "#a50e0e" }}>{error}</p>}
        {!threads && !error && <p className="gm-empty">Loading…</p>}
        {threads && !list.length && <p className="gm-empty">{query ? "No email matches your search." : filter === "needs" ? "Nothing is waiting for you." : filter === "replied" ? "No replies yet." : "Your inbox is empty. Emails to your leads and their replies will appear here."}</p>}
        {list.map((t) => (
          <button key={t.leadId} className={t.needsYou ? "gm-row unread" : "gm-row"} onClick={() => show(t)}>
            <span className="gm-star"><MailIcon name="star" size={16} /></span>
            <span className="gm-from">{t.company}</span>
            <span className="gm-sub">{t.preview}</span>
            <span className="gm-date">{new Date(t.last).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
          </button>
        ))}
      </div>
    </>
  );
}
