/** "Website connected": a popup with falling flowers. Added straight to the page, so it stays while the screen behind
 *  it moves on to the next step. Browser only. */
const COLOURS = ["#f9a8d4", "#c4adff", "#fbcfe8", "#ffd27d", "#a7e8b5", "#93c5fd"];

export function celebrateWebsite(): void {
  if (typeof document === "undefined" || document.getElementById("mc-party")) return;
  const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const root = document.createElement("div");
  root.id = "mc-party";
  root.innerHTML = `<style>
#mc-party{position:fixed;inset:0;z-index:200;display:grid;place-items:center;padding:16px;background:rgba(12,12,24,.55);font-family:inherit;animation:mcp-fade .25s ease}
#mc-party .card{position:relative;z-index:2;width:min(400px,100%);background:#fff;color:#111118;border-radius:24px;padding:32px 26px 24px;text-align:center;box-shadow:0 30px 70px rgba(0,0,0,.35);animation:mcp-pop .5s cubic-bezier(.18,1.5,.4,1)}
#mc-party .tick{width:68px;height:68px;margin:0 auto 16px;border-radius:50%;background:#22c55e;color:#fff;display:grid;place-items:center;font-size:34px;font-weight:800;box-shadow:0 0 0 10px rgba(34,197,94,.16)}
#mc-party h2{margin:0;font-size:23px;font-weight:800;letter-spacing:-.02em;color:#111118}
#mc-party p{margin:8px 0 16px;font-size:14px;line-height:1.55;color:#5c5c68}
#mc-party ol{list-style:none;margin:0 0 20px;padding:12px 16px;text-align:left;background:#f6f5fd;border-radius:14px;font-size:13.5px;font-weight:600;line-height:2}
#mc-party button{width:100%;height:48px;border:0;border-radius:99px;background:#6a5af0;color:#fff;font:inherit;font-size:15px;font-weight:700;cursor:pointer}
#mc-party i{position:fixed;top:-30px;aspect-ratio:1;border-radius:100% 0 100% 0;pointer-events:none;z-index:1;animation:mcp-fall linear both}
@keyframes mcp-fade{from{opacity:0}}
@keyframes mcp-pop{from{opacity:0;transform:scale(.7) translateY(30px)}}
@keyframes mcp-fall{0%{transform:translate3d(0,0,0) rotate(0);opacity:0}8%{opacity:1}50%{transform:translate3d(30px,52vh,0) rotate(220deg)}100%{transform:translate3d(-20px,110vh,0) rotate(460deg)}}
</style>
<div class="card" role="dialog" aria-modal="true" aria-labelledby="mc-party-h">
  <div class="tick" aria-hidden="true">✓</div>
  <h2 id="mc-party-h">Website connected! 🎉</h2>
  <p>Please wait a little: MenCra is now reading every page of your website. Follow each step on the dashboard.</p>
  <ol><li>🔎 Reading your website</li><li>🧠 Understanding your business</li><li>📋 Auditing your website</li></ol>
  <button type="button">Continue</button>
</div>`;
  if (!calm) {
    for (let i = 0; i < 70; i++) {
      const petal = document.createElement("i");
      petal.style.cssText = `left:${(i * 37) % 100}%;width:${9 + (i % 4) * 4}px;background:${COLOURS[i % COLOURS.length]};animation-delay:${(i % 14) * 0.18}s;animation-duration:${3 + (i % 5) * 0.5}s`;
      root.appendChild(petal);
    }
  }
  const close = () => { root.remove(); document.removeEventListener("keydown", onKey); };
  const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
  root.addEventListener("click", (e) => { if (e.target === root || (e.target as HTMLElement).tagName === "BUTTON") close(); });
  document.addEventListener("keydown", onKey);
  document.body.appendChild(root);
  root.querySelector("button")?.focus();
}
