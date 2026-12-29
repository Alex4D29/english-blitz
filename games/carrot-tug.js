// CARROT TUG (2026-12-29): a rhythm game (`choiceSteps`, 3 rounds): scrape, then pull. A vegetable patch with leaves poking out of
// heaps of soil, each with an answer on a sign. Rub the soil off the right one, then drag it UP: it stretches… POP! An ENORMOUS
// carrot. Pull up a wrong one and it's a grumpy worm, who yanks you back (✕, 2 lose). Scraping the wrong heap costs nothing.
// Pulling needs a FRESH touch: the finger that dug can't pull it up by accident. Taps show RUB!, then PULL!.
(function () {
  const NEED = 3, DIG = 5, TAP = 0.25; // (DIG: in heap widths of rubbing)
  const TEXT = {
    name: { en: "Carrot Tug" }, icon: "🥕", instruction: { en: "DIG IT AND\nPULL IT UP!" },
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find the sign with it."],
        ["🧤", "Rub the soil away under that sign."],
        ["🥕", "Then pull the leaves UP! POP! Pull up 3 giant carrots to win."],
      ],
      tips: ["Slide your finger up, as high as you can.", "A wrong one is a grumpy worm! Two of those and you lose.", "Tap the card to hear it again."],
    } }),
    pop: ["POP!", "WHOPPER!", "HUGE!"], rub: "RUB!", sayRub: "Rub the soil away!", pull: "PULL!", sayPull: "Pull it up!", worm: "OI!", win: "CARROT CHAMPION!",
  };
  const K = 'stroke="#111" stroke-width="6" stroke-linejoin="round"';
  const LEAF = `<g ${K} fill="#4fb84a"><path d="M100 84 Q60 60 40 14 Q86 22 100 84Z"/><path d="M100 84 Q140 60 160 14 Q114 22 100 84Z"/><path d="M100 86 Q78 40 100 2 Q122 40 100 86Z" fill="#6fd25c"/></g>`;
  const CARROT = `<svg viewBox="0 0 200 400">${LEAF}<path d="M100 78 Q176 78 168 150 Q156 280 100 394 Q44 280 32 150 Q24 78 100 78Z" fill="#ff8a2a" ${K}/><path d="M40 190 h34 M160 230 h-34 M62 270 h26 M138 304 h-22" stroke="#c95f10" stroke-width="7" stroke-linecap="round"/><path d="M66 172 Q100 206 134 172 Q128 212 100 212 Q72 212 66 172Z" fill="#7a1022" ${K}/></svg>`;
  const WORM = `<svg viewBox="0 0 200 400">${LEAF}<path d="M100 78 Q158 78 156 136 V394 H44 V136 Q42 78 100 78Z" fill="#ff9fb5" ${K}/><path d="M46 226 Q100 246 154 226 M46 272 Q100 292 154 272 M46 318 Q100 338 154 318" fill="none" stroke="#d96a86" stroke-width="7"/><path d="M58 110 L90 126 M142 110 L110 126" stroke="#111" stroke-width="9" stroke-linecap="round"/><path d="M74 200 Q100 178 126 200" fill="none" stroke="#111" stroke-width="8" stroke-linecap="round"/></svg>`;
  const HEAP = `<svg viewBox="0 0 200 90" preserveAspectRatio="none"><path d="M4 90 Q14 52 48 44 Q62 10 100 12 Q142 8 154 42 Q190 52 196 90Z" fill="#9a6236" ${K}/></svg>`, SPECK = [[50, 60], [92, 36], [136, 58], [110, 72], [70, 78]].map(([x, y]) => `<i style="left:${x / 2}%;top:${y}%"></i>`).join("");
  const GLOVE = '<svg viewBox="0 0 100 100"><path d="M22 94 V60 Q4 48 12 38 Q22 34 30 46 V16 Q30 6 40 6 Q50 6 50 16 V10 Q52 2 60 4 Q68 6 68 16 V20 Q72 12 80 16 Q86 20 84 32 V66 Q84 80 78 94Z" fill="#ffd400" stroke="#111" stroke-width="6" stroke-linejoin="round"/></svg>';
  const CSS = `
  .crt .wk-stage { background:linear-gradient(#9fe0ff, #d8f4ff 60%); }
  .crt-g { position:absolute; left:0; right:0; top:var(--gy); bottom:0; background:repeating-linear-gradient(0deg, #7d4e29 0 16px, #8a5830 16px 32px); border-top:7px solid #111; z-index:4; pointer-events:none; } .crt-g::before { content:""; position:absolute; left:0; right:0; top:0; height:14px; background:#6cc24a; border-bottom:4px solid #3f8f2c; }
  .crt-v { position:absolute; left:0; top:0; width:var(--vz); height:calc(var(--vz) * 2); margin-left:calc(var(--vz) * -.5); z-index:3; pointer-events:none; } .crt-v.out { z-index:9; } .crt-v .in { position:absolute; inset:0; transform-origin:50% 20%; animation:crt-sway 1.2s ease-in-out infinite alternate; } .crt-v svg { width:100%; height:100%; overflow:visible; } .crt-v .wk-eye { width:20%; top:28%; } .crt-v .wk-eye.l { left:28%; } .crt-v .wk-eye.r { right:27%; }
  .crt-c { position:absolute; left:0; top:0; width:0; height:0; z-index:6; pointer-events:none; } .crt-heap { position:absolute; left:calc(var(--hz) * -.5); bottom:-12px; width:var(--hz); height:calc(var(--hz) * .5); transform-origin:50% 100%; transform:scaleY(calc(1 - var(--p, 0) * .9)); } .crt-heap svg { width:100%; height:100%; overflow:visible; } .crt-heap i { position:absolute; width:9%; height:9%; background:#6e4424; border-radius:50%; } .crt-c.bare .crt-heap { opacity:0; transition:opacity .15s; }
  .crt-post { position:absolute; left:calc(var(--sw) * -.5); top:max(18px, calc(var(--vz) * .38)); width:var(--sw); height:var(--sh); box-sizing:border-box; background:#fff6df; color:#111; border:5px solid #111; border-radius:12px; display:flex; align-items:center; justify-content:center; line-height:1; white-space:nowrap; box-shadow:0 5px 0 rgba(0,0,0,.35); }
  .crt-c.off .crt-post { opacity:.4; } .crt-c.right .crt-post { background:#7dffb3; box-shadow:0 0 0 7px #00a854; } .crt-c.rub .crt-heap { animation:crt-shake .1s linear infinite alternate; }
  .crt-gl { position:absolute; left:0; top:0; visibility:hidden; z-index:11; pointer-events:none; } .crt-gl svg { position:absolute; width:74px; left:-37px; top:-30px; overflow:visible; } .crt .wk-rub > b { top:32px; }
  .crt-dirt { position:absolute; width:15px; height:12px; margin:-6px; background:#b57c46; border:3px solid #111; border-radius:4px; z-index:8; pointer-events:none; }
  .crt-pull { position:absolute; width:0; height:0; z-index:19; pointer-events:none; display:none; } .crt-pull u { position:absolute; left:-24px; bottom:0; width:48px; height:calc(var(--vz) * .8); background:#111; clip-path:polygon(50% 0, 100% 34%, 70% 34%, 70% 100%, 30% 100%, 30% 34%, 0 34%); } .crt-pull u::after { content:""; position:absolute; inset:8px 6px 5px; background:#ffe95c; clip-path:inherit; } .crt-pull i { position:absolute; left:-6px; bottom:0; font-style:normal; font-size:48px; line-height:1; animation:crt-up .8s ease-out infinite; } .crt-pull b { position:absolute; top:8px; transform:translateX(-50%); padding:1px .5em; background:#ffe95c; color:#111; border:4px solid #111; border-radius:12px; font-size:22px; line-height:1.2; }
  @keyframes crt-sway { from { transform:rotate(-3deg); } to { transform:rotate(3deg); } } @keyframes crt-shake { from { translate:-2% 0; } to { translate:2% 0; } } @keyframes crt-up { from { transform:translateY(10%); } to { transform:translateY(calc(var(--vz) * -.62)); } }
  `;
  registerMicrogame({
    id: "carrot-tug", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"], duration: 30000, hardBonusMs: 5000, input: "drag", tutorial: true,
    start(ctx) {
      const { mk, EYES, label } = window.WordKit, { tone, sweep, noise } = ctx.sfx, N = (ctx.speed || 1) >= 1.75 ? 4 : 3;
      const S = ctx.choiceSteps(NEED, N, { lowercase: true }), k = window.WordKit.shell(ctx, { id: "crt", css: CSS, need: NEED, misses: 2 }), wordy = S.some((s) => s.row.some((o) => o.kind === "word"));
      const land = mk("", k.stage); land.style.cssText = "position:absolute;left:0;right:0;top:0;height:var(--gy)"; window.Core.scenery(land, [["cloud", 20, 34, 30], ["cloud", 68, 24, 24], ["hills", 50, 101, 100, { h: 36, c: "#a6e08c" }], ["house", 8, 101, 46, { wide: true }], ["tree", 93, 101, 46], ["fence", 50, 101, 50, { wide: true }]]);
      mk("crt-g", k.stage); const glove = mk("crt-gl", k.stage, GLOVE), hint = window.WordKit.rubHint(k, "crt-gl", GLOVE); k.stage.lastChild.insertAdjacentHTML("beforeend", `<b>${TEXT.rub}</b>`); const up = mk("crt-pull", k.stage, `<u></u><i>👆</i><b>${TEXT.pull}</b>`);
      let cs = [], vz = 150, hz = 170, gy = 200, pull = 90, c = null, knows = false, last = 0, creak = 0; // c: the finger { id, on, x, y, low, far, dug (it has been digging: it can't pull) }
      const showUp = (v) => { up.style.cssText = `display:block;left:${v.x}px;top:${gy - vz * 0.35}px`; }, hush = () => { hint.hide(); up.style.display = "none"; };
      const put = (v, y = 0) => { v.up = y; v.veg.style.transform = `translate(${v.x}px, ${gy - vz * 0.4 - y}px) scale(${1 - Math.min(0.12, y / vz * 0.16)}, ${1 + Math.min(0.2, y / vz * 0.25)})`; };
      function layout() {
        gy = k.H * 0.55; vz = Math.min(k.W / N * 0.66, k.H * 0.3, 210); hz = Math.min(k.W / N * 0.86, vz * 1.35); pull = Math.min(k.H * 0.2, 130); const big = Math.max(44, Math.min(k.H - gy - Math.max(18, vz * 0.38) - 18, k.W / N * 0.72, 190)), sw = wordy ? Math.min(k.W / N * 0.88, Math.max(vz * 1.25, 100)) : big * 1.08, sh = wordy ? Math.max(sw * 0.38, 36) : big; k.vars({ "--gy": gy, "--vz": vz, "--hz": hz, "--sw": sw, "--sh": sh });
        cs.forEach((v) => { v.x = (v.i + 0.5) * k.W / N; v.el.style.transform = `translate(${v.x}px, ${gy}px)`; put(v); label(v.sgn, v.o, sw - 16, sh - 12); });
      }
      const b = window.WordKit.beat(ctx, k, S, {
        deal(n) {
          cs.forEach((v) => { v.el.remove(); v.veg.remove(); }); c = null; glove.style.visibility = "hidden";
          cs = ctx.shuffle(S[n].row.slice()).map((o, i) => { const veg = mk("crt-v", k.stage, `<div class="in">${o.right ? CARROT : WORM}${EYES}</div>`), el = mk("crt-c", k.stage, `<div class="crt-heap aim">${HEAP}${SPECK}</div><div class="crt-post"></div>`); veg.firstChild.style.animationDelay = `${-i * 0.5}s`; el.setAttribute("aria-label", o.spoken); return { el, veg, o, i, p: 0, up: 0, sgn: el.querySelector(".crt-post") }; });
          if (k.W) layout(); cs.forEach((v) => { v.sgn.animate([{ scale: 0 }, { scale: 1.12, offset: 0.7 }, { scale: 1 }], { duration: 320, delay: v.i * 60, fill: "backwards" }); });
        },
        reveal() { drop(); hush(); cs.forEach((v) => v.el.classList.add(v.o.right ? "right" : "off")); },
      });
      const drop = () => { if (c && c.on) { c.on.el.classList.remove("rub"); if (!b.busy) back(c.on); } c = null; glove.style.visibility = "hidden"; };
      const back = (v) => { if (!v.up) return; const from = v.veg.style.transform; put(v); v.veg.animate([{ transform: from }, { transform: v.veg.style.transform }], { duration: 160, easing: "ease-in" }); sweep(420, 160, 0.14, "sine", 0.14); };
      const at = (x, y) => cs.find((v) => !v.off && Math.abs(x - v.x) < k.W / N * 0.48 && y > gy - vz * 0.75), show = (x, y) => { glove.style.visibility = "visible"; glove.style.transform = `translate(${x}px, ${y}px)`; };
      k.stage.addEventListener("pointerdown", (e) => {
        e.preventDefault(); if (c || !b.free()) return; const p = k.xy(e.clientX, e.clientY); c = { id: e.pointerId, on: at(p.x, p.y), x: p.x, y: p.y, low: p.y, far: 0 }; try { k.stage.setPointerCapture(e.pointerId); } catch (err) { /* the tutorial's finger isn't a real pointer */ } show(p.x, p.y);
      });
      k.stage.addEventListener("pointermove", (e) => {
        if (!c || e.pointerId !== c.id) return; const p = k.xy(e.clientX, e.clientY), m = Math.hypot(p.x - c.x, p.y - c.y), v0 = c.on; c.far += m; c.x = p.x; c.y = p.y; show(p.x, p.y);
        if (!b.free()) return; if (!v0 || !v0.up) { const v = at(p.x, p.y); if (v !== v0) { if (v0) v0.el.classList.remove("rub"); c.on = v; c.low = p.y; } } // (once it's being pulled, the finger keeps hold of it)
        const v = c.on; if (!v) return; if (v.p < DIG) { v.el.classList.add("rub"); if (m > 3) hint.hide(); c.dug = true; scrape(v, Math.min(0.5, m / hz), p.x, p.y); return; }
        if (c.dug) return;
        c.low = Math.max(c.low, p.y); const y = c.low - p.y; if (y > 8) up.style.display = "none"; put(v, y); const now = performance.now(); if (y > 12 && now - creak > 120) { creak = now; sweep(170 + y * 2, 230 + y * 2.4, 0.09, "sawtooth", 0.06); }
        if (y >= pull) { b.lock(); knows = true; hush(); v.el.classList.remove("rub"); c = null; glove.style.visibility = "hidden"; if (v.o.kind === "pic") ctx.say(v.o.spoken); if (v.o.right) good(v); else bad(v); }
      });
      const end = (e) => {
        if (!c || e.pointerId !== c.id) return; const v = c.on, tap = c.far < 14, was = v ? v.up : 0; drop(); if (!v || !b.free()) return;
        if (v.p < DIG) { if (tap) { scrape(v, TAP, v.x, gy - hz * 0.2); if (v.p < DIG) { hint.show(v.x, gy - hz * 0.2, hz * 0.9); if (!ctx.demo) ctx.say(TEXT.sayRub); } } } else if (tap || was < pull) { showUp(v); if (!ctx.demo) ctx.say(TEXT.sayPull); }
      };
      k.stage.addEventListener("pointerup", end); k.stage.addEventListener("pointercancel", end);
      function scrape(v, w, x, y) {
        v.p += w; v.el.style.setProperty("--p", Math.min(1, v.p / DIG)); const now = performance.now();
        if (now - last > 90) { last = now; noise(0.08, "lowpass", 900 + Math.random() * 500, 300, 0.35); const e = mk("crt-dirt", k.stage), r = (Math.random() - 0.5) * hz; e.style.left = `${x}px`; e.style.top = `${y}px`; e.animate([{ transform: "none" }, { transform: `translate(${r}px, ${-hz * 0.35}px) rotate(150deg)`, offset: 0.45 }, { transform: `translate(${r * 1.5}px, ${hz * 0.2}px) rotate(300deg)`, opacity: 0 }], { duration: 520 }); ctx.later(() => e.remove(), 520); }
        if (v.p >= DIG) { v.el.classList.add("bare"); v.el.classList.remove("rub"); hint.hide(); if (c) c.low = c.y; tone(880, 0.08, "triangle", 0.1); tone(1175, 0.1, "triangle", 0.1, 0.07); showUp(v); }
      }
      function good(v) {
        const from = v.veg.style.transform, s = Math.min(1.25, k.H * 0.94 / (vz * 2)), y = k.H * 0.5 - vz * s; v.veg.classList.add("out"); v.veg.style.transformOrigin = "50% 0"; // (it comes right out, and it's ENORMOUS)
        v.veg.animate([{ transform: from }, { transform: `translate(${v.x}px, ${-vz * 1.2}px) rotate(200deg)`, offset: 0.35 }, { transform: `translate(${k.W / 2}px, ${y}px) scale(${s}) rotate(360deg)`, offset: 0.7 }, { transform: `translate(${k.W / 2}px, ${y + 12}px) scale(${s * 1.04}, ${s * 0.96}) rotate(360deg)`, offset: 0.82 }, { transform: `translate(${k.W / 2}px, ${y}px) scale(${s}) rotate(360deg)` }], { duration: 850, fill: "forwards" });
        k.word(TEXT.pop[b.n % 3]); sweep(180, 1000, 0.12, "sine", 0.4); noise(0.08, "lowpass", 1200, 300, 0.4); [523, 659, 784].forEach((f, i) => tone(f, 0.12, "triangle", 0.09, 0.5 + i * 0.08)); if (b.right(1450, 2000)) ctx.later(() => { k.word(TEXT.win); k.party(); }, 900);
      }
      function bad(v) {
        const from = v.veg.style.transform, T = (y, sx = 1, sy = 1) => `translate(${v.x}px, ${gy - vz * 0.4 - y}px) scale(${sx}, ${sy})`; k.word(TEXT.worm, true); [0, 0.16, 0.32].forEach((d) => { tone(140, 0.12, "sawtooth", 0.12, d); tone(147, 0.12, "square", 0.07, d); }); sweep(500, 90, 0.4, "sine", 0.22, 0.85);
        v.veg.animate([{ transform: from }, { transform: T(vz * 0.95) }, { transform: T(vz * 0.95, 1.06, 0.96) }, { transform: T(vz * 0.95, 0.96, 1.04) }, { transform: T(vz * 0.95, 1.06, 0.96) }, { transform: T(vz * 0.95) }, { transform: T(-vz * 0.6) }], { duration: 1250, fill: "forwards" });
        b.wrong(1400, () => { v.off = true; v.el.classList.add("off"); v.veg.style.visibility = "hidden"; });
      }
      const stop = b.start(layout); if (!ctx.demo) ctx.later(() => { if (!knows && b.free() && cs.every((v) => !v.p)) hint.show(k.W / 2, Math.max(36, k.H * 0.1), Math.min(k.W * 0.45, 230)); }, 1700);
      b.teach(async (f) => {
        const v = cs.find((q) => q.o.right), P = (dx, dy) => () => { const g = ctx.root.getBoundingClientRect(), r = k.stage.getBoundingClientRect(); return { x: r.left - g.left + k.stage.clientLeft + v.x + dx * hz, y: r.top - g.top + k.stage.clientTop + gy + dy }; };
        for (let q = 0; q < 3 && b.free() && v.p < DIG; q++) await f.path([P(-0.35, -hz * 0.15), P(0.35, -hz * 0.15), P(-0.35, -hz * 0.15), P(0.35, -hz * 0.15), P(-0.35, -hz * 0.15), P(0, -hz * 0.15)], 230);
        for (let q = 0; q < 3 && b.free(); q++) { await f.wait(250); await f.path([P(0, -vz * 0.1), P(0, -vz * 0.1 - pull * 1.25)], 700); }
      });
      return stop;
    },
  });
})();
