// PUMPKIN CARVER (rebuilt 2026-12-27; it was three small letters for the eyes and nose, which looked awkward): a letter tracing
// game (js/tracer.js). One giant letter is the pumpkin's MOUTH, under its googly eyes. Carve it: orange goop flies out. Then
// it lights up, cackles, and rolls away, and the next pumpkin rolls in. 3 pumpkins.
(function () {
  const TEXT = {
    name: { en: "Pumpkin Carver" }, icon: "🎃", instruction: { en: "CARVE THE\nMOUTH!" },
    howTo: { en: { steps: [["🎃", "The pumpkin has eyes, but no mouth. Its mouth is a letter!"], ["👆", "Carve it: drag along the dotted lines. SPLOOSH!"], ["🕯️", "Finish the letter and the pumpkin lights up and laughs. Carve 3!"]], tips: window.Tracer.tips } },
    laugh: ["MWAHAHA!", "HEE HEE HEE!", "BOO!!"], win: "HAPPY HALLOWEEN!",
  };
  const CSS = `
  .pmk .wk-stage { background:radial-gradient(circle at 88% 14%, #fff6c9 0 6%, #0000 6.4%), radial-gradient(circle, #fff 0 1px, #0000 2px) 0 0 / 50px 44px, linear-gradient(180deg, #1b1446, #3a2a6e 74%, #2a5a2a 74%); }
  .pmk-in { position:absolute; inset:0; } .pmk-in > svg.pu { position:absolute; inset:0; width:100%; height:100%; overflow:visible; } .pmk-in .glow { opacity:0; transition:opacity .2s; } .pmk-in.lit .glow { opacity:1; }
  .pmk-in.lit { animation:pmk-ha .11s ease-in-out infinite alternate; transform-origin:50% 95%; } .pmk-in.dig { animation:pmk-dig .07s linear infinite alternate; }
  .pmk .trc-face .mo { display:none; } .pmk-in.lit .wk-eye { background:#ffe066; box-shadow:0 0 26px 8px #ffb000; }
  .pmk-knife { position:absolute; width:34px; height:118px; margin:-2px 0 0 -17px; transform:rotate(-30deg); transform-origin:50% 2px; }
  @keyframes pmk-ha { from { transform:scale(1.03, .96); } to { transform:scale(.98, 1.04); } } @keyframes pmk-dig { from { transform:translateX(-1.5px); } to { transform:translateX(1.5px); } }
  `;
  const KNIFE = '<svg viewBox="0 0 34 118"><g stroke="#111" stroke-width="4" stroke-linejoin="round"><path d="M17 2 L25 14 L20 20 L25 27 L20 34 L25 41 V54 H9 V12Z" fill="#dfe6ea"/><rect x="7" y="52" width="20" height="62" rx="9" fill="#ff8a1f"/></g></svg>';
  registerMicrogame({
    id: "pumpkin-carver", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base,
    start(ctx) {
      return window.Tracer.start(ctx, "pmk", CSS, (a) => {
        const { mk, host, k } = a, { tone, sweep, noise } = ctx.sfx; let last = 0, stop = 0;
        const inn = mk("pmk-in", host, '<svg class="pu"></svg>'), pu = inn.firstChild, face = a.face(inn);
        return {
          mount: inn, w: 17, tool: `<div class="pmk-knife">${KNIFE}</div>`, guide: ["#a3480033", "#5a2400"],
          layers: () => (a.done ? [{ c: "#ffb000", w: 30, o: 0.35 }, { c: "#7a3200", w: 21 }, { c: "#ffd23f", w: 17 }, { c: "#fff6b8", w: 8 }] : [{ c: "#ffc27a", w: 23 }, { c: "#7a3200", w: 19 }, { c: "#2e1200", w: 15 }]),
          layout(W, H) {
            const cx = W / 2, cy = H * 0.545, ry = H * 0.435, rx = Math.min(W * 0.49, H * 0.74), S = 'stroke="#111" stroke-width="6"', E = (x, r, f, s = 'stroke="#c65a00" stroke-width="5"') => `<ellipse cx="${cx + x * rx}" cy="${cy}" rx="${rx * r}" ry="${ry * (1 - Math.abs(x) * 0.12)}" fill="${f}" ${s}/>`;
            pu.setAttribute("viewBox", `0 0 ${W} ${H}`); const lobes = (st) => [[-0.6, 0.4], [0.6, 0.4], [-0.33, 0.42], [0.33, 0.42], [0, 0.4]].map(([x, r]) => E(x, r, "#ff8a1f", st)).join("");
            pu.innerHTML = `<defs><radialGradient id="pmkG"><stop offset=".72" stop-color="#ffb000" stop-opacity=".75"/><stop offset="1" stop-color="#ffb000" stop-opacity="0"/></radialGradient></defs><ellipse class="glow" cx="${cx}" cy="${cy}" rx="${rx * 1.2}" ry="${ry * 1.2}" fill="url(#pmkG)"/><path d="M${cx - 16} ${cy - ry + 14} Q${cx - 12} ${H * 0.05} ${cx - 34} ${H * 0.02} L${cx + 6} ${H * 0.005} Q${cx + 26} ${H * 0.06} ${cx + 22} ${cy - ry + 14}Z" fill="#4f8a2a" ${S}/>${lobes('stroke="#111" stroke-width="12"')}${lobes()}<g class="glow">${E(0, 0.6, "#ffc04d66", "")}</g>`;
            const fw = Math.min(rx * 0.82, H * 0.31); face.style.setProperty("--fw", `${fw}px`); face.style.transform = `translate(${cx}px, ${H * 0.245}px)`;
            return { x: cx, y: H * 0.645, w: rx * 1.5, h: H * 0.6 };
          },
          paint(x, y) {
            const t = performance.now(); if (t - last < 55) return; last = t; noise(0.07, "bandpass", 1500 + Math.random() * 500, 600, 0.28); tone(130 + Math.random() * 50, 0.05, "sine", 0.12); inn.classList.add("dig"); clearTimeout(stop); stop = ctx.later(() => inn.classList.remove("dig"), 120);
            const seed = Math.random() < 0.35; a.bit({ x, y, size: seed ? 10 : 14 + Math.random() * 14, tall: seed ? 1.6 : 1, css: seed ? "background:#fff3cf;border:2px solid #b98a3a;border-radius:50% 50% 50% 50% / 70% 70% 30% 30%;" : "background:#ffae45;border:2px solid #d96a00;border-radius:50% 60% 40% 70%;", dx: (Math.random() - 0.5) * 300, dy: -50 - Math.random() * 100, fall: 260, ms: 780 });
          },
          next(n) {
            inn.className = "pmk-in"; host.getAnimations().forEach((q) => q.cancel()); host.style.transformOrigin = "50% 54%";
            host.animate([{ transform: `translateX(${-k.W * 1.05}px) rotate(-400deg)` }, { transform: "none" }], { duration: 620, easing: "cubic-bezier(.2,.9,.4,1)" }); if (n) noise(0.5, "lowpass", 260, 120, 0.4); return 630;
          },
          done(n, end) {
            const { W, H } = k; inn.classList.remove("dig"); sweep(200, 700, 0.3, "sine", 0.12);
            ctx.later(() => { inn.classList.add("lit"); a.word(TEXT.laugh[n % 3], W / 2, H * 0.12); [0, 1, 2, 3, 4, 5].forEach((i) => tone(420 - i * 34, 0.1, "square", 0.11, i * 0.13)); }, 260);
            if (end) { ctx.later(() => a.word(TEXT.win, W / 2, H * 0.5), 1350); return 2600; }
            ctx.later(() => { host.animate([{ transform: "none" }, { transform: `translateX(${W * 1.1}px) rotate(420deg)` }], { duration: 560, easing: "ease-in", fill: "forwards" }); noise(0.5, "lowpass", 160, 300, 0.4); }, 1450); return 2020;
          },
        };
      });
    },
  });
})();
