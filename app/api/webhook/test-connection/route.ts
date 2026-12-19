import { NextResponse } from "next/server";
import { generateWebhookSecret, signPayload } from "@/lib/webhook";

/** Sends a signed ping to the client's own endpoint (their Next.js/custom site) and
 *  checks for a 2xx back. No credentials collected — just their URL. */
export async function POST(request: Request) {
  const { url } = await request.json();
  if (!url || !/^https?:\/\//.test(url)) {
    return NextResponse.json({ ok: false, error: "Enter a valid URL (starting with https://)." }, { status: 400 });
  }

  const secret = generateWebhookSecret();
  const body = JSON.stringify({ type: "ping", sentAt: new Date().toISOString() });
  const signature = signPayload(secret, body);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-MenCra-Signature": signature, "X-MrLxwa-Signature": signature },
      body,
      cache: "no-store",
    });
    if (!res.ok) {
      return NextResponse.json({ ok: false, error: `Your endpoint returned ${res.status}; 200 was expected.` });
    }
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: `Could not reach the endpoint (${e.message ?? "network error"}). Check the URL; it must be public (localhost will not work).` });
  }
}
