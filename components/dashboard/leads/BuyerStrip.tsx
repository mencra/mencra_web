"use client";
import { useEffect, useState } from "react";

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
  return (
    <div className="mb-6 flex flex-wrap items-center gap-2 rounded-lg px-4 py-3 text-[13px]" style={{ background: "#fff", border: "1px solid #e5e7eb", color: "#111827" }}>
      <span className="font-medium">Finding leads for:</span>
      {names.length ? (
        names.map((n) => <span key={n} className="rounded-md px-2 py-0.5 text-[12px]" style={{ background: "#eef2ff", color: "#4338ca" }}>{n}</span>)
      ) : (
        <span style={{ color: "#6b7280" }}>no buyers chosen yet</span>
      )}
      <button onClick={onEdit} className="ml-auto font-medium hover:underline" style={{ color: "#4f46e5" }}>Add or change buyers</button>
    </div>
  );
}
