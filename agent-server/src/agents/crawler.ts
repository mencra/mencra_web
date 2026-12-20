import type { Job } from "pg-boss";
import { Agent, type AgentContext, type AgentJobData } from "./base.js";
import { discover, extractPage, normalizeSiteUrl } from "../lib/crawl.js";
import { embed } from "../lib/embeddings.js";
import { createRenderer } from "../lib/renderMcp.js";
import { completeJson } from "../lib/llm.js";
import { supabase } from "../supabase.js";
import { enqueue } from "../queues.js";

// A real small-business site rarely has more than a few hundred pages — this is a safety
// ceiling, not a target. Runs as a background job specifically so it CAN go this deep:
// the main app's synchronous onboarding crawl (/api/onboarding/crawl) stays capped at ~15
// pages so onboarding itself doesn't time out on Vercel's serverless request limit.
const PAGE_LIMIT = Number(process.env.CRAWL_PAGE_LIMIT) || 300;

/** Full-site crawl agent — the deep counterpart to onboarding's quick 15-page sample
 *  (/api/onboarding/crawl). Triggered the moment a website address is saved
 *  (app/api/onboarding/site/route.ts, step 0 of the wizard) so the tenant's knowledge base
 *  (site_pages) — and every downstream agent/chat reply that reads it — reflects the WHOLE
 *  site, not a sample, as early as possible. Also what a future site chatbot widget (RAG over
 *  site_pages) would read from. app/api/onboarding/complete/route.ts (end of the wizard) only
 *  fires this a second time as a fallback for when step 0 never reached the server at all — it
 *  checks first, on purpose: this used to run twice, unconditionally, for every signup. */
