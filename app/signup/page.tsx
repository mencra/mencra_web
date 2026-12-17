import { pageMeta } from "@/lib/page-meta";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/AuthCard";
import { createClient } from "@/lib/supabase/server";

export const metadata = pageMeta("Start your 7-day free trial", "Try MenCra free for 7 days with no card: lead finding, WhatsApp and email messaging, SEO articles and website audits.", "/signup");
export const dynamic = "force-dynamic";

/** Same as /login — an already-signed-in user landing here goes straight to the app
 *  instead of being asked to create a second account. */
export default async function Page() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect("/dashboard");
  return <AuthCard mode="signup" />;
}
