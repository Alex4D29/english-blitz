// Draws the app icon (Dash on the yellow sunburst) from the game's own character: img/icon/icon-*.png.
//   python -m http.server 8765      (from the repo folder), then:   node tools/make-icon.mjs
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
const { chromium } = createRequire("C:/Users/user/warioware-tools/package.json")("playwright");
mkdirSync("img/icon", { recursive: true });
const b = await chromium.launch({ channel: "msedge", args: ["--edge-skip-compat-layer-relaunch"] });
for (const s of [180, 192, 512]) {
  const p = await b.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: s / 512 });
  await p.goto("http://localhost:8765/index.html");
  await p.evaluate(() => {
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;inset:0;z-index:999999;overflow:hidden;background:repeating-conic-gradient(from 0deg at 50% 55%, #ffd400 0 15deg, #ffb700 15deg 30deg)";
    [[-60, 150, 250], [-60, 250, 190], [-60, 350, 230]].forEach(([x, y, w]) => { // speed lines
      const l = document.createElement("div"); l.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:24px;border-radius:12px;background:#fff;border:7px solid #111`; d.appendChild(l); });
    const m = document.createElement("div"); m.style.cssText = "position:absolute;left:92px;top:46px;transform:rotate(8deg)";
    const c = window.Mascot.el(400, "blitz"); window.Mascot.mood(c, "cheer"); m.appendChild(c); d.appendChild(m);
    document.body.appendChild(d);
    const st = document.createElement("style"); st.textContent = "*{animation:none!important}"; document.head.appendChild(st);
  });
  await p.waitForTimeout(300);
  await p.screenshot({ path: `img/icon/icon-${s}.png` });
  await p.close();
}
await b.close();
