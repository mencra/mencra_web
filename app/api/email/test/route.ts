import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { loadMailbox, saveMailbox, sendFromMailbox } from "@/lib/email/mailbox";
import { BRAND } from "@/lib/brand";

const WAIT_MS = 30_000;

/** "Send test email". It only ever goes to the connected mailbox itself, so this route cannot be
 *  used to mail anyone else. */
export async function POST() {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });

  try {
    const box = await loadMailbox(supabase, tenantId);
    if (!box) return NextResponse.json({ ok: false, error: "Pehle email connect karein." }, { status: 400 });
    if (box.lastTestAt && Date.now() - Date.parse(box.lastTestAt) < WAIT_MS) {
      return NextResponse.json({ ok: false, error: "Test email abhi bheji hai. 30 second baad dobara try karein." }, { status: 429 });
    }

    await sendFromMailbox(box, {
      to: box.email,
      subject: `${BRAND.name} test email — connection working`,
      text: [
        `Hi${box.senderName ? ` ${box.senderName}` : ""},`,
        "",
        `This is a test email from ${BRAND.name}. Your mailbox ${box.email} is connected and can send.`,
        "",
        "No email has been sent to any lead.",
      ].join("\n"),
    });

    // The email is already gone: a failure to note the time must not report it as unsent.
    await saveMailbox(supabase, tenantId, { ...box, lastTestAt: new Date().toISOString() }).catch((e) =>
      console.error("[email/test] could not record the test time:", e?.message)
    );
    return NextResponse.json({ ok: true, to: box.email });
  } catch (e: any) {
    console.error("[email/test] failed:", e?.message);
    return NextResponse.json({ ok: false, error: e?.message ?? "Test email nahi gayi." }, { status: 502 });
  }
}
