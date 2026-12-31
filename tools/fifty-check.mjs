// Which games does 💡 50/50 (js/items.js) really work in? Starts every game with every kind of content in a hidden
// browser and sees whether it asks the shared answer pickers for 3 or more answers (they drop some when Core.fewer
// is on), or checks Core.fewer itself. Writes data/fifty.js, which the frame reads to pick a game for 50/50.
// Run it again after adding games:   node tools/fifty-check.mjs     (needs: python -m http.server 8765)
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
const require = createRequire("C:/Users/user/warioware-tools/package.json");
const { webkit } = require("playwright");
const LISTS = { letter: "letters-az", phonics: "phonics-az", cvc: "cvc", hfw: "hfw" };
// They check Core.fewer, but at the slow speed there is nothing left to take away.
const NOT = ["spelling-sheep"];
// One page per kind of content (two halves each), playing game after game as a one-game Adventure level, with the
// page's timers 10 times faster, so the whole check takes about a minute.
const browser = await webkit.launch();
const out = {}, bad = [];
let games = [];
async function sweep(type, half) {
  const page = await (await browser.newContext({ viewport: { width: 900, height: 560 } })).newPage();
  await page.route(/\.(mp3|wav|webp|png|jpg|woff2?)(\?|$)/, (r) => r.abort());
  await page.addInitScript(() => {
    localStorage.setItem("wwe.char", '"blitz"'); localStorage.setItem("wwe.tutorial", "false"); localStorage.setItem("wwe.items.on", "false"); localStorage.setItem("wwe.style", '"challenge"');
    const T = window.setTimeout; window.setTimeout = (f, ms, ...a) => T(f, (ms || 0) / 10, ...a);
  });
  await page.goto(`http://localhost:8765/index.html?list=${LISTS[type]}`, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.Core && window.FrameAPI && !document.querySelector("#funBtn").disabled, null, { timeout: 60000 });
  const all = await page.evaluate(() => {
    const C = window.Core, S = window.__f = { hit: false, id: null };
    let on = false, inside = 0;
    ["choiceRows", "choiceSteps", "gapSteps"].forEach((k) => { const f = C[k]; C[k] = (p, t, R, N, ...r) => { if (on && N >= 3) S.hit = true; inside++; try { return f(p, t, R, N, ...r); } finally { inside--; } }; });
    Object.defineProperty(C, "fewer", { configurable: true, get() { if (on && !inside) S.hit = true; return on; }, set() { on = !on; if (!on) S.done = true; } }); // (set just before and just after a game starts)
    C.MICROGAMES.forEach((g) => { const f = g.start; g.start = (...a) => { S.id = g.id; return f(...a); }; });
    return C.MICROGAMES.map((g) => ({ id: g.id, types: g.contentTypes || [] }));
  });
  games = all;
  for (const g of all.filter((x) => x.types.includes(type)).filter((_, k) => k % 2 === half)) {
    try {
      await page.evaluate((id) => { Object.assign(window.__f, { hit: false, done: false, id: null }); window.FrameAPI.playLevel({ island: "jungle", level: 0, games: [id], speed: 1, boss: null, showdown: null }); }, g.id);
      await page.waitForFunction(() => window.__f.done, null, { timeout: 8000 });
      const r = await page.evaluate(() => ({ ...window.__f }));
      if (r.id !== g.id) bad.push(`${g.id} ${type}: ${r.id} started instead`);
      else if (r.hit && !NOT.includes(g.id)) (out[g.id] = out[g.id] || []).push(type);
    } catch (e) { bad.push(`${g.id} ${type}: ${String(e.message).split("\n")[0]}`); }
  }
}
await Promise.all(Object.keys(LISTS).flatMap((t) => [sweep(t, 0), sweep(t, 1)]));
await browser.close();
const ids = Object.keys(out).sort(), order = Object.keys(LISTS);
const text = `// Made by tools/fifty-check.mjs (don't edit): the games where 💡 50/50 takes wrong answers away, and with which content.\nwindow.FIFTY = {\n${ids.map((id) => `  "${id}": ${JSON.stringify(out[id].sort((a, b) => order.indexOf(a) - order.indexOf(b)))},`).join("\n")}\n};\n`;
if (!bad.length) writeFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "../data/fifty.js"), text);
console.log(`${ids.length} of ${games.length} games`, bad.length ? `NOT WRITTEN, failed:\n${bad.join("\n")}` : "written");
console.log("without:", games.map((g) => g.id).filter((id) => !out[id]).join(" "));
