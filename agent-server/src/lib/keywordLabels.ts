/** Intent and fit for each keyword (developer guide P12). The model judges; code only accepts known words.
 *  On any failure the keywords are returned unlabelled: nothing is invented. */
export type Labelled = { keyword: string; intent?: "buyer" | "learning" | "seller"; fit?: "high" | "medium" | "low" };

export async function labelKeywords<T extends { keyword: string }>(list: T[], business: string, complete: (prompt: string) => Promise<any>): Promise<void> {
  if (!list.length || !business.trim()) return;
  const answer = await complete(
    [
      `A business: ${business.slice(0, 600)}`,
      "For each search phrase below say:",
      'intent: "buyer" (wants to buy or hire this), "learning" (wants information) or "seller" (wants to offer it themselves).',
      'fit: "high", "medium" or "low" for this business.',
      ...list.slice(0, 24).map((k, i) => `${i + 1}. ${k.keyword}`),
      'Reply with ONLY JSON: {"labels":[{"n":1,"intent":"buyer","fit":"high"}]}',
    ].join("\n"),
  ).catch(() => null);
  for (const l of Array.isArray(answer?.labels) ? answer.labels : []) {
    const target = list[Number(l?.n) - 1] as (T & Labelled) | undefined;
    if (!target) continue;
    if (["buyer", "learning", "seller"].includes(l.intent)) target.intent = l.intent;
    if (["high", "medium", "low"].includes(l.fit)) target.fit = l.fit;
  }
}
