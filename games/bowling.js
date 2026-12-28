// BOWLING — a rhythm game (`choiceSteps`, 3 frames; Claude's idea, 2026-12-22, for the Sports Stadium). A bowling lane
// in perspective; at the far end a row of googly-eyed pins, each with a sign on its belly; the card shows the target.
// Your character holds the ball at the bottom: SWIPE up toward a pin to roll it (or just tap the pin). The right one:
// it smacks into the others and they all go flying (STRIKE!), then the pinsetter drops a new row with a new card.
// A wrong one: the pin hops out of the way, laughing, and your ball rolls into the gutter (GUTTER BALL!, ✕); that pin
// stays out. 3 strikes win; 2 gutter balls lose.
(function () {
  const TEXT = {
    name: { en: "Bowling" },
    icon: "🎳",
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find it on a pin."],
        ["👆", "Swipe the ball up at that pin (or just tap the pin)."],
        ["🎳", "STRIKE! All the pins go flying. Get 3 strikes to win."],
      ],
      tips: [
        "Every frame has a new card.",
        "Roll at a wrong pin and it jumps out of the way: GUTTER BALL! Two and you lose.",
        "Tap the card to hear it again.",
      ],
    } }),
    instruction: { en: "BOWL THE\nRIGHT PIN!" },
    strike: ["STRIKE!", "KA-BOOM!", "STRIKE!"], gutter: "GUTTER BALL!", haha: "HA HA!", win: "PERFECT GAME!",
  };
  const NEED = 3, MISSES = 2;
  const STRIPES = ["#e8323c", "#1e6bff", "#00b86b", "#9c4dff", "#ff8a1f"];
  const CSS = `
  .bwl { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding:4px 0 6px; }
  .bwl-top { flex:none; display:flex; align-items:center; gap:12px; min-height:60px; }
  .bwl-card { min-width:84px; padding:2px 14px; background:#fff; color:#111; border:5px solid #111; border-radius:14px; box-shadow:0 5px 0 #111; font-size:40px; line-height:1.2; text-align:center; cursor:pointer; white-space:nowrap; touch-action:manipulation; }
  .bwl-card.next { animation:bwl-next .45s cubic-bezier(.2,1.8,.4,1); }
  .bwl-pips { display:flex; flex-direction:column; gap:4px; }
  .bwl-row2 { display:flex; gap:5px; }
  .bwl-pip { width:22px; height:22px; border:3px solid #111; border-radius:50%; background:#fff; font-size:12px; line-height:1; display:flex; align-items:center; justify-content:center; }
  .bwl-pip.on { background:#ffd400; } .bwl-pip.on::after { content:"🎳"; }
  .bwl-pip.miss { background:#444; } .bwl-pip.miss::after { content:"✕"; color:#fff; font-weight:900; }
  .bwl-scene { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:linear-gradient(#2b1d4f 0 16%, #3a2a66 16%); touch-action:none; }
  .bwl-scene.shake { animation:bwl-shake .35s linear; }
  .bwl-lights { position:absolute; left:0; right:0; top:3%; height:8%; background:radial-gradient(circle, #ffd400 30%, transparent 34%) 0 0 / 30px 100% repeat-x; opacity:.9; animation:bwl-blink 1s steps(2) infinite; }
  .bwl-lane { position:absolute; left:50%; top:16%; bottom:0; width:100%; transform:translateX(-50%); background:#555; clip-path:polygon(24% 0, 76% 0, 100% 100%, 0 100%); }
  .bwl-lane::before { content:""; position:absolute; left:4%; right:4%; top:0; bottom:0; clip-path:polygon(22% 0, 78% 0, 100% 100%, 0 100%);
    background:repeating-linear-gradient(90deg, #e0a868 0 7%, #d39550 7% 7.6%), #e0a868; }
  .bwl-lane::after { content:""; position:absolute; left:47%; top:62%; width:6%; height:6%; background:repeating-linear-gradient(90deg, #8a5a2b 0 30%, transparent 30% 35%); clip-path:polygon(50% 0, 100% 100%, 0 100%); }
  .bwl-setter { position:absolute; left:18%; right:18%; top:16%; height:3%; background:#222; border:3px solid #111; z-index:3; transition:transform .3s; }
  .bwl-row { position:absolute; left:17%; right:17%; top:19%; height:var(--ph); display:flex; justify-content:space-around; align-items:flex-end; z-index:2; }
  /* a pin: white bowling-pin body, red stripes, googly eyes, a sign on its belly */
  .bwl-pin { position:relative; width:var(--pw); height:var(--ph); background:none; border:none; padding:0; cursor:pointer; touch-action:manipulation; font:inherit; }
  .bwl-pin .in { position:absolute; inset:0; transform-origin:50% 100%; }
  .bwl-pin.in .in { animation:bwl-drop .4s cubic-bezier(.2,1.5,.4,1) both; }
  .bwl-pin .head { position:absolute; left:16%; right:16%; top:0; height:38%; background:#fff; border:4px solid #111; border-radius:50%; z-index:2; }
  .bwl-pin .neck { position:absolute; left:30%; right:30%; top:30%; height:14%; background:#fff; border-left:4px solid #111; border-right:4px solid #111; z-index:1; }
  .bwl-pin .neck::before { content:""; position:absolute; left:0; right:0; top:20%; height:22%; background:var(--st); box-shadow:0 7px 0 var(--st); }
  .bwl-pin .belly { position:absolute; left:4%; right:4%; top:40%; bottom:0; background:#fff; border:4px solid #111; border-radius:50% 50% 30% 30% / 46% 46% 20% 20%; }
  .bwl-pin .eye { position:absolute; top:22%; width:30%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; }
  .bwl-pin .eye.l { left:12%; } .bwl-pin .eye.r { left:52%; width:26%; top:26%; }
  .bwl-pin .eye i { position:absolute; left:26%; top:28%; width:48%; aspect-ratio:1; background:#111; border-radius:50%; animation:bwl-goggle 1.2s ease-in-out infinite; }
  .bwl-pin .mouth { position:absolute; left:32%; top:64%; width:36%; height:14%; background:#5a0f1e; border:2px solid #111; border-radius:0 0 99px 99px; }
  .bwl-pin .plate { position:absolute; left:-6%; right:-6%; top:56%; height:32%; background:#fff; border:4px solid #111; border-radius:10px; display:flex; align-items:center; justify-content:center;
    font-size:calc(var(--pw) * .44); line-height:1; color:#111; white-space:nowrap; z-index:3; }
  .bwl-pin.hop .in { animation:bwl-hop .8s ease-in-out forwards; }
  .bwl-pin.hop .mouth { height:24%; border-radius:0 0 50% 50%; }
  .bwl-pin.out { opacity:.35; pointer-events:none; }
  .bwl-pin.right .plate { box-shadow:0 0 0 5px #fff, 0 0 0 10px #00b86b; }
  .bwl-pin.dim { opacity:.4; }
  .bwl-pin.aim .plate { box-shadow:0 0 0 4px #ffd400; }
  .bwl-me { position:absolute; left:50%; bottom:1%; z-index:5; pointer-events:none; }
  .bwl-me .ms { margin-left:calc(var(--mez) * -.5); }
  .bwl-ball { position:absolute; left:0; top:0; width:var(--bz); height:var(--bz); margin:calc(var(--bz) * -.5) 0 0 calc(var(--bz) * -.5); background:radial-gradient(circle at 35% 30%, #6fa8ff, #1e3fa8 70%);
    border:4px solid #111; border-radius:50%; z-index:6; pointer-events:none; }
  .bwl-ball::before, .bwl-ball::after { content:""; position:absolute; width:16%; height:16%; background:#111; border-radius:50%; top:24%; left:30%; }
  .bwl-ball::after { left:52%; top:30%; box-shadow:-6px 9px 0 #111; }
  .bwl-aimline { position:absolute; left:0; top:0; height:5px; margin-top:-2px; background:repeating-linear-gradient(90deg, #ffd400 0 10px, transparent 10px 18px); transform-origin:0 50%; z-index:4; pointer-events:none; display:none; }
  .bwl-fx { position:absolute; inset:0; pointer-events:none; z-index:9; }
  .bwl-word { position:absolute; left:50%; top:46%; transform:translate(-50%, -50%) rotate(-8deg); font-size:2.4rem; color:#ffd400; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:bwl-word 1s ease-out forwards; }
  .bwl-word.bad { color:#ff4d6d; }
  @keyframes bwl-next { 0% { transform:scale(.4); } 60% { transform:scale(1.25); } 100% { transform:none; } }
  @keyframes bwl-goggle { 0%, 100% { transform:translate(-16%, 0); } 50% { transform:translate(16%, -12%); } }
  @keyframes bwl-drop { from { transform:translateY(-120%); opacity:0; } }
  @keyframes bwl-hop { 0% { transform:none; } 12% { transform:scale(1.12, .82); } 40% { transform:translateY(-52%) scale(.95, 1.06); } 68% { transform:translateY(-52%) rotate(5deg); } 88% { transform:scale(1.12, .84); } 100% { transform:none; } }
  @keyframes bwl-blink { 50% { opacity:.5; } }
  @keyframes bwl-shake { 20% { transform:translate(-7px, 3px); } 40% { transform:translate(6px, -3px); } 60% { transform:translate(-5px, 2px); } 80% { transform:translate(4px, -2px); } }
  @keyframes bwl-word { from { opacity:1; transform:translate(-50%, -50%) rotate(-8deg) scale(.5); } 25% { transform:translate(-50%, -60%) rotate(-8deg) scale(1.15); }
    75% { opacity:1; } to { opacity:0; transform:translate(-50%, -110%) rotate(-8deg); } }
  @media (prefers-reduced-motion: reduce) { .bwl-word, .bwl-pin .eye i, .bwl-lights, .bwl-card.next, .bwl-scene.shake { animation:none !important; } }
  `;
  function injectCss() {
    if (document.getElementById("bwl-css")) return;
    const s = document.createElement("style"); s.id = "bwl-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  registerMicrogame({
    id: "bowling",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 15000,
    input: "drag",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { tone, sweep, noise } = ctx.sfx;
      const N = speed >= 1.75 ? 4 : 3;
      const S = ctx.choiceSteps(NEED, N, { lowercase: true });
      let C = S[0];

      const wrap = document.createElement("div");
      wrap.className = "bwl";
      wrap.innerHTML = '<div class="bwl-top"><div class="bwl-card"></div><div class="bwl-pips">' +
        `<div class="bwl-row2 hits">${'<span class="bwl-pip"></span>'.repeat(NEED)}</div><div class="bwl-row2 misses">${'<span class="bwl-pip"></span>'.repeat(MISSES)}</div></div></div>` +
        '<div class="bwl-scene"><div class="bwl-lights"></div><div class="bwl-lane"></div><div class="bwl-setter"></div><div class="bwl-row"></div><div class="bwl-aimline"></div>' +
        '<div class="bwl-me"></div><div class="bwl-ball"></div><div class="bwl-fx"></div></div>';
      ctx.root.appendChild(wrap);
      const card = wrap.querySelector(".bwl-card"), pips = wrap.querySelector(".bwl-pips"), scene = wrap.querySelector(".bwl-scene");
      window.Core.scenery(scene, [["neon", 7, 48, 11, { wide: true }], ["neonstar", 15, 29, 9, { wide: true }], ["neon", 93, 48, 11, { c: "#5cd6ff", wide: true }], ["neonstar", 85, 29, 9, { c: "#7dff9a", wide: true }]]);
      const row = wrap.querySelector(".bwl-row"), meBox = wrap.querySelector(".bwl-me"), ball = wrap.querySelector(".bwl-ball"), aimLine = wrap.querySelector(".bwl-aimline");
      const setter = wrap.querySelector(".bwl-setter"), fx = wrap.querySelector(".bwl-fx");
      const me = window.Mascot.el("var(--mez)");
      meBox.appendChild(me);

      let pins = [];
      let step = 0, misses = 0, done = false, busy = false;
      let W = 0, H = 0, home = { x: 0, y: 0 };

      function layout() {
        W = scene.clientWidth; H = scene.clientHeight;
        const pw = Math.max(56, Math.min((W * 0.66) / N - 8, H * 0.22, 120));
        scene.style.setProperty("--pw", `${pw}px`); scene.style.setProperty("--ph", `${pw * 1.6}px`);
        const mez = Math.max(56, Math.min(W * 0.18, H * 0.22, 110));
        scene.style.setProperty("--mez", `${mez}px`);
        scene.style.setProperty("--bz", `${Math.max(36, Math.min(W * 0.1, H * 0.12, 64))}px`);
        home = { x: W / 2 + mez * 0.55, y: H * 0.99 - mez * 0.45 };
        if (!busy) ball.style.transform = `translate(${home.x}px, ${home.y}px)`;
      }
      function showCard(anim) {
        card.textContent = C.cardText;
        card.style.fontSize = C.cardText.length > 2 ? `${Math.max(22, Math.min(40, 170 / C.cardText.length))}px` : "";
        if (anim) { card.classList.remove("next"); void card.offsetWidth; card.classList.add("next"); }
      }
      function deal(anim) {
        row.textContent = "";
        const order = ctx.shuffle(C.row.slice());
        const st = ctx.pick(STRIPES);
        pins = order.map((o) => {
          const el = document.createElement("button");
          el.className = "bwl-pin" + (anim ? " in" : "");
          el.style.setProperty("--st", st);
          el.setAttribute("aria-label", o.spoken);
          el.innerHTML = '<div class="in"><div class="neck"></div><div class="belly"></div><div class="head"><div class="eye l"><i></i></div><div class="eye r"><i></i></div><div class="mouth"></div></div><div class="plate"></div></div>';
          const plate = el.querySelector(".plate");
          plate.textContent = o.text;
          if (o.kind === "word") plate.style.fontSize = `calc(var(--pw) * ${Math.min(0.4, 0.85 / Math.max(2, o.text.length * 0.6))})`;
          row.appendChild(el);
          const p = { o, el, out: false };
          el.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); roll(p); });
          return p;
        });
      }
      // scene px → root px (the hint and the ghost finger work in the root)
      const toRoot = (p) => { const r = ctx.root.getBoundingClientRect(), s = scene.getBoundingClientRect(); return { x: p.x + s.left - r.left, y: p.y + s.top - r.top }; };
      function centreOf(el) { const s = scene.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 }; }

      // ---------- Swipe to aim (a tap on a pin rolls at it too) ----------
      let sw = null;
      const local = (e) => { const r = scene.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
      function aimAt(p0, p1) {
        // where does the swipe line cross the pin row? The nearest pin still standing.
        const dy = p1.y - p0.y;
        if (dy > -20) return null;
        const pinY = centreOf(row).y;
        const x = home.x + ((p1.x - p0.x) / -dy) * (home.y - pinY);
        let best = null, bd = 1e9;
        pins.forEach((p) => { if (p.out) return; const d = Math.abs(centreOf(p.el).x - x); if (d < bd) { bd = d; best = p; } });
        return best;
      }
      scene.addEventListener("pointerdown", (e) => {
        if (done || busy || ctx.ended) return;
        e.preventDefault();
        sw = { id: e.pointerId, p0: local(e) };
        try { scene.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
      });
      scene.addEventListener("pointermove", (e) => {
        if (!sw || e.pointerId !== sw.id) return;
        const p1 = local(e), t = aimAt(sw.p0, p1);
        pins.forEach((p) => p.el.classList.toggle("aim", p === t));
        if (t) {
          const c = centreOf(t.el), dx = c.x - home.x, dy = c.y - home.y;
          aimLine.style.display = "block";
          aimLine.style.width = `${Math.hypot(dx, dy) * 0.5}px`;
          aimLine.style.transform = `translate(${home.x}px, ${home.y}px) rotate(${Math.atan2(dy, dx)}rad)`;
        } else aimLine.style.display = "none";
      });
      function endSwipe(e) {
        if (!sw || e.pointerId !== sw.id) return;
        const t = aimAt(sw.p0, local(e));
        sw = null; aimLine.style.display = "none";
        pins.forEach((p) => p.el.classList.remove("aim"));
        if (t) roll(t);
      }
      scene.addEventListener("pointerup", endSwipe);
      scene.addEventListener("pointercancel", () => { sw = null; aimLine.style.display = "none"; });

      function roll(p) {
        if (done || busy || ctx.ended || p.out) return;
        busy = true;
        ctx.pauseTimer(6000); // the clock stops while it plays out (until you can tap again)
        if (p.o.kind === "pic") ctx.say(p.o.spoken);
        window.Mascot.mood(me, "heave");
        ctx.later(() => window.Mascot.mood(me, null), 300);
        const c = centreOf(p.el), to = { x: c.x, y: c.y + H * 0.05 };
        const ms = Math.max(420, 700 / Math.sqrt(speed));
        // rumble down the lane
        for (let k = 0; k < 6; k++) noise(0.08, "lowpass", 300, 200, 0.25, k * ms / 6000);
        if (p.o.right) {
          if (!reduceMotion) ball.animate([{ transform: `translate(${home.x}px, ${home.y}px) scale(1) rotate(0)` }, { transform: `translate(${to.x}px, ${to.y}px) scale(.5) rotate(720deg)` }], { duration: ms, easing: "ease-in", fill: "forwards" });
          ctx.later(() => strike(p, to), ms);
        } else {
          // the pin jumps straight up (sideways it bumped into its neighbours), the ball rolls under it and on into the gutter
          const side = c.x < W / 2 ? -1 : 1;
          ctx.later(() => { p.el.classList.add("hop"); word(TEXT.haha, true, c.y - H * 0.05); [330, 392, 330].forEach((f, i) => tone(f, 0.07, "square", 0.06, i * 0.1)); }, ms * 0.45);
          const gx = side < 0 ? W * 0.14 : W * 0.86;
          if (!reduceMotion) ball.animate([{ transform: `translate(${home.x}px, ${home.y}px) scale(1) rotate(0)` }, { transform: `translate(${to.x}px, ${to.y}px) scale(.5) rotate(720deg)`, offset: 0.8 }, { transform: `translate(${gx}px, ${to.y - H * 0.08}px) scale(.4) rotate(900deg)`, opacity: 0.3 }],
            { duration: ms * 1.3, easing: "ease-in", fill: "forwards" });
          ctx.later(() => gutter(p), ms * 1.3);
        }
      }
      function strike(p, at) {
        noise(0.35, "highpass", 1500, 600, 0.5); tone(120, 0.1, "square", 0.12);
        scene.classList.add("shake"); ctx.later(() => scene.classList.remove("shake"), 380);
        pins.forEach((q) => {
          const c = centreOf(q.el), dir = c.x < at.x ? -1 : c.x > at.x ? 1 : (Math.random() < 0.5 ? -1 : 1);
          if (!reduceMotion) q.el.querySelector(".in").animate([{ transform: "none" }, { transform: `translate(${dir * (60 + Math.random() * 120)}%, ${-80 - Math.random() * 60}%) rotate(${dir * (200 + Math.random() * 300)}deg)`, opacity: 0 }],
            { duration: 700, easing: "cubic-bezier(.2,.6,.4,1)", fill: "forwards" });
        });
        word(TEXT.strike[step % TEXT.strike.length], false, H * 0.4);
        window.Mascot.mood(me, "cheer");
        ctx.confetti(fx, at.x, at.y, { count: 40 });
        pips.querySelector(".hits").children[step].classList.add("on");
        step++;
        if (step >= NEED) { win(); return; }
        ctx.pauseTimer(1100);
        ctx.later(() => {
          if (done) return;
          // the pinsetter drops a new row; the ball comes back
          setter.style.transform = "translateY(60%)";
          ctx.later(() => { setter.style.transform = ""; }, 300);
          C = S[step];
          showCard(true);
          window.Mascot.mood(me, null);
          tone(98, 0.08, "square", 0.1); tone(98, 0.08, "square", 0.1, 0.16);
          ctx.later(() => { if (!done) ctx.say(C.prompt); }, 150);
          deal(true);
          ballHome();
        }, 800);
      }
      function gutter(p) {
        p.out = true;
        p.el.classList.add("out");
        sweep(400, 90, 0.5, "sawtooth", 0.1);
        word(TEXT.gutter, true, H * 0.45);
        window.Mascot.mood(me, "sad");
        misses++;
        pips.querySelector(".misses").children[misses - 1].classList.add("miss");
        if (misses >= MISSES) { done = true; ctx.lose(); showRight(); ctx.say(C.answer); return; }
        ctx.later(() => { window.Mascot.mood(me, null); ballHome(); ctx.pauseTimer(0); }, 500);
      }
      function ballHome() {
        ball.getAnimations().forEach((a) => a.cancel());
        ball.style.transform = `translate(${home.x}px, ${home.y}px)`;
        if (!reduceMotion) ball.animate([{ transform: `translate(${home.x + W * 0.3}px, ${home.y}px)`, opacity: 0 }, { transform: `translate(${home.x}px, ${home.y}px)`, opacity: 1 }], { duration: 300, easing: "ease-out" });
        busy = false;
      }
      function win() {
        if (done) return;
        done = true;
        [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "triangle", 0.1, i * 0.08));
        ctx.later(() => word(TEXT.win, false, H * 0.5), 500);
        ctx.confetti(fx, W / 2, H * 0.4, { count: 90 });
        ctx.say(C.answer);
        ctx.win();
      }
      function showRight() { pins.forEach((p) => { p.el.classList.remove("out", "hop"); p.el.classList.add(p.o.right ? "right" : "dim"); }); }
      function word(text, bad, y) {
        const e = document.createElement("div");
        e.className = "bwl-word" + (bad ? " bad" : "");
        e.textContent = text;
        e.style.top = `${y}px`;
        fx.appendChild(e);
        ctx.later(() => e.remove(), 1000);
      }
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); if (!done) ctx.say(C.prompt); });
      ctx.onTimeout(() => { done = true; window.Mascot.mood(me, "sad"); showRight(); ctx.say(C.answer); });
      function onKey(e) {
        const i = parseInt(e.key, 10) - 1;
        if (i >= 0 && i < pins.length) { e.preventDefault(); roll(pins[i]); }
      }
      document.addEventListener("keydown", onKey);

      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(scene);
      showCard(false);
      deal(false);
      ctx.say(C.prompt);
      ctx.reveal(card);
      ctx.later(() => ctx.hint(toRoot({ x: home.x, y: home.y - H * 0.1 }), toRoot({ x: W / 2, y: H * 0.3 })), 80);
      // Tutorial: point at the card, then swipe the ball up at the right pin.
      ctx.tutorial(S.map((s) => s.target), async (f) => {
        await f.point(card, 800);
        for (let k = 0; k < NEED && !done; k++) {
          await f.until(() => !busy && step === k, 5000);
          if (k) await f.point(card, 500);
          const p = pins.find((x) => x.o.right);
          await f.drag(() => toRoot({ x: home.x, y: home.y - 10 }), () => { const c = centreOf(p.el); return toRoot({ x: home.x + (c.x - home.x) * 0.55, y: home.y + (c.y - home.y) * 0.55 }); }, 450);
          await f.until(() => step > k || done, 3000);
          await f.step();
        }
      });
      return () => { done = true; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
