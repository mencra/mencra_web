import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { readUnsubscribeToken } from "@/lib/email/unsubscribe";
import { suppress } from "@/lib/email/suppression";

/** Public: the link in the footer of every email to a lead. No sign-in — the encrypted token is the
 *  authority, and it can only do one thing: stop email to one address.
 *
 *  GET only SHOWS a button. Mail scanners open every link in a message, and unsubscribing on GET
 *  would remove people who never asked. POST does it, which is also what Gmail's own one-click
 *  "Unsubscribe" sends (RFC 8058). */

const escape = (v: string) => v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function page(status: number, title: string, body: string) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title>
<style>body{font-family:system-ui,sans-serif;background:#f6f6f9;color:#16161d;display:flex;min-height:100vh;margin:0;align-items:center;justify-content:center;padding:16px}
main{background:#fff;border:1px solid #e5e5ee;border-radius:14px;padding:28px;max-width:420px;width:100%;text-align:center}h1{font-size:20px;margin:0 0 10px}p{font-size:14px;line-height:1.6;color:#55556a;overflow-wrap:anywhere}
button{font:inherit;font-weight:600;background:#4f46e5;color:#fff;border:0;border-radius:9px;padding:11px 22px;cursor:pointer}</style></head><body><main><h1>${title}</h1>${body}</main></body></html>`;
  return new NextResponse(html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}

const invalid = () => page(400, "This link is not valid", "<p>Please reply to the email with the word “unsubscribe” instead.</p>");

export async function GET(request: NextRequest) {
  const target = readUnsubscribeToken(request.nextUrl.searchParams.get("token") ?? "");
  if (!target) return invalid();
  // No action attribute: the form posts back to this same URL, token included.
  return page(200, "Unsubscribe", `<p>Stop all emails to <b>${escape(target.email)}</b> from this sender?</p><form method="post"><button type="submit">Yes, unsubscribe me</button></form>`);
}

export async function POST(request: NextRequest) {
  const target = readUnsubscribeToken(request.nextUrl.searchParams.get("token") ?? "");
  if (!target) return invalid();
  try {
    await suppress(createAdminClient(), target.tenantId, target.email, "unsubscribe", target.leadId);
  } catch (e: any) {
    console.error("[email/unsubscribe] could not record an unsubscribe:", e?.message);
    return page(500, "Something went wrong", "<p>We could not save this just now. Please try again in a minute, or reply to the email with the word “unsubscribe”.</p>");
  }
  return page(200, "You are unsubscribed", `<p><b>${escape(target.email)}</b> will not receive any more emails from this sender.</p>`);
}
