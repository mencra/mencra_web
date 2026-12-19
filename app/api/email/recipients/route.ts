import { good, withTenant } from "@/lib/email/api";

/** Who the Compose window can write to: this account's leads that have an email and have not opted out. */
export async function GET() {
  return withTenant(async (admin, tenantId) => {
    const { data, error } = await admin.from("leads").select("id, company, name, email, opt_out").eq("tenant_id", tenantId).not("email", "is", null).limit(1000);
    if (error) throw new Error(error.message);
    return good({
      recipients: (data ?? []).filter((l: any) => l.email && !l.opt_out).map((l: any) => ({ id: l.id, email: l.email, company: l.company || l.name || l.email })),
    });
  });
}
