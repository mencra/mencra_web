import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { enqueueAgentJob } from "@/lib/agent-jobs";

/** "Improve SEO": Mr. Writer reviews this same article again, fixes what it misses and re-scores it. */
export async function POST(_req: NextRequest, { params }: { params: { id: string } }) {
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });

  const { data: item } = await supabase.from("content_items").select("status, meta").eq("id", params.id).eq("tenant_id", tenantId).maybeSingle();
  if (!item) return NextResponse.json({ ok: false, error: "Not found." }, { status: 404 });
  if (item.status === "published") return NextResponse.json({ ok: false, error: "This article is already live, so it is not changed." }, { status: 400 });

  const meta = (item.meta ?? {}) as any;
  const missing = [
    ...(meta.qualityGate?.checks ?? []).filter((c: any) => !c.ok).map((c: any) => String(c.detail)),
    ...(meta.seo?.issues ?? []).map((i: any) => String(i?.title ?? i?.detail ?? i)),
  ].join("; ");
  const r = await enqueueAgentJob("writer", tenantId, {
    mode: "fix",
    fixArticleId: params.id,
    instruction: missing ? `Improve the SEO of this article by fixing these points: ${missing}`.slice(0, 600) : "Improve the SEO of this article.",
    taskLabel: "Improving the article",
  });
  return NextResponse.json(r.ok ? { ok: true } : { ok: false, error: r.error }, { status: r.ok ? 200 : r.status ?? 502 });
}
