// ALIVE (2026-12-27): what the freehand writing games share (Monster Maker, Puzzle Runes, Police Sketch, Lower Case Lovers,
// Captain Capital; the engine is js/tracer.js). Load after wordkit.js.
//   Alive.creature(a, lines, color, { lw, parent, back(w, h, lw), front }) the child's own lines come alive: thick and coloured, eyes on the
//     top, a grin in the middle, arms, legs. lines: a.drawing(). back: svg behind it (a cape), front: svg round its mouth (a moustache; 30 = the line's width).
//     → { el, w, h, x, y, s, put(x, y, s), css(), hop(cx, floor, z, ms) }. Classes on el: idle, dance, rasp, sad, walk.
//   Alive.talk(a) → says(html, x, y, size): one speech bubble, its tail pointing down at x, y; says("") hides it.
//   Alive.pal(letter, size): the A to Z character for "A", the ABC Town one for "a".   Alive.pen(colour): the crayon.
(function () {
  const CSS = `
  .liv { position:absolute; left:0; top:0; z-index:6; pointer-events:none; transform-origin:0 0; } .liv .in { position:absolute; inset:0; transform-origin:50% 100%; } .liv svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
  .liv .wk-eye { border-width:calc(var(--lw) * .13); animation:liv-pop .35s cubic-bezier(.3, 2.2, .5, 1) backwards; } .liv .limb { animation:liv-in .3s ease-out backwards; } .liv.dance .in { animation:liv-dance .3s ease-in-out infinite alternate; } .liv.idle .in { animation:liv-idle .7s ease-in-out infinite alternate; } .liv.rasp .in { animation:liv-rasp .07s linear infinite alternate; }
  .liv.sad .mouth { transform:scale(1, -1); } .liv.walk .in { animation:liv-walk .22s ease-in-out infinite alternate; }
  .liv-bub { position:absolute; left:0; top:0; z-index:16; pointer-events:none; padding:5px 14px 7px; background:#fff; color:#111; border:5px solid #111; border-radius:20px; white-space:nowrap; text-align:center; line-height:1.15; } .liv-bub:empty { display:none; } .liv-bub b { color:#e8173c; font-weight:inherit; }
  .liv-bub::after { content:""; z-index:-1; position:absolute; left:var(--tail, 24px); bottom:-17px; width:20px; height:20px; background:#fff; border:solid #111; border-width:0 5px 5px 0; transform:rotate(45deg) translate(-4px, -4px); }
  @keyframes liv-pop { from { scale:0; } } @keyframes liv-in { from { opacity:0; } } @keyframes liv-dance { from { transform:rotate(-11deg) scale(1.04, .95); } to { transform:rotate(11deg) scale(.97, 1.06) translateY(-9%); } } @keyframes liv-idle { to { transform:scale(1.03, .96); } } @keyframes liv-rasp { from { transform:translateX(-4%); } to { transform:translateX(4%) scale(1.05); } } @keyframes liv-walk { from { transform:rotate(-6deg); } to { transform:rotate(6deg) translateY(-6%); } }
  `;
  const f1 = (v) => Math.round(v * 10) / 10;
  function css() { if (document.getElementById("liv-css")) return; const s = document.createElement("style"); s.id = "liv-css"; s.textContent = CSS; document.head.appendChild(s); }
  const pen = (c) => `<svg viewBox="0 0 34 112"><g stroke="#111" stroke-width="4" stroke-linejoin="round"><path d="M12 14 L17 2 L22 14 L27 24 H7Z" fill="${c}"/><rect x="5" y="22" width="24" height="86" rx="5" fill="${c}"/><path d="M5 38 H29 M5 94 H29"/></g></svg>`;
  function creature(a, lines, color, o0 = {}) {
    css();
    const { k } = a, mk = window.WordKit.mk;
    const lw = o0.lw || Math.max(16, a.box.s * 15), P = lines.flat(), X = P.map((p) => p[0]), Y = P.map((p) => p[1]), x0 = Math.min(...X) - lw / 2, x1 = Math.max(...X) + lw / 2, y0 = Math.min(...Y) - lw / 2, y1 = Math.max(...Y) + lw / 2, w = x1 - x0, h = y1 - y0;
    const L = lines.map((l) => l.map(([x, y]) => [f1(x - x0), f1(y - y0)])), Q = L.flat(), d = L.map((l) => (l.length === 1 ? `M${l[0]}h.1` : `M${l.join("L")}`)).join(""), min = (f) => Q.reduce((m, p) => (f(p) < f(m) ? p : m));
    const top = Q.filter((p) => p[1] < lw / 2 + h * 0.14), l = Math.min(...top.map((p) => p[0])), r = Math.max(...top.map((p) => p[0])), ez = lw * 1.25, apart = r - l > ez * 2.2, mid = (l + r) / 2, eyes = apart ? [l, r] : [mid - ez * 0.52, mid + ez * 0.52], ey = lw * 0.25;
    const low = Q.filter((p) => p[1] > h - lw / 2 - h * 0.1), a0 = Math.min(...low.map((p) => p[0])), b0 = Math.max(...low.map((p) => p[0])), legs = b0 - a0 > lw * 1.6 ? [a0, b0] : [(a0 + b0) / 2 - lw * 0.55, (a0 + b0) / 2 + lw * 0.55], far = (p) => eyes.every((e) => Math.hypot(p[0] - e, p[1] - ey) > ez * 0.95);
    const open = Q.filter(far), m = (open.length ? open : Q).reduce((q, p) => (Math.hypot(p[0] - w / 2, p[1] - h * 0.6) < Math.hypot(q[0] - w / 2, q[1] - h * 0.6) ? p : q)), side = (s) => min((p) => p[0] * s + Math.abs(p[1] - h * 0.55) * 0.35), al = side(1), ar = side(-1), g = lw * 0.95;
    const arm = ([x, y], s) => `M${x} ${y}q${s * g * 0.9} ${g * 0.4} ${s * g * 1.25} ${-g * 0.9}`, limb = `${arm(al, -1)}${arm(ar, 1)}${legs.map((x) => `M${f1(x)} ${f1(h - lw * 0.6)}v${f1(g * 1.25)}`).join("")}`;
    const el = mk("liv", o0.parent || k.stage, `<div class="in"><svg viewBox="0 0 ${f1(w)} ${f1(h)}" fill="none" stroke-linecap="round" stroke-linejoin="round">${o0.back ? o0.back(w, h, lw) : ""}<g class="limb"><path d="${limb}" stroke="#111" stroke-width="${lw * 0.42}"/><path d="${limb}" stroke="${color}" stroke-width="${lw * 0.2}"/>${legs.map((x, i) => `<ellipse cx="${f1(x + (i ? 1 : -1) * lw * 0.16)}" cy="${f1(h + lw * 0.62)}" rx="${lw * 0.42}" ry="${lw * 0.24}" fill="#111"/>`).join("")}</g>
      <path d="${d}" stroke="#111" stroke-width="${lw + 10}"/><path d="${d}" stroke="${color}" stroke-width="${lw}"/><path d="${d}" stroke="#fff" opacity=".35" stroke-width="${lw * 0.2}" transform="translate(${-lw * 0.18} ${-lw * 0.18})"/>
      <g transform="translate(${m}) scale(${lw / 30})"><path class="mouth" d="M-17 -7 Q0 -2 17 -7 Q15 15 0 16 Q-15 15 -17 -7Z" fill="#5a1020" stroke="#111" stroke-width="3.5"/><path d="M-7 10 Q0 3 8 10 Q2 15 -7 10Z" fill="#ff7d95"/><path d="M-8 -5 L-5 2 L-1 -4Z" fill="#fff"/></g>${o0.front ? `<g transform="translate(${m}) scale(${lw / 30})">${o0.front}</g>` : ""}</svg>${eyes.map((x, i) => `<div class="wk-eye" style="left:${f1(x - ez / 2)}px; top:${f1(ey - ez * (i ? 0.62 : 0.5))}px; width:${f1(ez * (i ? 1.12 : 1))}px; animation-delay:${i * 90}ms"><i></i></div>`).join("")}</div>`);
    el.style.width = `${w}px`; el.style.height = `${h}px`; el.style.setProperty("--lw", `${lw}px`);
    const o = { el, w, h, x: x0, y: y0, s: 1, put(x, y, s) { Object.assign(o, { x, y, s }); el.style.transform = o.css(); }, css: () => `translate(${f1(o.x)}px, ${f1(o.y)}px) scale(${o.s.toFixed(3)})`,
      // Hop so that its feet are at (cx, floor), z px big
      hop(cx, floor, z, ms) { const from = o.css(), s = z / Math.max(w, h + lw * 0.9), fx = o.x, fy = o.y; o.put(cx - w * s / 2, floor - (h + lw * 0.9) * s, s); el.animate([{ transform: from }, { transform: `translate(${f1((fx + o.x) / 2)}px, ${f1(Math.min(fy, o.y) - 50)}px) scale(${((1 + s) / 2).toFixed(3)})`, offset: 0.5 }, { transform: o.css() }], { duration: ms, easing: "ease-in-out" }); } }; o.put(x0, y0, 1); return o;
  }
  function talk(a) {
    css(); const { k } = a, b = window.WordKit.mk("liv-bub", k.stage);
    return (html, x = 0, y = 0, size = 26) => {
      b.innerHTML = html; if (!html) return; b.style.fontSize = `${size}px`; const w = b.offsetWidth, h = b.offsetHeight, bx = Math.max(4, Math.min(k.W - w - 6, x - w / 2)), by = Math.max(4, y - h - 14);
      b.style.setProperty("--tail", `${Math.max(12, Math.min(w - 40, x - bx - 12))}px`); b.style.transform = `translate(${f1(bx)}px, ${f1(by)}px)`; b.animate([{ scale: 0.5 }, { scale: 1.1, offset: 0.6 }, { scale: 1 }], { duration: 300 });
    };
  }
  function pal(letter, size) { const M = window.Mascot, L = letter.toUpperCase(), low = letter !== L, c = M.CHARS.find((q) => q.letter && q.letter.toUpperCase() === L && !!q.lower === low && !q.boss); return M.el(size, c ? c.id : undefined); }
  window.Alive = { creature, talk, pal, pen };
})();
