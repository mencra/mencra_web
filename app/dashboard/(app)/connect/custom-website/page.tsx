import type { Metadata } from "next";
import CustomWebsiteGuide from "@/components/dashboard/CustomWebsiteGuide";

export const metadata: Metadata = { title: "Connect your custom website — MenCra" };

export default function CustomWebsitePage() {
  return <CustomWebsiteGuide />;
}
