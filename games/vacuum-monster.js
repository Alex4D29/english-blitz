// VACUUM MONSTER (2026-12-26): one target, a messy bedroom floor (`choiceRows`). You drive a greedy googly-eyed vacuum
// cleaner: it follows the finger, and whatever its mouth reaches is slurped up. Slurp all 4 right things (phonics: 4
// pictures of the letter); its bag gets fatter each time. Dust bunnies are just for fun. A wrong thing makes it choke, go
// green and spit it out (✕, 3 lose). Tap something far away and it drives there without slurping what it passes.
(function () {
  const NEED = 4;
  const TEXT = {
    name: { en: "Vacuum Monster" }, icon: "🧹", instruction: { en: "SUCK THEM\nALL UP!" },
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. There are 4 of them on the floor."],
        ["👆", "Drag the vacuum monster over them. SLURP!"],
        ["✨", "Slurp up all 4 to win. Eat the dust too, just for fun!"],
      ],
      tips: ["Go round the wrong ones! They make it choke. Three of those and you lose.", "You can tap a thing, and the vacuum drives to it.", "Tap the card to hear it again."],
    } }),
    slurp: ["SLURP!", "SHLOOP!", "YUM!", "SLURP!"], yuck: "BLEURGH!", win: "ALL CLEAN!",
  };
  const VAC = `<svg viewBox="0 0 200 250"><g stroke="#111" stroke-width="6" stroke-linejoin="round"><path d="M100 236 Q96 262 124 274 Q150 290 120 320" fill="none" stroke-width="9"/>
    <circle cx="28" cy="196" r="20" fill="#333"/><circle cx="172" cy="196" r="20" fill="#333"/><path d="M78 40 H122 V96 H78Z" fill="#8f98a3"/><path d="M78 56 H122 M78 72 H122"/>
    <path d="M28 6 H172 Q180 40 150 48 H50 Q20 40 28 6Z" fill="#ffc42e"/><path d="M44 6 H156 V22 H44Z" fill="#3a0d18"/><path d="M56 6 V15 M74 6 V15 M92 6 V15 M110 6 V15 M128 6 V15 M144 6 V15" stroke="#fff" stroke-width="7"/>
    <path class="bod" d="M100 78 Q178 80 180 160 Q180 240 100 240 Q20 240 20 160 Q22 80 100 78Z" fill="#17b3a6"/><g class="bag"><ellipse cx="100" cy="192" rx="40" ry="32" fill="#e9fbff"/><path d="M76 200 q12 -16 24 0 q12 14 26 -4" fill="none" stroke="#9aa5ad" stroke-width="7" stroke-linecap="round"/></g></g><circle cx="42" cy="156" r="9" fill="#ff8f9c"/><circle cx="158" cy="156" r="9" fill="#ff8f9c"/></svg>`;
  const CSS = `
  .vac .wk-stage { background:repeating-linear-gradient(0deg, #0000 0 56px, #0002 56px 60px), #e0a566; }
  .vac-rug { position:absolute; left:12%; right:12%; top:12%; bottom:12%; background:#6fc3ff; border:12px dashed #fff; outline:6px solid #4aa3e8; border-radius:40px; opacity:.75; }
  .vac-i { position:absolute; left:0; top:0; width:var(--iw); height:var(--ih); margin:calc(var(--ih) * -.5) 0 0 calc(var(--iw) * -.5); box-sizing:border-box; background:#fff; color:#111; border:5px solid #111; border-radius:calc(var(--ih) * .5); box-shadow:0 5px 0 #0005; display:flex; align-items:center; justify-content:center; line-height:1; white-space:nowrap; z-index:2; }
  .vac-i.off { opacity:.4; filter:grayscale(1); } .vac-i.right { background:#7dffb3; box-shadow:0 0 0 6px #00a854; }
  .vac-d { position:absolute; left:0; top:0; width:30px; height:26px; margin:-13px 0 0 -15px; z-index:1; } .vac-d i { position:absolute; inset:0; background:#9b94a0; border:3px solid #6b6470; border-radius:46% 54% 60% 40%; animation:vac-dust .5s ease-in-out infinite alternate; } .vac-d i::before, .vac-d i::after { content:""; position:absolute; top:22%; width:8px; height:8px; background:#111; border:2px solid #fff; border-radius:50%; } .vac-d i::before { left:10%; } .vac-d i::after { right:10%; }
  .vac-v { position:absolute; left:0; top:0; width:var(--vz); height:calc(var(--vz) * 1.25); margin:calc(var(--vz) * -.05) 0 0 calc(var(--vz) * -.5); z-index:5; pointer-events:none; } .vac-v .in { position:absolute; inset:0; transform-origin:50% 5%; } .vac-v.on .in { animation:vac-hum .08s linear infinite alternate; } .vac-v svg { width:100%; height:100%; overflow:visible; }
  .vac-v .wk-eye { width:27%; top:36%; } .vac-v .wk-eye.l { left:21%; } .vac-v .wk-eye.r { right:19%; width:32%; top:34%; } .vac-v .bag, .vac-v .bod { transform-origin:100px 170px; transform:scale(var(--fat, 1)); transition:transform .25s cubic-bezier(.3, 2.2, .5, 1); }
  .vac-v.gulp .in { animation:vac-gulp .25s ease-out; } .vac-v.sick .bod { fill:#8fbf2f; } .vac-v.sick .in { animation:vac-sick .1s linear infinite alternate; } .vac-v.yay .in { animation:vac-yay .3s ease-in-out infinite alternate; }
  .vac-star { position:absolute; z-index:4; font-size:clamp(20px, 4vw, 40px); animation:vac-star .7s ease-in-out infinite alternate; pointer-events:none; }
  @keyframes vac-dust { from { transform:rotate(-8deg); } to { transform:rotate(8deg) translateY(-3px); } } @keyframes vac-hum { from { transform:translateX(-1px); } to { transform:translateX(1px); } } @keyframes vac-gulp { 40% { transform:scale(1.15, .85); } 70% { transform:scale(.92, 1.1); } } @keyframes vac-sick { from { transform:rotate(-5deg); } to { transform:rotate(5deg); } } @keyframes vac-yay { from { transform:rotate(-12deg); } to { transform:rotate(12deg); } } @keyframes vac-star { from { transform:scale(.6); } to { transform:scale(1.2) rotate(20deg); } }
  `;
  registerMicrogame({
    id: "vacuum-monster", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"], duration: 22000, hardBonusMs: 5000, input: "drag", tutorial: true,
    start(ctx) {
      const { mk, EYES, show, label } = window.WordKit, { tone, sweep, noise } = ctx.sfx, speed = ctx.speed || 1, BAD = speed >= 1.75 ? 6 : 4;
      const C = ctx.choiceRows(NEED, 3, { lowercase: true }), k = window.WordKit.shell(ctx, { id: "vac", css: CSS, need: NEED, misses: 3 });
      const wrong = C.rows.flatMap((r) => r.filter((o) => !o.right)), seen = new Set(), bads = [...wrong.filter((o) => !seen.has(o.text) && seen.add(o.text)), ...ctx.shuffle(wrong)].slice(0, BAD);
      mk("vac-rug", k.stage); const vac = mk("vac-v", k.stage, `<div class="in">${VAC}${EYES}</div>`);
      const things = ctx.shuffle([...C.rows.map((r) => r.find((o) => o.right)), ...bads]).map((o) => { const el = mk("vac-i", k.stage); el.setAttribute("aria-label", o.spoken); return { el, o, tilt: Math.random() * 20 - 10, jx: Math.random() - 0.5, jy: Math.random() - 0.5 }; });
      const dust = [...Array(12)].map(() => ({ el: mk("vac-d", k.stage, "<i></i>"), fx: 0.05 + Math.random() * 0.9, fy: 0.06 + Math.random() * 0.86 }));
      const word = things.some((t) => t.o.kind === "word"), order = {}; // which cell each thing sits in (one shuffle for a wide stage, one for a tall one)
      let done = false, busy = false, iw = 90, ih = 90, vz = 110, me = null, goal = null, only = null, last = 0, hum = 0, held = null; // only: slurp nothing but this until we get there (null = anything, false = nothing yet)
      function layout() {
        const wide = k.W > k.H, cols = wide ? 5 : 3, rows = wide ? 3 : 5, cw = k.W / cols, ch = k.H * 0.94 / rows, mid = 7;
        const cells = order[cols] = order[cols] || ctx.shuffle([...Array(15).keys()].filter((i) => i !== mid && i !== mid + cols)); // (the vacuum starts there)
        const z = Math.min(cw * 0.66, ch * 0.66, 130); iw = word ? Math.min(cw * 0.92, z * 1.7) : z; ih = word ? z * 0.6 : z; vz = Math.min(z * 1.25, 150); k.vars({ "--iw": iw, "--ih": ih, "--vz": vz });
        things.forEach((t, i) => { const c = cells[i]; t.x = ((c % cols) + 0.5) * cw + t.jx * Math.max(0, cw - iw) * 0.4; t.y = k.H * 0.02 + (Math.floor(c / cols) + 0.5) * ch + t.jy * Math.max(0, ch - ih) * 0.3; if (!t.gone) t.el.style.transform = `translate(${t.x}px, ${t.y}px) rotate(${word ? t.tilt * 0.4 : t.tilt}deg)`; label(t.el, t.o, iw - 14, ih - 10); });
        dust.forEach((d) => { d.x = d.fx * k.W; d.y = d.fy * k.H; d.el.style.transform = `translate(${d.x}px, ${d.y}px)`; });
        me = { x: k.W / 2, y: k.H * 0.48 }; goal = null; place();
      }
      const place = () => { vac.style.transform = `translate(${me.x}px, ${me.y}px)`; };
      const hit = (t, x, y, s) => Math.abs(t.x - x) < iw * 0.5 * s && Math.abs(t.y - y) < ih * 0.5 * s;
      const fromFinger = (p) => ({ x: Math.max(0, Math.min(k.W, p.x)), y: Math.max(0, Math.min(k.H, p.y - vz * 0.3)) }); // the mouth goes a little above the fingertip, so you can see it
      k.stage.addEventListener("pointerdown", (e) => {
        e.preventDefault(); if (held || done || ctx.ended) return; const p = k.xy(e.clientX, e.clientY), t = things.find((q) => !q.gone && !q.off && hit(q, p.x, p.y, 1.15));
        held = { id: e.pointerId, x: p.x, y: p.y }; only = t || false; goal = t ? { x: t.x, y: t.y } : fromFinger(p);
        try { k.stage.setPointerCapture(e.pointerId); } catch (err) { /* the tutorial's finger isn't a real pointer */ }
      });
      k.stage.addEventListener("pointermove", (e) => { if (!held || e.pointerId !== held.id) return; const p = k.xy(e.clientX, e.clientY); if (!held.moved && Math.hypot(p.x - held.x, p.y - held.y) < 14) return; held.moved = true; goal = fromFinger(p); });
      const up = (e) => { if (held && e.pointerId === held.id) held = null; }; k.stage.addEventListener("pointerup", up); k.stage.addEventListener("pointercancel", up);
      function frame() {
        const t = performance.now(), dt = last ? Math.min(50, t - last) / 1000 : 0.016; last = t; ctx.raf(frame);
        const on = !!goal && !busy && !done && !ctx.ended; vac.classList.toggle("on", on); if (!on) return;
        const f = 1 - Math.exp(-9 * dt), cap = Math.max(k.W, k.H) * 1.3 * dt, dx = (goal.x - me.x) * f, dy = (goal.y - me.y) * f, q = Math.min(1, cap / (Math.hypot(dx, dy) || 1)); me.x += dx * q; me.y += dy * q; place();
        if (held && t - hum > 130) { hum = t; noise(0.15, "bandpass", 500, 620, 0.12); }
        const there = Math.hypot(goal.x - me.x, goal.y - me.y) < vz * 0.18;
        dust.forEach((d) => { if (!d.gone && Math.hypot(d.x - me.x, d.y - me.y) < vz * 0.5) { d.gone = true; suck(d, 160); sweep(500, 900, 0.07, "sine", 0.1); } });
        const near = things.find((q2) => !q2.gone && !q2.off && hit(q2, me.x, me.y, 0.8) && (only === null || only === q2)); if (there && !near) { only = null; if (!held) goal = null; }
        if (near) eat(near);
      }
      function suck(d, ms) { d.el.style.zIndex = 4; d.el.animate([{ transform: d.el.style.transform }, { transform: `translate(${me.x}px, ${me.y + vz * 0.1}px) scale(.1) rotate(200deg)` }], { duration: ms, easing: "ease-in", fill: "forwards" }); ctx.later(() => { d.el.style.visibility = "hidden"; }, ms); }
      function eat(t) {
        if (only === t) only = null; t.gone = true; suck(t, 200); if (t.o.kind === "pic") ctx.say(t.o.spoken); sweep(250, 1100, 0.2, "sawtooth", 0.09);
        if (t.o.right) {
          const h = k.hit(); vac.classList.remove("gulp"); void vac.offsetWidth; vac.classList.add("gulp"); vac.style.setProperty("--fat", 1 + h * 0.07); k.word(TEXT.slurp[(h - 1) % 4]); tone(440 + h * 110, 0.14, "triangle", 0.12, 0.18); if (h >= NEED) win(); return;
        }
        busy = true; ctx.pauseTimer(6000); const over = k.miss(); if (over) done = true; held = null; goal = null;
        ctx.later(() => { vac.classList.add("sick"); k.word(TEXT.yuck, true); tone(130, 0.3, "sawtooth", 0.12); noise(0.3, "lowpass", 900, 200, 0.4); }, 200);
        ctx.later(() => { t.el.getAnimations().forEach((a) => a.cancel()); t.el.style.visibility = ""; t.el.style.zIndex = ""; t.el.classList.add("off"); t.off = true; t.gone = false; t.el.animate([{ transform: `translate(${me.x}px, ${me.y}px) scale(.1) rotate(500deg)` }, { transform: t.el.style.transform }], { duration: 300, easing: "ease-out" }); sweep(900, 200, 0.25, "square", 0.08); }, 620);
        ctx.later(() => { vac.classList.remove("sick"); if (over) { ctx.lose(); reveal(); return; } ctx.say(C.prompt); ctx.pauseTimer(0); busy = false; }, 1000);
      }
      function win() {
        done = true; k.win(1500); vac.classList.add("yay"); ctx.later(() => { dust.forEach((d) => { if (!d.gone) suck(d, 300); }); things.forEach((t) => { if (!t.gone) suck(t, 400); }); sweep(300, 1400, 0.4, "sawtooth", 0.08); }, 250);
        ctx.later(() => { k.word(TEXT.win); k.party(); for (let i = 0; i < 7; i++) { const s = mk("vac-star", k.stage); s.textContent = "✨"; s.style.left = `${8 + i * 13}%`; s.style.top = `${15 + (i * 37) % 65}%`; } [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, "triangle", 0.1, i * 0.08)); ctx.say(C.answer); }, 650);
      }
      function reveal() { things.forEach((t) => { if (!t.gone) t.el.classList.add(t.o.right ? "right" : "off"); }); ctx.say(C.answer); }
      k.card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!done) ctx.say(C.prompt); });
      ctx.onTimeout(() => { done = true; reveal(); });
      show(k, C); const stop = k.fit(layout); ctx.raf(frame); ctx.say(C.prompt); ctx.reveal(k.card);
      ctx.tutorial(C.target, async (f) => {
        await f.point(k.card, 800);
        for (let r = 0; r < NEED && !done; r++) { const t = things.find((x) => x.o.right && !x.gone); await f.tap(t.el); await f.until(() => k.hits > r, 3000); await f.step(); }
      });
      return () => { done = true; stop(); };
    },
  });
})();
