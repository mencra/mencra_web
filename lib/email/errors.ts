import { NextResponse } from "next/server";

/** A missing table is the one failure the owner can fix themselves, so it is named. */
export function emailError(e: any) {
  const msg = String(e?.message ?? "");
  const missing = /email_messages|email_suppressions|agent_settings_agent_check/.test(msg) && /does not exist|schema cache|not find|violates check/i.test(msg);
  if (!missing) console.error("[email]", msg);
  return NextResponse.json(
    { ok: false, error: missing ? "Database migrations 046 aur 047 Supabase mein apply karein." : msg || "Kuch galat ho gaya." },
    { status: 500 }
  );
}
