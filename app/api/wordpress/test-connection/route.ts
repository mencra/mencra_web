import { NextResponse } from "next/server";

/** Calls the WordPress REST API's /users/me with the given Application Password.
 *  Runs server-side to avoid the browser CORS wall most WP sites have. */
export async function POST(request: Request) {
  const { siteUrl, username, appPassword } = await request.json();

  if (!siteUrl || !username || !appPassword) {
    return NextResponse.json({ ok: false, error: "Site URL, username and application password are all required." }, { status: 400 });
  }

  const base = siteUrl.trim().replace(/\/+$/, "");
  const auth = Buffer.from(`${username}:${appPassword}`).toString("base64");

  try {
    const res = await fetch(`${base}/wp-json/wp/v2/users/me`, {
      headers: { Authorization: `Basic ${auth}` },
      cache: "no-store",
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      return NextResponse.json({ ok: false, error: `WordPress rejected it (${res.status}). Check the username and application password.`, detail }, { status: 200 });
    }

    const user = await res.json();
    return NextResponse.json({ ok: true, name: user.name ?? username });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: `Could not reach the site. Check the URL (${e.message ?? "network error"}).` }, { status: 200 });
  }
}
