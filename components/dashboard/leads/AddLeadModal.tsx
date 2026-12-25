"use client";
import { useEffect, useState } from "react";
import Modal from "./Modal";
import { C, D, STAGE, SOURCE_LABEL, SORT_LABEL, REJECT_REASONS, ago, scoreColor, isToday, fmtDay, siteLabel, initials, cityOf, countryOf, phoneDisplay, StageChip, Tag, WaGlyph, RejectMenu, type Lead, type Gen } from "./shared";

export default function AddLeadModal({ open, onClose, onAdded, toast }: { open: boolean; onClose: () => void; onAdded: () => void; toast: (m: string, t?: "error") => void }) {
  const [f, setF] = useState({ company: "", name: "", phone: "", email: "", city: "", website: "" });
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!open) setF({ company: "", name: "", phone: "", email: "", city: "", website: "" });
  }, [open]);
  if (!open) return null;
  const save = async () => {
    if (!f.company.trim()) { toast("Enter a company or contact name.", "error"); return; }
    if (f.phone.replace(/[^0-9]/g, "").length < 8) { toast("Enter a full phone number with country code.", "error"); return; }
    setBusy(true);
    try {
      const r = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ company: f.company.trim(), name: f.name.trim(), phone: f.phone.replace(/[^0-9+]/g, ""), email: f.email.trim(), city: f.city.trim(), website: f.website.trim() }) }).then((x) => x.json());
      if (!r.ok) { toast(r.error ?? "Could not add.", "error"); return; }
      toast("Lead added — approved and ready to message.");
      onAdded();
    } catch (e: any) { toast(e?.message ?? "Network error.", "error"); }
    finally { setBusy(false); }
  };
  const field = (key: keyof typeof f, label: string, ph: string) => (
    <div>
      <label className="mb-1 block text-[12px] font-medium" style={{ color: C.sub }}>{label}</label>
      <input className="w-full rounded-lg px-3 py-2 text-[13px] outline-none focus:ring-2 focus:ring-[#c7d2fe]" style={{ background: C.bg, border: `1px solid ${C.line}`, color: C.ink }} placeholder={ph} value={f[key]} onChange={(e) => setF((s) => ({ ...s, [key]: e.target.value }))} />
    </div>
  );
  return (
    <Modal title="Add a lead" subtitle="It goes straight to Approved, so you can message it right away." onClose={onClose}
      footer={<>
        <button className="h-9 rounded-lg border px-4 text-[13px] font-medium hover:bg-[#f9fafb]" style={{ borderColor: C.line, color: C.ink }} onClick={onClose}>Cancel</button>
        <button className="h-9 rounded-lg px-4 text-[13px] font-medium text-white hover:opacity-90 disabled:opacity-60" style={{ background: C.brand }} onClick={save} disabled={busy}>{busy ? "Adding…" : "Add lead"}</button>
      </>}>
      <div className="grid gap-3 px-5 py-1 sm:grid-cols-2">
        {field("company", "Company", "Gulf Steel LLC")}
        {field("name", "Contact name", "Ahmed Khan")}
        {field("phone", "Phone (with country code)", "+971 50 123 4567")}
        {field("email", "Email", "ahmed@gulfsteel.ae")}
        {field("city", "City", "Dubai")}
        {field("website", "Website", "gulfsteel.ae")}
      </div>
    </Modal>
  );
}
