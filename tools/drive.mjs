// Play one microgame in a hidden browser, take screenshots and report errors (for Claude's testing).
//
//   node tools/drive.mjs <game> [list] [watch|play] [ms,ms,...] [options]
//
//   list      letters-az | phonics-az | cvc | hfw | sounds | vocab   (default cvc)
//   watch     runs the game's tutorial (WATCH FIRST); play = JUST PLAY  (default watch)
//   ms        when to take screenshots, counted from when the game appears  (default 3000)
//   --ipad    use WebKit (Safari's engine) as an iPad: touch, 1024x768 landscape
//   --phone   WebKit as an iPhone: touch, 390x844 portrait
//   --size=WxH  window size for Edge (default 900x560)
//   --act=MS:JS  run some JavaScript in the page at MS (repeatable), e.g. tap a wrong answer
//   --query=a=b  extra URL params
//
// Needs the local server running:  python -m http.server 8765   (from the repo folder)
// and Playwright, installed OUTSIDE the repo in C:\Users\user\warioware-tools (npm install playwright;
// npx playwright install webkit). Edge comes with Windows. Screenshots go to tools/shots/ (not uploaded).
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
const require = createRequire("C:/Users/user/warioware-tools/package.json");
const { chromium, webkit, devices } = require("playwright");

const args = process.argv.slice(2);
const pos = args.filter((a) => !a.startsWith("--"));
const opt = (k) => { const a = args.find((x) => x === `--${k}` || x.startsWith(`--${k}=`)); return a ? (a.split("=").slice(1).join("=") || true) : null; };
const [game, list = "cvc", mode = "watch", times = "3000"] = pos;
if (!game) { console.log("usage: node tools/drive.mjs <game> [list] [watch|play] [ms,ms] [--ipad|--phone] [--act=MS:JS]"); process.exit(1); }
const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, "shots");
mkdirSync(OUT, { recursive: true });
const engine = opt("ipad") ? "ipad" : opt("phone") ? "phone" : "edge";
const acts = args.filter((a) => a.startsWith("--act=")).map((a) => { const s = a.slice(6), i = s.indexOf(":"); return [Number(s.slice(0, i)), s.slice(i + 1)]; });

let browser, context;
if (engine === "edge") {
  const [w, h] = String(opt("size") || "900x560").split("x").map(Number);
  // (the flag: Edge 159 otherwise restarts itself on launch, and Playwright 1.49 loses it)
  browser = await chromium.launch({ channel: "msedge", args: ["--edge-skip-compat-layer-relaunch", "--autoplay-policy=no-user-gesture-required"] });
  context = await browser.newContext({ viewport: { width: w, height: h } });
} else {
  browser = await webkit.launch();
  const dev = engine === "ipad" ? { ...devices["iPad (gen 7) landscape"], viewport: { width: 1024, height: 768 } } : devices["iPhone 13"];
  context = await browser.newContext(dev);
}
const page = await context.newPage();
const logs = [];
page.on("pageerror", (e) => logs.push("EXC " + String(e.message).slice(0, 300)));
page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/Failed to load resource/.test(m.text())) logs.push(m.type() + " " + m.text().slice(0, 300)); });
page.on("response", (r) => { if (r.status() >= 400) logs.push(`${r.status()} ${r.url().replace("http://localhost:8765/", "")}`); });

const base = "http://localhost:8765/index.html";
await page.goto(base);
await page.evaluate((watch) => { localStorage.clear(); localStorage.setItem("wwe.char", JSON.stringify("blitz")); localStorage.setItem("wwe.tutorial", watch ? "true" : "false"); }, mode === "watch");
const q = opt("query");
await page.goto(`${base}?game=${game}&list=${list}${q ? "&" + q : ""}`);
// click through the pickers (WATCH FIRST / JUST PLAY, LET'S GO…)
await page.evaluate((want) => {
  const pick = [(b) => (want === "watch" ? b.id === "watchYes" : b.id === "watchNo"), (b) => /JUST PLAY/.test(b.textContent) && want !== "watch",
    (b) => b.classList.contains("ms-go") || /LET'S GO/.test(b.textContent), (b) => b.id === "styleChalBtn", (b) => b.id === "funBtn"];
  setInterval(() => {
    const qb = document.querySelector("#quitBtn"); if (qb && qb.offsetParent) return;
    const bs = [...document.querySelectorAll("button")].filter((b) => b.offsetParent && !b.disabled);
    for (const t of pick) { const b = bs.find(t); if (b) { b.click(); break; } }
  }, 200);
}, mode);
let t0 = 0;
try { await page.waitForFunction(() => (document.querySelector("#game") || {}).childElementCount > 0, null, { timeout: 15000 }); t0 = Date.now(); }
catch (e) { logs.push("game never started"); t0 = Date.now(); }

const steps = [...times.split(",").map((m) => [Number(m), null]), ...acts].sort((a, b) => a[0] - b[0]);
for (const [ms, act] of steps) {
  const wait = t0 + ms - Date.now(); if (wait > 0) await page.waitForTimeout(wait);
  if (act) { console.log(ms, "act", JSON.stringify(await page.evaluate(act).catch((e) => "ERR " + e.message))); continue; }
  const f = path.join(OUT, `${game}-${list}-${mode}-${engine}-${ms}.png`);
  await page.screenshot({ path: f });
  const st = await page.evaluate(() => document.body.className + " | results:" + !(document.querySelector("#results") || {}).hidden);
  console.log(ms, f, st);
}
console.log(logs.filter((l) => !/speech|not-allowed|interrupted|favicon|AudioContext/i.test(l)).join("\n") || "no errors");
await browser.close();
