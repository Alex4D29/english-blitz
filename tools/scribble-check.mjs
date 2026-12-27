// How good is the freehand checker (js/scribble.js)? Fakes wobbly children's letters (tilted, stretched, shaky, lines that miss
// each other or stop short) and counts what it says.   node tools/scribble-check.mjs [how many each, default 40] [neat | normal | messy | very | missing | size | other: only that part]
import { readFileSync } from "node:fs"; 
const root = new URL("../", import.meta.url), core = readFileSync(new URL("js/core.js", root), "utf8"), win = {};
const a = core.indexOf("  function arc("), b = core.indexOf("  };", core.indexOf("const LETTER_SHAPES")) + 4;
win.Core = { letterShapes: new Function(`${core.slice(a, b)}; return LETTER_SHAPES;`)() }; new Function("window", readFileSync(new URL("js/scribble.js", root), "utf8"))(win);
const { Core, Scribble } = win, M = Number(process.argv[2]) || 40; let seed = 7; const R = () => ((seed = (seed * 48271) % 2147483647) / 2147483647), r = (v) => (R() - 0.5) * 2 * v;
// mess: 0 neat … 1 very messy
function child(key, mess) {
  const an = r(0.24) * mess, sh = r(0.25) * mess, sx = 1 + r(0.32) * mess, sy = 1 + r(0.22) * mess;
  return Core.letterShapes[key].map((st) => {
    const P = []; st.forEach((p, i) => { if (!i) return P.push(p); const q = st[i - 1], n = Math.max(1, Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / 5)); for (let j = 1; j <= n; j++) P.push([q[0] + (p[0] - q[0]) * j / n, q[1] + (p[1] - q[1]) * j / n]); });
    let S = P; for (let k = 0; k < Math.round(4 * mess); k++) S = S.map((p, i) => (i && i < S.length - 1 ? [(S[i - 1][0] + p[0] + S[i + 1][0]) / 3, (S[i - 1][1] + p[1] + S[i + 1][1]) / 3] : p)); // round corners
    const ox = r(7) * mess, oy = r(7) * mess, w = [1, 2, 3].map((f) => [r(5) * mess, r(5) * mess, f * (0.8 + R()), R() * 6]), cut = P.length > 8 ? Math.floor(R() * 0.12 * mess * P.length) : 0; S = S.slice(0, S.length - cut);
    return S.map(([x, y], i) => { const t = i / Math.max(1, S.length - 1) * 4; w.forEach(([ax, ay, f, p]) => { x += ax * Math.sin(t * f + p); y += ay * Math.cos(t * f + p); }); x = (x + ox + r(1.2) * mess - 50) * sx; y = (y + oy + r(1.2) * mess - 50) * sy; x += y * sh; return [x * Math.cos(an) - y * Math.sin(an), x * Math.sin(an) + y * Math.cos(an)]; });
  });
}
const keys = Object.keys(Core.letterShapes), pc = (n, t) => `${(100 * n / t).toFixed(1)}%`, t0 = Date.now();
const part = process.argv[3];
for (const [name, mess] of [["neat", 0.3], ["normal", 0.7], ["messy", 1], ["very", 1.35]]) {
  if (part && part !== name) continue;
  const c = { yes: 0, unsure: 0, other: 0 }, bad = {}, low = {}, mix = {}; keys.forEach((k) => { let y = 0; for (let i = 0; i < M; i++) { const v = Scribble.check(child(k, mess), k); c[v.say]++; if (v.say === "yes") y++; else if (part) (mix[k] = mix[k] || {})[v.other] = (mix[k][v.other] || 0) + 1; if (v.say === "other") bad[`${k}>${v.other}`] = (bad[`${k}>${v.other}`] || 0) + 1; } if (y < M * 0.75) low[k] = pc(y, M); }); const t = keys.length * M;
  console.log(`RIGHT letter, ${name}: yes ${pc(c.yes, t)}  dots ${pc(c.unsure, t)}  CALLED WRONG ${pc(c.other, t)}`, JSON.stringify(bad), "weak:", JSON.stringify(low), part ? "looked more like: " + Object.keys(low).map((k) => `${k}:${JSON.stringify(mix[k])}`).join(" ") : "");
}
if (!part || part === "missing") { // one line left out (an A with no bar): how often does it still pass?
  const out = []; for (const k of keys) { const L = Core.letterShapes[k]; if (L.length < 2) continue; L.forEach((_, j) => { let y = 0; for (let i = 0; i < M; i++) if (Scribble.check(child(k, 0.7).filter((_, q) => q !== j), k).say === "yes") y++; if (y) out.push(`${k} without line ${j + 1}: ${pc(y, M)}`); }); } console.log("A LINE MISSING, still passes:", out.join(", ") || "never");
}
if (!part || part === "size") { // the size matters: is the asked size kept, and is the other size spotted? (and with `either`, both pass)
  const D = "abdefghmnqrt".split(""), t = {}; for (const k of [...D, ...D.map((q) => q.toUpperCase())]) { const o = k === k.toLowerCase() ? k.toUpperCase() : k.toLowerCase(); let ok = 0, no = 0, hit = 0, slip = 0, both = 0; for (let i = 0; i < M; i++) { const v = Scribble.sized(child(k, 0.7), k); if (v.say === "yes") ok++; if (v.say === "other") no++; const w = Scribble.sized(child(o, 0.7), k); if (w.say === "other" && w.other === o) hit++; if (w.say === "yes") slip++; if (Scribble.either(child(o, 0.7), k).say === "yes") both++; } t[k] = [ok, no, hit, slip, both]; }
  const sum = (i) => pc(Object.values(t).reduce((q, v) => q + v[i], 0), Object.keys(t).length * M), worst = (i, f) => Object.keys(t).filter((k) => f(t[k][i] / M)).map((k) => `${k} ${pc(t[k][i], M)}`).join(", "); console.log(`SIZE MATTERS: right size yes ${sum(0)}, called the wrong size/letter ${sum(1)} (${worst(1, (v) => v > 0)}); wrong size spotted ${sum(2)}, let through ${sum(3)} (${worst(3, (v) => v > 0.1)}); either size: yes ${sum(4)}`);
}
if (part && part !== "other") process.exit();
console.log("DIFFERENT letter drawn (asked > drawn), messiness 0.7:"); const ask = "bd db bp pb pq qp hn nh uv vu un nu mn nm ao oa ec ce gq qg ft tf ij MW WM EF FE OQ QO CG GC PR RP BD DB VY YV LI KX FP PF rf fr nD Ll LI xK aQ ad aq da AH HA aA Aa bB gG eE rR dD Oa Sz".split(" ");
console.log(ask.map(([k, dr]) => { const c = { yes: 0, unsure: 0, other: 0 }; for (let i = 0; i < M; i++) c[Scribble.check(child(dr, 0.7), k).say]++; return `${k}>${dr} yes ${pc(c.yes, M)} sure-wrong ${pc(c.other, M)}`; }).filter((l) => !/yes 0.0%/.test(l)).join("\n") || "none ever accepted");
const s = { yes: 0, unsure: 0, other: 0 }; for (let i = 0; i < 300; i++) { const pts = []; let x = 0, y = 0; for (let j = 0; j < 60; j++) { x = Math.max(-60, Math.min(60, x + r(30))); y = Math.max(-60, Math.min(60, y + r(30))); pts.push([x, y]); } s[Scribble.check([pts], keys[i % keys.length]).say]++; } console.log("scribbles:", JSON.stringify(s), `${Date.now() - t0} ms`);
