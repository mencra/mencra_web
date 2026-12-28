import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentTenantId } from "@/lib/supabase/tenant";
import { createAdminClient } from "@/lib/supabase/admin";

const BUCKET = "brand-assets";
const MAX_BYTES = 2 * 1024 * 1024;
const NOT_READY = "Logo upload is not switched on for this server yet.";

/** The file type read from the bytes, not from what the browser claims. */
function imageType(b: Uint8Array): { ext: string; mime: string } | null {
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { ext: "png", mime: "image/png" };
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: "jpg", mime: "image/jpeg" };
  if (b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return { ext: "webp", mime: "image/webp" };
  return null;
}

/** The customer's own logo (developer guide P7): a logo only ever comes from an uploaded file. */
export async function POST(req: NextRequest) {
  const tenantId = await getCurrentTenantId(await createClient());
  if (!tenantId) return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File) || file.size > MAX_BYTES) return NextResponse.json({ ok: false, error: "Choose a PNG, JPG or WebP file up to 2 MB." }, { status: 400 });
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = imageType(bytes);
  if (!type) return NextResponse.json({ ok: false, error: "Choose a PNG, JPG or WebP file up to 2 MB." }, { status: 400 });

  const admin = createAdminClient();
  const { data: row, error: readError } = await admin.from("tenant_profile").select("brand").eq("tenant_id", tenantId).maybeSingle();
  if (readError) { console.error("[logo] read", readError.message); return NextResponse.json({ ok: false, error: NOT_READY }, { status: 503 }); }

  await admin.storage.createBucket(BUCKET, { public: true }); // an "already exists" answer is fine
  const path = `${tenantId}/logo-${Date.now()}.${type.ext}`;
  const up = await admin.storage.from(BUCKET).upload(path, bytes, { contentType: type.mime });
  if (up.error) { console.error("[logo] upload", up.error.message); return NextResponse.json({ ok: false, error: "Could not upload the logo. Try again." }, { status: 500 }); }
  const logoUrl = admin.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;

  const { error } = await admin.from("tenant_profile").upsert({ tenant_id: tenantId, brand: { ...((row as any)?.brand ?? {}), logoUrl }, updated_at: new Date().toISOString() });
  if (error) { console.error("[logo] save", error.message); return NextResponse.json({ ok: false, error: NOT_READY }, { status: 503 }); }
  return NextResponse.json({ ok: true, logoUrl });
}
