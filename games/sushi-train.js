// SUSHI TRAIN (2026-12-26): a rhythm game (`choiceSteps`, 4 rounds). A hungry panda sits behind a sushi belt that never
// stops: big sushi rolls ride round on plates, each with an answer in the rice, and one that goes off the end comes round
// again. Tap the right one: it flies into his mouth, GULP!, his belly grows and the empty plates pile up. A wrong one is
// full of WASABI: he goes bright red and breathes fire (✕, 2 lose).
(function () {
  const NEED = 4;
  const TEXT = {
    name: { en: "Sushi Train" }, icon: "🍣", instruction: { en: "GRAB THE\nRIGHT SUSHI!" },
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find it on the sushi."],
        ["👆", "Tap that sushi as it goes by. The panda eats it!"],
        ["🐼", "Feed him 4 times to win."],
      ],
      tips: ["Missed it? It comes round again.", "A wrong one is full of hot wasabi! Two of those and you lose.", "Tap the card to hear it again."],
    } }),
    yum: ["GULP!", "YUMMY!", "MORE!", "SO GOOD!"], hot: "WASABI!", win: "FULL UP!",
  };
  const PLATES = ["#ff5d5d", "#ffc42e", "#3fb6ff", "#5ecb6b"], FISH = ["#ff8f5a", "#ff5f6d", "#ffd84d", "#7bd88f"];
  const PANDA = `<svg viewBox="0 0 200 200"><g stroke="#111" stroke-width="5" stroke-linejoin="round">
    <circle cx="42" cy="34" r="23" fill="#222"/><circle cx="158" cy="34" r="23" fill="#222"/>
    <ellipse class="belly" cx="100" cy="172" rx="80" ry="56" fill="#fff"/>
    <ellipse cx="22" cy="160" rx="21" ry="38" fill="#222" transform="rotate(14 22 160)"/><ellipse cx="178" cy="160" rx="21" ry="38" fill="#222" transform="rotate(-14 178 160)"/>
    <ellipse class="face" cx="100" cy="86" rx="82" ry="66" fill="#fff"/>
    <path d="M27 54 Q100 24 173 54 L176 70 Q100 40 24 70Z" fill="#fff"/><circle cx="100" cy="46" r="9" fill="#e8323c" stroke="none"/><path d="M175 60 l20 -10 l-4 14 l8 8 l-22 0Z" fill="#fff" stroke-width="4"/>
    <ellipse cx="62" cy="84" rx="25" ry="22" fill="#222" transform="rotate(-24 62 84)"/><ellipse cx="138" cy="84" rx="25" ry="22" fill="#222" transform="rotate(24 138 84)"/></g>
    <circle cx="36" cy="112" r="10" fill="#ff9ab0"/><circle cx="164" cy="112" r="10" fill="#ff9ab0"/><ellipse cx="100" cy="100" rx="10" ry="7" fill="#111"/>
    <g class="mouth"><path d="M66 114 Q100 124 134 114 Q128 150 100 150 Q72 150 66 114Z" fill="#6b0f1f" stroke="#111" stroke-width="5" stroke-linejoin="round"/><path d="M80 138 Q100 124 120 138 Q112 148 100 148 Q88 148 80 138Z" fill="#ff7b93"/></g></svg>`;
  const CSS = `
  .sus .wk-stage { background:linear-gradient(#a8432f 0 5%, #ffe6b8 5%); }
  .sus-noren { position:absolute; left:0; right:0; top:4%; height:15%; display:flex; gap:6px; padding:0 6px; } .sus-noren i { flex:1; background:#24408e; border:4px solid #111; border-top:none; border-radius:0 0 10px 10px; transform-origin:50% 0; animation:sus-flap 2.4s ease-in-out infinite alternate; } .sus-noren i:nth-child(2n) { animation-delay:-1.2s; background:#e8323c; }
  .sus-p { position:absolute; left:50%; width:var(--pz); height:var(--pz); margin-left:calc(var(--pz) * -.5); bottom:var(--belt); } .sus-p .in { position:absolute; inset:0; transform-origin:50% 100%; animation:sus-bob .7s ease-in-out infinite alternate; } .sus-p svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
  .sus-p .belly { transform-origin:100px 190px; transform:scale(var(--fat, 1), calc(.5 + var(--fat, 1) * .5)); transition:transform .3s cubic-bezier(.3, 2, .5, 1); } .sus-p .mouth { transform-origin:100px 116px; transform:scaleY(.55); transition:transform .12s; } .sus-p.open .mouth { transform:scale(1.15, 1.5); } .sus-p.chew .mouth { animation:sus-chew .14s linear infinite alternate; }
  .sus-p .wk-eye { width:15%; top:34%; } .sus-p .wk-eye.l { left:24%; } .sus-p .wk-eye.r { right:23%; width:18%; top:33%; }
  .sus-p.hot .face, .sus-p.hot .belly { fill:#ff4a3d; } .sus-p.hot .in { animation:sus-shake .09s linear infinite alternate; } .sus-p.full .in { animation:sus-roll .35s ease-in-out infinite alternate; }
  .sus-fire { position:absolute; left:50%; top:62%; width:90%; height:70%; margin-left:-45%; z-index:8; transform-origin:50% 0; animation:sus-fire .9s ease-out forwards; pointer-events:none; } .sus-fire svg { width:100%; height:100%; }
  .sus-pile { position:absolute; bottom:var(--belt); left:calc(50% + var(--pz) * .62); width:calc(var(--pz) * .4); } .sus-pile i { display:block; height:calc(var(--pz) * .07); margin-top:-3px; background:var(--c); border:4px solid #111; border-radius:4px 4px 40% 40%; box-sizing:border-box; animation:sus-drop .3s ease-out; }
  .sus-top { position:absolute; left:0; right:0; bottom:0; height:var(--belt); background:#c98a4b; border-top:6px solid #111; }
  .sus-belt { position:absolute; left:0; right:0; bottom:12%; height:66%; background:repeating-linear-gradient(90deg, #5d6670 0 34px, #49515a 34px 40px); border-top:5px solid #111; border-bottom:5px solid #111; }
  .sus-r { position:absolute; left:0; top:0; width:var(--rw); height:var(--rz); margin:calc(var(--rz) * -.5) 0 0 calc(var(--rw) * -.5); z-index:5; cursor:pointer; }
  .sus-r .plate { position:absolute; left:-5%; right:-5%; bottom:-9%; height:34%; background:var(--c); border:5px solid #111; border-radius:50%; } .sus-r .plate::after { content:""; position:absolute; inset:12% 9% 30%; background:#fff; opacity:.45; border-radius:50%; }
  .sus-r .roll { position:absolute; inset:0 4% 6%; background:#1f3b2c; border:5px solid #111; border-radius:calc(var(--rz) * .5); } .sus-r .rice { position:absolute; inset:6%; background:#fff; border:3px dotted #d6d0c4; border-radius:calc(var(--rz) * .45); color:#111; display:flex; align-items:center; justify-content:center; line-height:1; white-space:nowrap; box-shadow:inset 0 0 0 4px var(--f); }
  .sus-r.off { filter:grayscale(1); opacity:.5; } .sus-r.right .roll { box-shadow:0 0 0 6px #fff, 0 0 0 13px #00b86b; }
  @keyframes sus-flap { from { transform:skewX(-3deg); } to { transform:skewX(3deg); } } @keyframes sus-bob { to { transform:scale(1.02, .97); } } @keyframes sus-chew { from { transform:scaleY(.3); } to { transform:scaleY(.8); } } @keyframes sus-shake { from { transform:translateX(-2%); } to { transform:translateX(2%); } } @keyframes sus-roll { from { transform:rotate(-7deg); } to { transform:rotate(7deg); } }
  @keyframes sus-fire { 0% { transform:scale(.1); opacity:1; } 30% { transform:scale(1.15); } 45% { transform:scale(.95); } 60% { transform:scale(1.15); } 80% { transform:scale(1); opacity:1; } 100% { transform:scale(1.2); opacity:0; } } @keyframes sus-drop { from { transform:translateY(-60px); } }
  `;
  const FIRE = '<svg viewBox="0 0 200 150" preserveAspectRatio="none"><path d="M88 0 H112 Q150 40 190 70 Q180 90 198 120 Q165 110 158 146 Q135 122 118 150 Q100 122 78 150 Q66 120 40 146 Q36 110 4 120 Q22 88 10 70 Q52 40 88 0Z" fill="#ff5a1f" stroke="#111" stroke-width="5"/><path d="M94 12 H106 Q128 50 156 78 Q146 104 128 98 Q114 128 98 104 Q76 126 68 98 Q50 102 44 78 Q74 50 94 12Z" fill="#ffd62e"/></svg>';
  registerMicrogame({
    id: "sushi-train", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"], duration: 24000, hardBonusMs: 5000, input: "tap", tutorial: true,
    start(ctx) {
      const { mk, EYES, show, label } = window.WordKit, { tone, sweep, noise } = ctx.sfx, speed = ctx.speed || 1, N = speed >= 1.75 ? 4 : 3;
      const S = ctx.choiceSteps(NEED, N, { lowercase: true }), k = window.WordKit.shell(ctx, { id: "sus", css: CSS, need: NEED, misses: 2 });
      mk("sus-noren", k.stage, "<i></i>".repeat(7)); const pile = mk("sus-pile", k.stage), panda = mk("sus-p", k.stage, `<div class="in">${PANDA}${EYES}</div>`); mk("sus-top", k.stage, '<div class="sus-belt"></div>');
      const belt = k.stage.querySelector(".sus-belt");
      let n = 0, done = false, busy = false, rolls = [], rz = 100, rw = 100, loop = 600, y = 0, off = 0, last = 0;
      function layout() {
        const wordy = S.some((s) => s.row.some((o) => o.kind === "word"));
        rz = Math.min(k.H * 0.27, k.W / 3.4, 170); rw = wordy ? rz * 1.6 : rz; loop = Math.max(k.W + rw * 1.2, S[0].row.length * rw * 1.25);
        const bh = rz * 1.35; k.vars({ "--rz": rz, "--rw": rw, "--belt": bh, "--pz": Math.min(k.H - bh - k.H * 0.06, k.W * 0.55, 400) }); y = k.H - bh * 0.52;
        rolls.forEach((r) => label(r.rice, r.o, rw * 0.78, rz * 0.8)); place();
      }
      const xOf = (r) => ((((r.i / rolls.length) * loop - off) % loop) + loop) % loop - rw * 0.6;
      function place() { rolls.forEach((r) => { if (r.taken) return; r.x = xOf(r); r.el.style.transform = `translate(${r.x}px, ${y}px)`; }); }
      function frame() {
        const t = performance.now(), dt = last ? Math.min(50, t - last) : 16; last = t;
        if (!busy && !done) { off += dt / 1000 * k.W * (0.075 + speed * 0.035); belt.style.backgroundPositionX = `${-(off % 40)}px`; place(); }
        ctx.raf(frame);
      }
      function deal() {
        rolls.forEach((r) => r.el.remove()); off = loop * 0.1;
        const cs = ctx.shuffle(PLATES.slice()), fs = ctx.shuffle(FISH.slice());
        rolls = ctx.shuffle(S[n].row.slice()).map((o, i) => {
          const el = mk("sus-r", k.stage, '<div class="plate"></div><div class="roll"><div class="rice"></div></div>');
          el.style.setProperty("--c", cs[i % 4]); el.style.setProperty("--f", fs[i % 4]); el.setAttribute("aria-label", o.spoken);
          return { el, o, i, rice: el.querySelector(".rice"), c: cs[i % 4], x: 0 };
        }); layout();
      }
      // The nearest sushi to the finger (they move, so a near miss still counts)
      k.stage.addEventListener("pointerdown", (e) => {
        e.preventDefault(); if (busy || done || ctx.ended) return;
        const p = k.xy(e.clientX, e.clientY); if (Math.abs(p.y - y) > rz * 0.85) return;
        const r = rolls.filter((q) => !q.off && !q.taken).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
        if (r && Math.abs(r.x - p.x) < rw * 0.62) grab(r);
      });
      function grab(r) {
        busy = true; ctx.pauseTimer(6000); r.taken = true; if (r.o.kind === "pic") ctx.say(r.o.spoken);
        const pz = panda.offsetWidth, to = { x: k.W / 2, y: panda.offsetTop + pz * 0.64 };
        panda.classList.add("open"); r.el.style.zIndex = 9; sweep(400, 900, 0.25, "sine", 0.12);
        r.el.animate([{ transform: `translate(${r.x}px, ${y}px)` }, { transform: `translate(${(r.x + to.x) / 2}px, ${to.y - rz * 0.6}px) rotate(20deg)`, offset: 0.55 }, { transform: `translate(${to.x}px, ${to.y}px) scale(.2)` }], { duration: 420, easing: "ease-in", fill: "forwards" });
        ctx.later(() => { r.el.style.visibility = "hidden"; panda.classList.remove("open"); panda.classList.add("chew"); [0, 0.1, 0.2].forEach((d) => noise(0.05, "lowpass", 900, 500, 0.35, d)); }, 420);
        ctx.later(() => { panda.classList.remove("chew"); if (r.o.right) good(r); else bad(r); }, 760);
      }
      function good(r) {
        k.hit(); k.word(TEXT.yum[n % 4]); panda.style.setProperty("--fat", 1 + k.hits * 0.1); const pl = document.createElement("i"); pl.style.setProperty("--c", r.c); pile.prepend(pl);
        sweep(400, 110, 0.18, "sine", 0.25); [523, 659, 784].forEach((f, i) => tone(f, 0.12, "triangle", 0.09, 0.15 + i * 0.08));
        if (n + 1 >= NEED) {
          done = true; k.win(1700); ctx.say(S[n].answer);
          ctx.later(() => { panda.classList.add("full"); k.word(TEXT.win); k.party(); sweep(170, 60, 0.5, "sawtooth", 0.14); }, 700); return; // (a burp)
        }
        ctx.later(() => { if (done || ctx.ended) return; n++; deal(); show(k, S[n], true); [98, 98].forEach((f, i) => tone(f, 0.08, "square", 0.1, i * 0.16)); ctx.say(S[n].prompt); ctx.pauseTimer(700); busy = false; }, 850);
      }
      function bad(r) {
        const over = k.miss(); if (over) done = true; panda.classList.add("hot", "open"); k.word(TEXT.hot, true);
        const f = mk("sus-fire", panda, FIRE); noise(0.8, "lowpass", 1800, 400, 0.4); sweep(300, 1300, 0.5, "sawtooth", 0.07); ctx.later(() => f.remove(), 900);
        ctx.later(() => {
          panda.classList.remove("hot", "open"); r.taken = false; r.off = true; r.el.getAnimations().forEach((a) => a.cancel()); r.el.style.visibility = ""; r.el.style.zIndex = ""; r.el.classList.add("off"); place();
          if (over) { ctx.lose(); reveal(); return; }
          ctx.say(S[n].prompt); ctx.pauseTimer(0); busy = false;
        }, 1100);
      }
      function reveal() { rolls.forEach((r) => { if (r.o.right) { r.el.classList.add("right"); if (r.x < rw * 0.5 || r.x > k.W - rw * 0.5) { r.taken = true; r.el.style.transform = `translate(${k.W / 2}px, ${y}px)`; r.el.style.zIndex = 9; } } else r.el.classList.add("off"); }); ctx.say(S[n].answer); }
      k.card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!done) ctx.say(S[n].prompt); });
      ctx.onTimeout(() => { done = true; reveal(); });
      show(k, S[0]); deal(); const stop = k.fit(layout); off = loop * 0.1; place(); ctx.raf(frame); ctx.say(S[0].prompt); ctx.reveal(k.card);
      ctx.tutorial(S.map((s) => s.target), async (f) => {
        await f.point(k.card, 800);
        for (let r = 0; r < NEED && !done; r++) {
          await f.until(() => !busy && n === r, 6000); const it = rolls.find((x) => x.o.right);
          await f.until(() => it.x > rw * 0.6 && it.x < k.W - rw * 0.5, 9000); await f.tap(it.el); await f.until(() => k.hits > r, 3000); await f.step();
        }
      });
      return () => { done = true; stop(); };
    },
  });
})();
