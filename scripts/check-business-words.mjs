// Developer guide P29: no business, city or brand words in logic files. Comments, tests, fixtures and marketing pages are not logic.
import fs from "node:fs";
import path from "node:path";

const WORDS = /\b(ISO ?\d{4,5}|ISO certification|certify\.cx|Certify|Dubai|Abu Dhabi)\b/;
const ROOTS = ["agent-server/src/agents", "agent-server/src/lib", "agent-server/src/brain", "app/api"];
// geoFanOut.ts is a country-to-cities table: geography data that applies to every customer.
const SKIP = /(\.test\.|\.live\.|fixtures|golden|geoFanOut\.ts)/;
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, "")).replace(/(^|[^:"'`])\/\/.*$/gm, "$1");

const hits = [];
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.posix.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.tsx?$/.test(e.name) && !SKIP.test(p))
      stripComments(fs.readFileSync(p, "utf8")).split("\n").forEach((line, i) => { if (WORDS.test(line)) hits.push(`${p}:${i + 1}: ${line.trim().slice(0, 120)}`); });
  }
};
ROOTS.forEach(walk);
if (hits.length) { console.error(hits.join("\n")); console.error(`\n${hits.length} line(s) with business words.`); process.exit(1); }
console.log("No business words in logic files.");
