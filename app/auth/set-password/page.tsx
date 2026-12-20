import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { SetPasswordForm } from "./SetPasswordForm";

export const metadata: Metadata = { title: "Set a password", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Where the "Forgot password" email link lands. Before this page existed the link signed the person in and went straight to the
 *  dashboard, so someone who first came in with Google could never choose a password. */
export default async function Page() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?error=auth_callback_failed");
  return <SetPasswordForm email={user.email ?? ""} />;
}
