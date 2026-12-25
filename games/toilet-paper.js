// TOILET PAPER — spell it off the roll (2026-12-25, for the Cosy Cottage).
// A giant googly-eyed toilet roll unrolls down the middle of the bathroom, a letter on every sheet. The card shows the
// picture and a box for each letter (sight words: the word itself, faintly). Tap anywhere to STOP the roll: the sheet
// in the yellow frame is torn off (RRRIP!). The next letter of the word flies up into its box; a wrong one is scrunched
// up and flushed down the toilet (✕, 2 lose). Finish the word and your character gets wrapped up like a mummy.
// The right letter comes round every 3 sheets (4 from 1.5×). Words have up to 4 letters.
(function () {
  const TEXT = {
    name: { en: "Toilet Paper Spelling" },
    icon: "🧻",
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👀", "Look at the word on the card. Which letter comes first?"] : ["👂", "Listen to the word, like \"cat\". Which letter comes first?"],
        ["🧻", "Watch the letters roll down into the yellow frame."],
        ["👆", "Tap to STOP and tear it off! Spell the whole word!"],
      ],
      tips: ["Tap the card to hear the word again.", "A wrong letter gets flushed down the toilet! Two and you lose.", "When the game speeds up, the roll goes faster."],
    } }),
    instruction: { en: "STOP THE\nROLL!" },
    rip: "RRRIP!", bad: "FLUSH!", win: "ALL WRAPPED UP!", stop: "STOP!",
  };
  const MISSES = 2, POOL = 8;
  const LOOK = { b: "dph", d: "bpq", p: "qbd", m: "nw", n: "mhu", u: "nv", w: "mv", a: "oe", o: "ace", e: "ac", c: "oe", h: "nb", t: "fl", f: "t", i: "lj", l: "it", g: "qj", s: "z", r: "n", j: "ig" };
  const CSS = `
  .tpr { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding:4px 0 6px; }
  .tpr-top { flex:none; display:flex; align-items:center; gap:12px; min-height:66px; }
  .tpr-card { display:flex; align-items:center; gap:10px; padding:4px 12px; background:#fff; color:#111; border:5px solid #111; border-radius:14px; box-shadow:0 5px 0 #111; font-size:40px; line-height:1.2; cursor:pointer; touch-action:manipulation; }
  .tpr-slots { display:flex; gap:5px; }
  .tpr-slot { width:42px; height:48px; box-sizing:border-box; border:4px dashed #999; border-radius:8px; display:flex; align-items:center; justify-content:center; font-size:34px; line-height:1; color:#ccc; }
  .tpr-slot.now { border-color:#ff9a1f; background:#fff3c4; animation:tpr-now .6s ease-in-out infinite alternate; }
  .tpr-slot.on { border:4px solid #111; background:#d8ffe2; color:#111; }
  .tpr-pips { display:flex; gap:5px; }
  .tpr-pip { width:24px; height:24px; box-sizing:border-box; border:3px solid #111; border-radius:50%; background:#fff; font-size:12px; line-height:1; display:flex; align-items:center; justify-content:center; }
  .tpr-pip.miss { background:#444; } .tpr-pip.miss::after { content:"✕"; color:#fff; font-weight:900; }
  .tpr-stage { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; box-sizing:border-box; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111; cursor:pointer; touch-action:manipulation;
    background:linear-gradient(transparent 0 80%, #111 80% 81%, #7a8fd0 81%), repeating-linear-gradient(0deg, rgba(255,255,255,.55) 0 4px, transparent 4px 52px), repeating-linear-gradient(90deg, rgba(255,255,255,.55) 0 4px, transparent 4px 52px), #8fe0dc; }
  .tpr-sheet { position:absolute; left:calc(50% - var(--sw) * .5); top:0; width:var(--sw); height:var(--sh); box-sizing:border-box; background:#fff; color:#111; border:4px solid #111; border-top:4px dashed #aaa; display:flex; align-items:center; justify-content:center; font-size:calc(var(--sh) * .72); line-height:1; z-index:2; will-change:transform; }
  .tpr-sheet.fly { z-index:9; border:4px solid #111; border-radius:8px; pointer-events:none; }
  .tpr-roll { position:absolute; left:calc(50% - var(--sw) * .72); top:-2%; width:calc(var(--sw) * 1.44); height:var(--rh); z-index:4; }
  .tpr-roll .bar { position:absolute; left:-9%; right:-9%; top:42%; height:16%; background:#c0c6d4; border:4px solid #111; border-radius:99px; }
  .tpr-roll .body { position:absolute; inset:0 5%; background:linear-gradient(#fff 0 60%, #dfe4f2); border:5px solid #111; border-radius:26px; }
  .tpr-roll.go .body { animation:tpr-jig .18s linear infinite alternate; }
  .tpr-roll .eye { position:absolute; box-sizing:border-box; top:20%; width:min(25%, calc(var(--rh) * .46)); aspect-ratio:1; background:#fff; border:4px solid #111; border-radius:50%; } .tpr-roll .eye.l { left:22%; } .tpr-roll .eye.r { right:22%; width:min(21%, calc(var(--rh) * .39)); }
  .tpr-roll .eye i { position:absolute; left:26%; top:28%; width:48%; aspect-ratio:1; background:#111; border-radius:50%; } .tpr-roll.go .eye i { animation:tpr-dizzy .5s linear infinite; }
  .tpr-roll .mouth { position:absolute; left:43%; width:14%; height:22%; top:62%; background:#5a0f1e; border:4px solid #111; border-radius:50%; }
  .tpr-zone { position:absolute; left:calc(50% - var(--sw) * .62); width:calc(var(--sw) * 1.24); height:calc(var(--sh) * 1.08); top:calc(var(--zy) - var(--sh) * .04); box-sizing:border-box; border:8px solid #ffd400; outline:4px solid #111; border-radius:18px; box-shadow:inset 0 0 0 4px #111; z-index:5; pointer-events:none; }
  .tpr-loo { position:absolute; right:3%; bottom:6%; width:var(--lw); height:calc(var(--lw) * 1.15); z-index:3; pointer-events:none; }
  .tpr-loo div { position:absolute; box-sizing:border-box; background:#fff; border:5px solid #111; }
  .tpr-loo .tank { left:16%; right:16%; top:0; height:42%; border-radius:12px; } .tpr-loo .bowl { left:4%; right:4%; top:46%; height:38%; border-radius:12px 12px 50% 50%; } .tpr-loo .foot { left:28%; right:28%; top:80%; height:20%; border-radius:0 0 10px 10px; }
  .tpr-loo .seat { left:0; right:0; top:40%; height:14%; background:#ffb3c9; border-radius:99px; }
  .tpr-loo .eye { top:9%; width:22%; height:auto; aspect-ratio:1; border-radius:50%; border-width:4px; } .tpr-loo .eye.l { left:26%; } .tpr-loo .eye.r { right:26%; } .tpr-loo .eye i { position:absolute; left:26%; top:34%; width:46%; aspect-ratio:1; background:#111; border-radius:50%; }
  .tpr-loo.gulp { animation:tpr-gulp .3s ease-in-out 3; }
  .tpr-me { position:absolute; left:4%; bottom:7%; z-index:3; pointer-events:none; }
  .tpr-me .wrapd { position:absolute; left:6%; right:6%; height:13%; background:#fff; border:3px solid #111; border-radius:6px; animation:tpr-pop .2s both; }
  .tpr-stop { position:absolute; left:4%; z-index:6; box-sizing:border-box; width:var(--bz); height:var(--bz); top:14%; border:6px solid #111; border-radius:50%; background:#ff2e3b; color:#fff; font:inherit; font-size:calc(var(--bz) * .24); line-height:1; padding:0; box-shadow:0 7px 0 #111; cursor:pointer; touch-action:manipulation; }
  .tpr-stop:active { transform:translateY(5px); box-shadow:0 2px 0 #111; }
  .tpr-word { position:absolute; left:50%; top:44%; z-index:12; font-size:clamp(2rem, 8vw, 3.4rem); color:#ffe95c; -webkit-text-stroke:2px #111; paint-order:stroke fill; text-shadow:0 4px 0 #111; white-space:nowrap; pointer-events:none; animation:tpr-word 1s ease-out forwards; }
  .tpr-word.bad { color:#8fdcff; }
  @media (max-width:480px) { .tpr-top { padding-left:42px; gap:8px; } .tpr-card { font-size:32px; padding:4px 8px; gap:6px; } .tpr-slot { width:34px; height:42px; font-size:28px; } }
  @keyframes tpr-now { to { transform:scale(1.08); } }
  @keyframes tpr-jig { to { transform:translateY(2px) scaleY(.98); } }
  @keyframes tpr-dizzy { from { transform:rotate(0) translate(30%) rotate(0); } to { transform:rotate(360deg) translate(30%) rotate(-360deg); } }
  @keyframes tpr-gulp { 50% { transform:scale(1.1, .92); } }
  @keyframes tpr-pop { from { transform:scaleX(0); } }
  @keyframes tpr-word { from { transform:translate(-50%, -50%) scale(.4) rotate(-6deg); } 25% { transform:translate(-50%, -50%) scale(1.12) rotate(-6deg); opacity:1; } 80% { opacity:1; } to { transform:translate(-50%, -90%) rotate(-6deg); opacity:0; } }
  @media (prefers-reduced-motion: reduce) { .tpr * { animation:none !important; } .tpr-word { transform:translate(-50%, -50%); } }
  `;
  function injectCss() {
    if (document.getElementById("tpr-css")) return;
    const s = document.createElement("style"); s.id = "tpr-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  registerMicrogame({
    id: "toilet-paper",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    skill: "spell",
    contentTypes: ["cvc", "hfw", "sounds", "vocab"],
    duration: 16000, // (the tearing doesn't count; start asks for more, by the length of the word)
    hardBonusMs: 3000,
    input: "tap",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1, hfw = ctx.list.type === "hfw";
      const { tone, sweep, noise } = ctx.sfx;
      const N = Math.max(2, (speed >= 1.5 ? 4 : 3) - (window.Core.fewer ? 1 : 0));
      const sheetMs = 1300 / (0.6 + 0.4 * speed); // how long a sheet takes to pass the frame
      const sayLetter = (l) => ({ a: "Ay", e: "Ee" }[l.toLowerCase()] || l.toUpperCase());

      const ok = (it, max) => new RegExp(`^[a-z]{2,${max}}$`, "i").test(it.text) && (hfw || it.emoji);
      const item = ctx.items.find((it) => ok(it, 4)) || ctx.items.find((it) => ok(it, 8)) || ctx.items[0];
      const seq = item.text.split(""), spoken = item.say || item.text;

      // Most of the time goes on waiting for the roll, so the clock comes from the roll: each letter gets 2 full turns
      // of the strip (so it can be missed once). It was 16 s / speed: 4 letters couldn't be done on MEDIUM.
      ctx.needTime(seq.length * N * 2 * sheetMs);

      const wrap = document.createElement("div");
      wrap.className = "tpr";
      wrap.innerHTML = '<div class="tpr-top"><div class="tpr-card"><span class="tpr-pic"></span><span class="tpr-slots"></span></div>' +
        `<div class="tpr-pips">${'<span class="tpr-pip"></span>'.repeat(MISSES)}</div></div>` +
        '<div class="tpr-stage"><div class="tpr-zone"></div><div class="tpr-roll go"><div class="bar"></div><div class="body"></div><div class="eye l"><i></i></div><div class="eye r"><i></i></div><div class="mouth"></div></div>' +
        '<div class="tpr-loo"><div class="tank"></div><div class="eye l"><i></i></div><div class="eye r"><i></i></div><div class="bowl"></div><div class="foot"></div><div class="seat"></div></div>' +
        '<div class="tpr-me"></div><button class="tpr-stop"></button></div>';
      ctx.root.appendChild(wrap);
      const $ = (s) => wrap.querySelector(s);
      const card = $(".tpr-card"), slotsEl = $(".tpr-slots"), stage = $(".tpr-stage"), roll = $(".tpr-roll"), loo = $(".tpr-loo"), meBox = $(".tpr-me"), stopBtn = $(".tpr-stop");
      stopBtn.textContent = TEXT.stop;
      if (item.emoji) $(".tpr-pic").textContent = item.emoji; else $(".tpr-pic").remove();
      const slots = seq.map((l) => { const s = document.createElement("span"); s.className = "tpr-slot"; if (hfw || !item.emoji) s.textContent = l; slotsEl.appendChild(s); return s; });

      let step = 0, misses = 0, done = false, busy = true, rolling = false, pos = -1, last = 0, W = 0, H = 0, sw = 120, sh = 100, zy = 0, me = null, letters = [];
      const sheets = Array.from({ length: POOL }, () => { const el = document.createElement("div"); el.className = "tpr-sheet"; stage.appendChild(el); return el; });
      const letterAt = (i) => letters[((i % letters.length) + letters.length) % letters.length];

      function layout() {
        W = stage.clientWidth; H = stage.clientHeight;
        sh = Math.min(H * 0.3, W * 0.3, 170); sw = sh * 1.12;
        const rh = H * 0.24; zy = rh + (H - rh) * 0.42 - sh * 0.35;
        const side = (W - sw * 1.44) / 2; // the room each side of the roll
        const lw = Math.min(side * 0.86, H * 0.38, 210), mz = Math.min(side * 0.8, H * 0.32, 170), bz = Math.min(Math.max(64, side * 0.6), H * 0.3, 130);
        for (const [key, v] of Object.entries({ "--sw": sw, "--sh": sh, "--rh": rh, "--zy": zy, "--lw": lw, "--bz": bz })) stage.style.setProperty(key, `${v}px`);
        meBox.innerHTML = "";
        me = window.Mascot.el(Math.round(mz)); meBox.appendChild(me);
        draw();
      }
      // Sheet i is in the frame when pos = i; later sheets are above it, coming off the roll.
      function draw() {
        const low = Math.floor(pos) - 3;
        for (let j = 0; j < POOL; j++) {
          const i = low + j, el = sheets[((i % POOL) + POOL) % POOL];
          const show = i >= 0; // (the strip starts at sheet 0: its torn end)
          el.style.visibility = show ? "visible" : "hidden";
          if (!show) continue;
          if (el.textContent !== letterAt(i)) el.textContent = letterAt(i);
          el.style.transform = `translateY(${zy + (pos - i) * sh}px)`;
        }
      }
      // A new strip for the next letter of the word: the right one, and letters that aren't it.
      function newStrip() {
        const right = seq[step], low = right.toLowerCase();
        const pool = "abcdefghijklmnoprstuvwyz".split("").filter((l) => l !== low);
        const looks = (LOOK[low] || "").split("").filter((l) => pool.includes(l)), own = seq.map((l) => l.toLowerCase()).filter((l) => l !== low);
        const first = speed >= 1.5 ? [...ctx.shuffle(looks), ...ctx.shuffle(own)] : ctx.shuffle(own); // (from 1.5×, look-alikes: b / d)
        const upper = right !== low; // (TV, I: as written)
        const wrong = [...new Set([...first, ...ctx.shuffle(pool)])].slice(0, N - 1).map((l) => (upper ? l.toUpperCase() : l));
        letters = ctx.shuffle(wrong);
        letters.splice(1 + Math.floor(Math.random() * (N - 1)), 0, right); // (never the first sheet)
        pos = -0.7; // (the first sheet is almost there)
        slots.forEach((s, i) => s.classList.toggle("now", i === step));
      }
      function go() { newStrip(); draw(); rolling = true; busy = false; roll.classList.add("go"); ctx.pauseTimer(0); }
      let clicked = 0;
      function frame(t) {
        const dt = last ? Math.min(50, t - last) : 0; last = t;
        if (rolling && !done) {
          pos += dt / sheetMs;
          const n = Math.floor(pos); if (n !== clicked) { clicked = n; tone(190, 0.03, "square", 0.025); }
          draw();
        }
        if (!done) ctx.raf(frame);
      }

      const centre = (el) => { const r = el.getBoundingClientRect(), g = stage.getBoundingClientRect(); return { x: r.left + r.width / 2 - g.left - stage.clientLeft, y: r.top + r.height / 2 - g.top - stage.clientTop }; };
      function stop() {
        const i = Math.round(pos);
        if (done || busy || ctx.ended || i < 0) return;
        busy = true; rolling = false; ctx.pauseTimer(6000); // the clock stops until the roll is going again
        roll.classList.remove("go");
        pos = i; draw();
        const l = letterAt(i), right = l === seq[step];
        noise(0.28, "highpass", 1800, 5200, 0.3); word(right ? TEXT.rip : TEXT.bad, !right);
        // The sheet in the frame comes off; the strip under it drops away.
        const fly = document.createElement("div");
        fly.className = "tpr-sheet fly"; fly.textContent = l; fly.style.top = `${zy}px`;
        stage.appendChild(fly);
        sheets.forEach((el) => { el.style.visibility = "hidden"; });
        const from = { x: W / 2, y: zy + sh / 2 };
        if (right) hit(fly, from, l); else flush(fly, from);
      }
      function hit(fly, from, l) {
        const slot = slots[step];
        // (the boxes are above the stage, which clips: it grows for a beat, then slides up and out towards its box)
        const to = centre(slot);
        fly.animate([{ transform: "none" }, { transform: "scale(1.35) rotate(-5deg)", offset: 0.4 }, { transform: `translate(${to.x - from.x}px, ${to.y - from.y}px) scale(.4)` }], { duration: 560, easing: "ease-in-out", fill: "forwards" });
        ctx.later(() => fly.remove(), 570);
        const full = step + 1 >= seq.length;
        if (!full) ctx.say(sayLetter(l));
        tone(660 + step * 110, 0.1, "triangle", 0.1, 0.1);
        if (full) { done = true; ctx.freezeTimer(); ctx.later(() => ctx.win(), 1500); } // (the win waits for the wrapping up)
        ctx.later(() => {
          slot.textContent = l; slot.classList.remove("now"); slot.classList.add("on");
          tone(880 + step * 110, 0.12, "triangle", 0.1);
          if (full) finish();
        }, 520);
        if (full) return;
        step++;
        ctx.later(() => { if (!done && !ctx.ended) go(); }, 800);
      }
      function finish() {
        ctx.say(`${spoken}!`);
        word(TEXT.win);
        window.Mascot.mood(me, "cheer");
        [30, 44, 58, 72, 84].forEach((y, i) => ctx.later(() => {
          const d = document.createElement("div"); d.className = "wrapd"; d.style.top = `${y}%`; d.style.rotate = `${i % 2 ? 7 : -7}deg`;
          meBox.appendChild(d); noise(0.07, "highpass", 2500, 4500, 0.14);
        }, 100 + i * 90));
        [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "triangle", 0.1, 0.15 + i * 0.09));
        ctx.confetti(stage, W / 2, H * 0.4, { count: 90 });
      }
      function flush(fly, from) {
        const to = centre(loo);
        fly.animate([{ transform: "none", borderRadius: "8px" }, { transform: "scale(.6) rotate(40deg)", borderRadius: "40%", offset: 0.35 },
          { transform: `translate(${(to.x - from.x) * 0.8}px, ${(to.y - from.y) - H * 0.3}px) scale(.4) rotate(300deg)`, borderRadius: "50%", offset: 0.7 },
          { transform: `translate(${to.x - from.x}px, ${to.y - from.y}px) scale(.12) rotate(540deg)`, borderRadius: "50%" }], { duration: 700, fill: "forwards" });
        ctx.later(() => { fly.remove(); loo.classList.add("gulp"); noise(0.7, "lowpass", 1400, 200, 0.4); sweep(420, 90, 0.6, "sine", 0.12); }, 700);
        misses++;
        $(".tpr-pips").children[misses - 1].classList.add("miss");
        window.Mascot.mood(me, "sad");
        if (misses >= MISSES) { done = true; ctx.lose(); reveal(); return; }
        ctx.later(() => { if (done || ctx.ended) return; loo.classList.remove("gulp"); window.Mascot.mood(me, null); ctx.say(spoken); go(); }, 1500);
      }
      function reveal() {
        slots.forEach((s, i) => { s.textContent = seq[i]; s.classList.remove("now"); s.classList.add("on"); });
        ctx.later(() => ctx.say(spoken), 500);
      }
      function word(text, bad) {
        const e = document.createElement("div");
        e.className = "tpr-word" + (bad ? " bad" : ""); e.textContent = text;
        stage.appendChild(e); ctx.later(() => e.remove(), 1000);
      }
      stage.addEventListener("pointerdown", (e) => { e.preventDefault(); stop(); });
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!done) ctx.say(spoken); });
      function onKey(e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); stop(); } }
      document.addEventListener("keydown", onKey);
      ctx.onTimeout(() => { done = true; rolling = false; roll.classList.remove("go"); window.Mascot.mood(me, "sad"); reveal(); });

      newStrip(); layout();
      const ro = new ResizeObserver(() => { if (!ctx.ended) layout(); }); ro.observe(stage);
      ctx.say(spoken);
      const holdMs = ctx.reveal(card) || 0;
      ctx.later(() => { if (!done) go(); }, holdMs);
      ctx.raf(frame);
      ctx.later(() => ctx.hint(stopBtn, null, { small: true }), 200 + holdMs);

      ctx.tutorial([item], async (f) => {
        for (let r = 0; r < seq.length && !done; r++) {
          await f.until(() => !busy && step === r && rolling, 5000);
          await f.point(slots[r], 400);
          await f.move(stopBtn);
          await f.until(() => pos >= 0 && letterAt(Math.round(pos)) === seq[r] && Math.abs(pos - Math.round(pos)) < 0.22, 9000);
          await f.tapNow(stopBtn);
          await f.until(() => step > r || done, 2000);
          await f.step();
        }
      });
      return () => { done = true; rolling = false; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
