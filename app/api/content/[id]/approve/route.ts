import { publishBlockers } from "@/lib/publish-gate";
import { articleFields } from "@/lib/article-payload";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { publishContentItem } from "@/lib/publish";
import { settleChildren, finalizeImageSet } from "@/lib/content-children";

/** "Approve & publish" — Build Guide Step 12, the actual publish action (not the old
 *  demo's fake local-state toggle). Fetches the item (RLS scopes it to this tenant
 *  already), publishes to whichever integration is connected, and records the outcome —
 *  including a real failure, not a silent success.
 *
 *  ONE EXCEPTION: a social draft (`meta.copyOnly`, set by agent-server's social.ts). MASTER_PLAN
 *  §7.7 is explicit that no network can be posted to yet — Meta App Review is a manual step,
 *  weeks away — so a social item has nowhere to publish TO. Routing it through
 *  publishContentItem would try WordPress or the webhook, which is not what a Facebook draft
 *  is for, and fail with a confusing "No connected publishing destination" that has nothing to
 *  do with the actual problem. Approving one instead marks it `approved`: ready to copy, not
 *  live anywhere. */
export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const tenantId = await getCurrentTenantId(supabase);
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });

  const { data: item, error: fetchErr } = await supabase
    .from("content_items")
    .select("id, tenant_id, type, title, body, status, meta, primary_keyword, slug")
    .eq("id", id)
    .eq("tenant_id", tenantId)
    .single();
  if (fetchErr || !item) return NextResponse.json({ ok: false, error: "Content item not found." }, { status: 404 });
  if (item.status !== "awaiting_approval") {
    return NextResponse.json({ ok: false, error: `Item is '${item.status}', not awaiting approval.` }, { status: 409 });
  }

  const prevMeta = (item.meta as Record<string, unknown>) ?? {};

  if (item.type === "social" && prevMeta.copyOnly) {
    await supabase.from("content_items").update({ status: "approved" }).eq("id", id);
    return NextResponse.json({ ok: true, copyOnly: true, url: null });
  }

  // The pictures and the web story of an article are parts of it, not posts of their own: they are
  // approved, never sent through the post-publishing path. Approving is also "save", so the
  // previous version of any redone picture is deleted here.
  if (item.type === "image_set" || item.type === "web_story") {
    await supabase.from("content_items").update({ status: "approved" }).eq("id", id);
    if (item.type === "image_set") await finalizeImageSet(supabase, id, prevMeta);
    return NextResponse.json({ ok: true, part: true, url: null });
  }

  if (item.type === "article") {
    const blockers = publishBlockers({ title: item.title, body: item.body, keyword: item.primary_keyword, slug: item.slug, metaDescription: articleFields(item.title, item.body, prevMeta).metaDescription });
    // Guide 6.5: no second article on the same keyword. Offer to update the old one.
    const same = String(item.primary_keyword ?? "").trim().toLowerCase().replace(/\s+/g, " ");
    if (same) {
      const { data: others } = await supabase.from("content_items").select("title, primary_keyword").eq("tenant_id", tenantId).eq("type", "article").eq("status", "published").neq("id", id).limit(500);
      const twin = (others ?? []).find((o: any) => String(o.primary_keyword ?? "").trim().toLowerCase().replace(/\s+/g, " ") === same);
      if (twin) blockers.push(`You already published an article on this keyword ("${(twin as any).title}"). Update that one instead.`);
    }
    if (blockers.length) return NextResponse.json({ ok: false, blockers, error: `This article cannot be approved yet: ${blockers.join(" ")}` }, { status: 422 });
  }

  const result = await publishContentItem(supabase, tenantId, item);

  if (result.ok) {
    await supabase
      .from("content_items")
      .update({ status: "published", meta: { ...prevMeta, publishedUrl: result.url ?? null } })
      .eq("id", id);
    // One order = one approval: the article's pictures and web story go with it, so nobody has
    // to approve three rows for one article.
    const kids = await settleChildren(supabase, tenantId, id, "approved");
    return NextResponse.json({ ok: true, url: result.url ?? null, children: kids });
  } else {
    // The draft stays where it can be approved again (Retry); the reason is shown to the owner.
    await supabase.from("content_items").update({ meta: { ...prevMeta, publishError: result.error } }).eq("id", id);
    return NextResponse.json({ ok: false, error: result.error }, { status: 502 });
  }
}
