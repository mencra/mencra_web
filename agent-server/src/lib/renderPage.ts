/** A page as a browser shows it. Sites built with React, Vue and the like send an almost empty HTML file and write
 *  the text with JavaScript, so plain fetching reads nothing. Uses the Chromium already installed for the audit. */
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";

const CANDIDATES = [process.env.CHROME_PATH, "/usr/bin/chromium", "C:/Program Files/Google/Chrome/Application/chrome.exe"];

export function renderHtml(url: string): Promise<string | null> {
  const chrome = CANDIDATES.find((p) => p && existsSync(p));
  if (!chrome || !/^https?:\/\//i.test(url)) return Promise.resolve(null);
  const args = ["--headless=new", "--lang=en-US", "--accept-lang=en-US", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", "--blink-settings=imagesEnabled=false", "--virtual-time-budget=10000", "--dump-dom", url];
  return new Promise((resolve) => {
    execFile(chrome, args, { timeout: 45_000, maxBuffer: 8 * 1024 * 1024, killSignal: "SIGKILL" }, (error, stdout) => resolve(error && !stdout ? null : stdout));
  });
}
