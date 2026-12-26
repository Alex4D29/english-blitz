// FIRE RESCUE (2026-12-26): a rhythm game (`choiceSteps`, 3 rounds) with aiming. Googly-eyed flames fill the windows of a
// tall house, each holding a sign, and a little monster shouts HELP! from the roof. Hold a finger on a flame: your fire
// engine's hose squirts wherever the finger is. The right flame shrinks and goes out (PSSSH!). A wrong one drinks the water
// and gets BIGGER (✕, 2 lose). Sweeping past a flame is free: it has to be squirted for a moment. A plain tap keeps
// squirting by itself, for little ones who only tap.
(function () {
  const NEED = 3, OUT_S = 1.1, BAD_S = 0.6;
  const TEXT = {
    name: { en: "Fire Rescue" }, icon: "🚒", instruction: { en: "PUT OUT\nTHE FIRE!" },
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find the flame with it."],
        ["👆", "Hold your finger on that flame. Squirt, squirt, squirt!"],
        ["🚒", "Put out 3 fires to save the little monster."],
      ],
      tips: ["The water goes where your finger is.", "Squirt a wrong flame and it gets bigger! Two of those and you lose.", "Tap the card to hear it again."],
    } }),
    out: ["PSSSH!", "FIRE OUT!", "SPLASH!"], big: "TOO HOT!", win: "MY HERO!", help: "HELP!",
  };
  const FLAME = `<svg viewBox="0 0 200 200"><path class="o" d="M100 4 Q112 40 140 48 Q150 34 146 18 Q196 66 188 126 Q182 196 100 196 Q18 196 12 126 Q6 80 44 34 Q46 58 64 62 Q88 44 100 4Z" fill="#ff5a1f" stroke="#111" stroke-width="6" stroke-linejoin="round"/><path d="M100 60 Q112 84 136 88 Q168 110 160 148 Q150 184 100 184 Q50 184 40 148 Q34 112 64 92 Q90 90 100 60Z" fill="#ffc62e"/><path class="mo" d="M78 116 Q100 122 122 116 Q118 134 100 134 Q82 134 78 116Z" fill="#6b0f1f" stroke="#111" stroke-width="4"/></svg>`;
  const TRUCK = `<svg viewBox="0 0 260 130"><g stroke="#111" stroke-width="5" stroke-linejoin="round"><path d="M8 62 H128 V30 Q128 10 150 10 H222 Q246 10 250 40 V108 H8Z" fill="#e8323c"/><path d="M8 82 H128 M8 92 H128" stroke="#fff" stroke-width="7"/><path d="M8 62 H128 V108 H8Z" fill="none"/><path d="M12 50 H122 M12 60 H122 M24 50 V60 M46 50 V60 M68 50 V60 M90 50 V60 M112 50 V60" fill="none"/><path d="M142 22 H232 Q238 40 236 58 H142Z" fill="#bfe9ff"/><rect class="lamp" x="172" y="1" width="36" height="12" rx="5" fill="#3fb6ff"/><circle cx="50" cy="110" r="17" fill="#333"/><circle cx="50" cy="110" r="6" fill="#ddd"/><circle cx="196" cy="110" r="17" fill="#333"/><circle cx="196" cy="110" r="6" fill="#ddd"/></g><circle cx="146" cy="76" r="8" fill="#ff9aa8"/><circle cx="236" cy="76" r="8" fill="#ff9aa8"/><path class="grin" d="M158 66 Q191 74 224 66 Q220 92 191 92 Q162 92 158 66Z" fill="#6b0f1f" stroke="#111" stroke-width="5" stroke-linejoin="round"/><path class="grin" d="M166 71 Q191 77 216 71 L214 77 Q191 82 168 77Z" fill="#fff"/><path class="sulk" d="M166 90 Q191 68 216 90" fill="none" stroke="#111" stroke-width="6" stroke-linecap="round"/></svg>`;
  const CSS = `
  .fir .wk-stage { background:linear-gradient(#2b2a63, #ff9a5a 88%, #555 88%); cursor:crosshair; }
  .fir-house { position:absolute; left:3%; right:3%; top:17%; bottom:12%; background:repeating-linear-gradient(0deg, transparent 0 20px, #0003 20px 23px), repeating-linear-gradient(90deg, #c4694a 0 44px, #b55c3f 44px 47px); border:6px solid #111; } .fir-house::before { content:""; position:absolute; left:-14px; right:-14px; top:-16px; height:18px; background:#6b3a2a; border:5px solid #111; border-radius:6px; }
  .fir-win { position:absolute; left:0; top:0; width:var(--ww); height:var(--fz); margin:calc(var(--fz) * -.5) 0 0 calc(var(--ww) * -.5); background:#1d1330; border:7px solid #f3e3c3; outline:5px solid #111; box-sizing:border-box; border-radius:8px; }
  .fir-f { position:absolute; left:0; top:0; width:var(--fz); height:var(--fz); margin:calc(var(--fz) * -.52) 0 0 calc(var(--fz) * -.5); z-index:3; } .fir-f .gr { position:absolute; inset:0; transform-origin:50% 100%; transform:scale(var(--s, 1)); } .fir-f .in { position:absolute; inset:0; transform-origin:50% 100%; animation:fir-lick .32s ease-in-out infinite alternate; } .fir-f svg { width:100%; height:100%; }
  .fir-f .wk-eye { width:20%; top:35%; } .fir-f .wk-eye.l { left:27%; } .fir-f .wk-eye.r { right:26%; width:23%; top:33%; }
  .fir-f .sgn { position:absolute; left:50%; bottom:2%; transform:translateX(-50%); width:var(--sw); height:var(--sh); box-sizing:border-box; background:#fff; color:#111; border:5px solid #111; border-radius:14px; display:flex; align-items:center; justify-content:center; line-height:1; white-space:nowrap; z-index:4; }
  .fir-f.wet .in { animation:fir-wet .08s linear infinite alternate; } .fir-f.big { z-index:5; } .fir-f.big .o { fill:#c81fff; } .fir-f.big .in { animation:fir-laugh .16s linear infinite alternate; } .fir-f.gone .gr { visibility:hidden; } .fir-f.off { opacity:.5; } .fir-f.right .sgn { background:#7dffb3; box-shadow:0 0 0 6px #00a854; }
  .fir-puff { position:absolute; width:60px; height:60px; margin:-30px; background:#fff; border:4px solid #111; border-radius:50%; z-index:6; pointer-events:none; animation:fir-puff .8s ease-out forwards; }
  .fir-truck { position:absolute; left:50%; bottom:1%; width:var(--tw); margin-left:calc(var(--tw) * -.5); z-index:7; pointer-events:none; } .fir-truck svg { display:block; width:100%; } .fir-truck .lamp { animation:fir-lamp .4s steps(2) infinite; } .fir-me { position:absolute; left:12%; bottom:56%; }
  .fir-truck .tin { position:relative; transform-origin:50% 100%; animation:fir-chug .35s ease-in-out infinite alternate; } .fir-truck .wk-eye { width:15%; top:12%; } .fir-truck .wk-eye.l { left:57%; } .fir-truck .wk-eye.r { right:9%; width:17%; top:9%; } .fir-truck .sulk { display:none; } .fir-truck.sad .sulk { display:block; } .fir-truck.sad .grin { display:none; } .fir-truck.yay .tin { animation:fir-yay .25s ease-in-out infinite alternate; }
  .fir-water { position:absolute; inset:0; width:100%; height:100%; z-index:6; pointer-events:none; } .fir-water path { fill:none; stroke-linecap:round; } .fir-water .a { stroke:#111; } .fir-water .b { stroke:#3fb6ff; } .fir-water .c { stroke:#e6f8ff; stroke-dasharray:18 16; animation:fir-flow .18s linear infinite; }
  .fir-spl { position:absolute; left:0; top:0; width:70px; height:70px; margin:-35px; z-index:6; pointer-events:none; } .fir-spl i { position:absolute; inset:0; background:radial-gradient(circle, #fff 20%, #8fdcff 45%, transparent 68%); border-radius:50%; animation:fir-spl .16s linear infinite alternate; }
  .fir-vic { position:absolute; left:0; top:0; width:var(--vz); height:var(--vz); margin:calc(var(--vz) * -1) 0 0 calc(var(--vz) * -.5); z-index:8; pointer-events:none; } .fir-vic .bd { position:absolute; inset:0; background:#9c6bff; border:5px solid #111; border-radius:50% 50% 38% 38%; animation:fir-hop .3s ease-in-out infinite alternate; } .fir-vic .wk-eye { width:36%; top:20%; } .fir-vic .wk-eye.l { left:10%; } .fir-vic .wk-eye.r { right:10%; } .fir-vic .m { position:absolute; left:34%; top:62%; width:32%; height:22%; background:#6b0f1f; border:3px solid #111; border-radius:50%; }
  .fir-help { position:absolute; left:105%; top:0; padding:2px 10px; background:#fff; color:#e8323c; border:4px solid #111; border-radius:12px; font-size:clamp(14px, 3vw, 22px); animation:fir-hop .4s ease-in-out infinite alternate; } .fir-vic.ok .fir-help { display:none; }
  @keyframes fir-lick { from { transform:scale(1, .97) skewX(-3deg); } to { transform:scale(.97, 1.05) skewX(3deg); } } @keyframes fir-wet { from { transform:translateX(-3%); } to { transform:translateX(3%); } } @keyframes fir-laugh { from { transform:rotate(-4deg); } to { transform:rotate(4deg); } } @keyframes fir-puff { from { transform:scale(.3); } to { transform:translateY(-90px) scale(1.5); opacity:0; } }
  @keyframes fir-chug { to { transform:scale(1.015, .975); } } @keyframes fir-yay { from { transform:rotate(-3deg); } to { transform:rotate(3deg) translateY(-7%); } } @keyframes fir-lamp { 50% { fill:#ffe95c; } } @keyframes fir-flow { to { stroke-dashoffset:-34; } } @keyframes fir-spl { from { transform:scale(.8); } to { transform:scale(1.25); } } @keyframes fir-hop { to { transform:translateY(-10%); } }
  `;
  registerMicrogame({
    id: "fire-rescue", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"], duration: 24000, hardBonusMs: 5000, input: "drag", tutorial: true,
    start(ctx) {
      const { mk, EYES, show, label } = window.WordKit, { tone, sweep, noise } = ctx.sfx, speed = ctx.speed || 1, N = speed >= 1.75 ? 4 : 3, M = window.Mascot;
      const S = ctx.choiceSteps(NEED, N, { lowercase: true }), k = window.WordKit.shell(ctx, { id: "fir", css: CSS, need: NEED, misses: 2 });
      mk("fir-house", k.stage); const vic = mk("fir-vic", k.stage, `<div class="bd"></div>${EYES}<div class="m"></div><div class="fir-help">${TEXT.help}</div>`);
      const truck = mk("fir-truck", k.stage, `<div class="tin">${TRUCK}${EYES}<div class="fir-me"></div></div>`), me = M.el("var(--mez)"); truck.querySelector(".fir-me").appendChild(me);
      const water = document.createElementNS("http://www.w3.org/2000/svg", "svg"); water.setAttribute("class", "fir-water"); water.innerHTML = '<path class="a"/><path class="b"/><path class="c"/>'; k.stage.appendChild(water);
      const spl = mk("fir-spl", k.stage, "<i></i>"), paths = [...water.children];
      let n = 0, done = false, busy = false, fires = [], wins = [], fz = 150, tw = 200, aim = null, last = 0, hiss = 0; // aim: { id, x, y, tap (keeps going by itself) }
      function layout() {
        const cols = k.W < k.H * 0.75 && N === 4 ? 2 : N, rows = N / cols, top = k.H * 0.19, room = k.H * 0.8 - top;
        tw = Math.min(k.W * 0.58, k.H * 0.56, 350); fz = Math.min(k.W * 0.92 / cols * 0.88, room / rows * 0.82, 250);
        const word = S.some((s) => s.row.some((o) => o.kind === "word")), ww = Math.min(k.W * 0.92 / cols * 0.94, fz * 1.2), sw = word ? ww * 1.02 : fz * 0.48, sh = word ? fz * 0.3 : fz * 0.42;
        k.vars({ "--fz": fz, "--ww": ww, "--sw": sw, "--sh": sh, "--tw": tw, "--mez": tw * 0.28, "--vz": Math.min(k.H * 0.12, 76) });
        const put = (el, i) => { const x = k.W * 0.04 + ((i % cols) + 0.5) * k.W * 0.92 / cols, y = top + (Math.floor(i / cols) + 0.5) * room / rows * (rows > 1 ? 0.94 : 0.77); el.style.transform = `translate(${x}px, ${y}px)`; return { x, y }; };
        wins.forEach(put); fires.forEach((f) => { Object.assign(f, put(f.el, f.i)); label(f.sgn, f.o, sw - 12, sh - 8); });
        if (!done) vic.style.transform = `translate(${k.W * 0.5}px, ${k.H * 0.165}px)`;
      }
      function deal() {
        fires.forEach((f) => f.el.remove()); wins.forEach((w) => w.remove());
        const row = ctx.shuffle(S[n].row.slice()); wins = row.map(() => mk("fir-win", k.stage));
        fires = row.map((o, i) => { const el = mk("fir-f", k.stage, `<div class="gr"><div class="in">${FLAME}${EYES}</div><div class="sgn"></div></div>`); el.setAttribute("aria-label", o.spoken); el.querySelector(".in").style.animationDelay = `${-i * 0.13}s`; return { el, o, i, wet: 0, sgn: el.querySelector(".sgn") }; });
        layout(); fires.forEach((f) => { f.el.firstChild.animate([{ scale: 0 }, { scale: 1 }], { duration: 300, delay: f.i * 60, easing: "ease-out", fill: "backwards" }); });
      }
      const over = (x, y) => fires.find((f) => !f.off && Math.abs(f.x - x) < fz * 0.52 && Math.abs(f.y - y) < fz * 0.55);
      const dry = () => { aim = null; water.style.display = spl.style.display = "none"; fires.forEach((f) => f.el.classList.remove("wet")); };
      k.stage.addEventListener("pointerdown", (e) => {
        e.preventDefault(); if (busy || done || ctx.ended || (aim && !aim.tap)) return;
        const p = k.xy(e.clientX, e.clientY); aim = { id: e.pointerId, x: p.x, y: p.y, x0: p.x, y0: p.y, tap: false, moved: false, t: performance.now() };
        try { k.stage.setPointerCapture(e.pointerId); } catch (err) { /* the tutorial's finger isn't a real pointer */ }
      });
      k.stage.addEventListener("pointermove", (e) => { if (!aim || aim.tap || e.pointerId !== aim.id) return; const p = k.xy(e.clientX, e.clientY); aim.x = p.x; aim.y = p.y; if (Math.hypot(p.x - aim.x0, p.y - aim.y0) > 24) aim.moved = true; });
      const up = (e) => { if (!aim || aim.tap || e.pointerId !== aim.id) return; if (!aim.moved && performance.now() - aim.t < 350 && over(aim.x, aim.y)) aim.tap = true; else dry(); };
      k.stage.addEventListener("pointerup", up); k.stage.addEventListener("pointercancel", up);
      function frame() {
        const t = performance.now(), dt = last ? Math.min(100, t - last) / 1000 : 0.016; last = t; ctx.raf(frame);
        if (!aim || busy || done || ctx.ended) return;
        const a = { x: k.W / 2 - tw * 0.24, y: k.H - tw * 0.43 }, d = `M${a.x} ${a.y} Q${(a.x + aim.x) / 2} ${Math.min(a.y, aim.y) - k.H * 0.06} ${aim.x} ${aim.y}`, w = Math.max(10, tw * 0.07);
        water.style.display = spl.style.display = "block"; paths.forEach((p, i) => { p.setAttribute("d", d); p.setAttribute("stroke-width", [w + 9, w, w * 0.35][i]); }); spl.style.transform = `translate(${aim.x}px, ${aim.y}px)`;
        if (t - hiss > 110) { hiss = t; noise(0.13, "bandpass", 2600, 1800, 0.14); }
        const f = over(aim.x, aim.y);
        fires.forEach((q) => { q.el.classList.toggle("wet", q === f); if (q !== f && !q.off) q.wet = Math.max(0, q.wet - dt * 0.4); if (!q.off) q.el.style.setProperty("--s", q.o.right ? 1 - 0.65 * Math.min(1, q.wet / OUT_S) : 1 + 0.12 * Math.min(1, q.wet / BAD_S)); });
        if (!f) return; f.wet += dt; if (f.o.right && f.wet >= OUT_S) good(f); else if (!f.o.right && f.wet >= BAD_S) bad(f);
      }
      function good(f) {
        busy = true; ctx.pauseTimer(6000); dry(); k.hit(); f.el.classList.add("gone"); k.word(TEXT.out[n % 3]); M.mood(me, "cheer"); truck.classList.add("yay"); if (f.o.kind === "pic") ctx.say(f.o.spoken);
        for (let i = 0; i < 5; i++) { const p = mk("fir-puff", k.stage); p.style.left = `${f.x + (i - 2) * fz * 0.17}px`; p.style.top = `${f.y + fz * 0.2 - (i % 2) * 20}px`; ctx.later(() => p.remove(), 800); }
        noise(0.6, "highpass", 3000, 6000, 0.35); [523, 659, 784].forEach((q, i) => tone(q, 0.12, "triangle", 0.09, 0.3 + i * 0.08));
        if (n + 1 >= NEED) {
          done = true; k.win(1900); fires.forEach((q) => { if (q !== f) q.el.classList.add("gone"); }); vic.classList.add("ok"); ctx.say(S[n].answer); const to = { x: k.W / 2 - tw * 0.06, y: k.H - tw * 0.29 };
          ctx.later(() => { vic.animate([{ transform: `translate(${k.W * 0.5}px, ${k.H * 0.165}px)` }, { transform: `translate(${k.W * 0.62}px, ${k.H * 0.05}px) rotate(180deg)`, offset: 0.3 }, { transform: `translate(${to.x}px, ${to.y}px) rotate(360deg)` }], { duration: 700, easing: "ease-in", fill: "forwards" }); sweep(900, 300, 0.7, "sine", 0.15); }, 350);
          ctx.later(() => { k.word(TEXT.win); k.party(); tone(784, 0.2, "triangle", 0.12); tone(1047, 0.3, "triangle", 0.12, 0.12); }, 1080); return;
        }
        ctx.later(() => { if (done || ctx.ended) return; n++; M.mood(me, null); truck.classList.remove("yay"); deal(); show(k, S[n], true); ctx.say(S[n].prompt); ctx.pauseTimer(700); busy = false; }, 1100);
      }
      function bad(f) {
        busy = true; ctx.pauseTimer(6000); dry(); const over2 = k.miss(); if (over2) done = true; if (f.o.kind === "pic") ctx.say(f.o.spoken);
        f.el.classList.add("big"); f.el.style.setProperty("--s", 1.4); k.word(TEXT.big, true); M.mood(me, "sad"); truck.classList.add("sad"); noise(0.5, "lowpass", 500, 1600, 0.45); [0.1, 0.26, 0.42].forEach((d) => tone(230, 0.1, "sawtooth", 0.09, d));
        ctx.later(() => { f.el.classList.remove("big"); f.el.classList.add("off"); f.off = true; f.el.style.setProperty("--s", 1); if (over2) { ctx.lose(); reveal(); return; } M.mood(me, null); truck.classList.remove("sad"); ctx.say(S[n].prompt); ctx.pauseTimer(0); busy = false; }, 1050);
      }
      function reveal() { dry(); fires.forEach((f) => { f.el.style.setProperty("--s", 1); f.el.classList.add(f.o.right ? "right" : "off"); }); M.mood(me, "sad"); truck.classList.add("sad"); ctx.say(S[n].answer); }
      k.card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!done) ctx.say(S[n].prompt); });
      ctx.onTimeout(() => { done = true; reveal(); });
      show(k, S[0]); deal(); dry(); const stop = k.fit(layout); ctx.raf(frame); ctx.say(S[0].prompt); ctx.reveal(k.card);
      ctx.tutorial(S.map((s) => s.target), async (f) => {
        await f.point(k.card, 800);
        for (let r = 0; r < NEED && !done; r++) {
          await f.until(() => !busy && n === r, 6000); const it = fires.find((x) => x.o.right), g = k.wrap.parentNode;
          const spot = () => { const s = k.stage.getBoundingClientRect(), b = g.getBoundingClientRect(); return { x: s.left - b.left + it.x, y: s.top - b.top + it.y }; };
          await f.drag(truck, spot, 600, OUT_S * 2000 + 700); if (k.hits === r) await f.tap(it.el); await f.until(() => k.hits > r, 3000); await f.step();
        }
      });
      return () => { done = true; stop(); };
    },
  });
})();
