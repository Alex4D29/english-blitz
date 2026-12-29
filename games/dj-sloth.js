// DJ SLOTH (2026-12-29): a rhythm game (`choiceSteps`, 3 rounds) with spinning. A very sleepy sloth is the DJ; records lie on the
// decks, each with an answer on its label. Spin the right one round and round with a finger: the beat drops, the sloth wakes up a bit
// more and the party gets wilder (lights, dancers). Spin a wrong one: WRRRKKK! and back to sleep it goes (✕, 2 lose).
// A tap shows SPIN! (a finger going round that record).
(function () {
  const NEED = 3, SPIN = 7, WRONG = 1.6, TAP = 0.25; // (in record widths; lifting off a wrong one forgets it)
  const TEXT = {
    name: { en: "DJ Sloth" }, icon: "🎧", instruction: { en: "SPIN THE\nRIGHT RECORD!" },
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find it on a record."],
        ["🎧", "Put your finger on that record and spin it round and round!"],
        ["🦥", "Spin 3 right records. The sleepy sloth wakes up and the party starts!"],
      ],
      tips: ["Keep spinning until the music starts.", "Spin a wrong one and the sloth falls asleep again. Two of those and you lose.", "Tap the card to hear it again."],
    } }),
    drop: ["DROP IT!", "OH YEAH!", "PARTY!"], spin: "SPIN!", saySpin: "Spin it round and round!", bad: "WRRRKKK!", win: "PARTY SLOTH!",
  };
  const SLOTH = `<svg viewBox="0 0 220 200"><g stroke="#111" stroke-width="6" stroke-linejoin="round"><path d="M34 200 Q30 118 110 114 Q190 118 186 200Z" fill="#a5805a"/><ellipse cx="110" cy="78" rx="82" ry="66" fill="#a5805a"/><ellipse cx="110" cy="86" rx="64" ry="48" fill="#f3dfbd"/><path d="M40 78 Q60 60 92 76 Q88 104 62 104 Q46 100 40 78Z M180 78 Q160 60 128 76 Q132 104 158 104 Q174 100 180 78Z" fill="#6e4f33"/><path d="M26 82 Q18 2 110 2 Q202 2 194 82" fill="none" stroke-width="15"/><path d="M26 82 Q18 2 110 2 Q202 2 194 82" fill="none" stroke="#ff3d8b" stroke-width="6"/><rect x="8" y="62" width="30" height="48" rx="13" fill="#ff3d8b"/><rect x="182" y="62" width="30" height="48" rx="13" fill="#ff3d8b"/></g><ellipse cx="110" cy="96" rx="13" ry="9"/><path class="zz" d="M94 116 Q110 122 126 116" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round"/><path class="yay" d="M82 110 Q110 122 138 110 Q134 138 110 138 Q86 138 82 110Z" fill="#7a1022" stroke="#111" stroke-width="5" stroke-linejoin="round"/></svg>`;
  const DANCER = `<svg viewBox="0 0 120 130"><g stroke="#111" stroke-width="5" stroke-linejoin="round"><path d="M26 70 Q4 54 8 26 M94 70 Q116 54 112 26 M46 108 V126 M74 108 V126" fill="none" stroke-width="10" stroke-linecap="round"/><path d="M60 18 Q104 18 102 68 Q102 114 60 114 Q18 114 18 68 Q16 18 60 18Z" fill="var(--c)"/><circle cx="46" cy="50" r="14" fill="#fff"/><circle cx="76" cy="49" r="12" fill="#fff"/></g><circle cx="49" cy="52" r="6"/><circle cx="74" cy="52" r="5"/><path d="M42 76 Q60 98 80 76Z" fill="#7a1022" stroke="#111" stroke-width="4" stroke-linejoin="round"/></svg>`;
  const CSS = `
  .djs .wk-stage { background:linear-gradient(#2a1259, #5b2095); }
  .djs-ray { position:absolute; left:50%; top:-8%; width:14%; height:80%; margin-left:-7%; transform-origin:50% 0; background:linear-gradient(var(--c), transparent); clip-path:polygon(42% 0, 58% 0, 100% 100%, 0 100%); opacity:0; transition:opacity .4s; animation:djs-ray 1.3s ease-in-out infinite alternate; animation-delay:var(--dl); pointer-events:none; } .djs-ray.on { opacity:.75; }
  .djs-ball { position:absolute; left:50%; top:0; width:var(--bl); aspect-ratio:1; margin-left:calc(var(--bl) * -.5); border:4px solid #111; border-radius:50%; background:repeating-linear-gradient(90deg, rgba(255,255,255,.7) 0 6px, transparent 6px 13px), repeating-linear-gradient(0deg, #9ab0d8 0 7px, #6c7fb0 7px 13px); }
  .djs-s { position:absolute; left:50%; bottom:calc(var(--dk) * .9); width:var(--sz); height:calc(var(--sz) * .91); margin-left:calc(var(--sz) * -.5); z-index:2; pointer-events:none; } .djs-s .in { position:absolute; inset:0; transform-origin:50% 100%; animation:djs-snooze 2.2s ease-in-out infinite alternate; } .djs-s svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; } .djs-s .yay { display:none; }
  .djs-s .wk-eye { width:16%; top:31%; overflow:hidden; } .djs-s .wk-eye.l { left:25%; } .djs-s .wk-eye.r { right:25%; } .djs-s .wk-eye::after { content:""; position:absolute; left:-10%; right:-10%; top:-10%; height:var(--lid, 92%); background:#8a6a49; border-bottom:4px solid #111; transition:height .3s; }
  .djs-s.up .in { animation:djs-groove .32s ease-in-out infinite alternate; } .djs-s.up .yay { display:block; } .djs-s.up .zz { display:none; } .djs-s.zonk .in { animation:djs-zonk 1.2s ease-out; }
  .djs-z { position:absolute; left:68%; top:4%; color:#fff; -webkit-text-stroke:2px #111; paint-order:stroke fill; font-size:calc(var(--sz) * .16); animation:djs-z 2s linear infinite; } .djs-s.awake .djs-z { display:none; }
  .djs-desk { position:absolute; left:0; right:0; bottom:0; height:var(--dk); background:linear-gradient(#4a4f66, #2e3245); border-top:6px solid #111; z-index:3; }
  .djs-r { position:absolute; left:0; top:0; width:var(--rz); height:var(--rz); margin:calc(var(--rz) * -.5) 0 0 calc(var(--rz) * -.5); z-index:4; pointer-events:none; } .djs-r .pl { position:absolute; inset:-5%; background:#c9cede; border:5px solid #111; border-radius:18px; } .djs-r .disc { position:absolute; inset:0; border:5px solid #111; border-radius:50%; background:conic-gradient(rgba(255,255,255,.3) 0 7%, transparent 13% 50%, rgba(255,255,255,.3) 50% 57%, transparent 63%), repeating-radial-gradient(circle, #1c1c26 0 5px, #34343f 5px 8px); } .djs-r .ring { position:absolute; inset:-2%; border-radius:50%; background:conic-gradient(#7dffb3 calc(var(--p, 0) * 360deg), transparent 0); }
  .djs-r .lab { position:absolute; left:50%; top:50%; width:var(--lw); height:var(--lh); transform:translate(-50%, -50%); box-sizing:border-box; background:var(--c); border:5px solid #111; border-radius:calc(var(--lh) * .5); color:#111; display:flex; align-items:center; justify-content:center; line-height:1; white-space:nowrap; } .djs-r.off { opacity:.4; } .djs-r.right .lab { background:#7dffb3; box-shadow:0 0 0 7px #00a854; } .djs-r.rub .pl { background:#fff3a0; } .djs-r.crack .disc { animation:djs-crack .08s linear 10 alternate; background-color:#e8323c; }
  .djs-d { position:absolute; bottom:calc(var(--dk) * .96); width:calc(var(--sz) * .5); --c:#8fe06a; z-index:1; pointer-events:none; animation:djs-hop .32s ease-in-out infinite alternate; } .djs-d svg { width:100%; display:block; overflow:visible; }
  .djs-f { visibility:hidden; position:absolute; font-size:44px; line-height:1; } .djs-turn { position:absolute; left:0; top:0; width:0; height:0; z-index:12; pointer-events:none; display:none; } .djs-turn .arm { position:absolute; animation:djs-turn 1.1s linear infinite; } .djs-turn .arm i { position:absolute; left:calc(var(--rz) * .3); top:0; font-style:normal; font-size:calc(var(--rz) * .32); line-height:1; animation:djs-turn 1.1s linear infinite reverse; transform-origin:20% 0; } .djs-turn b { position:absolute; left:0; top:calc(var(--rz) * -.62); transform:translate(-50%, -50%); padding:1px .5em; background:#ffe95c; color:#111; border:4px solid #111; border-radius:12px; font-size:22px; line-height:1.2; }
  @keyframes djs-ray { from { transform:rotate(calc(var(--a) - 13deg)); } to { transform:rotate(calc(var(--a) + 13deg)); } } @keyframes djs-snooze { from { transform:rotate(-3deg) translateY(3%); } to { transform:rotate(3deg) translateY(5%); } } @keyframes djs-groove { from { transform:rotate(-8deg); } to { transform:rotate(8deg) translateY(-5%); } } @keyframes djs-zonk { 0% { transform:translateY(-14%); } 30%, 80% { transform:translateY(20%) rotate(12deg); } 100% { transform:none; } } @keyframes djs-z { from { transform:translate(0, 20%) scale(.6); opacity:1; } to { transform:translate(60%, -110%) scale(1.3); opacity:0; } } @keyframes djs-crack { from { transform:rotate(-7deg); } to { transform:rotate(7deg); } } @keyframes djs-hop { from { transform:translateY(0) rotate(-7deg); } to { transform:translateY(-16%) rotate(7deg); } } @keyframes djs-turn { to { transform:rotate(360deg); } }
  `;
  registerMicrogame({
    id: "dj-sloth", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"], duration: 29000, hardBonusMs: 5000, input: "drag", tutorial: true,
    start(ctx) {
      const { mk, EYES, label } = window.WordKit, { tone, sweep, noise } = ctx.sfx, N = (ctx.speed || 1) >= 1.75 ? 4 : 3;
      const S = ctx.choiceSteps(NEED, N, { lowercase: true }), k = window.WordKit.shell(ctx, { id: "djs", css: CSS, need: NEED, misses: 2 }), wordy = S.some((s) => s.row.some((o) => o.kind === "word"));
      const rays = [[-52, "#ff5da8"], [52, "#5dd6ff"], [-26, "#ffe95c"], [26, "#8dff7a"], [0, "#c79bff"], [70, "#ff9a5c"]].map(([a, c], i) => { const e = mk("djs-ray", k.stage); e.style.setProperty("--a", `${a}deg`); e.style.setProperty("--c", c); e.style.setProperty("--dl", `${-i * 0.4}s`); return e; }); ["17%", "83%"].forEach((x) => { mk("djs-ball", k.stage).style.left = x; });
      const sloth = mk("djs-s", k.stage, `<div class="in">${SLOTH}${EYES}</div><div class="djs-z">Zzz</div>`); mk("djs-desk", k.stage); const tool = mk("djs-f", k.stage), turn = mk("djs-turn", k.stage, `<div class="arm"><i>👆</i></div><b>${TEXT.spin}</b>`);
      let rs = [], rz = 140, dk = 160, sz = 200, ry = 0, last = null, beat8 = 0;
      const dancers = [[13, "#8fe06a"], [87, "#ffb13d"], [27, "#ff8fc4"], [73, "#6fd6ff"]].map(([x, c]) => { const e = mk("djs-d", k.stage, DANCER); e.style.left = `${x}%`; e.style.marginLeft = "calc(var(--sz) * -.25)"; e.style.setProperty("--c", c); e.style.display = "none"; return { e, x, on: false }; });
      const teach = (r) => { turn.style.cssText = `display:block;left:${r.x}px;top:${ry}px`; }, hush = () => { turn.style.display = "none"; };
      const wake = (n) => { sloth.style.setProperty("--lid", ["92%", "62%", "34%", "0%"][n]); sloth.classList.toggle("awake", n > 0); rays.forEach((e, i) => e.classList.toggle("on", i < n * 2)); dancers.forEach((d, i) => dance(d, i < [0, 1, 2, 4][n] && (i < 2 || k.W > 560), (i % 2) * 180)); };
      // A dancer comes hopping in from the side of the stage, and hops off again when the music stops
      function dance(d, on, wait) {
        if (d.on === on) return; d.on = on; const out = `${d.x < 50 ? -(d.x / 100 * k.W + sz * 0.4) : (1 - d.x / 100) * k.W + sz * 0.4}px 0`, go = [{ translate: out }, { translate: "0 0" }];
        d.e.getAnimations().forEach((a) => { if (a.id === "walk") a.cancel(); }); d.e.style.display = ""; const a = d.e.animate(on ? go : go.reverse(), { duration: on ? 900 : 600, delay: on ? wait : 0, easing: on ? "ease-out" : "ease-in", fill: "both" }); a.id = "walk";
        if (on) [0, 0.2, 0.4, 0.6].forEach((t) => tone(330 + t * 300, 0.05, "square", 0.04, wait / 1000 + t)); else ctx.later(() => { if (!d.on) d.e.style.display = "none"; }, 620);
      }
      function layout() {
        rz = Math.min(k.W / N * 0.84, k.H * 0.42, 260); dk = rz * 1.2; sz = Math.min((k.H - dk) * 1.02, k.W * 0.5, 330); ry = k.H - dk * 0.49; const lw = wordy ? rz * 0.86 : rz * 0.52, lh = wordy ? rz * 0.36 : rz * 0.52;
        k.vars({ "--rz": rz, "--dk": dk, "--sz": sz, "--lw": lw, "--lh": lh, "--bl": Math.min(k.H * 0.13, 90) }); rs.forEach((r) => { r.x = (r.i + 0.5) * k.W / N; r.el.style.transform = `translate(${r.x}px, ${ry}px)`; label(r.lab, r.o, lw - 16, lh - 10); });
      }
      const b = window.WordKit.beat(ctx, k, S, {
        deal(n) {
          rs.forEach((r) => r.el.remove()); const cs = ctx.shuffle(["#ffd84d", "#ff9ac8", "#8fe3ff", "#b6f59a"]); sloth.classList.remove("up");
          rs = ctx.shuffle(S[n].row.slice()).map((o, i) => { const el = mk("djs-r", k.stage, '<div class="pl"></div><div class="ring"></div><div class="disc"></div><div class="lab"></div>'); el.style.setProperty("--c", cs[i]); el.setAttribute("aria-label", o.spoken); return { el, o, i, p: 0, a: 0, lab: el.querySelector(".lab"), disc: el.querySelector(".disc") }; });
          if (k.W) layout(); if (k.W) rs.forEach((r) => r.el.animate([0, 1.1, 1].map((s) => ({ transform: `translate(${r.x}px, ${ry}px) scale(${s})` })), { duration: 300, delay: r.i * 60, fill: "backwards" }));
        },
        reveal() { letGo(); hush(); rs.forEach((r) => r.el.classList.add(r.o.right ? "right" : "off")); },
      });
      const bar = (r) => r.el.style.setProperty("--p", Math.min(1, r.p / SPIN));
      const letGo = window.WordKit.rub(k, { tool, size: () => rz, tap: TAP, can: b.free, at: (x, y) => rs.find((r) => !r.off && Math.hypot(x - r.x, y - ry) < rz * 0.62), enter: (r) => { last = null; r.el.classList.add("rub"); }, leave: (r) => { r.el.classList.remove("rub"); if (!r.o.right) { r.p = 0; bar(r); } },
        on(r, w, x, y, tapped) {
          if (tapped) { teach(r); if (!ctx.demo) ctx.say(TEXT.saySpin); } else if (w > 0.04) hush();
          const g = Math.atan2(y - ry, x - r.x), d = last === null || tapped ? 0.3 : Math.atan2(Math.sin(g - last), Math.cos(g - last)); last = g; r.a += Math.max(-0.7, Math.min(0.7, d)); r.disc.style.transform = `rotate(${r.a}rad)`; r.p += w; bar(r);
          const now = performance.now(); if (now - beat8 > 120) { beat8 = now; sweep(260 + r.p * 50, 420 + r.p * 60, 0.09, "sawtooth", 0.05); noise(0.05, "bandpass", 1800, 900, 0.14); }
          if (r.o.right ? r.p >= SPIN : r.p >= WRONG) { b.lock(); letGo(); hush(); if (r.o.kind === "pic") ctx.say(r.o.spoken); if (r.o.right) good(r); else bad(r); }
        } });
      function groove(n, from, len) { // a little dance tune, busier each time
        for (let i = 0; i < len; i++) { const t = from + i * 0.16; if (i % 2 === 0) sweep(150, 50, 0.13, "sine", 0.42, t); if (i % 4 === 2) noise(0.09, "highpass", 1800, 3000, 0.22, t); if (n > 0) noise(0.03, "highpass", 7000, 8000, 0.1, t); tone([110, 110, 165, 110, 131, 131, 196, 131][i % 8], 0.13, "sawtooth", 0.05, t); if (n > 0) tone([440, 523, 659, 523, 587, 659, 784, 880][i % 8], 0.1, "square", 0.04 + n * 0.01, t); }
      }
      function good(r) {
        r.disc.animate([{ transform: `rotate(${r.a}rad)` }, { transform: `rotate(${r.a + 14}rad)` }], { duration: 1600, fill: "forwards" }); wake(k.hits + 1); sloth.classList.add("up"); k.word(TEXT.drop[b.n % 3]); groove(b.n, 0, b.n === 2 ? 16 : 8);
        if (b.right(1450, 2700)) ctx.later(() => { k.word(TEXT.win); k.party(); }, 1200);
      }
      function bad(r) {
        r.el.classList.add("crack"); wake(0); sloth.classList.add("zonk"); k.word(TEXT.bad, true); sweep(900, 120, 0.25, "sawtooth", 0.12); sweep(200, 1100, 0.18, "sawtooth", 0.1, 0.25); sweep(700, 60, 0.6, "sawtooth", 0.1, 0.45); noise(0.4, "bandpass", 2500, 500, 0.3);
        b.wrong(1400, () => { sloth.classList.remove("zonk"); r.el.classList.remove("crack"); wake(k.hits); r.off = true; r.el.classList.add("off"); });
      }
      wake(0); const stop = b.start(layout);
      b.teach(async (f) => { const r = rs.find((q) => q.o.right), at = (a) => () => { const g = ctx.root.getBoundingClientRect(), s = k.stage.getBoundingClientRect(); return { x: s.left - g.left + k.stage.clientLeft + r.x + Math.cos(a) * rz * 0.4, y: s.top - g.top + k.stage.clientTop + ry + Math.sin(a) * rz * 0.4 }; }; for (let q = 0; q < 4 && b.free(); q++) await f.path(Array.from({ length: 13 }, (_, i) => at(i * Math.PI / 6)), 85); });
      return stop;
    },
  });
})();
