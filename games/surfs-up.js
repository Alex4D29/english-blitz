// SURF'S UP — a rhythm game (`choiceSteps`, 3 rounds; Claude's idea, 2026-12-22, for Sunny Sands). Your character sits
// on a surfboard near the beach. A SET of googly-eyed waves rolls in from the horizon, side by side, getting bigger as
// it comes, each wave with a sign on its face; the card shows the target. Tap the right wave before the set breaks:
// your character paddles over, the wave lifts it up and it flies off the top in a flip (RADICAL!), then a new card.
// Tap a wrong one: the wave grows teeth and dunks you (WIPEOUT!, ✕), the board flips up, and a new set rolls in.
// Too slow? The set just crashes on the beach (no ✕) and another comes. 3 rides win; 2 wipeouts lose.
(function () {
  const TEXT = {
    name: { en: "Surf's Up" },
    icon: "🏄",
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find it on a wave."],
        ["🌊", "The waves roll in. Tap the right one before they crash!"],
        ["🏄", "You ride it and do a flip! Ride 3 right waves to win."],
      ],
      tips: [
        "Every round has a new card.",
        "Tap a wrong wave: WIPEOUT! Two wipeouts and you lose.",
        "Too slow? The waves crash, and new ones come.",
        "Tap the card to hear it again.",
      ],
    } }),
    instruction: { en: "RIDE THE\nRIGHT WAVE!" },
    yay: ["RADICAL!", "COWABUNGA!", "WOOHOO!"], wipe: "WIPEOUT!", slow: "SPLOOSH!", win: "SURF STAR!",
  };
  const NEED = 3, MISSES = 2;
  const CSS = `
  .srf { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding:4px 0 6px; }
  .srf-top { flex:none; display:flex; align-items:center; gap:12px; min-height:60px; }
  .srf-card { min-width:84px; padding:2px 14px; background:#fff; color:#111; border:5px solid #111; border-radius:14px; box-shadow:0 5px 0 #111; font-size:40px; line-height:1.2; text-align:center; cursor:pointer; white-space:nowrap; touch-action:manipulation; }
  .srf-card.next { animation:srf-next .45s cubic-bezier(.2,1.8,.4,1); }
  .srf-pips { display:flex; flex-direction:column; gap:4px; }
  .srf-row2 { display:flex; gap:5px; }
  .srf-pip { width:22px; height:22px; border:3px solid #111; border-radius:50%; background:#fff; font-size:12px; line-height:1; display:flex; align-items:center; justify-content:center; }
  .srf-pip.on { background:#5ec8ff; } .srf-pip.on::after { content:"🏄"; }
  .srf-pip.miss { background:#444; } .srf-pip.miss::after { content:"✕"; color:#fff; font-weight:900; }
  .srf-scene { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:linear-gradient(#ffd27a 0, #ffb3c7 20%, #1fa3d8 20%, #0b7fc0 91%, #ffe3a1 91%); }
  .srf-scene.shake { animation:srf-shake .35s linear; }
  .srf-sun { position:absolute; left:50%; top:20%; width:90px; height:45px; margin-left:-45px; background:#ffd400; border:4px solid #111; border-bottom:none; border-radius:90px 90px 0 0; transform:translateY(-100%); }
  .srf-shine { position:absolute; left:50%; top:21%; width:2px; height:2px; }
  .srf-shine i { position:absolute; left:-20px; width:40px; height:4px; background:rgba(255,255,255,.6); border-radius:2px; }
  .srf-sand { position:absolute; left:0; right:0; bottom:0; height:9%; z-index:4; background:#ffe3a1; border-top:4px solid #111; }
  .srf-sand::before { content:""; position:absolute; left:0; right:0; top:-14px; height:12px; background:radial-gradient(circle at 10px 12px, #fff 9px, transparent 10px) 0 0 / 20px 12px repeat-x; }
  /* a wave: a blue hump with a white curl, googly eyes, a sign on its face */
  .srf-wave { position:absolute; left:0; top:0; width:var(--ww); height:calc(var(--ww) * .9); margin:calc(var(--ww) * -.9) 0 0 calc(var(--ww) * -.5); background:none; border:none; padding:0; cursor:pointer;
    touch-action:manipulation; font:inherit; transform-origin:50% 100%; }
  .srf-wave .hump { position:absolute; left:0; right:0; top:14%; bottom:0; background:linear-gradient(#5fd0ff, #1e8fd6); border:5px solid #111; border-bottom:none; border-radius:60% 50% 0 0 / 90% 80% 0 0; }
  .srf-wave .curl { position:absolute; left:4%; top:0; width:46%; height:40%; background:#fff; border:5px solid #111; border-radius:50% 60% 10% 50%; z-index:2; }
  .srf-wave .curl::after { content:""; position:absolute; left:30%; top:30%; width:42%; height:46%; background:#5fd0ff; border:4px solid #111; border-radius:50%; }
  .srf-wave .eye { position:absolute; top:22%; width:18%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; z-index:3; }
  .srf-wave .eye.l { left:52%; } .srf-wave .eye.r { left:72%; width:15%; top:25%; }
  .srf-wave .eye i { position:absolute; left:26%; top:28%; width:48%; aspect-ratio:1; background:#111; border-radius:50%; animation:srf-goggle 1.2s ease-in-out infinite; }
  .srf-wave .mouth { position:absolute; left:58%; top:42%; width:26%; height:8%; background:#5a0f1e; border:3px solid #111; border-radius:0 0 99px 99px; z-index:3; }
  .srf-wave .teeth { display:none; position:absolute; left:50%; top:40%; width:40%; height:16%; background:repeating-linear-gradient(90deg, #fff 0 10px, #111 10px 12px); border:3px solid #111; border-radius:4px 4px 30px 30px; z-index:3; }
  .srf-wave .plate { position:absolute; left:12%; right:12%; bottom:8%; height:38%; background:#fff; border:4px solid #111; border-radius:12px; display:flex; align-items:center; justify-content:center;
    font-size:calc(var(--ww) * .26); line-height:1; color:#111; white-space:nowrap; z-index:3; }
  .srf-wave.mean .hump { background:linear-gradient(#3d6fb0, #16407a); }
  .srf-wave.mean .teeth { display:block; } .srf-wave.mean .mouth { display:none; }
  .srf-wave.mean .eye i { background:#c00; }
  .srf-wave.right .plate { box-shadow:0 0 0 5px #fff, 0 0 0 10px #00b86b; }
  .srf-wave.dim { opacity:.4; }
  .srf-me { position:absolute; left:0; top:0; z-index:5; pointer-events:none; }
  .srf-me .ms { margin:calc(var(--mez) * -1.05) 0 0 calc(var(--mez) * -.5); }
  .srf-board { position:absolute; left:calc(var(--mez) * -.75); top:calc(var(--mez) * -.12); width:calc(var(--mez) * 1.5); height:calc(var(--mez) * .22); background:linear-gradient(90deg, #ff4d6d 0 45%, #fff 45% 55%, #ff4d6d 55%);
    border:4px solid #111; border-radius:50%; }
  .srf-bob { position:absolute; left:0; top:0; animation:srf-bob 1.2s ease-in-out infinite alternate; }
  .srf-me.flip .srf-bob { animation:srf-flip .7s ease-in-out; }
  .srf-me.dunk .srf-bob { animation:srf-dunk .9s ease-in-out; }
  .srf-spray { position:absolute; width:14px; height:14px; margin:-7px 0 0 -7px; background:#fff; border:3px solid #111; border-radius:50%; z-index:6; }
  .srf-fx { position:absolute; inset:0; pointer-events:none; z-index:9; }
  .srf-word { position:absolute; left:50%; top:30%; transform:translate(-50%, -50%) rotate(-8deg); font-size:2.3rem; color:#ffd400; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:srf-word 1s ease-out forwards; }
  .srf-word.bad { color:#5ec8ff; }
  @keyframes srf-next { 0% { transform:scale(.4); } 60% { transform:scale(1.25); } 100% { transform:none; } }
  @keyframes srf-goggle { 0%, 100% { transform:translate(-16%, 0); } 50% { transform:translate(16%, -12%); } }
  @keyframes srf-bob { from { transform:translateY(-3px) rotate(-3deg); } to { transform:translateY(4px) rotate(3deg); } }
  @keyframes srf-flip { 0% { transform:none; } 50% { transform:translateY(-140%) rotate(180deg); } 100% { transform:rotate(360deg); } }
  @keyframes srf-dunk { 0% { transform:none; } 30% { transform:translateY(30%) rotate(-120deg); opacity:.3; } 70% { transform:translateY(20%) rotate(-300deg); opacity:.3; } 100% { transform:rotate(-360deg); } }
  @keyframes srf-shake { 20% { transform:translate(-7px, 3px); } 40% { transform:translate(6px, -3px); } 60% { transform:translate(-5px, 2px); } 80% { transform:translate(4px, -2px); } }
  @keyframes srf-word { from { opacity:1; transform:translate(-50%, -50%) rotate(-8deg) scale(.5); } 25% { transform:translate(-50%, -60%) rotate(-8deg) scale(1.15); }
    75% { opacity:1; } to { opacity:0; transform:translate(-50%, -110%) rotate(-8deg); } }
  @media (prefers-reduced-motion: reduce) { .srf-word, .srf-wave .eye i, .srf-bob, .srf-card.next, .srf-scene.shake { animation:none !important; } }
  `;
  function injectCss() {
    if (document.getElementById("srf-css")) return;
    const s = document.createElement("style"); s.id = "srf-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  registerMicrogame({
    id: "surfs-up",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 15000,
    input: "tap",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { tone, sweep, noise } = ctx.sfx;
      const N = speed >= 1.75 ? 4 : 3;
      const S = ctx.choiceSteps(NEED, N, { lowercase: true });
      let C = S[0];
      const SET_MS = 4200 / Math.sqrt(speed); // horizon to beach

      const wrap = document.createElement("div");
      wrap.className = "srf";
      wrap.innerHTML = '<div class="srf-top"><div class="srf-card"></div><div class="srf-pips">' +
        `<div class="srf-row2 hits">${'<span class="srf-pip"></span>'.repeat(NEED)}</div><div class="srf-row2 misses">${'<span class="srf-pip"></span>'.repeat(MISSES)}</div></div></div>` +
        '<div class="srf-scene"><div class="srf-sun"></div><div class="srf-shine"><i style="top:6px"></i><i style="top:16px;left:-30px;width:60px"></i><i style="top:28px;left:-14px;width:28px"></i></div>' +
        '<div class="srf-sets"></div><div class="srf-me"><div class="srf-bob"><div class="srf-board"></div></div></div><div class="srf-sand"></div><div class="srf-fx"></div></div>';
      ctx.root.appendChild(wrap);
      const card = wrap.querySelector(".srf-card"), pips = wrap.querySelector(".srf-pips"), scene = wrap.querySelector(".srf-scene");
      window.Core.scenery(scene, [["cloud", 14, 10, 18, { o: 0.8 }], ["cloud", 88, 12, 14, { o: 0.8 }], ["island", 20, 21, 24], ["sail", 80, 23, 11]]);
      const sets = wrap.querySelector(".srf-sets"), meBox = wrap.querySelector(".srf-me"), bob = wrap.querySelector(".srf-bob"), fx = wrap.querySelector(".srf-fx");
      const me = window.Mascot.el("var(--mez)");
      bob.appendChild(me);

      let waves = [];
      let step = 0, misses = 0, done = false, busy = false, p = 0, rolling = false;
      let W = 0, H = 0, meX = 0;
      const horizon = () => H * 0.2, line = () => H * 0.8;
      const laneX = (i) => W * ((i + 0.5) / N);

      function layout() {
        W = scene.clientWidth; H = scene.clientHeight;
        scene.style.setProperty("--ww", `${Math.max(80, Math.min(W / N - 10, H * 0.42, 190))}px`);
        scene.style.setProperty("--mez", `${Math.max(46, Math.min(W * 0.14, H * 0.16, 80))}px`);
        if (!meX) meX = W / 2;
        placeMe();
        placeWaves();
      }
      const placeMe = () => { meBox.style.transform = `translate(${meX}px, ${H * 0.84}px)`; };
      function placeWaves() {
        const y = horizon() + (line() - horizon()) * p, sc = 0.46 + 0.54 * p;
        waves.forEach((w, i) => {
          if (w.fixed) return;
          const x = W / 2 + (laneX(i) - W / 2) * (0.45 + 0.55 * p);
          w.x = x; w.y = y;
          w.el.style.transform = `translate(${x}px, ${y}px) scale(${sc})`;
        });
      }
      function showCard(anim) {
        card.textContent = C.cardText;
        card.style.fontSize = C.cardText.length > 2 ? `${Math.max(22, Math.min(40, 170 / C.cardText.length))}px` : "";
        if (anim) { card.classList.remove("next"); void card.offsetWidth; card.classList.add("next"); }
      }
      function newSet() {
        sets.textContent = "";
        const order = ctx.shuffle(C.row.slice());
        waves = order.map((o, i) => {
          const el = document.createElement("button");
          el.className = "srf-wave";
          el.setAttribute("aria-label", o.spoken);
          el.innerHTML = '<div class="hump"></div><div class="curl"></div><div class="eye l"><i></i></div><div class="eye r"><i></i></div><div class="mouth"></div><div class="teeth"></div><div class="plate"></div>';
          const plate = el.querySelector(".plate");
          plate.textContent = o.text;
          if (o.kind === "word") plate.style.fontSize = `calc(var(--ww) * ${Math.min(0.24, 0.65 / Math.max(2, o.text.length * 0.6))})`;
          sets.appendChild(el);
          const w = { o, el, gone: false };
          el.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(w); });
          return w;
        });
        p = 0; rolling = true; busy = false;
        placeWaves();
        sweep(120, 260, 0.8, "sine", 0.05);
      }
      let last = 0;
      function roll(t) {
        const dt = last ? Math.min(50, t - last) : 16; last = t;
        if (rolling && !done) {
          p = Math.min(1, p + dt / SET_MS);
          placeWaves();
          if (p >= 1) crash();
        }
        ctx.raf(roll);
      }
      // too slow: the whole set crashes on the beach and another one comes
      function crash() {
        rolling = false; busy = true;
        ctx.pauseTimer(6000); // the clock stops while it plays out (until you can tap again)
        noise(0.6, "lowpass", 1000, 150, 0.45);
        waves.forEach((w) => { if (!reduceMotion) w.el.animate([{ opacity: 1 }, { opacity: 0, transform: `translate(${w.x}px, ${w.y + H * 0.1}px) scale(1.1, .3)` }], { duration: 400, fill: "forwards" }); });
        spray(meX, H * 0.8, 12);
        word(TEXT.slow, true);
        ctx.later(() => { if (!done) { ctx.pauseTimer(0); newSet(); } }, 600);
      }

      function tap(w) {
        if (done || busy || ctx.ended || w.gone || !rolling) return;
        busy = true; rolling = false;
        ctx.pauseTimer(6000); // the clock stops while it plays out (until you can tap again)
        if (w.o.kind === "pic") ctx.say(w.o.spoken);
        // paddle over to it
        const from = meX; meX = w.x;
        if (!reduceMotion) meBox.animate([{ transform: `translate(${from}px, ${H * 0.86}px)` }, { transform: `translate(${meX}px, ${H * 0.84}px)` }], { duration: 300, easing: "ease-out" });
        placeMe();
        [0, 0.1, 0.2].forEach((d) => noise(0.06, "bandpass", 900, 1400, 0.15, d));
        // the wave rushes in to meet you
        w.fixed = true;
        const sc = 0.46 + 0.54 * p, y1 = H * 0.9;
        if (!reduceMotion) w.el.animate([{ transform: `translate(${w.x}px, ${w.y}px) scale(${sc})` }, { transform: `translate(${meX}px, ${y1}px) scale(1)` }], { duration: 380, easing: "ease-in", fill: "forwards" });
        waves.forEach((o) => { if (o !== w) o.el.classList.add("dim"); });
        ctx.later(() => (w.o.right ? ride(w) : wipe(w)), 380);
      }
      function ride(w) {
        meBox.classList.add("flip");
        sweep(400, 1200, 0.5, "triangle", 0.08);
        spray(meX, H * 0.8, 10);
        ctx.later(() => meBox.classList.remove("flip"), 720);
        word(TEXT.yay[step % TEXT.yay.length], false);
        ctx.confetti(fx, meX, H * 0.5, { count: 30 });
        pips.querySelector(".hits").children[step].classList.add("on");
        step++;
        if (!reduceMotion) w.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 300, fill: "forwards" });
        if (step >= NEED) { win(); return; }
        ctx.later(() => {
          if (done) return;
          C = S[step];
          showCard(true);
          tone(98, 0.08, "square", 0.1); tone(98, 0.08, "square", 0.1, 0.16);
          ctx.later(() => { if (!done) ctx.say(C.prompt); }, 150);
          ctx.pauseTimer(700);
          newSet();
        }, 900);
      }
      function wipe(w) {
        w.el.classList.add("mean");
        sweep(200, 60, 0.4, "sawtooth", 0.12);
        ctx.later(() => {
          meBox.classList.add("dunk");
          window.Mascot.mood(me, "sad");
          noise(0.7, "lowpass", 1200, 120, 0.55);
          spray(meX, H * 0.82, 16);
          scene.classList.add("shake"); ctx.later(() => scene.classList.remove("shake"), 380);
          word(TEXT.wipe, true);
          if (!reduceMotion) w.el.animate([{ opacity: 1 }, { opacity: 0, transform: `translate(${meX}px, ${H}px) scale(1.2, .3)` }], { duration: 500, fill: "forwards" });
          misses++;
          pips.querySelector(".misses").children[misses - 1].classList.add("miss");
          if (misses >= MISSES) { done = true; ctx.lose(); ctx.say(C.answer); return; }
          ctx.later(() => { meBox.classList.remove("dunk"); window.Mascot.mood(me, null); if (!done) { ctx.pauseTimer(0); newSet(); } }, 950);
        }, 250);
      }
      function spray(x, y, n) {
        for (let k = 0; k < n && !reduceMotion; k++) {
          const d = document.createElement("div"); d.className = "srf-spray";
          d.style.left = `${x}px`; d.style.top = `${y}px`;
          fx.appendChild(d);
          const a = Math.PI + (k / (n - 1)) * Math.PI;
          d.animate([{ transform: "translate(0,0)" }, { transform: `translate(${Math.cos(a) * 90}px, ${Math.sin(a) * 90}px) scale(.4)`, opacity: 0 }], { duration: 600, fill: "forwards" });
          ctx.later(() => d.remove(), 620);
        }
      }
      function win() {
        if (done) return;
        done = true;
        [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "triangle", 0.1, i * 0.08));
        ctx.later(() => word(TEXT.win, false), 500);
        ctx.confetti(fx, meX, H * 0.6, { count: 90 });
        ctx.say(C.answer);
        ctx.win();
      }
      function showRight() {
        waves.forEach((w) => { w.el.classList.toggle("right", w.o.right); w.el.classList.toggle("dim", !w.o.right); w.el.getAnimations().forEach((a) => a.cancel()); });
      }
      function word(text, bad) {
        const e = document.createElement("div");
        e.className = "srf-word" + (bad ? " bad" : "");
        e.textContent = text;
        fx.appendChild(e);
        ctx.later(() => e.remove(), 1000);
      }
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); if (!done) ctx.say(C.prompt); });
      ctx.onTimeout(() => { done = true; rolling = false; window.Mascot.mood(me, "sad"); showRight(); ctx.say(C.answer); });
      function onKey(e) {
        const i = parseInt(e.key, 10) - 1;
        if (i >= 0 && i < waves.length) { e.preventDefault(); tap(waves[i]); }
      }
      document.addEventListener("keydown", onKey);

      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(scene);
      showCard(false);
      newSet();
      rolling = false; // (the set waits for the card reveal)
      ctx.later(() => { if (!done) rolling = true; }, 300 + ctx.reveal(card));
      ctx.raf(roll);
      ctx.say(C.prompt);
      // Tutorial: point at the card, then tap the right wave while it rolls in.
      ctx.tutorial(S.map((s) => s.target), async (f) => {
        await f.point(card, 800);
        for (let k = 0; k < NEED && !done; k++) {
          await f.until(() => !busy && rolling && step === k && p > 0.15, 6000);
          if (k) await f.point(card, 400);
          const w = waves.find((x) => x.o.right);
          await f.tap(w.el);
          await f.until(() => step > k || done, 3000);
          await f.step();
        }
      });
      return () => { done = true; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
