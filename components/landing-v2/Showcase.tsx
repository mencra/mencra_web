"use client";
import { useState } from "react";
import { Users, Send, MessageCircle, PenLine, Gauge, ClipboardList, type LucideIcon } from "lucide-react";
import { SCREENS } from "@/lib/screens";
import { Screenshot } from "./Screenshot";

/** "What happens each day": pick a task, see it. A real screenshot (lib/screens.ts) replaces the drawing as soon as there is one;
 *  until then the drawing is labelled as demo data and shows no performance figures. */
type Task = { id: string; screen: string; icon: LucideIcon; title: string; body: string; when: string; panel: string; rows: [string, string, string][] };

const TASKS: Task[] = [
  { id: "leads", screen: "lead-finding", icon: Users, title: "Find new customers", body: "Discover businesses that match your ideal customer and add suitable prospects to your lead list.", when: "Daily, weekdays or weekly",
    panel: "Leads", rows: [["Example Dental Clinic", "Matches: clinics in your city", "WhatsApp"], ["Example Accounting Firm", "Matches: offices with a website", "Email"], ["Example Training Centre", "Matches: your customer profile", "WhatsApp"]] },
  { id: "start", screen: "email", icon: Send, title: "Start conversations", body: "Reach new leads through WhatsApp or email during the sending hours you set.", when: "Inside your sending hours",
    panel: "First messages", rows: [["Example Dental Clinic", "Short introduction on WhatsApp", "Sent"], ["Example Accounting Firm", "First email from your Gmail", "Sent"], ["Example Training Centre", "Waiting for sending hours", "Queued"]] },
  { id: "replies", screen: "whatsapp", icon: MessageCircle, title: "Handle customer replies", body: "Answers incoming WhatsApp messages in the customer's language, follows up and books calls. Email replies can be managed when enabled.", when: "Any time, day or night",
    panel: "WhatsApp conversation", rows: [["Customer", "Can you tell me more about the price?", "Received"], ["Mr. WhatsApp", "Sure. Would a short call help? Tuesday 11:00 or Wednesday 3:00.", "Replied"], ["Customer", "Tuesday works.", "Booked"]] },
  { id: "articles", screen: "articles", icon: PenLine, title: "Write SEO articles", body: "Researches a topic, writes the article, runs quality checks and sends the draft to you for approval.", when: "On your schedule",
    panel: "Article approval", rows: [["Topic", "Chosen from search research", "Done"], ["Draft", "Written and quality-checked", "Done"], ["Publish", "Waits until you approve", "Your turn"]] },
  { id: "audit", screen: "website-audit", icon: Gauge, title: "Monitor your website", body: "Audits your pages and lists technical, performance, accessibility and SEO issues with how to fix them.", when: "Daily, weekdays or weekly",
    panel: "Website audit", rows: [["Broken link", "A page links to an address that does not open", "Error"], ["Slow on phones", "The main picture loads late", "Warning"], ["Repeated title", "Several pages share one title", "Warning"]] },
  { id: "report", screen: "report", icon: ClipboardList, title: "Get your daily report", body: "Review leads, conversations, booked meetings, follow-ups and completed work.", when: "Every evening there is activity",
    panel: "Daily summary", rows: [["Conversations", "Who wrote and who was answered", "Listed"], ["Calls", "Booked today and due tomorrow", "Listed"], ["Needs you", "Who was passed to a person", "Listed"]] },
];

export function Showcase() {
  const [id, setId] = useState(TASKS[0].id);
  const t = TASKS.find((x) => x.id === id)!;
  return (
    <section id="how" aria-labelledby="how-h" className="mx-auto w-full max-w-[1200px] scroll-mt-[84px] px-6 py-24 max-[601px]:px-4 max-md:py-14">
      <h2 id="how-h" className="ls-serif max-w-[640px] text-[46px] leading-[1.1] text-[#0f1b2d] max-md:text-[31px]">Your marketing doesn&apos;t stop when you do.</h2>
      <p className="mt-4 max-w-[640px] text-[18px] leading-[1.6] text-[#4a5568] max-md:text-[16px]">Schedule your marketing once. Specialised AI agents handle the recurring work, based on your settings and sending hours.</p>
      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] max-md:mt-8 max-md:gap-6">
        <div role="tablist" aria-label="Daily tasks" className="flex flex-col">
          {TASKS.map((x) => {
            const on = x.id === id;
            return (
              <div key={x.id} className={`border-b border-[#e7e3d8] ${on ? "border-b-2 border-b-[#5b46d8]" : ""}`}>
                <button type="button" role="tab" aria-selected={on} onClick={() => setId(x.id)} className={`flex min-h-[56px] w-full items-center gap-3 text-left text-[18px] font-semibold ${on ? "text-[#0f1b2d]" : "text-[#6b7280] hover:text-[#0f1b2d]"}`}>
                  <x.icon size={20} aria-hidden className={on ? "text-[#5b46d8]" : ""} />{x.title}
                </button>
                {on && <div className="lv-fade pb-4 pl-8"><p className="text-[15px] leading-[1.6] text-[#4a5568]">{x.body}</p><p className="mt-2 text-[14px] font-semibold text-[#4a37c2]">{x.when}</p></div>}
              </div>
            );
          })}
        </div>
        <div role="tabpanel" key={t.id} className="lv-fade self-start rounded-[24px] bg-[#efece3] p-8 max-md:p-3">
          {SCREENS[t.screen] ? <Screenshot id={t.screen} /> : (
            <div className="rounded-2xl border border-[#e7e3d8] bg-white shadow-[0_24px_50px_-30px_rgba(15,27,45,0.4)]">
              <div className="flex items-center justify-between border-b border-[#efece3] px-5 py-4"><p className="text-[16px] font-semibold text-[#0f1b2d]">{t.panel}</p><span className="text-[12px] font-medium text-[#6b7280]">Demo data</span></div>
              <ul>
                {t.rows.map(([name, text, tag]) => (
                  <li key={name + text} className="flex items-center justify-between gap-4 border-b border-[#f3f1ea] px-5 py-4 last:border-b-0 max-md:px-4">
                    <span className="min-w-0"><b className="block text-[15px] font-semibold text-[#0f1b2d]">{name}</b><span className="block text-[14px] leading-[1.5] text-[#4a5568]">{text}</span></span>
                    <span className="shrink-0 rounded-full bg-[#efecff] px-3 py-1 text-[12px] font-semibold text-[#4a37c2]">{tag}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
