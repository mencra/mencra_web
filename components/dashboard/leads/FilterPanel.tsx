"use client";
import { useMemo, useState } from "react";
import Modal from "./Modal";
import { C, DATE_LABEL, SCORE_LABEL, MSG_LABEL, SOURCE_LABEL, msgValue, msgFlags, countryOf, type Lead } from "./shared";

/** Filters, in the same popup as the rest of the page. Changes apply as you tap, and the main button says how many leads you will see. */
export type Flt = { status: string[]; source: string[]; city: string[]; ai: string; you: string; converted: string; client: string; score: string };

export default function FilterPanel({ flt, setFlt, leads, dateRange, setDateRange, resultCount, activeCount, onClose, onClear }: {
  flt: Flt; setFlt: (f: Flt) => void; leads: Lead[]; dateRange: string; setDateRange: (v: string) => void;
  resultCount: number; activeCount: number; onClose: () => void; onClear: () => void;
}) {
  // how many leads each source / country has (so every checkbox says what it will show)
  const { sources, countries } = useMemo(() => {
    const s = new Map<string, number>(), c = new Map<string, number>();
    for (const l of leads) {
      if (l.source) s.set(l.source, (s.get(l.source) ?? 0) + 1);
      const k = countryOf(l);
      if (k) c.set(k, (c.get(k) ?? 0) + 1);
    }
    const byCount = (a: [string, number], b: [string, number]) => b[1] - a[1] || a[0].localeCompare(b[0]);
    return { sources: Array.from(s).sort(byCount), countries: Array.from(c).sort(byCount) };
  }, [leads]);
  const [countryQ, setCountryQ] = useState("");
  const shownCountries = countries.filter(([k]) => k.toLowerCase().includes(countryQ.trim().toLowerCase()));

  const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  // Every choice is a pill: one tap picks it, one more tap removes it. Nothing hides inside a dropdown.
  const chip = (key: string, on: boolean, label: string, onClick: () => void, count?: number) => (
    <button key={key} type="button" aria-pressed={on} onClick={onClick} className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-[13px] font-semibold" style={{ background: on ? "#eef773" : "#f4f3f0", color: C.ink }}>
      {label}{count !== undefined && <span className="font-medium tabular-nums" style={{ color: C.sub }}>{count}</span>}
    </button>
  );
  const group = (title: string, chips: React.ReactNode) => (
    <div role="group" aria-label={title} className="px-6 py-3">
      <p className="mb-2 text-[13px] font-semibold">{title}</p>
      <div className="flex flex-wrap gap-2">{chips}</div>
    </div>
  );

  return (
    <Modal title="Filters" subtitle={activeCount > 0 ? `${activeCount} on` : "Choose which leads you want to see."} onClose={onClose} width={520}
      footer={<>
        <button type="button" className="h-10 rounded-xl border px-4 text-[13px] font-semibold disabled:opacity-40" style={{ borderColor: "#d9d6ce", background: C.panel, color: C.ink }} onClick={onClear} disabled={activeCount === 0}>Clear all</button>
        <button type="button" className="h-10 rounded-xl px-5 text-[13px] font-semibold text-white" style={{ background: C.brand }} onClick={onClose}>
          {resultCount === 0 ? "No leads match" : `Show ${resultCount} lead${resultCount === 1 ? "" : "s"}`}
        </button>
      </>}>
      <div className="pb-2">
        {group("Date added", (["all", "today", "7d", "30d"] as const).map((v) => chip(v, dateRange === v, v === "all" ? "Any time" : v === "today" ? "Today" : v === "7d" ? "Last 7 days" : "Last 30 days", () => setDateRange(v))))}
        {group("Score", Object.entries(SCORE_LABEL).map(([v, l]) => chip(v, flt.score === v, l, () => setFlt({ ...flt, score: v }))))}
        {group("Messaged by", Object.entries(MSG_LABEL).map(([v, l]) => chip(v, msgValue(flt) === v, l, () => setFlt({ ...flt, ...msgFlags(v) }))))}
        {sources.length > 0 && group("Source", sources.map(([k, n]) => chip(k, flt.source.includes(k), SOURCE_LABEL[k] ?? k, () => setFlt({ ...flt, source: toggle(flt.source, k) }), n)))}
        {countries.length > 0 && group("Country", <>
          {countries.length > 8 && (
            <input type="search" aria-label="Search countries" placeholder="Search countries" value={countryQ} onChange={(e) => setCountryQ(e.target.value)} className="h-10 w-full rounded-xl border px-3 text-[13px] outline-none" style={{ background: C.panel, borderColor: "#d9d6ce", color: C.ink }} />
          )}
          {shownCountries.length === 0 ? <p className="text-[13px]" style={{ color: C.sub }}>No match.</p> : shownCountries.map(([k, n]) => chip(k, flt.city.includes(k), k, () => setFlt({ ...flt, city: toggle(flt.city, k) }), n))}
        </>)}
      </div>
    </Modal>
  );
}
