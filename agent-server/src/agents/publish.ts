import { publishBlockers } from "../lib/publishGate.js";
import { articleFields } from "../lib/articlePayload.js";
import type { Job } from "pg-boss";
import { Agent, type AgentContext, type AgentJobData } from "./base.js";
import { publishContentItem, type PublishImage } from "../lib/publish.js";
import { requiredImageFloor, countRealImages } from "../lib/media/plan.js";
import { supabase } from "../supabase.js";
import { PUBLISH_MIN_SCORE } from "../lib/qualityGate.js";

/** Mr. Publish — the only agent that touches the customer's live website.
 *
 *  Everything here exists because this step is the one that cannot be quietly undone. A bad
 *  keyword costs a few seconds; a bad publish is a page on a real business's site, indexed by
 *  Google, seen by their customers. So this agent is deliberately the most suspicious one in
 *  the building:
 *
 *   1. It refuses to publish a draft that failed its quality gate, whatever anyone asked for.
 *   2. It refuses to publish twice — a content item already marked published is left alone,
 *      and the existing URL is returned instead of a second post.
 *   3. It VERIFIES: after WordPress says "created", the URL is fetched and must answer 200
 *      and contain the title. "The API returned 201" and "there is a page there" are not the
 *      same claim, and only the second one is worth telling a user.
 *   4. Nothing here decides whether publishing was allowed. That is the brain's echo-and-
 *      confirm (manifest `irreversible: true`), recorded with a timestamp before this agent
 *      is ever queued.
 *
 *  Unpublishing lives OUTSIDE this file, in lib/publish.ts's unpublishContentItem — reached
 *  synchronously from the chat route the same way approveAndPublish already is, not as an
 *  agent-server job. There is nothing here for a job to wait on: like "publish it now", "take it
 *  down" either succeeds or fails inside one request. This agent still stores `wpPostId` on
 *  every successful publish (below) so that later unpublish call has a post to address.
 */
export class PublishAgent extends Agent {
  type = "publish";

