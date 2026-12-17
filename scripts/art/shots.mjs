/** Dashboard screenshots → the webp files the home page shows. `node scripts/art/shots.mjs <folder with the PNGs>`.
 *  Phone numbers and the account's name, company and email are pixelated before anything is written. Each place gets a zoomed
 *  part of the screen, so the words stay readable. */
import { mkdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";

const sharp = createRequire(new URL("../../agent-server/package.json", import.meta.url))("sharp");
const from = process.argv[2];
if (!from) throw new Error("give the folder that holds the screenshots");

// The account name and company under the sidebar, on every screen.
const ACCOUNT = [98, 1456, 224, 70];
/* name, source file, what to hide, then three views in source pixels as [left, top, width]:
   wide (16:10, the big showcase), close (6:5, feature blocks and phones), card (16:10, the small team cards). */
const SHOTS = [
  ["dashboard", "mencra.com_dashboard.png", [[1638, 230, 150, 34]], [384, 0, 1664], [440, 50, 1060], [450, 60, 760]],
  ["leads", "mencra.com_dashboard_leads.png", [[520, 1270, 204, 30], [520, 1537, 190, 23]], [384, 220, 1664], [416, 640, 1180], [430, 850, 830]],
  ["whatsapp", "mencra.com_dashboard_whatsapp.png", [[1106, 266, 180, 30]], [384, 0, 1664], [984, 188, 1064], [1000, 600, 1040]],
  ["keywords", "mencra.com_mr kwyword.png", [], [384, 180, 1664], [470, 340, 1000], [480, 350, 980]],
  ["article", "mencra.com_mr artical.png", [], [384, 180, 1664], [470, 340, 1000], [480, 350, 980]],
  ["images", "mencra.com_mr image.png", [], [384, 300, 1664], [476, 340, 988], [500, 370, 940]],
  ["audit", "mencra.com_dashboard_audit.png", [[644, 42, 346, 52]], [384, 0, 1664], [416, 290, 1180], [430, 310, 820]],
  ["schedule", "mencra.com_dashboard_schedule.png", [], [384, 40, 1664], [416, 300, 1100], [420, 500, 900]],
  ["connect", "mencra.com_dashboard_connect.png", [[548, 812, 290, 32], [1630, 460, 272, 32]], [384, 0, 1664], [416, 280, 1100], [416, 290, 900]],
];

mkdirSync("public/shots", { recursive: true });
for (const [name, file, own, wide, close, card] of SHOTS) {
  const source = `${from}/${file}`;
  const patches = await Promise.all([ACCOUNT, ...own].map(async ([l, t, w, h]) => {
    const tiny = await sharp(source).extract({ left: l, top: t, width: w, height: h }).resize(Math.ceil(w / 22), 2, { fit: "fill" }).png().toBuffer();
    return { input: await sharp(tiny).resize(w, h, { fit: "fill", kernel: "cubic" }).png().toBuffer(), left: l, top: t };
  }));
  const clean = await sharp(source).composite(patches).png().toBuffer();
  // `out` is the written width: null keeps the source pixels, so nothing is softened by resizing.
  for (const [view, [left, top, width], ratio, out] of [["wide", wide, 16 / 10, null], ["close", close, 6 / 5, null], ["card", card, 16 / 10, 720]]) {
    let image = sharp(clean).extract({ left, top, width, height: Math.min(1560 - top, Math.round(width / ratio)) });
    if (out) image = image.resize(out).sharpen({ sigma: 0.6 });
    const path = `public/shots/${name}-${view}.webp`;
    await image.webp({ quality: 90, effort: 6, smartSubsample: true }).toFile(path);
    console.log(path, Math.round(statSync(path).size / 1024) + " KB");
  }
  await sharp(clean).webp({ quality: 90, effort: 6, smartSubsample: true }).toFile(`public/shots/${name}-2048.webp`);
}
