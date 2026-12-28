import sharp from "sharp";
import { supabase } from "../../supabase.js";
import { env } from "../../env.js";
import type { Brand } from "./render.js";

/** The owner's own colour and logo for generated cards (guide P7). The logo is only ever fetched from our own storage. */
export async function brandFor(tenantId: string, fallback: Brand): Promise<Brand> {
  try {
    const { data } = await supabase.from("tenant_profile").select("brand").eq("tenant_id", tenantId).maybeSingle();
    const stored = (data as any)?.brand ?? {};
    const color = /^#[0-9a-f]{6}$/i.test(String(stored.colors?.[0] ?? "")) ? String(stored.colors[0]) : fallback.color;
    const url = String(stored.logoUrl ?? "");
    let logo: Buffer | undefined;
    if (url.startsWith(`${env.SUPABASE_URL}/storage/v1/object/public/brand-assets/${tenantId}/`)) {
      const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
      if (res.ok) logo = await sharp(Buffer.from(await res.arrayBuffer())).resize(240, 120, { fit: "inside" }).png().toBuffer();
    }
    return { ...fallback, color, logo };
  } catch {
    return fallback; // a missing table or logo never blocks a picture
  }
}
