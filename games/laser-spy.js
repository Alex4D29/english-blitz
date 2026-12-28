// LASER SPY — a Statue cousin. Your character (in spy shades) sneaks up a dark vault hall toward 3 vault doors
// (4 from 1.75×), each with an answer; the card shows the target. HOLD to sneak up (slide to steer), LET GO to stop.
// Laser beams cross the hall (2, 3 from 1.5×) between googly-eyed emitter boxes. Each one has its own rhythm:
// off (a faint dotted line) → flicker (warning!) → ON (a thick red beam) → off again. Touching an ON beam = ZAP!
// (back to the start, ✕), so wait in front of a beam until it switches off. A wrong door (EW!) is also a ✕. 3 ✕ lose.
(function () {
  const TEXT = {
    name: { en: "Laser Spy" },
    icon: "🕵️",
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find it on a door."],
        ["👆", "Hold your finger down to sneak up. Slide left or right to steer."],
        ["🔴", "Red laser ON? Let go and WAIT in front of it. Go when it turns off!"],
      ],
      tips: [
        "A flickering laser is about to turn on.",
        "Don't stand in a laser! It can turn on.",
        "Tap the card to hear it again.",
      ],
    } }),
    instruction: { en: "DODGE THE\nLASERS!" },
    zap: "ZAP!", yay: "YAY!", ew: "EW!", wait: "WAIT!",
  };
  const MISSES = 3;
  // The vault (2026-12-28): a guard asleep in his chair (a ZAP wakes him up for a moment), a heap of gold, pipes on the wall
  const GUARD = `<svg class="lsr-prop l" viewBox="0 0 220 240" aria-hidden="true"><g stroke="#111" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M34 226 V150 M178 226 V150" stroke-width="16"/><path d="M22 80 Q20 50 44 50 H60 V200 H30 Z" fill="#8a5a2b"/><path d="M26 160 H190 V196 H26 Z" fill="#a86a30"/><path d="M58 176 Q46 88 108 86 Q170 90 160 176 Z" fill="#3f74d9"/><path d="M80 174 Q90 206 78 226 M136 174 Q142 204 134 226" fill="none" stroke-width="28"/><path d="M80 174 Q90 206 78 226 M136 174 Q142 204 134 226" fill="none" stroke="#1b2a6b" stroke-width="16"/>
    <g class="lsr-ghead"><ellipse cx="112" cy="78" rx="52" ry="46" fill="#ffb27a"/><path d="M60 58 Q64 14 112 14 Q160 14 164 58 Z" fill="#1b2a6b"/><path d="M52 60 Q112 44 176 62 Q112 74 52 60 Z" fill="#111"/><circle cx="112" cy="34" r="9" fill="#ffd400"/><g class="lsr-shut"><path d="M78 82 q12 10 24 0 M122 82 q12 10 24 0" fill="none"/><ellipse cx="114" cy="110" rx="9" ry="7" fill="#5a0f1e"/></g><g class="lsr-awake"><circle cx="90" cy="82" r="16" fill="#fff"/><circle cx="134" cy="82" r="14" fill="#fff"/><circle cx="92" cy="82" r="5" fill="#111"/><circle cx="133" cy="82" r="4" fill="#111"/><ellipse cx="113" cy="110" rx="13" ry="12" fill="#5a0f1e"/></g></g><g class="lsr-zzz" fill="#9fe8ff" stroke-width="3" font-family="Arial Black, sans-serif" font-weight="900" paint-order="stroke"><text x="168" y="44" font-size="34">Z</text><text x="192" y="18" font-size="24">z</text></g></g></svg>`;
  const bar = (x, y) => `<path d="M${x} ${y} l10 -22 h44 l10 22 Z" fill="#ffd400"/><path d="M${x + 14} ${y - 15} h28" stroke="#fff3a0" stroke-width="4"/>`;
  const GOLD = `<svg class="lsr-prop r" viewBox="0 0 280 200" aria-hidden="true"><g stroke="#111" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${[[20, 180], [90, 180], [160, 180], [55, 154], [125, 154], [90, 128]].map(([x, y]) => bar(x, y)).join("")}<path d="M206 186 Q196 128 226 114 L218 94 H258 L250 114 Q282 128 270 186 Z" fill="#c99a5c"/><path d="M222 114 H254" stroke="#7a4a20" stroke-width="7"/><text x="238" y="164" font-size="42" font-family="Arial Black, sans-serif" font-weight="900" text-anchor="middle" fill="#111" stroke="none">$</text><path d="M112 100 L98 82 L108 68 H136 L146 82 L122 106 Z" fill="#7ef0ff"/><path d="M98 82 H146 M112 82 L122 104 L132 82" fill="none" stroke-width="3"/></g></svg>`;
  const CSS = `
  .lsr-prop { position:absolute; pointer-events:none; height:27%; top:47%; z-index:1; } .lsr-prop.l { left:3%; } .lsr-prop.r { right:3%; height:21%; top:52%; }
  .lsr-hall.slim .lsr-prop { display:none; }
  .lsr-awake { opacity:0; } .lsr-hall.alarm .lsr-awake { opacity:1; } .lsr-hall.alarm :is(.lsr-shut, .lsr-zzz) { opacity:0; }
  .lsr-hall.alarm .lsr-ghead { transform:translateY(-14px); }
  .lsr-zzz { animation:lsr-zzz 1.6s steps(3) infinite alternate; } @keyframes lsr-zzz { from { transform:translate(-6px, 8px); } to { transform:translate(4px, -4px); } }
  .lsr-pipe { position:absolute; left:0; right:0; top:3%; height:12px; background:#8a97b5; border:4px solid #111; border-width:4px 0; }
  .lsr { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding:4px 0 6px; touch-action:none; user-select:none; }
  .lsr-top { flex:none; display:flex; align-items:center; gap:12px; min-height:60px; }
  .lsr-card { min-width:84px; padding:2px 14px; background:#fff; color:#111; border:5px solid #111; border-radius:14px; box-shadow:0 5px 0 #111; font-size:40px; line-height:1.2; text-align:center; cursor:pointer; white-space:nowrap; }
  .lsr-pips { display:flex; gap:5px; }
  .lsr-pip { width:22px; height:22px; border:3px solid #111; border-radius:50%; background:#fff; }
  .lsr-pip.miss { background:#444; display:flex; align-items:center; justify-content:center; } .lsr-pip.miss::after { content:"✕"; color:#fff; font-weight:900; font-size:12px; }
  .lsr-hall { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:linear-gradient(#111 0 0) 0 30%/100% 5px no-repeat, repeating-linear-gradient(90deg, rgba(0,0,0,.18) 0 4px, transparent 4px 90px) 0 0/100% 30% no-repeat, linear-gradient(#5a6fa3 0 30%, #2f3d6e 30%, #3d4f8c 100%); }
  .lsr-hall::after { content:""; position:absolute; left:0; right:0; top:30%; bottom:0; pointer-events:none;
    background:repeating-linear-gradient(90deg, transparent 0 58px, rgba(255,255,255,.1) 58px 61px), repeating-linear-gradient(0deg, transparent 0 58px, rgba(255,255,255,.1) 58px 61px); }
  .lsr-doors { position:absolute; left:0; right:0; top:0; height:30%; z-index:3; display:flex; justify-content:space-around; align-items:flex-end; }
  .lsr-door { position:relative; width:var(--dw); height:92%; background:linear-gradient(90deg, #9aa7bd, #d6dde9 50%, #9aa7bd); border:5px solid #111; border-bottom:none; border-radius:14px 14px 0 0;
    display:flex; align-items:center; justify-content:center; transform-origin:0 50%; transition:transform .5s ease-in; }
  .lsr-door::before { content:""; position:absolute; right:8%; bottom:7%; width:min(14%, 26px); aspect-ratio:1; border:4px solid #111; border-radius:50%; background:#ffd400; }
  .lsr-door b { background:#fff; color:#111; border:4px solid #111; border-radius:12px; padding:0 .15em; min-width:60%; max-width:98%; box-sizing:border-box; margin-bottom:8%; text-align:center; font-size:var(--fs); line-height:1.15; white-space:nowrap; }
  .lsr-door.right { transform:perspective(calc(var(--dw) * 4)) rotateY(-55deg); }
  .lsr-door.right b { background:#7dff9a; }
  .lsr-door.bad b { background:#ff8a99; }
  .lsr-door.dim { opacity:.45; }
  .lsr-laser { position:absolute; left:0; right:0; height:0; z-index:4; pointer-events:none; }
  .lsr-laser .em { position:absolute; top:-17px; width:26px; height:34px; background:#2b2b2b; border:4px solid #111; border-radius:8px; }
  .lsr-laser .em.l { left:-4px; } .lsr-laser .em.r { right:-4px; }
  .lsr-laser .em i { position:absolute; top:5px; width:15px; height:15px; background:#fff; border:3px solid #111; border-radius:50%; }
  .lsr-laser .em.l i { right:-2px; } .lsr-laser .em.r i { left:-2px; }
  .lsr-laser .em i::after { content:""; position:absolute; left:3px; top:3px; width:6px; height:6px; background:#111; border-radius:50%; }
  .lsr-laser.on .em i, .lsr-laser.warn .em i { background:#ff3b3b; }
  .lsr-laser .beam { position:absolute; left:20px; right:20px; top:-2px; height:4px; border-radius:4px;
    background:repeating-linear-gradient(90deg, rgba(255,80,90,.45) 0 10px, transparent 10px 20px); }
  .lsr-laser.warn .beam { height:6px; top:-3px; background:#ff4d5a; animation:lsr-flick .12s steps(2) infinite; }
  .lsr-laser.on .beam { height:14px; top:-7px; background:linear-gradient(#ff9aa2, #ff1f30 40%, #ff1f30 60%, #ff9aa2); box-shadow:0 0 14px 6px rgba(255,30,50,.7); animation:lsr-hum .25s ease-in-out infinite alternate; }
  .lsr-me { position:absolute; left:0; top:0; width:var(--mz); height:var(--mz); margin:calc(var(--mz) * -.5) 0 0 calc(var(--mz) * -.5); z-index:6; pointer-events:none; }
  .lsr-me.walk { animation:lsr-step .7s ease-in-out infinite alternate; }
  .lsr-me.glide { transition:transform .6s cubic-bezier(.3,.7,.3,1); }
  .lsr-me.zapped { filter:brightness(.25) contrast(2); }
  .lsr-shades { position:absolute; left:16%; right:16%; top:30%; height:15%; z-index:2; display:flex; gap:8%; justify-content:center; }
  .lsr-shades i { flex:1; background:#111; border-radius:4px 4px 50% 50%; box-shadow:inset 3px 2px 0 rgba(255,255,255,.35); }
  .lsr-fx { position:absolute; inset:0; pointer-events:none; z-index:9; }
  .lsr-flash { position:absolute; inset:0; background:#fff; animation:lsr-flash .35s ease-out forwards; }
  .lsr-word { position:absolute; left:50%; top:45%; transform:translate(-50%, -50%) rotate(-8deg); font-size:2.4rem; color:#ffd400; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:lsr-word 1s ease-out forwards; }
  .lsr-word.bad { color:#ff4d6d; } .lsr-word.cool { color:#5ee7ff; }
  @keyframes lsr-flick { to { opacity:.15; } }
  @keyframes lsr-hum { to { box-shadow:0 0 20px 9px rgba(255,30,50,.85); } }
  @keyframes lsr-step { from { rotate:-3deg; } to { rotate:3deg; } }
  @keyframes lsr-flash { from { opacity:.8; } to { opacity:0; } }
  @keyframes lsr-word { from { opacity:1; transform:translate(-50%, -50%) rotate(-8deg) scale(.5); } 25% { transform:translate(-50%, -60%) rotate(-8deg) scale(1.15); }
    75% { opacity:1; } to { opacity:0; transform:translate(-50%, -110%) rotate(-8deg); } }
  @media (prefers-reduced-motion: reduce) { .lsr-word, .lsr-me.walk, .lsr-laser .beam, .lsr-flash { animation:none !important; } }
  `;
  function injectCss() {
    if (document.getElementById("lsr-css")) return;
    const s = document.createElement("style"); s.id = "lsr-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  registerMicrogame({
    id: "laser-spy",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 16000,
    input: "drag",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      const { tone, sweep } = ctx.sfx;
      const N = speed >= 1.75 ? 4 : 3;
      const K = speed >= 1.5 ? 3 : 2;
      const R = ctx.choiceRows(1, N, { lowercase: true });
      const opts = R.rows[0];
      const pace = (0.6 + 0.4 * speed) * (ctx.demo ? 1.6 : 1);

      const wrap = document.createElement("div");
      wrap.className = "lsr";
      const top = document.createElement("div");
      top.className = "lsr-top";
      const card = document.createElement("div");
      card.className = "lsr-card";
      card.textContent = R.cardText;
      if (R.cardText.length > 2) card.style.fontSize = `${Math.max(22, Math.min(40, 170 / R.cardText.length))}px`;
      const pips = document.createElement("div");
      pips.className = "lsr-pips";
      pips.innerHTML = '<span class="lsr-pip"></span>'.repeat(MISSES);
      top.append(card, pips);
      const hall = document.createElement("div");
      hall.className = "lsr-hall";
      const doorRow = document.createElement("div");
      doorRow.className = "lsr-doors";
      const doors = opts.map((o) => {
        const el = document.createElement("div");
        el.className = "lsr-door";
        const b = document.createElement("b");
        b.textContent = o.text;
        el.appendChild(b);
        doorRow.appendChild(el);
        return { o, el };
      });
      // lasers: each with its own rhythm, offset so they never all switch together
      const lasers = Array.from({ length: K }, (_, i) => {
        const el = document.createElement("div");
        el.className = "lsr-laser";
        el.innerHTML = '<div class="em l"><i></i></div><div class="beam"></div><div class="em r"><i></i></div>';
        return { el, y: 0, state: "off", end: 0, i };
      });
      const me = document.createElement("div");
      me.className = "lsr-me";
      const mascot = window.Mascot ? window.Mascot.el("var(--pz)") : document.createElement("div");
      const shades = document.createElement("div");
      shades.className = "lsr-shades";
      shades.innerHTML = "<i></i><i></i>";
      me.append(mascot, shades);
      const fx = document.createElement("div");
      fx.className = "lsr-fx";
      hall.innerHTML = '<div class="lsr-pipe"></div>' + GUARD + GOLD;
      hall.append(doorRow, ...lasers.map((l) => l.el), me, fx);
      wrap.append(top, hall);
      ctx.root.appendChild(wrap);

      // ---------- Layout ----------
      let W = 0, H = 0, mz = 70, pos = { x: 0, y: 0 }, targetX = 0, holding = false, done = false, busy = false, misses = 0, now = 0;
      const startY = () => H - mz * 0.62;
      const goalY = () => H * 0.3 + mz * 0.3;
      function doorX(i) { return W * ((i + 0.5) / N); }
      function layout() {
        W = hall.clientWidth; H = hall.clientHeight;
        mz = K > 2 ? Math.max(42, Math.min(W * 0.15, H * 0.115, 78)) : Math.max(48, Math.min(W * 0.17, H * 0.15, 100));
        hall.classList.toggle("slim", W < 640);
        hall.style.setProperty("--mz", `${mz}px`); hall.style.setProperty("--pz", `${mz}px`);   // (--pz for the mascot: it sets its own --mz)
        // Big doors, and the answers as big as fits inside them (measured, so "yellow" never sticks out of its door).
        const dw = Math.max(46, Math.min(W / N - 10, H * 0.42, 280)), signs = doors.map((s) => s.el.querySelector("b"));
        hall.style.setProperty("--dw", `${dw}px`); hall.style.setProperty("--fs", "40px");
        const widest = Math.max(...signs.map((b) => { b.style.cssText = "flex:none;min-width:0;max-width:none"; const w = b.offsetWidth - 20; b.style.cssText = ""; return w; })) / 40;
        hall.style.setProperty("--fs", `${Math.max(12, Math.min((dw * 0.94 - 20) / (Math.max(0.4, widest) + 0.3), H * 0.13, dw * 0.55))}px`);
        // spread the lasers evenly between the start and the doors
        const a = goalY() + mz * 0.7, b = startY() - mz * 0.8;
        lasers.forEach((l, i) => { l.y = a + (b - a) * (K === 1 ? 0.5 : i / (K - 1)); l.el.style.top = `${l.y}px`; });
        if (!pos.x) { pos.x = W / 2; pos.y = startY(); targetX = pos.x; }
        place();
      }
      function place() { me.style.transform = `translate(${pos.x}px, ${pos.y}px)`; }
      const upSpeed = () => H * 0.62 * 0.24 * pace * (ctx.demo ? 1.6 : 1);
      const reachY = () => mz * 0.28 + 6;      // how close (in y) the spy's body can be to a beam before it touches

      // ---------- Laser rhythm: off → warn (flicker) → on → off ----------
      const offMs = () => (1500 + Math.random() * 900) / pace, warnMs = () => 750 / pace, onMs = () => (1300 + Math.random() * 700) / pace;
      function setLaser(l, s, ms) {
        l.state = s; l.end = now + ms;
        l.el.classList.toggle("warn", s === "warn");
        l.el.classList.toggle("on", s === "on");
        if (s === "on") tone(140 + l.i * 30, 0.15, "sawtooth", 0.05);
        if (s === "warn") tone(1200, 0.05, "square", 0.04);
      }
      function stepLasers() {
        lasers.forEach((l) => {
          if (now < l.end) return;
          if (ctx.demo && l.state !== "on" && Math.abs(pos.y - l.y) < reachY() + 10) return setLaser(l, "off", 2600 / pace);   // (tutorial on a slow iPad: never switch on over the spy)
          if (l.state === "off") setLaser(l, "warn", warnMs());
          else if (l.state === "warn") setLaser(l, "on", onMs());
          else setLaser(l, "off", offMs());
        });
      }
      function startLasers(extra) {
        // the bottom laser is on at the start (so the first thing you learn is to wait); the others are staggered
        lasers.forEach((l, i) => {
          const fromBottom = K - 1 - i;
          // everything starts OFF (a child who rushes straight up mustn't be zapped at once); the bottom beam
          // stays off longest, the higher ones switch on first so you can see what's coming
          setLaser(l, "off", extra + (fromBottom === 0 ? 2600 : 600 + (fromBottom - 1) * 900) / pace);
        });
      }
      const touching = (l) => Math.abs(pos.y - l.y) < reachY();

      let last = 0, graceLeft = 0;
      function frame(t) {
        if (done) return;
        const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
        last = t; now += dt * 1000;
        if (!busy) {
          stepLasers();
          if (holding) {
            // don't walk into a beam that's on: stepping in = zap (with a tiny grace so a brush isn't harsh)
            pos.y = Math.max(goalY(), pos.y - upSpeed() * dt);
            pos.x += (targetX - pos.x) * (1 - Math.exp(-9 * dt));
            me.classList.add("walk");
          } else me.classList.remove("walk");
          const hot = lasers.some((l) => l.state === "on" && touching(l));
          if (hot) { graceLeft -= dt * 1000; if (graceLeft <= 0) { place(); zap(); } }
          else graceLeft = 120;
          if (!busy && holding && pos.y <= goalY() + 1) reach();
          place();
        }
        ctx.raf(frame);
      }
      function reach() {
        let k = 0, d = 1e9;
        doors.forEach((s, i) => { const dx = Math.abs(doorX(i) - pos.x); if (dx < d) { d = dx; k = i; } });
        busy = true; ctx.pauseTimer(6000); holding = false;
        me.classList.remove("walk");
        pos.x = doorX(k); place();
        const s = doors[k];
        if (s.o.right) {
          done = true;
          s.el.classList.add("right");
          lasers.forEach((l) => setLaser(l, "off", 1e9));
          [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "triangle", 0.1, i * 0.08));
          word(TEXT.yay, "");
          ctx.confetti(fx, pos.x, pos.y, { count: 80 });
          ctx.say(R.answer);
          ctx.win();
        } else {
          s.el.classList.add("bad");
          sweep(500, 140, 0.3, "sawtooth", 0.08);
          word(TEXT.ew, "bad");
          if (s.o.kind === "pic") ctx.say(s.o.spoken);
          miss();
          ctx.later(() => { s.el.classList.remove("bad"); reset(); }, 800);
        }
      }
      function zap() {
        busy = true; ctx.pauseTimer(6000); holding = false;
        me.classList.remove("walk"); me.classList.add("zapped");
        sweep(1400, 90, 0.35, "sawtooth", 0.1);
        const f = document.createElement("div"); f.className = "lsr-flash"; fx.appendChild(f); ctx.later(() => f.remove(), 400);
        me.animate([{ translate: "0 0" }, { translate: "-6px 0" }, { translate: "6px 0" }, { translate: "0 0" }], { duration: 120, iterations: 3 });
        hall.classList.add("alarm"); ctx.later(() => hall.classList.remove("alarm"), 1300);
        word(TEXT.zap, "bad");
        miss();
        ctx.later(reset, 800);
      }
      function miss() {
        misses++;
        pips.children[misses - 1].classList.add("miss");
        if (misses >= MISSES) {
          done = true; ctx.lose();
          ctx.later(() => doors.forEach((s) => s.el.classList.add(s.o.right ? "right" : "dim")), 500);
          ctx.say(R.answer);
        }
      }
      function reset() {
        if (done) return;
        me.classList.remove("zapped");
        me.classList.add("glide");
        pos.x = W / 2; pos.y = startY(); targetX = pos.x; place();
        ctx.later(() => { me.classList.remove("glide"); busy = false; ctx.pauseTimer(0); }, 650);
      }

      // ---------- Input ----------
      function xIn(e) { const r = hall.getBoundingClientRect(); return Math.max(mz * 0.5, Math.min(W - mz * 0.5, e.clientX - r.left)); }
      hall.addEventListener("pointerdown", (e) => {
        if (done || ctx.ended) return;
        e.preventDefault();
        holding = true; targetX = xIn(e);
        try { hall.setPointerCapture(e.pointerId); } catch (_) {}
      });
      hall.addEventListener("pointermove", (e) => { if (holding) targetX = xIn(e); });
      const up = () => { holding = false; };
      hall.addEventListener("pointerup", up);
      hall.addEventListener("pointercancel", up);
      card.addEventListener("pointerdown", (e) => { e.stopPropagation(); e.preventDefault(); if (!done) ctx.say(R.prompt); });
      ctx.onTimeout(() => { done = true; doors.forEach((s) => s.el.classList.add(s.o.right ? "right" : "dim")); ctx.say(R.answer); });

      function word(text, cls) {
        const e = document.createElement("div");
        e.className = "lsr-word " + cls;
        e.textContent = text;
        fx.appendChild(e);
        ctx.later(() => e.remove(), 1000);
      }

      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(hall);
      ctx.say(R.prompt);
      const hold0 = ctx.reveal(card) || 0;
      startLasers(hold0);
      ctx.raf(frame);
      ctx.later(() => ctx.hint(me, { x: pos.x, y: H * 0.35 }, { small: true }), 200 + hold0);

      // Tutorial: short hops, only when every beam the spy could touch on the way is off (and staying off a while).
      ctx.tutorial(R.target, async (f) => {
        await f.point(card, 800);
        const right = doors.findIndex((s) => s.o.right);
        while (!done) {
          // each hop either stays well short of the next beam or goes all the way past it (never stops inside one)
          let secs = 0, ok = false;
          await f.until(() => {
            if (done) return true;
            if (busy) return false;
            const ahead = lasers.filter((l) => l.y < pos.y + reachY()).sort((a, b) => b.y - a.y)[0];
            const past = ahead ? (pos.y - ahead.y + reachY() + 14) / upSpeed() : 0.5;
            secs = Math.max(0.5, past);
            const crossed = lasers.filter((l) => l.y < pos.y + reachY() && l.y > pos.y - upSpeed() * secs - reachY());
            ok = crossed.every((l) => l.state === "off" && l.end - now > secs * 1000 + 300);
            return ok;
          }, 9000);
          if (done) break;
          const h = hall.getBoundingClientRect(), r0 = ctx.root.getBoundingClientRect();
          const cx = h.left - r0.left + pos.x, cy = h.top - r0.top + pos.y;
          const gx = h.left - r0.left + doorX(right);
          await f.drag(me, { x: cx + (gx - cx) * 0.6, y: cy - H * 0.2 }, Math.max(300, secs * 1000 - 150));
        }
      });
      return () => { done = true; ro.disconnect(); };
    },
  });
})();
