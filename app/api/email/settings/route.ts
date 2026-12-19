import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { canReadReplies, loadMailbox } from "@/lib/email/mailbox";
import { loadAudience, sendingState } from "@/lib/email/outbound";
import { emailError } from "@/lib/email/errors";
import { activeTemplates, loadSettings, normalizeSettings, saveSettings, type EmailSettings } from "@/lib/email/settings";
import { BUILTIN_TEMPLATES, MAX_CUSTOM_TEMPLATES, templateProblem } from "@/lib/email/templates";

/** Everything the Email page shows and saves. The tenant comes from the session. */

const notSignedIn = () => NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });

export async function GET() {
  const tenantId = await getCurrentTenantId(await createClient());
  if (!tenantId) return notSignedIn();
  try {
    const admin = createAdminClient();
    const [box, settings] = await Promise.all([loadMailbox(admin, tenantId), loadSettings(admin, tenantId)]);
    const [state, audience, recent, replies] = await Promise.all([
      sendingState(admin, tenantId, settings, Date.now()),
      loadAudience(admin, tenantId),
      admin.from("email_messages").select("to_email, subject, status, error, created_at").eq("tenant_id", tenantId).order("created_at", { ascending: false }).limit(20),
      admin.from("email_inbound").select("from_email, subject, summary, intent, action, source, created_at").eq("tenant_id", tenantId).order("created_at", { ascending: false }).limit(20),
    ]);
    return NextResponse.json({
      ok: true,
      mailbox: box ? { email: box.email, ready: !!(box.companyName && box.postalAddress), canReadReplies: canReadReplies(box), replyDomain: !!process.env.EMAIL_REPLY_DOMAIN } : null,
      settings,
      builtins: BUILTIN_TEMPLATES,
      stats: {
        sentToday: state.sentToday,
        capToday: state.cap,
        total: state.total,
        ready: audience.ready.length,
        waitingForWhatsappCheck: audience.waitingForWhatsappCheck,
        personalAddress: audience.personalAddress,
      },
      recent: recent.data ?? [],
      replies: replies.data ?? [],
    });
  } catch (e) {
    return emailError(e);
  }
}

export async function PUT(request: NextRequest) {
  const tenantId = await getCurrentTenantId(await createClient());
  if (!tenantId) return notSignedIn();
  const body = await request.json().catch(() => ({}));
  const bad = (error: string) => NextResponse.json({ ok: false, error }, { status: 400 });

  // A broken custom template is refused out loud, never silently dropped.
  if (Array.isArray(body?.custom_templates)) {
    if (body.custom_templates.length > MAX_CUSTOM_TEMPLATES) return bad(`At most ${MAX_CUSTOM_TEMPLATES} custom templates.`);
    for (const t of body.custom_templates) {
      const problem = templateProblem(t ?? {});
      if (problem) return bad(problem);
    }
  }

  try {
    const admin = createAdminClient();
    const current = await loadSettings(admin, tenantId);
    // The error fields belong to the sender, not the browser. Saving settings clears them: the owner may have just fixed the cause.
    const next: EmailSettings = normalizeSettings({ ...current, ...body, last_error: null, last_error_at: null });
    if (next.auto_send || next.auto_reply) {
      const box = await loadMailbox(admin, tenantId);
      if (!box) return bad("Connect your email from the Connect page first.");
      if (!box.companyName || !box.postalAddress) return bad("Before auto-send, add your company name and business address (Connect → Email).");
      if (!next.offer) return bad("Fill in “What you offer” before turning on automatic sending or replies.");
      if (!activeTemplates(next).length) return bad("Switch on at least one template.");
    }
    await saveSettings(admin, tenantId, next);
    return NextResponse.json({ ok: true, settings: next });
  } catch (e) {
    return emailError(e);
  }
}
