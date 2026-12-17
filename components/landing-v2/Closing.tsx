import { SERVICES } from "@/lib/services";
import { AGENT_ART } from "./agentIcons";
import { ConnectSiteForm } from "./Hero";

export function Closing() {
  return (
    <section className="relative mt-20 overflow-hidden bg-[radial-gradient(60%_90%_at_50%_100%,rgba(139,108,255,0.35),transparent_70%)] pt-16 text-center max-md:mt-10 max-md:pt-10">
      <div className="mk-wrap">
        <h2 className="mk-h2 mx-auto max-w-[900px]">Set it up once. Let your AI team handle <span className="text-[var(--mk-accent)]">the daily routine.</span></h2>
        <div className="mx-auto mt-8 max-w-[520px] text-left"><ConnectSiteForm label="Meet your AI team" /></div>
        <p className="mt-3 text-[13px] text-[var(--mk-muted)]">7-day free trial with everything in Pro. No credit card.</p>
        <ul className="mt-14 flex flex-wrap justify-center gap-3 pb-12">
          {SERVICES.map((s) => {
            const { icon: Icon, tint } = AGENT_ART[s.slug];
            return (
              <li key={s.slug} className="flex w-[104px] flex-col items-center gap-2 text-[12.5px] text-[var(--mk-muted)]"><span className="grid h-[72px] w-[72px] place-items-center rounded-full border border-white/10" style={{ background: `${tint}22`, color: tint }}><Icon size={30} strokeWidth={1.5} aria-hidden /></span>{s.agent}</li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
