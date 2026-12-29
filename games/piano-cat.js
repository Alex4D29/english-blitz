// PIANO CAT (2026-12-29): a rhythm game (`choiceSteps`, 4 rounds). A fluffy cat in a bow tie sits behind a piano whose big keys have
// the answers on them. Press the right key and the cat plays the next line of Twinkle Twinkle; after 4 the whole song has been
// played. A wrong key: the cat flops onto the keys, CLANG! MEEEOW! (✕, 2 lose).
(function () {
  const NEED = 4;
  const TEXT = {
    name: { en: "Piano Cat" }, icon: "🎹", instruction: { en: "PLAY THE\nRIGHT KEY!" },
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find it on a piano key."],
        ["🎹", "Tap that key. The cat plays the next bit of the song!"],
        ["🐱", "Play 4 right keys to finish the song and win."],
      ],
      tips: ["Listen: do you know the song?", "Press a wrong key and CLANG! The cat falls on the piano. Two of those and you lose.", "Tap the card to hear it again."],
    } }),
    nice: ["LOVELY!", "PURRRFECT!", "MEOW-SIC!", "BRAVO!"], clang: "CLANG!", win: "BRAVO! BRAVO!",
  };
  const C4 = 262, D = 294, E = 330, F = 349, G = 392, A = 440, SONG = [[C4, C4, G, G, A, A, G], [F, F, E, E, D, D, C4], [G, G, F, F, E, E, D], [C4, C4, G, G, F, D, C4]], BEAT = 0.17;
  const CAT = `<svg viewBox="0 0 220 200"><g stroke="#111" stroke-width="6" stroke-linejoin="round"><path class="tail" d="M168 176 Q222 160 206 104 Q200 84 188 96 Q196 140 152 150Z" fill="#8c94a6"/><path d="M52 200 Q44 128 110 124 Q176 128 168 200Z" fill="#8c94a6"/><path d="M82 200 Q80 152 110 150 Q140 152 138 200Z" fill="#fff"/><path d="M42 62 L38 8 L82 30Z M178 62 L182 8 L138 30Z" fill="#8c94a6"/><path d="M50 44 L49 24 L66 33Z M170 44 L171 24 L154 33Z" fill="#ff9ab8" stroke="none"/><ellipse cx="110" cy="80" rx="76" ry="60" fill="#8c94a6"/><path d="M96 22 h7 v20 h-7z M108 20 h7 v24 h-7z M120 22 h7 v20 h-7z" fill="#5c6478" stroke="none"/><path d="M110 136 L78 122 V154Z M110 136 L142 122 V154Z" fill="#e8323c"/><circle cx="110" cy="137" r="8" fill="#e8323c"/></g><path d="M20 84 L52 90 M18 104 L52 102 M200 84 L168 90 M202 104 L168 102" stroke="#111" stroke-width="4" stroke-linecap="round"/><path d="M102 92 H118 L110 101Z" fill="#ff7f9f" stroke="#111" stroke-width="4" stroke-linejoin="round"/><path class="grin" d="M88 106 Q99 116 110 105 Q121 116 132 106" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round"/><path class="yowl" d="M88 106 H132 Q134 136 110 136 Q86 136 88 106Z" fill="#7a1022" stroke="#111" stroke-width="5" stroke-linejoin="round"/></svg>`;
  const CSS = `
  .pct .wk-stage { background:radial-gradient(ellipse 60% 70% at 50% 34%, #ffe9a8 0, #c2476a 60%, #8e2548); }
  .pct-cur { position:absolute; top:0; bottom:0; width:13%; background:repeating-linear-gradient(90deg, #b3173a 0 14px, #8a0f2b 14px 26px); border:5px solid #111; border-top:0; } .pct-cur.l { left:-5px; border-radius:0 0 60px 0; } .pct-cur.r { right:-5px; border-radius:0 0 0 60px; }
  .pct-cat { position:absolute; left:50%; bottom:calc(var(--kh) + var(--lid) * .75); width:var(--cz); height:calc(var(--cz) * .91); margin-left:calc(var(--cz) * -.5); z-index:2; pointer-events:none; } .pct-cat .in { position:absolute; inset:0; transform-origin:50% 100%; animation:pct-sway 1.1s ease-in-out infinite alternate; } .pct-cat svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; } .pct-cat .yowl { display:none; }
  .pct-cat .wk-eye { width:19%; top:25%; } .pct-cat .wk-eye.l { left:26%; } .pct-cat .wk-eye.r { right:26%; width:21%; top:24%; } .pct-cat.play .in { animation:pct-play .17s ease-in-out infinite alternate; } .pct-cat.flop { z-index:7; } .pct-cat.flop .in { animation:pct-flop 1.2s ease-in-out; } .pct-cat.flop .yowl { display:block; } .pct-cat.flop .grin { display:none; } .pct-cat.flop .wk-eye { transform:scale(1.25); } .pct-cat.bow .in { animation:pct-bow .6s ease-in-out infinite alternate; }
  .pct-lid { position:absolute; left:0; right:0; bottom:var(--kh); height:var(--lid); background:#2b2140; border-top:6px solid #111; border-bottom:6px solid #111; box-sizing:border-box; z-index:3; } .pct-lid::after { content:""; position:absolute; left:0; right:0; bottom:0; height:7px; background:#e8323c; }
  .pct-paw { position:absolute; left:0; top:0; width:calc(var(--cz) * .2); height:calc(var(--cz) * .17); margin:calc(var(--cz) * -.14) 0 0 calc(var(--cz) * -.1); background:#fff; border:5px solid #111; border-radius:50% 50% 44% 44%; box-sizing:border-box; z-index:6; pointer-events:none; transition:transform .13s ease-out; } .pct-paw::after { content:""; position:absolute; left:30%; right:30%; bottom:4%; height:40%; border:solid #111; border-width:0 3px; }
  .pct-arms { position:absolute; inset:0; z-index:5; pointer-events:none; } .pct-arms svg { width:100%; height:100%; } .pct-arms path { fill:none; stroke:#111; stroke-linecap:round; } .pct-arms path:nth-child(n+3) { stroke:#8c94a6; }
  .pct-k { position:absolute; bottom:-8px; height:calc(var(--kh) + 8px); box-sizing:border-box; background:linear-gradient(#e9e6f2, #fff 25%); border:5px solid #111; border-top:0; border-radius:0 0 16px 16px; cursor:pointer; z-index:2; transform-origin:50% 0; transition:transform .08s; } .pct-k .lab { position:absolute; left:0; right:0; bottom:16%; height:56%; display:flex; align-items:center; justify-content:center; color:#111; line-height:1; white-space:nowrap; }
  .pct-k.down { transform:scaleY(.95); background:#ffe95c; } .pct-k.bad { background:#ff8a7d; } .pct-k.off { background:#a9a5b8; } .pct-k.off .lab { opacity:.45; } .pct-k.right { background:#7dffb3; box-shadow:inset 0 0 0 7px #00a854; } .pct-bk { position:absolute; bottom:calc(var(--kh) * .68); height:calc(var(--kh) * .32); background:#111; border-radius:0 0 9px 9px; z-index:3; pointer-events:none; }
  .pct-note { position:absolute; width:calc(var(--cz) * .16); z-index:8; pointer-events:none; } .pct-note svg { width:100%; overflow:visible; }
  @keyframes pct-sway { from { transform:rotate(-2.5deg); } to { transform:rotate(2.5deg); } } @keyframes pct-play { from { transform:rotate(-5deg) translateY(0); } to { transform:rotate(5deg) translateY(-4%); } } @keyframes pct-flop { 0% { transform:none; } 18% { transform:translateY(-26%); } 34%, 78% { transform:translateY(38%) scale(1.22, .72); } 100% { transform:none; } } @keyframes pct-bow { to { transform:scaleY(.82); } }
  `;
  const NOTE = (c) => `<svg viewBox="0 0 60 70"><g stroke="#111" stroke-width="5" stroke-linejoin="round" fill="${c}"><path d="M24 52 V10 L54 4 V20 L31 25 V54Z"/><ellipse cx="19" cy="55" rx="14" ry="11"/></g></svg>`;
  registerMicrogame({
    id: "piano-cat", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"], duration: 22000, hardBonusMs: 5000, input: "tap", tutorial: true,
    start(ctx) {
      const { mk, EYES, label } = window.WordKit, { tone, sweep, noise } = ctx.sfx, N = (ctx.speed || 1) >= 1.75 ? 4 : 3;
      const S = ctx.choiceSteps(NEED, N, { lowercase: true }), k = window.WordKit.shell(ctx, { id: "pct", css: CSS, need: NEED, misses: 2 });
      mk("pct-cur l", k.stage); mk("pct-cur r", k.stage); window.Core.scenery(k.stage, [["neonstar", 23, 24, 13, { wide: true }], ["neonstar", 77, 24, 13, { wide: true, c: "#8fe9ff" }]]);
      const cat = mk("pct-cat", k.stage, `<div class="in">${CAT}${EYES}</div>`); mk("pct-lid", k.stage); const arms = mk("pct-arms", k.stage, '<svg><path/><path/><path/><path/></svg>').querySelectorAll("path"), paws = [mk("pct-paw", k.stage), mk("pct-paw", k.stage)]; let ks = [], cz = 200, kh = 160, kw = 100;
      const blacks = Array.from({ length: N + 1 }, () => mk("pct-bk", k.stage));
      const put = (p, x, y) => { const i = paws.indexOf(p), sx = k.W / 2 + (i ? 1 : -1) * cz * 0.17, sy = lid() - cz * 0.12; p.style.transform = `translate(${x}px, ${y}px)`; [0, 1].forEach((q) => { const a = arms[i + q * 2]; a.setAttribute("d", `M${sx} ${sy} Q${(sx + x) / 2} ${Math.min(sy, y) - cz * 0.02} ${x} ${y - cz * 0.1}`); a.style.strokeWidth = cz * (q ? 0.085 : 0.125); }); }, lid = () => k.H - kh - 6, rest = () => { put(paws[0], k.W / 2 - cz * 0.3, lid()); put(paws[1], k.W / 2 + cz * 0.3, lid()); };
      function layout() {
        kh = k.H * 0.42; const ld = Math.max(20, k.H * 0.06); cz = Math.min((k.H - kh - ld) * 1.02, k.W * 0.62, 380); kw = k.W / N; k.vars({ "--kh": kh, "--lid": ld, "--cz": cz });
        blacks.forEach((e, i) => { const w = Math.min(kw * 0.3, 70); e.style.width = `${w}px`; e.style.left = `${i * kw - w / 2}px`; });
        ks.forEach((q) => { q.el.style.left = `${q.i * kw}px`; q.el.style.width = `${kw}px`; q.x = (q.i + 0.5) * kw; label(q.lab, q.o, kw * 0.82, kh * 0.58); }); rest();
      }
      const b = window.WordKit.beat(ctx, k, S, {
        deal(n) {
          ks.forEach((q) => q.el.remove()); cat.classList.remove("play");
          ks = ctx.shuffle(S[n].row.slice()).map((o, i) => { const el = mk("pct-k", k.stage, '<div class="lab"></div>'), q = { el, o, i, lab: el.firstChild }; el.setAttribute("aria-label", o.spoken); el.addEventListener("pointerdown", (e) => { e.preventDefault(); if (b.free() && !q.off) press(q); }); return q; });
          if (k.W) layout(); ks.forEach((q) => q.lab.animate([{ scale: 0 }, { scale: 1.15, offset: 0.7 }, { scale: 1 }], { duration: 320, delay: q.i * 70, fill: "backwards" }));
        },
        reveal() { ks.forEach((q) => q.el.classList.add(q.o.right ? "right" : "off")); },
      });
      function note(x, i) { const e = mk("pct-note", k.stage, NOTE(["#ffe95c", "#8fe9ff", "#ff9ad0", "#9dff9a"][i % 4])); e.style.left = `${x - cz * 0.08}px`; e.style.top = `${lid() - cz * 0.25}px`; e.animate([{ transform: "scale(.3)", opacity: 1 }, { transform: `translate(${(i % 2 ? 1 : -1) * cz * 0.2}px, ${-k.H * 0.26}px) rotate(${i % 2 ? 14 : -14}deg)`, opacity: 1, offset: 0.7 }, { transform: `translate(${(i % 2 ? -1 : 1) * cz * 0.1}px, ${-k.H * 0.4}px)`, opacity: 0 }], { duration: 900, easing: "ease-out", fill: "forwards" }); ctx.later(() => e.remove(), 900); }
      function press(q) {
        b.lock(); if (q.o.kind === "pic") ctx.say(q.o.spoken); q.el.classList.add("down"); put(paws[q.x < k.W / 2 ? 0 : 1], q.x, k.H - kh * 0.62);
        if (!q.o.right) { bad(q); return; }
        const line = SONG[b.n]; cat.classList.add("play"); k.word(TEXT.nice[b.n % 4]);
        line.forEach((f, i) => { const at = i * BEAT, d = i === 6 ? 0.55 : 0.24; tone(f * 2, d, "triangle", 0.2, at); tone(f, d, "sine", 0.12, at); if (i % 2 === 0) tone(f / 2, 0.3, "sine", 0.1, at); ctx.later(() => { const p = ks[(q.i + i) % N]; if (!p) return; put(paws[i % 2], p.x, k.H - kh * (i % 2 ? 0.78 : 0.7)); note(p.x, i); }, at * 1000); });
        ctx.later(() => { cat.classList.remove("play"); q.el.classList.remove("down"); rest(); }, 1350);
        if (b.right(1450, 2700)) { ctx.later(() => { cat.classList.add("bow"); k.word(TEXT.win); k.party(); [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, "triangle", 0.1, i * 0.05)); for (let i = 0; i < 12; i++) noise(0.05, "highpass", 1500, 2500, 0.14, 0.2 + i * 0.08); }, 1500); }
      }
      function bad(q) {
        cat.classList.add("flop"); q.el.classList.add("bad"); ctx.later(() => { k.word(TEXT.clang, true); [110, 117, 139, 156, 185, 208].forEach((f) => tone(f, 0.8, "triangle", 0.11)); noise(0.2, "lowpass", 900, 200, 0.5); ks.forEach((p) => p.el.classList.add("down")); }, 380); sweep(500, 1050, 0.22, "sawtooth", 0.07, 0.55); sweep(1050, 420, 0.45, "sawtooth", 0.07, 0.77);
        b.wrong(1400, () => { cat.classList.remove("flop"); ks.forEach((p) => p.el.classList.remove("down", "bad")); q.off = true; q.el.classList.add("off"); rest(); });
      }
      const stop = b.start(layout); b.teach((f) => f.tap(ks.find((q) => q.o.right).lab)); return stop;
    },
  });
})();
