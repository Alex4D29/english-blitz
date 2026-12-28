// WRECKING BALL — a spelling game (2026-12-26, for the Ninja Castle; the first one about SPOTTING the right spelling). Googly-eyed brick
// houses, each with the same word painted on: one is right (cat), the others are wrong (kat, cta). The card shows the picture (sight words:
// 🔊) and the voice says it. Tap a WRONG one: the wrecking ball swings, CRASH! Knock them all down and leave the right one standing.
// Smash the right one: a cross granny pops out of the rubble (✕, 2 lose), and her house goes back up. 2 words win. 2 wrong ones, 3 from
// 1.75×. The wrong spellings come from data/misspellings.js (checked: no real words, nothing rude); trickier ones from 1.5×.
// Every round opens with an example (2026-12-28), as children expect to tap the RIGHT one: "kat" gets a ✕ and the ball smashes it, "cat" gets
// a ✓ and is left alone. Always cat, the easiest one (dog when cat is one of the round's own words); the clock and the taps wait.
(function () {
  const TEXT = {
    name: { en: "Wrecking Ball" }, icon: "🏗️",
    howTo: { en: {
      steps: [["👂", "Listen to the word, like \"cat\"."], ["🏠", "Look at the houses. Which ones are spelled WRONG?"], ["💥", "Tap the wrong ones to smash them! Leave the right one standing!"]],
      tips: ["Tap the card to hear the word again.", "Don't smash the right one! A cross granny lives there! Two and you lose."],
    } },
    instruction: { en: "SMASH THE\nWRONG SPELLINGS!" }, listen: "🔊", crash: ["CRASH!", "SMASH!", "KABOOM!"], granny: "MY HOUSE!", good: "STILL STANDING!", win: "SMASHING!",
    egs: [{ text: "cat", bad: "kat", emoji: "🐱" }, { text: "dog", bad: "deg", emoji: "🐶" }], wrong: "WRONG!", wrongSay: "Wrong! Smash it!", leave: "LEAVE IT!", leaveSay: "Right! Leave it!",
  };
  const NEED = 2, WALL = ["#e0705a", "#6fa8e0", "#e0a94a", "#a98be0"];
  const CSS = `
  .wrk .wk-stage { background:linear-gradient(#bfe6ff 0 80%, #111 80% 81%, #a9b57a 81%); }
  .wrk-h { position:absolute; bottom:8%; width:1em; height:1.12em; margin-left:-.5em; font-size:var(--hz); cursor:pointer; z-index:3; } .wrk-h .in { position:absolute; inset:0; transform-origin:50% 100%; } .wrk-h .in > div { position:absolute; box-sizing:border-box; }
  .wrk-h .roof { left:0; right:0; top:0; height:30%; background:#111; clip-path:polygon(50% 0, 100% 100%, 0 100%); } .wrk-h .roof::after { content:""; position:absolute; inset:9% 7% 7%; background:#8a3f34; clip-path:inherit; } .wrk-h .chim { left:70%; width:13%; top:2%; height:20%; background:#8a3f34; border:4px solid #111; }
  .wrk-h .wall { left:7%; right:7%; top:28%; bottom:0; border:5px solid #111; background:repeating-linear-gradient(0deg, transparent 0 17px, rgba(0,0,0,.28) 17px 20px), repeating-linear-gradient(90deg, transparent 0 34px, rgba(0,0,0,.2) 34px 37px), var(--c); }
  .wrk-h .wk-eye { width:.2em; top:32%; height:auto; z-index:2; } .wrk-h .wk-eye.l { left:24%; } .wrk-h .wk-eye.r { right:24%; width:.17em; } .wrk-h .mouth { left:38%; width:24%; top:51%; height:8%; background:#7a1022; border:4px solid #111; border-radius:50%; } .wrk-h .sgn { left:2%; right:2%; top:61%; height:33%; background:#fff; border:5px solid #111; border-radius:.05em; display:flex; align-items:center; justify-content:center; color:#111; z-index:2; } .wrk-h .sgn span { font-size:var(--ft); line-height:1; white-space:nowrap; }
  .wrk-h.gone { pointer-events:none; } .wrk-h.gone .in { visibility:hidden; } .wrk-h.up .in { animation:wrk-up .35s cubic-bezier(.2,1.6,.4,1); } .wrk-h.happy .in { animation:wrk-dance .3s ease-in-out infinite alternate; } .wrk-h.happy .mouth { height:10%; border-radius:10% 10% 99px 99px; } .wrk-h.happy .sgn, .wrk-h.right .sgn { background:#7dffb3; }
  .wrk-mk { position:absolute; left:50%; top:-.04em; z-index:5; width:.4em; height:.4em; margin-left:-.2em; box-sizing:border-box; border:5px solid #111; border-radius:50%; background:#2fbf5b; animation:wrk-mk .3s cubic-bezier(.2,1.8,.4,1); } .wrk-mk.no { background:#e8173c; } .wrk-mk span { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; color:#fff; font-size:.24em; line-height:1; font-weight:900; } .wrk-h.bad .sgn { background:#ffb3b3; }
  .wrk-fg { position:absolute; left:50%; top:62%; z-index:6; width:1em; margin-left:-.5em; text-align:center; pointer-events:none; } .wrk-fg i { display:block; font-style:normal; font-size:.42em; line-height:1; animation:wrk-fg .22s ease-in infinite alternate; }
  .wrk-rub { position:absolute; bottom:7%; width:calc(var(--hz) * .92); height:calc(var(--hz) * .24); margin-left:calc(var(--hz) * -.46); z-index:4; pointer-events:none; background:var(--c); border:5px solid #111; clip-path:polygon(0 100%, 6% 58%, 18% 66%, 28% 18%, 42% 44%, 54% 4%, 68% 40%, 80% 26%, 92% 64%, 100% 100%); }
  .wrk-br { position:absolute; width:calc(var(--hz) * .15); height:calc(var(--hz) * .09); background:var(--c); border:4px solid #111; box-sizing:border-box; z-index:7; pointer-events:none; }
  .wrk-arm { position:absolute; left:50%; top:-14px; width:0; height:var(--al); z-index:6; transform-origin:0 0; pointer-events:none; } .wrk-arm::before { content:""; position:absolute; left:-4px; width:8px; top:0; bottom:0; background:repeating-linear-gradient(#111 0 9px, #8a94a3 9px 15px); }
  .wrk-ball { position:absolute; left:0; bottom:0; width:var(--bz); height:var(--bz); transform:translate(-50%, 50%); background:radial-gradient(circle at 34% 28%, #8d93a6, #3f4354 62%); border:5px solid #111; border-radius:50%; box-sizing:border-box; } .wrk-ball .wk-eye { width:32%; top:24%; } .wrk-ball .wk-eye.l { left:15%; } .wrk-ball .wk-eye.r { right:15%; width:27%; } .wrk-ball .gr { position:absolute; left:28%; width:44%; top:62%; height:18%; background:#fff; border:4px solid #111; border-radius:0 0 99px 99px; box-sizing:border-box; }
  .wrk-g { position:absolute; bottom:12%; width:1em; height:1em; margin-left:-.5em; font-size:calc(var(--hz) * .72); z-index:3; pointer-events:none; animation:wrk-pop .3s cubic-bezier(.2,1.8,.4,1); } .wrk-g .in { position:absolute; inset:0; animation:wrk-cross .11s linear infinite alternate; } .wrk-g .in > div { position:absolute; box-sizing:border-box; }
  .wrk-g .bun { left:36%; width:28%; top:0; height:24%; background:#d5d9e2; border:5px solid #111; border-radius:50%; } .wrk-g .hair { left:17%; right:17%; top:14%; height:44%; background:#d5d9e2; border:5px solid #111; border-radius:50% 50% 30% 30%; } .wrk-g .face { left:22%; right:22%; top:24%; height:46%; background:#ffdcc2; border:5px solid #111; border-radius:44%; } .wrk-g .dress { left:14%; right:14%; top:66%; bottom:0; background:#b06be0; border:5px solid #111; border-radius:40% 40% 0 0; }
  .wrk-g .wk-eye { width:23%; top:32%; z-index:3; } .wrk-g .wk-eye.l { left:26%; } .wrk-g .wk-eye.r { right:26%; } .wrk-g .brow { width:22%; height:5%; top:29%; background:#111; z-index:4; } .wrk-g .brow.l { left:26%; transform:rotate(22deg); } .wrk-g .brow.r { right:26%; transform:rotate(-22deg); } .wrk-g .yell { left:36%; width:28%; top:55%; height:13%; background:#7a1022; border:4px solid #111; border-radius:50% 50% 20% 20%; z-index:3; }
  @keyframes wrk-up { from { transform:scaleY(0); } } @keyframes wrk-mk { from { transform:scale(0); } } @keyframes wrk-fg { from { transform:translateY(24%); } to { transform:none; } } @keyframes wrk-dance { from { transform:rotate(-3deg); } to { transform:rotate(3deg) translateY(-3%); } } @keyframes wrk-pop { from { transform:translateY(80%); } } @keyframes wrk-cross { from { transform:rotate(-4deg); } to { transform:rotate(4deg); } }
  `;
  registerMicrogame({
    id: "wrecking-ball", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    skill: "spell", contentTypes: ["cvc", "hfw", "sounds", "vocab"], duration: 24000, hardBonusMs: 6000, input: "tap", tutorial: true,
    start(ctx) {
      const { mk, EYES } = window.WordKit, { tone, sweep, noise } = ctx.sfx, speed = ctx.speed || 1, sayOf = (it) => it.say || it.text, HFW = ctx.list.type === "hfw", BAD = window.MISSPELLINGS || {};
      const nBad = Math.max(1, (speed >= 1.75 ? 3 : 2) - (window.Core.fewer ? 1 : 0)), fits = (it) => BAD[it.text] && (HFW || it.emoji), S = [];
      [...ctx.items, ...ctx.shuffle((ctx.list.items || []).slice())].forEach((it) => { if (S.length < NEED && fits(it) && !S.some((o) => o.text === it.text)) S.push(it); });
      const k = window.WordKit.shell(ctx, { id: "wrk", css: CSS, need: S.length, misses: 2 }), arm = mk("wrk-arm", k.stage, `<div class="wrk-ball">${EYES}<div class="gr"></div></div>`);
      window.Core.scenery(k.stage, [["cloud", 16, 18, 20], ["cloud", 76, 28, 24], ["skyline", 50, 80, 100, { h: 34, o: 0.75 }], ["crane", 91, 81, 32, { o: 0.75, wide: true }], ["cone", 4, 92, 8], ["cone", 96, 92, 8]]);
      let n = 0, done = false, busy = true, walls = [], hz = 220, rest = 80, long = 6;
      // Every word's houses are picked now, so both halves of Versus get the same ones.
      const ROWS = S.map((s) => { const all = BAD[s.text].split(" "); return ctx.shuffle([s.text, ...(speed >= 1.5 ? all : ctx.shuffle(all.slice())).slice(0, nBad)]); });
      const X = (i) => (i + 0.5) * k.W / walls.length;
      const size = () => { hz = Math.min(k.W / Math.max(1, walls.length) * 0.9, k.H * 0.6, 330); rest = Math.max(50, k.H * 0.14); k.vars({ "--hz": hz, "--bz": Math.min(hz * 0.42, k.H * 0.2), "--al": rest, "--ft": Math.min(hz * 0.26, hz * 1.36 / long) }); walls.forEach((w) => { w.el.style.left = `${X(w.i)}px`; if (w.rub) w.rub.style.left = `${X(w.i)}px`; }); };
      const stop = k.fit(size);
      // A row of houses; `right` is the one spelled right.
      function build(texts, right) {
        walls.forEach((w) => { w.el.remove(); if (w.rub) w.rub.remove(); }); const cols = ctx.shuffle(WALL.slice()); long = Math.max(...texts.map((t) => t.length));
        walls = texts.map((t, i) => {
          const el = mk("wrk-h up", k.stage, `<div class="in"><div class="chim"></div><div class="roof"></div><div class="wall"></div>${EYES}<div class="mouth"></div><div class="sgn"><span></span></div></div>`), w = { el, t, i, ok: t === right, c: cols[i % 4] };
          el.style.setProperty("--c", w.c); el.querySelector(".sgn span").textContent = t; el.setAttribute("aria-label", t); el.addEventListener("pointerdown", (e) => { e.preventDefault(); hit(w); }); return w;
        });
        size();
      }
      // The example: ✕ on the wrong one, a finger taps it, CRASH! Then ✓ on the right one: LEAVE IT!
      function example() {
        const eg = TEXT.egs.find((e) => !S.some((s) => s.text === e.text)) || TEXT.egs[0]; let bad, ok; ctx.pauseTimer(9000);
        k.card.textContent = eg.emoji; build([eg.bad, eg.text], eg.text); [bad, ok] = walls; bad.eg = true;
        const mark = (w, c, t) => { mk(`wrk-mk ${c}`, w.el, `<span>${t}</span>`); };
        ctx.later(() => ctx.say(eg.text), 200);
        ctx.later(() => { mark(bad, "no", "✕"); bad.el.classList.add("bad"); k.word(TEXT.wrong, true); sweep(320, 170, 0.25, "square", 0.07); ctx.say(TEXT.wrongSay); }, 1200);
        ctx.later(() => mk("wrk-fg", bad.el, "<i>👆</i>"), 2000);
        ctx.later(() => { bad.el.querySelector(".wrk-fg").remove(); swing(bad); }, 2700);
        ctx.later(() => { mark(ok, "", "✓"); ok.el.classList.remove("up"); ok.el.classList.add("happy"); k.word(TEXT.leave); [523, 659, 784].forEach((f, i) => tone(f, 0.12, "triangle", 0.09, i * 0.09)); ctx.say(TEXT.leaveSay); }, 4000);
        ctx.later(() => { if (!done) deal(true); }, 5700);
      }
      function deal(again) {
        const s = S[n]; k.card.textContent = HFW ? TEXT.listen : s.emoji;
        build(ROWS[n], s.text);
        if (!again) { busy = false; ctx.pauseTimer(0); ctx.say(sayOf(s)); return; }
        // After the example, and for the next word: big in the middle first, like at the start, and the clock waits.
        const ms = ctx.showAgain(k.card); ctx.pauseTimer(ms + 200); ctx.say(sayOf(s)); ctx.later(() => { if (!done && !ctx.ended) { busy = false; ctx.pauseTimer(0); } }, ms);
      }
      function hit(w) {
        if (busy || done || ctx.ended || w.down) return;
        busy = true; ctx.pauseTimer(6000); swing(w);
      }
      function swing(w) {
        const dx = X(w.i) - k.W / 2, dy = k.H * 0.92 - hz * 0.6 + 14, L = Math.hypot(dx, dy), a = -Math.atan2(dx, dy) * 180 / Math.PI, back = a >= 0 ? -46 : 46; // (swings in from the far side)
        noise(0.35, "bandpass", 300, 1200, 0.2);
        arm.animate([{ transform: "rotate(0deg)", height: `${rest}px` }, { transform: `rotate(${back}deg)`, height: `${L * 0.6}px`, offset: 0.4, easing: "ease-in" }, { transform: `rotate(${a}deg)`, height: `${L}px`, offset: 0.68 }, { transform: "rotate(0deg)", height: `${rest}px` }], { duration: 760, easing: "ease-out" });
        ctx.later(() => crash(w), 515);
      }
      function crash(w) {
        w.down = true; w.el.querySelectorAll(".wrk-mk").forEach((m) => m.remove()); w.el.classList.remove("up"); w.el.classList.add("gone"); ctx.sfx.slam(); noise(0.45, "lowpass", 900, 120, 0.45); w.rub = mk("wrk-rub", k.stage); w.rub.style.setProperty("--c", w.c); w.rub.style.left = `${X(w.i)}px`;
        for (let i = 0; i < 11; i++) { const b = mk("wrk-br", k.stage), a = -Math.random() * Math.PI, r = hz * (0.5 + Math.random() * 0.6); b.style.setProperty("--c", w.c); b.style.left = `${X(w.i)}px`; b.style.top = `${k.H * 0.92 - hz * 0.5}px`; b.animate([{ transform: "none" }, { transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r}px) rotate(200deg)`, offset: 0.45 }, { transform: `translate(${Math.cos(a) * r * 1.4}px, ${hz * 0.5}px) rotate(420deg)`, opacity: 0 }], { duration: 700, fill: "forwards" }); ctx.later(() => b.remove(), 700); }
        k.stage.animate([{ transform: "translate(5px, 4px)" }, { transform: "translate(-5px, -3px)" }, { transform: "none" }], { duration: 160 });
        if (w.ok) return granny(w);
        k.word(TEXT.crash[Math.floor(Math.random() * 3)]); tone(660, 0.1, "triangle", 0.1, 0.15); if (w.eg) return; if (walls.some((q) => !q.ok && !q.down)) { ctx.later(() => { if (!done && !ctx.ended) { busy = false; ctx.pauseTimer(0); } }, 330); return; }
        const last = n + 1 >= S.length, good = walls.find((q) => q.ok); if (last) { done = true; ctx.freezeTimer(); }
        ctx.later(() => { good.el.classList.remove("up"); good.el.classList.add("happy"); k.hit(); if (HFW) k.card.textContent = S[n].text; else k.card.textContent = `${S[n].emoji} ${S[n].text}`; k.word(last ? TEXT.win : TEXT.good); ctx.say(sayOf(S[n]) + "!"); [523, 659, 784].forEach((f, i) => tone(f, 0.12, "triangle", 0.09, i * 0.09)); if (last) { k.party(); k.win(1500); } }, 600);
        if (!last) ctx.later(() => { if (done || ctx.ended) return; n++; deal(true); }, 2200);
      }
      function granny(w) {
        const over = k.miss(), g = mk("wrk-g", k.stage, `<div class="in"><div class="hair"></div><div class="bun"></div><div class="dress"></div><div class="face"></div>${EYES}<div class="brow l"></div><div class="brow r"></div><div class="yell"></div></div>`); if (over) done = true; g.style.left = `${X(w.i)}px`;
        k.word(TEXT.granny, true); [0, 0.12, 0.24, 0.36].forEach((d) => sweep(620, 440, 0.1, "sawtooth", 0.09, d));
        if (over) { ctx.later(() => { ctx.lose(); reveal(); }, 700); return; }
        ctx.later(() => { g.remove(); if (w.rub) w.rub.remove(); w.rub = null; w.down = false; w.el.classList.remove("gone"); w.el.classList.add("up"); if (!done && !ctx.ended) { busy = false; ctx.pauseTimer(0); ctx.say(sayOf(S[n])); } }, 1500);
      }
      function reveal() { const s = S[n], w = walls.find((q) => q.ok); k.card.textContent = HFW ? s.text : `${s.emoji} ${s.text}`; if (w) w.el.classList.add("right"); ctx.later(() => ctx.say(sayOf(s)), 500); }
      k.card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!done && !busy) ctx.say(sayOf(S[n])); });
      ctx.onTimeout(() => { done = true; reveal(); });
      if (ctx.demo) { deal(); ctx.reveal(k.card); } else example(); // (the tutorial shows how by itself, and the child's own round after it has the example)
      ctx.tutorial(S, async (f) => {
        for (let w = 0; w < S.length && !done; w++) {
          await f.until(() => !busy && n === w, 9000); await f.point(k.card, 500);
          while (k.hits <= w && !done) { await f.until(() => !busy, 2500); const q = walls.find((x) => !x.ok && !x.down); if (!q) break; await f.tap(q.el); }
          await f.until(() => k.hits > w, 2500); await f.step();
        }
      });
      return () => { done = true; stop(); };
    },
  });
})();
