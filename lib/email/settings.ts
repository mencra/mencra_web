/** Mr. Email's per-tenant settings (agent_settings, agent = "email"; migration 047), and the sending
 *  rhythm: hours, weekends, daily limit and warm-up. */

import type { SupabaseClient } from "@supabase/supabase-js";
import { BUILTIN_TEMPLATES, MAX_CUSTOM_TEMPLATES, templateProblem, type Template } from "./templates";

export const HARD_DAILY_CAP = 100;

export type EmailSettings = {
  /** Off until the owner switches it on. Nothing is ever mailed to a lead automatically before that. */
  auto_send: boolean;
  /** Answer replies by itself. Off: replies are recorded and the team is told, nothing is sent back. */
  auto_reply: boolean;
  daily_cap: number;
  send_start: number;
  send_end: number;
  tz_offset: number;
  weekends: boolean;
  /** One or two sentences, in the owner's words: the only thing the built-in templates claim. */
  offer: string;
  enabled_templates: string[];
  custom_templates: Template[];
  /** Chase leads that did not answer (2, 5 and 7 days). Only while automatic sending is on. */
  followups: boolean;
  daily_summary: boolean;
  summary_hour: number;
  /** Local date of the last summary, so it is sent once a day. */
  last_summary: string | null;
  /** Set by the sender when Gmail refuses; it waits before trying again. */
  last_error: string | null;
  last_error_at: string | null;
};

export const DEFAULT_EMAIL_SETTINGS: EmailSettings = {
  auto_send: false,
  auto_reply: false,
  daily_cap: 20,
  send_start: 9,
  send_end: 18,
  tz_offset: 4,
  weekends: false,
  offer: "",
  enabled_templates: BUILTIN_TEMPLATES.map((t) => t.id),
  custom_templates: [],
  followups: true,
  daily_summary: true,
  summary_hour: 19,
  last_summary: null,
  last_error: null,
  last_error_at: null,
};

const num = (v: unknown, fallback: number, min: number, max: number) => {
  const n = Number(v);
  return v !== null && v !== "" && Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

export function normalizeSettings(raw: unknown): EmailSettings {
  const o = (raw ?? {}) as Record<string, any>;
  const d = DEFAULT_EMAIL_SETTINGS;
  const custom: Template[] = (Array.isArray(o.custom_templates) ? o.custom_templates : [])
    .filter((t: any) => t && typeof t.id === "string" && t.id.startsWith("custom-") && !templateProblem(t))
    .slice(0, MAX_CUSTOM_TEMPLATES)
    .map((t: any) => ({ id: t.id.slice(0, 40), name: String(t.name).trim(), subject: String(t.subject).trim(), body: String(t.body).replace(/\r\n/g, "\n").trim() }));
  const known = new Set([...BUILTIN_TEMPLATES, ...custom].map((t) => t.id));
  return {
    auto_send: o.auto_send === true,
    auto_reply: o.auto_reply === true,
    daily_cap: Math.round(num(o.daily_cap, d.daily_cap, 1, HARD_DAILY_CAP)),
    send_start: Math.round(num(o.send_start, d.send_start, 0, 23)),
    send_end: Math.round(num(o.send_end, d.send_end, 1, 24)),
    tz_offset: num(o.tz_offset, d.tz_offset, -12, 14),
    weekends: o.weekends === true,
    offer: String(o.offer ?? "").replace(/\s+/g, " ").trim().slice(0, 400),
    enabled_templates: Array.isArray(o.enabled_templates) ? o.enabled_templates.filter((id: unknown) => typeof id === "string" && known.has(id)) : d.enabled_templates,
    custom_templates: custom,
    followups: o.followups !== false,
    daily_summary: o.daily_summary !== false,
    summary_hour: Math.round(num(o.summary_hour, d.summary_hour, 0, 23)),
    last_summary: typeof o.last_summary === "string" ? o.last_summary : null,
    last_error: typeof o.last_error === "string" ? o.last_error : null,
    last_error_at: typeof o.last_error_at === "string" ? o.last_error_at : null,
  };
}

export const allTemplates = (s: EmailSettings): Template[] => [...BUILTIN_TEMPLATES, ...s.custom_templates];
export const activeTemplates = (s: EmailSettings): Template[] => allTemplates(s).filter((t) => s.enabled_templates.includes(t.id));

export async function loadSettings(db: SupabaseClient, tenantId: string): Promise<EmailSettings> {
  const { data, error } = await db.from("agent_settings").select("settings").eq("tenant_id", tenantId).eq("agent", "email").maybeSingle();
  if (error) throw new Error(error.message);
  return normalizeSettings(data?.settings);
}

/** Service-role client only: agent_settings takes no browser writes. */
export async function saveSettings(admin: SupabaseClient, tenantId: string, s: EmailSettings): Promise<void> {
  const { error } = await admin
    .from("agent_settings")
    .upsert({ tenant_id: tenantId, agent: "email", enabled: s.auto_send, settings: s, updated_at: new Date().toISOString() }, { onConflict: "tenant_id,agent" });
  if (error) throw new Error(error.message);
}

const local = (ms: number, tz: number) => new Date(ms + tz * 3_600_000);

export function localDayStartMs(ms: number, tz: number): number {
  const shifted = ms + tz * 3_600_000;
  return shifted - (((shifted % 86_400_000) + 86_400_000) % 86_400_000) - tz * 3_600_000;
}

export function insideSendingHours(s: EmailSettings, nowMs: number): boolean {
  const t = local(nowMs, s.tz_offset);
  const day = t.getUTCDay();
  if (!s.weekends && (day === 0 || day === 6)) return false;
  const h = t.getUTCHours();
  if (s.send_start === s.send_end) return true;
  return s.send_start < s.send_end ? h >= s.send_start && h < s.send_end : h >= s.send_start || h < s.send_end;
}

/** A mailbox that suddenly sends in volume gets marked as spam, so a new sender starts small. */
export function todaysCap(s: EmailSettings, firstSentMs: number | null, nowMs: number): number {
  const days = firstSentMs == null ? 0 : Math.floor((nowMs - firstSentMs) / 86_400_000);
  const warmup = days < 3 ? 5 : days < 7 ? 10 : days < 14 ? 20 : HARD_DAILY_CAP;
  return Math.min(s.daily_cap, warmup);
}

/** Minutes to leave between two automatic emails: the day's allowance spread over the sending hours. */
export function minGapMinutes(s: EmailSettings, cap: number): number {
  const hours = s.send_start === s.send_end ? 24 : (s.send_end - s.send_start + 24) % 24 || 24;
  return Math.min(60, Math.max(5, Math.floor((hours * 60) / Math.max(1, cap))));
}
