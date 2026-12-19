import { SERVICES } from "@/lib/services";
import { LIMITS } from "@/lib/plan-limits";
import { ConnectSiteForm } from "./Hero";

export function Closing() {
  return (
    <section className="relative mt-20 overflow-hidden bg-[radial-gradient(60%_90%_at_50%_100%,rgba(139,108,255,0.35),transparent_70%)] pt-16 text-center max-md:mt-10 max-md:pt-10">
      <div className="mk-wrap">
        <h2 className="mk-h2 mx-auto max-w-[900px]">Set it up once. Let your AI team handle <span className="text-[var(--mk-accent)]">the daily routine.</span></h2>
        <div className="mx-auto mt-8 max-w-[520px] text-left"><ConnectSiteForm label="Meet your AI team" /></div>
        <p className="mt-3 text-[13px] text-[var(--mk-muted)]">7-day free trial with up to {LIMITS.trial.leads} new leads a day. No credit card.</p>
        <ul className="mt-10 flex items-end justify-center overflow-hidden" aria-label="The team">
          {SERVICES.map((s) => (
            <li key={s.slug} className="-mx-4 w-[150px] shrink max-md:-mx-3"><img src={`/agents/${s.slug}.svg`} alt={s.agent} loading="lazy" className="block w-full" /></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
