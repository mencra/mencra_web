import { Screen } from "./Screen";

/** The picture of each member. A real dashboard screen where there is one; otherwise a sample drawn in the
 *  site's style. To replace a sample with a screen: add the file in scripts/art/shots.mjs and one line here. */
export const SHOT: Record<string, string> = {
  "keyword-research": "keywords", "lead-finding": "leads", whatsapp: "whatsapp", articles: "article",
  "images-and-social": "images", "website-audit": "audit",
};

const Row = ({ a, b, tone }: { a: string; b: string; tone?: "ok" | "warn" }) => <span className="line">{a}<em className={tone}>{b}</em></span>;

const SAMPLE: Record<string, { title: string; body: React.ReactNode }> = {
  "business-learning": { title: "Site Brain", body: <><Row a="Services" b="Teeth cleaning, braces" /><Row a="Customers" b="Families nearby" /><Row a="Tone" b="Friendly, simple" /><Row a="Source" b="your website pages" tone="ok" /></> },
  email: { title: "Email", body: <><Row a="Introduction to Demo Studio" b="Sent" tone="ok" /><Row a="Follow-up 1" b="in 2 days" /><Row a="Group email" b="to your whole list" /><Row a="Every email" b="has an unsubscribe link" tone="ok" /></> },
  "seo-check": { title: "SEO check", body: <><Row a="Title" b="good" tone="ok" /><Row a="Meta description" b="good" tone="ok" /><Row a="Headings" b="good" tone="ok" /><Row a="Internal links" b="add 1" tone="warn" /></> },
};

export function AgentPicture({ slug, agent, view, className = "" }: { slug: string; agent: string; view: "close" | "card"; className?: string }) {
  if (SHOT[slug]) return <Screen id={SHOT[slug]} view={view} className={className} alt={`${agent} in the MenCra dashboard`} />;
  const s = SAMPLE[slug];
  if (!s) return null;
  return (
    <div className={`sample ${className}`}>
      <header><b>{s.title}</b><i>Sample</i></header>
      {s.body}
    </div>
  );
}
