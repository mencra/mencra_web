"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { LxInput, LxSelect, LxSwitch } from "./ui";
import Campaigns from "./email/Campaigns";
import DomainHealth from "./email/DomainHealth";
import Inbox from "./email/Inbox";

/** /dashboard/email — Mr. Email: what you offer, which templates, how many a day, a preview of the
 *  next email, and the switch that lets it send by itself. */

type Template = { id: string; name: string; subject: string; body: string };
type Settings = {
  auto_send: boolean; auto_reply: boolean; daily_cap: number; send_start: number; send_end: number; tz_offset: number; weekends: boolean;
  offer: string; enabled_templates: string[]; custom_templates: Template[]; last_error: string | null;
  followups: boolean; daily_summary: boolean; summary_hour: number;
};
type Data = {
  mailbox: { email: string; ready: boolean; canReadReplies: boolean; replyDomain: boolean } | null;
  settings: Settings;
  builtins: Template[];
  stats: { sentToday: number; capToday: number; total: number; ready: number; waitingForWhatsappCheck: number; personalAddress: number };
  recent: { to_email: string; subject: string | null; status: string; error: string | null; created_at: string }[];
  replies: { from_email: string; subject: string | null; summary: string | null; intent: string | null; action: string; source: string; created_at: string }[];
};

type Preview = { to: string | null; subject: string; text: string };

const STATUS: Record<string, [string, string]> = {
  sent: ["Sent", "#4ade80"], sending: ["Sending", "#22d3ee"], unknown: ["Not confirmed", "#fbbf24"], blocked: ["Not sent", "#f87171"],
};
const HOURS = Array.from({ length: 25 }, (_, h) => h);

const call = (url: string, method = "GET", body?: unknown) =>
  fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined })
    .then((r) => r.json())
    .catch(() => ({ ok: false, error: "Network error." }));

