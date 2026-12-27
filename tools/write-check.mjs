// Play a freehand writing game with a real mouse, writing each letter from Core.letterShapes with wobbles; screenshots in tools/shots.
//   node tools/write-check.mjs <game> [--phone] [--first=wrong|scribble|nothing]     (what to do for the first letter)
import { createRequire } from "node:module"; import { fileURLToPath } from "node:url"; import path from "node:path";
const { chromium } = createRequire("C:/Users/user/warioware-tools/package.json")("playwright"), args = process.argv.slice(2), game = args[0], phone = args.includes("--phone"), first = (args.find((x) => x.startsWith("--first=")) || "=right").split("=")[1];
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "shots"), tag = `${game}-${phone ? "phone" : "wide"}-${first}`, base = "http://localhost:8765/index.html", logs = [];
const browser = await chromium.launch({ channel: "msedge" }), page = await (await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1180, height: 820 } })).newPage();
page.on("pageerror", (e) => logs.push("EXC " + e.message)); page.on("console", (m) => { if (m.type() === "error" && !/Failed to load/.test(m.text())) logs.push(m.text().slice(0, 200)); });
await page.goto(base); await page.evaluate(() => { localStorage.clear(); localStorage.setItem("wwe.char", '"blitz"'); localStorage.setItem("wwe.tutorial", "false"); }); await page.goto(`${base}?game=${game}&list=letters-az`);
await page.evaluate(() => { const want = [(b) => b.id === "watchNo", (b) => /JUST PLAY/.test(b.textContent), (b) => b.classList.contains("ms-go") || /LET'S GO/.test(b.textContent), (b) => b.id === "styleChalBtn", (b) => b.id === "funBtn"]; setInterval(() => { const q = document.querySelector("#quitBtn"); if (q && q.offsetParent) return; const bs = [...document.querySelectorAll("button")].filter((b) => b.offsetParent && !b.disabled); for (const t of want) { const b = bs.find(t); if (b) { b.click(); break; } } }, 200); });
await page.waitForSelector(".trc .wk-card:not(:empty)", { timeout: 10000 }); const t0 = Date.now(); let shots = 0; const shot = () => page.screenshot({ path: path.join(OUT, `wc-${tag}-${++shots}.png`) });
const pips = () => page.evaluate(() => document.querySelectorAll(".trc .wk-pip.on").length), key = () => page.evaluate(() => document.querySelector(".trc .wk-card").textContent);
async function write(k, wob) { // written in the middle of the paper, 60% of its height
  const q = await page.evaluate((c) => { const r = (document.querySelector(".mmk-paper") || document.querySelector(".trc .wk-stage")).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.5, s: Math.min(r.width, r.height) * 0.0062, st: window.Core.letterShapes[c] }; }, k);
  for (const st of q.st) { const P = st.map(([x, y]) => [q.x + (x - 50) * q.s + (Math.random() - 0.5) * wob, q.y + (y - 55) * q.s + (Math.random() - 0.5) * wob]); await page.mouse.move(...P[0]); await page.mouse.down(); for (const p of P) await page.mouse.move(...p, { steps: 4 }); await page.mouse.up(); await page.waitForTimeout(120); }
}
const LOOK = { b: "d", d: "b", p: "q", q: "p", M: "W", W: "M" }, log = [];
for (let i = 0; i < 3; i++) {
  await page.waitForTimeout(i ? 700 : 1100); const k = await key(), how = i ? "right" : first; log.push(`${k}:${how}`); if (!i) await shot();
  if (how === "right") { await write(k, 9); await shot(); } else if (how === "wrong") { await write(LOOK[k] || (k === "S" || k === "s" ? "X" : "S"), 4); await shot(); } else if (how === "scribble") { const b = await page.locator(".trc .wk-stage").boundingBox(); await page.mouse.move(b.x + b.width * 0.4, b.y + b.height * 0.4); await page.mouse.down(); for (let j = 0; j < 14; j++) await page.mouse.move(b.x + b.width * (0.38 + Math.random() * 0.24), b.y + b.height * (0.25 + Math.random() * 0.4), { steps: 3 }); await page.mouse.up(); }
  const until = Date.now() + 15000; let helped = false;
  while ((await pips()) <= i && Date.now() < until) { await page.waitForTimeout(250); if (how === "wrong" && shots < 4) { await page.waitForTimeout(1500); await shot(); }
    const d = await page.evaluate(() => { const p = document.querySelector(".trc .g > path, .trc .g > g + path"), s = document.querySelector(".trc .wk-stage"), r = s.getBoundingClientRect(); return p && document.querySelector(".trc-mark") ? p.getAttribute("d").split("M").filter(Boolean).map((l) => l.split("L").map((q) => { const [x, y] = q.split(" ").map(Number); return [x + r.left + s.clientLeft, y + r.top + s.clientTop]; })) : null; });
    if (d && !helped) { helped = true; log.push("dots came"); await page.waitForTimeout(500); await shot(); for (const st of d) { await page.mouse.move(...st[0]); await page.mouse.down(); for (const p of st) await page.mouse.move(...p); await page.mouse.up(); } } }
  if ((await pips()) <= i) logs.push(`letter ${k} never finished`); await page.waitForTimeout(900); await shot(); await page.waitForTimeout(i === 2 ? 1900 : 1000); if (i === 2) await shot();
}
const gone = await page.waitForFunction(() => !document.querySelector(".trc"), null, { timeout: 6000 }).then(() => true, () => false);
console.log(tag, log.join(" "), "ended:", gone, `${Date.now() - t0}ms`, logs.join(" | ") || "no errors"); await browser.close();
