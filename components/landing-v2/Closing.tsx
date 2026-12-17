import { AuthLink } from "./AuthLink";
import { ArrowRight } from "lucide-react";
import { TRIAL_DAYS } from "@/lib/plan-limits";

export function Closing() {
  return (
    <section className="mx-auto w-full max-w-[1200px] px-6 py-[calc(80px*var(--mk-scale))] max-[601px]:px-4">
      <div className="flex flex-col items-center gap-5 rounded-[32px] bg-[#131619] px-6 py-14 text-center max-md:py-10">
        <h2 className="max-w-[640px] text-[36px] font-semibold leading-[1.15] tracking-[-0.02em] text-white max-md:text-[26px]">Your AI marketing team is ready. Let it get to work.</h2>
        <p className="max-w-[520px] text-[16px] leading-[1.55] text-[#c9c9d1]">Start your {TRIAL_DAYS}-day free trial with everything in Pro, no card needed, and stay in control of the work.</p>
        <AuthLink guestHref="/signup" guestLabel={`Start Your ${TRIAL_DAYS}-Day Free Trial`} authedLabel="Go to dashboard" className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-7 text-[15px] font-semibold text-[#0a0a0a] hover:bg-[#ececf0]"><ArrowRight size={17} /></AuthLink>
      </div>
    </section>
  );
}
