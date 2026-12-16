"use client";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { LxInput, LxSelect } from "../ui";
import { areaStyle, call } from "./shared";

/** Groups (automatic and your own) and broadcasts to them. */

type Count = { value: string; count: number };
type Groups = { auto: { segment: Count[]; country: Count[]; city: Count[]; class: Count[] }; manual: { id: string; name: string; count: number }[] };
type Ref = { kind: string; value: string };
type Campaign = { id: string; name: string; subject: string; status: string; total: number; sent: number; skipped: number };
type Lead = { id: string; company: string | null; name: string | null; email: string; city: string | null };

const KIND_LABEL = { segment: "Business type", country: "Country", city: "City", class: "Class" } as const;
const EMPTY = { name: "", subject: "", body: "Hi {{first_name}},\n\n\n\nBest regards," };

export default function Campaigns() {
  const { toast, confirmAction } = useStore();
  const [groups, setGroups] = useState<Groups | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [picked, setPicked] = useState<Ref[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [includeWa, setIncludeWa] = useState(false);
  const [consent, setConsent] = useState(false);
  const [preview, setPreview] = useState<{ count: number; days: number; subject: string; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [groupName, setGroupName] = useState("");
  const [adding, setAdding] = useState<string>("");
  const [search, setSearch] = useState("");
  const [found, setFound] = useState<Lead[]>([]);

  const load = async () => {
    const [g, c] = await Promise.all([call("/api/email/groups"), call("/api/email/campaigns")]);
    if (g.ok) setGroups(g); else setError(g.error ?? "Couldn't load.");
    if (c.ok) setCampaigns(c.campaigns); else setError(c.error ?? "Couldn't load.");
  };
  useEffect(() => { void load(); }, []);

  const has = (r: Ref) => picked.some((p) => p.kind === r.kind && p.value === r.value);
  const toggle = (r: Ref) => { setPreview(null); setPicked(has(r) ? picked.filter((p) => !(p.kind === r.kind && p.value === r.value)) : [...picked, r]); };
  const chip = (r: Ref, label: string) => (
    <button key={`${r.kind}:${r.value}`} className={has(r) ? "lx-grad lx-11 px-3 py-1.5" : "lx-ghost"} onClick={() => toggle(r)}>{label}</button>
  );

  const run = async (fn: () => Promise<any>, done?: string) => {
    setBusy(true);
    setError("");
    const r = await fn();
    setBusy(false);
    if (!r.ok) { setError(r.error ?? "Not done."); return null; }
    if (done) toast(done);
    return r;
  };
  const payload = (action: string) => ({ action, ...form, groups: picked, include_whatsapp: includeWa, consent });

  const doPreview = async () => {
    const r = await run(() => call("/api/email/campaigns", "POST", payload("preview")));
    if (r) setPreview(r);
  };

  const start = async () => {
    if (!preview) return;
    if (!(await confirmAction({ title: `Send to ${preview.count} leads?`, body: `About ${preview.days} day(s) at your daily limit. Emails already sent cannot be taken back.`, confirmLabel: "Start" }))) return;
    const created = await run(() => call("/api/email/campaigns", "POST", payload("create")));
    if (!created) return;
    const started = await run(() => call("/api/email/campaigns", "POST", { action: "start", id: created.id }), "Broadcast started.");
    if (started) { setForm(EMPTY); setPicked([]); setConsent(false); setPreview(null); }
    void load();
  };

  const move = async (c: Campaign, action: string) => {
    await run(() => call("/api/email/campaigns", "POST", { action, id: c.id }), "Done.");
    void load();
  };

  const createGroup = async () => {
    const r = await run(() => call("/api/email/groups", "POST", { name: groupName }), "Group created.");
    if (r) { setGroupName(""); setAdding(r.id); void load(); void find(""); }
  };
  const find = async (q: string) => {
    setSearch(q);
    const d = await call(`/api/email/groups?q=${encodeURIComponent(q)}`);
    if (d.ok) setFound(d.leads);
  };
  const addLead = async (id: string) => {
    const r = await run(() => call("/api/email/groups", "POST", { groupId: adding, add: [id] }), "Added.");
    if (r) void load();
  };
  const removeGroup = async (id: string, name: string) => {
    if (!(await confirmAction({ title: `Delete group "${name}"?`, confirmLabel: "Delete", danger: true }))) return;
    await run(() => call(`/api/email/groups?id=${id}`, "DELETE"), "Group deleted.");
    setPicked(picked.filter((p) => p.value !== id));
    void load();
  };

  return (
    <div className="space-y-4">
      {error && <div className="lx-card p-3 lx-12" style={{ color: "#f87171" }}>{error}</div>}

      <section className="lx-card space-y-3 p-4">
        <div><div className="lx-12 font-bold">1. Who gets it</div><p className="lx-10 lx-mut">Automatic groups fill themselves as new leads arrive. Pick one or more.</p></div>
        <div className="flex flex-wrap gap-2">{chip({ kind: "all", value: "" }, "All eligible leads")}</div>
        {(Object.keys(KIND_LABEL) as (keyof typeof KIND_LABEL)[]).map((k) =>
          groups?.auto[k]?.length ? (
            <div key={k}>
              <div className="lx-10 lx-mut mb-1">{KIND_LABEL[k]}</div>
              <div className="flex flex-wrap gap-2">{groups.auto[k].map((v) => chip({ kind: k, value: v.value }, `${v.value} (${v.count})`))}</div>
            </div>
          ) : null
        )}
        <div>
          <div className="lx-10 lx-mut mb-1">Your own groups</div>
          <div className="flex flex-wrap items-center gap-2">
            {groups?.manual.map((g) => (
              <span key={g.id} className="flex items-center gap-1">
                {chip({ kind: "manual", value: g.id }, `${g.name} (${g.count})`)}
                <button className="lx-ghost" onClick={() => { setAdding(g.id); void find(""); }}>+ leads</button>
                <button className="lx-ghost" style={{ color: "#f87171" }} onClick={() => removeGroup(g.id, g.name)}>×</button>
              </span>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <LxInput placeholder="New group name" maxLength={60} value={groupName} onChange={(e) => setGroupName(e.target.value)} />
            <button className="lx-ghost shrink-0" disabled={busy || !groupName.trim()} onClick={createGroup}>Create</button>
          </div>
        </div>
        {adding && (
          <div className="lx-card2 space-y-2 rounded-lg p-3">
            <div className="flex gap-2">
              <LxInput placeholder="Search company, email or city" value={search} onChange={(e) => find(e.target.value)} />
              <button className="lx-ghost shrink-0" onClick={() => setAdding("")}>Done</button>
            </div>
            <div className="max-h-48 space-y-1 overflow-y-auto">
              {found.map((l) => (
                <div key={l.id} className="lx-in flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5">
                  <span className="lx-11 min-w-0 truncate">{l.company || l.name} · {l.email}</span>
                  <button className="lx-ghost shrink-0" disabled={busy} onClick={() => addLead(l.id)}>Add</button>
                </div>
              ))}
              {!found.length && <p className="lx-10 lx-mut">No leads with an email found.</p>}
            </div>
          </div>
        )}
      </section>

      <section className="lx-card space-y-2 p-4">
        <div className="lx-12 font-bold">2. The email</div>
        <LxInput placeholder="Broadcast name (only you see it)" maxLength={60} value={form.name} onChange={(e) => { setForm({ ...form, name: e.target.value }); setPreview(null); }} />
        <LxInput placeholder="Subject" maxLength={150} value={form.subject} onChange={(e) => { setForm({ ...form, subject: e.target.value }); setPreview(null); }} />
        <textarea className="lx-12 w-full rounded-lg px-3 py-2" rows={8} maxLength={3000} style={areaStyle} value={form.body} onChange={(e) => { setForm({ ...form, body: e.target.value }); setPreview(null); }} />
        <p className="lx-10 lx-mut">You can use: {"{{first_name}} {{company}} {{offer}} {{sender_name}} {{my_company}}"}</p>
        <label className="lx-11 flex items-center gap-2"><input type="checkbox" checked={includeWa} onChange={(e) => { setIncludeWa(e.target.checked); setPreview(null); }} /> Also include leads who are on WhatsApp</label>
        <label className="lx-11 flex items-start gap-2"><input type="checkbox" className="mt-1" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> I have a lawful reason to email these people (they are customers or enquirers, or this is business-to-business outreach to business addresses).</label>
        <div className="flex flex-wrap gap-2">
          <button className="lx-ghost" disabled={busy || !picked.length} onClick={doPreview}>Preview and count</button>
          <button className="lx-grad lx-11 px-3.5 py-2" disabled={busy || !preview?.count || !consent} onClick={start}>Start broadcast</button>
        </div>
        {preview && (
          <div className="space-y-2">
            <p className="lx-12"><b>{preview.count}</b> lead(s) would receive it, over about {preview.days} day(s).</p>
            <div className="lx-12"><span className="lx-mut">Subject: </span>{preview.subject}</div>
            <pre className="lx-in lx-12 whitespace-pre-wrap rounded-lg p-3" style={{ fontFamily: "inherit", overflowWrap: "anywhere" }}>{preview.text}</pre>
          </div>
        )}
      </section>

      <section className="lx-card space-y-2 p-4">
        <div className="lx-12 font-bold">Broadcasts</div>
        {!campaigns.length && <p className="lx-11 lx-mut">None yet.</p>}
        {campaigns.map((c) => (
          <div key={c.id} className="lx-in flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-2">
            <span className="min-w-0">
              <span className="lx-12 block truncate font-bold">{c.name}</span>
              <span className="lx-10 lx-mut block truncate">{c.status} · {c.sent} of {c.total} sent{c.skipped ? ` · ${c.skipped} skipped` : ""}</span>
            </span>
            <span className="flex gap-2">
              {c.status === "sending" && <button className="lx-ghost" disabled={busy} onClick={() => move(c, "pause")}>Pause</button>}
              {c.status === "paused" && <button className="lx-ghost" disabled={busy} onClick={() => move(c, "resume")}>Resume</button>}
              {["draft", "sending", "paused"].includes(c.status) && <button className="lx-ghost" style={{ color: "#f87171" }} disabled={busy} onClick={() => move(c, "cancel")}>Cancel</button>}
            </span>
          </div>
        ))}
      </section>
    </div>
  );
}
