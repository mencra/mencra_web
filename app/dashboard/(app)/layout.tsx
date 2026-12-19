import MrLxwaDashboard from "@/components/MrLxwaDashboard";
import { AsyncFont } from "@/components/landing-v2/AsyncFont";
import UpgradePopup from "@/components/dashboard/UpgradePopup";
import { getRequestContext } from "@/lib/supabase/request";
import { loadChatHistory } from "@/lib/chat-history";
import { countContentItems } from "@/lib/content-list";

/** The dashboard shell (sidebar, top bar, Assistant chat) lives HERE, in a layout, so it is
 *  mounted once and stays mounted while you move between pages. Before, every page wrapped
 *  itself in <MrLxwaDashboard>, so each click re-built the whole shell, re-fetched the chat
 *  history ("Connecting to MenCra...") and flashed a loading screen. Now only the page's own
 *  content changes.
 *
 *  The chat history is read here on the server, so the very first paint already has it.
 *
 *  A new account lands here directly: nothing forces the setup steps (owner 2026-12-19: signing in with Google must not
 *  turn into "connect your website"). SetupNotice says what is missing and links to the steps for whoever wants them. */
export default async function DashboardShellLayout({ children }: { children: React.ReactNode }) {
  const { supabase, tenantId } = await getRequestContext();

  const [history, approvals] = await Promise.all([
    tenantId ? loadChatHistory(supabase, tenantId) : Promise.resolve(null),
    // the sidebar's "waiting for approval" badge: the number, read with everything else, so the shell does not ask for it again after it loads
    tenantId ? countContentItems(supabase, tenantId).catch(() => null) : Promise.resolve(null),
  ]);

  const initialChat = history && !history.error ? { conversations: history.conversations, latestMessages: history.latestMessages } : null;
  return (
    <MrLxwaDashboard tenantId={tenantId} initialChat={initialChat} initialApprovals={approvals}>
      {children}
      {/* The website's font across the dashboard. */}
      <AsyncFont href="https://fonts.googleapis.com/css2?family=Figtree:wght@300..800&display=swap" />
      <style dangerouslySetInnerHTML={{ __html: `:root body,:root body :is(button,input,textarea,select),:root body .lx{font-family:"Figtree",system-ui,sans-serif}` }} />
      <UpgradePopup />
    </MrLxwaDashboard>
  );
}
