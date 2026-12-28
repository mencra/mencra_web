"use client";
import { GoogleAccessNotice } from "@/components/GoogleAccessNotice";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { ArrowLeft, ArrowRight, Check, Mail, MessageCircle } from "lucide-react";
import { SiGoogleanalytics } from "react-icons/si";
import { useStore } from "@/lib/store";
import { LogoMark } from "@/components/brand/MenCraLogo";
import SitePicker from "@/components/SitePicker";
import AboutYou from "@/components/AboutYou";
import { track, reasonOf } from "@/lib/analytics/track";
import { AsyncFont } from "@/components/landing-v2/AsyncFont";

/** The signup flow. Nothing to describe: the customer connects their website and MenCra reads it.
 *
 *    0  About you  country, business type, goal, how they found us; contact number optional
 *    1  Website    choose the platform, follow its steps; each one proves the website is theirs
 *    2  Apps       Google Search Console + Analytics, Gmail (optional)
 *    3  WhatsApp   scan the QR (optional)
 *    ✓  Done       then on to the dashboard by itself
 *
 *  The setup can be skipped to look around; Leads, WhatsApp and Email stay closed until a website is connected. */

type Wa = { status: string; qr: string | null; phone: string | null };

export default function OnboardingWizard() {
  const { patch } = useStore();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [site, setSite] = useState("");
  // A website typed on the home page before signing up: it fills the address field of whichever platform is chosen.
  useEffect(() => {
    try {
      const v = localStorage.getItem("mencra.pendingSite");
      if (v) setSite(v);
    } catch { /* storage blocked: the field just starts empty */ }
  }, []);
  const [skipping, setSkipping] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // WhatsApp
  const [wa, setWa] = useState<Wa | null>(null);
  const [qrUrl, setQrUrl] = useState("");
  const [waError, setWaError] = useState<string | null>(null);
  const [waStarted, setWaStarted] = useState(false);
  const [waLinked, setWaLinked] = useState(false);
  const [connected, setConnected] = useState(false);
  const [apps, setApps] = useState<{ google?: App; email?: App }>({});
  const [appNote, setAppNote] = useState("");

  // Setup funnel: which step opened, which one was finished. Step names only, nothing the customer typed.
  const prevStep = useRef<number | null>(null);
  useEffect(() => {
    const NAMES = ["about_you", "website", "apps", "whatsapp", "done"];
    track("onboarding_step_viewed", { step: step + 1, name: NAMES[step] });
    if (prevStep.current !== null && step > prevStep.current) track("onboarding_step_completed", { step: prevStep.current + 1, name: NAMES[prevStep.current] });
    if (step === 4) track("onboarding_completed", { whatsapp_connected: waLinked });
    prevStep.current = step;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  // Back from Google's consent screen.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("step") !== "apps") return;
    setConnected(true);
    setStep(2);
    const result = q.get("google") ?? q.get("email");
    if (result && result !== "connected") setAppNote("Google was not connected. Try again, or skip it for now.");
  }, []);

  useEffect(() => {
    if (step !== 2) return;
    const read = (url: string) => fetch(url).then((r) => r.json()).catch(() => null);
    void Promise.all([read("/api/integrations/google"), read("/api/email")]).then(([google, email]) => setApps({ google, email }));
  }, [step]);

  /** Marks the setup finished. The website itself was saved by the step that verified it. */
  const finish = async (): Promise<boolean> => {
    const res = await fetch("/api/onboarding/complete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) }).then((r) => r.json()).catch(() => null);
    if (!res?.ok) { setError(res?.error || "Couldn't reach the server. Try again."); return false; }
    patch({ onboarded: true });
    return true;
  };

  const onConnected = async () => {
    try { localStorage.removeItem("mencra.pendingSite"); } catch { /* nothing to clear */ }
    setConnected(true);
    track("site_verified");
    if (await finish()) setTimeout(() => setStep(2), 1400);
  };

  // ── WhatsApp: start pairing as soon as the step opens, poll until linked ──────────────────────────────────────────────────────────────
  const pollWa = useCallback(async () => {
    try {
      const r = await fetch("/api/whatsapp/status").then((x) => x.json());
      if (r.ok) setWa({ status: r.status, qr: r.qr ?? null, phone: r.phone ?? null });
    } catch { /* transient */ }
  }, []);

  useEffect(() => {
    if (step !== 3 || waStarted) return;
    setWaStarted(true);
    fetch("/api/whatsapp/connect", { method: "POST" })
      .then((x) => x.json())
      .then((r) => { if (!r.ok) { track("wa_pair_failed", { reason: reasonOf(r.error) }); setWaError(r.error ?? "Couldn't start the WhatsApp link."); } else { track("wa_pair_started"); setWa({ status: r.status, qr: r.qr ?? null, phone: r.phone ?? null }); } })
      .catch(() => setWaError("Couldn't reach the server."));
  }, [step, waStarted]);

  useEffect(() => {
    if (step !== 3) return;
    const id = setInterval(pollWa, wa?.status === "pairing" ? 2500 : 5000);
    return () => clearInterval(id);
  }, [step, pollWa, wa?.status]);

  useEffect(() => {
    if (wa?.qr) QRCode.toDataURL(wa.qr, { width: 232, margin: 1, color: { dark: "#0a0a0a", light: "#ffffff" } }).then(setQrUrl).catch(() => setQrUrl(""));
    else setQrUrl("");
  }, [wa?.qr]);

  useEffect(() => {
    if (step !== 3 || wa?.status !== "connected") return;
    setWaLinked(true);
    track("wa_pair_connected");
    const t = setTimeout(() => setStep(4), 1400);
    return () => clearTimeout(t);
  }, [step, wa?.status]);

  const skipWhatsapp = () => {
    // A pairing session was started for the QR; stop it if nobody scanned, so nothing is left half-open.
    if (wa?.status !== "connected") fetch("/api/whatsapp/disconnect", { method: "POST" }).catch(() => {});
    track("wa_pair_skipped", { had_qr: !!wa?.qr });
    setStep(4);
  };

  /** Nothing connected: the dashboard opens, and the locked pages offer the same steps again. */
  const lookAround = async () => {
    setSkipping(true);
    if (await finish()) router.push("/dashboard");
    else setSkipping(false);
  };

  // Done: on to the dashboard by itself.
  useEffect(() => {
    if (step !== 4) return;
    router.prefetch("/dashboard");
    const t = setTimeout(() => router.push("/dashboard"), 4500);
    return () => clearTimeout(t);
  }, [step, router]);

  const waState = wa?.status ?? "starting";

  return (
    <div className="ob">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <AsyncFont href="https://fonts.googleapis.com/css2?family=Figtree:wght@300..800&display=swap" />
      {step === 4 && (
        <div className="ob-petals" aria-hidden>
          {Array.from({ length: 44 }, (_, i) => (
            <i key={i} style={{ left: `${(i * 37) % 100}%`, width: 10 + (i % 4) * 4, animationDelay: `${(i % 11) * 0.22}s`, animationDuration: `${3.2 + (i % 5) * 0.45}s`, background: ["#f9a8d4", "#c4adff", "#fbcfe8", "#ffd27d", "#a7e8b5"][i % 5] }} />
          ))}
        </div>
      )}
      <header className="ob-head">
        <div className="ob-brand"><LogoMark size={28} /><b>MenCra</b></div>
        {step === 3 ? <button className="ob-back" aria-label="Back" onClick={() => setStep(2)}><ArrowLeft size={22} /></button> : <span className="ob-back" />}
        <div className="ob-bar" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={5}><i style={{ width: `${((step + 1) / 5) * 100}%` }} /></div>
        <span className="ob-count">{Math.min(step + 1, 4)}/4</span>
      </header>

      <main className="ob-main">
        <div className="ob-card">
          {step < 4 && (
            <div className="ob-say">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={SAY[step][0]} alt="" width={84} height={84} />
              <div><h1 className="ob-h1">{SAY[step][1]}</h1><p>{SAY[step][2]}</p></div>
            </div>
          )}

          {step === 0 && <AboutYou onDone={() => setStep(1)} />}

          {step === 1 && (
            <>
              {connected ? (
                <div className="ob-ok"><span><Check size={26} strokeWidth={3} /></span><b>Website verified</b></div>
              ) : (
                <SitePicker key={site} website={site} onConnected={onConnected} />
              )}
              {error && <p className="ob-error">{error}</p>}
              {!connected && <div className="ob-foot"><button className="ob-link" disabled={skipping} onClick={lookAround}>{skipping ? "Opening…" : "Skip for now"}</button></div>}
            </>
          )}

          {step === 2 && (
            <>
              {appNote && <p className="ob-error">{appNote}</p>}
              <GoogleAccessNotice className="mb-3" />
              <div className="ob-apps">
                {apps.google?.configured !== false && (
                  <AppCard icon={<SiGoogleanalytics size={24} color="#E37400" />} title="Google Search Console & Analytics" text="See which searches bring visitors, so articles target them." on={!!apps.google?.connected} href="/api/integrations/google/start?from=onboarding" />
                )}
                {apps.email?.configured !== false && (
                  <AppCard icon={<Mail size={24} color="#ea4335" />} title="Gmail" text="Send emails to leads from your own address. Send-only: your inbox is never read." on={!!apps.email?.connected} href="/api/email/connect?from=onboarding" />
                )}
                <AppCard icon={<MessageCircle size={24} color="#22c55e" />} title="WhatsApp" text="Message leads and answer their replies. Scan a code on the next screen." on={waLinked} />
              </div>
              <div className="ob-foot">
                <button className="ob-link" onClick={() => { track("onboarding_skipped", { step: 3 }); setStep(4); }}>Skip all</button>
                <button className="ob-primary" onClick={() => setStep(3)}>Continue <ArrowRight size={16} /></button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              {waLinked ? (
                <div className="ob-ok"><span><Check size={26} strokeWidth={3} /></span><b>Connected{wa?.phone ? ` · ${wa.phone}` : ""}</b></div>
              ) : (
                <>
                  <div className="ob-qr">
                    {qrUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={qrUrl} alt="WhatsApp link code" width={232} height={232} />
                    ) : waState === "banned" ? (
                      <span className="ob-qrmsg err">WhatsApp has blocked this number. Try a different one, or skip.</span>
                    ) : waError ? (
                      <span className="ob-qrmsg err">{waError}</span>
                    ) : (
                      <span className="ob-qrmsg">Getting your code…</span>
                    )}
                  </div>
                  <ol className="ob-how">
                    <li>Open <b>WhatsApp</b> on your phone</li>
                    <li><b>Settings → Linked devices → Link a device</b></li>
                    <li>Point it at this code</li>
                  </ol>
                  {(waError || waState === "banned" || waState === "logged_out") && (
                    <button className="ob-secondary" onClick={() => { setWaError(null); setWaStarted(false); }}><MessageCircle size={14} /> Try again</button>
                  )}
                </>
              )}
              <div className="ob-foot">
                <button className="ob-link" onClick={skipWhatsapp}>Skip for now</button>
                {waLinked && <button className="ob-primary" onClick={() => setStep(4)}>Continue <ArrowRight size={16} /></button>}
              </div>
            </>
          )}

          {step === 4 && (
            <div className="ob-done">
              <span className="ob-donecheck"><Check size={28} strokeWidth={3} /></span>
              <h1 className="ob-h1">You&apos;re all set</h1>
              <p className="ob-sub">MenCra is now reading your website. The dashboard shows each step. No message is sent until you switch messaging on.</p>
              <ul className="ob-list">
                {[
                  [true, "Website connected and verified"],
                  [!!apps.google?.connected, apps.google?.connected ? "Google connected" : "Google: add it later from Connect"],
                  [!!apps.email?.connected, apps.email?.connected ? "Gmail connected: add your company details on the Email page" : "Gmail: add it later from Connect"],
                  [waLinked, waLinked ? "WhatsApp connected" : "WhatsApp: add it later from the WhatsApp page"],
                ].map(([ok, label]) => (
                  <li key={label as string} className={ok ? "" : "off"}><span>{ok ? <Check size={12} strokeWidth={3} /> : "–"}</span>{label}</li>
                ))}
              </ul>
              <button className="ob-primary" style={{ width: "100%" }} onClick={() => router.push("/dashboard")}>Go to dashboard <ArrowRight size={16} /></button>
              <p className="ob-fine">Taking you there…</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

type App = { configured?: boolean; connected?: boolean } | null;

/** The guide beside each question: our own agent art and what it says. */
const SAY: [string, string, string][] = [
  ["/agents/lead-finding-c.svg", "Hi! Tell me a little about you", "A few taps, then we connect your website."],
  ["/agents/website-audit-c.svg", "Where is your website built?", "Connect it and I’ll read it myself. You don’t need to describe your business."],
  ["/agents/business-learning-c.svg", "Want me to do more?", "Connect what you use. Everything here is optional."],
  ["/agents/whatsapp-c.svg", "Link your WhatsApp", "Scan once, like WhatsApp Web. You can also do it later."],
];

function AppCard({ icon, title, text, on, href }: { icon: React.ReactNode; title: string; text: string; on: boolean; href?: string }) {
  return (
    <div className={`ob-app${on ? " on" : ""}`}>
      <span className="ob-appic">{icon}</span>
      <span className="ob-apptxt"><b>{title}</b><small>{text}</small></span>
      {on ? <span className="ob-tag"><Check size={13} strokeWidth={3} /> Connected</span> : href ? <a className="ob-connect" href={href}>Connect</a> : <span className="ob-tag soft">Next step</span>}
    </div>
  );
}

/* The home page's look: white, #0a0a0a text, #737373 secondary, lavender wash (#efecff), #6a5af0 accent, black pill buttons, big radii.
   Injected as a string: React escapes ">" inside a <style> text child and breaks child selectors. */
const CSS = `
.ob{min-height:100vh;display:flex;flex-direction:column;color:#0a0a0a;font-family:"Figtree",system-ui,sans-serif;
  background:#fff;-webkit-font-smoothing:antialiased}
.ob *{box-sizing:border-box}
.ob-head{display:flex;align-items:center;gap:16px;width:100%;max-width:920px;margin:0 auto;padding:22px 24px}
.ob-back{display:grid;place-items:center;width:30px;height:30px;border:0;background:none;color:#8a8a94;cursor:pointer;flex:none}
.ob-brand{display:flex;align-items:center;gap:10px;font-size:19px;letter-spacing:-.01em}
.ob-count{font-size:13px;color:#737373;font-weight:500}
.ob-main{flex:1;display:flex;align-items:flex-start;justify-content:center;padding:28px 16px 56px}
.ob-card{width:100%;max-width:640px}
.ob-say{display:flex;align-items:center;gap:18px;margin-bottom:26px}
.ob-say img{flex:none}
.ob-say>div{position:relative;border:2px solid #e5e5ec;border-radius:16px;padding:14px 18px}
.ob-say>div::before{content:"";position:absolute;left:-8px;top:50%;width:13px;height:13px;background:#fff;border-left:2px solid #e5e5ec;border-bottom:2px solid #e5e5ec;transform:translateY(-50%) rotate(45deg)}
.ob-say .ob-h1{font-size:21px;line-height:1.25}
.ob-say p{margin:5px 0 0;font-size:14.5px;line-height:1.5;color:#737373}
.ob .sp-list{border:0;gap:12px;overflow:visible}
.ob .sp-list button,.ob .sp-list button:first-child,.ob-app{border:2px solid #e5e5ec;border-bottom-width:4px;border-radius:16px;background:#fff}
.ob .sp-list button:hover{border-color:#6a5af0;background:#f7f5ff}
.ob .sp-list button:active{transform:translateY(2px);border-bottom-width:2px}
.ob-apps{display:flex;flex-direction:column;gap:12px}
.ob-app{display:flex;align-items:center;gap:14px;padding:16px}
.ob-app.on{border-color:#22c55e;background:#f2fdf6}
.ob-appic{display:grid;place-items:center;width:46px;height:46px;border-radius:14px;background:#f4f4f8;flex:none}
.ob-apptxt{flex:1;min-width:0}
.ob-apptxt b{display:block;font-size:15px}
.ob-apptxt small{display:block;font-size:13px;color:#737373;line-height:1.45}
.ob-connect{flex:none;border-radius:999px;background:#6a5af0;color:#fff;font-size:13.5px;font-weight:700;padding:8px 18px;text-decoration:none}
.ob-tag{flex:none;display:inline-flex;align-items:center;gap:4px;color:#16a34a;font-size:13px;font-weight:700}
.ob-tag.soft{color:#8a8a94}
.ob-foot{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:24px;padding-top:16px;border-top:2px solid #f0f0f4}
.ob-foot .ob-link,.ob-foot .ob-primary{margin:0}
.ob-foot .ob-primary{margin-left:auto}
.ob-bar{flex:1;height:14px;border-radius:999px;background:#ececf2;overflow:hidden}
.ob-bar i{display:block;height:100%;border-radius:999px;background:#6a5af0;box-shadow:inset 0 3px 0 rgba(255,255,255,.25);transition:width .5s ease}
.ob-h1{margin:0;font-size:34px;line-height:1.1;font-weight:600;letter-spacing:-.03em}
.ob-sub{margin:10px 0 22px;font-size:15px;line-height:1.55;color:#737373}
.ob-sub b{color:#0a0a0a;font-weight:600}
.ob-inputwrap{position:relative}
.ob-ic{position:absolute;left:14px;top:50%;transform:translateY(-50%);width:28px;height:28px;border-radius:9px;display:grid;place-items:center;background:#efecff;color:#6a5af0;pointer-events:none}
.ob-input{width:100%;height:52px;padding:0 16px 0 52px;border-radius:16px;border:1.5px solid #e5e5e5;background:#fff;color:#0a0a0a;font:inherit;font-size:16px;outline:none;transition:.15s}
.ob-input:focus{border-color:#6a5af0;box-shadow:0 0 0 4px rgba(106,90,240,.12)}
.ob-input::placeholder{color:#a3a3a3}
.ob-ta{height:auto;padding:13px 16px;line-height:1.55;resize:vertical;font-size:15px}
.ob-error{margin:10px 0 0;font-size:13.5px;color:#dc2626}
.ob-primary{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:52px;padding:0 26px;border-radius:999px;border:none;background:#262626;color:#fff;
  font:inherit;font-size:15.5px;font-weight:600;cursor:pointer;transition:.15s;margin-top:16px}
.ob-inputwrap+.ob-error+.ob-primary,.ob-inputwrap+.ob-primary{width:100%}
.ob-primary:hover:not(:disabled){background:#0a0a0a;transform:translateY(-1px)}
.ob-primary:disabled{opacity:.45;cursor:not-allowed}
.ob-secondary{display:inline-flex;align-items:center;gap:7px;height:44px;padding:0 20px;border-radius:999px;border:1.5px solid #e5e5e5;background:#fff;color:#262626;
  font:inherit;font-size:14.5px;font-weight:600;cursor:pointer;margin-top:12px;transition:.15s}
.ob-secondary:hover{border-color:#a3a3a3}
.ob-link{display:block;margin:14px auto 0;background:none;border:none;color:#6a5af0;font:inherit;font-size:14px;font-weight:600;cursor:pointer;padding:6px}
.ob-link:hover{text-decoration:underline}
.ob-fine{margin:12px 0 0;text-align:center;font-size:13px;color:#a3a3a3}
.ob-actions{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:6px}
.ob-actions .ob-secondary{margin-top:16px}
.ob-prog{padding:16px 18px;border-radius:20px;background:#f7f5ff;border:1px solid #ece9fb}
.ob-prog-top{display:flex;align-items:center;gap:10px;font-size:14px}
.ob-prog-top b{flex:1;font-weight:600}
.ob-prog-top span:last-child{color:#6a5af0;font-weight:700;font-variant-numeric:tabular-nums}
.ob-pulse{width:9px;height:9px;border-radius:999px;background:#6a5af0;animation:obp 1.4s ease-in-out infinite}
@keyframes obp{0%,100%{opacity:1}50%{opacity:.25}}
.ob-prog-bar{margin-top:12px;height:7px;border-radius:999px;background:#e4e0fb;overflow:hidden}
.ob-prog-bar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#a78bfa,#6a5af0 55%,#3b82f6);transition:width .6s ease}
.ob-sum{border:1.5px solid #ece9fb;border-radius:22px;overflow:hidden;background:#fcfbff}
.ob-row{padding:15px 18px}
.ob-row+.ob-row{border-top:1px solid #f0eefc}
.ob-row small{display:block;font-size:12px;font-weight:600;color:#6a5af0;margin-bottom:5px;letter-spacing:.01em}
.ob-row p{margin:0;font-size:15px;line-height:1.5}
.ob-row .ob-ta{padding-left:16px}
.ob-chips{display:flex;flex-wrap:wrap;gap:7px}
.ob-chips span{padding:5px 12px;border-radius:999px;background:#efecff;color:#4c3fd0;font-size:13px;font-weight:600}
.ob-qr{width:264px;height:264px;margin:4px auto 0;border-radius:24px;background:#fff;border:1.5px solid #ece9fb;display:grid;place-items:center;box-shadow:0 12px 30px -16px rgba(106,90,240,.35)}
.ob-qrmsg{padding:0 22px;text-align:center;font-size:14px;color:#737373}
.ob-qrmsg.err{color:#b91c1c}
.ob-how{margin:18px 0 0;padding-left:20px;font-size:14px;line-height:1.8;color:#737373}
.ob-how b{color:#0a0a0a;font-weight:600}
.ob-ok{display:flex;flex-direction:column;align-items:center;gap:12px;padding:18px 0}
.ob-ok span,.ob-donecheck{display:grid;place-items:center;width:58px;height:58px;border-radius:999px;background:#22c55e;color:#fff;box-shadow:0 10px 24px -8px rgba(34,197,94,.55)}
.ob-ok b{font-size:16px}
.ob-done{display:flex;flex-direction:column;align-items:center;text-align:center}
.ob-donecheck{margin-bottom:18px}
.ob-done .ob-sub{margin-bottom:20px}
.ob-list{list-style:none;margin:0 0 22px;padding:16px 18px;width:100%;display:flex;flex-direction:column;gap:11px;text-align:left;border-radius:20px;background:#f7f5ff;border:1px solid #ece9fb}
.ob-list li{display:flex;align-items:center;gap:11px;font-size:14.5px;font-weight:600}
.ob-list li span{display:grid;place-items:center;width:20px;height:20px;border-radius:999px;background:#22c55e;color:#fff;flex-shrink:0;font-size:12px}
.ob-list li.off{color:#737373;font-weight:500}
.ob-list li.off span{background:#e5e5e5;color:#737373}
.ob-input,.ob-sum,.ob-qr,.ob-prog,.ob-list{background:#fff}
.ob .sc-field input,.ob .sc-tabs button{background:#fff}
.ob-link.soft{margin-top:2px;color:#737373;font-weight:500}
.ob-choices{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px}
.ob-choices button{display:flex;flex-direction:column;gap:4px;text-align:left;padding:16px;border-radius:20px;border:2px solid transparent;background:#fff;color:inherit;font:inherit;cursor:pointer;transition:.15s}
.ob-choices button:hover{transform:translateY(-2px)}
.ob-choices button[aria-pressed="true"]{border-color:#6a5af0;background:#efecff}
.ob-choices b{font-size:16px}
.ob-choices span{font-size:12.5px;color:#737373;line-height:1.4}
.ob-petals{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:5}
.ob-petals i{position:absolute;top:-24px;aspect-ratio:1;border-radius:100% 0 100% 0;animation-name:obfall;animation-timing-function:cubic-bezier(.35,.1,.55,.9);animation-fill-mode:both}
@keyframes obfall{0%{transform:translate3d(0,0,0) rotate(0);opacity:0}8%{opacity:1}50%{transform:translate3d(28px,50vh,0) rotate(200deg)}100%{transform:translate3d(-18px,108vh,0) rotate(420deg);opacity:.85}}
@media (prefers-reduced-motion:reduce){.ob-petals{display:none}}
@media (max-width:520px){
  .ob-choices{grid-template-columns:1fr}
  .ob-head{padding:16px 18px}
  .ob-head{gap:10px}
  .ob-brand b{display:none}
  .ob-say{gap:14px}
  .ob-say img{width:56px;height:56px}
  .ob-say .ob-h1{font-size:18px}
  .ob-app{flex-wrap:wrap}
  .ob-h1{font-size:24px}
}
`;
