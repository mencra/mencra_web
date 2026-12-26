"use client";
import { useEffect, useState } from "react";
import { Pencil, Target } from "lucide-react";

/** Who the lead search is looking for, shown on the Leads page itself so it can be corrected before leads are spent on the
 *  wrong people. Reads the saved buyer profile; `refreshKey` changes when the editor closes. */
export default function BuyerStrip({ refreshKey, onEdit }: { refreshKey: unknown; onEdit: () => void }) {
  const [names, setNames] = useState<string[] | null>(null);
  useEffect(() => {
    fetch("/api/leads/buyer-profile", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => d?.ok && setNames((d.buyerProfile?.buyer_segments ?? []).map((s: { name: string }) => s.name).filter(Boolean)))
      .catch(() => {});
  }, [refreshKey]);

  if (!names) return null;
  const TINTS = ["#e4dcff", "#c9efd6", "#ffe2cf", "#d6e9ff", "#eef773"];
  return (
    <section className="mb-6 rounded-[20px] p-5" style={{ background: "#fff", border: "1px solid #e9e7e1", color: "#1b1a18" }} aria-label="Who leads are found for">
      <div className="flex flex-wrap items-center gap-3">
        <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl" style={{ background: "#eef773" }}><Target size={20} /></span>
        <div className="min-w-0 flex-1 basis-52">
          <h2 className="text-[16px] font-bold leading-tight">Finding leads for</h2>
          <p className="mt-0.5 text-[13px]" style={{ color: "#57554f" }}>
            {names.length ? `${names.length} kind${names.length === 1 ? "" : "s"} of buyer. The search looks for these.` : "No buyers chosen yet. Add who buys from you."}
          </p>
        </div>
        <button onClick={onEdit} className="inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[13px] font-semibold text-white hover:opacity-90" style={{ background: "#1b1a18" }}>
          <Pencil size={14} aria-hidden />Add or change buyers
        </button>
      </div>
      {names.length > 0 && (
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {names.map((n, i) => (
            <li key={n} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium" style={{ background: "#faf9fc", border: "1px solid #efede8" }}>
              <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: TINTS[i % TINTS.length], boxShadow: "0 0 0 1px rgba(27,26,24,.18)" }} />
              <span className="min-w-0">{n}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
