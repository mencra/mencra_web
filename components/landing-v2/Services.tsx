import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { GROUPS } from "@/lib/services";
import { SCREENS } from "@/lib/screens";
import { Screenshot } from "./Screenshot";

/** The whole team, one member at a time: what the service is, what it does, and a real screenshot where there is one. */
export function Services() {
  return (
    <section id="features" aria-labelledby="services-h" className="mx-auto w-full max-w-[1200px] scroll-mt-[84px] px-6 py-20 max-[601px]:px-4 max-md:py-12">
      <h2 id="services-h" className="lv-h2">Meet your team</h2>
      <p className="lv-sub mt-3 max-w-[640px]">Nine members, each with one job. Use all of them, or switch on only what you need.</p>

      {GROUPS.map((g) => (
        <div key={g.id} className="mt-14 max-md:mt-10">
          <div className="border-b-2 border-[#111114] pb-3">
            <h3 className="text-[26px] font-semibold text-[#0b0b10] max-md:text-[21px]">{g.title}</h3>
            <p className="mt-1 text-[15px] text-[#5d646d]">{g.intro}</p>
          </div>
          {g.services.map((s) => (
            <article key={s.slug} id={s.slug} className={`scroll-mt-[96px] border-b border-[#e5e5ea] py-10 max-md:py-7 ${SCREENS[s.slug] ? "grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] max-md:gap-5" : "grid items-start gap-12 lg:grid-cols-2 max-md:gap-5"}`}>
              <div>
                <p className="text-[14px] font-semibold text-[#4a3ac4]">{s.agent} · {s.name}</p>
                <h4 className="mt-2 text-[23px] font-semibold leading-[1.25] text-[#0b0b10] max-md:text-[20px]">{s.title}</h4>
                <p className="mt-3 text-[16px] leading-[1.65] text-[#3f3f47]">{s.summary}</p>
                <Link href={`/services/${s.slug}`} className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-[#4a3ac4] hover:underline">More about {s.name.toLowerCase()}<ArrowRight size={16} aria-hidden /></Link>
              </div>
              {SCREENS[s.slug] ? <Screenshot id={s.slug} /> : (
                <ul className="grid gap-2.5">
                  {s.how.map((h) => <li key={h} className="flex items-start gap-2.5 text-[15px] leading-[1.55] text-[#27272e]"><Check size={18} className="mt-[2px] shrink-0 text-[#4a3ac4]" aria-hidden />{h}</li>)}
                </ul>
              )}
            </article>
          ))}
        </div>
      ))}
    </section>
  );
}