  async run(job: Job<AgentJobData>, ctx: AgentContext) {
    const { tenantId } = job.data;
    const itemId = resolveItemId(job.data);

    if (!itemId) {
      throw new Error(
        "I could not tell which article to publish. " +
          "(No article was passed from the writing step.)",
      );
    }

    ctx.onProgress({ label: "Checking the draft before it goes live…" });
    ctx.progress(0.1, "Checking the draft before it goes live…");

    const { data: item, error } = await supabase
      .from("content_items")
      .select("id, title, body, type, status, meta, primary_keyword, slug")
      .eq("id", itemId)
      .eq("tenant_id", tenantId)
      .maybeSingle();

    if (error) throw new Error(`Could not read the draft: ${error.message}`);
    if (!item) throw new Error("That draft was not found. It may have been deleted.");

    // ── Guard 2: already live ────────────────────────────────────────────────────────────
    const existingUrl = (item.meta as any)?.publishedUrl ?? null;
    if (item.status === "published" && existingUrl) {
      ctx.log(`item ${itemId} already published at ${existingUrl}; returning the existing URL`);
      return { url: existingUrl, verified: true, alreadyPublished: true };
    }

    // ── Guard 1: it must have passed the gate ───────────────────────────────────────────
    const gate = (item.meta as any)?.qualityGate;
    // A draft saved under the older, stricter rule keeps passed:false; its score decides now.
    if (gate && gate.passed === false && !(gate.score >= PUBLISH_MIN_SCORE)) {
      const why = Array.isArray(gate.reasons) && gate.reasons.length ? gate.reasons.join("; ") : "quality gate failed";
      throw new Error(
        `This draft did not pass the quality check, so it was not published: ${why}. ` +
          `Get it fixed first; publishing is hard to take back.`,
      );
    }
    if (item.type === "article") {
      const meta = (item.meta ?? {}) as Record<string, any>;
      const blockers = publishBlockers({ title: item.title, body: item.body, keyword: (item as any).primary_keyword, slug: (item as any).slug, metaDescription: articleFields(item.title, item.body, meta).metaDescription });
      if (blockers.length) throw new Error(`This article cannot be published yet: ${blockers.join(" ")}`);
    }
    const seo = (job.data as any).seo_passed ?? (job.data as any).seoPassed;
    if (seo && seo.passed === false) {
      const issues = Array.isArray(seo.issues) ? seo.issues.length : 0;
      throw new Error(`The SEO check did not pass (${issues} issue). Nothing was published.`);
    }

    if (!item.body?.trim()) throw new Error("The draft is empty, so there is nothing to publish.");

    // ── Guard 4: real images actually exist ─────────────────────────────────────────────
    // documnet/Article_Writing_Rules.md section 5, forced (owner, 2026-09-13: "images ko bhi
    // hard block karo... publish ko rukega jab tak kam se kam 2 real images na ban jayein").
    // This SUPERSEDES the earlier §19.4.4 promise that a publish never waits on pictures — that
    // was a deliberate decision too, just an older one, and this one is the owner's explicit
    // instruction overriding it. Counted from EVERY image made for this article, not only the
    // approved ones below: whether a human has clicked "approve" is a separate concern (still
    // gates what actually appears on the page, unchanged) from whether real pictures exist at
    // all. A "template" fallback (the budget ran out, or every provider failed) does not count;
    // a deliberate content card (agents/image.ts's own gate 3, for a section that names facts a
    // diffusion model would draw wrong) does — see countRealImages's own comment.
    const wordCount = Number((item.meta as any)?.wordCount) || 0;
    const sectionCount = Number((item.meta as any)?.sections) || 0;
    const floor = requiredImageFloor(wordCount, sectionCount);
    const madeImages = await allImagesFor(tenantId, item.id);
    const realCount = countRealImages(madeImages);
    if (realCount < floor) {
      throw new Error(
        `This article has only ${realCount} real image(s); at least ${floor} are needed ` +
          `(${wordCount} words, ${sectionCount} sections). Ask Mr. Image to make or redo them, then publish.`,
      );
    }

    // ── Publish ─────────────────────────────────────────────────────────────────────────
    ctx.onProgress({ label: `Publishing "${item.title ?? "the draft"}"…` });
    ctx.progress(0.5, `Publishing "${item.title ?? "the draft"}"…`);

    // The article's own pictures go with it (MASTER_PLAN §19.4): the thumbnail becomes the
    // featured image and each inline picture lands under the heading it was made for. Only
    // APPROVED ones — an image set the customer has not looked at, or has rejected, must not
    // appear on their live site, and an article whose images were rejected still publishes
    // (plainly) rather than being held hostage by them.
    const images = await approvedImages(tenantId, item.id);
    if (images.length) ctx.log(`Publishing with ${images.length} approved image(s).`);

    const result = await publishContentItem(
      tenantId,
      { id: item.id, title: item.title, body: item.body, type: item.type },
      images,
    );

    if (!result.ok) {
      // The failure text comes from publish.ts, which knows whether it was credentials, the
      // site being down, or WordPress refusing the post. Passing it through unchanged is the
      // difference between a user fixing it and a user filing a ticket.
      throw new Error(result.error ?? "Publishing failed and no reason was given.");
    }

    // ── Guard 3: verify, do not trust ───────────────────────────────────────────────────
    ctx.onProgress({ label: "Checking the page actually loads…" });
    ctx.progress(0.85, "Checking the page actually loads…");
    const verification = await verifyLive(result.url, item.title);

    await supabase
      .from("content_items")
      .update({
        status: "published",
        meta: {
          ...((item.meta as any) ?? {}),
          publishedUrl: result.url ?? null,
          publishedAt: new Date().toISOString(),
          publishVerified: verification.verified,
          publishVerifyNote: verification.note,
          // Needed to unpublish the SAME post later from chat (lib/publish.ts's
          // unpublishContentItem) instead of guessing one from a title match.
          wpPostId: result.wpPostId ?? null,
        },
      })
      .eq("id", item.id)
      .eq("tenant_id", tenantId);

    ctx.data("published", { url: result.url ?? null, verified: verification.verified, title: item.title });

    return {
      url: result.url ?? null,
      verified: verification.verified,
      // Said out loud rather than hidden: a published-but-unverified page is a different
      // situation from a verified one, and the user has to be able to tell them apart.
      note: verification.note,
      title: item.title,
    };
  }
}

