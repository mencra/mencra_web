"use client";
import { useRouter } from "next/navigation";
import SitePicker from "@/components/SitePicker";

/** What Leads, WhatsApp and Email show before a website is connected: why, and the steps that open them. */
export default function WebsiteGate({ what }: { what: string }) {
  const router = useRouter();
  return (
    <div className="lx-card mx-auto mt-6 w-full max-w-[620px] p-5 sm:p-8">
      <h1 style={{ fontSize: 21, fontWeight: 800, lineHeight: 1.3 }}>Connect your website to open {what}</h1>
      <p className="mb-5 mt-2" style={{ fontSize: 13.5, lineHeight: 1.6, opacity: 0.75 }}>
        MenCra reads your website to learn what you sell and who buys it. How is your website built?
      </p>
      <SitePicker onConnected={() => router.refresh()} />
    </div>
  );
}
