"use client";
import { GoogleAccessNotice } from "@/components/GoogleAccessNotice";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { LxInput, LxSelect, LxSwitch } from "./ui";
import Campaigns from "./email/Campaigns";
import DomainHealth from "./email/DomainHealth";
import Inbox, { type Thread } from "./email/Inbox";
import Compose from "./email/Compose";
import Modal from "./leads/Modal";
import { mailCache } from "@/lib/mail-cache";
import { MailIcon, MAIL_CSS } from "./email/mail-ui";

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
type Folder = "inbox" | "starred" | "needs" | "replied" | "sent" | "templates" | "groups" | "domain" | "overview";
const FOLDERS: [Folder, string, string][] = [
  ["inbox", "Inbox", "inbox"], ["starred", "Starred", "star"], ["needs", "Needs you", "alert"], ["replied", "Replied", "reply"], ["sent", "Sent", "send"],
  ["templates", "Templates", "file"], ["groups", "Groups & broadcast", "group"], ["domain", "Domain", "globe"], ["overview", "Settings", "gear"],
];
/** Shown in the layout until the real settings arrive, so the mail screen appears at once. */
const BLANK: Data = {
  mailbox: null, builtins: [], recent: [], replies: [],
  settings: { auto_send: false, auto_reply: false, daily_cap: 20, send_start: 9, send_end: 18, tz_offset: 0, weekends: false, offer: "", enabled_templates: [], custom_templates: [], last_error: null, followups: false, daily_summary: false, summary_hour: 18 },
  stats: { sentToday: 0, capToday: 0, total: 0, ready: 0, waitingForWhatsappCheck: 0, personalAddress: 0 },
};
const HOURS = Array.from({ length: 25 }, (_, h) => h);

const call = (url: string, method = "GET", body?: unknown) =>
  fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined })
    .then((r) => r.json())
    .catch(() => ({ ok: false, error: "Network error." }));

