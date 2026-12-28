import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { callWhatsapp } from "@/lib/whatsapp-proxy";
import { entitlement } from "@/lib/plan-limits";

/** GET /api/whatsapp/pacing — today's first messages against the plan limit, the next one due, and why sending is
 *  on hold. The checks mirror agent-server/src/lib/whatsapp/outbound.ts, which does the actual sending. */
export async function GET() {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });

  const [settings, status] = await Promise.all([callWhatsapp(tenantId, "settings"), callWhatsapp(tenantId, "status")]);
  if (!settings.ok) return NextResponse.json({ ok: false, error: settings.error }, { status: 502 });
  const s = settings.settings as any;

  const admin = createAdminClient();
  const now = Date.now();
  const offset = (Number(s.tz_offset) || 0) * 3_600_000;
  const dayStart = new Date(Math.floor((now + offset) / 86_400_000) * 86_400_000 - offset).toISOString();
  const queue = () => admin.from("wa_outbound_queue");
  const [tenant, sent, waiting, next, inbound] = await Promise.all([
    admin.from("tenants").select("plan, created_at").eq("id", tenantId).maybeSingle(),
    queue().select("id", { count: "exact", head: true }).eq("tenant_id", tenantId).eq("status", "sent").gte("updated_at", dayStart),
    queue().select("id", { count: "exact", head: true }).eq("tenant_id", tenantId).eq("status", "pending"),
    queue().select("scheduled_at").eq("tenant_id", tenantId).eq("status", "pending").order("scheduled_at", { ascending: true }).limit(1),
    admin.from("outreach_messages").select("id", { count: "exact", head: true }).eq("tenant_id", tenantId).eq("direction", "in").gte("created_at", new Date(now - 3_600_000).toISOString()),
  ]);
  if (tenant.error || sent.error) return NextResponse.json({ ok: false, error: "Could not read today's sending." }, { status: 500 });

  const ent = entitlement((tenant.data as any)?.plan, (tenant.data as any)?.created_at, now);
  const limit = ent.limits.whatsappNew;
  const sentToday = sent.count ?? 0;
  const hour = new Date(now + offset).getUTCHours();
  const { send_start: from, send_end: to } = s;
  const quiet = from !== to && (from < to ? hour < from || hour >= to : hour < from && hour >= to);
  const state = String((status as { status?: unknown }).status);
  const linked = status.ok && (state === "connected" || state === "reconnecting" || status.linked === true);

  const hold = limit === 0 ? "Your free trial has ended. Choose a plan to message new leads."
    : status.ok && !linked ? "WhatsApp is not connected."
    : !s.auto_reply ? "Auto-replies are off, so nothing is sent."
    : !s.outbound_enabled ? "First messages to new leads are switched off."
    : sentToday >= limit ? `Today's ${limit} new people have been messaged. Sending continues tomorrow.`
    : quiet ? `It is outside your sending hours (${from}:00 to ${to}:00).`
    : (inbound.count ?? 0) > 0 ? "A lead wrote in the last hour, so new first messages are paused while you are in conversation."
    : null;

  return NextResponse.json(
    { ok: true, limit, monthly: ent.monthly.whatsappNew, sentToday, waiting: waiting.count ?? 0, nextAt: (next.data as any)?.[0]?.scheduled_at ?? null, hold, from, to, gapMin: s.gap_min_min, gapMax: s.gap_max_min },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
