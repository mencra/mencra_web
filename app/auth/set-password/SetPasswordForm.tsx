"use client";
import Link from "next/link";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { AUTH_CSS } from "@/components/AuthCard";
import { BRAND } from "@/lib/brand";
import { Logo } from "@/components/landing-v2/Logo";
import { AsyncFont } from "@/components/landing-v2/AsyncFont";

/** Choose a password for this account, in the same look as the log in page. After it is saved, email and password work as well as Google. */
export function SetPasswordForm({ email }: { email: string }) {
  const [pw, setPw] = useState("");
  const [again, setAgain] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState<{ pw?: string; again?: string; save?: string }>({});
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (busy) return;
    const fe: typeof err = {};
    if (pw.length < 8) fe.pw = `Use at least 8 characters. Right now it is ${pw.length}.`;
    else if (pw !== again) fe.again = "The two passwords are not the same.";
    setErr(fe);
    if (fe.pw || fe.again) return;
    setBusy(true);
    const { error } = await createClient().auth.updateUser({ password: pw });
    if (error) { setBusy(false); setErr({ save: error.message }); return; }
    // A full page load, like the other log ins, so the session cookie is read by the dashboard.
    window.location.href = "/dashboard";
  };

  const eye = (
    <button type="button" className="lg-eye" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"}>
      {show ? <EyeOff size={18} /> : <Eye size={18} />}
    </button>
  );

  return (
    <div className="lg-page">
      <AsyncFont href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:wght@300..800&display=swap" />
      <style dangerouslySetInnerHTML={{ __html: AUTH_CSS }} />
      <main id="main" className="lg-wrap">
        <Link href="/" className="lg-logo" aria-label={BRAND.name}><Logo /></Link>
        <h1 className="lg-h1">Set your password</h1>
        <p className="lg-sub">{email ? <>You are signed in as <b>{email}</b>. </> : null}Choose a password so you can also log in with your email. Google login keeps working.</p>

        <div className="lg-field">
          <label htmlFor="sp-pw">New password</label>
          <div className="lg-pwwrap">
            <input id="sp-pw" type={show ? "text" : "password"} placeholder="Create a strong password" value={pw} autoComplete="new-password"
              onChange={(e) => { setPw(e.target.value); if (err.pw) setErr((f) => ({ ...f, pw: undefined })); }} aria-invalid={!!err.pw} aria-describedby={err.pw ? "sp-pw-err" : "sp-pw-hint"} />
            {eye}
          </div>
          {err.pw ? <p id="sp-pw-err" className="lg-ferr" role="alert">{err.pw}</p> : <p id="sp-pw-hint" className="lg-hint">At least 8 characters. Use the eye icon to check what you typed.</p>}
        </div>

        <div className="lg-field">
          <label htmlFor="sp-again">Type it again</label>
          <div className="lg-pwwrap">
            <input id="sp-again" type={show ? "text" : "password"} placeholder="Repeat the password" value={again} autoComplete="new-password"
              onChange={(e) => { setAgain(e.target.value); if (err.again) setErr((f) => ({ ...f, again: undefined })); }} onKeyDown={(e) => e.key === "Enter" && save()} aria-invalid={!!err.again} aria-describedby={err.again ? "sp-again-err" : undefined} />
          </div>
          {err.again && <p id="sp-again-err" className="lg-ferr" role="alert">{err.again}</p>}
        </div>

        {err.save && <p className="lg-error" role="alert">{err.save}</p>}
        <button type="button" className="lg-primary" disabled={busy} onClick={save}>{busy ? "One moment…" : "Save password"}</button>
        <p className="lg-switch"><Link href="/dashboard" className="lg-link">Skip for now</Link></p>
      </main>
    </div>
  );
}
