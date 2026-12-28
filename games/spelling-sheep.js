// SPELLING SHEEP — a spelling game (2026-12-25, for the Cosy Cottage). Woolly googly-eyed sheep, a letter on each, wander about a
// field. The card shows the picture and a box for each letter (sight words: the word, faintly). Drag the sheep into the pen
// in order (or tap them): S, H, I, P. The right one hops the fence; a wrong one goes BAAAA! and bolts back out (✕, 3 lose).
// A sheepdog guards the open gate (2026-12-25, you asked): touch a sheep and he runs over, WOOF!, and drives it in through
// the gate. A wrong one stops at the gate and runs home. The last one in: the gate slams shut.
// Extra sheep: 1, 2 from 1.5×, 3 from 2×. The whole word: a BAA choir. Words have up to 4 letters.
(function () {
  const TEXT = {
    name: { en: "Spelling Sheep" }, icon: "🐑",
    howTo: (list) => ({ en: {
      steps: [list.type === "hfw" ? ["👀", "Look at the word on the card. Which letter comes first?"] : ["👂", "Listen to the word, like \"cat\". Which letter comes first?"], ["🐑", "Find the sheep with that letter."], ["👆", "Drag it into the pen! Put all the letters in, in order!"]],
      tips: ["Tap the card to hear the word again.", "The wrong sheep runs away! BAAA! Three and you lose."],
    } }),
    instruction: { en: "SPELL IT\nWITH SHEEP!" }, baa: "BAAAA!", woof: "WOOF!", win: "BAA-RILLIANT!",
  };
  const CSS = `
  .bah .wk-stage { background:linear-gradient(#a9e6ff 0 12%, #7fd35a 12%); }
  .bah-pen { position:absolute; left:3%; right:3%; top:3%; height:var(--ph); box-sizing:border-box; border:7px solid #111; border-bottom:0; border-radius:18px 18px 0 0; background:#e8d28a; box-shadow:inset 0 7px 0 #b5713d, inset 7px 0 0 #b5713d, inset -7px 0 0 #b5713d; }
  .bah-f, .bah-gate { position:absolute; top:calc(3% + var(--ph) * .76); height:calc(var(--ph) * .28); z-index:4; pointer-events:none; box-sizing:border-box; background:repeating-linear-gradient(90deg, #b5713d 0 16px, transparent 16px 40px), linear-gradient(transparent 22%, #111 22% 26%, #c98549 26% 42%, #111 42% 46%, transparent 46% 60%, #111 60% 64%, #c98549 64% 80%, #111 80% 84%, transparent 84%); }
  .bah-f.l { left:3%; right:calc(50% + var(--gw) * .5); } .bah-f.r { right:3%; left:calc(50% + var(--gw) * .5); }
  .bah-f::after { content:""; position:absolute; top:-16%; bottom:-6%; width:20px; box-sizing:border-box; background:#8a4f25; border:4px solid #111; border-radius:8px 8px 3px 3px; } .bah-f.l::after { right:-6px; } .bah-f.r::after { left:-6px; }
  .bah-gate { left:calc(50% - var(--gw) * .5); width:var(--gw); border:4px solid #111; border-radius:6px; background-color:#f0b46c; transform-origin:0 50%; transform:perspective(500px) rotateY(68deg); transition:transform .22s cubic-bezier(.5,0,.9,.6); } .bah-gate.shut { transform:perspective(500px) rotateY(0deg); }
  .bah-dog { position:absolute; left:0; top:0; width:var(--dz); height:var(--dz); margin:calc(var(--dz) * -.5) 0 0 calc(var(--dz) * -.5); z-index:4; pointer-events:none; } /* (over the fence, but never over a letter) */
  .bah-dog div { position:absolute; box-sizing:border-box; } .bah-dog .flip, .bah-dog .hop { inset:0; }
  .bah-dog .body { left:34%; right:4%; top:44%; height:42%; background:linear-gradient(90deg, #fff 0 34%, #3b3b46 34%); border:4px solid #111; border-radius:50% 46% 40% 40%; }
  .bah-dog .leg { top:78%; width:11%; height:20%; background:#fff; border:3px solid #111; border-radius:0 0 8px 8px; } .bah-dog .leg.a { left:42%; } .bah-dog .leg.b { left:56%; } .bah-dog .leg.c { left:78%; }
  .bah-dog .tail { left:86%; top:28%; width:14%; height:34%; background:linear-gradient(#fff 0 36%, #3b3b46 36%); border:4px solid #111; border-radius:60% 60% 30% 30%; transform-origin:20% 100%; animation:bah-wag .18s ease-in-out infinite alternate; }
  .bah-dog .ear { top:4%; width:20%; height:36%; background:#3b3b46; border:4px solid #111; border-radius:60% 60% 50% 50%; z-index:2; } .bah-dog .ear.l { left:-3%; transform:rotate(16deg); } .bah-dog .ear.r { left:47%; transform:rotate(-16deg); }
  .bah-dog .head { left:4%; width:58%; top:6%; height:58%; background:linear-gradient(90deg, #3b3b46 0 32%, #fff 32% 68%, #3b3b46 68%); border:4px solid #111; border-radius:48% 48% 50% 50%; z-index:1; }
  .bah-dog .scarf { left:20%; width:32%; top:60%; height:15%; background:#ff2e3b; border:4px solid #111; border-radius:4px 4px 60% 60%; z-index:1; }
  .bah-dog .wk-eye { width:21%; top:14%; height:auto; border-width:3px; z-index:3; } .bah-dog .wk-eye.l { left:11%; } .bah-dog .wk-eye.r { left:34%; right:auto; width:18%; }
  .bah-dog .nose { left:25%; width:16%; top:35%; height:11%; background:#111; border-radius:50%; z-index:3; } .bah-dog .jaw { left:23%; width:20%; top:46%; height:9%; background:#7a1022; border:3px solid #111; border-radius:20% 20% 60% 60%; z-index:2; overflow:hidden; } .bah-dog .jaw::after { content:""; position:absolute; left:20%; right:20%; bottom:-20%; height:70%; background:#ff7d9c; border-radius:50%; }
  .bah-dog.bark .jaw { height:19%; } .bah-dog.run .leg { animation:bah-leg .11s linear infinite alternate; } .bah-dog.run .leg.b { animation-direction:alternate-reverse; } .bah-dog.happy .hop { animation:bah-sing .22s ease-in-out infinite alternate; }
  .bah-dog .woof { left:50%; top:-24%; translate:-50% 0; padding:2px 9px; background:#fff; color:#111; border:4px solid #111; border-radius:14px; font-size:max(17px, calc(var(--dz) * .19)); line-height:1.2; white-space:nowrap; z-index:6; visibility:hidden; } .bah-dog.bark .woof { visibility:visible; animation:bah-woof .16s ease-out; }
  .bah-s { position:absolute; width:var(--sz); height:var(--sz); margin:calc(var(--sz) * -.5) 0 0 calc(var(--sz) * -.5); cursor:grab; z-index:5; }
  .bah-s .in { position:absolute; inset:0; }
  .bah-s .wool { position:absolute; left:2%; right:2%; top:22%; height:62%; border-radius:50%; background:#fff; border:5px solid #111; box-sizing:border-box; display:flex; align-items:center; justify-content:center; font-size:calc(var(--sz) * .52); line-height:1; color:#111; }
  .bah-s .leg { position:absolute; bottom:2%; width:11%; height:22%; background:#333; border-radius:6px; } .bah-s .leg.a { left:28%; } .bah-s .leg.b { right:28%; }
  .bah-s .tuft { position:absolute; left:30%; width:40%; top:-2%; height:32%; background:#ffe3cf; border:4px solid #111; border-radius:46%; box-sizing:border-box; } .bah-s .tuft::before { content:""; position:absolute; left:-34%; right:-34%; top:26%; height:30%; background:#ffe3cf; border:4px solid #111; border-radius:50%; z-index:-1; }
  .bah-s .wk-eye { width:19%; top:0; border-width:3px; } .bah-s .wk-eye.l { left:31%; } .bah-s .wk-eye.r { right:31%; width:16%; top:2%; }
  .bah-s.held { z-index:9; } .bah-s.held .in { animation:bah-kick .16s linear infinite alternate; } .bah-s.in-pen { pointer-events:none; z-index:3; } .bah-s.sing .in { animation:bah-sing .3s ease-in-out infinite alternate; } .bah-s.glow .wool { box-shadow:0 0 0 8px #ffe95c; }
  @keyframes bah-wag { from { transform:rotate(-6deg); } to { transform:rotate(38deg); } } @keyframes bah-leg { from { transform:rotate(-26deg); } to { transform:rotate(26deg); } } @keyframes bah-woof { from { transform:scale(.3); } }
  @keyframes bah-kick { from { transform:rotate(-7deg); } to { transform:rotate(7deg); } } @keyframes bah-sing { to { transform:translateY(-12%) scale(1.06); } }
  `;
  registerMicrogame({
    id: "spelling-sheep", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    skill: "spell", contentTypes: ["cvc", "hfw", "sounds", "vocab"], duration: 16000, hardBonusMs: 3000, input: "drag", tutorial: true,
    start(ctx) {
      const { mk, EYES, spell, drag } = window.WordKit, { tone, sweep } = ctx.sfx, speed = ctx.speed || 1;
      const item = spell.items(ctx, 1)[0], seq = item.text.split(""), spoken = item.say || item.text;
      const k = window.WordKit.shell(ctx, { id: "bah", css: CSS, need: 1, misses: 3 });
      window.Core.scenery(k.stage, [["hay", 12, 25, 14, { wide: true }], ["flowers", 6, 58, 11], ["flowers", 94, 66, 11], ["flowers", 48, 97, 11], ["flowers", 22, 88, 9], ["flowers", 60, 62, 8]]);
      const slots = spell.boxes(k.card, item, ctx.list.type === "hfw"), pen = mk("bah-pen", k.stage);
      mk("bah-f l", k.stage); mk("bah-f r", k.stage); const gate = mk("bah-gate", k.stage);
      const dog = mk("bah-dog", k.stage, `<div class="hop"><div class="flip"><div class="tail"></div><div class="leg a"></div><div class="leg b"></div><div class="leg c"></div><div class="body"></div><div class="ear l"></div><div class="ear r"></div><div class="head"></div><div class="scarf"></div>${EYES}<div class="jaw"></div><div class="nose"></div></div></div><div class="woof">${TEXT.woof}</div>`);
      const D = { x: null, y: 0, on: null, till: 0, face: 1 };
      const extra = Math.max(1, (speed >= 2 ? 3 : speed >= 1.5 ? 2 : 1) - (window.Core.fewer ? 1 : 0));
      let step = 0, done = false, busy = false, sz = 90, dz = 90, gw = 110, fy = 100, ph = 100, cols = 3, cw = 1, ch = 1;
      const flock = ctx.shuffle([...seq, ...spell.wrong(ctx, seq[0], seq, extra, speed >= 1.5)]).map((l, i) => {
        const el = mk("bah-s", k.stage, `<div class="in"><div class="leg a"></div><div class="leg b"></div><div class="wool"></div><div class="tuft"></div>${EYES}</div>`), s = { el, l, i, ph: Math.random() * 6 };
        el.querySelector(".wool").textContent = l; el.setAttribute("aria-label", l);
        const drop = () => { s.held = false; el.classList.remove("held"); };
        drag(k, el, { can: () => !busy && !done && !ctx.ended && s.pen == null, start: () => { s.held = true; el.classList.add("held"); bark(s); }, move: (x, y) => { s.x = x; s.y = Math.max(y, fy + sz * 0.45); }, // (it stops at the fence: let go and it goes in by the gate)
          cancel: drop,
          end: (x, y, moved) => { drop(); if (!moved || y < fy + sz * 0.45) herd(s); } });
        return s;
      });
      const stop = k.fit(() => {
        ph = k.H * 0.34; const top = ph + k.H * 0.05, n = flock.length; cols = k.W > k.H ? Math.ceil(n / (n > 5 ? 2 : 1)) : Math.min(3, Math.ceil(n / 2)); if (k.W > k.H && n <= 5) cols = n;
        cw = k.W / cols; ch = (k.H - top) / Math.ceil(n / cols); sz = Math.min(cw * 0.86, ch * 0.88, ph * 0.86, k.W * 0.9 / seq.length, 170); fy = k.H * 0.03 + ph; gw = sz * 1.3; dz = Math.max(64, Math.min(sz * 1.05, 150)); k.vars({ "--sz": sz, "--ph": ph, "--gw": gw, "--dz": dz });
      });
      const t0 = performance.now(), penX = (i) => k.W / 2 + (i - (seq.length - 1) / 2) * Math.min(sz * 1.1, k.W * 0.92 / seq.length);
      // WOOF! He runs to the sheep you touched and stays behind it until it's in.
      function bark(s) {
        D.on = s; D.till = performance.now() + 900; dog.classList.remove("bark"); void dog.offsetWidth; dog.classList.add("bark");
        [0, 0.15].forEach((d) => { sweep(330, 120, 0.09, "sawtooth", 0.13, d); ctx.sfx.noise(0.07, "bandpass", 1100, 500, 0.22, d); });
        const id = D.id = (D.id || 0) + 1; ctx.later(() => { if (D.id === id) dog.classList.remove("bark"); }, 620);
      }
      function moveDog(now, dt) {
        if (D.on && !D.on.held && !D.on.route && now > D.till) D.on = null;
        const s = D.on, side = s && s.x > k.W / 2 ? 1 : -1; // (on the far side of it from the gate)
        let x = k.W / 2 + gw * 0.5 + dz * 0.62, y = fy + dz * 0.38;
        if (s) { x = s.x + side * (sz + dz) * 0.42; y = Math.max(s.y + sz * 0.2, fy + dz * 0.2); }
        x = Math.max(dz * 0.5, Math.min(k.W - dz * 0.5, x)); y = Math.min(k.H - dz * 0.5, y);
        if (D.x == null) { D.x = x; D.y = y; }
        const dx = x - D.x, f = 1 - Math.pow(0.82, dt / 16.7); D.x += dx * f; D.y += (y - D.y) * f;
        const run = Math.hypot(dx, y - D.y) > 8, want = s ? (s.x < D.x ? 1 : -1) : 1; // (he's drawn facing left)
        if (want !== D.face) { D.face = want; dog.querySelector(".flip").style.transform = want < 0 ? "scaleX(-1)" : ""; }
        dog.classList.toggle("run", run); dog.style.transform = `translate(${D.x}px, ${D.y}px)`;
      }
      // Off it goes along these points in `ms`, then there().
      function run(s, pts, ms, there) {
        let len = 0, a = s; pts.forEach((p) => { len += Math.hypot(p.x - a.x, p.y - a.y); a = p; });
        s.route = pts; s.v = Math.max(0.05, len / ms); s.there = there;
      }
      let lastT = 0;
      function frame() {
        const now = performance.now(), t = now - t0, dt = lastT ? Math.min(60, now - lastT) : 16; lastT = now;
        flock.forEach((s) => {
          if (s.route) {
            let go = s.v * dt;
            while (go > 0 && s.route.length) { const p = s.route[0], d = Math.hypot(p.x - s.x, p.y - s.y); if (d <= go) { s.x = p.x; s.y = p.y; go -= d; s.route.shift(); } else { s.x += (p.x - s.x) / d * go; s.y += (p.y - s.y) / d * go; go = 0; } }
            s.el.firstChild.style.transform = `translateY(${-Math.abs(Math.sin(t * 0.022)) * 12}%) rotate(${Math.sin(t * 0.022) * 6}deg)`; // (gallop)
            if (!s.route.length) { s.route = null; s.el.firstChild.style.transform = ""; if (s.there) s.there(); }
          } else if (!s.held && !s.wait) {
            const h = s.pen != null ? { x: penX(s.pen), y: k.H * 0.03 + ph * 0.5 } : { x: (s.i % cols + 0.5) * cw + Math.sin(t * 0.0008 * speed + s.ph) * (cw - sz) * 0.45, y: ph + k.H * 0.05 + (Math.floor(s.i / cols) + 0.5) * ch + Math.cos(t * 0.001 * speed + s.ph) * Math.max(0, ch - sz) * 0.45 };
            if (s.x == null) Object.assign(s, h); s.x += (h.x - s.x) * 0.16; s.y += (h.y - s.y) * 0.16;
          }
          s.el.style.left = `${s.x}px`; s.el.style.top = `${s.y}px`;
        });
        moveDog(now, dt); ctx.raf(frame);
      }
      function herd(s) {
        if (busy || done) return;
        busy = true; ctx.pauseTimer(6000); if (D.on !== s) bark(s);
        const inn = s.el.firstChild, mouth = { x: k.W / 2, y: fy + sz * 0.4 };
        if (s.l !== seq[step]) {
          const last = k.miss(); if (last) done = true;
          run(s, [mouth], 380, () => { s.wait = true; balk(s, inn, last); }); return;
        }
        // In through the gate and along to its place. The letter counts at once, so the next sheep can be touched soon.
        const at = step, full = step + 1 >= seq.length;
        s.pen = at; s.el.classList.add("in-pen"); spell.fill(slots, at, s.l); tone(523 + at * 110, 0.12, "triangle", 0.11);
        run(s, [mouth, { x: k.W / 2, y: fy - ph * 0.3 }, { x: penX(at), y: k.H * 0.03 + ph * 0.5 }], 640, full ? finish : null);
        step++;
        if (full) { done = true; ctx.freezeTimer(); return; }
        ctx.say(spell.sayLetter(s.l)); ctx.later(() => { if (!done) { busy = false; ctx.pauseTimer(0); } }, 420);
      }
      function balk(s, inn, last) {
          k.word(TEXT.baa, true); [0, 0.09, 0.18, 0.27].forEach((t) => sweep(430, 360, 0.08, "sawtooth", 0.1, t));
          inn.animate([{ transform: "none" }, { transform: "rotate(-14deg)" }, { transform: "rotate(14deg)" }, { transform: "none" }], { duration: 260, iterations: 2 });
          ctx.later(() => { s.wait = false; }, 520);
          if (last) { ctx.lose(); reveal(); return; }
          ctx.later(() => { if (!done && !ctx.ended) { busy = false; ctx.pauseTimer(0); } }, 700);
      }
      function finish() { // SLAM goes the gate, and everybody sings
          gate.classList.add("shut"); ctx.later(() => { ctx.sfx.slam(); bark(null); dog.classList.add("happy"); }, 200);
          k.win(1900); ctx.later(() => ctx.say(spoken + "!"), 250);
          ctx.later(() => { flock.forEach((x) => { if (x.pen != null) x.el.classList.add("sing"); }); k.word(TEXT.win); k.party(); [392, 494, 587, 784].forEach((f, i) => tone(f, 0.22, "sawtooth", 0.06, i * 0.13)); }, 600);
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
