"use client";
import { useEffect, useState } from "react";

/** Today's sending at a glance, then the rules Mr. WhatsApp sends by. */

type Pacing = { limit: number; monthly: number; sentToday: number; waiting: number; nextAt: string | null; hold: string | null; from: number; to: number; gapMin: number; gapMax: number };

const when = (iso: string) => new Date(iso).toLocaleString("en-US", { weekday: "short", hour: "numeric", minute: "2-digit" });

export default function SendingInfo() {
  const [p, setP] = useState<Pacing | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () => fetch("/api/whatsapp/pacing").then((r) => r.json()).then((r) => { if (alive && r.ok) setP(r); }).catch(() => {});
    void load();
    const id = setInterval(load, 60_000);
    return () => { alive = false; clearInterval(id); };
  }, []);

  const gap = p ? `${p.gapMin} to ${p.gapMax}` : "4 to 14";
  const hours = p ? `${p.from}:00 to ${p.to}:00` : "9:00 to 21:00";
  const days = p && p.limit > 0 && p.waiting > p.limit ? Math.ceil(p.waiting / p.limit) : 0;
  const RULES: [string, string[]][] = [
    ["When a first message goes", [
      `One person at a time, ${gap} minutes apart.`,
      `Only between ${hours}. You can change this in Settings, under Sending.`,
      "New people per day: 5 on the trial, 10 on Pro, 25 on Max.",
      "A newly linked number also has a safety limit on automatic messages: 20 on the first day, rising slowly.",
    ]],
    ["When sending pauses", [
      "A lead wrote to you in the last hour.",
      "WhatsApp is disconnected.",
      "Auto-replies or first messages are switched off.",
      "It is outside sending hours, today's limit is used, or the trial has ended.",
    ]],
    ["If nobody answers", [
      "A follow-up after 2 days, another 5 days later and a last one 7 days later.",
      "Still silent 3 days after that, the lead is marked lost.",
      "Anyone who asks you to stop is not messaged again.",
    ]],
    ["Who goes next", [
      "Approved leads wait in line. Those left from earlier days go first.",
      "Replies to people who wrote to you do not wait in this line.",
    ]],
  ];

  return (
    <div className="mx-auto w-full max-w-[560px] p-4 text-left" style={{ color: "#111b21" }}>
      {p && (
        <section className="rounded-xl bg-white p-4" style={{ border: "1px solid #e9edef" }}>
          <div className="flex items-baseline justify-between gap-3">
            <b className="text-[14px]">Today</b>
            <span className="text-[13px] tabular-nums">{p.sentToday} of {p.limit} first messages (plan {p.monthly} a month)</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full" style={{ background: "#e9edef" }}>
            <div className="h-full rounded-full" style={{ background: "#1b1a18", width: `${p.limit ? Math.min(100, (p.sentToday / p.limit) * 100) : 0}%` }} />
          </div>
          <p className="mt-2 text-[12.5px]" style={{ color: "#667781" }}>
            {p.waiting} in line{days ? ` · about ${days} days at this limit` : ""}
          </p>
          <p className="mt-2 rounded-lg px-3 py-2 text-[12.5px]" role="status" style={p.hold ? { background: "#fff8e1", color: "#7a5b00" } : { background: "#e7f6ec", color: "#067647" }}>
            {p.hold ?? (p.waiting === 0 ? "No lead is waiting for a first message." : p.nextAt && Date.parse(p.nextAt) > Date.now() ? `Next message around ${when(p.nextAt)}.` : "The next message goes out shortly.")}
          </p>
        </section>
      )}
      <section className="mt-3 rounded-xl bg-white p-4" style={{ border: "1px solid #e9edef" }}>
        <b className="text-[14px]">How sending works</b>
        {RULES.map(([title, lines]) => (
          <div key={title} className="mt-3">
            <h3 className="text-[12.5px] font-semibold">{title}</h3>
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[12.5px] leading-relaxed" style={{ color: "#667781" }}>
              {lines.map((l) => <li key={l}>{l}</li>)}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
