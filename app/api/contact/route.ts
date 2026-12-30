import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { BRAND } from "@/lib/brand";

/** The Contact page form. Saved for the owner to read; if it cannot be saved the visitor is told to email instead. */
const sent = new Map<string, number[]>();
const LIMIT = 3;

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const name = String(body?.name ?? "").trim().slice(0, 100);
  const email = String(body?.email ?? "").trim().slice(0, 200);
  const message = String(body?.message ?? "").trim().slice(0, 4000);
  if (body?.website) return NextResponse.json({ ok: true }); // a hidden field only a robot fills
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 10) {
    return NextResponse.json({ ok: false, error: "Add your name, a working email address and a message of at least 10 characters." }, { status: 400 });
  }
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const recent = (sent.get(ip) ?? []).filter((t) => Date.now() - t < 3_600_000);
  if (recent.length >= LIMIT) return NextResponse.json({ ok: false, error: `Too many messages. Please email ${BRAND.supportEmail}.` }, { status: 429 });
  sent.set(ip, [...recent, Date.now()]);
  const { error } = await createAdminClient().from("support_messages").insert({ name, email, message });
  if (error) {
    console.error("[contact]", error.message);
    return NextResponse.json({ ok: false, error: `We could not save your message. Please email ${BRAND.supportEmail}.` }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}
