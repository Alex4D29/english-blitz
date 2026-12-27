// SCRIBBLE (2026-12-27): "is this close enough to the letter I asked for?", for the freehand writing games.
//   Scribble.check(strokes, key) → { say: "yes" | "unsure" | "other", other, d, o }     strokes: [[[x, y], …], …], any size, any place
// "yes": good enough. "other": SURE it's a different letter (b for d). Anything else is "unsure", which is never "wrong": the
// game fades the dotted letter in. Size and place don't matter (so c / C pass for each other), nor do the order and direction
// of the lines. How: the drawing and each letter become 48 dots spread along their lines, in a box of size 1; the score is how
// far each dot (and the way its line runs) is from the nearest one in the other. Tune it with: node tools/scribble-check.mjs
(function () {
  const N = 48, TURN = 0.16;
  const TUNE = { near: 0.115, yes: 0.16, clear: 0.225, other: 0.085, sure: 0.58, far: 0.115 }, TILT = [-0.24, -0.12, 0.12, 0.24];
  // Other ways to write a letter (same 100 box as Core.letterShapes)
  const MORE = {
    I: [[[50, 0], [50, 100]]], l: [[[50, 0], [50, 85], [58, 98], [70, 98]]], i: [[[50, 40], [50, 100]], [[50, 18], [50, 22]]], j: [[[58, 40], [58, 120], [50, 136], [34, 138], [22, 128]], [[58, 18], [58, 22]]],
    J: [[[68, 0], [68, 70], [62, 90], [46, 98], [28, 92], [20, 72]]], M: [[[14, 100], [14, 0], [50, 100], [86, 0], [86, 100]]],
    G: [[[88, 18], [60, 0], [28, 10], [13, 50], [28, 90], [60, 100], [88, 82], [90, 55], [60, 55]]], t: [[[48, 5], [48, 100]], [[24, 38], [72, 38]]], y: [[[22, 40], [24, 66], [38, 80], [58, 78], [74, 62]], [[76, 40], [74, 118], [58, 138], [34, 134]]],
    q: [[[74, 48], [48, 40], [24, 54], [22, 82], [42, 100], [66, 94], [75, 76]], [[76, 40], [76, 138], [90, 126]]], u: [[[22, 40], [22, 74], [34, 96], [56, 98], [74, 78], [74, 40]]], W: [[[5, 0], [18, 90], [32, 98], [48, 80], [50, 40], [52, 80], [68, 98], [82, 90], [95, 0]]],
    f: [[[70, 8], [56, 2], [46, 14], [46, 100]], [[28, 48], [68, 48]]], r: [[[26, 40], [26, 100]], [[26, 62], [40, 44], [62, 42]]], Q: [[[50, 0], [20, 14], [8, 50], [20, 86], [50, 100], [80, 86], [92, 50], [80, 14], [50, 0]], [[66, 74], [96, 104]]], Y: [[[50, 50], [10, 0]], [[90, 0], [36, 100]]],
    E: [[[80, 4], [40, 0], [22, 14], [26, 40], [56, 48], [24, 58], [18, 84], [40, 100], [82, 96]]], a: [[[72, 48], [48, 40], [22, 54], [20, 82], [40, 100], [64, 92], [72, 70]], [[73, 40], [73, 92], [86, 100]]],
  };
  // Letters that are the same drawing when size doesn't count: never told apart
  const TWINS = ["cC", "oO", "sS", "vV", "wW", "xX", "zZ", "kK", "pP", "uU", "yY", "jJ", "lI", "iI", "il", "iJ", "mM", "tT", "fF", "nN"].reduce((m, [a, b]) => { (m[a] = m[a] || new Set()).add(b); (m[b] = m[b] || new Set()).add(a); return m; }, {});

  // Asked for the first, a messy one can look like these, but nobody writes them by mistake: don't hold it against the child
  const NEVER = { a: "QDgdqb", r: "fyKp", n: "DpqOMA", m: "DgqNaw", F: "pq", E: "GSfBI", K: "Xxf", k: "Xf", x: "KkWY", X: "Kk", L: "l", T: "YJ", A: "RH" };

  // 48 dots spread evenly along the lines, each with the way its line runs (0..π), in a box of size 1
  function cloud(strokes) {
    const st = strokes.filter((s) => s.length).map((s) => (s.length === 1 ? [s[0], [s[0][0] + 0.01, s[0][1]]] : s)), len = (s) => s.slice(1).reduce((t, p, i) => t + Math.hypot(p[0] - s[i][0], p[1] - s[i][1]), 0);
    const total = st.reduce((t, s) => t + len(s), 0); if (!st.length || total < 1e-6) return null;
    const pts = [], step = total / N; let carry = step / 2;
    st.forEach((s) => { for (let i = 1; i < s.length; i++) { const [x0, y0] = s[i - 1], dx = s[i][0] - x0, dy = s[i][1] - y0, l = Math.hypot(dx, dy); if (!l) continue; const a = Math.atan2(dy, dx); while (carry <= l) { pts.push([x0 + dx * carry / l, y0 + dy * carry / l, a]); carry += step; } carry -= l; } });
    const all = st.flat(), x = all.map((p) => p[0]), y = all.map((p) => p[1]), x0 = Math.min(...x), y0 = Math.min(...y), w = Math.max(...x) - x0, h = Math.max(...y) - y0; return { pts, x0, y0, w, h };
  }
  // Into the box: `sx`, `sy` say how much to stretch
  const boxed = (c, sx, sy) => c.pts.map(([x, y, a]) => [(x - c.x0 - c.w / 2) * sx, (y - c.y0 - c.h / 2) * sy, ...unit(Math.cos(a) * sx, Math.sin(a) * sy)]);
  const unit = (x, y) => { const l = Math.sqrt(x * x + y * y) || 1; return [x / l, y / l]; };
  function one(A, B) { let sum = 0; const each = A.map((p) => { let m = 9; for (let i = 0; i < B.length; i++) { const q = B[i], x = p[0] - q[0], y = p[1] - q[1], d2 = x * x + y * y; if (d2 >= m * m) continue; const t = Math.sqrt(d2) + TURN * Math.abs(p[2] * q[3] - p[3] * q[2]); if (t < m) m = t; } sum += m; return m; }); each.sort((a, b) => a - b); return sum / A.length * 0.65 + each[Math.floor(each.length * 0.9)] * 0.35; } // (the worst tenth counts extra: a missing line)
  function dist(c, t) {
    const fit = (sx, sy) => { const A = boxed(c, sx, sy); const v = one(A, t.box); return v > 0.34 ? v : Math.max(v, one(t.box, A)); }, s = 1 / Math.max(c.w, c.h);
    let best = fit(s, s); if (best > 0.34) return best; // A fat or a thin letter is still that letter: stretch it to fit too, but not too far
    if (c.w > 0.12 * c.h && t.w > 0.12 && c.h > 0.12 * c.w) { const sx = t.w / c.w, sy = t.h / c.h, r = Math.max(sx / sy, sy / sx); if (r < 2) best = Math.min(best, fit(sx, sy) + (r - 1) * 0.02); }
    return best;
  }
  let T = null;
  function letters() {
    if (T) return T; T = [];
    const add = (key, strokes) => { const c = cloud(strokes), s = 1 / Math.max(c.w, c.h); T.push({ key, w: c.w * s, h: c.h * s, box: boxed(c, s, s) }); };
    for (const [k, v] of Object.entries(window.Core.letterShapes)) add(k, v); for (const [k, v] of Object.entries(MORE)) add(k, v); return T;
  }
  function check(strokes, key) {
    const c = cloud(strokes); if (!c) return { say: "unsure" };
    const same = TWINS[key] || new Set(), never = NEVER[key] || ""; let d = 9, o = 9, other = "";
    const list = letters().map((t) => ({ t, mine: t.key === key || same.has(t.key), v: dist(c, t) })).sort((a, b) => a.v - b.v);
    // Children's letters lean: try the closest few (and the asked one) straightened up a little, too
    const tilted = TILT.map((a) => cloud(strokes.map((s) => s.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)])))); let rest = 5;
    list.forEach((q) => { if (q.mine ? q.v < 0.4 : !never.includes(q.t.key) && rest-- > 0) tilted.forEach((k, i) => { q.v = Math.min(q.v, dist(k, q.t) + Math.abs(TILT[i]) * 0.05); }); if (q.mine) d = Math.min(d, q.v); else if (q.v < o && !never.includes(q.t.key)) { o = q.v; other = q.t.key; } });
    const say = (d < TUNE.near && d < o * 1.1) || (d < TUNE.yes && d <= o) || (d < TUNE.clear && d < o * 0.88) ? "yes" : o < TUNE.other && o < d * TUNE.sure && d > TUNE.far && other.toLowerCase() !== key.toLowerCase() ? "other" : "unsure";
    return { say, other, d, o };
  }
  window.Scribble = { check, TUNE };
})();
