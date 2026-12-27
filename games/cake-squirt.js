// CAKE SQUIRT (2026-12-27): a letter tracing game (js/tracer.js). Squirt a fat line of icing on a cake in the shape of the
// letter, while a drooling monster watches over the top of it. Letter finished: he eats the whole cake in one bite and
// BUUURPS. 3 cakes.
(function () {
  const TEXT = {
    name: { en: "Cake Squirt" }, icon: "🧁", instruction: { en: "ICE THE\nCAKE!" },
    howTo: { en: { steps: [["🧁", "The cake needs a letter on it."], ["👆", "Drag along the dotted lines to squirt the icing. SQUIRT!"], ["😋", "Finish the letter and the monster eats the whole cake! Make 3 cakes."]], tips: window.Tracer.tips } },
    chomp: "CHOMP!", burp: ["BUUURP!", "BUUUUURP!", "BUUUUUUURP!!"],
  };
  const CAKE = [["#fff6e0", "#ffc9dc", "#c9124f", "#ff4f8b", "#ff97bb"], ["#8a4f2a", "#fff1d6", "#1d6fae", "#4fc3ff", "#a5e4ff", "#ffe9c9"], ["#ffe27a", "#ff8f6b", "#4b2aa8", "#8b62ff", "#bda4ff"]]; // cake top, edge, icing: dark, main, light
  const CSS = `
  .cks .wk-stage { background:repeating-conic-gradient(#ffd9e6 0 25%, #fff 0 50%) 0 0 / 84px 84px; }
  .cks-mon { position:absolute; left:0; top:0; z-index:1; width:var(--mw); height:var(--mh); transform-origin:50% 100%; } .cks-mon .bo { position:absolute; inset:0 0 -20%; background:#8f6bff; border:6px solid #111; border-radius:46% 46% 20% 20%; } .cks-mon .bo::before, .cks-mon .bo::after { content:""; position:absolute; top:-7%; width:11%; height:14%; background:#ffd23f; border:5px solid #111; border-radius:60% 60% 10% 10%; z-index:-1; } .cks-mon .bo::before { left:14%; rotate:-20deg; } .cks-mon .bo::after { right:14%; rotate:20deg; }
  .cks-mon .wk-eye { width:var(--ez); top:3%; } .cks-mon .wk-eye.l { left:calc(50% - var(--ez) * 1.1); } .cks-mon .wk-eye.r { left:calc(50% + var(--ez) * .06); scale:1.12; } .cks-mon .wk-eye i { animation:none; transform:translateY(35%); }
  .cks-mo { position:absolute; left:14%; top:36%; width:72%; height:52%; box-sizing:border-box; overflow:hidden; background:#4a0a1c; border:6px solid #111; border-radius:40% 40% 50% 50%; transition:top .09s, height .09s, border-radius .09s; } .cks-mo::before { content:""; position:absolute; left:8%; right:8%; top:0; height:18%; background:repeating-linear-gradient(90deg, #fff 0 16%, #111 16% 17.5%); border-radius:0 0 12px 12px; } .cks-mo::after { content:""; position:absolute; left:20%; right:20%; bottom:-16%; height:52%; background:#ff7d95; border-radius:50%; }
  .cks-mon.shut .cks-mo { top:58%; height:8%; border-radius:20px; } .cks-mon.shut { animation:cks-chew .16s ease-in-out infinite alternate; } .cks-mon.burp { animation:cks-burp .06s linear infinite alternate; } .cks-mon.burp .cks-mo { left:32%; width:36%; top:48%; height:34%; border-radius:50%; } .cks-mon.burp .cks-mo::before { display:none; }
  .cks-drool { position:absolute; z-index:0; }
  .cks-cake { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
  .cks-bag { position:absolute; width:74px; height:120px; margin:-4px 0 0 -37px; transform:rotate(-26deg); transform-origin:50% 4px; } .on .cks-bag svg { animation:cks-sq .14s ease-in-out infinite alternate; }
  @keyframes cks-sq { to { transform:scaleX(.9); } } @keyframes cks-chew { from { transform:scale(1.04, .96); } to { transform:scale(.98, 1.03); } } @keyframes cks-burp { from { transform:translateX(-5px); } to { transform:translateX(5px); } }
  `;
  const BAG = '<svg viewBox="0 0 74 120" width="74" height="120"><g stroke="#111" stroke-width="4" stroke-linejoin="round"><path d="M31 18 L37 2 L43 18Z" fill="#cfd8de"/><path d="M29 18 H45 L68 84 Q37 98 6 84Z" fill="#fff"/><path d="M22 40 L52 40 M14 62 L60 62" stroke="#ff97bb" stroke-width="7"/><path d="M12 86 Q37 98 62 86 L54 108 L44 98 L37 114 L29 98 L20 108Z" fill="#fff"/></g></svg>';
  registerMicrogame({
    id: "cake-squirt", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base,
    start(ctx) {
      return window.Tracer.start(ctx, "cks", CSS, (a) => {
        const { mk, host, k } = a, { tone, sweep, noise } = ctx.sfx; let C = CAKE[0], last = 0, mouth = { x: 0, y: 0 };
        const place = mk("", null), mon = mk("cks-mon", place, `<div class="bo"></div>${window.WordKit.EYES}<div class="cks-mo"></div>`), top = mk("", host, '<svg class="cks-cake"></svg>').firstChild; k.stage.insertBefore(place, host);
        return {
          w: 19, tool: `<div class="cks-bag">${BAG}</div>`, get guide() { return ["#0000", C[5] || C[2]]; },
          layers: () => [{ c: C[2], w: 20 }, { c: C[3], w: 17 }, { c: C[4], w: 12, dash: [0.1, 7.5] }, { c: "#fff", w: 3.5, dash: [0.1, 7.5], off: -3.5, o: 0.85 }],
          layout(W, H) {
            const w = Math.min(W * 0.94, H * 1.3), y0 = H * 0.2, h = H * 0.77, x0 = (W - w) / 2, r = Math.min(w, h) * 0.36, mw = Math.min(W * 0.99, H * 1.45), R = (i, f, s, sw, d = "") => `<rect x="${x0 + i}" y="${y0 + i}" width="${w - i * 2}" height="${h - i * 2}" rx="${Math.max(8, r - i)}" fill="${f}" stroke="${s}" stroke-width="${sw}" ${d}/>`;
            top.setAttribute("viewBox", `0 0 ${W} ${H}`); top.innerHTML = `${R(-4, "#e8f1f5", "#111", 5)}${R(12, C[0], "#111", 24, 'stroke-dasharray="0.1 25" stroke-linecap="round"')}${R(12, C[0], C[1], 18, 'stroke-dasharray="0.1 25" stroke-linecap="round"')}`;
            mon.style.cssText = `--mw:${mw}px; --mh:${H * 0.99}px; --ez:${Math.min(H * 0.17, mw * 0.2)}px; left:${(W - mw) / 2}px; top:${H * 0.02}px;`; mouth = { x: W / 2, y: H * 0.64 }; host.style.transformOrigin = `${mouth.x}px ${mouth.y}px`;
            return { x: W / 2, y: y0 + h / 2, w: w - 70, h: h - 44 };
          },
          paint(x, y, p) { const t = performance.now(); if (t - last < 80) return; last = t; sweep(180 + p * 160 + Math.random() * 60, 130 + p * 120, 0.09, "sawtooth", 0.06); noise(0.07, "lowpass", 900, 500, 0.2); a.bit({ x, y, size: 8 + Math.random() * 7, css: `background:${C[3]};border:2px solid ${C[2]};border-radius:50%;`, dx: (Math.random() - 0.5) * 110, dy: -24, fall: 50, ms: 420 }); },
          next(n) {
            C = CAKE[n % 3]; mon.className = "cks-mon"; host.getAnimations().forEach((q) => q.cancel()); host.style.visibility = "";
            host.animate([{ transform: `translateX(${-k.W * 1.1}px)` }, { transform: "none" }], { duration: 480, easing: "cubic-bezier(.2,1.2,.4,1)" }); if (n) ctx.sfx.whoosh(); return 490;
          },
          done(n) {
            tone(880, 0.12, "triangle", 0.12); tone(1175, 0.2, "triangle", 0.12, 0.12);
            ctx.later(() => { host.animate([{ transform: "none" }, { transform: "translateY(-14px) scale(1.04)", offset: 0.25 }, { transform: "scale(.04) rotate(25deg)" }], { duration: 480, easing: "ease-in", fill: "forwards" }); sweep(900, 160, 0.45, "sine", 0.14); }, 700);
            ctx.later(() => { host.style.visibility = "hidden"; mon.classList.add("shut"); a.word(TEXT.chomp, mouth.x, k.H * 0.36); ctx.sfx.slam(); [0.2, 0.4, 0.6].forEach((d) => noise(0.08, "lowpass", 700, 300, 0.4, d)); for (let i = 0; i < 12; i++) a.bit({ x: mouth.x, y: mouth.y, size: 16, css: `background:${C[i % 2 ? 0 : 3]};border:3px solid #111;border-radius:40%;`, dx: (Math.random() - 0.5) * k.W * 0.8, dy: -90 - Math.random() * 60, fall: 160, ms: 750 }); }, 1190);
            ctx.later(() => { mon.className = "cks-mon burp"; a.word(TEXT.burp[n % 3], mouth.x, k.H * 0.36); sweep(130, 62, 0.75, "sawtooth", 0.26); noise(0.75, "lowpass", 340, 130, 0.4); for (let i = 0; i < 10; i++) a.bit({ x: mouth.x, y: mouth.y, size: 24, css: "background:#c8f07a;border:3px solid #7fae2c;border-radius:50%;", dx: (Math.random() - 0.5) * k.W * 0.6, dy: -60 - Math.random() * 80, fall: -160, ms: 850 }); }, 2050);
            return 2950;
          },
        };
      });
    },
  });
})();
