// HUNGRY FROG — a rhyming game (2026-12-26, for the Jungle). A fat googly-eyed frog on a lily pad; flies buzz about with a picture each.
// The card has a word ("cat!"); each fly's word is said in turn (they hover and the clock waits). Tap the fly that rhymes: ZAP goes the
// tongue, GULP!, and the frog gets fatter. A wrong one was a WASP: OUCH!, its tongue swells up (✕, 2 lose). 3 rhymes win.
(function () {
  const TEXT = {
    name: { en: "Hungry Frog" }, icon: "🐸",
    howTo: { en: {
      steps: [["👂", "Listen to the word on the card, like \"cat\"."], ["🪰", "Each fly has a picture. Which one RHYMES? Cat… hat!"], ["🐸", "Tap that fly and the frog eats it! Eat 3 to win!"]],
      tips: ["Tap the card to hear them all again.", "The wrong one is a wasp! OUCH! Two and you lose."],
    } },
    instruction: { en: "EAT THE\nRHYME!" }, ask: (w) => `What rhymes with ${w}?`, gulp: ["GULP!", "YUM!", "CRUNCH!"], ouch: "OUCH!", win: "SO FULL!",
  };
  const NEED = 3;
  const CSS = `
  .frg .wk-stage { background:radial-gradient(ellipse at 14% 88%, #4fbf5a 0 8%, transparent 8.4%), radial-gradient(ellipse at 88% 82%, #4fbf5a 0 9%, transparent 9.4%), linear-gradient(#bfeeff 0 46%, #2f8f5b 46% 52%, #3fb3c9 52%); }
  .frg-pad { position:absolute; left:50%; bottom:1%; width:calc(var(--gz) * 1.5); height:calc(var(--gz) * .3); transform:translateX(-50%); background:#4fbf5a; border:5px solid #111; border-radius:50%; }
  .frg-g { position:absolute; left:50%; bottom:calc(var(--gz) * .1); width:1em; height:.9em; margin-left:-.5em; font-size:var(--gz); z-index:3; } .frg-g > .in { position:absolute; inset:0; transform-origin:50% 100%; animation:frg-breathe .9s ease-in-out infinite alternate; } .frg-g .in div { position:absolute; box-sizing:border-box; }
  .frg-g .leg { bottom:0; width:.34em; height:.24em; background:#4aa83a; border:5px solid #111; border-radius:60% 60% 30% 30%; } .frg-g .leg.l { left:-4%; } .frg-g .leg.r { right:-4%; }
  .frg-g .bod { left:12%; right:12%; bottom:2%; height:62%; background:radial-gradient(ellipse at 50% 78%, #e6f7a8 0 46%, transparent 47%), #6cc94a; border:5px solid #111; border-radius:50% 50% 44% 44%; transform-origin:50% 100%; transform:scale(var(--fat, 1), calc(1 + (var(--fat, 1) - 1) * .3)); transition:transform .3s cubic-bezier(.2,1.8,.4,1); }
  .frg-g .head { left:10%; right:10%; top:14%; height:50%; background:#6cc94a; border:5px solid #111; border-radius:50%; } .frg-g .bump { width:.3em; height:.3em; top:0; background:#6cc94a; border:5px solid #111; border-radius:50%; } .frg-g .bump.l { left:14%; } .frg-g .bump.r { right:14%; }
  .frg-g .wk-eye { width:.21em; top:4%; height:auto; z-index:2; } .frg-g .wk-eye.l { left:18.5%; } .frg-g .wk-eye.r { right:18.5%; width:.18em; } .frg-g .mouth { left:24%; width:52%; top:40%; height:7%; background:#7a1022; border:4px solid #111; border-radius:10% 10% 99px 99px; transition:height .1s; } .frg-g.open .mouth { height:20%; }
  .frg-g .lick { left:32%; width:36%; top:45%; height:34%; background:#ff5d86; border:5px solid #111; border-radius:30% 30% 50% 50%; z-index:4; visibility:hidden; transform-origin:50% 0; } .frg-g.swell .mouth { height:18%; } .frg-g.swell .lick { visibility:visible; animation:frg-swell .35s cubic-bezier(.2,1.8,.4,1), frg-throb .2s .35s ease-in-out infinite alternate; } .frg-g.full > .in { animation:frg-dance .3s ease-in-out infinite alternate; }
  .frg-f { position:absolute; left:0; top:0; width:1em; height:1em; margin:-.5em 0 0 -.5em; font-size:var(--fz); z-index:5; cursor:pointer; } .frg-f .in { position:absolute; inset:0; } .frg-f .in > div { position:absolute; box-sizing:border-box; }
  .frg-f .wing { top:4%; width:.42em; height:.34em; background:rgba(255,255,255,.85); border:4px solid #111; border-radius:50%; } .frg-f .wing.l { left:-6%; transform-origin:100% 90%; animation:frg-flap .09s linear infinite alternate; } .frg-f .wing.r { right:-6%; transform-origin:0 90%; animation:frg-flap2 .09s linear infinite alternate; }
  .frg-f .bod { left:14%; right:14%; top:15%; bottom:1%; background:#6a5a8a; border:5px solid #111; border-radius:46%; } .frg-f .wk-eye { width:.23em; top:9%; height:auto; background:#ffd0d6; z-index:3; } .frg-f .wk-eye.l { left:24%; } .frg-f .wk-eye.r { right:24%; width:.2em; top:10%; }
  .frg-f .sgn { left:24%; width:52%; aspect-ratio:1; top:36%; background:#fff; border:5px solid #111; border-radius:50%; z-index:4; display:flex; align-items:center; justify-content:center; } .frg-f .sgn > span { font-size:.33em; line-height:1; }
  .frg-f.wasp .bod { background:repeating-linear-gradient(0deg, #ffd21f 0 14px, #111 14px 24px); } .frg-f.hey .in { animation:frg-hey .5s; } .frg-f.hey .sgn { background:#fff3a0; } .frg-f.off { opacity:.45; pointer-events:none; } .frg-f.right .sgn { background:#7dffb3; border-color:#00a854; }
  .frg-t { position:absolute; height:calc(var(--gz) * .1); margin-top:calc(var(--gz) * -.05); background:#ff5d86; border:4px solid #111; border-radius:99px; box-sizing:border-box; transform-origin:0 50%; z-index:4; pointer-events:none; }
  .frg-say { position:absolute; left:50%; top:4%; transform:translateX(-50%); z-index:24; display:flex; gap:10px; font-size:clamp(1.6rem, 6vw, 2.8rem); }
  @keyframes frg-breathe { to { transform:scale(1.02, .96); } } @keyframes frg-swell { from { transform:scale(.1); } } @keyframes frg-throb { from { transform:scale(1); } to { transform:scale(1.16); } } @keyframes frg-dance { from { transform:rotate(-5deg); } to { transform:rotate(5deg) translateY(-5%); } } @keyframes frg-flap { from { transform:rotate(-14deg); } to { transform:rotate(28deg); } } @keyframes frg-flap2 { from { transform:rotate(14deg); } to { transform:rotate(-28deg); } } @keyframes frg-hey { 40% { transform:scale(1.2); } }
  `;
  registerMicrogame({
    id: "hungry-frog", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    skill: "rhyme", contentTypes: ["cvc", "sounds"], duration: 22000, hardBonusMs: 5000, input: "tap", tutorial: true,
    start(ctx) {
      const { sayOf, mark } = window.Rhymes, { mk, EYES, sayInTurn } = window.WordKit, { tone, sweep, noise } = ctx.sfx, speed = ctx.speed || 1;
      const N = Math.max(2, (speed >= 1.75 ? 4 : 3) - (window.Core.fewer ? 1 : 0)), { S, usedTails } = window.Rhymes.steps(ctx, NEED, N);
      const k = window.WordKit.shell(ctx, { id: "frg", css: CSS, need: S.length, misses: 2 }); mk("frg-pad", k.stage);
      window.Core.scenery(k.stage, [["cloud", 50, 12, 20], ["cloud", 86, 9, 14], ["hills", 50, 47, 100, { h: 14, c: "#5fbf6a" }], ["tree", 8, 49, 22], ["tree", 93, 49, 26, { c: "#3f9a4a" }], ["tree", 24, 48, 15, { c: "#3f9a4a", wide: true }], ["tree", 77, 48, 14, { wide: true }], ["reeds", 4, 82, 22], ["reeds", 96, 76, 20, { flip: true }]]);
      const frog = mk("frg-g", k.stage, `<div class="in"><div class="leg l"></div><div class="leg r"></div><div class="bod"></div><div class="head"></div><div class="bump l"></div><div class="bump r"></div>${EYES}<div class="mouth"></div><div class="lick"></div></div>`);
      let n = 0, done = false, busy = true, token = 0, flies = [], fz = 150, gz = 200, clock = 0, last = 0;
      const stop = k.fit(() => { gz = Math.min(k.H * 0.4, k.W * 0.5, 300); fz = Math.min(k.W / N * 0.84, k.H * 0.38, 240); k.vars({ "--gz": gz, "--fz": fz }); });
      function deal() {
        const s = S[n]; flies.forEach((f) => f.el.remove()); k.card.textContent = `${s.it.emoji} ${s.it.text}`;
        flies = s.row.map((o, i) => {
          const el = mk("frg-f", k.stage, `<div class="in"><div class="wing l"></div><div class="wing r"></div><div class="bod"></div>${EYES}<div class="sgn"><span></span></div></div>`), f = { el, o, i, x: 0, y: 0 };
          el.querySelector(".sgn span").textContent = o.emoji; el.setAttribute("aria-label", o.text); el.addEventListener("pointerdown", (e) => { e.preventDefault(); zap(f); }); return f;
        }); place();
      }
      function place() {
        const top = fz * 0.55, low = Math.max(top, k.H - gz * 1.02 - fz * 0.4), cw = k.W / Math.max(1, flies.length), t = clock * 0.001 * (0.75 + speed * 0.3);
        flies.forEach((f) => { if (f.eaten) return; const p = f.i * 2.4; f.x = (f.i + 0.5) * cw + Math.sin(t * 1.2 + p) * Math.max(0, cw - fz) * 0.48; f.y = (top + low) / 2 + Math.sin(t * 1.7 + p * 1.3) * (low - top) / 2; f.el.style.transform = `translate(${f.x}px, ${f.y}px) rotate(${Math.sin(t * 2.3 + p) * 8}deg)`; });
      }
      function frame() { const t = performance.now(), dt = last ? Math.min(50, t - last) : 16; last = t; if (!busy && !done) clock += dt; place(); ctx.raf(frame); }
      function introduce(wait) {
        const mine = ++token, s = S[n], ok = () => mine === token && !done && !ctx.ended; busy = true;
        ctx.later(() => ok() && ctx.say(TEXT.ask(sayOf(s.it))), wait);
        sayInTurn(ctx, flies.filter((f) => !f.off).map((f) => ({ el: f.el, say: sayOf(f.o) })), { wait: wait + 1500, ok, then: () => { busy = false; } });
      }
      function zap(f) {
        if (busy || done || ctx.ended || f.off) return;
        busy = true; token++; ctx.pauseTimer(6000); const ok = f.o === S[n].right, a = { x: k.W / 2, y: k.H - gz * 0.62 }, len = Math.hypot(f.x - a.x, f.y - a.y), r = Math.atan2(f.y - a.y, f.x - a.x), t = mk("frg-t", k.stage);
        frog.classList.add("open"); sweep(300, 1100, 0.12, "sine", 0.16); t.style.cssText = `left:${a.x}px;top:${a.y}px;width:${len}px`; const R = (s) => ({ transform: `rotate(${r}rad) scaleX(${s})` });
        t.animate(ok ? [R(0), R(1), R(0)] : [R(0), R(1), R(1), R(0)], { duration: ok ? 340 : 460, fill: "forwards" }); ctx.later(() => t.remove(), ok ? 340 : 460);
        if (ok) { ctx.later(() => { f.eaten = true; f.el.style.zIndex = 6; f.el.animate([{ transform: `translate(${f.x}px, ${f.y}px)` }, { transform: `translate(${a.x}px, ${a.y}px) scale(.15)` }], { duration: 170, fill: "forwards" }); }, 170); ctx.later(() => good(f), 345); } else ctx.later(() => bad(f), 200);
      }
      function good(f) {
        const at = S[n]; f.el.style.visibility = "hidden"; frog.classList.remove("open"); k.hit(); frog.style.setProperty("--fat", 1 + k.hits * 0.13); k.word(TEXT.gulp[n % 3]); sweep(420, 110, 0.2, "sine", 0.25); [523, 659, 784].forEach((q, i) => tone(q, 0.12, "triangle", 0.09, 0.2 + i * 0.09));
        let say = null; ctx.later(() => { say = mk("frg-say", k.stage); [at.it, f.o].forEach((o) => mark(mk("wk-lab", say), o.text)); ctx.say(`${sayOf(at.it)}, ${sayOf(f.o)}!`); }, 700);
        if (n + 1 >= S.length) { done = true; k.win(2800); ctx.later(() => { if (say) say.remove(); flies.forEach((q) => { q.el.style.visibility = "hidden"; }); frog.classList.add("full"); k.word(TEXT.win); k.party(); [0, 0.2].forEach((d) => sweep(150, 420, 0.16, "square", 0.08, d)); }, 1850); return; }
        ctx.later(() => { if (done || ctx.ended) return; if (say) say.remove(); n++; deal(); introduce(200); }, 2200);
      }
      function bad(f) {
        const over = k.miss(); if (over) done = true; f.off = true; f.el.classList.add("wasp"); k.word(TEXT.ouch, true); [0, 0.08, 0.16, 0.24].forEach((d) => tone(170 + (d * 100) % 16, 0.07, "sawtooth", 0.12, d)); sweep(900, 350, 0.3, "square", 0.08, 0.1);
        ctx.later(() => { frog.classList.remove("open"); frog.classList.add("swell"); }, 260); ctx.later(() => { f.el.classList.add("off"); }, 900);
        if (over) { ctx.later(() => { ctx.lose(); reveal(); }, 700); return; }
        ctx.later(() => { frog.classList.remove("swell"); if (!done && !ctx.ended) introduce(0); }, 1600);
      }
      function reveal() { const s = S[n], f = flies.find((q) => q.o === s.right); if (f) f.el.classList.add("right"); ctx.later(() => ctx.say(`${sayOf(s.it)}, ${sayOf(s.right)}!`), 400); }
      k.card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!busy && !done) introduce(0); });
      ctx.onTimeout(() => { done = true; token++; reveal(); });
      deal(); ctx.raf(frame);
      const eg = window.Rhymes.example(ctx, k.wrap, window.Rhymes.words(ctx.items), usedTails);
      ctx.pauseTimer(eg + 300); ctx.later(() => { if (!done) introduce(0); }, eg);
      ctx.tutorial(S.map((s) => s.it), async (f) => {
        for (let r = 0; r < S.length && !done; r++) { await f.until(() => !busy && n === r, 14000); await f.tap(flies.find((x) => x.o === S[r].right).el); await f.until(() => k.hits > r, 2000); await f.step(); }
      });
      return () => { done = true; token++; stop(); };
    },
  });
})();
