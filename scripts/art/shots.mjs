/** Dashboard screenshots → the webp files the home page shows. `node scripts/art/shots.mjs <folder with the PNGs>`.
 *  Phone numbers and the account's name, company and email are pixelated before anything is written. Phones get their own crop
 *  without the sidebar, so the words stay readable. */
import { mkdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";

const sharp = createRequire(new URL("../../agent-server/package.json", import.meta.url))("sharp");
const from = process.argv[2];
if (!from) throw new Error("give the folder that holds the screenshots");

const chat = [384, 1168]; // left, width: the middle column of screens that also show the assistant panel
const rest = [384, 1664];
// The account name and company under the sidebar, on every screen.
const ACCOUNT = [98, 1456, 224, 70];
// name, source file, phone crop, regions to hide [left, top, width, height]
const SHOTS = [
  ["dashboard", "mencra.com_dashboard.png", chat, [[1638, 230, 150, 34]]],
  ["leads", "mencra.com_dashboard_leads.png", rest, [[520, 1270, 204, 30], [520, 1537, 190, 23]]],
  ["whatsapp", "mencra.com_dashboard_whatsapp.png", rest, [[1106, 266, 180, 30]]],
  ["keywords", "mencra.com_mr kwyword.png", chat],
  ["article", "mencra.com_mr artical.png", chat],
  ["images", "mencra.com_mr image.png", chat],
  ["audit", "mencra.com_dashboard_audit.png", rest, [[644, 42, 346, 52]]],
  ["schedule", "mencra.com_dashboard_schedule.png", rest],
  ["connect", "mencra.com_dashboard_connect.png", rest, [[548, 812, 290, 32], [1630, 460, 272, 32]]],
];

mkdirSync("public/shots", { recursive: true });
for (const [name, file, [left, width], own = []] of SHOTS) {
  const source = `${from}/${file}`;
  const hide = [ACCOUNT, ...own];
  const patches = await Promise.all(hide.map(async ([l, t, w, h]) => {
    const tiny = await sharp(source).extract({ left: l, top: t, width: w, height: h }).resize(Math.ceil(w / 22), 2, { fit: "fill" }).png().toBuffer();
    return { input: await sharp(tiny).resize(w, h, { fit: "fill", kernel: "cubic" }).png().toBuffer(), left: l, top: t };
  }));
  const clean = await sharp(source).composite(patches).png().toBuffer();
  const phone = await sharp(clean).extract({ left, top: 0, width, height: 1560 }).png().toBuffer();
  for (const [out, input, w] of [[`${name}-2048`, clean, 2048], [`${name}-1100`, clean, 1100], [`${name}-phone`, phone, 780]]) {
    const path = `public/shots/${out}.webp`;
    await sharp(input).resize(w).webp({ quality: 82, effort: 6, smartSubsample: true }).toFile(path);
    console.log(path, Math.round(statSync(path).size / 1024) + " KB");
  }
}
