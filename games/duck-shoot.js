// DUCK SHOOT — a rhyming game (2026-12-26, for the Robot Funfair; the first rhyming game with SHOOTING). A funfair stall: googly-eyed
// rubber ducks glide by on the waves, a picture on each. The card has a word ("cat!"); each duck's word is said in turn (they hold
// still and the clock waits). Tap the duck that rhymes: your water pistol squirts it and it flips over, feet in the air, QUACK!
// A wrong one squirts YOU: water all over the screen (✕, 2 lose). Only water hit: no harm done. 3 rhymes win.
(function () {
  const TEXT = {
    name: { en: "Duck Shoot" }, icon: "🦆",
    howTo: { en: {
      steps: [["👂", "Listen to the word on the card, like \"cat\"."], ["🦆", "Each duck has a picture. Which one RHYMES? Cat… hat!"], ["💦", "Tap that duck to squirt it! Get 3 to win!"]],
      tips: ["Tap the card to hear them all again.", "Squirt the wrong duck and it squirts you back! Two and you lose."],
    } },
    instruction: { en: "SQUIRT THE\nRHYME!" }, ask: (w) => `What rhymes with ${w}?`, hit: ["QUACK!", "SPLASH!", "BLUB BLUB!"], back: "SQUIRT!", win: "QUACKERS!",
  };
  const NEED = 3, COL = ["#ffd93b", "#ff9ad5", "#8fe36b", "#ffffff"];
  const DROPS = [[4, 6, 17], [30, 2, 12], [56, 10, 19], [82, 4, 14], [14, 36, 13], [40, 32, 22], [72, 38, 17], [2, 64, 19], [32, 68, 14], [58, 62, 16], [84, 68, 18]];
  const CSS = `
  .dck .wk-stage { background:linear-gradient(#6a3fc4, #b06be0 60%); }
  .dck-awn { position:absolute; left:0; right:0; top:0; height:11%; background:repeating-linear-gradient(90deg, #ff3b4e 0 40px, #fff 40px 80px); border-bottom:6px solid #111; z-index:6; }
  .dck-sea { position:absolute; left:-60px; right:-60px; bottom:0; height:var(--sh); z-index:4; pointer-events:none; background:radial-gradient(circle at 30px 0, transparent 26px, #111 26px 31px, #2fa8e0 32px) 0 0 / 60px 100%; animation:dck-sea 1.6s linear infinite; } .dck-sea.back { bottom:calc(var(--sh) * .24); z-index:2; filter:brightness(.78); animation-direction:reverse; }
  .dck-d { position:absolute; left:0; top:0; width:1em; height:1em; margin:-.5em 0 0 -.5em; font-size:var(--dz); z-index:3; cursor:pointer; } .dck-d .in { position:absolute; inset:0; transform-origin:50% 72%; transition:transform .4s cubic-bezier(.4,1.5,.5,1); } .dck-d .bob { position:absolute; inset:0; animation:dck-bob .9s ease-in-out infinite alternate; animation-delay:var(--dl); } .dck-d .in > div { position:absolute; box-sizing:border-box; }
  .dck-d .foot { width:.13em; height:.2em; top:88%; background:#ff9a1f; border:4px solid #111; border-radius:0 0 50% 50%; } .dck-d .foot.a { left:36%; } .dck-d .foot.b { left:54%; }
  .dck-d .tail { left:2%; top:42%; width:26%; height:28%; background:var(--c); border:5px solid #111; border-radius:0 60% 0 60%; transform:rotate(-18deg); } .dck-d .bod { left:6%; right:8%; top:40%; height:52%; background:var(--c); border:5px solid #111; border-radius:44% 50% 50% 50%; }
  .dck-d .head { left:50%; width:42%; top:4%; height:44%; background:var(--c); border:5px solid #111; border-radius:50%; } .dck-d .beak { left:84%; width:20%; top:23%; height:15%; background:#ff9a1f; border:4px solid #111; border-radius:20% 60% 60% 20%; z-index:3; } .dck-d .wk-eye { width:.17em; top:11%; height:auto; z-index:4; } .dck-d .wk-eye.l { left:57%; } .dck-d .wk-eye.r { left:73%; right:auto; width:.15em; }
  .dck-d .sgn { left:19%; width:47%; aspect-ratio:1; top:39%; background:#fff; border:5px solid #111; border-radius:50%; z-index:5; display:flex; align-items:center; justify-content:center; } .dck-d .sgn > span { font-size:.3em; line-height:1; }
  .dck-d.hey .bob { animation:dck-hey .5s; } .dck-d.hey .sgn { background:#fff3a0; } .dck-d.dead .in { transform:translateY(8%) rotate(180deg); } .dck-d.dead .foot { animation:dck-kick .16s linear infinite alternate; } .dck-d.mad .in { transform:translateY(-12%) scale(1.12); } .dck-d.off { opacity:.4; filter:grayscale(1); pointer-events:none; } .dck-d.right .sgn { background:#7dffb3; border-color:#00a854; }
  .dck-gun { position:absolute; left:50%; bottom:-3%; width:var(--gz); height:var(--gz); margin-left:calc(var(--gz) * -.5); z-index:8; transform-origin:50% 88%; transition:transform .1s; pointer-events:none; } .dck-gun div { position:absolute; box-sizing:border-box; border:5px solid #111; } .dck-gun .noz { left:43%; width:14%; top:0; height:22%; background:#ff9a1f; border-radius:6px 6px 0 0; } .dck-gun .bar { left:33%; width:34%; top:17%; height:70%; background:#7ed957; border-radius:14px; } .dck-gun .tank { left:20%; width:60%; top:44%; height:34%; background:#7fd6ff; border-radius:40%; } .dck-gun.fire { animation:dck-fire .16s ease-out; }
  .dck-jet { position:absolute; height:14px; margin-top:-7px; background:linear-gradient(#e8fbff, #6fd0ff); border:3px solid #111; border-radius:99px; box-sizing:border-box; transform-origin:0 50%; z-index:7; pointer-events:none; } .dck-spl { position:absolute; width:16px; height:16px; margin:-8px; background:#9fe4ff; border:3px solid #111; border-radius:50%; z-index:9; pointer-events:none; }
  .dck-wet { position:absolute; inset:0; z-index:22; pointer-events:none; background:rgba(120,210,255,.45); animation:dck-drip 1.2s ease-in forwards; } .dck-wet i { position:absolute; aspect-ratio:.82; background:#9fe4ff; border:5px solid #2f8fc4; border-radius:50% 50% 50% 50% / 64% 64% 40% 40%; box-sizing:border-box; animation:dck-pop .16s ease-out; }
  .dck-say { position:absolute; left:50%; top:14%; transform:translateX(-50%); z-index:24; display:flex; gap:10px; font-size:clamp(1.6rem, 6vw, 2.8rem); }
  @keyframes dck-sea { to { transform:translateX(60px); } } @keyframes dck-bob { from { transform:translateY(-3%) rotate(-3deg); } to { transform:translateY(3%) rotate(3deg); } } @keyframes dck-hey { 40% { transform:translateY(-14%) scale(1.1); } } @keyframes dck-kick { from { transform:rotate(-16deg); } to { transform:rotate(16deg); } } @keyframes dck-fire { 40% { scale:1.06 .9; } } @keyframes dck-pop { from { transform:scale(0); } } @keyframes dck-drip { 60% { opacity:1; transform:none; } to { opacity:0; transform:translateY(16%); } }
  `;
  registerMicrogame({
    id: "duck-shoot", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    skill: "rhyme", contentTypes: ["cvc", "sounds"], duration: 18000, hardBonusMs: 4000, input: "tap", tutorial: true,
    start(ctx) {
      const { sayOf, mark } = window.Rhymes, { mk, EYES, sayInTurn } = window.WordKit, { tone, sweep, noise } = ctx.sfx, speed = ctx.speed || 1;
      const N = Math.max(2, (speed >= 1.75 ? 4 : 3) - (window.Core.fewer ? 1 : 0)), { S, usedTails } = window.Rhymes.steps(ctx, NEED, N);
      const k = window.WordKit.shell(ctx, { id: "dck", css: CSS, need: S.length, misses: 2 });
      window.Core.scenery(k.stage, [["bunting", 50, 12, 100, { h: 12, hang: true }], ["neonstar", 12, 46, 12, { o: 0.4 }], ["neonstar", 34, 36, 9, { o: 0.4, c: "#ff9ad5" }], ["neonstar", 66, 38, 9, { o: 0.4, c: "#8fe8ff" }], ["neonstar", 90, 45, 12, { o: 0.4 }]]);
      mk("dck-awn", k.stage); mk("dck-sea back", k.stage); mk("dck-sea", k.stage); const gun = mk("dck-gun", k.stage, '<div class="noz"></div><div class="bar"></div><div class="tank"></div>');
      let n = 0, done = false, busy = true, token = 0, ducks = [], dz = 180, gz = 120, sh = 120, off = 0, last = 0;
      const stop = k.fit(() => { dz = Math.min(k.W / N * 0.92, k.H * 0.52, 320); gz = Math.min(k.H * 0.26, 170); sh = Math.max(gz * 0.9, k.H * 0.3); k.vars({ "--dz": dz, "--gz": gz, "--sh": sh }); place(); });
      // The ducks ride round a loop a little wider than the stage. off = 0 (or a whole number): all of them in view, evenly spaced.
      function place() {
        const m = ducks.length, L = Math.max(k.W, dz * 1.15 * m), y = k.H - sh - dz * 0.36; // (each spot is L / m wide)
        ducks.forEach((d) => { const u = (((d.i + 0.5 + off) % m) + m) % m, W2 = L + dz; let x = u / m * W2 - dz / 2; if (still()) x = x + ((u) / m * L - (L - k.W) / 2 - x) * settle; d.x = x; d.y = y; d.el.style.transform = `translate(${x}px, ${y}px)`; });
      }
      let settle = 1; const still = () => settle > 0;
      function frame() {
        const t = performance.now(), dt = last ? Math.min(50, t - last) : 16; last = t;
        if (!busy && !done) { settle = Math.max(0, settle - dt / 700); off += dt * 0.00021 * (0.75 + speed * 0.25); } // (one spot in about 5 s)
        else if (listening) { settle = Math.min(1, settle + dt / 450); const to = Math.round(off); off += (to - off) * Math.min(1, dt / 130); }
        place(); ctx.raf(frame);
      }
      let listening = true;
      function deal() {
        const s = S[n]; ducks.forEach((d) => d.el.remove()); k.card.textContent = `${s.it.emoji} ${s.it.text}`; const cols = ctx.shuffle(COL.slice()); off = 0; settle = 1;
        ducks = s.row.map((o, i) => {
          const el = mk("dck-d", k.stage, `<div class="bob"><div class="in"><div class="foot a"></div><div class="foot b"></div><div class="tail"></div><div class="bod"></div><div class="head"></div><div class="beak"></div>${EYES}<div class="sgn"><span></span></div></div></div>`), d = { el, o, i };
          el.style.setProperty("--c", cols[i % 4]); el.style.setProperty("--dl", `${-i * 0.35}s`); el.querySelector(".sgn span").textContent = o.emoji; el.setAttribute("aria-label", o.text); return d;
        }); place();
      }
      function introduce(wait) {
        const mine = ++token, s = S[n], ok = () => mine === token && !done && !ctx.ended; busy = true; listening = true;
        ctx.later(() => ok() && ctx.say(TEXT.ask(sayOf(s.it))), wait);
        sayInTurn(ctx, ducks.filter((d) => !d.off).map((d) => ({ el: d.el, say: sayOf(d.o) })), { wait: wait + 1500, ok, then: () => { busy = false; listening = false; } });
      }
      // A jet of water from a to b, there in `ms`.
      function jet(a, b, ms) {
        const j = mk("dck-jet", k.stage), len = Math.hypot(b.x - a.x, b.y - a.y), r = Math.atan2(b.y - a.y, b.x - a.x); j.style.cssText = `left:${a.x}px;top:${a.y}px;width:${len}px`;
        j.animate([{ transform: `rotate(${r}rad) scaleX(0)` }, { transform: `rotate(${r}rad) scaleX(1)`, offset: 0.6 }, { transform: `rotate(${r}rad) scaleX(1)`, opacity: 1 }], { duration: ms, fill: "forwards" }); ctx.later(() => j.remove(), ms + 90); noise(0.25, "bandpass", 1500, 2600, 0.25);
      }
      function splash(x, y) { for (let i = 0; i < 8; i++) { const s = mk("dck-spl", k.stage), a = -Math.random() * Math.PI; s.style.left = `${x}px`; s.style.top = `${y}px`; s.animate([{ transform: "none" }, { transform: `translate(${Math.cos(a) * dz * 0.45}px, ${Math.sin(a) * dz * 0.45}px)`, offset: 0.6 }, { transform: `translate(${Math.cos(a) * dz * 0.6}px, ${Math.sin(a) * dz * 0.1 + 30}px)`, opacity: 0 }], { duration: 480, fill: "forwards" }); ctx.later(() => s.remove(), 480); } }
      k.stage.addEventListener("pointerdown", (e) => {
        e.preventDefault(); if (busy || done || ctx.ended) return;
        const p = k.xy(e.clientX, e.clientY), d = ducks.filter((q) => !q.off && Math.abs(p.x - q.x) < dz * 0.52 && Math.abs(p.y - q.y) < dz * 0.58).sort((a, b) => Math.abs(p.x - a.x) - Math.abs(p.x - b.x))[0];
        const base = { x: k.W / 2, y: k.H * 1.03 - gz * 0.12 }, to = d ? { x: d.x, y: d.y } : p, r = Math.max(-1.45, Math.min(1.45, Math.atan2(to.x - base.x, base.y - to.y))), tip = { x: base.x + Math.sin(r) * gz * 0.86, y: base.y - Math.cos(r) * gz * 0.86 };
        gun.style.transform = `rotate(${r}rad)`; gun.classList.remove("fire"); void gun.offsetWidth; gun.classList.add("fire"); jet(tip, to, 220);
        if (!d) { ctx.later(() => splash(to.x, to.y), 140); return; }
        busy = true; listening = false; token++; ctx.pauseTimer(6000); ctx.later(() => { splash(d.x, d.y); if (d.o === S[n].right) good(d); else bad(d, tip); }, 170);
      });
      const quack = (at = 0) => [0, 0.13].forEach((q) => sweep(520, 330, 0.1, "sawtooth", 0.09, at + q));
      function good(d) {
        const at = S[n]; d.el.classList.add("dead"); k.hit(); k.word(TEXT.hit[n % 3]); quack(); [523, 659, 784].forEach((f, i) => tone(f, 0.12, "triangle", 0.09, 0.2 + i * 0.09));
        let say = null; ctx.later(() => { say = mk("dck-say", k.stage); [at.it, d.o].forEach((o) => mark(mk("wk-lab", say), o.text)); ctx.say(`${sayOf(at.it)}, ${sayOf(d.o)}!`); }, 750); // (after the QUACK!)
        if (n + 1 >= S.length) { done = true; k.win(2900); ctx.later(() => { if (say) say.remove(); ducks.forEach((q) => { q.el.classList.remove("off"); q.el.classList.add("dead"); }); k.word(TEXT.win); k.party(); quack(); quack(0.3); }, 1950); return; }
        ctx.later(() => { if (done || ctx.ended) return; if (say) say.remove(); n++; deal(); introduce(200); }, 2300);
      }
      function bad(d, tip) { // it rears up and squirts back
        const over = k.miss(); if (over) done = true; d.off = true; d.el.classList.add("mad"); quack();
        ctx.later(() => jet({ x: d.x + dz * 0.45, y: d.y - dz * 0.2 }, { x: tip.x, y: k.H * 0.8 }, 200), 280);
        ctx.later(() => { const w = mk("dck-wet", k.stage); DROPS.forEach((b) => { const i = document.createElement("i"); i.style.cssText = `left:${b[0]}%;top:${b[1]}%;width:${b[2] * 0.7}%`; w.appendChild(i); }); ctx.later(() => w.remove(), 1200); k.word(TEXT.back, true); noise(0.35, "lowpass", 1600, 300, 0.35); }, 480);
        ctx.later(() => { d.el.classList.remove("mad"); d.el.classList.add("off"); }, 900);
        if (over) { ctx.later(() => { ctx.lose(); reveal(); }, 850); return; }
        ctx.later(() => { if (!done && !ctx.ended) introduce(0); }, 1600);
      }
      function reveal() { const s = S[n], d = ducks.find((q) => q.o === s.right); if (d) d.el.classList.add("right"); off = Math.round(off); settle = 1; ctx.later(() => ctx.say(`${sayOf(s.it)}, ${sayOf(s.right)}!`), 400); } // (all in view)
      k.card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!busy && !done) introduce(0); });
      ctx.onTimeout(() => { done = true; token++; reveal(); });
      deal(); ctx.raf(frame);
      const eg = window.Rhymes.example(ctx, k.wrap, window.Rhymes.words(ctx.items), usedTails);
      ctx.pauseTimer(eg + 300); ctx.later(() => { if (!done) introduce(0); }, eg);
      ctx.tutorial(S.map((s) => s.it), async (f) => {
        for (let r = 0; r < S.length && !done; r++) {
          await f.until(() => !busy && n === r, 14000); const d = ducks.find((x) => x.o === S[r].right);
          for (let t = 0; t < 5 && k.hits <= r && !done; t++) { await f.until(() => d.x > dz * 0.4 && d.x < k.W - dz * 0.4, 5000); await f.tap(d.el); await f.until(() => k.hits > r, 500); }
          await f.step();
        }
      });
      return () => { done = true; token++; stop(); };
    },
  });
})();
