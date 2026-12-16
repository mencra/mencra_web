import { NextRequest } from "next/server";
import { bad, good, isUuid, withTenant } from "@/lib/email/api";
import { loadAutoGroups, manualMembers } from "@/lib/email/campaigns";
import { oneLine } from "@/lib/email/mime";

/** Groups: the automatic ones read from the leads, and the owner's hand-picked ones.
 *  GET also searches leads (?q=) for the picker. */

export async function GET(request: NextRequest) {
  return withTenant(async (admin, tenantId) => {
    const q = request.nextUrl.searchParams.get("q");
    if (q !== null) {
      const term = q.replace(/[^\p{L}\p{N} @._-]/gu, "").trim().slice(0, 60);
      let query = admin.from("leads").select("id, company, name, email, city").eq("tenant_id", tenantId).eq("opt_out", false).not("email", "is", null);
      if (term) query = query.or(`company.ilike.%${term}%,email.ilike.%${term}%,city.ilike.%${term}%`);
      const { data, error } = await query.order("created_at", { ascending: false }).limit(30);
      if (error) throw new Error(error.message);
      return good({ leads: data ?? [] });
    }
    const [auto, rows, members] = await Promise.all([
      loadAutoGroups(admin, tenantId),
      admin.from("email_groups").select("id, name").eq("tenant_id", tenantId).order("created_at"),
      manualMembers(admin, tenantId),
    ]);
    if (rows.error) throw new Error(rows.error.message);
    return good({ auto, manual: (rows.data ?? []).map((g: any) => ({ id: g.id, name: g.name, count: members.get(g.id)?.size ?? 0 })) });
  });
}

/** { name } creates a group; { groupId, add: [leadId] } puts leads in it. */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  return withTenant(async (admin, tenantId) => {
    if (body?.groupId) {
      if (!isUuid(body.groupId)) return bad("Group nahi mila.");
      const own = await admin.from("email_groups").select("id").eq("id", body.groupId).eq("tenant_id", tenantId).maybeSingle();
      if (!own.data) return bad("Group nahi mila.", 404);
      const ids = (Array.isArray(body.add) ? body.add : []).filter(isUuid).slice(0, 500);
      // Only this workspace's own leads can be put in a group.
      const mine = await admin.from("leads").select("id").eq("tenant_id", tenantId).in("id", ids);
      if (mine.error) throw new Error(mine.error.message);
      const rows = (mine.data ?? []).map((l: any) => ({ group_id: body.groupId, lead_id: l.id, tenant_id: tenantId }));
      if (rows.length) {
        const { error } = await admin.from("email_group_members").upsert(rows, { onConflict: "group_id,lead_id", ignoreDuplicates: true });
        if (error) throw new Error(error.message);
      }
      return good({ added: rows.length });
    }
    const name = oneLine(String(body?.name ?? "")).slice(0, 60);
    if (!name) return bad("Group ka naam likhein.");
    const { data, error } = await admin.from("email_groups").insert({ tenant_id: tenantId, name }).select("id").single();
    if (error) throw new Error(error.message);
    return good({ id: data.id });
  });
}

export async function DELETE(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  return withTenant(async (admin, tenantId) => {
    if (!isUuid(id)) return bad("Group nahi mila.");
    const { error } = await admin.from("email_groups").delete().eq("id", id).eq("tenant_id", tenantId);
    if (error) throw new Error(error.message);
    return good();
  });
}
