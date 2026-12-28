/** Are two article topics the same subject? (developer guide P14). Pure and generic: word overlap after
 *  dropping years and small words, so "X guide 2025" and "guide to X 2026" count as one topic. */
const STOP = new Set(["a", "an", "the", "of", "to", "for", "in", "on", "and", "or", "your", "you", "how", "what", "is", "are", "with", "guide", "complete", "best", "tips"]);
const words = (s: string) => new Set(s.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w && !STOP.has(w) && !/^(19|20)\d\d$/.test(w)));

export function similarTopic(a: string, b: string): boolean {
  const x = words(a), y = words(b);
  if (x.size < 2 || y.size < 2) return false;
  const shared = Array.from(x).filter((w) => y.has(w)).length;
  return shared / (x.size + y.size - shared) >= 0.75;
}
