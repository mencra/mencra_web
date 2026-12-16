/** First-email templates: four built in, plus the owner's own. Pure. The footer and unsubscribe link
 *  are NOT part of a template — lead-send.ts adds them, so no template can leave them out.
 *
 *  The built-ins state nothing about the sender except what the owner typed ({{offer}}): no numbers,
 *  no clients, no results the business never claimed. */

export type Template = { id: string; name: string; subject: string; body: string };

export const VARIABLES = ["first_name", "company", "observation", "offer", "sender_name", "my_company"] as const;
export type Variable = (typeof VARIABLES)[number];

export const BUILTIN_TEMPLATES: Template[] = [
  {
    id: "intro",
    name: "Introduction",
    subject: "{{company}} — quick introduction",
    body: "Hi {{first_name}},\n\n{{observation}}\n\nI am {{sender_name}} from {{my_company}}. {{offer}}\n\nWould it be useful if I sent you a few details?\n\nBest regards,",
  },
  {
    id: "question",
    name: "Short question",
    subject: "A quick question for {{company}}",
    body: "Hi {{first_name}},\n\n{{observation}}\n\n{{offer}}\n\nIs this something {{company}} is looking at right now? A one-word reply is enough.\n\nThank you,",
  },
  {
    id: "value",
    name: "What we can do for you",
    subject: "An idea for {{company}}",
    body: "Hi {{first_name}},\n\n{{observation}}\n\nAt {{my_company}}, this is what we do: {{offer}}\n\nI can outline what this would look like for {{company}}, with no obligation. Shall I?\n\nBest regards,",
  },
  {
    id: "call",
    name: "Offer a short call",
    subject: "{{company}}: worth a short call?",
    body: "Hi {{first_name}},\n\n{{observation}}\n\n{{offer}}\n\nIf this is on your list, a 10-minute call is enough to see whether we can help. Which day would suit you?\n\nKind regards,",
  },
];

export const MAX_CUSTOM_TEMPLATES = 10;

const TOKEN = /\{\{\s*([^{}]*?)\s*\}\}/g;

/** Why a template cannot be saved, or null. A misspelt variable must be caught here, not printed
 *  in a stranger's inbox. */
export function templateProblem(t: { name?: unknown; subject?: unknown; body?: unknown }): string | null {
  const name = String(t.name ?? "").trim();
  const subject = String(t.subject ?? "").trim();
  const body = String(t.body ?? "").trim();
  if (!name || name.length > 60) return "Template ka naam likhein (60 characters tak).";
  if (!subject || subject.length > 150) return `"${name}": subject likhein (150 characters tak).`;
  if (body.length < 20 || body.length > 3000) return `"${name}": email 20 se 3000 characters ke beech honi chahiye.`;
  for (const text of [subject, body]) {
    for (const m of Array.from(text.matchAll(TOKEN))) {
      if (!(VARIABLES as readonly string[]).includes(m[1])) return `"${name}": {{${m[1]}}} koi variable nahi hai. Ye use karein: ${VARIABLES.map((v) => `{{${v}}}`).join(" ")}`;
    }
    if (/\{\{|\}\}/.test(text.replace(TOKEN, ""))) return `"${name}": {{ }} adhoora hai.`;
  }
  return null;
}

export const usesVariable = (t: Template, v: Variable) => [t.subject, t.body].some((s) => Array.from(s.matchAll(TOKEN)).some((m) => m[1] === v));

export type TemplateValues = Record<Variable, string>;

/** Fills a template. A line that held only an empty variable disappears with it. */
export function renderTemplate(t: Template, values: TemplateValues): { ok: true; subject: string; text: string } | { ok: false; missing: Variable } {
  for (const v of ["company", "offer", "my_company"] as const) {
    if (usesVariable(t, v) && !values[v].trim()) return { ok: false, missing: v };
  }
  const fill = (s: string) => s.replace(TOKEN, (_all, v: string) => values[v as Variable] ?? "");
  const text = t.body
    .split("\n")
    .filter((line) => !line.trim() || fill(line).trim())
    .map((line) => fill(line).replace(/[ \t]+$/, ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return { ok: true, subject: fill(t.subject).replace(/\s+/g, " ").trim(), text };
}

/** "Hi Ahmed" only when the lead really is a person (it has a job title); otherwise "Hi there",
 *  because a lead's name is very often the business's name. */
export function firstName(lead: { name?: string | null; company?: string | null; designation?: string | null }): string {
  const name = String(lead.name ?? "").trim();
  if (!name || !String(lead.designation ?? "").trim() || name.toLowerCase() === String(lead.company ?? "").trim().toLowerCase()) return "there";
  const first = name.replace(/^(mr|mrs|ms|miss|dr|eng|engr)\.?\s+/i, "").split(/\s+/)[0];
  return /^\p{L}[\p{L}'-]{1,30}$/u.test(first) ? first : "there";
}
