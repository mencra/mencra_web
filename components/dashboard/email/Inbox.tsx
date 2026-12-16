"use client";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { areaStyle, call } from "./shared";

/** Every email conversation, "needs you" first, with a box to answer yourself. */

type Thread = { leadId: string; company: string; email: string; preview: string; last: string; needsYou: boolean; replied: boolean; stage: string };
type Message = { from: "us" | "them"; who: string; subject: string | null; text: string | null; note: string; at: string };

export default function Inbox() {
  const { toast } = useStore();
  const [threads, setThreads] = useState<Thread[] | null>(null);
  const [filter, setFilter] = useState<"all" | "needs" | "replied">("all");
  const [open, setOpen] = useState<Thread | null>(null);
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = () => call("/api/email/threads").then((d) => (d.ok ? setThreads(d.threads) : setError(d.error ?? "Couldn't load.")));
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
      <section className="lx-card space-y-3 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="lx-13 font-bold truncate">{open.company}</div>
            <div className="lx-10 lx-mut truncate">{open.email} · {open.stage}</div>
          </div>
          <div className="flex gap-2">
            {open.needsYou && <button className="lx-ghost" disabled={busy} onClick={() => act("handled")}>Mark handled</button>}
            <button className="lx-ghost" onClick={() => setOpen(null)}>← Back</button>
          </div>
        </div>
        {!messages && <p className="lx-11 lx-mut">{error || "Loading…"}</p>}
        {messages?.map((m, i) => (
          <div key={i} className={`lx-in rounded-lg p-3 ${m.from === "us" ? "ml-6" : "mr-6"}`}>
            <div className="lx-10 lx-mut">{m.who} · {new Date(m.at).toLocaleString()}{m.note ? ` · ${m.note}` : ""}</div>
            <div className="lx-12 mt-1 whitespace-pre-wrap" style={{ overflowWrap: "anywhere" }}>{m.text}</div>
          </div>
        ))}
        <textarea className="lx-12 w-full rounded-lg px-3 py-2" rows={5} style={areaStyle} placeholder="Write your reply. Your name and the unsubscribe line are added under it." value={text} onChange={(e) => setText(e.target.value)} />
        {error && messages && <p className="lx-11" style={{ color: "#f87171" }}>{error}</p>}
        <button className="lx-grad lx-11 px-3.5 py-2" disabled={busy || text.trim().length < 2} onClick={() => act("reply")}>{busy ? "Sending…" : "Send reply"}</button>
        <p className="lx-10 lx-mut">After you reply, Mr. Email stays out of this conversation for 7 days.</p>
      </section>
    );
  }

  const list = (threads ?? []).filter((t) => (filter === "needs" ? t.needsYou : filter === "replied" ? t.replied : true));
  return (
    <section className="lx-card space-y-2 p-4">
      <div className="flex flex-wrap gap-2">
        {([["all", "All"], ["needs", `Needs you (${(threads ?? []).filter((t) => t.needsYou).length})`], ["replied", "Replied"]] as const).map(([k, label]) => (
          <button key={k} className={filter === k ? "lx-grad lx-11 px-3 py-1.5" : "lx-ghost"} onClick={() => setFilter(k)}>{label}</button>
        ))}
      </div>
      {error && <p className="lx-11" style={{ color: "#f87171" }}>{error}</p>}
      {threads && !list.length && <p className="lx-11 lx-mut">Nothing here yet.</p>}
      {list.map((t) => (
        <button key={t.leadId} className="lx-in flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left" onClick={() => show(t)}>
          <span className="min-w-0">
            <span className="lx-12 block truncate font-bold">{t.company}</span>
            <span className="lx-10 lx-mut block truncate">{t.preview}</span>
          </span>
          <span className="lx-10 shrink-0 text-right">
            {t.needsYou && <span className="block font-bold" style={{ color: "#fbbf24" }}>Needs you</span>}
            <span className="lx-mut">{new Date(t.last).toLocaleDateString()}</span>
          </span>
        </button>
      ))}
    </section>
  );
}
