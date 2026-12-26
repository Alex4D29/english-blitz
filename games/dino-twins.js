// DINO TWINS — a rhyming memory game (2026-12-26, for the Sunny Sands). Six dinosaur eggs by a volcano, three rhyming pairs. First they
// all open and say their words in turn (the clock waits), then they shut. Open two at a time: each says its word. If they RHYME, twin
// baby dinosaurs hatch (RAAAR!). If not, they shut again: nothing loses but the clock. 3 pairs win. The eggs stand in a zigzag, not a grid.
(function () {
  const TEXT = {
    name: { en: "Dino Twins" }, icon: "🦕",
    howTo: { en: {
      steps: [["👀", "Look in the eggs and listen. Remember where things are!"], ["🥚", "Tap two eggs to open them. Do they RHYME? Cat… hat!"], ["🦕", "Rhyming eggs hatch into twin dinosaurs! Hatch all 3 pairs!"]],
      tips: ["If they don't rhyme, they just close again. Keep trying!"],
    } },
    instruction: { en: "FIND THE\nRHYMING EGGS!" }, card: "🥚 🥚", ask: "Find two eggs that rhyme!", hatch: ["RAAAR!", "HELLO!", "TWINS!"], nope: "NOPE!", win: "DINO PARTY!",
  };
  const PAIRS = 3, COL = [["#7ed957", "#3f9e2a"], ["#ff9ad5", "#d1569f"], ["#6fc3ff", "#2f7fc4"]]; // twins: skin, spikes
  const CSS = `
  .din .wk-stage { background:linear-gradient(#ffd9a0 0 56%, #111 56% 57%, #d9a05a 57%); }
  .din-vol { position:absolute; left:50%; top:12%; width:52%; height:45%; transform:translateX(-50%); background:linear-gradient(#ff6a2e 0 16%, #8a5a48 16%); clip-path:polygon(38% 0, 62% 0, 100% 100%, 0 100%); }
  .din-e { position:absolute; left:0; top:0; width:1em; height:1.2em; margin:-.6em 0 0 -.5em; font-size:var(--ez); cursor:pointer; z-index:3; } .din-e .in { position:absolute; inset:0; transform-origin:50% 100%; } .din-e .in div { position:absolute; box-sizing:border-box; }
  .din-e .nest { left:-4%; right:-4%; bottom:-4%; height:20%; background:repeating-linear-gradient(74deg, #b07a35 0 7px, #8a5a22 7px 12px); border:4px solid #111; border-radius:40% 40% 50% 50%; z-index:6; }
  .din-e .bot { left:7%; right:7%; bottom:2%; height:56%; background:var(--sp), #fff6e0; border:5px solid #111; border-top:0; border-radius:0 0 50% 50% / 0 0 86% 86%; z-index:3; } .din-e .bot::before, .din-e .top::before { content:""; position:absolute; left:-5px; right:-5px; height:10px; background:repeating-linear-gradient(135deg, #111 0 4px, transparent 4px 12px), repeating-linear-gradient(45deg, #111 0 4px, transparent 4px 12px); } .din-e .bot::before { top:-5px; } .din-e .top::before { bottom:-5px; }
  .din-e .top { left:7%; right:7%; top:1%; height:44%; background:var(--sp), #fff6e0; border:5px solid #111; border-bottom:0; border-radius:50% 50% 0 0 / 100% 100% 0 0; z-index:5; transition:transform .22s cubic-bezier(.3,1.4,.5,1); transform-origin:100% 100%; } .din-e.open .top { transform:translate(6%, -46%) rotate(24deg); }
  .din-e .sgn { left:17%; width:66%; aspect-ratio:1; top:17%; background:#fff; border:5px solid #111; border-radius:50%; z-index:4; display:flex; align-items:center; justify-content:center; visibility:hidden; } .din-e.open .sgn { visibility:visible; } .din-e .sgn > span { font-size:.42em; line-height:1; }
  .din-e.hey .in { animation:din-hey .5s; } .din-e.hey .sgn { background:#fff3a0; } .din-e.no .in { animation:din-no .1s linear 5 alternate; } .din-e.glow .sgn { background:#7dffb3; }
  .din-e .dino { left:10%; right:10%; top:-15%; height:66%; visibility:hidden; z-index:2; } .din-e.done .dino { visibility:visible; animation:din-pop .35s cubic-bezier(.2,1.8,.4,1); } .din-e.done .top { visibility:hidden; } .din-e.done .sgn { top:46%; left:23%; width:54%; } .din-e.done .sgn > span { font-size:.33em; } .din-e.done { pointer-events:none; } .din-e.done .in { animation:din-dance .32s ease-in-out infinite alternate; }
  .din-e .spk { width:26%; height:24%; top:-6%; background:var(--k); border:4px solid #111; border-radius:80% 80% 0 0; } .din-e .spk.a { left:14%; transform:rotate(-24deg); } .din-e .spk.b { left:37%; top:-13%; } .din-e .spk.c { right:14%; transform:rotate(24deg); } .din-e .hd { inset:0; background:var(--c); border:5px solid #111; border-radius:50% 50% 44% 44%; }
  .din-e .dino .wk-eye { width:32%; top:12%; } .din-e .dino .wk-eye.l { left:14%; } .din-e .dino .wk-eye.r { right:14%; width:27%; } .din-e .jaw { left:20%; width:60%; top:54%; height:26%; background:#7a1022; border:4px solid #111; border-radius:12% 12% 99px 99px; overflow:hidden; } .din-e .jaw::before { content:""; position:absolute; left:4%; right:4%; top:0; height:34%; background:repeating-linear-gradient(90deg, #fff 0 9px, transparent 9px 13px); }
  .din-say { position:absolute; left:50%; top:3%; transform:translateX(-50%); z-index:24; display:flex; gap:10px; font-size:clamp(1.6rem, 6vw, 2.8rem); }
  @keyframes din-hey { 40% { transform:scale(1.12); } } @keyframes din-no { from { transform:translateX(-4%); } to { transform:translateX(4%); } } @keyframes din-pop { from { transform:translateY(70%) scale(.4); } } @keyframes din-dance { from { transform:rotate(-4deg); } to { transform:rotate(4deg) translateY(-3%); } }
  `;
  registerMicrogame({
    id: "dino-twins", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    skill: "rhyme", contentTypes: ["cvc", "sounds"], duration: 32000, hardBonusMs: 9000, input: "tap", tutorial: true,
    start(ctx) {
      const { sayOf, mark, tail, words } = window.Rhymes, { mk, EYES, sayInTurn } = window.WordKit, { tone, sweep, noise } = ctx.sfx, want = PAIRS - (window.Core.fewer ? 1 : 0);
      // The pairs: from the round's words, then the whole list if there aren't enough.
      const pairs = [], tails = new Set(), pics = new Set();
      for (const pool of [words(ctx.items), ctx.shuffle(words(ctx.list.items || []))]) for (const a of pool) {
        if (pairs.length >= want) break; const t = tail(a.text); if (tails.has(t) || pics.has(a.emoji)) continue;
        const b = ctx.pick(pool.filter((o) => o.text !== a.text && tail(o.text) === t && o.emoji !== a.emoji && !pics.has(o.emoji))); if (!b) continue;
        pairs.push([a, b]); tails.add(t); pics.add(a.emoji); pics.add(b.emoji);
      }
      const k = window.WordKit.shell(ctx, { id: "din", css: CSS, need: pairs.length, misses: 0 }); mk("din-vol", k.stage); k.card.textContent = TEXT.card;
      let done = false, busy = true, first = null, ez = 120;
      const eggs = ctx.shuffle(pairs.flatMap((p, q) => p.map((o) => ({ o, q })))).map((e, i) => {
        const el = mk("din-e", k.stage, `<div class="in"><div class="dino"><div class="spk a"></div><div class="spk b"></div><div class="spk c"></div><div class="hd"></div>${EYES}<div class="jaw"></div></div><div class="sgn"><span></span></div><div class="bot"></div><div class="top"></div><div class="nest"></div></div>`), c = ["#ffb347", "#8fd6ff", "#c9a2ff"][i % 3];
        el.style.setProperty("--sp", `radial-gradient(circle at 26% 40%, ${c} 0 9%, transparent 10%), radial-gradient(circle at 68% 62%, ${c} 0 12%, transparent 13%), radial-gradient(circle at 60% 18%, ${c} 0 7%, transparent 8%)`);
        el.querySelector(".sgn span").textContent = e.o.emoji; el.setAttribute("aria-label", e.o.text); const g = { ...e, el, i }; el.addEventListener("pointerdown", (ev) => { ev.preventDefault(); tap(g); }); return g;
      });
      const stop = k.fit(() => { // a zigzag: one row on a wide screen, two columns on a tall one
        const m = eggs.length, wide = k.W > k.H * 1.05; ez = wide ? Math.min(k.W / (m * 0.5 + 0.5) * 0.62, k.H * 0.36, 230) : Math.min(k.W * 0.38, k.H * 1.2 / m, 200); k.vars({ "--ez": ez });
        eggs.forEach((e) => { const x = wide ? k.W * (e.i + 0.75) / (m + 0.5) : k.W * (e.i % 2 ? 0.73 : 0.27), y = wide ? (e.i % 2 ? k.H - ez * 0.66 : Math.max(ez * 0.95, k.H * 0.36)) : ez * 0.95 + e.i * (k.H - ez * 1.63) / Math.max(1, m - 1); e.el.style.transform = `translate(${x}px, ${y}px)`; });
      });
      function look() { // everybody opens and says their word, then shut
        busy = true; eggs.forEach((e) => e.el.classList.add("open")); noise(0.15, "highpass", 2000, 4000, 0.15); ctx.pauseTimer(2200); ctx.later(() => { if (!done) ctx.say(TEXT.ask); }, 100);
        sayInTurn(ctx, eggs.map((e) => ({ el: e.el, say: sayOf(e.o) })), { wait: 1700, gap: 900, ok: () => !done && !ctx.ended, then: () => { eggs.forEach((e) => e.el.classList.remove("open")); sweep(500, 250, 0.12, "sine", 0.12); ctx.later(() => { if (!done) { busy = false; ctx.pauseTimer(0); } }, 300); ctx.pauseTimer(400); } });
      }
      function tap(e) {
        if (busy || done || ctx.ended || e.hatched || e === first) return;
        e.el.classList.add("open"); noise(0.07, "highpass", 2500, 4500, 0.2); tone(480, 0.07, "triangle", 0.08); ctx.say(sayOf(e.o));
        if (!first) { first = e; return; }
        const a = first; first = null; busy = true; ctx.pauseTimer(6000); ctx.later(() => (a.q === e.q ? hatch(a, e) : shut(a, e)), 850);
      }
      function hatch(a, b) {
        const c = COL[k.hits % 3], h = k.hit(); [a, b].forEach((e) => { e.hatched = true; e.el.style.setProperty("--c", c[0]); e.el.style.setProperty("--k", c[1]); e.el.classList.add("done"); }); k.word(TEXT.hatch[(h - 1) % 3]); [0, 0.14].forEach((d) => sweep(260, 620, 0.16, "sawtooth", 0.09, d)); [523, 659, 784].forEach((q, i) => tone(q, 0.12, "triangle", 0.09, 0.2 + i * 0.09));
        const say = mk("din-say", k.stage); [a.o, b.o].forEach((o) => mark(mk("wk-lab", say), o.text)); ctx.later(() => ctx.say(`${sayOf(a.o)}, ${sayOf(b.o)}!`), 350); ctx.later(() => say.remove(), 1500);
        if (h >= pairs.length) { done = true; k.win(2500); ctx.later(() => { k.word(TEXT.win); k.party(); [0, 0.12, 0.24, 0.36].forEach((d, i) => sweep(240 + i * 50, 560, 0.14, "sawtooth", 0.06, d)); }, 1500); return; }
        ctx.later(() => { if (!done && !ctx.ended) { busy = false; ctx.pauseTimer(0); } }, 1300);
      }
      function shut(a, b) {
        [a, b].forEach((e) => e.el.classList.add("no")); k.word(TEXT.nope, true); sweep(300, 170, 0.2, "square", 0.07);
        ctx.later(() => { [a, b].forEach((e) => e.el.classList.remove("no", "open")); if (!done && !ctx.ended) { busy = false; ctx.pauseTimer(0); } }, 1000);
      }
      k.card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!busy && !done) ctx.say(TEXT.ask); });
      ctx.onTimeout(() => { done = true; eggs.forEach((e) => e.el.classList.add("open")); const left = eggs.find((e) => !e.hatched), p = left && eggs.filter((e) => e.q === left.q); if (p) { p.forEach((e) => e.el.classList.add("glow")); ctx.later(() => ctx.say(`${sayOf(p[0].o)}, ${sayOf(p[1].o)}!`), 400); } });
      const eg = window.Rhymes.example(ctx, k.wrap, words(ctx.items), tails);
      ctx.pauseTimer(eg + 300); ctx.later(() => { if (!done) look(); }, eg);
      ctx.tutorial(pairs.map((p) => p[0]), async (f) => {
        for (let r = 0; r < pairs.length && !done; r++) { await f.until(() => !busy, 16000); for (const e of eggs.filter((x) => x.q === r)) await f.tap(e.el); await f.until(() => k.hits > r, 3000); await f.step(); }
      });
      return () => { done = true; stop(); };
    },
  });
})();
