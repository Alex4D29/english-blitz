// MONSTER BAND (2026-12-29): a rhythm game (`choiceSteps`, 4 rounds). It's show time, but the band are all asleep in front of the stage,
// each with an instrument and an answer. Tap the right one: it wakes, jumps up on the stage and starts playing, and stays there, so
// the band's tune grows, one instrument at a time (which one is random: it mustn't give the answer away). The wrong one wakes with a horrid HONK! and nods off again (✕, 2 lose).
(function () {
  const NEED = 4, TICK = 230;
  const TEXT = {
    name: { en: "Monster Band" }, icon: "🥁", instruction: { en: "WAKE THE\nRIGHT PLAYER!" },
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find the sleepy monster with it."],
        ["👆", "Tap that monster. It wakes up and joins the band!"],
        ["🎸", "Wake 4 players to fill the stage and win."],
      ],
      tips: ["Listen: the music gets bigger with every player.", "Wake a wrong one and HONK! Two of those and you lose.", "Tap the card to hear it again."],
    } }),
    up: ["LET'S PLAY!", "ONE, TWO, THREE!", "ROCK ON!", "SHOW TIME!"], honk: "HONK!", win: "ENCORE!",
  };
  const G = 'stroke="#111" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
  const INST = { // each drawn in 120 x 80, held in front of the tummy
    drums: `<g ${G}><path d="M20 26 V62 Q60 80 100 62 V26Z" fill="#e8323c"/><path d="M20 36 L40 70 L60 40 L80 70 L100 36" fill="none" stroke="#ffd400" stroke-width="4"/><ellipse cx="60" cy="26" rx="40" ry="12" fill="#fff"/><path d="M34 2 L52 22 M86 2 L70 22" stroke-width="7"/></g>`,
    tuba: `<g ${G}><path d="M66 40 Q62 14 40 2 H112 Q92 14 90 44 Q90 74 60 74 H40 Q18 74 18 54 Q18 38 34 38 H52" fill="#ffc42e"/><path d="M34 54 H70" fill="none"/><circle cx="8" cy="40" r="6" fill="#ffc42e"/></g>`,
    guitar: `<g ${G}><path d="M66 34 L112 6 L118 15 L74 46Z" fill="#8a5628"/><path d="M72 50 Q70 76 42 74 Q10 76 8 52 Q8 34 28 36 Q36 22 54 26 Q72 32 72 50Z" fill="#ff5da8"/><circle cx="42" cy="50" r="9" fill="#111"/></g>`,
    trumpet: `<g ${G}><path d="M4 36 H76 L112 12 V68 L76 44 H4Z" fill="#ffd84d"/><path d="M34 36 V22 M46 36 V22 M58 36 V22" stroke-width="8"/><path d="M28 44 Q28 64 46 64 Q64 64 64 44" fill="none" stroke-width="8"/></g>`,
    shakers: `<g ${G}><path d="M30 40 V74 M90 40 V74" stroke-width="10"/><ellipse cx="30" cy="24" rx="18" ry="22" fill="#8fe06a"/><ellipse cx="90" cy="24" rx="18" ry="22" fill="#ff9a4d"/><path d="M14 24 H46 M74 24 H106" stroke="#fff" fill="none"/></g>`,
    keys: `<g ${G}><path d="M4 26 H116 V64 H4Z" fill="#fff"/><path d="M23 26 V64 M42 26 V64 M60 26 V64 M79 26 V64 M98 26 V64" stroke-width="3"/><path d="M18 26 h10 v18 h-10z M37 26 h10 v18 h-10z M74 26 h10 v18 h-10z M93 26 h10 v18 h-10z" fill="#111" stroke="none"/></g>`,
    bells: `<g ${G}><path d="M60 8 L104 72 H16Z" fill="none" stroke-width="15"/><path d="M60 8 L104 72 H16Z" fill="none" stroke="#cfe3ff" stroke-width="6"/><path d="M96 14 L74 44" stroke-width="7"/></g>`,
  };
  const BODY = `<svg viewBox="0 0 160 170"><g stroke="#111" stroke-width="6" stroke-linejoin="round"><path d="M56 150 V166 H40 M104 150 V166 H120" fill="none" stroke-width="10" stroke-linecap="round"/><path d="M80 12 Q142 12 142 88 Q142 154 80 154 Q18 154 18 88 Q18 12 80 12Z" fill="var(--c)"/><path d="M58 16 Q64 -8 80 8 Q96 -8 102 16" fill="var(--h)"/></g><g class="shut" fill="none" stroke="#111" stroke-width="6" stroke-linecap="round"><path d="M42 54 Q56 66 70 54 M90 54 Q104 66 118 54"/><path d="M72 78 Q80 84 88 78"/></g><path class="yell" d="M56 72 Q80 82 104 72 Q100 98 80 98 Q60 98 56 72Z" fill="#7a1022" stroke="#111" stroke-width="5" stroke-linejoin="round"/></svg>`;
  const CSS = `
  .mbd .wk-stage { background:linear-gradient(#1d1547 0 52%, #111 52% 53%, #6b3f8f 53%); }
  .mbd-plat { position:absolute; left:4%; right:4%; top:40%; height:13%; background:linear-gradient(#d89a55, #a8682f); border:6px solid #111; border-radius:12px; box-sizing:border-box; } .mbd-cur { position:absolute; left:0; right:0; top:0; height:9%; background:repeating-linear-gradient(90deg, #c4163c 0 20px, #8f0f2c 20px 36px); border-bottom:6px solid #111; }
  .mbd-spot { position:absolute; top:4%; width:20%; height:42%; margin-left:-10%; background:linear-gradient(rgba(255,240,150,.75), rgba(255,240,150,.1)); clip-path:polygon(38% 0, 62% 0, 100% 100%, 0 100%); opacity:0; transition:opacity .3s; pointer-events:none; } .mbd-spot.on { opacity:1; }
  .mbd-m { position:absolute; left:0; top:0; width:var(--mz); height:calc(var(--mz) * 1.06); margin:calc(var(--mz) * -1.06) 0 0 calc(var(--mz) * -.5); z-index:4; cursor:pointer; } .mbd-m .in { position:absolute; inset:0; transform-origin:50% 100%; animation:mbd-snore 1.6s ease-in-out infinite alternate; animation-delay:var(--dl); } .mbd-m .in > svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; } .mbd-m .yell, .mbd-m .wk-eye { display:none; }
  .mbd-m .wk-eye { width:24%; top:19%; } .mbd-m .wk-eye.l { left:23%; } .mbd-m .wk-eye.r { right:22%; width:27%; top:18%; } .mbd-m.up .wk-eye, .mbd-m.up .yell { display:block; } .mbd-m.up .shut { display:none; }
  .mbd-m .ins { position:absolute; left:-12%; top:42%; width:62%; z-index:3; pointer-events:none; } .mbd-m .ins svg { width:100%; display:block; overflow:visible; } .mbd-m.on .ins { left:10%; top:52%; width:80%; }
  .mbd-m .sgn { position:absolute; left:50%; top:86%; width:var(--sw); height:var(--sh); margin:calc(var(--sh) * -.5) 0 0 calc(var(--sw) * -.5); box-sizing:border-box; background:#fff; color:#111; border:5px solid #111; border-radius:12px; display:flex; align-items:center; justify-content:center; line-height:1; white-space:nowrap; z-index:4; } .mbd-m.on .sgn { display:none; } .mbd-m.on { cursor:default; pointer-events:none; }
  .mbd-m .z { position:absolute; right:-4%; top:-4%; color:#fff; -webkit-text-stroke:2px #111; paint-order:stroke fill; font-size:calc(var(--mz) * .17); animation:mbd-z 2s linear infinite; animation-delay:var(--dl); } .mbd-m.up .z { display:none; }
  .mbd-m.on .in { animation:mbd-jam .23s ease-in-out infinite alternate; animation-delay:var(--dl); } .mbd-m.honk .in { animation:mbd-honk .08s linear 10 alternate; } .mbd-m.off { opacity:.45; } .mbd-m.right .sgn { background:#7dffb3; box-shadow:0 0 0 7px #00a854; }
  @keyframes mbd-snore { from { transform:scale(1, .97) rotate(-3deg); } to { transform:scale(1.04, 1.02) rotate(3deg); } } @keyframes mbd-z { from { transform:translate(0, 40%) scale(.6); opacity:1; } to { transform:translate(50%, -110%) scale(1.3); opacity:0; } } @keyframes mbd-jam { from { transform:rotate(-6deg); } to { transform:rotate(6deg) translateY(-7%); } } @keyframes mbd-honk { from { transform:scale(1.12) rotate(-6deg); } to { transform:scale(1.2) rotate(6deg); } }
  `;
  registerMicrogame({
    id: "monster-band", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"], duration: 25000, hardBonusMs: 5000, input: "tap", tutorial: true,
    start(ctx) {
      const { mk, EYES, label } = window.WordKit, { tone, sweep, noise } = ctx.sfx, N = (ctx.speed || 1) >= 1.75 ? 4 : 3;
      const S = ctx.choiceSteps(NEED, N, { lowercase: true }), k = window.WordKit.shell(ctx, { id: "mbd", css: CSS, need: NEED, misses: 2 }), wordy = S.some((s) => s.row.some((o) => o.kind === "word"));
      const X = [38, 62, 15, 85]; window.Core.scenery(k.stage, [["neonstar", 8, 34, 14], ["neon", 92, 36, 14, { c: "#8fe9ff" }], ["neonstar", 27, 22, 8, { c: "#ff9ad0", wide: true }], ["neonstar", 73, 22, 8, { c: "#9dff9a", wide: true }]]); mk("mbd-cur", k.stage); const spots = X.map((x) => { const e = mk("mbd-spot", k.stage); e.style.left = `${x}%`; return e; }); mk("mbd-plat", k.stage);
      let ms = [], band = [], mz = 120, foot = 300, step = 0, next = 0, loud = 1; const COL = ["#ff8a5c", "#6fd6ff", "#a6e06a", "#ffb7dc", "#c79bff", "#ffd45c", "#5fd6b0"], up = () => band.map((m) => m.ins);
      const bs = () => Math.min(1, k.H * 0.31 / (mz * 1.06), k.W * 0.22 / mz); // (a bit smaller up on the stage, so four fit)
      const seat = (i) => ({ x: X[i] / 100 * k.W, y: k.H * 0.445 });
      const put = (m, x, y, s = 1) => { m.x = x; m.y = y; m.el.style.transform = `translate(${x}px, ${y}px) scale(${s})`; m.el.style.transformOrigin = "50% 100%"; };
      function layout() {
        mz = Math.min(k.W / N * 0.76, k.H * 0.38, 210); foot = k.H * 0.93; const sw = mz * (wordy ? 1.1 : 0.62), sh = mz * (wordy ? 0.4 : 0.48); k.vars({ "--mz": mz, "--sw": sw, "--sh": sh });
        ms.forEach((m) => { if (band.includes(m)) return; put(m, (m.i + 0.5) * k.W / N, foot); label(m.sgn, m.o, sw - 14, sh - 10); }); band.forEach((m, i) => { const p = seat(i); put(m, p.x, p.y, bs()); });
      }
      const b = window.WordKit.beat(ctx, k, S, {
        deal(n) {
          ms.forEach((m) => { if (!band.includes(m)) m.el.remove(); }); const rest = ctx.shuffle(Object.keys(INST).filter((i) => !up().includes(i))), used = band.map((m) => m.c), cols = ctx.shuffle(COL.filter((c) => !used.includes(c))); // (3 on stage at most here, so there are always enough)
          ms = ctx.shuffle(S[n].row.slice()).map((o, i) => {
            const ins = rest.pop(), c = cols[i % cols.length], el = mk("mbd-m", k.stage, `<div class="in">${BODY}${EYES}<div class="ins"><svg viewBox="0 0 120 80">${INST[ins]}</svg></div><div class="sgn"></div></div><div class="z">Zzz</div>`);
            el.style.setProperty("--c", c); el.style.setProperty("--h", COL[(COL.indexOf(c) + 3) % 7]); el.style.setProperty("--dl", `${-i * 0.5}s`); el.setAttribute("aria-label", o.spoken); const m = { el, o, i, ins, c, sgn: el.querySelector(".sgn") }; el.addEventListener("pointerdown", (e) => { e.preventDefault(); if (b.free() && !m.off) wake(m); }); return m;
          }); if (k.W) layout(); ms.forEach((m) => m.el.querySelector(".in").animate([{ translate: "0 140%" }, { translate: "0 0" }], { duration: 300, delay: m.i * 60, easing: "ease-out", fill: "backwards" }));
        },
        reveal() { ms.forEach((m) => { if (!band.includes(m)) m.el.classList.add(m.o.right ? "right" : "off"); }); },
      });
      // The band's tune: each player adds its own part (quiet, so the voice is easy to hear)
      const PART = {
        drums: (i) => { if (i % 4 === 0) sweep(140, 48, 0.13, "sine", 0.3 * loud); if (i % 4 === 2) noise(0.08, "highpass", 1500, 2600, 0.13 * loud); },
        tuba: (i) => { if (i % 2 === 0) tone([98, 73, 98, 73, 110, 82, 98, 73][i / 2 % 8], 0.2, "triangle", 0.2 * loud); },
        guitar: (i) => { if (i % 4 === 2) [392, 494, 587].forEach((f, q) => tone(f, 0.16, "sawtooth", 0.022 * loud, q * 0.012)); },
        trumpet: (i) => { const f = [784, 0, 880, 988, 0, 784, 988, 0, 1175, 0, 988, 880, 784, 0, 0, 0][i % 16]; if (f) tone(f, 0.18, "square", 0.035 * loud); },
        shakers: (i) => noise(0.045, "highpass", 5500, 7000, (i % 2 ? 0.05 : 0.1) * loud),
        keys: (i) => { const f = [392, 494, 587, 494, 440, 523, 659, 523][i % 8]; tone(f, 0.15, "triangle", 0.07 * loud); },
        bells: (i) => { if (i % 4 === 0) tone([1568, 1976, 1760, 2349][i / 4 % 4], 0.35, "sine", 0.06 * loud); },
      };
      function frame() { const t = performance.now(); if (t > next) { next = t + TICK; if (!ctx.ended) up().forEach((i) => PART[i](step)); step++; } ctx.raf(frame); }
      function wake(m) {
        b.lock(); if (m.o.kind === "pic") ctx.say(m.o.spoken); m.el.classList.add("up"); tone(880, 0.06, "square", 0.08); if (!m.o.right) { honk(m); return; }
        const i = band.length, p = seat(i), s = bs(), f = { x: m.x, y: m.y }; band.push(m); k.word(TEXT.up[i]); m.el.classList.add("on"); m.el.style.zIndex = 3; put(m, p.x, p.y, s); sweep(300, 900, 0.35, "sine", 0.18);
        m.el.animate([{ transform: `translate(${f.x}px, ${f.y}px)` }, { transform: `translate(${(f.x + p.x) / 2}px, ${p.y - k.H * 0.14}px) scale(${s}) rotate(${p.x > f.x ? 200 : -200}deg)`, offset: 0.6 }, { transform: `translate(${p.x}px, ${p.y}px) scale(${s}) rotate(${p.x > f.x ? 360 : -360}deg)` }], { duration: 560, easing: "ease-in-out" });
        ctx.later(() => { spots[i].classList.add("on"); noise(0.1, "lowpass", 400, 90, 0.5); step = 0; next = 0; }, 560); [523, 659, 784].forEach((q, j) => tone(q, 0.12, "triangle", 0.09, 0.5 + j * 0.08));
        if (b.right(1300, 7000)) { // the whole band plays on for a while, each player taking a turn to show off
          loud = 1.5; ctx.later(() => { k.word(TEXT.win); k.party(); }, 1500); ctx.later(() => k.party(), 5600);
          band.forEach((q, j) => ctx.later(() => q.el.querySelector(".in").animate([{ transform: "none" }, { transform: "translateY(-34%) scale(1.15) rotate(-10deg)", offset: 0.3 }, { transform: "scale(1.1, .9)", offset: 0.55 }, { transform: "translateY(-24%) scale(1.15) rotate(10deg)", offset: 0.8 }, { transform: "none" }], { duration: 850, easing: "ease-in-out" }), 2000 + j * 920));
        }
      }
      function honk(m) {
        m.el.classList.add("honk"); k.word(TEXT.honk, true); [0, 0.32].forEach((d) => { tone(155, 0.26, "sawtooth", 0.13, d); tone(164, 0.26, "square", 0.09, d); }); sweep(300, 70, 0.5, "sawtooth", 0.1, 0.64);
        b.wrong(1250, () => { m.el.classList.remove("honk", "up"); m.off = true; m.el.classList.add("off"); });
      }
      const stop = b.start(layout); ctx.raf(frame); b.teach((f) => f.tap(ms.find((m) => m.o.right).sgn)); return stop;
    },
  });
})();
