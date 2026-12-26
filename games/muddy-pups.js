// MUDDY PUPS — a rhyming game (2026-12-26, for the Jungle; the first rhyming game with RUBBING). A row of filthy googly-eyed
// puppies, each with a picture on its tag. The card has a word ("cat!"); each pup's word is said in turn (the clock waits).
// RUB the pup that rhymes, back and forth, until it's clean: the mud comes off blob by blob and it goes FLOOF!
// A wrong one: it shakes itself and the mud flies all over the screen (✕, 2 lose). 3 clean pups win.
// Just sliding over a wrong pup is fine (WRONG_AT); lift or leave and that rub is forgotten.
(function () {
  const TEXT = {
    name: { en: "Muddy Pups" }, icon: "🐾",
    howTo: { en: {
      steps: [["👂", "Listen to the word on the card, like \"cat\"."], ["🐶", "Each muddy pup has a picture. Which one RHYMES? Cat… hat!"], ["🧽", "Rub that pup back and forth until it's clean! Wash 3 to win!"]],
      tips: ["Tap the card to hear them all again.", "Rub the wrong pup and it shakes mud all over you! Two and you lose."],
    } },
    instruction: { en: "RUB THE PUP\nTHAT RHYMES!" },
    ask: (w) => `What rhymes with ${w}?`, clean: ["FLOOF!", "SPARKLY!", "SO FLUFFY!"], shake: "SPLAT!", win: "SQUEAKY CLEAN!",
  };
  const NEED = 3, RUB = 5.5, WRONG_AT = 1.7, TAP = 0.5; // (how far to rub, in pup widths; a tap does a little)
  const FUR = [["#fff6e0", "#f0c98a"], ["#ffd27a", "#e08f2e"], ["#ffc7dd", "#f07fb0"], ["#d9f0ff", "#7dbdf0"]]; // fur, ears
  const MUD = [[6, 2, 34, 24], [52, -2, 40, 24], [-4, 30, 26, 26], [74, 28, 28, 28], [30, 36, 26, 14], [10, 62, 20, 34], [72, 62, 20, 34], [22, 90, 56, 12]]; // left, top, width, height (%)
  const SPLATS = [[-4, -6, 34], [38, 4, 24], [72, -8, 36], [8, 40, 26], [46, 36, 36], [80, 44, 26], [-6, 72, 30], [32, 74, 24], [64, 70, 34]];
  const CSS = `
  .mud .wk-stage { background:radial-gradient(ellipse at 50% 106%, #7a4a22 0 34%, transparent 34.5%), linear-gradient(#a9e6ff 0 42%, #6cc24a 42%); }
  .mud-d { position:absolute; width:1em; height:1.2em; margin:-.6em 0 0 -.5em; font-size:var(--dz); cursor:grab; }
  .mud-d .in { position:absolute; inset:0; transform-origin:50% 100%; } .mud-d .in > div { position:absolute; box-sizing:border-box; }
  .mud-d .tail { left:80%; top:62%; width:.13em; height:.3em; background:var(--fur); border:5px solid #111; border-radius:99px; transform-origin:50% 100%; animation:mud-wag .3s ease-in-out infinite alternate; }
  .mud-d .body { left:16%; right:16%; top:44%; bottom:3%; background:var(--fur); border:5px solid #111; border-radius:44% 44% 36% 36%; }
  .mud-d .paw { width:.24em; height:.13em; bottom:0; background:var(--fur); border:5px solid #111; border-radius:50% 50% 40% 40%; z-index:2; } .mud-d .paw.l { left:14%; } .mud-d .paw.r { right:14%; }
  .mud-d .head { left:12%; right:12%; top:3%; height:50%; background:var(--fur); border:5px solid #111; border-radius:50% 50% 46% 46%; z-index:1; }
  .mud-d .ear { top:6%; width:.23em; height:.44em; background:var(--ear); border:5px solid #111; border-radius:50% 50% 60% 60%; z-index:2; } .mud-d .ear.l { left:1%; transform:rotate(12deg); } .mud-d .ear.r { right:1%; transform:rotate(-12deg); }
  .mud-d .wk-eye { width:.2em; top:13%; height:auto; z-index:4; } .mud-d .wk-eye.l { left:28%; } .mud-d .wk-eye.r { right:28%; width:.17em; top:15%; }
  .mud-d .nose { left:42%; width:16%; top:30%; height:7%; background:#111; border-radius:50%; z-index:4; }
  .mud-d .mouth { left:38%; width:24%; top:36.5%; height:10%; background:#7a1022; border:4px solid #111; border-radius:20% 20% 60% 60%; z-index:4; overflow:hidden; } .mud-d .mouth::after { content:""; position:absolute; left:18%; right:18%; bottom:-10%; height:70%; background:#ff7d9c; border-radius:50%; }
  .mud-d .tag { left:23%; width:54%; aspect-ratio:1; top:50%; background:#fff; border:5px solid #111; border-radius:50%; z-index:6; display:flex; align-items:center; justify-content:center; } .mud-d .tag > span { font-size:.33em; line-height:1; }
  .mud-d .dirt { background:#6b3f1d; border-radius:46% 54% 58% 42%; box-shadow:inset 0 -.02em 0 #4d2b11; z-index:3; transition:opacity .2s, transform .25s; } .mud-d .dirt.gone { opacity:0; transform:scale(.3) translateY(60%); }
  .mud-d .foam { width:.16em; height:.16em; margin:-.08em; background:#fff; border:3px solid #9fd8f5; border-radius:50%; z-index:5; pointer-events:none; animation:mud-foam .7s ease-out forwards; }
  .mud-d.hey .in { animation:mud-hey .5s; } .mud-d.hey .tag { box-shadow:0 0 0 9px #ffe95c; }
  .mud-d.rub .in { animation:mud-tick .14s linear infinite alternate; } .mud-d.shake .in { animation:mud-shake .09s linear infinite alternate; }
  .mud-d.clean .in { animation:mud-floof .5s cubic-bezier(.2,1.8,.4,1), mud-hop .3s .5s ease-in-out infinite alternate; }
  .mud-d .shine { width:auto; font-size:.2em; line-height:1; z-index:7; visibility:hidden; } .mud-d.clean .shine { visibility:visible; animation:mud-tick .3s ease-in-out infinite alternate; }
  .mud-d.off { opacity:.4; filter:grayscale(1); pointer-events:none; } .mud-d.right .tag { box-shadow:0 0 0 10px #00d36b; }
  .mud-sp { position:absolute; left:0; top:0; width:.44em; height:.3em; margin:-.15em 0 0 -.22em; font-size:var(--dz); box-sizing:border-box; background:radial-gradient(circle at 25% 35%, #e0a800 0 8%, transparent 9%), radial-gradient(circle at 65% 60%, #e0a800 0 10%, transparent 11%), radial-gradient(circle at 75% 25%, #e0a800 0 6%, transparent 7%), #ffd93b; border:5px solid #111; border-radius:.08em; z-index:20; pointer-events:none; visibility:hidden; }
  .mud-splat { position:absolute; inset:0; z-index:22; pointer-events:none; animation:mud-drip 1.2s ease-in forwards; } .mud-splat i { position:absolute; aspect-ratio:1.15; background:#6b3f1d; border-radius:46% 54% 50% 50%; box-shadow:0 0 0 5px #4d2b11; animation:mud-pop .16s ease-out; }
  .mud-say { position:absolute; left:50%; top:4%; transform:translateX(-50%); z-index:24; display:flex; gap:10px; font-size:clamp(1.6rem, 6vw, 2.8rem); }
  @keyframes mud-wag { from { transform:rotate(18deg); } to { transform:rotate(58deg); } } @keyframes mud-hey { 40% { transform:translateY(-8%) scale(1.07); } } @keyframes mud-tick { from { transform:rotate(-2.5deg); } to { transform:rotate(2.5deg); } }
  @keyframes mud-shake { from { transform:rotate(-9deg) scaleX(1.08); } to { transform:rotate(9deg) scaleX(.94); } } @keyframes mud-floof { from { transform:scale(.7); } 60% { transform:scale(1.14); } } @keyframes mud-hop { to { transform:translateY(-7%); } }
  @keyframes mud-foam { from { transform:scale(.3); } 40% { transform:scale(1.2); opacity:1; } to { transform:translateY(-140%) scale(.8); opacity:0; } } @keyframes mud-pop { from { transform:scale(0); } } @keyframes mud-drip { 60% { opacity:1; transform:none; } to { opacity:0; transform:translateY(14%); } }
  `;
  registerMicrogame({
    id: "muddy-pups", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    skill: "rhyme", contentTypes: ["cvc", "sounds"], duration: 18000, hardBonusMs: 4000, input: "drag", tutorial: true,
    start(ctx) {
      const { sayOf, mark } = window.Rhymes, { mk, EYES, sayInTurn } = window.WordKit, { tone, sweep, noise } = ctx.sfx;
      const N = Math.max(2, (ctx.speed >= 1.75 ? 4 : 3) - (window.Core.fewer ? 1 : 0));
      const { S, usedTails } = window.Rhymes.steps(ctx, NEED, N);
      const k = window.WordKit.shell(ctx, { id: "mud", css: CSS, need: S.length, misses: 2 });
      const sponge = mk("mud-sp", k.stage);
      let n = 0, done = false, busy = true, token = 0, pups = [], dz = 150, cur = null, lastFoam = 0;
      const home = (p) => { p.x = (p.i + 0.5) * k.W / pups.length; p.y = k.H - dz * 0.68; p.el.style.left = `${p.x}px`; p.el.style.top = `${p.y}px`; };
      const stop = k.fit(() => { dz = Math.min(k.W / N * 0.94, k.H * 0.72, 330); k.vars({ "--dz": dz }); pups.forEach(home); });
      function deal() {
        const s = S[n]; pups.forEach((p) => p.el.remove());
        k.card.textContent = `${s.it.emoji} ${s.it.text}`;
        const furs = ctx.shuffle(FUR.slice());
        pups = s.row.map((o, i) => {
          const el = mk("mud-d", k.stage, `<div class="in"><div class="tail"></div><div class="body"></div><div class="paw l"></div><div class="paw r"></div><div class="head"></div><div class="ear l"></div><div class="ear r"></div>${EYES}<div class="nose"></div><div class="mouth"></div><div class="tag"><span></span></div><div class="shine" style="left:2%;top:-2%">✨</div><div class="shine" style="right:0;top:44%">✨</div></div>`), inn = el.firstChild;
          el.style.setProperty("--fur", furs[i % 4][0]); el.style.setProperty("--ear", furs[i % 4][1]);
          inn.querySelector(".tag span").textContent = o.emoji; el.setAttribute("aria-label", o.text);
          const dirt = MUD.map((m) => { const d = mk("dirt", inn); d.style.cssText = `left:${m[0]}%;top:${m[1]}%;width:${m[2]}%;height:${m[3]}%`; return d; });
          return { el, inn, o, i, dirt, rub: 0 };
        });
        pups.forEach(home);
      }
      function introduce(wait) {
        const mine = ++token, s = S[n], ok = () => mine === token && !done && !ctx.ended;
        busy = true; letGo();
        ctx.later(() => ok() && ctx.say(TEXT.ask(sayOf(s.it))), wait);
        sayInTurn(ctx, pups.filter((p) => !p.off).map((p) => ({ el: p.el, say: sayOf(p.o) })), { wait: wait + 1500, ok, then: () => { busy = false; } });
      }
      const pupAt = (x, y) => pups.find((p) => !p.off && Math.abs(x - p.x) < dz * 0.52 && Math.abs(y - p.y) < dz * 0.68);
      const isRight = (p) => p.o === S[n].right;
      function scrub(p, by, x, y) { // `by`: in pup widths
        if (busy || done || ctx.ended) return;
        p.rub += by; const now = performance.now();
        if (now - lastFoam > 70) {
          lastFoam = now; const f = mk("foam", p.inn); f.style.left = `${50 + (x - p.x) / dz * 100}%`; f.style.top = `${50 + (y - p.y) / (dz * 1.2) * 100}%`; ctx.later(() => f.remove(), 700);
          noise(0.06, "bandpass", 1800 + Math.random() * 900, 1200, 0.12);
        }
        p.dirt.forEach((d, i) => d.classList.toggle("gone", p.rub >= (i + 1) / MUD.length * RUB)); // (right or wrong, it starts the same)
        if (isRight(p)) { if (p.rub >= RUB) clean(p); } else if (p.rub >= WRONG_AT) shake(p);
      }
      function forget(p) { if (p) { p.el.classList.remove("rub"); if (!isRight(p)) { p.rub = 0; p.dirt.forEach((d) => d.classList.remove("gone")); } } }
      function letGo() { if (cur) forget(cur.on); cur = null; sponge.style.visibility = "hidden"; }
      const moveSponge = (x, y) => { sponge.style.transform = `translate(${x}px, ${y}px)`; };
      k.stage.addEventListener("pointerdown", (e) => {
        e.preventDefault(); if (cur || busy || done || ctx.ended) return;
        const p = k.xy(e.clientX, e.clientY); cur = { id: e.pointerId, x: p.x, y: p.y, far: 0, on: null };
        try { k.stage.setPointerCapture(e.pointerId); } catch (err) { /* the tutorial's finger isn't a real pointer */ }
        sponge.style.visibility = "visible"; moveSponge(p.x, p.y);
      });
      k.stage.addEventListener("pointermove", (e) => {
        if (!cur || e.pointerId !== cur.id) return;
        const p = k.xy(e.clientX, e.clientY), d = Math.hypot(p.x - cur.x, p.y - cur.y), on = pupAt(p.x, p.y);
        moveSponge(p.x, p.y); cur.x = p.x; cur.y = p.y; cur.far += d;
        if (on !== cur.on) { forget(cur.on); cur.on = on; if (on) on.el.classList.add("rub"); }
        if (on) scrub(on, Math.min(0.5, d / dz), p.x, p.y);
      });
      const up = (e) => {
        if (!cur || e.pointerId !== cur.id) return;
        const tap = cur.far < 12 && e.type === "pointerup" ? pupAt(cur.x, cur.y) : null, { x, y } = cur;
        if (tap) scrub(tap, TAP, x, y); // (a tap washes a little: enough taps clean the right one, and never count against a wrong one)
        if (cur) { if (tap) forget(tap); letGo(); }
      };
      k.stage.addEventListener("pointerup", up); k.stage.addEventListener("pointercancel", up);
      function clean(p) {
        busy = true; token++; ctx.pauseTimer(6000); letGo(); p.dirt.forEach((d) => d.classList.add("gone")); p.el.classList.add("clean");
        k.hit(); k.word(TEXT.clean[n % 3]); [523, 659, 784].forEach((f, i) => tone(f, 0.12, "triangle", 0.09, i * 0.09)); [0.3, 0.45].forEach((d) => sweep(620, 380, 0.09, "square", 0.07, d)); // (yip yip!)
        const at = S[n], say = mk("mud-say", k.stage); [at.it, p.o].forEach((o) => mark(mk("wk-lab", say), o.text));
        ctx.later(() => ctx.say(`${sayOf(at.it)}, ${sayOf(p.o)}!`), 200);
        if (n + 1 >= S.length) {
          done = true; k.win(2400);
          ctx.later(() => { say.remove(); pups.forEach((q) => { q.off = false; q.el.classList.remove("off"); q.dirt.forEach((d) => d.classList.add("gone")); q.el.classList.add("clean"); }); k.word(TEXT.win); k.party(); [0, 0.14, 0.3, 0.42].forEach((d, i) => sweep(560 + i * 70, 340, 0.1, "square", 0.07, d)); }, 1400);
          return;
        }
        ctx.later(() => { if (done || ctx.ended) return; say.remove(); n++; deal(); introduce(200); }, 1900);
      }
      function shake(p) {
        busy = true; token++; ctx.pauseTimer(6000); letGo(); p.off = true; p.el.classList.add("shake");
        const last = k.miss(); if (last) done = true;
        [0, 0.1, 0.2, 0.3].forEach((d) => noise(0.08, "bandpass", 500, 250, 0.3, d));
        ctx.later(() => {
          const s = mk("mud-splat", k.stage); SPLATS.forEach((b) => { const i = document.createElement("i"); i.style.cssText = `left:${b[0]}%;top:${b[1]}%;width:${b[2] * 0.7}%`; s.appendChild(i); });
          k.word(TEXT.shake, true); sweep(280, 70, 0.3, "sawtooth", 0.13); ctx.later(() => s.remove(), 1200);
        }, 330);
        ctx.later(() => { p.el.classList.remove("shake"); p.el.classList.add("off"); }, 800);
        if (last) { ctx.later(() => { ctx.lose(); reveal(); }, 700); return; }
        ctx.later(() => { if (!done && !ctx.ended) introduce(0); }, 1500);
      }
      function reveal() { const s = S[n], p = pups.find((q) => q.o === s.right); if (p) p.el.classList.add("right"); ctx.later(() => ctx.say(`${sayOf(s.it)}, ${sayOf(s.right)}!`), 400); }
      k.card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!busy && !done) introduce(0); });
      ctx.onTimeout(() => { done = true; token++; letGo(); reveal(); });
      deal();
      const eg = window.Rhymes.example(ctx, k.wrap, window.Rhymes.words(ctx.items), usedTails);
      ctx.pauseTimer(eg + 300); ctx.later(() => { if (!done) introduce(0); }, eg);
      ctx.tutorial(S.map((s) => s.it), async (f) => {
        for (let r = 0; r < S.length && !done; r++) {
          await f.until(() => !busy && n === r, 14000);
          const p = pups.find((q) => q.o === S[r].right), at = (fx, fy) => () => { const b = p.el.getBoundingClientRect(), g = ctx.root.getBoundingClientRect(); return { x: b.left - g.left + b.width * fx, y: b.top - g.top + b.height * fy }; };
          for (let t = 0; t < 4 && k.hits <= r && !done; t++) await f.path(Array.from({ length: 13 }, (_, i) => at(i % 2 ? 0.8 : 0.2, 0.3 + 0.04 * i)), 150);
          await f.until(() => k.hits > r, 1000); await f.step();
        }
      });
      return () => { done = true; token++; stop(); };
    },
  });
})();
