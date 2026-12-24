// TENNIS RALLY — a rally game (`choiceSteps`, 3 rounds; Claude's idea, 2026-12-22, for the Sports Stadium). A tennis
// court seen from behind your character (racket in hand) at the bottom; across the net, a big googly-eyed monster in
// a sweatband, and painted targets on its side of the court, each with a sign; the card shows the target. The monster
// hits the ball to you: tap a target while it's coming and your character swings and hits it there. The right one:
// IN! The monster scrambles over and just gets it back, with a NEW card... until your third good shot, when it dives
// and misses (faceplant): you win the point. A wrong target: OUT! (✕), the monster laughs and serves again. Don't
// tap in time and the ball whizzes past (no ✕), and the monster serves again. 3 good shots win; 2 outs lose.
(function () {
  const TEXT = {
    name: { en: "Tennis Rally" },
    icon: "🎾",
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find it on the other side of the net."],
        ["🎾", "The monster hits the ball to you. Tap the right target before the ball gets to you!"],
        ["💥", "You hit it there! The monster runs for it. 3 good shots and it can't get it!"],
      ],
      tips: [
        "Every shot has a new card.",
        "A wrong target is OUT! Two outs and you lose.",
        "Too slow? The ball goes past, and the monster serves again.",
        "Tap the card to hear it again.",
      ],
    } }),
    instruction: { en: "HIT IT TO THE\nRIGHT ONE!" },
    good: ["IN!", "NICE SHOT!"], out: "OUT!", past: "WHOOSH!", win: "GAME, SET, MATCH!",
  };
  const NEED = 3, MISSES = 2;
  const CSS = `
  .ten { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding:4px 0 6px; }
  .ten-top { flex:none; display:flex; align-items:center; gap:12px; min-height:60px; }
  .ten-card { min-width:84px; padding:2px 14px; background:#fff; color:#111; border:5px solid #111; border-radius:14px; box-shadow:0 5px 0 #111; font-size:40px; line-height:1.2; text-align:center; cursor:pointer; white-space:nowrap; touch-action:manipulation; }
  .ten-card.next { animation:ten-next .45s cubic-bezier(.2,1.8,.4,1); }
  .ten-pips { display:flex; flex-direction:column; gap:4px; }
  .ten-row2 { display:flex; gap:5px; }
  .ten-pip { width:22px; height:22px; border:3px solid #111; border-radius:50%; background:#fff; font-size:12px; line-height:1; display:flex; align-items:center; justify-content:center; }
  .ten-pip.on { background:#d4ff4a; } .ten-pip.on::after { content:"🎾"; }
  .ten-pip.miss { background:#444; } .ten-pip.miss::after { content:"✕"; color:#fff; font-weight:900; }
  .ten-scene { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:linear-gradient(#7fd6ff 0 14%, #5a5a6e 14% 15%, #3fae4a 15%); }
  .ten-scene.shake { animation:ten-shake .35s linear; }
  .ten-crowd { position:absolute; left:0; right:0; top:0; height:14%; background:radial-gradient(circle at 12px 70%, #ff9ad5 7px, transparent 8px) 0 0 / 24px 100%, radial-gradient(circle at 24px 40%, #ffd400 7px, transparent 8px) 0 0 / 30px 100%, #4a7bd0; }
  .ten-court { position:absolute; left:50%; top:18%; bottom:-2%; width:100%; transform:translateX(-50%); background:#2f7fd6; clip-path:polygon(22% 0, 78% 0, 100% 100%, 0 100%); }
  .ten-court::before { content:""; position:absolute; inset:0; background:
      linear-gradient(90deg, transparent calc(50% - 2px), #fff calc(50% - 2px) calc(50% + 2px), transparent calc(50% + 2px)),
      linear-gradient(transparent 1%, #fff 1% 2.2%, transparent 2.2% 97%, #fff 97%); }
  .ten-net { position:absolute; left:6%; right:6%; top:47%; height:9%; background:repeating-linear-gradient(90deg, rgba(255,255,255,.75) 0 2px, transparent 2px 9px), repeating-linear-gradient(0deg, rgba(255,255,255,.75) 0 2px, transparent 2px 9px), rgba(0,0,0,.25);
    border-top:6px solid #fff; outline:3px solid #111; z-index:3; }
  .ten-net::before, .ten-net::after { content:""; position:absolute; top:-14px; bottom:-6px; width:8px; background:#ddd; border:3px solid #111; }
  .ten-net::before { left:-10px; } .ten-net::after { right:-10px; }
  /* the targets: painted rings on the far court, with a sign */
  .ten-tgts { position:absolute; left:14%; right:14%; top:31%; height:15%; display:flex; justify-content:space-around; align-items:center; z-index:2; }
  .ten-tgt { position:relative; width:var(--tz); height:calc(var(--tz) * .72); background:none; border:none; padding:0; cursor:pointer; touch-action:manipulation; font:inherit; }
  .ten-tgt .ring { position:absolute; inset:0; border-radius:50%; background:radial-gradient(#fff 0 30%, #ff4d6d 30% 48%, #fff 48% 64%, #ff4d6d 64%); border:4px solid #111; }
  .ten-tgt .plate { position:absolute; left:14%; right:14%; top:22%; bottom:22%; background:#fff; border:4px solid #111; border-radius:10px; display:flex; align-items:center; justify-content:center;
    font-size:calc(var(--tz) * .3); line-height:1; color:#111; white-space:nowrap; }
  .ten-tgt.picked .ring { box-shadow:0 0 0 5px #ffd400, 0 0 14px 6px #ffd400; }
  .ten-tgt.good .ring { background:radial-gradient(#fff 0 30%, #00b86b 30% 48%, #fff 48% 64%, #00b86b 64%); }
  .ten-tgt.bad .ring { background:radial-gradient(#fff 0 30%, #555 30% 48%, #fff 48% 64%, #555 64%); }
  .ten-tgt.right .plate { box-shadow:0 0 0 5px #fff, 0 0 0 10px #00b86b; }
  .ten-tgt.dim { opacity:.45; }
  .ten-tgt.in .ring { animation:ten-pop .3s ease-out; }
  /* the monster */
  .ten-mon { position:absolute; left:0; top:0; width:var(--mz); height:var(--mz); margin:calc(var(--mz) * -1) 0 0 calc(var(--mz) * -.5); z-index:1; pointer-events:none; }
  .ten-mon .bod { position:absolute; inset:10% 8% 0 8%; background:#9c4dff; border:5px solid #111; border-radius:50% 50% 40% 40%; }
  .ten-mon .band { position:absolute; left:12%; right:12%; top:18%; height:12%; background:#fff; border:4px solid #111; border-radius:6px; background-image:linear-gradient(90deg, transparent 40%, #ff4d6d 40% 60%, transparent 60%); z-index:2; }
  .ten-mon .eye { position:absolute; top:32%; width:26%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; z-index:2; }
  .ten-mon .eye.l { left:20%; } .ten-mon .eye.r { left:54%; width:22%; top:34%; }
  .ten-mon .eye i { position:absolute; left:26%; top:28%; width:48%; aspect-ratio:1; background:#111; border-radius:50%; animation:ten-goggle 1.2s ease-in-out infinite; }
  .ten-mon .mouth { position:absolute; left:30%; top:64%; width:40%; height:14%; background:#5a0f1e; border:3px solid #111; border-radius:0 0 99px 99px; z-index:2; }
  .ten-mon .rack { position:absolute; right:-26%; top:20%; width:36%; height:46%; transform-origin:30% 100%; transform:rotate(25deg); }
  .ten-mon .rack::before { content:""; position:absolute; left:0; right:0; top:0; height:64%; border:4px solid #111; border-radius:50%; background:repeating-linear-gradient(90deg, #fff 0 2px, transparent 2px 6px), repeating-linear-gradient(0deg, #fff 0 2px, transparent 2px 6px), #ffd400; }
  .ten-mon .rack::after { content:""; position:absolute; left:42%; top:62%; width:16%; height:38%; background:#6b4a1f; border:2px solid #111; }
  .ten-mon.swing .rack { animation:ten-swing .3s ease-out; }
  .ten-mon.laugh { animation:ten-laugh .16s linear 5; }
  .ten-mon.laugh .mouth { height:22%; border-radius:0 0 50% 50%; }
  .ten-mon.dive .bod, .ten-mon.dive .band, .ten-mon.dive .eye, .ten-mon.dive .mouth { transition:transform .3s; }
  .ten-mon.flat { animation:ten-flat .5s ease-in forwards; }
  .ten-mon.flat .eye i { animation:ten-dizzy .4s linear infinite; }
  /* you */
  .ten-me { position:absolute; left:50%; bottom:2%; z-index:5; pointer-events:none; }
  .ten-me .ms { margin-left:calc(var(--mez) * -.5); }
  .ten-myrack { position:absolute; left:calc(var(--mez) * .3); bottom:calc(var(--mez) * .3); width:calc(var(--mez) * .45); height:calc(var(--mez) * .8); transform-origin:50% 100%; transform:rotate(30deg); z-index:6; }
  .ten-myrack::before { content:""; position:absolute; left:0; right:0; top:0; height:62%; border:4px solid #111; border-radius:50%; background:repeating-linear-gradient(90deg, #fff 0 2px, transparent 2px 7px), repeating-linear-gradient(0deg, #fff 0 2px, transparent 2px 7px), #ff4d6d; }
  .ten-myrack::after { content:""; position:absolute; left:42%; top:60%; width:16%; height:40%; background:#6b4a1f; border:2px solid #111; }
  .ten-me.swing .ten-myrack { animation:ten-myswing .3s ease-out; }
  .ten-ball { position:absolute; left:0; top:0; width:var(--bz); height:var(--bz); margin:calc(var(--bz) * -.5) 0 0 calc(var(--bz) * -.5); background:radial-gradient(circle at 35% 30%, #f4ff9a, #c7e83a);
    border:3px solid #111; border-radius:50%; z-index:7; pointer-events:none; }
  .ten-ball::after { content:""; position:absolute; inset:14%; border:2px solid #fff; border-radius:50%; clip-path:inset(0 50% 0 0); }
  .ten-fx { position:absolute; inset:0; pointer-events:none; z-index:9; }
  .ten-word { position:absolute; transform:translate(-50%, -50%) rotate(-8deg); font-size:2.1rem; color:#d4ff4a; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:ten-word 1s ease-out forwards; }
  .ten-word.bad { color:#ff4d6d; }
  @keyframes ten-next { 0% { transform:scale(.4); } 60% { transform:scale(1.25); } 100% { transform:none; } }
  @keyframes ten-goggle { 0%, 100% { transform:translate(-16%, 0); } 50% { transform:translate(16%, -12%); } }
  @keyframes ten-dizzy { 0% { transform:translate(-20%, -20%); } 25% { transform:translate(20%, -20%); } 50% { transform:translate(20%, 20%); } 75% { transform:translate(-20%, 20%); } }
  @keyframes ten-swing { 0% { transform:rotate(25deg); } 50% { transform:rotate(-70deg); } 100% { transform:rotate(25deg); } }
  @keyframes ten-myswing { 0% { transform:rotate(30deg); } 50% { transform:rotate(-80deg); } 100% { transform:rotate(30deg); } }
  @keyframes ten-laugh { 50% { translate:0 -6%; } }
  @keyframes ten-flat { to { rotate:90deg; translate:0 20%; } }
  @keyframes ten-pop { 50% { transform:scale(1.3); } }
  @keyframes ten-shake { 20% { transform:translate(-7px, 3px); } 40% { transform:translate(6px, -3px); } 60% { transform:translate(-5px, 2px); } 80% { transform:translate(4px, -2px); } }
  @keyframes ten-word { from { opacity:1; scale:.5; } 25% { scale:1.15; } 75% { opacity:1; } to { opacity:0; translate:0 -40px; } }
  @media (prefers-reduced-motion: reduce) { .ten-word, .ten-mon .eye i, .ten-card.next, .ten-scene.shake, .ten-mon.laugh { animation:none !important; } }
  `;
  function injectCss() {
    if (document.getElementById("ten-css")) return;
    const s = document.createElement("style"); s.id = "ten-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  registerMicrogame({
    id: "tennis-rally",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 16000,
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
      const FLY_MS = 2600 / Math.sqrt(speed); // the ball coming to you

      const wrap = document.createElement("div");
      wrap.className = "ten";
      wrap.innerHTML = '<div class="ten-top"><div class="ten-card"></div><div class="ten-pips">' +
        `<div class="ten-row2 hits">${'<span class="ten-pip"></span>'.repeat(NEED)}</div><div class="ten-row2 misses">${'<span class="ten-pip"></span>'.repeat(MISSES)}</div></div></div>` +
        '<div class="ten-scene"><div class="ten-crowd"></div><div class="ten-court"></div>' +
        '<div class="ten-mon"><div class="bod"></div><div class="band"></div><div class="eye l"><i></i></div><div class="eye r"><i></i></div><div class="mouth"></div><div class="rack"></div></div>' +
        '<div class="ten-tgts"></div><div class="ten-net"></div><div class="ten-me"><div class="ten-myrack"></div></div><div class="ten-ball"></div><div class="ten-fx"></div></div>';
      ctx.root.appendChild(wrap);
      const card = wrap.querySelector(".ten-card"), pips = wrap.querySelector(".ten-pips"), scene = wrap.querySelector(".ten-scene");
      const tgtsEl = wrap.querySelector(".ten-tgts"), mon = wrap.querySelector(".ten-mon"), meBox = wrap.querySelector(".ten-me"), ball = wrap.querySelector(".ten-ball"), fx = wrap.querySelector(".ten-fx");
      const me = window.Mascot.el("var(--mez)");
      meBox.insertBefore(me, meBox.firstChild);

      let tgts = [];
      let step = 0, misses = 0, done = false, busy = true, flying = false, picked = null, flyT = 0;
      let W = 0, H = 0, monX = 0, mz = 80;
      const monY = () => H * 0.3;
      const meP = () => ({ x: W * 0.5 + 30, y: H * 0.8 });

      function layout() {
        W = scene.clientWidth; H = scene.clientHeight;
        scene.style.setProperty("--tz", `${Math.max(70, Math.min((W * 0.72) / N - 10, H * 0.22, 150))}px`);
        mz = Math.max(56, Math.min(W * 0.16, H * 0.18, 100));
        scene.style.setProperty("--mz", `${mz}px`);
        scene.style.setProperty("--mez", `${Math.max(56, Math.min(W * 0.18, H * 0.24, 110))}px`);
        scene.style.setProperty("--bz", `${Math.max(22, Math.min(W * 0.05, H * 0.07, 36))}px`);
        if (!monX) monX = W / 2;
        placeMon();
      }
      const placeMon = () => { mon.style.transform = `translate(${monX}px, ${monY()}px)`; };
      function showCard(anim) {
        card.textContent = C.cardText;
        card.style.fontSize = C.cardText.length > 2 ? `${Math.max(22, Math.min(40, 170 / C.cardText.length))}px` : "";
        if (anim) { card.classList.remove("next"); void card.offsetWidth; card.classList.add("next"); }
      }
      function deal() {
        tgtsEl.textContent = "";
        const order = ctx.shuffle(C.row.slice());
        tgts = order.map((o) => {
          const el = document.createElement("button");
          el.className = "ten-tgt";
          el.setAttribute("aria-label", o.spoken);
          el.innerHTML = '<div class="ring"></div><div class="plate"></div>';
          const plate = el.querySelector(".plate");
          plate.textContent = o.text;
          if (o.kind === "word") plate.style.fontSize = `calc(var(--tz) * ${Math.min(0.24, 0.5 / Math.max(2, o.text.length * 0.6))})`;
          tgtsEl.appendChild(el);
          const t = { o, el, out: false };
          el.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(t); });
          return t;
        });
      }
      function centreOf(el) { const s = scene.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 }; }
      // the ball along an arc from a to b, growing from s0 to s1
      function ballTo(a, b, ms, s0, s1, lift) {
        const frames = [];
        for (let k = 0; k <= 12; k++) {
          const t = k / 12, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t - Math.sin(t * Math.PI) * lift;
          frames.push({ transform: `translate(${x}px, ${y}px) scale(${s0 + (s1 - s0) * t})` });
        }
        ball.getAnimations().forEach((x) => x.cancel());
        ball.style.transform = frames[12].transform;
        return reduceMotion ? null : ball.animate(frames, { duration: ms, easing: "linear" });
      }

      // the monster hits the ball to you
      function serve() {
        if (done) return;
        picked = null; tgts.forEach((t) => t.el.classList.remove("picked", "good", "bad", "in"));
        mon.classList.remove("swing"); void mon.offsetWidth; mon.classList.add("swing");
        tone(300, 0.04, "square", 0.12); noise(0.05, "highpass", 3000, 5000, 0.2);
        const a = { x: monX + mz * 0.6, y: monY() - mz * 0.8 }, b = meP();
        ballTo(a, b, FLY_MS, 0.5, 1.6, H * 0.18);
        flying = true; busy = false;
        const id = ++flyT;
        ctx.later(() => { if (id === flyT) arrive(); }, FLY_MS);
      }
      function tap(t) {
        if (done || busy || ctx.ended || !flying || picked || t.out) return;
        picked = t;
        ctx.pauseTimer(6000); // you've chosen: the clock stops until the monster hits the next ball
        t.el.classList.add("picked");
        tone(660, 0.05, "square", 0.06);
        if (t.o.kind === "pic") ctx.say(t.o.spoken);
      }
      function arrive() {
        flying = false; busy = true;
        if (!picked) {
          ctx.pauseTimer(6000);
          // whizz past
          const p = meP();
          ballTo(p, { x: p.x + 60, y: H + 60 }, 300, 1.6, 2.2, 0);
          sweep(1400, 400, 0.3, "sine", 0.06);
          word(TEXT.past, true, W / 2, H * 0.62);
          ctx.later(() => { ctx.pauseTimer(0); serve(); }, 900);
          return;
        }
        meBox.classList.remove("swing"); void meBox.offsetWidth; meBox.classList.add("swing");
        tone(200, 0.05, "square", 0.14); noise(0.06, "highpass", 3000, 5000, 0.25);
        const t = picked, c = centreOf(t.el);
        ballTo(meP(), c, 520, 1.6, 0.6, H * 0.22);
        ctx.later(() => (t.o.right ? good(t, c) : out(t, c)), 520);
      }
      function good(t, c) {
        t.el.classList.add("good", "in");
        tone(523, 0.08, "triangle", 0.1); tone(784, 0.1, "triangle", 0.1, 0.08);
        word(TEXT.good[step % TEXT.good.length], false, c.x, c.y - H * 0.08);
        ctx.confetti(fx, c.x, c.y, { count: 24 });
        pips.querySelector(".hits").children[step].classList.add("on");
        step++;
        // the monster scrambles over
        const from = monX; monX = c.x;
        if (!reduceMotion) mon.animate([{ transform: `translate(${from}px, ${monY()}px)` }, { transform: `translate(${monX}px, ${monY()}px)` }], { duration: 300, easing: "ease-out" });
        placeMon();
        if (step >= NEED) {
          // too late! it dives and faceplants
          mon.classList.add("flat");
          noise(0.3, "lowpass", 800, 100, 0.4);
          ballTo(c, { x: c.x + (c.x < W / 2 ? -1 : 1) * W * 0.3, y: H * 0.05 }, 500, 0.6, 0.3, H * 0.1);
          win();
          return;
        }
        ctx.pauseTimer(900);
        ctx.later(() => {
          if (done) return;
          C = S[step];
          showCard(true);
          ctx.later(() => { if (!done) ctx.say(C.prompt); }, 150);
          deal();
          serve();
        }, 420);
      }
      function out(t, c) {
        t.out = true;
        t.el.classList.add("bad");
        ballTo(c, { x: c.x + (c.x < W / 2 ? -1 : 1) * W * 0.35, y: H * 0.1 }, 400, 0.6, 0.3, H * 0.05);
        mon.classList.add("laugh");
        word(TEXT.out, true, c.x, c.y - H * 0.08);
        sweep(300, 90, 0.4, "sawtooth", 0.1);
        scene.classList.add("shake"); ctx.later(() => scene.classList.remove("shake"), 380);
        window.Mascot.mood(me, "sad");
        misses++;
        pips.querySelector(".misses").children[misses - 1].classList.add("miss");
        ctx.later(() => mon.classList.remove("laugh"), 800);
        if (misses >= MISSES) { done = true; ctx.lose(); showRight(); ctx.say(C.answer); return; }
        t.el.classList.add("dim");
        ctx.later(() => { window.Mascot.mood(me, null); ctx.pauseTimer(0); serve(); }, 1000);
      }
      function win() {
        if (done) return;
        done = true;
        window.Mascot.mood(me, "cheer");
        [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "triangle", 0.1, i * 0.08));
        ctx.later(() => word(TEXT.win, false, W / 2, H * 0.62), 500);
        ctx.confetti(fx, W / 2, H * 0.7, { count: 90 });
        ctx.say(C.answer);
        ctx.win();
      }
      function showRight() { tgts.forEach((t) => { t.el.classList.toggle("right", t.o.right); t.el.classList.toggle("dim", !t.o.right); }); }
      function word(text, bad, x, y) {
        const e = document.createElement("div");
        e.className = "ten-word" + (bad ? " bad" : "");
        e.textContent = text;
        e.style.left = `${Math.max(80, Math.min(W - 80, x))}px`; e.style.top = `${Math.max(30, y)}px`;
        fx.appendChild(e);
        ctx.later(() => e.remove(), 1000);
      }
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); if (!done) ctx.say(C.prompt); });
      ctx.onTimeout(() => { done = true; flyT++; window.Mascot.mood(me, "sad"); showRight(); ctx.say(C.answer); });
      function onKey(e) {
        const i = parseInt(e.key, 10) - 1;
        if (i >= 0 && i < tgts.length) { e.preventDefault(); tap(tgts[i]); }
      }
      document.addEventListener("keydown", onKey);

      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(scene);
      showCard(false);
      deal();
      ball.style.transform = `translate(${monX + mz * 0.6}px, ${monY() - mz * 0.8}px) scale(.5)`;
      ctx.say(C.prompt);
      ctx.later(serve, 300 + ctx.reveal(card));
      // Tutorial: point at the card, then tap the right target while the ball is coming.
      ctx.tutorial(S.map((s) => s.target), async (f) => {
        await f.point(card, 800);
        for (let k = 0; k < NEED && !done; k++) {
          await f.until(() => flying && !picked && step === k, 6000);
          const t = tgts.find((x) => x.o.right);
          await f.tap(t.el);
          await f.until(() => step > k || done, 5000);
          await f.step();
        }
      });
      return () => { done = true; flyT++; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
