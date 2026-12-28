// RHYME SMOOTHIE — a rhyming game (2026-12-26, for the Jungle; the first rhyming game with SLICING). Googly-eyed fruits bounce about
// above a blender, each with a picture sticker. The card has a word ("cat!"); each fruit's word is said in turn (the clock waits).
// SLICE the fruit that rhymes: the halves drop into the blender and the juice goes up. A wrong one was ROTTEN: green goo all over
// the screen (✕, 2 lose). 3 rhymes: WHIRRR!, and a hungry monster slurps the lot and burps. The slicing is WordKit.slicer.
(function () {
  const TEXT = {
    name: { en: "Rhyme Smoothie" }, icon: "🍓",
    howTo: { en: {
      steps: [["👂", "Listen to the word on the card, like \"cat\"."], ["🍓", "Each fruit has a picture. Which one RHYMES? Cat… hat!"], ["🔪", "Swipe right through that fruit to slice it! 3 rhymes make a smoothie!"]],
      tips: ["Tap the card to hear them all again.", "Tapping doesn't slice. Swipe!", "The wrong fruit is rotten! Two and you lose."],
    } },
    instruction: { en: "SLICE THE\nRHYME!" }, ask: (w) => `What rhymes with ${w}?`, cut: ["SPLOSH!", "JUICY!", "SPLAT!"], swipe: "SLICE!", rotten: "ROTTEN!", slurp: "SLUUURP!", win: "BUUURP!",
  };
  const NEED = 3, KIND = [["#ff4d5e", "46% 46% 60% 60% / 40% 40% 70% 70%", "straw"], ["#ff9a1f", "50%", "round"], ["#7a6bff", "50%", "round"], ["#ffd93b", "50% 50% 46% 46% / 62% 62% 40% 40%", "pear"]], JUICE = ["#ff6f91", "#ffa23f", "#c45cff"];
  const GOO = [[-6, -6, 36], [36, 0, 28], [72, -8, 38], [6, 38, 28], [44, 34, 38], [78, 42, 28], [-6, 72, 32], [30, 74, 28], [62, 70, 38]];
  const CSS = `
  .smo .wk-stage { background:linear-gradient(#bfeeff 0 80%, #111 80% 81%, #c98d55 81%); }
  .smo-b { position:absolute; left:50%; bottom:3%; width:var(--bw); height:var(--bh); margin-left:calc(var(--bw) * -.5); z-index:2; } .smo-b div { position:absolute; box-sizing:border-box; } .smo-b .base { left:8%; right:8%; bottom:0; height:26%; background:#ff5d86; border:5px solid #111; border-radius:14px 14px 8px 8px; } .smo-b .base::after { content:""; position:absolute; left:40%; width:20%; aspect-ratio:1; top:22%; background:#ffe95c; border:4px solid #111; border-radius:50%; box-sizing:border-box; }
  .smo-b .jug { left:4%; right:4%; top:0; bottom:23%; background:rgba(255,255,255,.75); border:5px solid #111; border-radius:8px 8px 26px 26px; overflow:hidden; } .smo-b .juice { left:0; right:0; bottom:0; height:var(--lv); background:var(--jc); border-top:4px solid #111; transition:height .4s, background .4s; }
  .smo-b .wk-eye { width:24%; top:26%; z-index:2; } .smo-b .wk-eye.l { left:23%; } .smo-b .wk-eye.r { right:23%; width:20%; top:28%; } .smo-b .grin { left:34%; width:32%; top:53%; height:12%; background:#7a1022; border:4px solid #111; border-radius:10% 10% 99px 99px; z-index:2; } .smo-b.whirr { animation:smo-whirr .07s linear infinite alternate; }
  .smo-f { position:absolute; left:0; top:0; width:1em; height:1em; margin:-.5em 0 0 -.5em; font-size:var(--fz); z-index:4; pointer-events:none; } .smo-f .in { position:absolute; inset:0; } .smo-f .in > div { position:absolute; box-sizing:border-box; }
  .smo-f .bod { inset:7% 4% 0; background:var(--c); border:5px solid #111; border-radius:var(--r); } .smo-f .leaf { left:32%; width:36%; top:0; height:15%; background:#2fbf4a; border:4px solid #111; border-radius:0 80% 0 80%; z-index:1; }
  .smo-f .wk-eye { width:.2em; top:13%; height:auto; z-index:3; } .smo-f .wk-eye.l { left:28%; } .smo-f .wk-eye.r { right:28%; width:.17em; top:15%; } .smo-f .stk { left:22%; width:56%; aspect-ratio:1; top:37%; background:#fff; border:5px solid #111; border-radius:50%; z-index:2; display:flex; align-items:center; justify-content:center; } .smo-f .stk > span { font-size:.35em; line-height:1; }
  .smo-f.hey .in { animation:smo-hey .5s; } .smo-f.hey .stk, .smo-f.touch .stk { background:#fff3a0; } .smo-f.off { opacity:.35; filter:grayscale(1); } .smo-f.right .stk { background:#7dffb3; border-color:#00a854; } .smo-f.half { z-index:5; }
  .smo-drop { position:absolute; width:18px; height:18px; margin:-9px; background:var(--c); border:3px solid #111; border-radius:50%; z-index:6; pointer-events:none; }
  .smo-goo { position:absolute; inset:0; z-index:22; pointer-events:none; animation:smo-drip 1.2s ease-in forwards; } .smo-goo i { position:absolute; aspect-ratio:1.15; background:#9bcf3a; border-radius:46% 54% 50% 50%; box-shadow:0 0 0 5px #5f8a16; animation:smo-pop .16s ease-out; }
  .smo-say { position:absolute; left:50%; top:4%; transform:translateX(-50%); z-index:24; display:flex; gap:10px; font-size:clamp(1.6rem, 6vw, 2.8rem); }
  .smo-m { position:absolute; left:50%; bottom:-2%; width:var(--mz); height:var(--mz); margin-left:calc(var(--bw) * .36); z-index:3; animation:smo-up .3s cubic-bezier(.2,1.6,.4,1); } .smo-m div { position:absolute; box-sizing:border-box; } .smo-m .bod { inset:8% 6% 0 14%; background:#7ed957; border:5px solid #111; border-radius:48% 48% 30% 30%; transform-origin:50% 100%; transition:transform .8s; } .smo-m .wk-eye { width:24%; top:20%; } .smo-m .wk-eye.l { left:30%; } .smo-m .wk-eye.r { right:22%; width:20%; }
  .smo-m .lip { left:24%; width:30%; top:48%; height:16%; background:#7a1022; border:5px solid #111; border-radius:50%; } .smo-m .straw { left:-34%; width:66%; top:46%; height:9%; background:repeating-linear-gradient(90deg, #ff3b4e 0 9px, #fff 9px 18px); border:4px solid #111; border-radius:99px; transform:rotate(9deg); } .smo-m.full .bod { transform:scale(1.22, 1.06); } .smo-m.burp .straw { visibility:hidden; } .smo-m.burp .lip { height:28%; width:36%; }
  @keyframes smo-whirr { from { transform:translateX(-3px) rotate(-1.5deg); } to { transform:translateX(3px) rotate(1.5deg); } } @keyframes smo-hey { 40% { transform:scale(1.2) rotate(-6deg); } } @keyframes smo-pop { from { transform:scale(0); } } @keyframes smo-drip { 60% { opacity:1; transform:none; } to { opacity:0; transform:translateY(14%); } } @keyframes smo-up { from { transform:translateY(100%); } }
  `;
  registerMicrogame({
    id: "rhyme-smoothie", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    skill: "rhyme", contentTypes: ["cvc", "sounds"], duration: 18000, hardBonusMs: 4000, input: "slice", tutorial: true,
    start(ctx) {
      const { sayOf, mark } = window.Rhymes, { mk, EYES, sayInTurn, slicer } = window.WordKit, { tone, sweep, noise } = ctx.sfx, speed = ctx.speed || 1;
      const N = Math.max(2, (speed >= 1.75 ? 4 : 3) - (window.Core.fewer ? 1 : 0)), { S, usedTails } = window.Rhymes.steps(ctx, NEED, N);
      const k = window.WordKit.shell(ctx, { id: "smo", css: CSS, need: S.length, misses: 2 });
      window.Core.scenery(k.stage, [["cloud", 28, 14, 18], ["cloud", 66, 10, 14], ["hills", 50, 80.5, 100, { h: 30 }], ["tree", 9, 80, 42], ["tree", 91, 80, 46, { c: "#5fbf55" }], ["tree", 27, 72, 20, { wide: true }], ["tree", 72, 71, 18, { wide: true }]]);
      const jug = mk("smo-b", k.stage, `<div class="base"></div><div class="jug"><div class="juice"></div></div>${EYES}<div class="grin"></div>`), level = (v, c) => { jug.style.setProperty("--lv", `${v}%`); if (c) jug.style.setProperty("--jc", c); }; level(0, JUICE[0]);
      let n = 0, done = false, busy = true, token = 0, fruit = [], fz = 150, clock = 0, last = 0, bh = 150;
      const stop = k.fit(() => { bh = Math.min(k.H * 0.38, 260); fz = Math.min(k.W / N * 0.86, k.H * 0.4, 250); k.vars({ "--fz": fz, "--bh": bh, "--bw": bh * 0.74, "--mz": bh * 0.92 }); });
      function deal() {
        const s = S[n]; fruit.forEach((f) => f.el.remove()); k.card.textContent = `${s.it.emoji} ${s.it.text}`; const kinds = ctx.shuffle(KIND.slice());
        fruit = s.row.map((o, i) => {
          const q = kinds[i % 4], el = mk("smo-f", k.stage, `<div class="in"><div class="bod"></div><div class="leaf"></div>${EYES}<div class="stk"><span></span></div></div>`);
          el.style.setProperty("--c", q[0]); el.style.setProperty("--r", q[1]); el.querySelector(".stk span").textContent = o.emoji; el.setAttribute("aria-label", o.text); return { el, o, i, c: q[0], x: 0, y: 0 };
        }); clock = 0; place();
      }
      // They bounce like someone's juggling them; while they say their words they hold still.
      function place() {
        const top = fz * 0.55, low = Math.max(top, k.H - bh - fz * 0.42);
        fruit.forEach((f) => { if (f.cut) return; const a = clock * 0.0011 * (0.8 + speed * 0.25) + f.i * 2.1, up = Math.abs(Math.sin(a)); f.x = (f.i + 0.5) * k.W / fruit.length + Math.sin(a * 0.7) * Math.max(0, k.W / fruit.length - fz) * 0.4; f.y = low + (top - low) * up; f.el.style.transform = `translate(${f.x}px, ${f.y}px) rotate(${Math.sin(a * 1.3) * 12}deg)`; });
      }
      function frame() { const t = performance.now(), dt = last ? Math.min(50, t - last) : 16; last = t; if (!busy && !done) clock += dt; place(); ctx.raf(frame); }
      function introduce(wait) {
        const mine = ++token, s = S[n], ok = () => mine === token && !done && !ctx.ended; busy = true;
        ctx.later(() => ok() && ctx.say(TEXT.ask(sayOf(s.it))), wait);
        sayInTurn(ctx, fruit.filter((f) => !f.off).map((f) => ({ el: f.el, say: sayOf(f.o) })), { wait: wait + 1500, ok, then: () => { busy = false; } });
      }
      slicer(k, ctx, { can: () => !busy && !done && !ctx.ended, need: () => fz * 0.5, miss: () => k.word(TEXT.swipe), long: () => fz * 1.15, low: () => fz * 0.6, cut,
        at: (x, y) => fruit.filter((f) => !f.off && Math.hypot(x - f.x, y - f.y) < fz * 0.56).sort((a, b) => Math.hypot(x - a.x, y - a.y) - Math.hypot(x - b.x, y - b.y))[0] });
      function cut(f, angle) {
        busy = true; token++; ctx.pauseTimer(6000); noise(0.12, "highpass", 3000, 6000, 0.25);
        if (f.o === S[n].right) good(f, angle); else bad(f);
      }
      function good(f, angle) {
        const to = { x: k.W / 2, y: k.H - bh * 0.8 }, deg = angle * 180 / Math.PI, at = S[n]; f.cut = true; f.el.style.visibility = "hidden";
        [1, -1].forEach((side) => { // the two halves, either side of the swipe
          const h = f.el.cloneNode(true), nx = -Math.sin(angle) * side, ny = Math.cos(angle) * side, tx = Math.cos(angle), ty = Math.sin(angle), P = (a, b) => `${50 + (tx * a + nx * b) * 100}% ${50 + (ty * a + ny * b) * 100}%`; h.style.visibility = ""; h.classList.remove("touch", "hey"); h.classList.add("half");
          h.firstChild.style.clipPath = `polygon(${P(-1, 0)}, ${P(1, 0)}, ${P(1, 1)}, ${P(-1, 1)})`; k.stage.appendChild(h);
          h.animate([{ transform: `translate(${f.x}px, ${f.y}px)` }, { transform: `translate(${f.x + nx * fz * 0.4}px, ${f.y + ny * fz * 0.4 - fz * 0.15}px) rotate(${side * 25}deg)`, offset: 0.35 }, { transform: `translate(${to.x}px, ${to.y}px) rotate(${side * 160}deg) scale(.25)` }], { duration: 620, easing: "ease-in", fill: "forwards" }); ctx.later(() => h.remove(), 620);
        });
        for (let i = 0; i < 9; i++) { const d = mk("smo-drop", k.stage), a = Math.random() * 6.3; d.style.setProperty("--c", f.c); d.style.left = `${f.x}px`; d.style.top = `${f.y}px`; d.animate([{ transform: "none" }, { transform: `translate(${Math.cos(a) * fz * 0.8}px, ${Math.sin(a) * fz * 0.8 + 40}px) scale(.3)`, opacity: 0 }], { duration: 520, easing: "ease-out", fill: "forwards" }); ctx.later(() => d.remove(), 520); }
        k.hit(); k.word(TEXT.cut[n % 3]); sweep(700, 160, 0.3, "sine", 0.14); [523, 659, 784].forEach((q, i) => tone(q, 0.12, "triangle", 0.09, 0.1 + i * 0.09)); ctx.later(() => { level((n + 1) * 27, JUICE[n % 3]); noise(0.15, "lowpass", 700, 250, 0.3); }, 580);
        const say = mk("smo-say", k.stage); [at.it, f.o].forEach((o) => mark(mk("wk-lab", say), o.text)); ctx.later(() => ctx.say(`${sayOf(at.it)}, ${sayOf(f.o)}!`), 200);
        if (n + 1 >= S.length) { done = true; ctx.freezeTimer(); ctx.later(() => { say.remove(); drink(); }, 1500); return; }
        ctx.later(() => { if (done || ctx.ended) return; say.remove(); n++; deal(); introduce(200); }, 1900);
      }
      function drink() { // WHIRRR, SLURP, BURP
        fruit.forEach((f) => { f.el.style.visibility = "hidden"; }); jug.classList.add("whirr"); [0, 0.15, 0.3, 0.45].forEach((d) => tone(150 + d * 160, 0.16, "sawtooth", 0.08, d));
        ctx.later(() => { jug.classList.remove("whirr"); const m = mk("smo-m", k.stage, `<div class="bod"></div>${EYES}<div class="lip"></div><div class="straw"></div>`); k.word(TEXT.slurp); level(0); sweep(200, 700, 0.6, "sawtooth", 0.05); m.classList.add("full");
          ctx.later(() => { m.classList.add("burp"); k.word(TEXT.win); sweep(150, 60, 0.6, "sawtooth", 0.2); k.party(); }, 850); }, 650);
        k.win(2500);
      }
      function bad(f) {
        const over = k.miss(), g = mk("smo-goo", k.stage); if (over) done = true; f.off = true; f.el.classList.add("off");
        GOO.forEach((b) => { const i = document.createElement("i"); i.style.cssText = `left:${b[0]}%;top:${b[1]}%;width:${b[2] * 0.7}%`; g.appendChild(i); }); ctx.later(() => g.remove(), 1200); k.word(TEXT.rotten, true); sweep(260, 60, 0.45, "sawtooth", 0.15); noise(0.25, "lowpass", 800, 200, 0.35);
        if (over) { ctx.later(() => { ctx.lose(); reveal(); }, 500); return; }
        ctx.later(() => { if (!done && !ctx.ended) introduce(0); }, 1250);
      }
      function reveal() { const s = S[n], f = fruit.find((q) => q.o === s.right); if (f) f.el.classList.add("right"); ctx.later(() => ctx.say(`${sayOf(s.it)}, ${sayOf(s.right)}!`), 400); }
      k.card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!busy && !done) introduce(0); });
      ctx.onTimeout(() => { done = true; token++; reveal(); });
      deal(); ctx.raf(frame);
      const eg = window.Rhymes.example(ctx, k.wrap, window.Rhymes.words(ctx.items), usedTails);
      ctx.pauseTimer(eg + 300); ctx.later(() => { if (!done) introduce(0); }, eg);
      ctx.tutorial(S.map((s) => s.it), async (f) => {
        for (let r = 0; r < S.length && !done; r++) {
          await f.until(() => !busy && n === r, 14000); const q = fruit.find((x) => x.o === S[r].right), at = (d) => () => { const g = ctx.root.getBoundingClientRect(), b = k.stage.getBoundingClientRect(); return { x: b.left - g.left + k.stage.clientLeft + q.x + d * fz * 0.25, y: b.top - g.top + k.stage.clientTop + q.y + d * fz * 0.8 }; };
          for (let t = 0; t < 4 && k.hits <= r && !done; t++) { await f.slice(at(-1), at(1), 340); await f.until(() => k.hits > r, 300); }
          await f.until(() => k.hits > r, 1000); await f.step();
        }
      });
      return () => { done = true; token++; stop(); };
    },
  });
})();