export class CrawlerAgent extends Agent {
  type = "crawler";
  async run(job: Job<AgentJobData>, ctx: AgentContext) {
    const { tenantId } = job.data;

    const { data: tenant } = await supabase.from("tenants").select("website_url, tone_profile").eq("id", tenantId).single();
    // Defensive: the main app normalizes this at save time now (bug found live — a bare
    // domain like "wca-global.com" with no protocol got saved as-is and silently failed
    // this exact check, every time), but older rows may still lack the protocol.
    const raw = tenant?.website_url?.trim();
    const site = normalizeSiteUrl(raw);
    if (!site) {
      // RETURNED, not thrown. A stored value that isn't a URL cannot be fixed by retrying,
      // and this used to throw "Invalid URL" three times in a row with nothing naming the
      // field, the value, or the tenant.
      return {
        pagesCrawled: 0,
        reason: raw
          ? `The website on file isn't a usable address: ${JSON.stringify(raw)}. Fix it in onboarding and run the crawl again.`
          : "No website on file — nothing to crawl.",
      };
    }

    ctx.onProgress({ phase: "discovering", label: "Finding pages on your site…" });
    // Every page from the sitemap AND from the link graph, each carrying how far from the
    // homepage it was found. See lib/crawl.ts for why picking one source lost the other's
    // pages permanently.
    const urls = await discover(site, PAGE_LIMIT);
    // Stamped once and written onto every page this run touches, so the prune below can ask
    // "which pages did THIS crawl not see" without racing its own clock.
    const runStartedAt = new Date().toISOString();
    ctx.onProgress({ phase: "reading", done: 0, total: urls.length, label: `Found ${urls.length} page(s) to read` });
    let pagesCrawled = 0;
    let unreadable = 0;
    const titles: string[] = [];
    // A page that couldn't be embedded or stored used to vanish into a console line, so a
    // crawl could quietly leave holes in the knowledge base and still report success.
    const failures: { url: string; error: string }[] = [];

    // One browser for the whole crawl, started only when a page turns out to be written by JavaScript.
    const renderer = createRenderer();
    const whyUnreadable: Record<string, number> = {};
    let seen = 0;
    let finished = 0;
    // Set when the embedding service fails: the pages are still saved, so one retired model cannot stop onboarding.
    let noVectors = "";
    let embedMisses = 0;
    const readOne = async ({ url, depth }: (typeof urls)[number]) => {
      seen++;
      // Reported BEFORE the page is fetched, so the URL on screen is the one being worked on. `done` counts pages
      // finished, readable or not, so the bar moves even while pages are being skipped.
      ctx.onProgress({ phase: "reading", done: finished, seen, total: urls.length, current: url, label: `Reading page ${seen} of ${urls.length}` });
      const page = await extractPage(url, renderer);
      if (!page) {
        unreadable++;
        const why = renderer.lastError || "no readable text";
        whyUnreadable[why] = (whyUnreadable[why] ?? 0) + 1;
        return;
      }
      try {
        let vector: number[] | null = null;
        if (!noVectors) {
          // One slow answer must not cost every page its search index: give up only after three misses in a row.
          try { vector = await embed(`${page.title}\n\n${page.text}`); embedMisses = 0; }
          catch (e: any) {
            console.error("[crawler] embedding failed:", e?.message);
            if (++embedMisses >= 3) noVectors = String(e?.message ?? e).slice(0, 200);
          }
        }
        const { error } = await supabase
          .from("site_pages")
          .upsert(
            {
              tenant_id: tenantId,
              url,
              title: page.title,
              content_text: page.text,
              ...(vector ? { embedding: vector } : {}),
              // Migration 025. The page's own summary of itself and its outline — never
              // captured before, which is why the brain could list a site's pages but could
              // not say what any of them was about.
              meta_description: page.metaDescription,
              headings: page.headings,
              canonical: page.canonical,
              word_count: page.wordCount,
              status_code: page.statusCode,
              depth,
              last_seen: runStartedAt,
              fetched_at: runStartedAt,
            },
            { onConflict: "tenant_id,url" }
          );
        if (error) throw new Error(error.message);
        pagesCrawled++;
        titles.push(page.title);
      } catch (e: any) {
        console.error("[crawler] store failed for", url, e.message);
        if (failures.length < 20) failures.push({ url, error: String(e?.message ?? e).slice(0, 200) });
      }
    };
    // Three pages at a time: a JavaScript site is read in a browser, which takes seconds per page.
    let next = 0;
    try {
      await Promise.all([0, 1, 2].map(async () => {
        while (next < urls.length) {
          await readOne(urls[next++]);
          finished++;
        }
      }));
    } finally {
      await renderer.close();
    }

    // ── Prune what this crawl could not find ────────────────────────────────────────────
    //
    // The crawler has only ever upserted, so a page that was wrong the first time stayed wrong
    // forever. On the live workspace that meant /cart, /payment-failed and empty mega-menu
    // fragments were still being served to every agent twelve days later, while the real
    // service pages had never been added at all. A row this run did not see is a row we can no
    // longer stand behind.
    //
    // ONLY AFTER A CRAWL THAT CLEARLY WORKED. If discovery half-failed (a site down for
    // maintenance, a network blip) the right answer is to keep the old pages and try again;
    // emptying the knowledge base because one run went badly is the more expensive mistake.
    if (pagesCrawled >= Math.max(5, Math.floor(urls.length * 0.5))) {
      const { data: gone, error: pruneErr } = await supabase
        .from("site_pages")
        .delete()
        .eq("tenant_id", tenantId)
        .lt("last_seen", runStartedAt)
        .select("url");
      if (pruneErr) console.error("[crawler] prune failed:", pruneErr.message);
      else if (gone?.length) console.log(`[crawler] pruned ${gone.length} page(s) this crawl no longer finds`);
    }

    // Thrown, so the run shows as failed: a green tick over nothing read sends people looking in the wrong place.
    if (!pagesCrawled) {
      throw new Error(
        failures.length
          ? `Found ${urls.length} page(s) but could not index any. First error: ${failures[0].error}`
          : `Found ${urls.length} page(s) but none could be read (${Object.keys(whyUnreadable).join("; ") || "no readable text"}).`,
      );
    }

    ctx.onProgress({ phase: "summarising", done: pagesCrawled, total: urls.length, label: "Working out what this business does…" });

    // Re-summarize niche/topics from the FULL set of titles now on file, not just this
    // run's — a fuller picture than onboarding's quick pass could ever have had.
    try {
      const { data: allPages } = await supabase.from("site_pages").select("title").eq("tenant_id", tenantId).limit(200);
      const digest = (allPages ?? []).map((p) => `- ${p.title}`).join("\n");
      const result = await completeJson<{ niche: string; topics: string[] }>(
        `Here are page titles from a business website:\n${digest}\n\n` +
        `Reply with ONLY JSON, no markdown fences: {"niche": "one sentence describing what this business does and who it's for", "topics": ["6-10 short content topics this business could publish articles about"]}`
      );
      await supabase
        .from("tenants")
        .update({ niche: result.niche, tone_profile: { ...(tenant?.tone_profile as any ?? {}), topics: result.topics ?? [] } })
        .eq("id", tenantId);
    } catch (e: any) {
      console.error("[crawler] niche re-summary failed:", e.message);
    }

    // Reading the site is only half the job — the pages are useless to the other agents until
    // Mr. Brain has turned them into a profile (plan §25). Chaining it here is what makes
    // "connect your site" enough on its own: no second button, no manual step, and by the time
    // the user asks for a keyword the system already knows what the business does.
    //
    // ALWAYS, brain-routed or not. This used to skip under the brain on the assumption that
    // "the analyst is a planned step" there — false: `analyst.build_site_profile` in
    // brain/manifests.ts declares `needs: []`, so nothing in the graph ever pulls it in after
    // `crawl_site` (the planner only walks a target's needs BACKWARDS, per planner.ts's own
    // header — it never chains forward from what a step produces). The result, live 2026-08-29:
    // a WordPress connect crawled 155 pages and Site Brain still said "nothing understood yet"
    // indefinitely, because no brain-routed crawl was ever followed by an analyst run. Fixing
    // the graph properly (making find_keywords/write_article need site_profile) would re-run
    // analyst on every single order, which is a bigger, riskier change; this restores the
    // originally-intended "connect and forget" behaviour with the least risk.
    //
    // Best effort on purpose: a crawl that succeeded must not be reported as failed because
    // the follow-up could not be queued. The profile can always be rebuilt later.
    try {
      await enqueue("analyst", { tenantId, taskLabel: "Understanding your site" });
    } catch (e: any) {
      console.error("[crawler] could not queue Mr. Brain:", e?.message);
    }

    return {
      pagesCrawled,
      urlsFound: urls.length,
      skipped: failures.length + unreadable,
      // Named, not just counted: "40 skipped" tells you nothing about whether it matters.
      failures,
      // Why pages could not be read, counted, so "36 skipped" always comes with a reason.
      ...(unreadable ? { unreadableBecause: whyUnreadable } : {}),
      ...(noVectors ? { searchIndex: `Pages saved without a search index: ${noVectors}` } : {}),
    };
  }
}