export default function EmailSection() {
  const { toast, confirmAction } = useStore();
  const [data, setData] = useState<Data>(() => (mailCache.get("settings") as Data | undefined) ?? BLANK);
  const [form, setForm] = useState<Settings>(() => (mailCache.get("settings") as Data | undefined)?.settings ?? BLANK.settings);
  const ready = data !== BLANK;
  const [threads, setThreads] = useState<Thread[] | null>(() => (mailCache.get("threads") as Thread[] | undefined) ?? null);
  const [threadsError, setThreadsError] = useState("");
  const [composing, setComposing] = useState(false);
  const [rail, setRail] = useState(true);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [editing, setEditing] = useState<Template | null>(null);
  const [tab, setTab] = useState<Folder>("inbox");
  const [query, setQuery] = useState("");

  const load = async (keepForm = false) => {
    const d = await call("/api/email/settings");
    if (!d.ok) { setError(d.error ?? "Couldn't load."); return; }
    mailCache.set("settings", d);
    setData(d);
    if (!keepForm) {
      // A tenant that has never saved gets this computer's time zone.
      const fresh = !d.settings.offer && !d.stats.total;
      setForm(fresh ? { ...d.settings, tz_offset: -new Date().getTimezoneOffset() / 60 } : d.settings);
      setDirty(false);
    }
  };
  const loadThreads = async () => {
    const d = await call("/api/email/threads");
    if (!d.ok) { setThreadsError(d.error ?? "Couldn't load your mail."); return; }
    mailCache.set("threads", d.threads);
    setThreadsError("");
    setThreads(d.threads);
  };
  // Both at once, not one after the other.
  useEffect(() => { void load(); void loadThreads(); }, []);

  const set = (patch: Partial<Settings>) => { setForm((f) => ({ ...f, ...patch })); setDirty(true); };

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

  const s = data.stats;
  const templates = [...data.builtins, ...form.custom_templates];
  const needs = (threads ?? []).filter((t) => t.needsYou).length;
  const connectNeeded = !ready ? "" : !data.mailbox ? "Connect your email first." : !data.mailbox.ready ? "Add your company name and business address." : "";
  const q = query.trim().toLowerCase();
  const sent = data.recent.filter((r) => !q || `${r.to_email} ${r.subject ?? ""}`.toLowerCase().includes(q));
  const listing = tab === "inbox" || tab === "starred" || tab === "needs" || tab === "replied";

  return (
    <div className="gm -m-3 flex h-[calc(100%+1.5rem)] min-h-0 flex-col sm:-m-4 sm:h-[calc(100%+2rem)]">
      <style dangerouslySetInnerHTML={{ __html: MAIL_CSS }} />
      <div className="shrink-0 p-3 pb-0 sm:p-4 sm:pb-0">
        <div data-tag="Follow up by email without lifting a finger" className="mc-banner mc-slim mc-sky mc-art-talk">
          <div className="min-w-0"><h1>Email</h1><p>Write to leads who are not on WhatsApp, and keep every reply here.</p></div>
        </div>
      </div>
      <header className="gm-top">
        <div className="gm-brand">
          <button className="gm-tool" onClick={() => setRail(!rail)} aria-label="Show or hide folders" aria-expanded={rail}><MailIcon name="menu" size={20} /></button>
          <span className="gm-logo"><MailIcon name="mail" size={24} /></span><h1>Mail</h1>
        </div>
        <label className="gm-search">
          <MailIcon name="search" />
          <input value={query} onChange={(e) => { setQuery(e.target.value); if (!listing && tab !== "sent") setTab("inbox"); }} placeholder="Search mail" aria-label="Search mail" />
        </label>
        <div className="gm-acct">
          <label className="gm-auto">
            <span>Auto send {form.auto_send ? "on" : "off"}</span>
            <LxSwitch on={form.auto_send} disabled={!!busy || !ready} onClick={toggleAuto} label="Automatic sending" />
          </label>
          <button className="gm-tool" title="Settings" aria-label="Settings" onClick={() => setTab("overview")}><MailIcon name="gear" size={20} /></button>
          {data.mailbox && <span className="gm-avatar" title={`Sending from ${data.mailbox.email}`}>{data.mailbox.email[0].toUpperCase()}</span>}
        </div>
      </header>

      <div className={rail ? "gm-body" : "gm-body narrow"}>
        <nav className="gm-side" aria-label="Mail folders">
          <button className="gm-compose" onClick={() => setComposing(true)}><MailIcon name="pencil" size={20} /> <span>Compose</span></button>
          <div className="gm-folders">
            {FOLDERS.map(([k, label, icon]) => (
              <button key={k} className="gm-folder" aria-current={tab === k ? "page" : undefined} onClick={() => setTab(k)}>
                <MailIcon name={icon} /> <span>{label}</span>
                {k === "needs" && needs > 0 && <b>{needs}</b>}
              </button>
            ))}
          </div>
        </nav>

        <div className="gm-main">
          {connectNeeded && (
            <div className="gm-banner">{connectNeeded} <Link href="/dashboard/connect">Open Connect →</Link></div>
          )}
          {(error || form.last_error) && <div className="gm-banner bad">{error || `Last send failed: ${form.last_error}`}</div>}

          {listing && <Inbox key={tab} threads={threads} failed={threadsError} reload={loadThreads} filter={tab === "inbox" ? "all" : (tab as "needs" | "replied" | "starred")} query={q} />}
          {!ready && !listing && <p className="gm-empty">{error || "Loading…"}</p>}

          {tab === "sent" && (
            <>
              <div className="gm-bar">
                <button className="gm-tool" title="Refresh" aria-label="Refresh" onClick={() => load(true)}><MailIcon name="refresh" /></button>
                <button className="lx-ghost" disabled={!!busy || dirty || !!connectNeeded || !s.ready} onClick={sendNow}>{busy === "send" ? "Sending…" : "Send to the next lead now"}</button>
                <span className="gm-count">Sent today {s.sentToday} of {s.capToday}</span>
              </div>
              <div className="gm-scroll">
                {!sent.length && <p className="gm-empty">{q ? "No sent email matches your search." : "Nothing has been sent yet."}</p>}
                {sent.map((r) => (
                  <div key={r.to_email + r.created_at} className="gm-row">
                    <span className="gm-from">To: {r.to_email}</span>
                    <span className="gm-sub"><b style={{ color: STATUS[r.status]?.[1] }}>{STATUS[r.status]?.[0] ?? r.status}</b> {r.error || r.subject}</span>
                    <span className="gm-date">{new Date(r.created_at).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {!listing && tab !== "sent" && ready && (
          <div className="gm-scroll gm-page space-y-4">
      {tab === "groups" && <Campaigns />}
      {tab === "domain" && <DomainHealth />}

      {tab === "overview" && (
      <>
      <section className="lx-card space-y-2 p-4">
        <label className="flex items-center justify-between gap-3 lx-12 font-bold">
          {form.auto_reply ? "Answer replies automatically: on" : "Answer replies automatically: off"}
          <LxSwitch on={form.auto_reply} disabled={!!busy} onClick={toggleReply} label="Automatic replies" />
        </label>
        {data.mailbox && !data.mailbox.canReadReplies && <GoogleAccessNotice className="mb-2" />}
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
        <Modal title="Email preview" subtitle={preview.to ? `Next lead: ${preview.to}` : "Sample lead"} onClose={() => setPreview(null)}>
          <div className="space-y-3 px-6 py-5 text-[14px]">
            <div><span style={{ color: "#57554f" }}>Subject: </span><b>{preview.subject}</b></div>
            <pre className="whitespace-pre-wrap rounded-2xl p-4 leading-relaxed" style={{ fontFamily: "inherit", overflowWrap: "anywhere", background: "#faf9fc", border: "1px solid #e9e7e1" }}>{preview.text}</pre>
          </div>
        </Modal>
      )}

      </>
      )}

          </div>
          )}
        </div>
      </div>
      {composing && <Compose onClose={() => setComposing(false)} onSent={() => { setComposing(false); void loadThreads(); void load(true); }} />}
    </div>
  );
}
