/** Logo pictures drawn before drawing them was blocked (re-test 30 Dec, R4). Marked rejected so they are never used; nothing
 *  is deleted. Only stand-alone picture sets: an article about logo design keeps its pictures. */
import { supabase } from "../../supabase.js";

let done = false;

export async function rejectDrawnLogos(): Promise<number> {
  if (done) return 0;
  const { data, error } = await supabase.from("content_items").select("id, title, status, blueprint").eq("type", "image_set").ilike("title", "%logo%").neq("status", "rejected").limit(100);
  if (error) return 0;
  const ids = ((data ?? []) as { id: string; title: string | null; blueprint: any }[])
    .filter((r) => !r.blueprint?.parent_article_id && /\blogo\b/i.test(r.title ?? "")).map((r) => r.id);
  if (ids.length) {
    const { error: saveError } = await supabase.from("content_items").update({ status: "rejected" }).in("id", ids);
    if (saveError) throw new Error(saveError.message);
  }
  done = true;
  return ids.length;
}