/** The article step hands its whole output down; the intent may name an item directly.
 *  Both shapes are accepted, neither is guessed at. */
function resolveItemId(data: AgentJobData): string | null {
  const d = data as any;
  const candidates = [d.content_item_id, d.contentItemId, d.article?.contentItemId, d.article?.content_item_id, d.article?.id];
  for (const c of candidates) if (typeof c === "string" && c.trim()) return c.trim();
  return null;
}

/** Fetch the URL WordPress reported and check a page really is there.
 *
 *  Not fatal when it fails: the post may genuinely exist behind a cache, a Cloudflare
 *  challenge, or a site that blocks unknown user agents. The distinction is recorded and
 *  returned rather than swallowed — "live, verified" and "live, could not check" are two
 *  different sentences and users deserve the right one. */
async function verifyLive(url: string | undefined, title: string | null): Promise<{ verified: boolean; note: string | null }> {
  if (!url) return { verified: false, note: "WordPress returned no URL, so the page could not be checked." };
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "MenCraBot/1.0 (+https://mencra.com; verifying a page we just published)" },
      signal: AbortSignal.timeout(15_000),
      redirect: "follow",
    });
    if (!res.ok) return { verified: false, note: `The page answers ${res.status} right now; the cache may need a little time.` };
    const html = await res.text();
    if (title && !html.toLowerCase().includes(title.slice(0, 40).toLowerCase())) {
      return { verified: false, note: "The page opened but the article title was not on it. Check the theme or cache." };
    }
    return { verified: true, note: null };
  } catch (e: any) {
    return { verified: false, note: `The page could not be checked (${e?.message ?? "network error"}). It has been published.` };
  }
}

/** Every image ever made for this article, whatever its review status — Guard 4 above cares
 *  whether real pictures EXIST, not whether a human has approved them yet (that is
 *  approvedImages() below, a separate and unchanged concern for what actually appears on the
 *  page). Rejected sets are excluded: a picture the customer explicitly turned down should not
 *  count toward "real images exist" any more than one that was never made. */
async function allImagesFor(tenantId: string, articleId: string): Promise<{ kind?: string }[]> {
  const { data, error } = await supabase
    .from("content_items")
    .select("meta, status")
    .eq("tenant_id", tenantId)
    .eq("type", "image_set")
    .eq("blueprint->>parent_article_id", articleId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error || !data || data.status === "rejected") return [];
  const raw: any[] = Array.isArray((data.meta as any)?.images) ? (data.meta as any).images : [];
  return raw.filter((i) => i?.slot !== "og").map((i) => ({ kind: i?.kind ? String(i.kind) : undefined }));
}

/** The approved image set for an article, in the order a post wants them: the thumbnail (which
 *  becomes the featured image), the hero, then the inline pictures in their own order. Empty
 *  when there is no set, or it is still awaiting review, or the customer rejected it — the
 *  article goes out either way (§19.4.7). */
async function approvedImages(tenantId: string, articleId: string): Promise<PublishImage[]> {
  const { data, error } = await supabase
    .from("content_items")
    .select("meta, status")
    .eq("tenant_id", tenantId)
    .eq("type", "image_set")
    .eq("blueprint->>parent_article_id", articleId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error || !data) return [];
  if (data.status !== "approved" && data.status !== "published") return [];

  const raw: any[] = Array.isArray((data.meta as any)?.images) ? (data.meta as any).images : [];
  const order = (slot: string) => (slot === "thumb" ? 0 : slot === "hero" ? 1 : slot === "og" ? 99 : 2);
  return raw
    .filter((i) => i?.url && i?.slot !== "og") // the OG card is for the share preview, not the page
    .map((i) => ({ slot: String(i.slot), url: String(i.url), alt: String(i.alt ?? ""), anchor: i.anchor ? String(i.anchor) : null }))
    .sort((a, b) => order(a.slot) - order(b.slot) || a.slot.localeCompare(b.slot));
}
