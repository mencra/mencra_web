/** Dashboard screenshots → the webp files the home page shows. `node scripts/art/shots.mjs <folder with the PNGs>`.
 *  Phone numbers and the account's name, company and email are pixelated before anything is written. Every place shows the whole window. */
import { mkdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";

const sharp = createRequire(new URL("../../agent-server/package.json", import.meta.url))("sharp");
const from = process.argv[2];
if (!from) throw new Error("give the folder that holds the screenshots");

// The account name and company under the sidebar, on every screen.
const ACCOUNT = [98, 1456, 224, 70];
// name, source file, regions to hide [left, top, width, height]
const SHOTS = [
  ["dashboard", "mencra.com_dashboard.png", [[1638, 230, 150, 34]]],
  ["leads", "mencra.com_dashboard_leads.png", [[520, 1270, 204, 30], [520, 1537, 190, 23]]],
  ["whatsapp", "mencra.com_dashboard_whatsapp.png", [[1106, 266, 180, 30]]],
  ["keywords", "mencra.com_mr kwyword.png"],
  ["article", "mencra.com_mr artical.png"],
  ["images", "mencra.com_mr image.png"],
  ["audit", "mencra.com_dashboard_audit.png", [[644, 42, 346, 52]]],
  ["schedule", "mencra.com_dashboard_schedule.png"],
  ["connect", "mencra.com_dashboard_connect.png", [[548, 812, 290, 32], [1630, 460, 272, 32]]],
];

// Search engines read file names: keep these the same as lib/shots.ts.
const FILES = {
  dashboard: "mencra-ai-marketing-dashboard",
  leads: "mencra-ai-lead-finding",
  whatsapp: "mencra-whatsapp-ai-replies",
  keywords: "mencra-ai-keyword-research",
  article: "mencra-ai-seo-article-writer",
  images: "mencra-ai-article-images",
  audit: "mencra-website-seo-audit",
  schedule: "mencra-marketing-automation-schedule",
  connect: "mencra-integrations-whatsapp-wordpress-google",
};

mkdirSync("public/shots", { recursive: true });
for (const [name, file, own = []] of SHOTS) {
  const source = `${from}/${file}`;
  const patches = await Promise.all([ACCOUNT, ...own].map(async ([l, t, w, h]) => {
    const tiny = await sharp(source).extract({ left: l, top: t, width: w, height: h }).resize(Math.ceil(w / 22), 2, { fit: "fill" }).png().toBuffer();
    return { input: await sharp(tiny).resize(w, h, { fit: "fill", kernel: "cubic" }).png().toBuffer(), left: l, top: t };
  }));
  const clean = await sharp(source).composite(patches).png().toBuffer();
  // The whole window, in three widths, so the browser never has to shrink a big file far (which blurs text).
  for (const width of [640, 1100, 2048]) {
    let image = sharp(clean);
    if (width < 2048) image = image.resize(width).sharpen({ sigma: 0.6 });
    const path = `public/shots/${FILES[name]}-${width}.webp`;
    await image.webp({ quality: 90, effort: 6, smartSubsample: true }).toFile(path);
    console.log(path, Math.round(statSync(path).size / 1024) + " KB");
  }
}
