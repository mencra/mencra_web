/** Reads pages the way a browser shows them, for sites written with JavaScript.
 *
 *  Uses the same browser the audit already runs on the server (Chrome DevTools MCP, through the same guard proxy), not
 *  a second way of starting Chrome: the command-line one failed on 36 of 38 pages on the live server. ONE browser and
 *  ONE tab for the whole crawl, one page at a time, because memory on the server is tight. */
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { startGuardProxy, type GuardProxy } from "./net/proxy.js";
import { containerMemoryMb, serverArgs } from "./audit/devtools.js";

const NAVIGATE_TIMEOUT_MS = 30_000;
const TOOL_TIMEOUT_MS = 40_000;
const SETTLE_MS = 1_500;
const MEMORY_HEADROOM_MB = 300;

/** The page's HTML after its scripts ran, without scripts, styles and pictures (they are large and say nothing). */
const SNAPSHOT = `() => {
  const root = document.documentElement.cloneNode(true);
  root.querySelectorAll("script, style, noscript, svg, link[rel=stylesheet], link[rel=preload], link[rel=modulepreload]").forEach((e) => e.remove());
  return "<!doctype html>" + root.outerHTML;
}`;

export type Renderer = {
  /** The rendered HTML, or null with the reason in `lastError`. Never throws. */
  html(url: string): Promise<string | null>;
  lastError: string;
  close(): Promise<void>;
};

export function createRenderer(): Renderer {
  let started: Promise<{ client: Client; proxy: GuardProxy; pageId: number }> | null = null;
  let queue: Promise<unknown> = Promise.resolve();
  const self: Renderer = { lastError: "", html, close };

  async function start() {
    const proxy = await startGuardProxy();
    try {
      const transport = new StdioClientTransport({
        command: process.execPath,
        args: serverArgs(proxy.url),
        env: {
          ...Object.fromEntries(["PATH", "HOME", "TMPDIR", "TEMP", "TMP", "SystemRoot", "LOCALAPPDATA", "APPDATA", "USERPROFILE", "ProgramFiles", "ProgramFiles(x86)", "PROGRAMFILES"].flatMap((k) => (process.env[k] ? [[k, process.env[k]!]] : []))),
          CHROME_DEVTOOLS_MCP_NO_USAGE_STATISTICS: "1",
          CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECKS: "1",
        },
        stderr: "ignore",
      });
      const client = new Client({ name: "mencra-crawl", version: "1" });
      await client.connect(transport);
      const opened = await call(client, "new_page", { url: "about:blank" });
      return { client, proxy, pageId: Number(/^(\d+): .*\[selected\]/m.exec(opened)?.[1] ?? 1) };
    } catch (e) {
      await proxy.close().catch(() => {});
      throw e;
    }
  }

  async function call(client: Client, name: string, args: Record<string, unknown>): Promise<string> {
    const r: any = await client.callTool({ name, arguments: args }, undefined, { timeout: TOOL_TIMEOUT_MS });
    const text = (r.content ?? []).filter((c: any) => c.type === "text").map((c: any) => c.text).join("\n");
    if (r.isError) throw new Error(text.replace(/^Error:\s*/, "").slice(0, 300));
    return text;
  }

  async function one(url: string): Promise<string | null> {
    const mem = containerMemoryMb();
    if (mem && mem.limit - mem.used < MEMORY_HEADROOM_MB) throw new Error(`only ${Math.round(mem.limit - mem.used)} MB of server memory free`);
    started ??= start();
    const { client, pageId } = await started.catch((e) => { started = null; throw e; });
    const nav = await call(client, "navigate_page", { pageId, type: "url", url, timeout: NAVIGATE_TIMEOUT_MS });
    const failed = /^Unable to navigate[^:]*: (.*)$/m.exec(nav)?.[1];
    if (failed) throw new Error(failed);
    await new Promise((r) => setTimeout(r, SETTLE_MS));
    const text = await call(client, "evaluate_script", { pageId, function: SNAPSHOT, waitForStableDom: true });
    const fenced = /```json\s*\n([\s\S]*?)\n```/.exec(text)?.[1];
    const value = fenced ? JSON.parse(fenced) : null;
    return typeof value === "string" ? value : null;
  }

  function html(url: string): Promise<string | null> {
    // One page at a time: a second tab would double the memory for no gain.
    const run = queue.then(() => one(url)).catch((e: any) => { self.lastError = String(e?.message ?? e).slice(0, 200); return null; });
    queue = run;
    return run;
  }

  async function close() {
    await queue.catch(() => {});
    const s = await started?.catch(() => null);
    started = null;
    await s?.client.close().catch(() => {});
    await s?.proxy.close().catch(() => {});
  }
  return self;
}
