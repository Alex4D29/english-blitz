// SPLASH SLIDES — a rhyming sort (2026-12-25, for Sunny Sands). Two giant water slides, each with a sign: a picture and its
// word ("cat", "dog"). A creature in a rubber ring pops up at the top and says its word: flick it down the slide it RHYMES
// with (or tap that side). Right: down it goes, SPLOOSH! Wrong: it gets stuck and pings back up (✕, 3 lose).
// Slide them all (up to 6, 3 a side) to win, and everyone gets soaked.
(function () {
  const TEXT = {
    name: { en: "Splash Slides" }, icon: "🛝",
    howTo: { en: {
      steps: [["👀", "Look at the two slides. This one is \"cat\", that one is \"dog\"."], ["👂", "Listen to the creature: \"hat!\" Which slide does it RHYME with?"], ["👆", "Flick it left or right, or tap the slide!"]],
      tips: ["Tap the creature to hear its word again.", "The wrong slide pings it back up! Three and you lose."],
    } },
    instruction: { en: "WHICH SLIDE\nRHYMES?" },
    splash: ["SPLOOSH!", "SPLASH!", "WHEEE!"], stuck: "STUCK!", win: "SOAKED!",
  };
  const PATHS = ["M46 34 C20 36, 46 50, 24 56 S30 70 20 84", "M54 34 C80 36, 54 50, 76 56 S70 70 80 84"];
  const CSS = `
  .spl .wk-stage { background:linear-gradient(#8fe0ff 0 84%, #1f9ed1 84%); cursor:pointer; }
  .spl .wk-stage > svg { position:absolute; inset:0; width:100%; height:100%; } .spl .wk-stage > svg path { fill:none; stroke-linecap:round; vector-effect:non-scaling-stroke; }
  .spl-tower { position:absolute; left:44%; right:44%; top:32%; bottom:14%; background:repeating-linear-gradient(#c98d5a 0 18px, #a86a3a 18px 24px); border:5px solid #111; border-bottom:0; }
  .spl-sign { position:absolute; top:4%; width:var(--sg); box-sizing:border-box; text-align:center; background:#fff; color:#111; border:6px solid #111; outline:7px solid var(--c); outline-offset:-13px; border-radius:20px; box-shadow:0 6px 0 #111; padding:10px 4px 8px; z-index:4; font-size:calc(var(--sg) * .24); line-height:1.1; }
  .spl-sign.l { left:3%; } .spl-sign.r { right:3%; } .spl-sign i { display:block; font-style:normal; font-size:1.9em; line-height:1.1; } .spl-sign b { color:#e8173c; font-weight:inherit; }
  .spl-sign.hey { animation:spl-hey .5s; box-shadow:0 0 0 9px #ffe95c; } .spl-sign.right { box-shadow:0 0 0 9px #00d36b; }
  .spl-pool { position:absolute; bottom:1%; width:34%; height:14%; background:#5fd0ff; border:5px solid #111; border-radius:50%; z-index:3; } .spl-pool.l { left:3%; } .spl-pool.r { right:3%; }
  .spl-c { position:absolute; left:0; top:0; width:var(--cz); height:var(--cz); margin:calc(var(--cz) * -.5) 0 0 calc(var(--cz) * -.5); z-index:6; pointer-events:none; }
  .spl-c .in { position:absolute; inset:0; } .spl-c .in.pop { animation:spl-pop .35s cubic-bezier(.2,1.8,.4,1); }
  .spl-c .ring { position:absolute; inset:0; box-sizing:border-box; border:5px solid #111; border-radius:50%; background:repeating-conic-gradient(#ff5a6e 0 45deg, #fff 45deg 90deg); }
  .spl-c .p { position:absolute; inset:13%; box-sizing:border-box; background:#fff; border:4px solid #111; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:calc(var(--cz) * .42); line-height:1; }
  .spl-c .wk-eye { width:26%; top:-10%; z-index:1; } .spl-c .wk-eye.l { left:22%; } .spl-c .wk-eye.r { right:22%; width:22%; top:-7%; }
  .spl-drop { position:absolute; width:16px; height:22px; background:#5fd0ff; border:3px solid #111; border-radius:50% 50% 50% 50% / 62% 62% 38% 38%; z-index:9; pointer-events:none; }
  @keyframes spl-hey { 40% { transform:scale(1.12); } } @keyframes spl-pop { from { transform:scale(0); } }
  `;
  registerMicrogame({
    id: "splash-slides", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    skill: "rhyme", contentTypes: ["cvc", "sounds"], duration: 18000, input: "slice", tutorial: true,
    start(ctx) {
      const { tail, sayOf, mark } = window.Rhymes, { mk, EYES, sayInTurn } = window.WordKit, { tone, sweep, noise } = ctx.sfx;
      const words = window.Rhymes.words(ctx.items), fams = new Map();
      words.forEach((w) => { const t = tail(w.text), f = fams.get(t) || []; if (!f.some((x) => x.emoji === w.emoji)) f.push(w); fams.set(t, f); });
      const big = [...fams.values()].filter((f) => f.length >= 3), vowel = (f) => (f[0].text.match(/[aeiou]/) || [""])[0];
      const A = big[0], others = big.slice(1), same = others.filter((f) => vowel(f) === vowel(A)), diff = others.filter((f) => vowel(f) !== vowel(A));
      const B = (ctx.speed >= 1.5 ? same[0] || diff[0] : diff[0] || same[0]); // (cat / dog at first; cat / cap from 1.5×)
      const sides = ctx.shuffle([A, B]), Q = ctx.shuffle(sides.flatMap((f, s) => f.slice(1, 4).map((o) => ({ o, s }))));
      const k = window.WordKit.shell(ctx, { id: "spl", css: CSS, need: Q.length, misses: 3 });
      k.stage.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${PATHS.map((d, i) => `<path d="${d}" stroke="#111" stroke-width="58"/><path class="s" d="${d}" stroke="${["#ffb52e", "#ff6fb5"][i]}" stroke-width="46"/><path d="${d}" stroke="#bdf0ff" stroke-width="20"/>`).join("")}</svg><div class="spl-tower"></div>`;
      window.Core.scenery(k.stage, [["cloud", 34, 17, 14], ["cloud", 67, 20, 12], ["hills", 50, 84.5, 100, { h: 24, c: "#9fe0a0" }], ["palm", 4, 86, 26], ["palm", 96, 86, 26, { flip: true }], ["tree", 34, 81, 13, { wide: true }], ["tree", 67, 80, 13, { wide: true }]]);
      if (ctx.speed >= 1.5) ctx.needTime(ctx.paceMs + 2000); // (you: MEDIUM was a little short)
      const paths = [...k.stage.querySelectorAll("path.s")];
      const signs = sides.map((f, s) => { const el = mk(`spl-sign ${s ? "r" : "l"}`, k.stage, "<i></i>"); el.style.setProperty("--c", ["#ffb52e", "#ff6fb5"][s]); el.firstChild.textContent = f[0].emoji; mark(el, f[0].text); return el; });
      const pools = ["l", "r"].map((c) => mk(`spl-pool ${c}`, k.stage));
      const cr = mk("spl-c", k.stage, `<div class="in"><div class="ring"></div><div class="p"></div>${EYES}</div>`), inn = cr.firstChild;
      let n = 0, done = false, busy = true, pos = { x: 50, y: 25 };
      const put = () => { cr.style.transform = `translate(${pos.x * k.W / 100}px, ${pos.y * k.H / 100}px)`; };
      const stop = k.fit(() => { k.vars({ "--cz": Math.min(k.W * 0.24, k.H * 0.25, 170), "--sg": Math.min(k.W * 0.3, k.H * 0.34, 200) }); put(); });
      const card = () => { k.card.textContent = `🔊 ${Q[n].o.emoji}`; };
      function next() {
        pos = { x: 50, y: 25 }; put(); cr.querySelector(".p").textContent = Q[n].o.emoji; card();
        inn.classList.remove("pop"); void inn.offsetWidth; inn.classList.add("pop");
        ctx.say(sayOf(Q[n].o)); busy = true; ctx.later(() => { if (!done) { busy = false; ctx.pauseTimer(0); } }, 500);
      }
      const splash = (s, big2) => { const c = k.at(pools[s]); noise(0.45, "lowpass", 2400, 300, 0.4);
        for (let i = 0; i < (big2 ? 16 : 9); i++) { const d = mk("spl-drop", k.stage); d.style.left = `${c.x}px`; d.style.top = `${c.y - 20}px`; const dx = (Math.random() - 0.5) * k.W * 0.34, h = k.H * (0.12 + Math.random() * 0.26);
          d.animate([{ transform: "none" }, { transform: `translate(${dx * 0.6}px, ${-h}px)`, offset: 0.45 }, { transform: `translate(${dx}px, 30px)` }], { duration: 700, easing: "ease-out", fill: "forwards" }); ctx.later(() => d.remove(), 720); } };
      // Along the slide from a to b (0..1), then then()
      function ride(s, a, b, ms, then) {
        const len = paths[s].getTotalLength(), t0 = performance.now();
        const step = () => { const p = Math.min(1, (performance.now() - t0) / ms), q = paths[s].getPointAtLength(len * (a + (b - a) * p * (a < b ? p : 1))); pos = { x: q.x, y: q.y }; put(); if (p < 1) ctx.raf(step); else then(); };
        step();
      }
      function go(s) {
        if (busy || done || ctx.ended) return;
        busy = true; ctx.pauseTimer(6000); sweep(900, 260, 0.55, "sine", 0.12);
        if (s === Q[n].s) ride(s, 0, 1, 650, () => {
          splash(s); k.word(TEXT.splash[n % 3]); k.hit(); cr.style.transform = "translate(-999px, 0)"; tone(784, 0.12, "triangle", 0.1); tone(1047, 0.12, "triangle", 0.1, 0.1);
          ctx.say(`${sayOf(sides[s][0])}, ${sayOf(Q[n].o)}!`);
          n++;
          if (n >= Q.length) { done = true; k.win(1500); ctx.later(() => { [0, 1].forEach((x) => splash(x, true)); k.word(TEXT.win); k.party(); }, 700); return; }
          ctx.later(() => { if (!done && !ctx.ended) next(); }, 1300);
        }); else ride(s, 0, 0.35, 350, () => {
          const last = k.miss(); k.word(TEXT.stuck, true); sweep(180, 90, 0.3, "sawtooth", 0.12);
          if (last) { done = true; ctx.lose(); reveal(); return; }
          ctx.later(() => { if (!done) { sweep(200, 800, 0.2, "sine", 0.1); ride(s, 0.35, 0, 220, next); } }, 700);
        });
      }
      function reveal() { signs[Q[n].s].classList.add("right"); ctx.later(() => ctx.say(`${sayOf(Q[n].o)}, ${sayOf(sides[Q[n].s][0])}!`), 400); }
      let d = null;
      k.stage.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!d) d = { id: e.pointerId, x: e.clientX, x0: k.xy(e.clientX, 0).x }; });
      k.stage.addEventListener("pointermove", (e) => { if (d && e.pointerId === d.id && Math.abs(e.clientX - d.x) > 30) { const s = e.clientX > d.x ? 1 : 0; d = null; go(s); } });
      k.stage.addEventListener("pointerup", (e) => { if (!d || e.pointerId !== d.id) return; const x = d.x0 / k.W; d = null; if (x < 0.4) go(0); else if (x > 0.6) go(1); else if (!busy && !done) ctx.say(sayOf(Q[n].o)); });
      k.stage.addEventListener("pointercancel", () => { d = null; });
      const onKey = (e) => { if (e.key === "ArrowLeft") go(0); if (e.key === "ArrowRight") go(1); };
      document.addEventListener("keydown", onKey);
      k.card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!busy && !done) ctx.say(sayOf(Q[n].o)); });
      ctx.onTimeout(() => { done = true; reveal(); });
      cr.style.transform = "translate(-999px, 0)"; card();
      const eg = window.Rhymes.example(ctx, k.wrap, words, new Set([tail(A[0].text), tail(B[0].text)]));
      ctx.pauseTimer(eg + 300);
      ctx.later(() => { if (!done) sayInTurn(ctx, signs.map((el, s) => ({ el, say: sayOf(sides[s][0]) })), { wait: 100, ok: () => !done && !ctx.ended, then: next }); }, eg);
      ctx.tutorial(Q.map((q) => q.o), async (f) => {
        for (let r = 0; r < Q.length && !done; r++) {
          await f.until(() => !busy && n === r, 9000);
          await f.point(signs[Q[r].s], 300); await f.tap(signs[Q[r].s]);
          await f.until(() => n > r, 3000); await f.step();
        }
      });
      return () => { done = true; stop(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
