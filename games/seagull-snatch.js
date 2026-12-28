// SEAGULL SNATCH — a rhythm game (`choiceSteps`, 3 rounds; Claude's idea, 2026-12-22, for Sunny Sands). YOU are a
// greedy googly-eyed seagull hovering over a beach. Sunbathers snooze on striped towels (Zzz), each with a snack on a
// plate beside them, and each snack has a sign; the card shows the target. Tap a snack: the gull SWOOPS down and
// snatches it. The right one: it flies back up and gulps it (MINE!), its belly gets fatter, the sunbather wakes up
// (HEY!), and new snacks. A wrong one: the sunbather wakes and BONKS the gull with a flip-flop (stars, ✕), and the
// gull drops it and flutters back up dizzy. 3 snacks win; 2 bonks lose.
(function () {
  const TEXT = {
    name: { en: "Seagull Snatch" },
    icon: "🐦",
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find it on a snack."],
        ["👆", "Tap that snack. You're the seagull: swoop down and grab it!"],
        ["🐦", "MINE! Grab 3 right snacks to win."],
      ],
      tips: [
        "Every round has a new card.",
        "Grab a wrong snack and the sunbather wakes up: BONK! Two bonks and you lose.",
        "Tap the card to hear it again.",
      ],
    } }),
    instruction: { en: "SNATCH THE\nRIGHT SNACK!" },
    mine: ["MINE!", "GULP!", "YOINK!"], hey: "HEY!", bonk: "BONK!", win: "FULL TUMMY!",
  };
  const NEED = 3, MISSES = 2, BEAT_MS = 800;
  const TOWELS = [["#ff4d6d", "#fff"], ["#1e6bff", "#ffd400"], ["#00b86b", "#fff"], ["#9c4dff", "#ff9ad5"], ["#ff8a1f", "#fff3c4"]];
  const SKIN = ["#f2c79a", "#c68a5a", "#8a5a3b", "#ffd9b8", "#e0a878"];
  const CSS = `
  .sgl { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding:4px 0 6px; }
  .sgl-top { flex:none; display:flex; align-items:center; gap:12px; min-height:60px; }
  .sgl-card { min-width:84px; padding:2px 14px; background:#fff; color:#111; border:5px solid #111; border-radius:14px; box-shadow:0 5px 0 #111; font-size:40px; line-height:1.2; text-align:center; cursor:pointer; white-space:nowrap; touch-action:manipulation; }
  .sgl-card.next { animation:sgl-next .45s cubic-bezier(.2,1.8,.4,1); }
  .sgl-pips { display:flex; flex-direction:column; gap:4px; }
  .sgl-row2 { display:flex; gap:5px; }
  .sgl-pip { width:22px; height:22px; border:3px solid #111; border-radius:50%; background:#fff; font-size:12px; line-height:1; display:flex; align-items:center; justify-content:center; }
  .sgl-pip.on { background:#ffd400; } .sgl-pip.on::after { content:"🍟"; }
  .sgl-pip.miss { background:#444; } .sgl-pip.miss::after { content:"✕"; color:#fff; font-weight:900; }
  .sgl-scene { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:linear-gradient(#8fe0ff 0 22%, #2fa8e0 22% 34%, #ffe3a1 34%); }
  .sgl-scene.shake { animation:sgl-shake .35s linear; }
  .sgl-cloud { position:absolute; top:4%; width:70px; height:22px; background:#fff; border-radius:20px; opacity:.9; }
  .sgl-cloud::before { content:""; position:absolute; left:16px; top:-12px; width:34px; height:28px; background:#fff; border-radius:50%; }
  .sgl-foam { position:absolute; left:0; right:0; top:33%; height:10px; background:radial-gradient(circle at 10px -2px, transparent 9px, #fff 10px) 0 0 / 20px 10px repeat-x; animation:sgl-wave 2s linear infinite; }
  .sgl-row { position:absolute; left:2%; right:2%; top:40%; bottom:3%; display:flex; justify-content:space-around; align-items:stretch; }
  /* a towel with a sunbather (head at the top) and a snack on a plate at the bottom */
  .sgl-spot { position:relative; width:var(--tw); }
  .sgl-towel { position:absolute; inset:0 6% 0 6%; background:repeating-linear-gradient(0deg, var(--t1) 0 16px, var(--t2) 16px 32px); border:4px solid #111; border-radius:8px; }
  .sgl-dude { position:absolute; left:16%; right:16%; top:3%; height:46%; }
  .sgl-dude .bod { position:absolute; left:14%; right:14%; top:34%; bottom:0; background:var(--sk); border:4px solid #111; border-radius:40% 40% 30% 30%; }
  .sgl-dude .bod::after { content:""; position:absolute; left:-4%; right:-4%; bottom:8%; height:30%; background:var(--t1); border:3px solid #111; border-radius:6px; filter:brightness(.8); }
  .sgl-dude .head { position:absolute; left:20%; right:20%; top:0; aspect-ratio:1; background:var(--sk); border:4px solid #111; border-radius:50%; z-index:2; }
  .sgl-dude .shades { position:absolute; left:4%; right:4%; top:32%; height:28%; display:flex; gap:6%; z-index:3; }
  .sgl-dude .shades i { flex:1; background:#111; border-radius:30% 30% 50% 50%; }
  .sgl-dude .eye { display:none; position:absolute; top:26%; width:34%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; z-index:3; }
  .sgl-dude .eye.l { left:10%; } .sgl-dude .eye.r { left:54%; width:30%; }
  .sgl-dude .eye b { position:absolute; left:28%; top:28%; width:46%; aspect-ratio:1; background:#111; border-radius:50%; }
  .sgl-dude .mouth { position:absolute; left:34%; top:68%; width:32%; height:8%; background:#111; border-radius:4px; z-index:3; }
  .sgl-dude .zz { position:absolute; right:-30%; top:-20%; font-size:calc(var(--tw) * .2); font-weight:900; color:#fff; -webkit-text-stroke:1px #111; animation:sgl-zz 1.6s ease-in-out infinite; }
  .sgl-dude .flop { display:none; position:absolute; right:-36%; top:-6%; width:40%; height:56%; background:#ff4d6d; border:4px solid #111; border-radius:40% 40% 46% 46%; transform-origin:50% 100%; z-index:4; }
  .sgl-spot.awake .sgl-dude .shades, .sgl-spot.awake .sgl-dude .zz { display:none; }
  .sgl-spot.awake .sgl-dude .eye { display:block; }
  .sgl-spot.awake .sgl-dude { animation:sgl-situp .25s ease-out forwards; }
  .sgl-spot.angry .sgl-dude .mouth { height:16%; border-radius:99px 99px 0 0; background:#5a0f1e; }
  .sgl-spot.angry .sgl-dude .flop { display:block; animation:sgl-swat .22s ease-in 2 alternate; }
  .sgl-snack { position:absolute; left:6%; right:6%; bottom:4%; height:var(--sh); background:none; border:none; padding:0; cursor:pointer; touch-action:manipulation; font:inherit; }
  .sgl-snack .plate { position:absolute; inset:0; background:#fff; border:4px solid #111; border-radius:50%; box-shadow:0 4px 0 #111; display:flex; align-items:center; justify-content:center;
    font-size:calc(var(--sh) * .46); line-height:1; color:#111; white-space:nowrap; }
  .sgl-snack.gone { visibility:hidden; }
  .sgl-snack.right .plate { box-shadow:0 0 0 5px #fff, 0 0 0 10px #00b86b; }
  .sgl-spot.dim { opacity:.45; }
  /* the gull */
  .sgl-gull { position:absolute; left:0; top:0; width:var(--gz); height:calc(var(--gz) * .8); margin:calc(var(--gz) * -.4) 0 0 calc(var(--gz) * -.5); z-index:6; pointer-events:none; }
  .sgl-gull .bob { position:absolute; inset:0; animation:sgl-bob .5s ease-in-out infinite alternate; }
  .sgl-gull .bod { position:absolute; left:10%; right:10%; top:18%; bottom:6%; background:#fff; border:5px solid #111; border-radius:50% 50% 46% 46%; transition:left .2s, right .2s; }
  .sgl-gull .wing { position:absolute; top:28%; width:46%; height:34%; background:#b9c3cc; border:5px solid #111; border-radius:50% 50% 10% 50%; transform-origin:100% 50%; animation:sgl-flap .18s ease-in-out infinite alternate; z-index:-1; }
  .sgl-gull .wing.l { left:-22%; } .sgl-gull .wing.r { right:-22%; transform-origin:0 50%; border-radius:50% 50% 50% 10%; animation-direction:alternate-reverse; }
  .sgl-gull .eye { position:absolute; top:28%; width:22%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; z-index:2; }
  .sgl-gull .eye.l { left:26%; } .sgl-gull .eye.r { left:52%; width:19%; top:31%; }
  .sgl-gull .eye i { position:absolute; left:24%; top:26%; width:50%; aspect-ratio:1; background:#111; border-radius:50%; animation:sgl-goggle 1.1s ease-in-out infinite; }
  .sgl-gull .beak { position:absolute; left:36%; top:52%; width:28%; height:20%; background:#ffd400; border:4px solid #111; border-radius:20% 20% 60% 60%; z-index:2; }
  .sgl-gull .beak::after { content:""; position:absolute; left:40%; bottom:8%; width:22%; aspect-ratio:1; background:#e8323c; border-radius:50%; }
  .sgl-gull .feet { position:absolute; left:34%; right:34%; bottom:-8%; height:12%; border-left:6px solid #ff8a1f; border-right:6px solid #ff8a1f; }
  .sgl-gull .held { position:absolute; left:20%; right:20%; bottom:-30%; height:44%; display:flex; align-items:center; justify-content:center; font-size:calc(var(--gz) * .3); background:#fff; border:3px solid #111; border-radius:50%; z-index:3; }
  .sgl-gull .held:empty { display:none; }
  .sgl-gull .stars { display:none; position:absolute; left:10%; right:10%; top:-26%; text-align:center; font-size:calc(var(--gz) * .22); animation:sgl-spin .5s linear infinite; }
  .sgl-gull.dizzy .stars { display:block; }
  .sgl-gull.dizzy .eye i { animation:sgl-dizzy .4s linear infinite; }
  .sgl-fx { position:absolute; inset:0; pointer-events:none; z-index:9; }
  .sgl-word { position:absolute; transform:translate(-50%, -50%) rotate(-8deg); font-size:2.1rem; color:#ffd400; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:sgl-word 1s ease-out forwards; }
  .sgl-word.bad { color:#ff4d6d; }
  @keyframes sgl-next { 0% { transform:scale(.4); } 60% { transform:scale(1.25); } 100% { transform:none; } }
  @keyframes sgl-bob { to { transform:translateY(-6%); } }
  @keyframes sgl-flap { from { transform:rotate(-30deg); } to { transform:rotate(25deg); } }
  @keyframes sgl-goggle { 0%, 100% { transform:translate(-16%, 0); } 50% { transform:translate(16%, -12%); } }
  @keyframes sgl-dizzy { 0% { transform:translate(-20%, -20%); } 25% { transform:translate(20%, -20%); } 50% { transform:translate(20%, 20%); } 75% { transform:translate(-20%, 20%); } }
  @keyframes sgl-spin { to { transform:rotate(360deg); } }
  @keyframes sgl-zz { 0%, 100% { transform:translateY(0); opacity:.5; } 50% { transform:translateY(-8px); opacity:1; } }
  @keyframes sgl-situp { to { transform:translateY(-10%) scale(1.06); } }
  @keyframes sgl-swat { from { transform:rotate(30deg); } to { transform:rotate(-80deg); } }
  @keyframes sgl-wave { to { background-position:20px 0; } }
  @keyframes sgl-shake { 20% { transform:translate(-7px, 3px); } 40% { transform:translate(6px, -3px); } 60% { transform:translate(-5px, 2px); } 80% { transform:translate(4px, -2px); } }
  @keyframes sgl-word { from { opacity:1; scale:.5; } 25% { scale:1.15; } 75% { opacity:1; } to { opacity:0; translate:0 -40px; } }
  @media (prefers-reduced-motion: reduce) { .sgl-word, .sgl-gull .bob, .sgl-gull .wing, .sgl-gull .eye i, .sgl-dude .zz, .sgl-foam, .sgl-card.next, .sgl-scene.shake, .sgl-gull .stars { animation:none !important; } }
  `;
  function injectCss() {
    if (document.getElementById("sgl-css")) return;
    const s = document.createElement("style"); s.id = "sgl-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  registerMicrogame({
    id: "seagull-snatch",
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

      const wrap = document.createElement("div");
      wrap.className = "sgl";
      wrap.innerHTML = '<div class="sgl-top"><div class="sgl-card"></div><div class="sgl-pips">' +
        `<div class="sgl-row2 hits">${'<span class="sgl-pip"></span>'.repeat(NEED)}</div><div class="sgl-row2 misses">${'<span class="sgl-pip"></span>'.repeat(MISSES)}</div></div></div>` +
        '<div class="sgl-scene"><div class="sgl-cloud" style="left:8%"></div><div class="sgl-cloud" style="left:62%;top:9%"></div><div class="sgl-foam"></div><div class="sgl-row"></div>' +
        '<div class="sgl-gull"><div class="bob"><div class="wing l"></div><div class="wing r"></div><div class="bod"></div><div class="eye l"><i></i></div><div class="eye r"><i></i></div><div class="beak"></div><div class="feet"></div><div class="held"></div><div class="stars">⭐💫⭐</div></div></div>' +
        '<div class="sgl-fx"></div></div>';
      ctx.root.appendChild(wrap);
      const card = wrap.querySelector(".sgl-card"), pips = wrap.querySelector(".sgl-pips"), scene = wrap.querySelector(".sgl-scene");
      window.Core.scenery(scene, [["island", 10, 23, 17], ["sail", 84, 27, 12], ["castle", 32, 97, 15, { wide: true }], ["star5", 67, 96, 8, { wide: true }], ["palm", 97, 66, 34, { wide: true }], ["palm", 3, 66, 34, { wide: true, flip: true }]]);
      const row = wrap.querySelector(".sgl-row"), gull = wrap.querySelector(".sgl-gull"), held = gull.querySelector(".held"), gBod = gull.querySelector(".bod"), fx = wrap.querySelector(".sgl-fx");

      let spots = [];
      let step = 0, misses = 0, done = false, busy = false;
      let W = 0, H = 0, home = { x: 0, y: 0 };

      function layout() {
        W = scene.clientWidth; H = scene.clientHeight;
        const tw = Math.max(64, Math.min(W / N - 12, 150));
        scene.style.setProperty("--tw", `${tw}px`);
        scene.style.setProperty("--sh", `${Math.max(54, Math.min(tw * 0.8, H * 0.2))}px`);
        scene.style.setProperty("--gz", `${Math.max(70, Math.min(W * 0.2, H * 0.26, 130))}px`);
        home = { x: W * 0.5, y: H * 0.18 };
        if (!busy) gull.style.transform = `translate(${home.x}px, ${home.y}px)`;
      }
      function showCard(anim) {
        card.textContent = C.cardText;
        card.style.fontSize = C.cardText.length > 2 ? `${Math.max(22, Math.min(40, 170 / C.cardText.length))}px` : "";
        if (anim) { card.classList.remove("next"); void card.offsetWidth; card.classList.add("next"); }
      }
      function deal() {
        row.textContent = "";
        const order = ctx.shuffle(C.row.slice()), tws = ctx.shuffle(TOWELS.slice()), sks = ctx.shuffle(SKIN.slice());
        spots = order.map((o, i) => {
          const el = document.createElement("div");
          el.className = "sgl-spot";
          el.style.setProperty("--t1", tws[i % tws.length][0]); el.style.setProperty("--t2", tws[i % tws.length][1]); el.style.setProperty("--sk", sks[i % sks.length]);
          el.innerHTML = '<div class="sgl-towel"></div><div class="sgl-dude"><div class="bod"></div><div class="head"><div class="shades"><i></i><i></i></div><div class="eye l"><b></b></div><div class="eye r"><b></b></div><div class="mouth"></div></div><div class="zz">z</div><div class="flop"></div></div>' +
            '<button class="sgl-snack"><div class="plate"></div></button>';
          el.querySelector(".zz").style.animationDelay = `${-Math.random() * 1.6}s`;
          const btn = el.querySelector(".sgl-snack"), plate = el.querySelector(".plate");
          btn.setAttribute("aria-label", o.spoken);
          plate.textContent = o.text;
          if (o.kind === "word") plate.style.fontSize = `calc(var(--sh) * ${Math.min(0.42, 0.95 / Math.max(2, o.text.length * 0.6))})`;
          row.appendChild(el);
          const s = { o, el, btn, gone: false };
          btn.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(s); });
          return s;
        });
      }
      function centreOf(el) { const s = scene.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 }; }
      function fly(to, ms, then) {
        const from = gull.dataset.at ? JSON.parse(gull.dataset.at) : home;
        gull.dataset.at = JSON.stringify(to);
        const mid = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - H * 0.06 };
        if (!reduceMotion) gull.animate([{ transform: `translate(${from.x}px, ${from.y}px)` }, { transform: `translate(${mid.x}px, ${mid.y}px)` }, { transform: `translate(${to.x}px, ${to.y}px)` }], { duration: ms, easing: "ease-in-out" });
        gull.style.transform = `translate(${to.x}px, ${to.y}px)`;
        ctx.later(then, ms);
      }

      function tap(s) {
        if (done || busy || ctx.ended || s.gone) return;
        busy = true;
        ctx.pauseTimer(6000); // the clock stops while it plays out (until you can tap again)
        if (s.o.kind === "pic") ctx.say(s.o.spoken);
        const c = centreOf(s.btn);
        sweep(1200, 500, 0.35, "triangle", 0.06); // swoop
        fly({ x: c.x, y: c.y - H * 0.05 }, 380, () => {
          noise(0.08, "highpass", 2500, 4000, 0.3);
          s.btn.classList.add("gone");
          held.textContent = s.o.text;
          held.style.fontSize = s.o.kind === "word" ? `calc(var(--gz) * ${Math.min(0.24, 0.6 / Math.max(2, s.o.text.length * 0.6))})` : "";
          if (s.o.right) mine(s); else bonk(s);
        });
      }
      function mine(s) {
        s.gone = true;
        s.el.classList.add("awake");
        word(TEXT.hey, true, centreOf(s.el).x, H * 0.45);
        fly(home, 380, () => {
          held.textContent = "";
          tone(180, 0.08, "square", 0.12); tone(140, 0.1, "square", 0.1, 0.1); // gulp
          word(TEXT.mine[step % TEXT.mine.length], false, home.x, home.y + H * 0.1);
          // the belly gets fatter
          const fat = Math.min(3, step + 1);
          gBod.style.left = gBod.style.right = `${10 - fat * 5}%`;
          ctx.confetti(fx, home.x, home.y, { count: 30 });
          pips.querySelector(".hits").children[step].classList.add("on");
          step++;
          if (step >= NEED) { win(); return; }
          ctx.later(nextTarget, 400);
        });
      }
      function bonk(s) {
        s.gone = true;
        s.el.classList.add("awake", "angry");
        ctx.later(() => {
          noise(0.15, "lowpass", 1500, 300, 0.5); tone(90, 0.12, "square", 0.12);
          gull.classList.add("dizzy");
          scene.classList.add("shake"); ctx.later(() => scene.classList.remove("shake"), 380);
          const c = centreOf(s.el);
          word(TEXT.bonk, true, c.x, H * 0.42);
          held.textContent = "";
          s.btn.classList.remove("gone");
          misses++;
          pips.querySelector(".misses").children[misses - 1].classList.add("miss");
          ctx.later(() => {
            s.el.classList.add("dim");
            fly(home, 500, () => {
              if (misses >= MISSES) { done = true; ctx.lose(); showRight(); ctx.say(C.answer); return; }
              ctx.later(() => { gull.classList.remove("dizzy"); busy = false; ctx.pauseTimer(0); }, 250);
            });
          }, 300);
        }, 250);
      }
      function nextTarget() {
        if (done) return;
        ctx.pauseTimer(BEAT_MS);
        C = S[step];
        showCard(true);
        tone(98, 0.08, "square", 0.1); tone(98, 0.08, "square", 0.1, 0.16);
        ctx.later(() => { if (!done) ctx.say(C.prompt); }, 150);
        deal();
        busy = false;
      }
      function win() {
        if (done) return;
        done = true;
        [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "triangle", 0.1, i * 0.08));
        ctx.later(() => word(TEXT.win, false, W / 2, H * 0.3), 400);
        ctx.confetti(fx, home.x, home.y, { count: 90 });
        ctx.say(C.answer);
        ctx.win();
      }
      function showRight() { spots.forEach((s) => { if (s.o.right) { s.btn.classList.add("right"); s.btn.classList.remove("gone"); s.el.classList.remove("dim"); } else s.el.classList.add("dim"); }); }
      function word(text, bad, x, y) {
        const e = document.createElement("div");
        e.className = "sgl-word" + (bad ? " bad" : "");
        e.textContent = text;
        e.style.left = `${Math.max(70, Math.min(W - 70, x))}px`; e.style.top = `${y}px`;
        fx.appendChild(e);
        ctx.later(() => e.remove(), 1000);
      }
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); if (!done) ctx.say(C.prompt); });
      ctx.onTimeout(() => { done = true; gull.classList.add("dizzy"); showRight(); ctx.say(C.answer); });
      function onKey(e) {
        const i = parseInt(e.key, 10) - 1;
        if (i >= 0 && i < spots.length) { e.preventDefault(); tap(spots[i]); }
      }
      document.addEventListener("keydown", onKey);

      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(scene);
      showCard(false);
      deal();
      ctx.say(C.prompt);
      ctx.reveal(card);
      // Tutorial: point at the card, then grab the right snack; again for each new target.
      ctx.tutorial(S.map((s) => s.target), async (f) => {
        await f.point(card, 800);
        for (let k = 0; k < NEED && !done; k++) {
          await f.until(() => !busy && step === k, 5000);
          if (k) await f.point(card, 500);
          const s = spots.find((x) => x.o.right);
          await f.tap(s.btn);
          await f.until(() => step > k || done, 3000);
          await f.step();
        }
      });
      return () => { done = true; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
