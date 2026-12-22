"use client";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { track } from "@/lib/analytics/track";

/** Onboarding's first question: who signed up and how they found MenCra. Kept on the account
 *  (auth user_metadata.signup); supabase/reports/signups.sql lists it for the owner. */

const TYPES = ["🛠️ Services", "🛒 Online store", "🏬 Local shop or clinic", "🎓 Education", "🏭 Manufacturing", "💻 Software / SaaS", "📣 Marketing agency", "✨ Something else"];
const GOALS = ["🎯 More leads", "📈 More website visitors", "💬 Faster replies to customers", "📝 Regular content"];
const SOURCES = ["🔎 Google search", "▶️ YouTube", "📘 Facebook / Instagram", "💼 LinkedIn", "🤖 ChatGPT or another AI", "🤝 A friend or colleague", "✨ Somewhere else"];
const CODES = "AE AF AL AM AO AR AT AU AZ BA BD BE BF BG BH BI BJ BN BO BR BS BT BW BY BZ CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DJ DK DO DZ EC EE EG ER ES ET FI FJ FR GA GB GE GH GM GN GQ GR GT GW GY HK HN HR HT HU ID IE IL IN IQ IR IS IT JM JO JP KE KG KH KM KR KW KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MG MK ML MM MN MO MR MT MU MV MW MX MY MZ NA NE NG NI NL NO NP NZ OM PA PE PG PH PK PL PS PT PY QA RO RS RU RW SA SB SC SD SE SG SI SK SL SN SO SR SS SV SY SZ TD TG TH TJ TL TM TN TR TT TW TZ UA UG US UY UZ VE VN YE ZA ZM ZW".split(" ");

const strip = (label: string) => label.slice(label.indexOf(" ") + 1);

export default function AboutYou({ onDone }: { onDone: () => void }) {
  const [v, setV] = useState({ country: "", phone: "", businessType: "", goal: "", source: "" });
  const [busy, setBusy] = useState(false);
  // Filled after mount: the server and the browser spell some country names differently, which breaks hydration.
  const [countries, setCountries] = useState<string[]>([]);
  useEffect(() => {
    const names = new Intl.DisplayNames(["en"], { type: "region" });
    setCountries(CODES.map((c) => names.of(c) ?? c).sort((x, y) => x.localeCompare(y)));
  }, []);
  const phoneOk = !v.phone.trim() || /^\+?[\d\s()-]{7,20}$/.test(v.phone.trim());
  const ready = !!(v.country && v.businessType && v.goal && v.source) && phoneOk;

  const save = async () => {
    setBusy(true);
    // A failed save never stops the signup.
    await createClient().auth.updateUser({ data: { signup: { ...v, phone: v.phone.trim() || null, at: new Date().toISOString() } } }).catch(() => {});
    // The four answers only. Never the phone number.
    track("about_you_submitted", { country: v.country, business_type: v.businessType, goal: v.goal, source: v.source, gave_number: !!v.phone.trim() });
    onDone();
  };

  const chips = (key: "businessType" | "goal" | "source", title: string, options: string[]) => (
    <fieldset>
      <legend>{title}</legend>
      <div className="ab-grid">
        {options.map((o) => <button key={o} type="button" aria-pressed={v[key] === strip(o)} onClick={() => setV((x) => ({ ...x, [key]: strip(o) }))}>{o}</button>)}
      </div>
    </fieldset>
  );

  return (
    <div className="ab">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <label>
        <span>Country</span>
        <select value={v.country} onChange={(e) => setV((x) => ({ ...x, country: e.target.value }))}>
          <option value="">Choose your country</option>
          {countries.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      {chips("businessType", "What kind of business is it?", TYPES)}
      {chips("goal", "What do you want most?", GOALS)}
      {chips("source", "How did you hear about MenCra?", SOURCES)}
      <label>
        <span>Contact number <em>(optional)</em></span>
        <input type="tel" inputMode="tel" autoComplete="tel" placeholder="+971 50 123 4567" value={v.phone} onChange={(e) => setV((x) => ({ ...x, phone: e.target.value }))} />
        <small>{phoneOk ? "If you add it, our team may call or WhatsApp you about MenCra." : "Use digits only, with your country code."}</small>
      </label>
      <button type="button" className="ab-go" disabled={!ready || busy} onClick={save}>{busy ? "Saving…" : "Continue"} <ArrowRight size={16} /></button>
    </div>
  );
}

const CSS = `
.ab{display:flex;flex-direction:column;gap:20px;text-align:left}
.ab fieldset{border:0;margin:0;padding:0;min-width:0}
.ab legend,.ab label>span{display:block;font-size:14.5px;font-weight:700;margin-bottom:8px;padding:0}
.ab label em{font-style:normal;font-weight:500;color:#8a8a94}
.ab label small{display:block;margin-top:6px;font-size:12.5px;color:#8a8a94}
.ab select,.ab input{width:100%;height:50px;border:2px solid #e5e5ec;border-radius:14px;background:#fff;color:#0a0a0a;padding:0 14px;font:inherit;font-size:15px;outline:none}
.ab select:focus,.ab input:focus{border-color:#6a5af0}
.ab-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.ab-grid button{border:2px solid #e5e5ec;border-bottom-width:4px;border-radius:14px;background:#fff;color:#0a0a0a;font:inherit;font-size:14px;font-weight:600;text-align:left;padding:11px 13px;cursor:pointer}
.ab-grid button[aria-pressed="true"]{border-color:#6a5af0;background:#efedff;color:#4c3fd0}
.ab-go{align-self:flex-end;display:inline-flex;align-items:center;gap:8px;height:52px;padding:0 28px;border:0;border-radius:99px;background:#262626;color:#fff;font:inherit;font-size:15.5px;font-weight:600;cursor:pointer}
.ab-go:disabled{opacity:.4;cursor:not-allowed}
@media (max-width:420px){.ab-grid button{font-size:13px;padding:10px}.ab-go{align-self:stretch;justify-content:center}}
`;
