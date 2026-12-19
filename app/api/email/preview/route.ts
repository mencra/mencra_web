import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { emailError } from "@/lib/email/errors";
import { footerFor } from "@/lib/email/lead-send";
import { loadMailbox } from "@/lib/email/mailbox";
import { composeFirst, loadAudience } from "@/lib/email/outbound";
import { loadSettings, normalizeSettings } from "@/lib/email/settings";
import { BUILTIN_TEMPLATES, templateProblem, type Template } from "@/lib/email/templates";

/** What the next lead would receive with a given template, including the footer. Sends nothing.
 *  Accepts an unsaved template and offer, so the owner can look before saving. */
export async function POST(request: NextRequest) {
  const tenantId = await getCurrentTenantId(await createClient());
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const bad = (error: string) => NextResponse.json({ ok: false, error }, { status: 400 });

  try {
    const admin = createAdminClient();
    const [box, saved] = await Promise.all([loadMailbox(admin, tenantId), loadSettings(admin, tenantId)]);
    const settings = normalizeSettings({ ...saved, ...(typeof body?.offer === "string" ? { offer: body.offer } : {}) });

    let template: Template | undefined;
    if (body?.template) {
      const problem = templateProblem(body.template);
      if (problem) return bad(problem);
      template = { id: "preview", name: String(body.template.name), subject: String(body.template.subject), body: String(body.template.body) };
    } else {
      template = [...BUILTIN_TEMPLATES, ...settings.custom_templates].find((t) => t.id === body?.templateId);
    }
    if (!template) return bad("Template not found.");

    const next = (await loadAudience(admin, tenantId)).ready[0];
    const lead = next ?? { name: "Sample Trading LLC", company: "Sample Trading LLC", designation: null, observation: null };
    const mail = await composeFirst(lead, template, settings, { senderName: box?.senderName ?? null, companyName: box?.companyName ?? "Your Company" });
    if (mail.ok === false) return bad(mail.reason);
    const footer = footerFor(
      { senderName: box?.senderName ?? null, companyName: box?.companyName ?? "Your Company", postalAddress: box?.postalAddress ?? "Your business address" },
      "[unsubscribe link]"
    );
    return NextResponse.json({ ok: true, to: next?.email ?? null, subject: mail.subject, text: `${mail.text}\n\n${footer}` });
  } catch (e) {
    return emailError(e);
  }
}
