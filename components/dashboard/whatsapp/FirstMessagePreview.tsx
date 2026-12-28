"use client";
import { useCallback, useEffect, useState } from "react";

type Preview = { lead: { id: string; company: string; phone: string; seller: boolean } | null; text: string | null; reason?: string };

/** Developer guide W5: see the first message, with Send, Edit and Skip, before automatic sending is switched on. */
export function FirstMessagePreview({ onTurnOn, onClose, toast }: { onTurnOn: () => void; onClose: () => void; toast: (m: string, t?: "error") => void }) {
  const [skip, setSkip] = useState(0);
  const [data, setData] = useState<Preview | null>(null);
  const [text, setText] = useState("");
  const [editing, setEditing] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (n: number) => {
    setData(null); setError(""); setEditing(false);
    const r = await fetch("/api/messages/preview", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ skip: n }) })
      .then((x) => x.json()).catch(() => null);
    if (!r?.ok) return setError(r?.error ?? "Could not load the preview.");
    setData(r); setText(r.text ?? "");
  }, []);
  useEffect(() => { void load(skip); }, [load, skip]);

  const send = async () => {
    if (!data?.lead) return;
    setSending(true);
    const r = await fetch("/api/whatsapp/send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ leadId: data.lead.id, phone: data.lead.phone, text }) })
      .then((x) => x.json()).catch(() => null);
    setSending(false);
    if (!r?.ok) return toast(r?.error ?? "Could not send.", "error");
    toast("Message sent.");
    void load(skip);
  };

  const btn = "rounded-full border border-[#e4e2de] px-4 py-2 text-[13px] font-semibold disabled:opacity-50";
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-label="First message preview">
      <div className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 text-[#1b1a18] shadow-xl">
        <h3 className="text-[16px] font-bold">Check the first message</h3>
        {error && <p className="mt-3 text-[13px] text-[#b42318]">{error}</p>}
        {!error && !data && <p className="mt-3 text-[13px] text-[#6b6862]">Checking…</p>}
        {data && !data.lead && <p className="mt-3 text-[13px] text-[#6b6862]">{data.reason ?? "No approved lead is waiting for a first message."}</p>}
        {data?.lead && (
          <>
            <p className="mt-2 text-[13px]">To <b>{data.lead.company}</b></p>
            {data.lead.seller && <p className="mt-2 rounded-lg bg-[#fff7e0] px-3 py-2 text-[12.5px] text-[#7a5b00]">This business looks like a seller, not a buyer.</p>}
            {data.text === null
              ? <p className="mt-3 text-[13px] text-[#6b6862]">{data.reason}</p>
              : editing
                ? <textarea className="mt-3 h-40 w-full rounded-xl border border-[#e4e2de] p-3 text-[13px]" value={text} onChange={(e) => setText(e.target.value)} aria-label="Message text" />
                : <p className="mt-3 whitespace-pre-wrap rounded-xl bg-[#e7f6ec] p-3 text-[13px]">{text}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className={btn} disabled={sending || !text.trim()} onClick={send}>{sending ? "Sending…" : "Send"}</button>
              <button type="button" className={btn} disabled={data.text === null} onClick={() => setEditing((v) => !v)}>{editing ? "Done" : "Edit"}</button>
              <button type="button" className={btn} onClick={() => setSkip((n) => n + 1)}>Skip</button>
            </div>
          </>
        )}
        <div className="mt-5 flex justify-end gap-2 border-t border-[#eeece8] pt-4">
          <button type="button" className={btn} onClick={onClose}>Cancel</button>
          <button type="button" className="rounded-full bg-[#1b1a18] px-4 py-2 text-[13px] font-semibold text-white disabled:opacity-50" disabled={!data && !error} onClick={onTurnOn}>Turn on automatic sending</button>
        </div>
      </div>
    </div>
  );
}
