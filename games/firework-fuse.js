// FIREWORK FUSE (2026-12-27): a letter tracing game (js/tracer.js). Pour a trail of sparkly powder along the letter; then a
// spark fizzes along it the way the letter is written, and BOOM: the letter fills the night sky in fireworks. 3 letters.
(function () {
  const TEXT = {
    name: { en: "Firework Fuse" }, icon: "🎆", instruction: { en: "POUR THE\nPOWDER!" },
    howTo: { en: { steps: [["✨", "Drag along the dotted lines to pour the sparkly powder."], ["🔥", "Finish the letter and a spark runs along it. Fzzzz!"], ["🎆", "BOOM! Your letter fills the sky. Make 3 fireworks."]], tips: window.Tracer.tips } },
    boom: ["BOOM!", "KA-BOOM!", "WOWEE!"], ooh: ["OOOH!", "AAAH!", "WOOOW!"],
  };
  const COL = [["#ff5c93", "#ffd23f", "#fff"], ["#4fd8ff", "#9dff6a", "#fff"], ["#ffa12e", "#c78bff", "#fff"]];
  const CSS = `
  .fwf .wk-stage { background:radial-gradient(circle, #fff 0 1.5px, #0000 2.5px) 0 0 / 74px 66px, radial-gradient(circle, #ffe 0 1px, #0000 2px) 30px 40px / 52px 58px, linear-gradient(180deg, #0c0a33, #2c1a6b 75%, #5a2f86); }
  .fwf-town { position:absolute; left:0; right:0; bottom:0; height:15%; background:#120c2b; clip-path:polygon(0 100%, 0 50%, 6% 20%, 12% 50%, 12% 70%, 20% 70%, 20% 30%, 30% 30%, 30% 60%, 37% 25%, 44% 60%, 44% 80%, 56% 80%, 56% 40%, 66% 40%, 66% 65%, 73% 30%, 80% 65%, 80% 20%, 90% 20%, 90% 55%, 95% 30%, 100% 55%, 100% 100%); }
  .fwf-cv { position:absolute; inset:0; width:100%; height:100%; z-index:6; pointer-events:none; } .fwf-me { position:absolute; left:10px; bottom:4px; z-index:7; pointer-events:none; }
  .fwf-flash { position:absolute; inset:0; background:#fff; z-index:5; opacity:0; pointer-events:none; }
  .fwf-pot { position:absolute; width:60px; height:76px; margin:-84px 0 0 -16px; transform:rotate(152deg); transform-origin:50% 60%; }
  `;
  const POT = '<svg viewBox="0 0 60 76"><g stroke="#111" stroke-width="4" stroke-linejoin="round"><path d="M12 18 H48 L56 60 Q56 74 30 74 Q4 74 4 60Z" fill="#7a4fe0"/><ellipse cx="30" cy="18" rx="19" ry="7" fill="#ffe27a"/><path d="M30 34 l5 10 11 1 -8 8 2 11 -10 -5 -10 5 2 -11 -8 -8 11 -1z" fill="#ffd23f" stroke-width="3"/></g></svg>';
  registerMicrogame({
    id: "firework-fuse", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base,
    start(ctx) {
      return window.Tracer.start(ctx, "fwf", CSS, (a) => {
        const { mk, host, k } = a, { tone, sweep, noise } = ctx.sfx; let last = 0;
        k.stage.insertBefore(mk("fwf-town", null), host); const flash = mk("fwf-flash", k.stage), cv = document.createElement("canvas"), me = mk("fwf-me", k.stage); me.appendChild(window.Mascot.el(66)); cv.className = "fwf-cv"; k.stage.appendChild(cv); const g = cv.getContext("2d");
        // The firework: sparks fly out from the middle, land on the letter, twinkle, then fall.
        function burst(col) {
          const P = [], cx = a.box.x, cy = a.box.y, dpr = Math.min(2, window.devicePixelRatio || 1), W = k.W, H = k.H; cv.width = W * dpr; cv.height = H * dpr;
          a.route().forEach((st) => st.forEach(([x, y]) => { for (let i = 0; i < 7; i++) P.push({ x: x + (Math.random() - 0.5) * a.box.s * 11, y: y + (Math.random() - 0.5) * a.box.s * 11, r: a.box.s * (0.7 + Math.random() * 1.1), c: col[i % 3], p: Math.random() * 6, f: 0.4 + Math.random() }); }));
          for (let i = 0; i < 90; i++) { const t = Math.random() * 6.283, d = Math.max(W, H) * (0.2 + Math.random() * 0.5); P.push({ x: cx + Math.cos(t) * d, y: cy + Math.sin(t) * d, r: 2 + Math.random() * 3, c: col[i % 3], p: 0, f: 0.7, loose: true }); }
          a.anim(2300, (t) => {
            const ms = t * 2300, out = 1 - (1 - Math.min(1, ms / 420)) ** 3, fall = Math.max(0, (ms - 1650) / 650); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
            P.forEach((q) => { const al = q.loose ? Math.max(0, 1 - ms / 1100) : (1 - fall) * (0.72 + 0.28 * Math.sin(ms / 70 + q.p)); if (al <= 0) return; g.globalAlpha = al; g.fillStyle = q.c; g.beginPath(); g.arc(cx + (q.x - cx) * out, cy + (q.y - cy) * out + fall * fall * 170 * q.f, q.r, 0, 6.3); g.fill(); });
          }, () => g.clearRect(0, 0, W, H));
        }
        return {
          w: 15, tool: `<div class="fwf-pot">${POT}</div>`, guide: ["#ffffff14", "#b9a8ff"],
          layers: () => [{ c: "#ffb84d", w: 15, o: 0.28 }, { c: "#ffcf4d", w: 8, dash: [0.1, 5] }, { c: "#ff8fc0", w: 5, dash: [0.1, 9], off: 3.4 }, { c: "#fff", w: 4, dash: [0.1, 7.5], off: -3 }],
          layout(W, H) { return { x: W / 2, y: H * 0.475, w: W * 0.86, h: H * 0.88 }; },
          paint(x, y) { const t = performance.now(); if (t - last < 60) return; last = t; tone(1500 + Math.random() * 1200, 0.05, "sine", 0.05); a.bit({ x, y: y - 10, size: 9, css: `background:${["#ffe27a", "#ff8fc0", "#8fe8ff"][Math.floor(t) % 3]};border-radius:50%;`, dx: (Math.random() - 0.5) * 70, dy: -14, fall: 60, ms: 460 }); },
          next(n) { window.Mascot.mood(me.firstChild, ""); return n ? 250 : 100; },
          done(n) {
            const dots = a.cur.strokes.flatMap((s) => s.dots), pts = a.route().flat(), burn = Math.max(900, Math.min(1500, pts.length * 22)); let at = 0, lit = 0; noise(burn / 1000, "highpass", 2500, 6000, 0.14); tone(180, 0.1, "square", 0.08);
            a.anim(burn, (t) => {
              const to = Math.floor(t * dots.length); while (at < to) dots[at++].lit = false; a.draw(); const p = pts[Math.min(pts.length - 1, to)], now = performance.now(); if (now - lit < 22) return; lit = now;
              a.bit({ x: p[0], y: p[1], size: 30, css: "background:radial-gradient(#fff 20%, #ffd23f 45%, #ff7a1e00 72%);", dx: 0, dy: -4, fall: 0, ms: 160 }); a.bit({ x: p[0], y: p[1], size: 7, css: "background:#ffd23f;border-radius:50%;", dx: (Math.random() - 0.5) * 90, dy: -40, fall: 30, ms: 380 });
            });
            ctx.later(() => sweep(300, 1500, 0.3, "sine", 0.12), burn);
            ctx.later(() => { burst(COL[n % 3]); flash.animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 350 }); k.stage.animate([{ transform: "translate(-6px, 4px)" }, { transform: "translate(6px, -4px)" }, { transform: "none" }], { duration: 160, iterations: 2 }); noise(0.9, "lowpass", 1400, 90, 0.6); sweep(150, 40, 0.6, "sine", 0.3); [0.35, 0.5, 0.62, 0.8].forEach((d) => noise(0.06, "highpass", 4000, 2000, 0.14, d)); a.word(TEXT.boom[n % 3], k.W / 2, k.H * 0.12); window.Mascot.mood(me.firstChild, "cheer"); }, burn + 320);
            ctx.later(() => { a.word(TEXT.ooh[n % 3], k.W / 2, k.H * 0.92); }, burn + 1150); return burn + 2500;
          },
          timeout() { window.Mascot.mood(me.firstChild, "sad"); },
        };
      });
    },
  });
})();
