// YETI HAIRCUT (2026-12-27): a letter tracing game (js/tracer.js). Shave the letter into a huge fluffy yeti with buzzing
// clippers: fur flies, a bald pink letter is left. Then a mirror: he loves it, or he screams. 3 yetis, each a new colour.
(function () {
  const TEXT = {
    name: { en: "Yeti Haircut" }, icon: "💈", instruction: { en: "SHAVE THE\nLETTER!" },
    howTo: { en: { steps: [["💈", "The yeti wants a letter in his fur."], ["👆", "Drag the clippers along the dotted lines. BZZZZ!"], ["💖", "Shave the whole letter, then see if he likes it. Do 3 yetis!"]], tips: window.Tracer.tips } },
    love: ["GORGEOUS!", "I LOVE IT!", "SO PRETTY!"], hate: ["AAAAARGH!", "MY FUR!!", "WHAT?!"],
  };
  const FUR = [["#f2fbff", "#b9dcee", "#7fb0cb"], ["#e4d4ff", "#bda0ea", "#9073c9"], ["#c8f7dc", "#8ad6ad", "#57ad80"]];
  const CSS = `
  .yeh .wk-stage { background:linear-gradient(180deg, #7cc8f0 0 60%, #ffffff 60%); }
  .yeh-hill { position:absolute; left:-10%; right:-10%; top:34%; height:40%; background:#a9dcf5; clip-path:polygon(0 100%, 0 60%, 14% 12%, 26% 58%, 38% 24%, 52% 70%, 66% 8%, 80% 60%, 90% 26%, 100% 64%, 100% 100%); }
  .yeh-in { position:absolute; inset:0; transform-origin:50% 90%; } .yeh-in > svg.fur { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
  .yeh-in.buzz { animation:yeh-buzz .07s linear infinite alternate; } .yeh-in.love { animation:yeh-love .35s ease-in-out infinite alternate; } .yeh-in.hate { animation:yeh-hate .06s linear infinite alternate; }
  .yeh-arm { transform-box:fill-box; transition:transform .2s; } .yeh-arm.l { transform-origin:80% 10%; } .yeh-arm.r { transform-origin:20% 10%; } .yeh-in:is(.love, .hate) .yeh-arm.l { transform:rotate(120deg); } .yeh-in:is(.love, .hate) .yeh-arm.r { transform:rotate(-120deg); }
  .yeh-clip { position:absolute; width:58px; height:104px; margin:-6px 0 0 -29px; transform:rotate(-24deg); transform-origin:50% 6px; } .on .yeh-clip svg { animation:yeh-buzz .05s linear infinite alternate; }
  .yeh-mir { position:absolute; z-index:14; width:var(--mz); height:calc(var(--mz) * 1.5); margin:calc(var(--mz) * -.5) 0 0 calc(var(--mz) * -.5); } .yeh-mir::before { content:""; position:absolute; left:42%; bottom:0; width:16%; height:42%; background:#e0399b; border:4px solid #111; border-radius:8px; }
  .yeh-mir .gl { position:absolute; left:0; top:0; width:100%; height:66%; box-sizing:border-box; border:9px solid #e0399b; outline:4px solid #111; border-radius:50%; background:linear-gradient(135deg, #dff6ff 40%, #fff 45% 52%, #dff6ff 57%); overflow:hidden; }
  @keyframes yeh-buzz { from { transform:translateX(-1.5px); } to { transform:translateX(1.5px); } } @keyframes yeh-love { from { transform:rotate(-4deg); } to { transform:rotate(4deg) translateY(-8px); } } @keyframes yeh-hate { from { transform:translateX(-7px) scale(1.03); } to { transform:translateX(7px) scale(1.03); } }
  `;
  const CLIP = '<svg viewBox="0 0 58 104"><g stroke="#111" stroke-width="4" stroke-linejoin="round"><path d="M8 22 V6 L14 14 L20 4 L26 14 L32 4 L38 14 L44 4 L50 14 V22Z" fill="#dfe6ea"/><rect x="6" y="20" width="46" height="80" rx="16" fill="#ff4d6d"/><rect x="20" y="42" width="18" height="24" rx="8" fill="#ffe95c"/></g></svg>';
  registerMicrogame({
    id: "yeti-haircut", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base,
    start(ctx) {
      return window.Tracer.start(ctx, "yeh", CSS, (a) => {
        const { mk, host, k } = a, { tone, sweep, noise } = ctx.sfx; let col = FUR[0], last = 0, paintStop = 0, love = Math.random() < 0.5, F = { x: 0, y: 0, w: 100 };
        k.stage.insertBefore(mk("yeh-hill", null), host); const inn = mk("yeh-in", host, '<svg class="fur"></svg>'), fur = inn.firstChild, face = a.face(inn);
        const jag = [...Array(120)].map(() => Math.random()), tufts = [...Array(150)].map(() => [Math.random() * 6.283, Math.sqrt(Math.random()) * 0.9, Math.random()]);
        // A furry oval: a jagged edge all the way round
        const oval = (cx, cy, rx, ry, m, d, cls = "") => { const at = (t, o) => `${(cx + Math.cos(t) * rx * o).toFixed(1)} ${(cy + Math.sin(t) * ry * o).toFixed(1)}`, u = 6.2832 / m; let p = `M${at(0, 1)}`; for (let i = 0; i < m; i++) { const t = i * u, o = 1 + d * (0.7 + jag[i % 120] * 0.8), s = Math.cos(t) > 0 ? 1 : -1, tip = t + u * (0.5 + 0.55 * s); p += `Q${at(t + u * (s > 0 ? 0.3 : -0.1), o)} ${at(tip, o)}Q${at(t + u * (s > 0 ? 1.1 : 0.7), 1 + d * 0.3)} ${at(t + u, 1)}`; } return `<path class="${cls}" d="${p}Z" fill="${col[0]}" stroke="#111" stroke-width="5" stroke-linejoin="round"/>`; };
        return {
          mount: inn, w: 18, tool: `<div class="yeh-clip">${CLIP}</div>`, guide: ["#0000", "#34718f"],
          layers: () => [{ c: col[2], w: 27, dash: [1.4, 2.6], butt: true }, { c: col[2], w: 21 }, { c: "#ffb9a6", w: 18 }, { c: "#ffd3c6", w: 7 }],
          layout(W, H) {
            const rx = Math.min(W * 0.46, H * 0.62), cx = W / 2, cy = H * 0.6, ry = H * 0.58; F = { x: cx, y: H * 0.125, w: Math.min(rx * 0.8, H * 0.3) };
            fur.setAttribute("viewBox", `0 0 ${W} ${H}`);
            fur.innerHTML = oval(cx - rx * 0.98, H * 0.66, rx * 0.2, H * 0.24, 17, 0.2, "yeh-arm l") + oval(cx + rx * 0.98, H * 0.66, rx * 0.2, H * 0.24, 17, 0.2, "yeh-arm r") + oval(cx, cy, rx, ry, 46, 0.085)
              + tufts.map(([t, r, z]) => { const x = cx + Math.cos(t) * rx * r, y = cy + Math.sin(t) * ry * r, l = 7 + z * 9; return `<path d="M${x.toFixed(1)} ${y.toFixed(1)}q${(l * 0.2).toFixed(1)} ${l.toFixed(1)} ${(z * 8 - 4).toFixed(1)} ${(l * 1.7).toFixed(1)}" fill="none" stroke="${col[1]}" stroke-width="4" stroke-linecap="round"/>`; }).join("");
            face.style.setProperty("--fw", `${F.w}px`); face.style.transform = `translate(${F.x}px, ${F.y}px)`;
            return { x: cx, y: H * 0.635, w: rx * 1.55, h: H * 0.67 };
          },
          paint(x, y) {
            const t = performance.now(); if (t - last < 45) return; last = t; inn.classList.add("buzz"); tone(95 + Math.random() * 12, 0.07, "sawtooth", 0.07);
            for (let i = 0; i < 2; i++) a.bit({ x, y, size: 16 + Math.random() * 14, css: `background:${col[i % 2]};border:2px solid ${col[2]};border-radius:60% 40% 70% 30%;`, dx: (Math.random() - 0.5) * 240, dy: -40 - Math.random() * 90, fall: 220, ms: 800 });
            clearTimeout(paintStop); paintStop = ctx.later(() => inn.classList.remove("buzz"), 120);
          },
          next(n) {
            col = FUR[n % 3]; inn.className = "yeh-in"; face.className = "trc-face"; host.animate([{ transform: `translateX(${k.W}px)` }, { transform: "none" }], { duration: 480, easing: "cubic-bezier(.2,1.3,.4,1)" }); if (n) ctx.sfx.whoosh(); return 480;
          },
          done(n) {
            inn.classList.remove("buzz"); const W = k.W, H = k.H, wide = W > H * 1.1, z = Math.min(W * 0.32, H * 0.42), mx = wide ? W * 0.5 + Math.min(W * 0.36, H * 0.72) : W * 0.8, my = H * 0.3, good = love; love = !love;
            const mir = mk("yeh-mir", k.stage, '<div class="gl"></div>'); mir.style.cssText = `--mz:${z}px; left:${mx}px; top:${my}px;`; const twin = a.face(mir.firstChild); twin.style.cssText = `--fw:${z * 0.56}px; transform:translate(${z * 0.45}px, ${z * 0.42}px);`; mir.firstChild.style.backgroundColor = col[0];
            mir.animate([{ transform: `translate(${W * 0.5}px, 40px) rotate(40deg)` }, { transform: "none" }], { duration: 350, easing: "cubic-bezier(.2,1.4,.4,1)" }); sweep(300, 900, 0.25, "sine", 0.1);
            const say = TEXT[good ? "love" : "hate"][n % 3];
            ctx.later(() => { [face, twin].forEach((f) => f.classList.add(good ? "happy" : "scream")); inn.classList.add(good ? "love" : "hate"); a.word(say, W / 2, H * 0.42, !good);
              if (good) { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, "triangle", 0.12, i * 0.09)); for (let i = 0; i < 9; i++) ctx.later(() => a.bit({ x: F.x + (Math.random() - 0.5) * F.w * 2, y: F.y + 20, text: "💖", size: 30, dx: (Math.random() - 0.5) * 160, dy: -60, fall: -140, ms: 1000 }), i * 90); }
              else { sweep(500, 1500, 0.7, "sawtooth", 0.1); noise(0.5, "bandpass", 900, 2400, 0.2); } }, 750);
            ctx.later(() => mir.remove(), 2250); return 2300;
          },
          timeout() { face.className = "trc-face scream"; },
        };
      });
    },
  });
})();
