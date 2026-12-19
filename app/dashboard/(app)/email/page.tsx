import type { Metadata } from "next";
import EmailSection from "@/components/dashboard/EmailSection";
import WebsiteGate from "@/components/dashboard/WebsiteGate";
import { lacksWebsite } from "@/lib/website-gate";
import { getRequestContext } from "@/lib/supabase/request";

export const metadata: Metadata = { title: "Email — MenCra" };

export default async function DashboardEmailPage() {
  const { supabase, tenantId } = await getRequestContext();
  if (tenantId && (await lacksWebsite(supabase, tenantId))) return <WebsiteGate what="Email" />;
  return <EmailSection />;
}
