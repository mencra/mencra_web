"use client";
import { usePathname } from "next/navigation";
import { faqFor, type Faq } from "@/lib/faq";

/** The questions at the foot of a page. Native <details>, so it works without script and reads well to a screen reader. `tone`
 *  picks the colours: "light" for public pages, "app" for the dashboard's theme variables. */
export function PageFaq({ items, tone = "light", title = "Common questions" }: { items: Faq[]; tone?: "light" | "app"; title?: string }) {
  const c = tone === "app"
    ? { box: "border-[color:var(--lx-border)] bg-[color:var(--lx-card)]", row: "border-[color:var(--lx-border)]", q: "text-[color:var(--lx-text)]", a: "text-[color:var(--lx-mut)]" }
    : { box: "border-[#e5e5e5] bg-white", row: "border-[#eeeeee]", q: "text-[#111114]", a: "text-[#4b4b53]" };
  return (
    <section aria-label={title} className="w-full">
      <h2 className={`mb-3 text-[18px] font-semibold ${c.q}`}>{title}</h2>
      <div className={`overflow-hidden rounded-2xl border ${c.box}`}>
        {items.map((f, i) => (
          <details key={f.q} className={`group ${i ? `border-t ${c.row}` : ""}`}>
            <summary className={`flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-3.5 text-[15px] font-medium [&::-webkit-details-marker]:hidden ${c.q}`}>
              <span>{f.q}</span>
              <span aria-hidden className={`text-[18px] leading-none transition-transform group-open:rotate-45 ${c.a}`}>+</span>
            </summary>
            <p className={`px-5 pb-4 text-[14.5px] leading-[1.6] ${c.a}`}>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

/** The dashboard's own questions for whichever page is open. */
export function DashboardFaq() {
  const pathname = usePathname() ?? "/dashboard";
  // Mail and WhatsApp are full-screen apps: questions under them would make the page scroll.
  if (/^\/dashboard\/(email|whatsapp)/.test(pathname)) return null;
  return (
    <div style={{ maxWidth: 820 }} className="mt-8 pb-24">
      <PageFaq key={pathname} items={faqFor(pathname)} tone="app" />
    </div>
  );
}
