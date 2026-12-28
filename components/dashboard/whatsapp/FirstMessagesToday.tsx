"use client";

import { useEffect, useState } from "react";
import { sharedGet } from "@/lib/shared-get";

/** The one daily-limit sentence, the same on WhatsApp settings, Activity and Account (guide P25).
 *  All three read /api/whatsapp/pacing, so they cannot disagree. */
export default function FirstMessagesToday({ className }: { className?: string }) {
  const [p, setP] = useState<{ sentToday: number; limit: number; monthly: number } | null>(null);
  useEffect(() => {
    let alive = true;
    sharedGet("/api/whatsapp/pacing", 5000).then((r: any) => { if (alive && r?.ok) setP(r); }).catch(() => {});
    return () => { alive = false; };
  }, []);
  if (!p) return null;
  return <p className={className ?? "text-[12.5px]"}>Today {p.sentToday} of {p.limit} first messages (plan {p.monthly.toLocaleString("en-US")} a month)</p>;
}
