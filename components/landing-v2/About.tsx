import { Stethoscope, Briefcase, Wrench, Store, Globe, SlidersHorizontal, CheckCircle2, ShieldCheck, Eye, Ban, type LucideIcon } from "lucide-react";

/** Who it is for, how you start, and what stays in your hands. No customer quotes or logos: there are none to show yet, and
 *  inventing them is not an option. */
const WHO: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: Briefcase, title: "Consultants and agencies", body: "Find companies that need your service and keep the conversation going." },
  { icon: Stethoscope, title: "Clinics and training centres", body: "Reach organisations nearby and book calls from your calendar." },
  { icon: Wrench, title: "Local service businesses", body: "Get found on Google and contact businesses in your area." },
  { icon: Store, title: "Suppliers and wholesalers", body: "Build a list of shops and buyers to approach each day." },
];
const STEPS: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: Globe, title: "Enter your website", body: "It reads your pages and learns what you sell, to whom and in what tone." },
  { icon: SlidersHorizontal, title: "Choose what to run", body: "Set your ideal customer, connect WhatsApp or Gmail, and pick the days and hours." },
  { icon: CheckCircle2, title: "Approve and follow", body: "Approve leads and articles, then read the daily report of what happened." },
];
const CONTROL: { icon: LucideIcon; title: string; body: string }[] = [
  { icon: ShieldCheck, title: "You decide what goes out", body: "Articles wait for your approval unless you turn on auto-publish." },
  { icon: Eye, title: "Everything is recorded", body: "See each lead, message and job, and why it happened." },
  { icon: Ban, title: "Stop means stop", body: "Anyone who asks to stop, or unsubscribes, is not messaged again." },
];

const head = (eyebrow: string, title: string) => (
  <div className="mx-auto max-w-[720px] text-center">
    <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#5a48d8]">{eyebrow}</p>
    <h2 className="lv-h2 mt-3">{title}</h2>
  </div>
);
const wrap = "mx-auto w-full max-w-[1200px] px-6 max-[601px]:px-4";

export function About() {
  return (
    <>
      <section id="how" className="scroll-mt-[84px] bg-[#0f1117] py-20 max-md:py-12">
        <div className={wrap}>
          <div className="mx-auto max-w-[720px] text-center">
            <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#a99cf6]">How it works</p>
            <h2 className="mt-3 text-[38px] font-semibold leading-[1.15] tracking-[-0.02em] text-white max-md:text-[27px]">Set up once, then check in each day</h2>
          </div>
          <ol className="mt-12 grid gap-5 md:grid-cols-3 max-md:mt-8">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rounded-[22px] border border-white/10 bg-white/[0.05] p-6">
                <div className="flex items-center justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#6a5af0] text-white"><s.icon size={21} aria-hidden /></span><span className="text-[14px] font-semibold text-white/50">Step {i + 1}</span></div>
                <h3 className="mt-5 text-[19px] font-semibold text-white">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-[1.6] text-[#c9c9d1]">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="who" className={`${wrap} scroll-mt-[84px] py-20 max-md:py-12`}>
        {head("Who it is for", "Made for small businesses that need more customers")}
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 max-md:mt-8">
          {WHO.map((w) => (
            <li key={w.title} className="rounded-[22px] border border-[#e5e5ea] p-6">
              <w.icon size={26} className="text-[#5a48d8]" aria-hidden />
              <h3 className="mt-4 text-[17px] font-semibold text-[#111114]">{w.title}</h3>
              <p className="mt-2 text-[15px] leading-[1.55] text-[#4b4b53]">{w.body}</p>
            </li>
          ))}
        </ul>
        <p className="mx-auto mt-6 max-w-[640px] text-center text-[14px] leading-[1.6] text-[#5d646d]">Lead finding looks for businesses, not private individuals. Works with WhatsApp, Gmail, Google Calendar, Search Console, Analytics and WordPress.</p>
      </section>

      <section className="bg-[#f7f6ff] py-20 max-md:py-12">
        <div className={wrap}>
          {head("Your control", "It works for you, not instead of you")}
          <ul className="mt-12 grid gap-5 md:grid-cols-3 max-md:mt-8">
            {CONTROL.map((c) => (
              <li key={c.title} className="rounded-[22px] bg-white p-6">
                <c.icon size={24} className="text-[#5a48d8]" aria-hidden />
                <h3 className="mt-4 text-[17px] font-semibold text-[#111114]">{c.title}</h3>
                <p className="mt-2 text-[15px] leading-[1.55] text-[#4b4b53]">{c.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
