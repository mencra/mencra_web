/** Proof that a website belongs to whoever is connecting it, for sites that cannot take an application password or our
 *  endpoint (Shopify, Wix, Squarespace, anything else): a meta tag with a code made for this workspace, on the home page. */
import { createHmac } from "crypto";

export const META_NAME = "mencra-verification";

/** The same workspace always gets the same code, so nothing has to be stored and nobody else can produce it. */
export function verifyToken(tenantId: string, key: string): string {
  return createHmac("sha256", key).update(`site:${tenantId}`).digest("hex").slice(0, 32);
}

export function hasVerifyTag(html: string, token: string): boolean {
  const tags = html.replace(/<!--[\s\S]*?-->/g, "").match(/<meta\b[^>]*>/gi) ?? [];
  const attr = (tag: string, name: string) => new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, "i").exec(tag)?.[1] ?? "";
  return tags.some((t) => attr(t, "name").toLowerCase() === META_NAME && attr(t, "content") === token);
}

/** A redirect to another host must not count: the tag has to be on the site being claimed. */
export function sameHost(a: string, b: string): boolean {
  const host = (u: string) => new URL(u).hostname.toLowerCase().replace(/^www\./, "");
  return host(a) === host(b);
}

/** Only public host names are fetched: never an IP address or a local name. */
export function isPublicHost(url: string): boolean {
  const h = new URL(url).hostname.toLowerCase();
  return h.includes(".") && !/^[\d.]+$/.test(h) && !h.startsWith("[") && !/\.(local|internal|localhost)$/.test(h);
}
