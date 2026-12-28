// BOX SNEAK — a Statue cousin. You hide in a cardboard box (googly eyes peeking out of the handle hole, little feet
// pop out when it walks) and sneak RIGHT across a night yard toward 3 warehouse doors (4 from 1.75×) stacked down the right wall, each with an
// answer; the card shows the target. HOLD to sneak (slide up/down to steer), LET GO to stop. Two searchlights sweep up
// and down the yard, one on the left half and one on the right: moving while it's on you = CAUGHT! (back to the start, ✕). Stand still in the light and it's "just a box…"
// and moves on. A wrong door (EW!) is also a ✕. 3 ✕ lose.
(function () {
  const TEXT = {
    name: { en: "Box Sneak" },
    icon: "📦",
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find it on a door."],
        ["👆", "Hold your finger down to sneak in your box. Slide up or down to steer."],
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
  // The yard (2026-12-28): moonlit, with things along its edges (real crates, barrels, a puddle, a cat asleep); it used to be nearly all black
  const YARD = `<svg class="box-scene" viewBox="0 0 620 640" preserveAspectRatio="xMinYMid slice" aria-hidden="true"><rect width="620" height="640" fill="#5d7f86"/><g fill="#527279"><path d="M0 0 H155 V160 H0 Z M310 0 H465 V160 H310 Z M155 160 H310 V320 H155 Z M465 160 H620 V320 H465 Z M0 320 H155 V480 H0 Z M310 320 H465 V480 H310 Z M155 480 H310 V640 H155 Z M465 480 H620 V640 H465 Z"/></g>
    <g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M120 470 l24 18 l-8 20 l22 16 M430 110 l-20 14 l10 18" fill="none" stroke="#3f5a60"/><path d="M330 330 Q380 304 436 326 Q476 346 430 364 Q370 380 326 360 Q304 344 330 330 Z" fill="#8fc7e8"/><path d="M356 340 h36" stroke="#fff"/>
    <g fill="#c99a5c"><path d="M20 24 H104 V104 H20 Z M110 46 H168 V104 H110 Z"/><path d="M516 540 H600 V622 H516 Z"/></g><path d="M20 24 L104 104 M104 24 L20 104 M110 75 H168 M516 540 L600 622 M600 540 L516 622" fill="none"/>
    <g fill="#d9643a"><path d="M430 566 Q458 554 486 566 V622 Q458 634 430 622 Z"/><path d="M26 550 Q56 538 86 550 V618 Q56 630 26 618 Z" fill="#3f8fd9"/></g><path d="M430 586 Q458 598 486 586 M26 574 Q56 586 86 574" fill="none"/>
    <g><path d="M108 612 Q104 576 146 578 Q196 576 192 612 Z" fill="#ff9a3c"/><path d="M192 606 Q222 604 206 582" fill="none" stroke-width="12"/><path d="M192 606 Q222 604 206 582" fill="none" stroke="#ff9a3c" stroke-width="5"/><path d="M96 578 L98 556 L112 566 H128 L142 556 L144 582 Q144 606 120 606 Q96 606 96 578 Z" fill="#ff9a3c"/><path d="M106 584 q5 5 10 0 M124 584 q5 5 10 0" fill="none" stroke-width="3"/><path d="M160 580 v14 M174 582 v14" stroke-width="3"/></g></g></svg>`;
  const CSS = `
  .box-scene { position:absolute; left:0; top:0; width:78%; height:100%; }
  .box-wall { border-left:6px solid #111; box-sizing:border-box; }
  .box { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding:4px 0 6px; touch-action:none; user-select:none; }
  .box-top { flex:none; display:flex; align-items:center; gap:12px; min-height:60px; }
  .box-card { min-width:84px; padding:2px 14px; background:#fff; color:#111; border:5px solid #111; border-radius:14px; box-shadow:0 5px 0 #111; font-size:40px; line-height:1.2; text-align:center; cursor:pointer; white-space:nowrap; }
  .box-pips { display:flex; gap:5px; }
  .box-pip { width:22px; height:22px; border:3px solid #111; border-radius:50%; background:#fff; }
  .box-pip.miss { background:#444; display:flex; align-items:center; justify-content:center; } .box-pip.miss::after { content:"✕"; color:#fff; font-weight:900; font-size:12px; }
  .box-yard { position:relative; flex:1; min-height:0; width:100%; max-width:800px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:linear-gradient(90deg, #5d7f86 0 78%, #a5566a 78% 100%); }
  .box-wall { position:absolute; right:0; top:0; bottom:0; width:22%; z-index:6; display:flex; flex-direction:column; justify-content:space-around; align-items:flex-start;
    background:repeating-linear-gradient(0deg, transparent 0 36px, rgba(0,0,0,.18) 36px 39px); }
  .box-door { width:92%; height:var(--dw); background:repeating-linear-gradient(0deg, #e0a64a 0 13px, #a87224 13px 16px); border:5px solid #111; border-left:none; border-radius:0 8px 8px 0;
    display:flex; align-items:center; justify-content:center; transition:transform .3s; }
  .box-door b { background:#fff; color:#111; border:4px solid #111; border-radius:12px; padding:0 6px; min-width:60%; text-align:center; font-size:calc(var(--dw) * .45); line-height:1.15; white-space:nowrap; max-width:96%; overflow:hidden; }
  .box-door.right b { background:#7dff9a; } .box-door.right { transform:scaleX(.15); transform-origin:100% 50%; }
  .box-door.bad b { background:#ff8a99; }
  .box-door.dim { opacity:.45; }
  .box-dark { position:absolute; inset:0; z-index:5; pointer-events:none; background:rgba(14,20,70,.42); }
  .box-light { position:absolute; left:0; top:0; width:calc(var(--lr) * 2); height:calc(var(--lr) * 2); margin:calc(var(--lr) * -1) 0 0 calc(var(--lr) * -1); border-radius:50%; z-index:7; pointer-events:none;
    background:radial-gradient(circle, rgba(255,250,200,.75) 0 55%, rgba(255,240,150,.35) 72%, transparent 74%); mix-blend-mode:screen; }
  .box-light.hot { background:radial-gradient(circle, rgba(255,120,110,.6) 0 55%, rgba(255,80,80,.25) 72%, transparent 74%); }
  .box-tower { position:absolute; top:4px; width:46px; height:40px; margin-left:-23px; scale:var(--ts); transform-origin:50% 0; z-index:8; pointer-events:none; }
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
      const L = 2;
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
      yard.innerHTML = YARD;
      yard.append(wall, me, dark, ...lights.map((l) => l.el), ...lights.map((l) => l.tower), fx);
      wrap.append(top, yard);
      ctx.root.appendChild(wrap);

      // ---------- Layout ----------
      let W = 0, H = 0, mz = 70, lr = 60, pos = { x: 0, y: 0 }, targetY = 0, holding = false, done = false, busy = false, misses = 0, now = 0;
      const startX = () => mz * 0.62;
      const goalX = () => W * 0.78 - mz * 0.35;
      function doorY(i) { return H * ((i + 0.5) / N); }
      const laneX = (i) => W * (i === 0 ? 0.28 : 0.56);    // where each searchlight sweeps up and down
      function layout() {
        W = yard.clientWidth; H = yard.clientHeight;
        mz = Math.max(54, Math.min(W * 0.18, H * 0.16, 108));
        yard.style.setProperty("--ts", Math.max(1, Math.min(1.5, H / 420)));
        lr = Math.max(48, Math.min(W * 0.2, H * 0.15, 110));
        yard.style.setProperty("--mz", `${mz}px`);
        yard.style.setProperty("--lr", `${lr}px`);
        yard.style.setProperty("--dw", `${Math.max(46, Math.min(H / N - 20, W * 0.2, 124))}px`);
        if (doors.some((d) => d.o.kind === "word")) {   // words: one size for every door, measured to fit
          const fs = Math.min(H / N * 0.4, 44, (doors[0].el.clientWidth * 0.96 - 26) / Math.max(...doors.map((d) => window.Core.textW(d.o.text, d.el))));
          doors.forEach((d) => { d.el.firstChild.style.fontSize = `${fs}px`; });
        }
        // the lamp sits on the wall between two doors, never over one
        lights.forEach((l) => { l.tower.style.left = `${laneX(l.i)}px`; });
        if (!pos.x) { pos.x = startX(); pos.y = H / 2; targetY = pos.y; }
        place();
      }
      function place() { me.style.transform = `translate(${pos.x}px, ${pos.y}px)`; }
      const upSpeed = () => (goalX() - startX()) * 0.21 * pace * (ctx.demo ? 1.8 : 1);

      // ---------- Searchlights ----------
      let lt = 0;     // light time (s), advances with pace
      function lightAt(l, t) {
        // up and down its own lane (left half / right half), with a small side-to-side wobble; the two at different speeds
        const yTop = lr * 0.5, yBot = H - lr * 0.5;
        const sp = l.i === 0 ? 0.5 : 0.4;
        return { x: laneX(l.i) + lr * 0.25 * Math.sin(t * 1.3 + l.ph), y: (yTop + yBot) / 2 + (yBot - yTop) / 2 * Math.sin(t * sp + l.ph) };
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
            pos.x = Math.min(goalX(), pos.x + upSpeed() * dt);
            pos.y += (targetY - pos.y) * (1 - Math.exp(-9 * dt));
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
          if (!busy && holding && pos.x >= goalX() - 1) reach();
          place();
        }
        ctx.raf(frame);
      }
      function reach() {
        let k = 0, d = 1e9;
        doors.forEach((s, i) => { const dy = Math.abs(doorY(i) - pos.y); if (dy < d) { d = dy; k = i; } });
        busy = true; ctx.pauseTimer(6000); holding = false;
        me.classList.remove("walk");
        pos.y = doorY(k); place();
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
        busy = true; ctx.pauseTimer(6000); holding = false;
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
        pos.x = startX(); pos.y = H / 2; targetY = pos.y; place();
        // move the lights on a bit, so you don't start right under one
        lt += 1.6;
        ctx.later(() => { me.classList.remove("glide"); busy = false; ctx.pauseTimer(0); }, 650);
      }

      // ---------- Input ----------
      function yIn(e) { const r = yard.getBoundingClientRect(); return Math.max(mz * 0.5, Math.min(H - mz * 0.5, e.clientY - r.top)); }
      yard.addEventListener("pointerdown", (e) => {
        if (done || ctx.ended) return;
        e.preventDefault();
        holding = true; targetY = yIn(e);
        try { yard.setPointerCapture(e.pointerId); } catch (_) {}
      });
      yard.addEventListener("pointermove", (e) => { if (holding) targetY = yIn(e); });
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
      ctx.later(() => ctx.hint(me, { x: W * 0.6, y: pos.y }, { small: true }), 200 + hold0);

      // Tutorial: short hops, only when no light is near the box or the stretch just above it.
      ctx.tutorial(R.target, async (f) => {
        await f.point(card, 800);
        const right = doors.findIndex((s) => s.o.right);
        // look ahead: where the box and every light will be over the next second of the hop
        const clear = () => {
          const gy = doorY(right);
          for (let k = 0; k <= 15; k++) {
            const s = k * 0.1, by = pos.y + (gy - pos.y) * Math.min(1, s * 2), bx = pos.x + upSpeed() * Math.min(s, 0.9);
            for (const l of lights) { const p = lightAt(l, lt + s * pace); if (Math.hypot(p.x - bx, p.y - by) < lr * 0.62 + mz * 0.6) return false; }
          }
          return true;
        };
        while (!done) {
          await f.until(() => done || (started && !busy && clear()), 9000);
          if (done) break;
          const h = yard.getBoundingClientRect(), r0 = ctx.root.getBoundingClientRect();
          const cx = h.left - r0.left + pos.x, cy = h.top - r0.top + pos.y;
          const gy = h.top - r0.top + doorY(right);
          await f.drag(me, { x: cx + W * 0.2, y: cy + (gy - cy) * 0.6 }, 380);
        }
      });
      return () => { done = true; ro.disconnect(); };
    },
  });
})();
