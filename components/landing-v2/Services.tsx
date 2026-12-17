import Link from "next/link";
import { ArrowRight, Check, Users, MessageCircle, Mail, Brain, KeyRound, PenLine, Search, Image as ImageIcon, Gauge, type LucideIcon } from "lucide-react";
import { GROUPS } from "@/lib/services";

/** The team by department, every member visible at once: who it is, what it does for the business, and a link to the detail. */
const ICONS: Record<string, LucideIcon> = { "lead-finding": Users, whatsapp: MessageCircle, email: Mail, "business-learning": Brain, "keyword-research": KeyRound, articles: PenLine, "seo-check": Search, "images-and-social": ImageIcon, "website-audit": Gauge };

export function Services() {
  return (
    <section id="features" aria-labelledby="services-h" className="scroll-mt-[84px] border-y border-[#e7e3d8] bg-white py-24 max-md:py-14">
      <div className="mx-auto w-full max-w-[1200px] px-6 max-[601px]:px-4">
        <h2 id="services-h" className="ls-serif max-w-[640px] text-[46px] leading-[1.1] text-[#0f1b2d] max-md:text-[31px]">Meet the AI team that runs your daily marketing.</h2>
        <p className="mt-4 max-w-[620px] text-[18px] leading-[1.6] text-[#4a5568] max-md:text-[16px]">Specialised agents, each with a clear responsibility, working together on one platform.</p>
        {GROUPS.map((g) => (
          <div key={g.id} className="mt-14 max-md:mt-10">
            <div className="mb-5 border-b border-[#e7e3d8] pb-3">
              <h3 className="ls-serif text-[26px] leading-[1.2] text-[#0f1b2d]">{g.title}</h3>
              <p className="mt-2 text-[15px] leading-[1.55] text-[#6b7280]">{g.intro}</p>
            </div>
            <ul className={`grid gap-4 ${g.services.length >= 3 ? "lg:grid-cols-3" : g.services.length === 2 ? "lg:grid-cols-2" : ""}`}>
              {g.services.map((s) => {
                const Icon = ICONS[s.slug];
                return (
                  <li key={s.slug} id={s.slug} className="flex scroll-mt-[96px] flex-col rounded-2xl border border-[#e7e3d8] bg-[#fbfaf7] p-6 max-md:p-5">
                    <div className="flex items-center gap-3">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#0f1b2d] text-white"><Icon size={20} aria-hidden /></span>
                      <span><b className="block text-[16px] font-semibold text-[#0f1b2d]">{s.agent}</b><span className="block text-[13.5px] text-[#4a37c2]">{s.name}</span></span>
                    </div>
                    <h4 className="mt-4 text-[19px] font-semibold leading-[1.3] text-[#0f1b2d]">{s.title}</h4>
                    <p className="mt-2 text-[15px] leading-[1.6] text-[#4a5568]">{s.summary}</p>
                    <ul className="mt-4 grid gap-2">
                      {s.how.slice(0, 3).map((h) => <li key={h} className="flex items-start gap-2 text-[14px] leading-[1.5] text-[#1f2937]"><Check size={16} className="mt-[3px] shrink-0 text-[#5b46d8]" aria-hidden />{h}</li>)}
                    </ul>
                    <Link href={`/services/${s.slug}`} aria-label={`More about ${s.name}`} className="mt-auto inline-flex min-h-11 items-center gap-1.5 pt-3 text-[14.5px] font-semibold text-[#4a37c2] hover:underline">Learn more<ArrowRight size={15} aria-hidden /></Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
