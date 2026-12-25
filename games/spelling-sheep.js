// SPELLING SHEEP — a spelling game (2026-12-25, for the Cosy Cottage). Woolly googly-eyed sheep, a letter on each, wander about a
// field. The card shows the picture and a box for each letter (sight words: the word, faintly). Drag the sheep into the pen
// in order (or tap them): S, H, I, P. The right one hops the fence; a wrong one goes BAAAA! and bolts back out (✕, 3 lose).
// Extra sheep: 1, 2 from 1.5×, 3 from 2×. The whole word: a BAA choir. Words have up to 4 letters.
(function () {
  const TEXT = {
    name: { en: "Spelling Sheep" }, icon: "🐑",
    howTo: (list) => ({ en: {
      steps: [list.type === "hfw" ? ["👀", "Look at the word on the card. Which letter comes first?"] : ["👂", "Listen to the word, like \"cat\". Which letter comes first?"], ["🐑", "Find the sheep with that letter."], ["👆", "Drag it into the pen! Put all the letters in, in order!"]],
      tips: ["Tap the card to hear the word again.", "The wrong sheep runs away! BAAA! Three and you lose."],
    } }),
    instruction: { en: "SPELL IT\nWITH SHEEP!" }, baa: "BAAAA!", win: "BAA-RILLIANT!",
  };
  const CSS = `
  .bah .wk-stage { background:linear-gradient(#a9e6ff 0 12%, #7fd35a 12%); }
  .bah-pen { position:absolute; left:3%; right:3%; top:3%; height:var(--ph); box-sizing:border-box; border:7px solid #111; border-radius:18px; background:#e8d28a; box-shadow:inset 0 0 0 7px #b5713d; }
  .bah-pen::after { content:""; position:absolute; left:0; right:0; bottom:-6px; height:26%; background:repeating-linear-gradient(90deg, #b5713d 0 16px, transparent 16px 40px), linear-gradient(transparent 30%, #b5713d 30% 48%, transparent 48% 66%, #b5713d 66% 84%, transparent 84%); }
  .bah-s { position:absolute; width:var(--sz); height:var(--sz); margin:calc(var(--sz) * -.5) 0 0 calc(var(--sz) * -.5); cursor:grab; z-index:2; }
  .bah-s .in { position:absolute; inset:0; }
  .bah-s .wool { position:absolute; left:2%; right:2%; top:22%; height:62%; border-radius:50%; background:#fff; border:5px solid #111; box-sizing:border-box; display:flex; align-items:center; justify-content:center; font-size:calc(var(--sz) * .52); line-height:1; color:#111; }
  .bah-s .leg { position:absolute; bottom:2%; width:11%; height:22%; background:#333; border-radius:6px; } .bah-s .leg.a { left:28%; } .bah-s .leg.b { right:28%; }
  .bah-s .tuft { position:absolute; left:30%; width:40%; top:-2%; height:32%; background:#ffe3cf; border:4px solid #111; border-radius:46%; box-sizing:border-box; } .bah-s .tuft::before { content:""; position:absolute; left:-34%; right:-34%; top:26%; height:30%; background:#ffe3cf; border:4px solid #111; border-radius:50%; z-index:-1; }
  .bah-s .wk-eye { width:19%; top:0; border-width:3px; } .bah-s .wk-eye.l { left:31%; } .bah-s .wk-eye.r { right:31%; width:16%; top:2%; }
  .bah-s.held { z-index:9; } .bah-s.held .in { animation:bah-kick .16s linear infinite alternate; } .bah-s.in-pen { pointer-events:none; z-index:3; } .bah-s.sing .in { animation:bah-sing .3s ease-in-out infinite alternate; } .bah-s.glow .wool { box-shadow:0 0 0 8px #ffe95c; }
  @keyframes bah-kick { from { transform:rotate(-7deg); } to { transform:rotate(7deg); } } @keyframes bah-sing { to { transform:translateY(-12%) scale(1.06); } }
  `;
  registerMicrogame({
    id: "spelling-sheep", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    skill: "spell", contentTypes: ["cvc", "hfw", "sounds", "vocab"], duration: 16000, hardBonusMs: 3000, input: "drag", tutorial: true,
    start(ctx) {
      const { mk, EYES, spell, drag } = window.WordKit, { tone, sweep } = ctx.sfx, speed = ctx.speed || 1;
      const item = spell.items(ctx, 1)[0], seq = item.text.split(""), spoken = item.say || item.text;
      const k = window.WordKit.shell(ctx, { id: "bah", css: CSS, need: 1, misses: 3 });
      const slots = spell.boxes(k.card, item, ctx.list.type === "hfw"), pen = mk("bah-pen", k.stage);
      const extra = Math.max(1, (speed >= 2 ? 3 : speed >= 1.5 ? 2 : 1) - (window.Core.fewer ? 1 : 0));
      let step = 0, done = false, busy = false, sz = 90, ph = 100, cols = 3, cw = 1, ch = 1;
      const flock = ctx.shuffle([...seq, ...spell.wrong(ctx, seq[0], seq, extra, speed >= 1.5)]).map((l, i) => {
        const el = mk("bah-s", k.stage, `<div class="in"><div class="leg a"></div><div class="leg b"></div><div class="wool"></div><div class="tuft"></div>${EYES}</div>`), s = { el, l, i, ph: Math.random() * 6 };
        el.querySelector(".wool").textContent = l; el.setAttribute("aria-label", l);
        const drop = () => { s.held = false; el.classList.remove("held"); };
        drag(k, el, { can: () => !busy && !done && !ctx.ended && s.pen == null, start: () => { s.held = true; el.classList.add("held"); }, move: (x, y) => { s.x = x; s.y = y; }, cancel: drop,
          end: (x, y, moved) => { drop(); if (!moved || y < ph + sz * 0.3) herd(s); } });
        return s;
      });
      const stop = k.fit(() => {
        ph = k.H * 0.34; const top = ph + k.H * 0.05, n = flock.length; cols = k.W > k.H ? Math.ceil(n / (n > 5 ? 2 : 1)) : Math.min(3, Math.ceil(n / 2)); if (k.W > k.H && n <= 5) cols = n;
        cw = k.W / cols; ch = (k.H - top) / Math.ceil(n / cols); sz = Math.min(cw * 0.86, ch * 0.88, ph * 0.86, k.W * 0.9 / seq.length, 170); k.vars({ "--sz": sz, "--ph": ph });
      });
      const t0 = performance.now(), penX = (i) => k.W / 2 + (i - (seq.length - 1) / 2) * Math.min(sz * 1.1, k.W * 0.92 / seq.length);
      function frame() {
        const t = performance.now() - t0;
        flock.forEach((s) => {
          if (!s.held) {
            const h = s.pen != null ? { x: penX(s.pen), y: k.H * 0.03 + ph * 0.52 } : { x: (s.i % cols + 0.5) * cw + Math.sin(t * 0.0008 * speed + s.ph) * (cw - sz) * 0.45, y: ph + k.H * 0.05 + (Math.floor(s.i / cols) + 0.5) * ch + Math.cos(t * 0.001 * speed + s.ph) * Math.max(0, ch - sz) * 0.45 };
            if (s.x == null) Object.assign(s, h); s.x += (h.x - s.x) * 0.16; s.y += (h.y - s.y) * 0.16;
          }
          s.el.style.left = `${s.x}px`; s.el.style.top = `${s.y}px`;
        });
        ctx.raf(frame);
      }
      function herd(s) {
        if (busy || done) return;
        busy = true; ctx.pauseTimer(6000);
        const inn = s.el.firstChild;
        if (s.l !== seq[step]) {
          const last = k.miss(); s.pen = step; k.word(TEXT.baa, true); [0, 0.09, 0.18, 0.27].forEach((t) => sweep(430, 360, 0.08, "sawtooth", 0.1, t));
          inn.animate([{ transform: "none" }, { transform: "rotate(-14deg)" }, { transform: "rotate(14deg)" }, { transform: "none" }], { duration: 260, iterations: 2 });
          ctx.later(() => { s.pen = null; }, 520);
          if (last) { done = true; ctx.lose(); reveal(); return; }
          ctx.later(() => { if (!done && !ctx.ended) { busy = false; ctx.pauseTimer(0); } }, 900);
          return;
        }
        s.pen = step; s.el.classList.add("in-pen"); spell.fill(slots, step, s.l);
        inn.animate([{ transform: "none" }, { transform: "translateY(-50%) rotate(8deg)" }, { transform: "none" }], { duration: 380 }); tone(523 + step * 110, 0.12, "triangle", 0.11);
        step++;
        if (step >= seq.length) {
          done = true; k.win(1700); ctx.later(() => ctx.say(spoken + "!"), 250);
          ctx.later(() => { flock.forEach((x) => { if (x.pen != null) x.el.classList.add("sing"); }); k.word(TEXT.win); k.party(); [392, 494, 587, 784].forEach((f, i) => tone(f, 0.22, "sawtooth", 0.06, i * 0.13)); }, 500);
          return;
        }
        ctx.say(spell.sayLetter(s.l)); ctx.later(() => { if (!done) { busy = false; ctx.pauseTimer(0); } }, 420);
      }
      function reveal() { spell.show(slots, seq); flock.forEach((s) => { if (s.pen == null && seq.slice(step).includes(s.l)) s.el.classList.add("glow"); }); ctx.later(() => ctx.say(spoken), 500); }
      k.card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!done) ctx.say(spoken); });
      ctx.onTimeout(() => { done = true; reveal(); });
      ctx.raf(frame); ctx.say(spoken); ctx.reveal(k.card);
      ctx.tutorial([item], async (f) => {
        for (let r = 0; r < seq.length && !done; r++) {
          await f.until(() => !busy && step === r, 4000); await f.point(slots[r], 400);
          await f.drag(flock.find((s) => s.l === seq[r] && s.pen == null).el, pen, 800);
          await f.until(() => step > r, 2000); await f.step();
        }
      });
      return () => { done = true; stop(); };
    },
  });
})();