export default function EmailSection() {
  const { toast, confirmAction } = useStore();
  const [data, setData] = useState<Data | null>(null);
  const [form, setForm] = useState<Settings | null>(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [editing, setEditing] = useState<Template | null>(null);
  const [tab, setTab] = useState<"overview" | "templates" | "inbox" | "groups" | "domain">("overview");

  const load = async (keepForm = false) => {
    const d = await call("/api/email/settings");
    if (!d.ok) { setError(d.error ?? "Couldn't load."); return; }
    setData(d);
    if (!keepForm) {
      // A tenant that has never saved gets this computer's time zone.
      const fresh = !d.settings.offer && !d.stats.total;
      setForm(fresh ? { ...d.settings, tz_offset: -new Date().getTimezoneOffset() / 60 } : d.settings);
      setDirty(false);
    }
  };
  useEffect(() => { void load(); }, []);

  const set = (patch: Partial<Settings>) => { setForm((f) => (f ? { ...f, ...patch } : f)); setDirty(true); };

  const save = async (next: Settings, done: string) => {
    setBusy("save");
    setError("");
    const r = await call("/api/email/settings", "PUT", next);
    setBusy("");
    if (!r.ok) { setError(r.error ?? "Couldn't save."); return false; }
    setForm(r.settings);
    setDirty(false);
    toast(done);
    void load(true);
    return true;
  };

  const toggleReply = async () => {
    if (!form) return;
    if (!form.auto_reply) {
      const ok = await confirmAction({
        title: "Let Mr. Email answer replies?",
        body: "It answers by itself only when it is sure: short, no prices or promises you did not write. Anything else is handed to you and the team is told on WhatsApp.",
        confirmLabel: "Turn on",
      });
      if (!ok) return;
    }
    await save({ ...form, auto_reply: !form.auto_reply }, form.auto_reply ? "Automatic replies are off." : "Automatic replies are on.");
  };

  const toggleAuto = async () => {
    if (!form) return;
    if (!form.auto_send) {
      const ok = await confirmAction({
        title: "Turn on automatic sending?",
        body: `Mr. Email will send first emails to your approved email-only leads by itself, up to ${form.daily_cap} a day (it starts at 5 and grows over two weeks). Check the preview first.`,
        confirmLabel: "Turn on",
      });
      if (!ok) return;
    }
    await save({ ...form, auto_send: !form.auto_send }, form.auto_send ? "Automatic sending is off." : "Automatic sending is on.");
  };

  const showPreview = async (t: Template, unsaved = false) => {
    setBusy("preview");
    setError("");
    const r = await call("/api/email/preview", "POST", { offer: form?.offer, ...(unsaved ? { template: t } : { templateId: t.id }) });
    setBusy("");
    if (!r.ok) { setError(r.error ?? "Couldn't preview."); return; }
    setPreview(r);
  };

  const sendNow = async () => {
    const ok = await confirmAction({ title: "Send one real email now?", body: "The next lead in line receives it. This cannot be undone.", confirmLabel: "Send" });
    if (!ok) return;
    setBusy("send");
    setError("");
    const r = await call("/api/email/send-next", "POST");
    setBusy("");
    if (!r.ok) setError(r.error ?? "Not sent.");
    else toast(`Email sent to ${r.to}.`);
    void load(true);
  };

  const saveTemplate = async () => {
    if (!form || !editing) return;
    const exists = form.custom_templates.some((t) => t.id === editing.id);
    const ok = await save(
      {
        ...form,
        custom_templates: exists ? form.custom_templates.map((t) => (t.id === editing.id ? editing : t)) : [...form.custom_templates, editing],
        enabled_templates: exists ? form.enabled_templates : [...form.enabled_templates, editing.id],
      },
      "Template saved."
    );
    if (ok) setEditing(null);
  };

  const removeTemplate = async (t: Template) => {
    if (!form || !(await confirmAction({ title: `Delete "${t.name}"?`, confirmLabel: "Delete", danger: true }))) return;
    await save({ ...form, custom_templates: form.custom_templates.filter((x) => x.id !== t.id), enabled_templates: form.enabled_templates.filter((x) => x !== t.id) }, "Template deleted.");
  };

  if (!data || !form) return <div className="lx-card p-5 lx-12 lx-mut">{error || "Loading…"}</div>;

  const s = data.stats;
  const templates = [...data.builtins, ...form.custom_templates];
  const connectNeeded = !data.mailbox ? "Connect your email first." : !data.mailbox.ready ? "Add your company name and business address." : "";

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold">Mr. Email</h1>
          <p className="lx-11 lx-mut mt-1">Emails approved leads that cannot be reached on WhatsApp.{data.mailbox ? ` Sending from ${data.mailbox.email}.` : ""}</p>
        </div>
        <label className="flex items-center gap-2 lx-12 font-bold">
          {form.auto_send ? "Automatic sending: on" : "Automatic sending: off"}
          <LxSwitch on={form.auto_send} disabled={!!busy} onClick={toggleAuto} label="Automatic sending" />
        </label>
      </header>

      {connectNeeded && (
        <div className="lx-card p-4 lx-12">
          {connectNeeded} <Link className="underline" style={{ color: "var(--lx-cyan)" }} href="/dashboard/connect">Open Connect →</Link>
        </div>
      )}
      {(error || form.last_error) && <div className="lx-card p-3 lx-12" style={{ color: "#f87171" }}>{error || `Last send failed: ${form.last_error}`}</div>}

      <div className="flex flex-wrap gap-2" role="tablist">
        {([["overview", "Overview"], ["inbox", "Inbox"], ["templates", "Templates"], ["groups", "Groups & broadcast"], ["domain", "Domain"]] as const).map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? "lx-grad lx-11 px-3.5 py-2" : "lx-ghost"} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>
      {tab === "inbox" && <Inbox />}
      {tab === "groups" && <Campaigns />}
      {tab === "domain" && <DomainHealth />}

      {tab === "overview" && (
      <>
      <section className="lx-card space-y-2 p-4">
        <label className="flex items-center justify-between gap-3 lx-12 font-bold">
          {form.auto_reply ? "Answer replies automatically: on" : "Answer replies automatically: off"}
          <LxSwitch on={form.auto_reply} disabled={!!busy} onClick={toggleReply} label="Automatic replies" />
        </label>
        {data.mailbox && !data.mailbox.canReadReplies && !data.mailbox.replyDomain && (
          <p className="lx-11" style={{ color: "#fbbf24" }}>
            Mr. Email cannot see replies yet. <a className="underline" href="/api/email/connect?replies=1">Allow it to read replies to its own emails →</a>
          </p>
        )}
        {data.mailbox?.canReadReplies && <p className="lx-10 lx-mut">Reading replies to emails Mr. Email sent, every 5 minutes. No other email is opened.</p>}
      </section>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {([["Sent today", `${s.sentToday} / ${s.capToday}`], ["Ready to email", s.ready], ["Waiting for WhatsApp check", s.waitingForWhatsappCheck], ["All emails", s.total]] as const).map(([label, value]) => (
          <div key={label} className="lx-card p-3">
            <div className="lx-10 lx-mut">{label}</div>
            <div className="mt-1 text-xl font-bold">{value}</div>
          </div>
        ))}
      </div>
      {s.personalAddress > 0 && <p className="lx-10 lx-mut">{s.personalAddress} lead(s) only have a personal address (Gmail, Yahoo…). They are not emailed.</p>}

      <section className="lx-card space-y-3 p-4">
        <div>
          <label className="lx-11 mb-1 block font-bold">What you offer</label>
          <textarea
            className="lx-12 w-full rounded-lg px-3 py-2" rows={2} maxLength={400}
            style={{ background: "var(--lx-in)", border: "1px solid var(--lx-border)", color: "var(--lx-text)" }}
            placeholder="We help trading companies get ISO 9001 certified, from paperwork to the final audit."
            value={form.offer} onChange={(e) => set({ offer: e.target.value })}
          />
          <p className="lx-10 lx-mut mt-1">One or two true sentences. The ready-made templates claim nothing else about you.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div><label className="lx-10 lx-mut mb-1 block">Emails per day (max 100)</label><LxInput type="number" min={1} max={100} value={form.daily_cap} onChange={(e) => set({ daily_cap: Number(e.target.value) })} /></div>
          <div><label className="lx-10 lx-mut mb-1 block">From hour</label><LxSelect value={form.send_start} onChange={(e) => set({ send_start: Number(e.target.value) })}>{HOURS.slice(0, 24).map((h) => <option key={h} value={h}>{h}:00</option>)}</LxSelect></div>
          <div><label className="lx-10 lx-mut mb-1 block">Until hour</label><LxSelect value={form.send_end} onChange={(e) => set({ send_end: Number(e.target.value) })}>{HOURS.slice(1).map((h) => <option key={h} value={h}>{h}:00</option>)}</LxSelect></div>
          <div><label className="lx-10 lx-mut mb-1 block">Time zone (UTC +/-)</label><LxInput type="number" step={0.5} min={-12} max={14} value={form.tz_offset} onChange={(e) => set({ tz_offset: Number(e.target.value) })} /></div>
        </div>
        <label className="lx-11 flex items-center gap-2"><input type="checkbox" checked={form.weekends} onChange={(e) => set({ weekends: e.target.checked })} /> Send on Saturday and Sunday too</label>
        <label className="lx-11 flex items-center gap-2"><input type="checkbox" checked={form.followups} onChange={(e) => set({ followups: e.target.checked })} /> Follow up after 2, 5 and 7 days if there is no answer (while automatic sending is on)</label>
        <label className="lx-11 flex flex-wrap items-center gap-2">
          <input type="checkbox" checked={form.daily_summary} onChange={(e) => set({ daily_summary: e.target.checked })} /> Daily summary to me and the team at
          <span className="w-28"><LxSelect value={form.summary_hour} onChange={(e) => set({ summary_hour: Number(e.target.value) })}>{HOURS.slice(0, 24).map((h) => <option key={h} value={h}>{h}:00</option>)}</LxSelect></span>
        </label>
        <button className="lx-grad lx-11 px-3.5 py-2" disabled={!dirty || !!busy} onClick={() => save(form, "Settings saved.")}>{busy === "save" ? "Saving…" : "Save settings"}</button>
      </section>

      </>
      )}

      {tab === "templates" && (
      <>
      <section className="lx-card space-y-2 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div><div className="lx-12 font-bold">Templates</div><p className="lx-10 lx-mut">Ticked templates take turns. Footer and unsubscribe link are added to every email.</p></div>
          <button className="lx-ghost" disabled={form.custom_templates.length >= 10} onClick={() => setEditing({ id: `custom-${Date.now().toString(36)}`, name: "", subject: "", body: "Hi {{first_name}},\n\n{{observation}}\n\n{{offer}}\n\nBest regards," })}>+ Your own template</button>
        </div>
        {templates.map((t) => {
          const custom = t.id.startsWith("custom-");
          return (
            <div key={t.id} className="lx-in flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-2">
              <label className="lx-12 flex min-w-0 items-center gap-2">
                <input type="checkbox" checked={form.enabled_templates.includes(t.id)} onChange={(e) => set({ enabled_templates: e.target.checked ? [...form.enabled_templates, t.id] : form.enabled_templates.filter((x) => x !== t.id) })} />
                <span className="min-w-0"><b>{t.name}</b> <span className="lx-mut lx-10">{t.subject}</span></span>
              </label>
              <span className="flex gap-2">
                <button className="lx-ghost" disabled={!!busy} onClick={() => showPreview(t)}>Preview</button>
                {custom && <button className="lx-ghost" onClick={() => setEditing(t)}>Edit</button>}
                {custom && <button className="lx-ghost" style={{ color: "#f87171" }} onClick={() => removeTemplate(t)}>Delete</button>}
              </span>
            </div>
          );
        })}
        {dirty && <button className="lx-grad lx-11 px-3.5 py-2" disabled={!!busy} onClick={() => save(form, "Settings saved.")}>Save settings</button>}

        {editing && (
          <div className="lx-card2 space-y-2 rounded-lg p-3">
            <LxInput placeholder="Template name" maxLength={60} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            <LxInput placeholder="Subject" maxLength={150} value={editing.subject} onChange={(e) => setEditing({ ...editing, subject: e.target.value })} />
            <textarea
              className="lx-12 w-full rounded-lg px-3 py-2" rows={9} maxLength={3000}
              style={{ background: "var(--lx-in)", border: "1px solid var(--lx-border)", color: "var(--lx-text)" }}
              value={editing.body} onChange={(e) => setEditing({ ...editing, body: e.target.value })}
            />
            <p className="lx-10 lx-mut">You can use: {"{{first_name}} {{company}} {{observation}} {{offer}} {{sender_name}} {{my_company}}"}</p>
            <div className="flex flex-wrap gap-2">
              <button className="lx-grad lx-11 px-3.5 py-2" disabled={!!busy} onClick={saveTemplate}>Save template</button>
              <button className="lx-ghost" disabled={!!busy} onClick={() => showPreview(editing, true)}>Preview</button>
              <button className="lx-ghost" onClick={() => setEditing(null)}>Cancel</button>
            </div>
          </div>
        )}
      </section>

      {preview && (
        <section className="lx-card space-y-2 p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="lx-12 font-bold">Preview {preview.to ? `— next lead: ${preview.to}` : "— sample lead"}</div>
            <button className="lx-ghost" onClick={() => setPreview(null)}>Close</button>
          </div>
          <div className="lx-12"><span className="lx-mut">Subject: </span>{preview.subject}</div>
          <pre className="lx-in lx-12 whitespace-pre-wrap rounded-lg p-3" style={{ fontFamily: "inherit", overflowWrap: "anywhere" }}>{preview.text}</pre>
        </section>
      )}

      </>
      )}

      {tab === "overview" && (
      <section className="lx-card space-y-2 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="lx-12 font-bold">Recent emails</div>
          <button className="lx-ghost" disabled={!!busy || dirty || !!connectNeeded || !s.ready} onClick={sendNow}>{busy === "send" ? "Sending…" : "Send to the next lead now"}</button>
        </div>
        {!data.recent.length && <p className="lx-11 lx-mut">Nothing has been sent yet.</p>}
        {data.recent.map((r) => (
          <div key={r.to_email + r.created_at} className="lx-in flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-2">
            <span className="min-w-0">
              <span className="lx-12 block truncate">{r.to_email}</span>
              <span className="lx-10 lx-mut block truncate">{r.error || r.subject}</span>
            </span>
            <span className="lx-10 flex items-center gap-2">
              <span style={{ color: STATUS[r.status]?.[1] }}>{STATUS[r.status]?.[0] ?? r.status}</span>
              <span className="lx-mut">{new Date(r.created_at).toLocaleString()}</span>
            </span>
          </div>
        ))}
      </section>
      )}
    </div>
  );
}
