import { BRAND, SITE_URL } from "@/lib/brand";
import { SERVICES } from "@/lib/services";
import { GUIDES } from "@/lib/agent-guides";
import { HOME_FAQ } from "@/lib/faq";
import { PLANS, planLines } from "@/lib/plans";
import { POSTS } from "@/lib/blog";

export const dynamic = "force-static";

export function GET() {
  const out: string[] = [`# ${BRAND.name}: full reference`, `${BRAND.name} is an AI marketing team for small businesses. Website: ${SITE_URL}`];
  out.push("## Services");
  for (const s of SERVICES) out.push(`### ${s.agent}: ${s.name}\n${SITE_URL}/services/${s.slug}\n${s.summary}\n${s.how.map((h) => `- ${h}`).join("\n")}\nNeeds: ${s.needs}\nLimits: ${GUIDES[s.slug].limits.join(" ")}`);
  out.push("## Plans and prices (USD per month)");
  for (const [id, p] of Object.entries(PLANS)) out.push(`### ${p.name}: $${p.price}\n${p.tagline}\n${planLines(id as keyof typeof PLANS).map((l) => `- ${l}`).join("\n")}`);
  out.push("## Questions and answers");
  for (const f of Object.values(HOME_FAQ).flat()) out.push(`Q: ${f.q}\nA: ${f.a}`);
  out.push("## Guides");
  for (const p of POSTS) out.push(`### ${p.title}\n${SITE_URL}/blog/${p.slug}\n${p.answer}`);
  return new Response(out.join("\n\n") + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
