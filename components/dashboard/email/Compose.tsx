"use client";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { call } from "./shared";

/** The "New message" window in the corner. It writes to one of the account's leads, through the same route and the
 *  same checks (do-not-email list, unsubscribe line, plan limit) as every other email. */

type Recipient = { id: string; email: string; company: string };

export default function Compose({ onClose, onSent }: { onClose: () => void; onSent: () => void }) {
  const { toast } = useStore();
  const [people, setPeople] = useState<Recipient[] | null>(null);
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    void call("/api/email/recipients").then((d) => (d.ok ? setPeople(d.recipients) : setError(d.error ?? "Couldn't load your leads.")));
  }, []);

  const person = people?.find((p) => p.email.toLowerCase() === to.trim().toLowerCase());

  const send = async () => {
    if (!person) return;
    setBusy(true);
    setError("");
    const d = await call(`/api/email/threads/${person.id}`, "POST", { action: "reply", subject, text });
    setBusy(false);
    if (!d.ok) { setError(d.error ?? "Not sent."); return; }
    toast(`Email sent to ${person.email}.`);
    onSent();
  };

  return (
    <div className="gm-compose-win" role="dialog" aria-label="New message">
      <header>
        <span>New message</span>
        <button type="button" onClick={onClose} aria-label="Close">×</button>
      </header>
      <input list="gm-people" value={to} onChange={(e) => setTo(e.target.value)} placeholder="To (pick one of your leads)" aria-label="To" autoFocus />
      <datalist id="gm-people">{people?.map((p) => <option key={p.id} value={p.email}>{p.company}</option>)}</datalist>
      <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" aria-label="Subject" maxLength={150} />
      <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Write your message" aria-label="Message" maxLength={5000} />
      {(error || (people && !people.length)) && <p>{error || "No lead has an email address yet."}</p>}
      {to && people && !person && people.length > 0 && !error && <p>Pick an address from your leads.</p>}
      <footer>
        <button type="button" className="gm-send" disabled={busy || !person || !subject.trim() || text.trim().length < 2} onClick={send}>{busy ? "Sending…" : "Send"}</button>
        <span>Your name and an unsubscribe line are added.</span>
      </footer>
    </div>
  );
}
