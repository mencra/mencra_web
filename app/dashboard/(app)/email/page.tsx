import type { Metadata } from "next";
import EmailSection from "@/components/dashboard/EmailSection";

export const metadata: Metadata = { title: "Email — MenCra" };

export default function DashboardEmailPage() {
  return <EmailSection />;
}
