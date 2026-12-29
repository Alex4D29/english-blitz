// MUSICAL CHAIRS (2026-12-29): a rhythm game (`choiceSteps`, 3 rounds). You and some cheeky monsters dance round a row of chairs; the
// signs on them are turned away. The music STOPS and the signs flip: tap the right chair before the cheeky one's clock runs out
// (green, yellow, red, then 3, 2, 1) and he takes it: MINE! (✕). A wrong chair has a whoopee cushion on it: PFFFFT! (✕). 2 lose.
// Sit on the right one and the others plonk down on the chairs that are left (one monster for each).
(function () {
  const NEED = 3, DANCE = 1900, CREEP = 8500;
  const TEXT = {
    name: { en: "Musical Chairs" }, icon: "🪑", instruction: { en: "SIT ON THE\nRIGHT CHAIR!" },
    howTo: (list) => ({ en: {
      steps: [
        ["🎵", "The monsters dance while the music plays."],
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card."],
        ["🪑", "The music stops! Tap the chair that matches. Sit down 3 times to win."],
      ],
      tips: ["Be quick! The cheeky monster's clock is ticking. When it runs out, it takes your chair.", "A wrong chair goes PFFFFT! Two mistakes and you lose.", "Tap the card to hear it again."],
    } }),
    stop: "STOP!", sit: ["SIT!", "GOT IT!", "BUM DOWN!"], pfft: "PFFFFT!", mine: "MINE!", win: "TOP OF THE CHAIRS!",
  };
  const CHAIR = `<svg viewBox="0 0 160 220"><g stroke="#111" stroke-width="6" stroke-linejoin="round"><path d="M26 150 V214 M134 150 V214" stroke-width="16" stroke-linecap="round"/><path d="M26 150 V212 M134 150 V212" stroke="var(--c)" stroke-width="6" stroke-linecap="round"/><path d="M22 8 H138 Q148 8 148 20 V136 H12 V20 Q12 8 22 8Z" fill="var(--c)"/><path d="M6 132 H154 L148 160 H12Z" fill="#fff3c4"/></g></svg>`;
  const RIVAL = `<svg viewBox="0 0 160 180"><g stroke="#111" stroke-width="6" stroke-linejoin="round"><path d="M56 150 V172 H40 M104 150 V172 H120" fill="none" stroke-width="10" stroke-linecap="round"/><path d="M32 90 Q6 100 12 124 M128 90 Q154 100 148 124" fill="none" stroke-width="12" stroke-linecap="round"/><path d="M50 34 L34 4 L74 24Z M110 34 L126 4 L86 24Z" fill="#fff3c4"/><path d="M80 18 Q140 18 140 92 Q140 156 80 156 Q20 156 20 92 Q20 18 80 18Z" fill="var(--c)"/></g><path d="M50 98 Q80 128 112 92 Q106 126 80 126 Q58 124 50 98Z" fill="#7a1022" stroke="#111" stroke-width="5" stroke-linejoin="round"/><path d="M40 38 L70 50 M120 38 L92 50" stroke="#111" stroke-width="7" stroke-linecap="round"/></svg>`;
  const CSS = `
  .mch .wk-stage { background:linear-gradient(#ffd3ea 0 56%, #111 56% 56.8%, #b98be0 56.8%); }
  .mch-rug { position:absolute; left:3%; right:3%; top:62%; bottom:3%; background:#ffe08a; border:6px solid #111; border-radius:50%; box-shadow:inset 0 0 0 12px #ff8fb8; }
  .mch-c { position:absolute; left:0; top:0; width:var(--cw); height:calc(var(--cw) * 1.375); margin:calc(var(--cw) * -1.375) 0 0 calc(var(--cw) * -.5); cursor:pointer; z-index:4; } .mch-c > svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
  .mch-c .sgn { position:absolute; left:50%; top:34%; width:var(--sw); height:var(--sh); margin:calc(var(--sh) * -.5) 0 0 calc(var(--sw) * -.5); box-sizing:border-box; background:#fff; color:#111; border:5px solid #111; border-radius:12px; display:flex; align-items:center; justify-content:center; line-height:1; white-space:nowrap; transition:transform .25s; } .mch-c.shut .sgn { background:repeating-linear-gradient(45deg, #8a5fd0 0 10px, #a881e6 10px 20px); color:transparent !important; font-size:0 !important; }
  .mch-c.right .sgn { background:#7dffb3; box-shadow:0 0 0 7px #00a854; } .mch-c.off { opacity:.45; } .mch-c.wob { animation:mch-wob .09s linear 9 alternate; }
  .mch-p { position:absolute; left:0; top:0; width:var(--yz); height:var(--yz); margin:calc(var(--yz) * -1) 0 0 calc(var(--yz) * -.5); pointer-events:none; } .mch-p .in { position:absolute; inset:0; transform-origin:50% 100%; } .mch-p svg { position:absolute; left:0; top:-10%; width:100%; height:110%; overflow:visible; } .mch-p .wk-eye { width:22%; top:26%; } .mch-p .wk-eye.l { left:25%; } .mch-p .wk-eye.r { right:25%; }
  .mch.dance .mch-p .in { animation:mch-jig .24s ease-in-out infinite alternate; } .mch-p.tip .in { animation:mch-tip .5s ease-in-out infinite alternate; } .mch-p.hurry .in { animation-duration:.14s; }
  .mch-clk { display:none; position:absolute; left:50%; top:-58%; width:56%; aspect-ratio:1; transform:translateX(-50%); box-sizing:border-box; border:5px solid #111; border-radius:50%; background:conic-gradient(#fff 0 var(--gone), var(--cc) var(--gone)); align-items:center; justify-content:center; font-size:calc(var(--yz) * .36); line-height:1; color:#111; } .mch-p.tip .mch-clk { display:flex; } .mch-p.hurry .mch-clk { animation:mch-tick 1s ease-out infinite; }
  .mch-gas { position:absolute; width:calc(var(--cw) * .9); aspect-ratio:1.4; margin:calc(var(--cw) * -.3) 0 0 calc(var(--cw) * -.45); background:radial-gradient(#d6f07a, rgba(150,200,60,.5) 60%, transparent 70%); border-radius:50%; z-index:9; pointer-events:none; }
  @keyframes mch-jig { from { transform:rotate(-10deg); } to { transform:rotate(10deg) translateY(-9%); } } @keyframes mch-tip { from { transform:rotate(-7deg) scaleY(.94); } to { transform:rotate(7deg) scaleY(1.05); } } @keyframes mch-tick { 0% { scale:1.3; } 40% { scale:1; } } @keyframes mch-wob { from { transform-origin:50% 100%; rotate:-5deg; } to { rotate:5deg; } }
  `;
  registerMicrogame({
    id: "musical-chairs", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"], duration: 24000, hardBonusMs: 5000, input: "tap", tutorial: true,
    start(ctx) {
      const { mk, EYES, label } = window.WordKit, { tone, sweep, noise } = ctx.sfx, speed = ctx.speed || 1, N = speed >= 1.75 ? 4 : 3, M = window.Mascot;
      const S = ctx.choiceSteps(NEED, N, { lowercase: true }), k = window.WordKit.shell(ctx, { id: "mch", css: CSS, need: NEED, misses: 2 }), wordy = S.some((s) => s.row.some((o) => o.kind === "word"));
      window.Core.scenery(k.stage, [["bunting", 50, 0, 100, { hang: true, h: 13 }], ["daywin", 33.3, 42, 24, { wide: true }], ["daywin", 66.7, 42, 24, { wide: true }]]); mk("mch-rug", k.stage);
      const person = (html) => { const e = mk("mch-p", k.stage, `<div class="in">${html}</div>`); return { e, in: e.firstChild, x: 0, y: 0 }; };
      const me = person(""), who = M.el("var(--yz)"); me.in.appendChild(who); const riv = ["#ff9a4d", "#5fd6d0", "#ff8fc4"].slice(0, N - 1).map((c) => { const p = person(RIVAL + EYES); p.e.style.setProperty("--c", c); return p; });
      const clk = mk("mch-clk", riv[0].e); // the cheeky one's clock
      let cs = [], cw = 120, mz = 90, foot = 300, dancing = true, t0 = performance.now(), creep = 0, last = 0, beatAt = 0, step = 0, sec = 9;
      const put = (p, x, y, z) => { p.x = x; p.y = y; p.e.style.transform = `translate(${x}px, ${y}px)`; if (z) p.e.style.zIndex = z; };
      function layout() {
        cw = Math.min(k.W / N * 0.8, k.H * 0.42, 230); mz = Math.min(k.H * 0.27, k.W * 0.2, 150); foot = k.H * 0.8; const sw = cw * (wordy ? 1.04 : 0.62), sh = cw * (wordy ? 0.42 : 0.56);
        k.vars({ "--cw": cw, "--yz": mz, "--sw": sw, "--sh": sh }); cs.forEach((c) => { c.x = (c.i + 0.5) * k.W / N; c.el.style.transform = `translate(${c.x}px, ${foot}px)`; label(c.sgn, c.o, sw - 14, sh - 10); }); if (!dancing && b.free()) stand();
      }
      const ring = (a) => ({ x: k.W / 2 + Math.cos(a) * k.W * 0.43, y: foot + k.H * 0.02 + Math.sin(a) * k.H * 0.15, z: Math.sin(a) > 0 ? 6 : 3 });
      const X0 = () => mz * 0.6, X1 = () => k.W * 0.5 - mz * 1.05; // (how far he tiptoes: from the left to right beside you)
      function stand() { put(me, k.W / 2, k.H * 0.985, 7); if (riv[1]) put(riv[1], k.W - mz * 0.55, k.H * 0.74, 3); if (riv[2]) put(riv[2], mz * 0.55, k.H * 0.72, 3); put(riv[0], X0(), k.H * 0.97, 8); }
      const all = () => [me, ...riv], glide = (move) => { const from = all().map((p) => p.e.style.transform); move(); all().forEach((p, i) => { if (from[i]) p.e.animate([{ transform: from[i] }, { transform: p.e.style.transform }], { duration: 350, easing: "ease-out" }); }); }; // (nobody jumps from place to place)
      function frame() {
        const t = performance.now(), dt = last ? Math.min(60, t - last) : 16; last = t;
        if (k.W && dancing) {
          const a = (t - t0) / 1000 * 2.1; all().forEach((p, i, l) => { const q = ring(a + i * Math.PI * 2 / l.length); put(p, q.x, q.y, q.z); });
          if (t > beatAt) { beatAt = t + 170; const f = [523, 659, 784, 659, 587, 698, 880, 698][step % 8]; tone(f, 0.13, "square", 0.05); if (step % 2 === 0) tone([131, 98, 147, 98][(step / 2) % 4], 0.16, "triangle", 0.14); step++; }
        } else if (k.W && b.free() && !ctx.demo) { // the cheeky one tiptoes along the front
          creep += dt; const T = CREEP / Math.sqrt(speed), f = Math.min(1, creep / T), left = Math.ceil((T - creep) / 1000); put(riv[0], X0() + f * (X1() - X0()), k.H * 0.97, 8);
          clk.style.setProperty("--gone", `${f * 100}%`); clk.style.setProperty("--cc", left <= 3 ? "#ff5a6e" : f > 0.4 ? "#ffd400" : "#4fd36b");
          if (left !== sec) { sec = left; clk.textContent = left <= 3 && left > 0 ? left : ""; riv[0].e.classList.toggle("hurry", left <= 3); if (left <= 3 && left > 0) tone(660 + (3 - left) * 110, 0.09, "square", 0.1); }
          if (f >= 1) mine();
        }
        ctx.raf(frame);
      }
      const b = window.WordKit.beat(ctx, k, S, {
        inMs: DANCE,
        deal(n) {
          cs.forEach((c) => c.el.remove()); const col = ctx.shuffle(["#ff6b6b", "#4da6ff", "#57c06a", "#ffb02e"]); M.mood(who, null); riv.forEach((p) => p.e.classList.remove("tip", "hurry")); if (n) all().forEach((p) => p.e.animate([{ transform: p.e.style.transform }, {}], { duration: 350 })); dancing = true; k.wrap.classList.add("dance");
          cs = ctx.shuffle(S[n].row.slice()).map((o, i) => { const el = mk("mch-c shut", k.stage, `${CHAIR}<div class="sgn"></div>`), c = { el, o, i, sgn: el.querySelector(".sgn") }; el.style.setProperty("--c", col[i]); el.setAttribute("aria-label", o.spoken); el.addEventListener("pointerdown", (e) => { e.preventDefault(); if (b.free() && !c.off) sit(c); }); return c; }); if (k.W) layout();
        },
        opened() {
          if (dancing) { dancing = false; k.wrap.classList.remove("dance"); k.word(TEXT.stop); tone(196, 0.12, "square", 0.12); noise(0.1, "lowpass", 900, 200, 0.4); cs.forEach((c) => { c.el.classList.remove("shut"); label(c.sgn, c.o, c.sgn.offsetWidth - 14, c.sgn.offsetHeight - 10); c.sgn.animate([{ transform: "scaleX(0)" }, { transform: "none" }], { duration: 200 }); }); }
          creep = 0; sec = 9; glide(stand); if (!ctx.demo) riv[0].e.classList.add("tip");
        },
        reveal() { dancing = false; k.wrap.classList.remove("dance"); cs.forEach((c) => { c.el.classList.remove("shut"); label(c.sgn, c.o, c.sgn.offsetWidth - 14, c.sgn.offsetHeight - 10); c.el.classList.add(c.o.right ? "right" : "off"); }); M.mood(who, "sad"); },
      });
      // hop onto a chair (its seat is at 62% of its height)
      const hop = (p, c, ms) => { const y = foot - cw * 0.4; p.e.animate([{ transform: `translate(${p.x}px, ${p.y}px)` }, { transform: `translate(${(p.x + c.x) / 2}px, ${Math.min(p.y, y) - k.H * 0.22}px)`, offset: 0.5 }, { transform: `translate(${c.x}px, ${y}px)` }], { duration: ms, easing: "ease-in-out" }); put(p, c.x, y, 7); };
      // …and the others plonk down on the chairs that are left (whoopee cushions and all)
      function others(c) {
        const free = cs.filter((q) => q !== c); riv.slice().sort((p, q) => p.x - q.x).forEach((p, i) => ctx.later(() => {
          const q = free[i]; hop(p, q, 340); q.el.classList.remove("off"); sweep(350, 700, 0.18, "sine", 0.1);
          ctx.later(() => { q.el.classList.add("wob"); [0, 1, 2].forEach((j) => sweep(150 - j * 12, 90 - j * 6, 0.09, "sawtooth", 0.09, j * 0.08)); const g = mk("mch-gas", k.stage); g.style.left = `${q.x}px`; g.style.top = `${foot - cw * 0.4}px`; g.animate([{ transform: "scale(.2)", opacity: 1 }, { transform: "scale(1.1)", opacity: 0 }], { duration: 700, fill: "forwards" }); ctx.later(() => g.remove(), 720); }, 340);
        }, 350 + i * 220));
      }
      function sit(c) {
        b.lock(); k.stage.querySelectorAll(".wk-word").forEach((e) => e.remove()); riv[0].e.classList.remove("tip", "hurry"); if (c.o.kind === "pic") ctx.say(c.o.spoken); hop(me, c, 380); sweep(300, 800, 0.25, "sine", 0.18);
        ctx.later(() => {
          if (c.o.right) {
            M.mood(who, "cheer"); c.el.querySelector(".sgn").style.zIndex = 9; c.el.classList.add("right"); k.word(TEXT.sit[b.n % 3]); noise(0.1, "lowpass", 400, 100, 0.6); [523, 659, 784].forEach((f, i) => tone(f, 0.12, "triangle", 0.1, 0.1 + i * 0.08)); others(c);
            if (b.right(2000, 2600)) ctx.later(() => { k.word(TEXT.win); k.party(); }, 1300);
          } else {
            const g = mk("mch-gas", k.stage); g.style.left = `${c.x}px`; g.style.top = `${foot - cw * 0.4}px`; g.animate([{ transform: "scale(.2)", opacity: 1 }, { transform: "scale(1.7)", opacity: 0 }], { duration: 1000, fill: "forwards" }); k.word(TEXT.pfft, true); for (let i = 0; i < 7; i++) sweep(130 - i * 7, 80 - i * 4, 0.1, "sawtooth", 0.17, i * 0.085);
            c.el.classList.add("wob"); M.mood(who, "sad"); me.e.animate([{ transform: `translate(${c.x}px, ${me.y}px)` }, { transform: `translate(${c.x}px, ${-mz * 0.2}px) rotate(200deg)`, offset: 0.45 }, { transform: `translate(${k.W / 2}px, ${k.H * 0.985}px) rotate(360deg)` }], { duration: 950, easing: "ease-out" }); put(me, k.W / 2, k.H * 0.985, 7);
            b.wrong(1250, () => { g.remove(); c.off = true; c.el.classList.remove("wob"); c.el.classList.add("off"); M.mood(who, null); });
          }
        }, 390);
      }
      function mine() { // too slow: he takes it, then hops off and it's your go again
        b.lock(); const c = cs.find((q) => q.o.right); riv[0].e.classList.remove("tip", "hurry"); hop(riv[0], c, 340); sweep(400, 900, 0.2, "sine", 0.15); M.mood(who, "sad");
        ctx.later(() => { k.word(TEXT.mine, true); [220, 185, 147].forEach((f, i) => tone(f, 0.16, "square", 0.09, i * 0.14)); }, 350); b.wrong(1450, () => { creep = 0; M.mood(who, null); });
      }
      const stop = b.start(layout); ctx.raf(frame); b.teach((f) => f.tap(cs.find((c) => c.o.right).sgn)); return stop;
    },
  });
})();
