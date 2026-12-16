import { NextRequest } from "next/server";
import { good, withTenant } from "@/lib/email/api";
import { checkDomain, checkReplyRouting, cleanDomain } from "@/lib/email/domain";
import { loadMailbox } from "@/lib/email/mailbox";

/** Domain health: public DNS only. ?domain= checks another one, e.g. the company website. */
export async function GET(request: NextRequest) {
  const asked = cleanDomain(request.nextUrl.searchParams.get("domain"));
  return withTenant(async (admin, tenantId) => {
    const box = await loadMailbox(admin, tenantId);
    const domain = asked ?? cleanDomain(box?.email.split("@")[1]);
    const [checks, replies] = await Promise.all([
      domain ? checkDomain(domain) : Promise.resolve([]),
      checkReplyRouting({ domain: process.env.EMAIL_REPLY_DOMAIN, secret: process.env.EMAIL_INBOUND_SECRET }),
    ]);
    return good({ domain, checks: [...checks, replies] });
  });
}
