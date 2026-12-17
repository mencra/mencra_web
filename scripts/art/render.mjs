// Draws the home page art into public/art/ with the local Chrome and graphics card.
// Usage: node scripts/art/render.mjs [scene ...]      (no arguments = all scenes)
import { spawn } from "node:child_process";
import { writeFileSync, readFileSync, mkdirSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "../../public/art");
mkdirSync(out, { recursive: true });
const exe = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"].find(existsSync);
const chrome = spawn(exe, ["--headless=new", "--remote-debugging-port=9334", "--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=d3d11", "--disable-gpu-watchdog", "--user-data-dir=" + join(tmpdir(), "mencra-art"), "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(2500);
const page = (await (await fetch("http://127.0.0.1:9334/json")).json()).find((t) => t.type === "page");
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const waiting = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); waiting.get(m.id)?.(m); };
const send = (method, params) => new Promise((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const run = async (expression) => {
  const m = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (m.result.exceptionDetails) throw new Error(m.result.exceptionDetails.exception.description.slice(0, 900));
  return m.result.result.value;
};
try {
  await run(readFileSync(join(here, "scene.js"), "utf8"));
  const names = process.argv.slice(2);
  for (const name of names.length ? names : ["hero", "leads", "talk", "write", "story", "audit", "pit", "balls"]) {
    const t = Date.now();
    const url = await run(`render(${JSON.stringify(name)})`);
    const buf = Buffer.from(url.split(",")[1], "base64");
    writeFileSync(join(out, `${name}.webp`), buf);
    console.log(name, Math.round(buf.length / 1024) + " KB", (Date.now() - t) / 1000 + " s");
  }
} finally {
  chrome.kill();
  process.exit(0);
}
