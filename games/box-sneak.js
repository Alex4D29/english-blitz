// BOX SNEAK — a Statue cousin. You hide in a cardboard box (googly eyes peeking out of the handle hole, little feet
// pop out when it walks) and sneak up a night yard toward 3 warehouse doors (4 from 1.75×), each with an answer;
// the card shows the target. HOLD to sneak (slide to steer), LET GO to stop. A searchlight (2 from 1.75×) roams the
// yard: moving while it's on you = CAUGHT! (back to the start, ✕). Stand still in the light and it's "just a box…"
// and moves on. A wrong door (EW!) is also a ✕. 3 ✕ lose.
(function () {
  const TEXT = {
    name: { en: "Box Sneak" },
    icon: "📦",
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find it on a door."],
        ["👆", "Hold your finger down to sneak in your box. Slide left or right to steer."],
        ["🔦", "When the light comes, LET GO and freeze. You're just a box!"],
      ],
      tips: [
        "Don't move in the light!",
        "Wait for the light to go, then sneak again.",
        "Tap the card to hear it again.",
      ],
    } }),
    instruction: { en: "SNEAK IN\nTHE BOX!" },
    caught: "CAUGHT!", yay: "YAY!", ew: "EW!", hmm: "…just a box",
  };
  const MISSES = 3;
  const CSS = `
  .box { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding:4px 0 6px; touch-action:none; user-select:none; }
  .box-top { flex:none; display:flex; align-items:center; gap:12px; min-height:60px; }
  .box-card { min-width:84px; padding:2px 14px; background:#fff; color:#111; border:5px solid #111; border-radius:14px; box-shadow:0 5px 0 #111; font-size:40px; line-height:1.2; text-align:center; cursor:pointer; white-space:nowrap; }
  .box-pips { display:flex; gap:5px; }
  .box-pip { width:22px; height:22px; border:3px solid #111; border-radius:50%; background:#fff; }
  .box-pip.miss { background:#444; display:flex; align-items:center; justify-content:center; } .box-pip.miss::after { content:"✕"; color:#fff; font-weight:900; font-size:12px; }
  .box-yard { position:relative; flex:1; min-height:0; width:100%; max-width:560px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:linear-gradient(#4a4f5e 0 30%, #22351f 30% 100%); }
  .box-yard::before { content:""; position:absolute; left:0; right:0; top:30%; bottom:0; pointer-events:none;
    background:radial-gradient(circle at 20% 40%, rgba(255,255,255,.05) 0 3px, transparent 4px) 0 0/46px 38px, radial-gradient(circle at 70% 70%, rgba(0,0,0,.18) 0 4px, transparent 5px) 0 0/58px 44px; }
  .box-wall { position:absolute; left:0; right:0; top:0; height:30%; z-index:6; display:flex; justify-content:space-around; align-items:flex-end;
    background:repeating-linear-gradient(90deg, transparent 0 36px, rgba(0,0,0,.18) 36px 39px); }
  .box-door { width:var(--dw); height:90%; background:repeating-linear-gradient(0deg, #8d6a3f 0 10px, #7a5a33 10px 12px); border:5px solid #111; border-bottom:none; border-radius:8px 8px 0 0;
    display:flex; align-items:center; justify-content:center; transition:transform .3s; }
  .box-door b { background:#fff; color:#111; border:4px solid #111; border-radius:12px; padding:0 6px; min-width:60%; text-align:center; font-size:calc(var(--dw) * .5); line-height:1.15; white-space:nowrap; }
  .box-door.right b { background:#7dff9a; } .box-door.right { transform:scaleY(.15); transform-origin:50% 0; }
  .box-door.bad b { background:#ff8a99; }
  .box-door.dim { opacity:.45; }
  .box-dark { position:absolute; inset:0; z-index:5; pointer-events:none; background:rgba(5,8,25,.55); }
  .box-light { position:absolute; left:0; top:0; width:calc(var(--lr) * 2); height:calc(var(--lr) * 2); margin:calc(var(--lr) * -1) 0 0 calc(var(--lr) * -1); border-radius:50%; z-index:7; pointer-events:none;
    background:radial-gradient(circle, rgba(255,250,200,.75) 0 55%, rgba(255,240,150,.35) 72%, transparent 74%); mix-blend-mode:screen; }
  .box-light.hot { background:radial-gradient(circle, rgba(255,120,110,.6) 0 55%, rgba(255,80,80,.25) 72%, transparent 74%); }
  .box-tower { position:absolute; top:4px; width:46px; height:40px; margin-left:-23px; z-index:8; pointer-events:none; }
  .box-tower .lamp { position:absolute; inset:0; background:#555; border:4px solid #111; border-radius:12px 12px 20px 20px; transform-origin:50% 30%; }
  .box-tower .lamp::after { content:""; position:absolute; left:20%; right:20%; bottom:-6px; height:12px; background:#fff6b0; border:3px solid #111; border-radius:0 0 50% 50%; }
  .box-tower .lamp i { position:absolute; top:6px; width:13px; height:13px; background:#fff; border:3px solid #111; border-radius:50%; }
  .box-tower .lamp i:nth-child(1) { left:4px; } .box-tower .lamp i:nth-child(2) { right:4px; }
  .box-tower .lamp i::after { content:""; position:absolute; left:3px; top:3px; width:5px; height:5px; background:#111; border-radius:50%; }
  .box-me { position:absolute; left:0; top:0; width:var(--mz); height:var(--mz); margin:calc(var(--mz) * -.5) 0 0 calc(var(--mz) * -.5); z-index:6; pointer-events:none; }
  .box-me .in { position:absolute; inset:0; }
  .box-me.walk .in { animation:box-wob .3s ease-in-out infinite alternate; }
  .box-me.glide { transition:transform .6s cubic-bezier(.3,.7,.3,1); }
  .box-body { position:absolute; left:6%; right:6%; top:14%; bottom:12%; background:#c99a5c; border:5px solid #111; border-radius:6px; box-shadow:inset 0 -8px 0 rgba(0,0,0,.12); z-index:2; }
  .box-body::before { content:""; position:absolute; left:42%; width:16%; top:0; bottom:0; background:rgba(230,210,150,.8); }
  .box-flap { position:absolute; top:4%; height:16%; width:40%; background:#b88a4e; border:4px solid #111; border-radius:4px; z-index:1; }
  .box-flap.l { left:6%; transform:rotate(-14deg); transform-origin:100% 100%; } .box-flap.r { right:6%; transform:rotate(14deg); transform-origin:0 100%; }
  .box-hole { position:absolute; left:24%; right:24%; top:26%; height:24%; background:#1b1209; border:4px solid #111; border-radius:99px; z-index:3; overflow:hidden; }
  .box-hole i { position:absolute; top:12%; width:34%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; transition:transform .15s; }
  .box-hole i:nth-child(1) { left:12%; } .box-hole i:nth-child(2) { right:12%; width:28%; top:18%; }
  .box-hole i::after { content:""; position:absolute; left:30%; top:30%; width:44%; height:44%; background:#111; border-radius:50%; }
  .box-me.still .box-hole i { transform:translateY(120%); }
  .box-feet { position:absolute; left:22%; right:22%; bottom:0; height:16%; z-index:1; display:flex; justify-content:space-between; opacity:0; transition:opacity .1s; }
  .box-feet i { width:34%; background:#e8453c; border:3px solid #111; border-radius:50% 50% 30% 30%; }
  .box-me.walk .box-feet { opacity:1; } .box-me.walk .box-feet i:nth-child(1) { animation:box-foot .3s infinite alternate; } .box-me.walk .box-feet i:nth-child(2) { animation:box-foot .3s infinite alternate-reverse; }
  .box-bang { position:absolute; left:50%; top:-40%; transform:translateX(-50%); font-size:calc(var(--mz) * .7); font-weight:900; color:#ff2e3b; -webkit-text-stroke:2px #111; paint-order:stroke fill; z-index:4; display:none; }
  .box-me.caught .box-bang { display:block; animation:box-bang .3s ease-out; }
  .box-me.caught .box-flap { transform:rotate(0) translateY(-60%); }
  .box-bub { position:absolute; left:50%; top:-36%; transform:translateX(-50%); background:#fff; color:#111; border:3px solid #111; border-radius:12px; padding:0 8px; font-size:16px; white-space:nowrap; z-index:8; pointer-events:none; animation:box-fade 1.2s forwards; }
  .box-fx { position:absolute; inset:0; pointer-events:none; z-index:9; }
  .box-word { position:absolute; left:50%; top:45%; transform:translate(-50%, -50%) rotate(-8deg); font-size:2.4rem; color:#ffd400; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:box-word 1s ease-out forwards; }
  .box-word.bad { color:#ff4d6d; }
  @keyframes box-wob { from { rotate:-4deg; } to { rotate:4deg; translate:0 -2px; } }
  @keyframes box-foot { to { translate:0 -4px; } }
  @keyframes box-bang { from { transform:translateX(-50%) scale(2); } to { transform:translateX(-50%) scale(1); } }
  @keyframes box-fade { 0% { opacity:0; } 15%, 80% { opacity:1; } to { opacity:0; } }
  @keyframes box-word { from { opacity:1; transform:translate(-50%, -50%) rotate(-8deg) scale(.5); } 25% { transform:translate(-50%, -60%) rotate(-8deg) scale(1.15); }
    75% { opacity:1; } to { opacity:0; transform:translate(-50%, -110%) rotate(-8deg); } }
  @media (prefers-reduced-motion: reduce) { .box-word, .box-me.walk .in, .box-me.walk .box-feet i { animation:none !important; } }
  `;
  function injectCss() {
    if (document.getElementById("box-css")) return;
    const s = document.createElement("style"); s.id = "box-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  registerMicrogame({
    id: "box-sneak",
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
      const L = speed >= 1.75 ? 2 : 1;
      const R = ctx.choiceRows(1, N, { lowercase: true });
      const opts = R.rows[0];
      const pace = (0.6 + 0.4 * speed) * (ctx.demo ? 1.5 : 1);

      const wrap = document.createElement("div");
      wrap.className = "box";
      const top = document.createElement("div");
      top.className = "box-top";
      const card = document.createElement("div");
      card.className = "box-card";
      card.textContent = R.cardText;
      if (R.cardText.length > 2) card.style.fontSize = `${Math.max(22, Math.min(40, 170 / R.cardText.length))}px`;
      const pips = document.createElement("div");
      pips.className = "box-pips";
      pips.innerHTML = '<span class="box-pip"></span>'.repeat(MISSES);
      top.append(card, pips);
      const yard = document.createElement("div");
      yard.className = "box-yard";
      const wall = document.createElement("div");
      wall.className = "box-wall";
      const doors = opts.map((o) => {
        const el = document.createElement("div");
        el.className = "box-door";
        const b = document.createElement("b");
        b.textContent = o.text;
        if (o.kind === "word") b.style.fontSize = `calc(var(--dw) * ${Math.min(0.42, 1.3 / Math.max(2, o.text.length * 0.62))})`;
        el.appendChild(b);
        wall.appendChild(el);
        return { o, el };
      });
      const dark = document.createElement("div");
      dark.className = "box-dark";
      const lights = Array.from({ length: L }, (_, i) => {
        const el = document.createElement("div");
        el.className = "box-light";
        const tower = document.createElement("div");
        tower.className = "box-tower";
        tower.innerHTML = '<div class="lamp"><i></i><i></i></div>';
        // each light roams on its own Lissajous path; the phase keeps two lights apart
        return { el, tower, lamp: tower.firstChild, x: 0, y: 0, ph: i * Math.PI + Math.random() * 0.6, wasOn: false, i };
      });
      const me = document.createElement("div");
      me.className = "box-me still";
      me.innerHTML = '<div class="in"><div class="box-feet"><i></i><i></i></div><div class="box-flap l"></div><div class="box-flap r"></div><div class="box-body"></div><div class="box-hole"><i></i><i></i></div><div class="box-bang">!</div></div>';
      const fx = document.createElement("div");
      fx.className = "box-fx";
      yard.append(wall, me, dark, ...lights.map((l) => l.el), ...lights.map((l) => l.tower), fx);
      wrap.append(top, yard);
      ctx.root.appendChild(wrap);

      // ---------- Layout ----------
      let W = 0, H = 0, mz = 70, lr = 60, pos = { x: 0, y: 0 }, targetX = 0, holding = false, done = false, busy = false, misses = 0, now = 0;
      const startY = () => H - mz * 0.62;
      const goalY = () => H * 0.3 + mz * 0.35;
      function doorX(i) { return W * ((i + 0.5) / N); }
      function layout() {
        W = yard.clientWidth; H = yard.clientHeight;
        mz = Math.max(50, Math.min(W * 0.17, H * 0.13, 82));
        lr = Math.max(48, Math.min(W * 0.2, H * 0.15, 110));
        yard.style.setProperty("--mz", `${mz}px`);
        yard.style.setProperty("--lr", `${lr}px`);
        yard.style.setProperty("--dw", `${Math.max(46, Math.min(W / N - 16, H * 0.14, 90))}px`);
        // the lamp sits on the wall between two doors, never over one
        lights.forEach((l) => { l.tower.style.left = `${L === 1 ? W / 3 : W * (0.25 + 0.5 * l.i)}px`; });
        if (!pos.x) { pos.x = W / 2; pos.y = startY(); targetX = pos.x; }
        place();
      }
      function place() { me.style.transform = `translate(${pos.x}px, ${pos.y}px)`; }
      const upSpeed = () => H * 0.62 * 0.21 * pace * (ctx.demo ? 1.8 : 1);

      // ---------- Searchlights ----------
      let lt = 0;     // light time (s), advances with pace
      function lightAt(l, t) {
        // side to side across the yard, while drifting slowly up and down the middle: so it visits every spot
        const yTop = H * 0.3 + lr * 0.6, yBot = H - lr * 0.7;
        return { x: W / 2 + (W / 2 - lr * 0.5) * Math.sin(t * 0.6 + l.ph), y: (yTop + yBot) / 2 + (yBot - yTop) / 2 * Math.sin(t * 0.27 + l.ph * 1.7) };
      }
      function moveLights(dt) {
        lt += dt * pace;
        lights.forEach((l) => {
          const p = lightAt(l, lt); l.x = p.x; l.y = p.y;
          l.el.style.transform = `translate(${l.x}px, ${l.y}px)`;
          const tx = parseFloat(l.tower.style.left) || W / 2;
          l.lamp.style.transform = `rotate(${Math.atan2(tx - l.x, l.y - 30) * 180 / Math.PI}deg)`;
        });
      }
      const lit = (l) => Math.hypot(l.x - pos.x, l.y - pos.y) < lr * 0.62 + mz * 0.2;

      let last = 0, graceLeft = 0;
      function frame(t) {
        if (done) return;
        const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
        last = t; now += dt * 1000;
        if (!started) { ctx.raf(frame); return; }
        if (!busy) {
          moveLights(dt);
          if (holding) {
            pos.y = Math.max(goalY(), pos.y - upSpeed() * dt);
            pos.x += (targetX - pos.x) * (1 - Math.exp(-9 * dt));
          }
          me.classList.toggle("walk", holding);
          me.classList.toggle("still", !holding);
          let anyLit = false;
          lights.forEach((l) => {
            const on = lit(l);
            l.el.classList.toggle("hot", on && holding);
            if (on) anyLit = true;
            if (on && !l.wasOn && !holding) { bubble(TEXT.hmm); tone(300, 0.1, "triangle", 0.05); }
            l.wasOn = on;
          });
          if (anyLit && holding) { graceLeft -= dt * 1000; if (graceLeft <= 0) caught(); }
          else graceLeft = 260;
          if (!busy && holding && pos.y <= goalY() + 1) reach();
          place();
        }
        ctx.raf(frame);
      }
      function reach() {
        let k = 0, d = 1e9;
        doors.forEach((s, i) => { const dx = Math.abs(doorX(i) - pos.x); if (dx < d) { d = dx; k = i; } });
        busy = true; holding = false;
        me.classList.remove("walk");
        pos.x = doorX(k); place();
        const s = doors[k];
        if (s.o.right) {
          done = true;
          s.el.classList.add("right");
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
      function caught() {
        busy = true; holding = false;
        me.classList.remove("walk"); me.classList.add("caught");
        tone(1400, 0.25, "square", 0.1); tone(1400, 0.25, "square", 0.1, 0.3);
        word(TEXT.caught, "bad");
        miss();
        ctx.later(reset, 900);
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
        me.classList.remove("caught");
        me.classList.add("glide");
        pos.x = W / 2; pos.y = startY(); targetX = pos.x; place();
        // move the lights on a bit, so you don't start right under one
        lt += 1.6;
        ctx.later(() => { me.classList.remove("glide"); busy = false; }, 650);
      }

      // ---------- Input ----------
      function xIn(e) { const r = yard.getBoundingClientRect(); return Math.max(mz * 0.5, Math.min(W - mz * 0.5, e.clientX - r.left)); }
      yard.addEventListener("pointerdown", (e) => {
        if (done || ctx.ended) return;
        e.preventDefault();
        holding = true; targetX = xIn(e);
        try { yard.setPointerCapture(e.pointerId); } catch (_) {}
      });
      yard.addEventListener("pointermove", (e) => { if (holding) targetX = xIn(e); });
      const up = () => { holding = false; };
      yard.addEventListener("pointerup", up);
      yard.addEventListener("pointercancel", up);
      card.addEventListener("pointerdown", (e) => { e.stopPropagation(); e.preventDefault(); if (!done) ctx.say(R.prompt); });
      ctx.onTimeout(() => { done = true; doors.forEach((s) => s.el.classList.add(s.o.right ? "right" : "dim")); ctx.say(R.answer); });

      let bubbleAt = -1e9;
      function bubble(text) {
        if (now - bubbleAt < 1300) return;
        bubbleAt = now;
        const b = document.createElement("div");
        b.className = "box-bub";
        b.textContent = text;
        me.appendChild(b);
        ctx.later(() => b.remove(), 1200);
      }
      function word(text, cls) {
        const e = document.createElement("div");
        e.className = "box-word " + cls;
        e.textContent = text;
        fx.appendChild(e);
        ctx.later(() => e.remove(), 1000);
      }

      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(yard);
      ctx.say(R.prompt);
      const hold0 = ctx.reveal(card) || 0;
      let started = false;
      moveLights(0);
      ctx.later(() => { started = true; }, hold0);
      ctx.raf(frame);
      ctx.later(() => ctx.hint(me, { x: pos.x, y: H * 0.35 }, { small: true }), 200 + hold0);

      // Tutorial: short hops, only when no light is near the box or the stretch just above it.
      ctx.tutorial(R.target, async (f) => {
        await f.point(card, 800);
        const right = doors.findIndex((s) => s.o.right);
        // look ahead: where the box and every light will be over the next second of the hop
        const clear = () => {
          const gx = doorX(right);
          for (let k = 0; k <= 10; k++) {
            const s = k * 0.1, bx = pos.x + (gx - pos.x) * Math.min(1, s * 2), by = pos.y - upSpeed() * Math.min(s, 0.75);
            for (const l of lights) { const p = lightAt(l, lt + s * pace); if (Math.hypot(p.x - bx, p.y - by) < lr * 0.62 + mz * 0.6) return false; }
          }
          return true;
        };
        while (!done) {
          await f.until(() => done || (started && !busy && clear()), 9000);
          if (done) break;
          const h = yard.getBoundingClientRect(), r0 = ctx.root.getBoundingClientRect();
          const cx = h.left - r0.left + pos.x, cy = h.top - r0.top + pos.y;
          const gx = h.left - r0.left + doorX(right);
          await f.drag(me, { x: cx + (gx - cx) * 0.6, y: cy - H * 0.2 }, 380);
        }
      });
      return () => { done = true; ro.disconnect(); };
    },
  });
})();
