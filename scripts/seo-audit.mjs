// SEO audit of the public pages on a running production build: page checks for every sitemap address, then Lighthouse.
// Usage: node scripts/seo-audit.mjs [base=http://localhost:3100] [--lighthouse]
import { spawn } from "node:child_process";
import { readFileSync, existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const base = process.argv.find((a) => a.startsWith("http")) ?? "http://localhost:3100";
const get = (path) => fetch(base + path, { redirect: "manual" });
const paths = [...(await (await get("/sitemap.xml")).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"');
const titles = new Map(), links = new Map(), assets = new Set();

for (const path of paths) {
  const res = await get(path);
  const html = await res.text();
  const one = (re) => decode(re.exec(html)?.[1] ?? "");
  const title = one(/<title>([^<]*)<\/title>/), desc = one(/<meta name="description" content="([^"]*)"/), canonical = one(/<link rel="canonical" href="([^"]*)"/);
  const problems = [];
  if (res.status !== 200) problems.push("status " + res.status);
  if (title.length < 15 || title.length > 65) problems.push(`title ${title.length} characters`);
  if (desc.length < 70 || desc.length > 160) problems.push(`description ${desc.length} characters`);
  if (!canonical) problems.push("no canonical");
  else if (new URL(canonical).pathname.replace(/\/$/, "") !== path.replace(/\/$/, "")) problems.push("canonical points to " + canonical);
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) problems.push(`${h1} h1 headings`);
  if (!/<meta property="og:image"/.test(html)) problems.push("no share image");
  if (/<meta name="robots" content="[^"]*noindex/.test(html)) problems.push("noindex");
  for (const img of html.match(/<img [^>]*>/g) ?? []) if (!/ alt="/.test(img)) problems.push("image without alt: " + img.slice(0, 90));
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) try { JSON.parse(json); } catch { problems.push("broken structured data"); }
  if (titles.has(title)) problems.push("same title as " + titles.get(title));
  titles.set(title, path);
  for (const [, href] of html.matchAll(/<a [^>]*href="(\/[^"#?]*)/g)) if (!links.has(href)) links.set(href, path);
  for (const [, src] of html.matchAll(/(?:src|href)="(\/(?:art|agents|brand)\/[^"]+)"/g)) assets.add(src);
  console.log((problems.length ? "FIX  " : "ok   ") + path + (problems.length ? "\n       " + problems.join("\n       ") : ""));
}
for (const [href, from] of links) { const s = (await get(href)).status; if (s >= 400) console.log(`BROKEN LINK ${href} (${s}) on ${from}`); }
for (const src of [...assets, "/robots.txt", "/llms.txt", "/favicon.ico", "/icon.svg", "/opengraph-image.png", "/brand/mencra-mark-512.png"]) { const s = (await get(src)).status; if (s !== 200) console.log(`MISSING FILE ${src} (${s})`); }
console.log(`checked ${paths.length} pages, ${links.size} links, ${assets.size} pictures`);

if (process.argv.includes("--lighthouse")) {
  const root = "agent-server/node_modules/chrome-devtools-mcp";
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  const bin = join(root, typeof pkg.bin === "string" ? pkg.bin : Object.values(pkg.bin)[0]);
  if (!existsSync(bin)) throw new Error("audit tool not installed: " + bin);
  const server = spawn(process.execPath, [bin, "--headless", "--isolated", "--no-usage-statistics"], { stdio: ["pipe", "pipe", "ignore"] });
  let buffer = "", id = 0;
  const waiting = new Map();
  server.stdout.on("data", (d) => {
    buffer += d;
    let i;
    while ((i = buffer.indexOf("\n")) >= 0) { const line = buffer.slice(0, i); buffer = buffer.slice(i + 1); try { const m = JSON.parse(line); waiting.get(m.id)?.(m); } catch { /* not a message */ } }
  });
  const rpc = (method, params) => new Promise((resolve, reject) => {
    const n = ++id;
    const t = setTimeout(() => reject(new Error("no answer from " + method)), 120000);
    waiting.set(n, (m) => { clearTimeout(t); resolve(m.result); });
    server.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: n, method, params }) + "\n");
  });
  await rpc("initialize", { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "seo-audit", version: "1" } });
  server.stdin.write(JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) + "\n");
  const call = async (name, args) => (await rpc("tools/call", { name, arguments: args })).content.map((c) => c.text ?? "").join("\n");
  const opened = await call("new_page", { url: "about:blank" });
  const pageId = Number(/^(\d+): .*\[selected\]/m.exec(opened)?.[1] ?? 1);
  for (const path of ["/", "/services/whatsapp", "/pricing"]) for (const device of ["mobile", "desktop"]) {
    const dir = mkdtempSync(join(tmpdir(), "lh-"));
    await call("navigate_page", { pageId, type: "url", url: base + path, timeout: 60000 });
    const out = await call("lighthouse_audit", { pageId, device, mode: "navigation", outputDirPath: dir });
    if (!existsSync(join(dir, "report.json"))) { console.log(path, device, out.slice(0, 300)); continue; }
    const r = JSON.parse(readFileSync(join(dir, "report.json"), "utf8"));
    console.log(`${path} ${device}: ` + Object.values(r.categories).map((c) => `${c.title} ${Math.round(c.score * 100)}`).join(", "));
    for (const c of Object.values(r.categories)) for (const ref of c.auditRefs) {
      const a = r.audits[ref.id];
      if (ref.weight > 0 && a.score !== null && a.score < 0.9) console.log(`     ${ref.id}: ${a.title} ${(a.details?.items ?? []).slice(0, 2).map((x) => x.node?.selector ?? x.url ?? "").join(" | ").slice(0, 160)}`);
    }
  }
  server.kill();
}
process.exit(0);
