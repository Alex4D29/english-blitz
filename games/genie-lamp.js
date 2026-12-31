// GENIE LAMP — a spelling game (2026-12-26, for the Sunny Sands; the first spelling game with RUBBING). A cave of treasure with
// googly-eyed magic lamps, a letter on each. The card shows the picture and the word with ONE letter missing: C _ T (sight words:
// no picture, just listen). RUB the lamp with the missing letter: smoke puffs out, POOF!, a genie grants the word. The wrong lamp's
// genie only has a smelly sock (✕, 2 lose). 3 words win. 3 lamps, 4 from 1.75×. Every lamp needs the same amount of rubbing.
// Wrong letters are vowels when the missing one is a vowel, and never make another real word (cot, cut) if it can be helped.
(function () {
  const TEXT = {
    name: { en: "Genie Lamp" }, icon: "🧞",
    howTo: { en: {
      steps: [["👂", "Listen to the word, like \"cat\"."], ["🔍", "One letter is missing: c _ t! Which lamp has it?"], ["🧞", "Rub that lamp back and forth until the genie comes out! Make 3 words to win!"]],
      tips: ["Tap the card to hear the word again.", "The wrong genie has a smelly sock! Two and you lose."],
    } },
    instruction: { en: "RUB THE\nMISSING LETTER!" }, poof: ["POOF!", "SHAZAM!", "TA-DA!"], sock: "POOEY!", win: "WISH GRANTED!", rub: "RUB!", rubSay: "Rub, rub, rub!",
  };
  const NEED = 3, RUB = 3.2, TAP = 0.5, SOCK = "🧦"; // (how far to rub, in lamp widths; a tap does a little)
  const CSS = `
  .gen .wk-stage { background:radial-gradient(circle at 18% 104%, #ffd93b 0 9%, transparent 9.3%), radial-gradient(circle at 36% 107%, #ffbf2b 0 11%, transparent 11.3%), radial-gradient(circle at 62% 107%, #ffd93b 0 12%, transparent 12.3%), radial-gradient(circle at 84% 104%, #ffbf2b 0 10%, transparent 10.3%), radial-gradient(circle at 50% 35%, #6a4bc4, #2a1a5e 78%); }
  .gen-ledge { position:absolute; left:0; right:0; bottom:0; height:var(--lh); background:radial-gradient(circle at 12% 60%, #ffe07a 0 12px, transparent 13px) 0 0 / 120px 60px, #e2a94a; border-top:6px solid #111; }
  .gen-l { position:absolute; width:1em; height:.62em; margin:-.31em 0 0 -.5em; font-size:var(--lz); cursor:grab; z-index:4; } .gen-l .in { position:absolute; inset:0; transform-origin:50% 100%; } .gen-l .in > div { position:absolute; box-sizing:border-box; }
  .gen-l .hand { left:0; top:20%; width:28%; height:46%; border:.055em solid #111; border-radius:50%; } .gen-l .hand::after { content:""; position:absolute; inset:-.042em; border:.028em solid #ffc93b; border-radius:50%; }
  .gen-l .spout { right:-1%; top:24%; width:44%; height:34%; background:#ffc93b; border:5px solid #111; border-radius:0 70% 100% 20% / 0 24% 100% 20%; transform:rotate(-13deg); }
  .gen-l .foot { left:27%; width:46%; bottom:0; height:15%; background:#e89a1c; border:5px solid #111; border-radius:40% 40% 8px 8px; }
  .gen-l .lid { left:33%; width:34%; top:4%; height:20%; background:#e89a1c; border:5px solid #111; border-radius:50% 50% 0 0 / 100% 100% 0 0; transition:transform .2s; } .gen-l .lid::before { content:""; position:absolute; left:50%; bottom:76%; width:.06em; height:.075em; margin-left:-.03em; background:#ff5d86; border:4px solid #111; border-radius:50% 50% 40% 40%; box-sizing:border-box; }
  .gen-l .pot { left:12%; right:15%; top:18%; height:72%; background:linear-gradient(#ffe07a, #ffc93b 45%, #e89a1c); border:5px solid #111; border-radius:34% 34% 50% 50% / 34% 34% 66% 66%; }
  .gen-l .wk-eye { width:.12em; top:21%; height:auto; border-width:3px; z-index:3; } .gen-l .wk-eye.l { left:35%; } .gen-l .wk-eye.r { right:36%; width:.11em; top:21%; }
  .gen-l .let { left:32%; width:36%; top:38%; height:46%; background:#fff; border:4px solid #111; border-radius:.08em; display:flex; align-items:center; justify-content:center; color:#111; z-index:2; } .gen-l .let span { font-size:.27em; line-height:1; }
  .gen-l.rub .in { animation:gen-tick .12s linear infinite alternate; } .gen-l.hot .pot { background:linear-gradient(#fffbe0, #fff08a 45%, #ffc93b); } /* (no box-shadow glow: Safari draws a square one on this shape) */ .gen-l.open .lid { transform:translateY(-90%) rotate(28deg); } .gen-l.off { opacity:.4; filter:grayscale(1); pointer-events:none; } .gen-l.right .let { background:#7dffb3; box-shadow:0 0 0 8px #00d36b; }
  .gen-puff { position:absolute; width:var(--pz); height:var(--pz); margin:calc(var(--pz) * -.5); background:#d9c4ff; border:4px solid #111; border-radius:50%; z-index:3; pointer-events:none; animation:gen-puff .8s ease-out forwards; }
  .gen-g { position:absolute; width:1em; height:1em; margin-left:-.5em; font-size:var(--gz); z-index:6; pointer-events:none; transform-origin:50% 100%; animation:gen-out .4s cubic-bezier(.2,1.6,.4,1); } .gen-g .in { position:absolute; inset:0; animation:gen-float .8s ease-in-out infinite alternate; } .gen-g .in > div { position:absolute; box-sizing:border-box; }
  .gen-g .tail { left:33%; width:34%; top:66%; height:34%; background:var(--gc); border:5px solid #111; border-top:0; clip-path:polygon(0 0, 100% 0, 60% 100%, 46% 100%); } .gen-g .bod { left:27%; width:46%; top:46%; height:30%; background:var(--gc); border:5px solid #111; border-radius:30% 30% 46% 46%; } .gen-g .sash { left:30%; width:40%; top:66%; height:8%; background:#ff5d86; border:4px solid #111; border-radius:99px; }
  .gen-g .arm { width:.12em; height:.3em; top:30%; background:var(--gc); border:5px solid #111; border-radius:99px; } .gen-g .arm.l { left:15%; transform:rotate(-24deg); } .gen-g .arm.r { right:15%; transform:rotate(24deg); }
  .gen-g .head { left:30%; width:40%; top:14%; height:37%; background:var(--gc); border:5px solid #111; border-radius:46%; } .gen-g .hat { left:27%; width:46%; top:3%; height:19%; background:#fff; border:5px solid #111; border-radius:60% 60% 30% 30%; z-index:2; } .gen-g .hat::after { content:""; position:absolute; left:39%; top:30%; width:22%; aspect-ratio:1; background:#ff1f3d; border:3px solid #111; border-radius:50%; box-sizing:border-box; }
  .gen-g .wk-eye { width:.13em; top:22%; height:auto; z-index:3; } .gen-g .wk-eye.l { left:35%; } .gen-g .wk-eye.r { right:35%; width:.11em; } .gen-g .grin { left:37%; width:26%; top:37%; height:10%; background:#7a1022; border:4px solid #111; border-radius:10% 10% 99px 99px; z-index:3; }
  .gen-g .gift { left:50%; top:-3%; transform:translate(-50%, -88%); z-index:5; display:flex; } .gen-g .gift .wk-lab { display:flex; align-items:center; gap:.25em; font-size:max(26px, .14em); }
  .gen-g.bad .gift { font-size:.42em; line-height:1; top:12%; } .gen-g.bad .stink { left:12%; right:12%; top:-22%; height:44%; background:radial-gradient(ellipse, rgba(140,220,60,.85), transparent 68%); z-index:4; animation:gen-stink .3s ease-in-out infinite alternate; }
  .gen-rag { position:absolute; left:0; top:0; width:calc(var(--lz) * .3); height:calc(var(--lz) * .22); margin:calc(var(--lz) * -.11) 0 0 calc(var(--lz) * -.15); background:repeating-linear-gradient(45deg, #ff5d86 0 9px, #fff 9px 18px); border:4px solid #111; border-radius:30% 60% 40% 50%; box-sizing:border-box; z-index:8; pointer-events:none; visibility:hidden; }
  @keyframes gen-tick { from { transform:rotate(-3deg); } to { transform:rotate(3deg); } } @keyframes gen-puff { from { transform:scale(.3); } 30% { opacity:1; } to { transform:translate(var(--dx), calc(var(--lz) * -.7)) scale(1.3); opacity:0; } } @keyframes gen-out { from { transform:scale(.05); } } @keyframes gen-float { to { transform:translateY(-4%); } } @keyframes gen-stink { from { transform:scale(.9); } to { transform:scale(1.1); } }
  `;
  registerMicrogame({
    id: "genie-lamp", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    skill: "spell", contentTypes: ["cvc", "hfw", "sounds", "vocab"], duration: 22000, hardBonusMs: 5000, input: "drag", tutorial: true,
    start(ctx) {
      const { mk, EYES, spell } = window.WordKit, { tone, sweep, noise } = ctx.sfx, sayOf = (it) => it.say || it.text;
      const S = spell.items(ctx, NEED), N = Math.max(2, (ctx.speed >= 1.75 ? 4 : 3) - (window.Core.fewer ? 1 : 0)), HFW = ctx.list.type === "hfw";
      const k = window.WordKit.shell(ctx, { id: "gen", css: CSS, need: S.length, misses: 2 }), rag = mk("gen-rag", k.stage); mk("gen-ledge", k.stage); const hint = window.WordKit.rubHint(k, "gen-rag");
      window.Core.scenery(k.stage, [["arch", 17, 62, 28], ["arch", 83, 62, 28], ["lamp", 34, 0, 10, { hang: true }], ["lamp", 66, 0, 10, { hang: true, c: "#5cd6c8" }]]);
      let n = 0, done = false, busy = true, lamps = [], slots = [], seq = [], gap = 0, lz = 200, lastPuff = 0, genie = null, foot = 20;
      const home = (p) => { p.x = (p.i + 0.5) * k.W / lamps.length; p.y = k.H - lz * 0.31 - foot; p.el.style.left = `${p.x}px`; p.el.style.top = `${p.y}px`; };
      const stop = k.fit(() => { lz = Math.min(k.W / N * 0.94, k.H * 0.62, 340); foot = k.H * 0.05 + Math.max(0, k.H * 0.95 - lz * 1.9) * 0.35; k.vars({ "--lh": foot + lz * 0.07, "--lz": lz, "--pz": lz * 0.16, "--gz": Math.min(lz * 1.1, k.H - foot - lz * 0.47 - 84) }); lamps.forEach(home); });
      // Which letter is missing: a vowel in the middle most of the time, or the first or last one.
      function choose(w) {
        const V = "aeiou", at = ctx.shuffle(w.split("").map((_, i) => i)), g = Math.random() < 0.5 ? at.find((i) => V.includes(w[i])) : at[0], i = g == null ? at[0] : g;
        const own = w[i], pool = V.includes(own.toLowerCase()) ? ctx.shuffle(V.split("").filter((l) => l !== own)) : spell.wrong(ctx, own, [own, ...V], 12, ctx.speed >= 1.5);
        const made = (l) => w.slice(0, i) + l + w.slice(i + 1), clean = pool.filter((l) => !spell.rude(made(l), w)), fair = clean.filter((l) => !spell.real(made(l)));
        return { i, wrong: [...new Set([...fair, ...clean])].slice(0, N - 1) };
      }
      function deal() {
        const it = S[n], c = choose(it.text); seq = it.text.split(""); gap = c.i; if (genie) { genie.remove(); genie = null; }
        slots = spell.boxes(k.card, it, false); slots[0].classList.remove("now"); slots.forEach((s, i) => { if (i !== gap) { s.textContent = seq[i]; s.classList.add("on"); } else s.classList.add("now"); });
        lamps.forEach((p) => p.el.remove());
        lamps = ctx.shuffle([seq[gap], ...c.wrong]).map((l, i) => {
          const el = mk("gen-l", k.stage, `<div class="in"><div class="hand"></div><div class="spout"></div><div class="foot"></div><div class="lid"></div><div class="pot"></div>${EYES}<div class="let"><span></span></div></div>`);
          el.querySelector(".let span").textContent = l; el.setAttribute("aria-label", l); return { el, l, i, rub: 0 };
        });
        lamps.forEach(home); ctx.say(sayOf(it)); if (!n) { busy = false; ctx.pauseTimer(0); return; }
        // (a new word: shown big in the middle first, so it's clear which letter is missing; the clock and the rubbing wait)
        const ms = ctx.showAgain(k.card); ctx.pauseTimer(ms + 200); ctx.later(() => { if (!done && !ctx.ended) { busy = false; ctx.pauseTimer(0); } }, ms);
      }
      const letGo = window.WordKit.rub(k, { tool: rag, size: () => lz, tap: TAP, can: () => !busy && !done && !ctx.ended,
        at: (x, y) => lamps.find((p) => !p.off && Math.abs(x - p.x) < lz * 0.5 && Math.abs(y - p.y) < lz * 0.38),
        enter: (p) => p.el.classList.add("rub"), leave: (p) => { p.el.classList.remove("rub"); },
        on(p, by, x, y, tapped) {
          if (tapped) { hint.show(p.x, p.y, lz * 0.8); k.word(TEXT.rub); ctx.say(TEXT.rubSay); } else hint.hide(); // (only a tap: show how, on that lamp)
          p.rub += by; if (!tapped && p.rub > 1) p.el.classList.toggle("hot", p.rub > RUB * 0.4); const now = performance.now();
          if (now - lastPuff > 110) { lastPuff = now; puff(p.x + lz * 0.38, p.y - lz * 0.2); tone(300 + p.rub / RUB * 500, 0.05, "sine", 0.06); }
          lamps.forEach((q) => { if (q !== p) { q.rub = 0; q.el.classList.remove("hot"); } }); // (a new lamp: the others cool down)
          if (p.rub >= RUB) out(p);
        } });
      function puff(x, y) { const e = mk("gen-puff", k.stage); e.style.left = `${x}px`; e.style.top = `${y}px`; e.style.setProperty("--dx", `${(Math.random() - 0.5) * lz * 0.3}px`); ctx.later(() => e.remove(), 800); }
      function out(p) { // out comes the genie
        const ok = p.l === seq[gap], it = S[n], last = !ok && k.miss(); busy = true; if (last) done = true; ctx.pauseTimer(6000); letGo(); hint.hide();
        p.el.classList.remove("hot"); p.el.classList.add("open"); for (let i = 0; i < 6; i++) puff(p.x + (i - 2.5) * lz * 0.14, p.y - lz * 0.3); noise(0.3, "bandpass", 500, 2500, 0.3);
        genie = mk(`gen-g${ok ? "" : " bad"}`, k.stage, `<div class="in"><div class="tail"></div><div class="arm l"></div><div class="arm r"></div><div class="bod"></div><div class="sash"></div><div class="head"></div><div class="hat"></div>${EYES}<div class="grin"></div>${ok ? "" : '<div class="stink"></div>'}<div class="gift"></div></div>`);
        genie.style.setProperty("--gc", ok ? "#4db8ff" : "#9ed64a"); const g = genie; g.style.left = `${p.x}px`; g.style.bottom = `${k.H - p.y + lz * 0.16}px`; const gift = g.querySelector(".gift");
        if (!ok) {
          gift.textContent = SOCK; k.word(TEXT.sock, true); sweep(200, 70, 0.5, "sawtooth", 0.16);
          if (last) { ctx.later(() => { ctx.lose(); reveal(); }, 500); return; }
          ctx.later(() => { g.remove(); if (genie === g) genie = null; p.off = true; p.el.classList.add("off"); p.el.classList.remove("open"); if (!done && !ctx.ended) { busy = false; ctx.pauseTimer(0); ctx.say(sayOf(it)); } }, 1350);
          return;
        }
        const lab = mk("wk-lab", gift); if (it.emoji) { const e = document.createElement("span"); e.textContent = it.emoji; lab.appendChild(e); }
        const w = document.createElement("span"), b = document.createElement("b"); b.textContent = seq[gap]; w.append(seq.slice(0, gap).join(""), b, seq.slice(gap + 1).join("")); lab.appendChild(w);
        // (near the side of the screen the word slides in so it isn't cut off)
        const half = lab.offsetWidth / 2 + 8, dx = Math.max(half - p.x, 0) - Math.max(p.x + half - k.W, 0); if (dx) lab.style.transform = `translateX(${dx}px)`;
        spell.fill(slots, gap, p.l); slots.forEach((s) => s.classList.remove("now")); k.hit(); [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "triangle", 0.09, i * 0.08)); ctx.later(() => ctx.say(sayOf(it) + "!"), 200);
        if (n + 1 >= S.length) { done = true; k.win(1700); ctx.later(() => { k.word(TEXT.win); k.party(); }, 500); return; }
        ctx.later(() => { if (done || ctx.ended) return; n++; deal(); }, 1700);
      }
      function reveal() { spell.show(slots, seq); const p = lamps.find((q) => q.l === seq[gap]); if (p) p.el.classList.add("right"); ctx.later(() => ctx.say(sayOf(S[n])), 500); }
      k.card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!done) ctx.say(sayOf(S[n])); });
      ctx.onTimeout(() => { done = true; letGo(); hint.hide(); reveal(); });
      deal(); ctx.reveal(k.card);
      ctx.tutorial(S, async (f) => {
        for (let r = 0; r < S.length && !done; r++) {
          await f.until(() => !busy && n === r, 5000); await f.point(slots[gap], 600);
          const p = lamps.find((q) => q.l === seq[gap]), at = (fx, fy) => () => { const b = p.el.getBoundingClientRect(), g = ctx.root.getBoundingClientRect(); return { x: b.left - g.left + b.width * fx, y: b.top - g.top + b.height * fy }; };
          for (let t = 0; t < 4 && k.hits <= r && !done; t++) await f.path(Array.from({ length: 9 }, (_, i) => at(i % 2 ? 0.8 : 0.2, 0.35 + 0.04 * i)), 170);
          await f.until(() => k.hits > r, 1000); await f.step();
        }
      });
      return () => { done = true; stop(); };
    },
  });
})();
