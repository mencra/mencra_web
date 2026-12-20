"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

/** Choose a password for this account. After it is saved, "Log in with email and password" works as well as Google. */
export function SetPasswordForm({ email }: { email: string }) {
  const [pw, setPw] = useState("");
  const [again, setAgain] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (pw.length < 8) { setError(`Use at least 8 characters. Right now it is ${pw.length}.`); return; }
    if (pw !== again) { setError("The two passwords are not the same."); return; }
    setBusy(true);
    const { error: err } = await createClient().auth.updateUser({ password: pw });
    if (err) { setBusy(false); setError(err.message); return; }
    window.location.href = "/dashboard";
  };

  return (
    <main id="main" className="mx-auto flex min-h-screen max-w-[440px] flex-col justify-center px-6 py-12 text-[#171717]" style={{ colorScheme: "light", background: "#fff" }}>
      <h1 className="text-[28px] font-semibold leading-tight">Set your password</h1>
      <p className="mt-3 text-[15px] leading-[1.6] text-[#525252]">
        {email ? <>You are signed in as <b>{email}</b>. </> : null}Choose a password so you can also log in with your email and password. Google login keeps working.
      </p>
      <form onSubmit={save} className="mt-6 space-y-4">
        <label className="block text-[14px] font-medium">New password
          <input type={show ? "text" : "password"} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" className="mt-1 h-12 w-full rounded-xl border border-[#d4d4d4] px-4 text-[16px]" />
        </label>
        <label className="block text-[14px] font-medium">Type it again
          <input type={show ? "text" : "password"} value={again} onChange={(e) => setAgain(e.target.value)} autoComplete="new-password" className="mt-1 h-12 w-full rounded-xl border border-[#d4d4d4] px-4 text-[16px]" />
        </label>
        <label className="flex items-center gap-2 text-[14px] text-[#525252]"><input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show the password</label>
        {error && <p role="alert" className="text-[14px] text-[#b91c2e]">{error}</p>}
        <button type="submit" disabled={busy} className="h-12 w-full rounded-full bg-[#262626] text-[16px] font-medium text-white disabled:opacity-60">{busy ? "Saving…" : "Save password"}</button>
      </form>
      <p className="mt-6 text-[14px]"><a className="text-[#5242d8] underline" href="/dashboard">Skip for now</a></p>
    </main>
  );
}
