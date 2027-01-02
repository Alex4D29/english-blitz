// Play the letter tracing games with a real (wobbly) mouse, take screenshots and check they can be won.
//   node tools/trace-check.mjs <game,game,…> [--phone] [--timeout] [--speed=1] [--first=wrong: in a two-letter game, trace the wrong letter first]      (server running: see drive.mjs)
// It follows the dotted lines on screen. One browser, every game at the same time.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import path from "node:path";
const require = createRequire("C:/Users/user/warioware-tools/package.json"), { chromium } = require("playwright");
const args = process.argv.slice(2), games = args[0].split(","), phone = args.includes("--phone"), idle = args.includes("--timeout"), speed = (args.find((x) => x.startsWith("--speed=")) || "=").split("=")[1];
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "shots"), tag = phone ? "phone" : "wide";
const browser = await chromium.launch({ channel: "msedge", args: ["--edge-skip-compat-layer-relaunch", "--autoplay-policy=no-user-gesture-required"] });
await Promise.all(games.map(async (game) => {
  const ctx = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1180, height: 820 } }), page = await ctx.newPage(), logs = [], base = "http://localhost:8765/index.html";
  page.on("pageerror", (e) => logs.push("EXC " + e.message)); page.on("console", (m) => { if (m.type() === "error" && !/Failed to load/.test(m.text())) logs.push(m.text().slice(0, 200)); });
  await page.goto(base); await page.evaluate((sp) => { localStorage.clear(); localStorage.setItem("wwe.char", '"blitz"'); if (sp) localStorage.setItem("wwe.practice.speed", sp); localStorage.setItem("wwe.tutorial", "false"); localStorage.setItem("wwe.style", '"challenge"'); }, speed);
  await page.goto(`${base}?game=${game}&list=${["ant-trail", "abracadabra"].includes(game) ? "phonics-az" : game === "tattoo-shop" ? "hfw" : game === "three-legged" ? "sounds" : ["jam-toast", "word-doctor", "spell-book", "waggy-tail"].includes(game) ? "cvc" : "letters-az"}`);
  await page.evaluate(() => { // (the same buttons as drive.mjs)
    const want = [(b) => b.id === "watchNo", (b) => /JUST PLAY/.test(b.textContent), (b) => b.classList.contains("ms-go") || /LET'S GO/.test(b.textContent), (b) => b.id === "styleChalBtn", (b) => b.id === "funBtn"];
    setInterval(() => { const q = document.querySelector("#quitBtn"); if (q && q.offsetParent) return; const bs = [...document.querySelectorAll("button")].filter((b) => b.offsetParent && !b.disabled); for (const t of want) { const b = bs.find(t); if (b) { b.click(); break; } } }, 200);
  });
  await page.waitForSelector(idle ? ".trc .wk-card:not(:empty)" : ".trc .g path", { state: "attached", timeout: 10000 }).catch(async (e) => { await page.screenshot({ path: path.join(OUT, `tc-${game}-${tag}-stuck.png`) }); throw e; }); const t0 = Date.now(), shot = (n) => page.screenshot({ path: path.join(OUT, `tc-${game}-${tag}-${n}.png`) }), done = [];
  if (idle) { await page.waitForTimeout(3000); await shot("idle"); await page.waitForFunction(() => /flash|over|lose/.test(document.body.className) || !document.querySelector(".trc"), null, { timeout: 115000 }).catch(() => logs.push("no timeout seen")); await shot("timeout"); console.log(game, "speed", await page.evaluate(() => (window.FrameAPI && window.FrameAPI.state || {}).speed), "timeout at", Date.now() - t0, logs.join(" | ") || "no errors"); return; }
  for (let i = 0; i < 3; i++) {
    await page.waitForSelector(".trc .dh-go", { state: "attached", timeout: 9000 }).catch(() => logs.push(`letter ${i}: never ready`)); if (!i) await page.waitForTimeout(300); // (the screen is still sliding in: a person is never that quick)
    const read = async () => { const q = await page.evaluate(() => { const s = document.querySelector(".trc .wk-stage"), r = s.getBoundingClientRect(), p = document.querySelector(".trc .g path"); return { key: document.querySelector(".trc .wk-card").dataset.key, st: p.getAttribute("d").split("M").filter(Boolean).map((l) => l.split("L").map((q) => { const [x, y] = q.split(" ").map(Number); return [x + r.left + s.clientLeft, y + r.top + s.clientTop]; })) }; }), N = await page.evaluate((key) => window.Core.letterShapes[key].length, q.key); q.no = q.st.slice(N); q.st = q.st.slice(0, N); return q; }; // (two letters: the right one's lines come first)
    let L = await read(); if (!i) await shot("start");
    if (!i && args.includes("--first=wrong") && L.no.length) { for (const st of L.no) { if (!(await page.$(".trc .dh-go"))) break; await page.mouse.move(...st[0]); await page.mouse.down(); for (const p of st) await page.mouse.move(...p); await page.mouse.up(); } for (const w of [450, 500, 900, 900]) { await page.waitForTimeout(w); await shot(`wrong-${done.w = (done.w || 0) + 1}`); } await page.waitForSelector(".trc .dh-go", { state: "attached", timeout: 9000 }); await page.waitForTimeout(300); L = await read(); await shot("after"); }
    for (const [j, st] of L.st.entries()) {
      const pts = i === 1 ? st.slice().reverse() : st, wob = () => (Math.random() - 0.5) * 16; // (the second letter is drawn backwards: that must count too)
      await page.mouse.move(pts[0][0], pts[0][1]); await page.mouse.down(); for (const [n, p] of pts.entries()) if (n % 2 === 0 || n === pts.length - 1) await page.mouse.move(p[0] + wob(), p[1] + wob(), { steps: 2 }); if (!i && !j) await shot("draw"); await page.mouse.up();
    }
    const ok = await page.evaluate((k) => document.querySelectorAll(".trc .wk-pip.on").length === k, i + 1); done.push(L.key + (ok ? "" : "(NOT DONE)"));
    for (const w of i ? [900, 700] : [500, 500, 500, 500]) { await page.waitForTimeout(w); if (i !== 1) await shot(`pay${i}-${w}-${Math.round((Date.now() - t0) / 100)}`.replace(/-\d+$/, "") + `-${done.n = (done.n || 0) + 1}`); }
  }
  const won = await page.waitForFunction(() => /win/.test(document.body.className) || !document.querySelector(".trc"), null, { timeout: 12000 }).then(() => true, () => false);
  console.log(game, tag, done.join(" "), "ended:", won, "body:", await page.evaluate(() => document.body.className), `${Date.now() - t0}ms`, logs.join(" | ") || "no errors");
}));
await browser.close();
