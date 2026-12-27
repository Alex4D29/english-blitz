// CHOO-CHOO LETTERS (2026-12-27): a letter tracing game (js/tracer.js). Your finger lays a railway in the shape of the letter,
// then a train of googly-eyed animals drives round it the way the letter is written, and jumps the gaps between the lines
// (WHEEE!). 3 letters.
(function () {
  const TEXT = {
    name: { en: "Choo-Choo Letters" }, icon: "🚂", instruction: { en: "LAY THE\nTRACK!" },
    howTo: { en: { steps: [["🛤️", "The train needs a track in the shape of a letter."], ["👆", "Drag along the dotted lines to lay the track."], ["🚂", "Then watch the train drive round your letter! Make 3 tracks."]], tips: window.Tracer.tips } },
    wee: "WHEEE!", toot: "TOOT TOOT!",
  };
  const CSS = `
  .cho .wk-stage { background:radial-gradient(circle, #fff 0 4px, #ffd23f 4px 6px, #0000 7px) 20px 30px / 130px 110px, radial-gradient(circle, #ff8fb8 0 4px, #0000 5px) 80px 84px / 150px 130px, #8edb6b; }
  .cho-pond { position:absolute; right:-6%; bottom:-10%; width:26%; height:32%; background:#63c5f2; border:5px solid #fff8; border-radius:50% 40% 50% 45%; } .cho-tree { position:absolute; width:clamp(44px, 9vw, 110px); aspect-ratio:1; background:#3f9e45; border:5px solid #111; border-radius:50%; box-shadow:inset -10px -10px 0 #2f7d36, 0 8px 0 #0002; }
  .cho-car { position:absolute; left:0; top:0; width:var(--cz); height:var(--cz); margin:calc(var(--cz) * -.72) 0 0 calc(var(--cz) * -.5); z-index:10; visibility:hidden; pointer-events:none; } .cho-car svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; animation:cho-bob .16s ease-in-out infinite alternate; }
  .cho-car .wk-eye { width:38%; top:18%; border-width:3px; } .cho-car .wk-eye.l { left:10%; } .cho-car .wk-eye.r { right:6%; width:43%; top:14%; }
  .cho-tie { position:absolute; width:64px; height:64px; margin:-14px 0 0 -14px; transform:rotate(-20deg); }
  @keyframes cho-bob { to { transform:translateY(-6%); } }
  `;
  const body = (c, ears, extra = "") => `<svg viewBox="0 0 100 100"><g stroke="#111" stroke-width="5" stroke-linejoin="round">${ears}<rect x="6" y="14" width="88" height="74" rx="26" fill="${c}"/>${extra}<circle cx="24" cy="92" r="11" fill="#444"/><circle cx="76" cy="92" r="11" fill="#444"/></g></svg>`;
  const nose = (c) => `<ellipse cx="50" cy="66" rx="17" ry="12" fill="${c}"/><circle cx="44" cy="66" r="2"/><circle cx="56" cy="66" r="2"/>`;
  const CARS = [
    body("#ff4d2e", '<path d="M38 16 V-10 H62 V16Z" fill="#333"/><path d="M32 -10 H68" stroke-width="10"/>', '<path d="M28 60 Q50 84 72 60 Z" fill="#5a1020"/>'),
    body("#ffa6c4", '<path d="M14 26 L12 2 L38 16Z M86 26 L88 2 L62 16Z" fill="#ff7da8"/>', nose("#ff7da8")),
    body("#c98a4b", '<circle cx="6" cy="46" r="14" fill="#f2c08f"/><circle cx="94" cy="46" r="14" fill="#f2c08f"/>', '<ellipse cx="50" cy="66" rx="28" ry="16" fill="#f2c08f"/><path d="M36 66 Q50 80 64 66" fill="none"/>'),
    body("#9adf5a", '<circle cx="26" cy="14" r="14" fill="#9adf5a"/><circle cx="74" cy="14" r="14" fill="#9adf5a"/>', '<path d="M18 62 Q50 84 82 62" fill="none"/>'),
  ];
  const TIE = '<svg viewBox="0 0 64 64"><g stroke="#111" stroke-width="4" stroke-linejoin="round"><path d="M26 26 L56 56" stroke-width="14" stroke-linecap="round"/><path d="M26 26 L56 56" stroke="#d99a4b" stroke-width="7" stroke-linecap="round"/><path d="M6 20 L22 4 L34 16 L18 32Z" fill="#9aa5ad"/></g></svg>';
  registerMicrogame({
    id: "choo-choo-letters", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base,
    start(ctx) {
      return window.Tracer.start(ctx, "cho", CSS, (a) => {
        const { mk, host, k } = a, { tone, noise } = ctx.sfx; let last = 0, run = 0;
        const bg = mk("", null, '<div class="cho-pond"></div><div class="cho-tree" style="left:2%;top:8%"></div><div class="cho-tree" style="left:7%;top:26%;scale:.7"></div><div class="cho-tree" style="right:3%;top:5%"></div><div class="cho-tree" style="left:3%;bottom:7%;scale:.85"></div>'); k.stage.insertBefore(bg, host);
        const cars = CARS.map((s) => mk("cho-car", host, `${s}${window.WordKit.EYES}`));
        // The whole journey: along each line in turn, with a jump between them. Points every few px: { x, y, up } (up: how high it's jumping)
        function journey() {
          const out = [], G = Math.max(60, a.box.h * 0.3);
          a.route().forEach((st, i, all) => {
            if (i) { const [x0, y0] = all[i - 1][all[i - 1].length - 1], [x1, y1] = st[0], d = Math.hypot(x1 - x0, y1 - y0); if (d > 8) { const m = Math.ceil(Math.max(d, G) / 4); for (let j = 1; j < m; j++) { const t = j / m; out.push({ x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, up: Math.sin(t * Math.PI) }); } } }
            st.forEach(([x, y], j) => { if (!j) { out.push({ x, y, up: 0 }); return; } const [px, py] = st[j - 1], m = Math.max(1, Math.round(Math.hypot(x - px, y - py) / 4)); for (let q = 1; q <= m; q++) out.push({ x: px + (x - px) * q / m, y: py + (y - py) * q / m, up: 0 }); });
          });
          return out;
        }
        return {
          w: 21, tool: `<div class="cho-tie">${TIE}</div>`, guide: ["#e9f7c455", "#4c7a2a"],
          layers: () => [{ c: "#d8b98a", w: 21 }, { c: "#7d4e24", w: 17, dash: [3.2, 5.2], butt: true }, { c: "#4a5560", w: 2.8, off: 4.8, butt: true }, { c: "#4a5560", w: 2.8, off: -4.8, butt: true }],
          layout(W, H) { return { x: W / 2, y: H / 2 + H * 0.015, w: W * 0.86, h: H * 0.86 }; },
          paint(x, y) { const t = performance.now(); if (t - last < 95) return; last = t; tone(1150 + Math.random() * 200, 0.05, "square", 0.05); noise(0.04, "highpass", 3000, 2000, 0.12); a.bit({ x, y, size: 8, css: "background:#d8b98a;border-radius:50%;", dx: (Math.random() - 0.5) * 90, dy: -26, fall: 40, ms: 420 }); },
          next(n) { run++; cars.forEach((el) => { el.style.visibility = "hidden"; }); a.inkEl.innerHTML = ""; host.animate([{ opacity: 0, transform: "scale(.7)" }, { opacity: 1, transform: "none" }], { duration: n ? 350 : 1, easing: "cubic-bezier(.2,1.4,.4,1)" }); return n ? 380 : 100; },
          done(n) {
            const J = journey(), id = ++run, cz = Math.max(40, Math.min(110, a.box.s * 30)), gap = Math.round(cz * 0.86 / 4), LEN = J.length + gap * cars.length, ms = Math.max(2300, Math.min(4200, LEN * 5)); k.stage.style.setProperty("--cz", `${cz}px`); a.word(TEXT.toot, k.W * 0.84, k.H * 0.4); [0, 0.24].forEach((d) => { tone(740, 0.18, "square", 0.09, d); tone(587, 0.18, "square", 0.09, d); });
            let puff = 0, flew = false, tick = 0;
            a.anim(ms, (t) => {
              if (id !== run) return; const s = t * LEN; cars.forEach((el, i) => {
                const j = Math.floor(s - i * gap), p = J[j]; if (!p) { el.style.visibility = "hidden"; return; } el.style.visibility = "visible"; el.style.zIndex = 20 - i; el.style.transform = `translate(${p.x}px, ${p.y - p.up * cz * 0.9}px) scale(${1 + p.up * 0.25}) rotate(${p.up * 14}deg)`;
                if (i) return; const now = performance.now(); if (now - puff > 170) { puff = now; a.bit({ x: p.x, y: p.y - cz * 0.9 - p.up * cz, size: cz * 0.3, css: "background:#fff;border:3px solid #bbb;border-radius:50%;", dx: -20, dy: -20, fall: -50, ms: 600 }); }
                if (now - tick > 130) { tick = now; noise(0.05, "bandpass", 700, 400, 0.22); }
                if (p.up > 0.1 && !flew) { flew = true; a.word(TEXT.wee, p.x, Math.max(60, p.y - cz * 1.7)); ctx.sfx.sweep(400, 1200, 0.35, "sine", 0.12); } if (p.up <= 0) flew = false;
              });
            });
            return ms + 150;
          },
        };
      });
    },
  });
})();
