// PEEL AWAY — a rhythm game (`choiceSteps`, 3 rounds). A bunch of silly googly-eyed bananas stands on a table, each with
// an answer on its belly; the card shows the target. Tap a banana to PEEL it: the right one reveals a yummy banana that
// the monkey gobbles (YUM!, then a new target); a wrong one reveals a BOMB that goes BOOM (✕; that bomb is gone).
// 3 right peels win; 2 booms lose.
(function () {
  const TEXT = {
    name: { en: "Peel Away" },
    icon: "🍌",
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find it on a banana."],
        ["👆", "Tap the banana that matches. Peel it!"],
        ["🐵", "A yummy banana? The monkey eats it! A bomb? BOOM! Peel 3 right ones."],
      ],
      tips: [
        "Every round has a new card.",
        "A bomb gives you a ✕. Two ✕ and you lose.",
        "Tap the card to hear it again.",
      ],
    } }),
    instruction: { en: "PEEL THE\nRIGHT ONE!" },
    yum: ["YUM!", "GULP!", "BURP!"], boom: "BOOM!", win: "YUMMY!",
  };
  const NEED = 3, MISSES = 2, BEAT_MS = 800;
  const PEELS = ["#ffe45e", "#ffd400", "#ffec7a", "#ffcf3a", "#fff08a"];
  const CSS = `
  .pel { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding:4px 0 6px; }
  .pel-top { flex:none; display:flex; align-items:center; gap:12px; min-height:60px; }
  .pel-card { min-width:84px; padding:2px 14px; background:#fff; color:#111; border:5px solid #111; border-radius:14px; box-shadow:0 5px 0 #111; font-size:40px; line-height:1.2; text-align:center; cursor:pointer; white-space:nowrap; touch-action:manipulation; }
  .pel-card.next { animation:pel-next .45s cubic-bezier(.2,1.8,.4,1); }
  .pel-pips { display:flex; flex-direction:column; gap:4px; }
  .pel-row2 { display:flex; gap:5px; }
  .pel-pip { width:22px; height:22px; border:3px solid #111; border-radius:50%; background:#fff; font-size:12px; line-height:1; display:flex; align-items:center; justify-content:center; }
  .pel-pip.on { background:#ffd400; } .pel-pip.on::after { content:"🍌"; }
  .pel-pip.miss { background:#444; } .pel-pip.miss::after { content:"✕"; color:#fff; font-weight:900; }
  .pel-scene { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:linear-gradient(#8fd3ff 0 46%, #5bbf5b 46% 100%); }
  .pel-scene.shake { animation:pel-shake .35s linear; }
  .pel-table { position:absolute; left:0; right:0; top:34%; height:30%; background:#b57a3d; border-top:6px solid #111; border-bottom:6px solid #111; }
  .pel-row { position:absolute; left:0; right:0; top:0; height:56%; display:flex; justify-content:space-around; align-items:flex-end; z-index:3; }
  .pel-nana { position:relative; width:var(--bw); height:calc(var(--bw) * 1.55); background:none; border:none; padding:0; cursor:pointer; touch-action:manipulation; font:inherit; transform-origin:50% 100%; }
  .pel-nana.in { animation:pel-in .35s cubic-bezier(.2,1.6,.4,1) both; }
  .pel-nana .skin { position:absolute; left:14%; right:14%; top:0; bottom:0; background:var(--pc); border:5px solid #111; border-radius:50% 50% 46% 46% / 34% 34% 66% 66%; z-index:2; }
  .pel-nana .stalk { position:absolute; left:42%; width:16%; top:-7%; height:11%; background:#6b4a1f; border:4px solid #111; border-radius:5px; z-index:3; }
  .pel-nana .plate { position:absolute; left:6%; right:6%; top:52%; height:34%; background:#fff; border:4px solid #111; border-radius:12px; display:flex; align-items:center; justify-content:center;
    font-size:calc(var(--bw) * .34); line-height:1; color:#111; white-space:nowrap; z-index:4; }
  .pel-nana .eye { position:absolute; top:18%; width:22%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; z-index:4; }
  .pel-nana .eye.l { left:26%; } .pel-nana .eye.r { left:54%; width:18%; top:20%; }
  .pel-nana .eye i { position:absolute; left:28%; top:30%; width:46%; aspect-ratio:1; background:#111; border-radius:50%; animation:pel-goggle 1.2s ease-in-out infinite; }
  .pel-nana .mouth { position:absolute; left:38%; top:36%; width:24%; height:6%; background:#5a0f1e; border:3px solid #111; border-radius:0 0 99px 99px; z-index:4; }
  /* peeling: the skin splits into two flaps that fall away, the plate and face go, and the inside pops up */
  .pel-nana .flap { display:none; position:absolute; top:0; bottom:0; width:22%; background:var(--pc); border:5px solid #111; z-index:5; }
  .pel-nana .flap.l { left:14%; border-radius:60% 0 0 40% / 40% 0 0 60%; transform-origin:0 100%; }
  .pel-nana .flap.r { right:14%; border-radius:0 60% 40% 0 / 0 40% 60% 0; transform-origin:100% 100%; }
  .pel-nana .core { display:none; position:absolute; left:14%; right:14%; top:8%; bottom:0; z-index:1; align-items:center; justify-content:center; font-size:calc(var(--bw) * .9); line-height:1; }
  .pel-nana.peeled .skin, .pel-nana.peeled .plate, .pel-nana.peeled .eye, .pel-nana.peeled .mouth, .pel-nana.peeled .stalk { animation:pel-vanish .12s ease-out .12s forwards; }
  .pel-nana.peeled .flap { display:block; }
  .pel-nana.peeled .flap.l { animation:pel-flap-l .5s ease-in forwards; } .pel-nana.peeled .flap.r { animation:pel-flap-r .5s ease-in forwards; }
  .pel-nana.peeled .core { display:flex; animation:pel-reveal .35s cubic-bezier(.2,1.8,.4,1) .1s both; }
  .pel-bomb { position:relative; width:78%; aspect-ratio:1; border-radius:50%; background:#222; border:5px solid #111; box-shadow:inset -8px -8px 0 rgba(255,255,255,.12); }
  .pel-bomb::before { content:""; position:absolute; left:38%; top:-14%; width:24%; height:18%; background:#777; border:4px solid #111; border-radius:4px 4px 0 0; }
  .pel-bomb::after { content:"✨"; position:absolute; left:50%; top:-40%; font-size:calc(var(--bw) * .3); animation:pel-fizz .2s linear infinite alternate; }
  .pel-bomb .eye { position:absolute; top:26%; width:26%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; }
  .pel-bomb .eye.l { left:16%; } .pel-bomb .eye.r { left:52%; width:22%; top:30%; }
  .pel-bomb .eye i { position:absolute; left:34%; top:34%; width:40%; aspect-ratio:1; background:#111; border-radius:50%; }
  .pel-bomb .mouth { position:absolute; left:36%; top:64%; width:28%; height:14%; background:#5a0f1e; border:3px solid #111; border-radius:99px 99px 0 0; }
  .pel-nana.lit .core { animation:pel-fuse .12s linear infinite alternate; }
  .pel-nana.boom { animation:pel-bye .3s ease-in forwards; }
  .pel-nana.right .skin { box-shadow:0 0 0 5px #fff, 0 0 0 10px #00b86b; }
  .pel-nana.dim { opacity:.4; }
  .pel-boom { position:absolute; z-index:8; font-size:calc(var(--bw) * 1.5); line-height:1; transform:translate(-50%, -50%); pointer-events:none; animation:pel-boom .55s ease-out forwards; }
  .pel-flash { position:absolute; inset:0; z-index:7; background:#fff; opacity:0; pointer-events:none; }
  .pel-flash.go { animation:pel-flash .35s ease-out; }
  .pel-monkey { position:absolute; left:50%; bottom:3%; width:var(--mz); height:var(--mz); margin-left:calc(var(--mz) * -.5); z-index:4; pointer-events:none; }
  .pel-monkey .head { position:absolute; inset:8% 8% 0 8%; background:#8a5a2b; border:5px solid #111; border-radius:50%; }
  .pel-monkey .ear { position:absolute; top:22%; width:26%; aspect-ratio:1; background:#8a5a2b; border:5px solid #111; border-radius:50%; }
  .pel-monkey .ear.l { left:-6%; } .pel-monkey .ear.r { right:-6%; }
  .pel-monkey .face { position:absolute; left:20%; right:20%; top:34%; bottom:6%; background:#f2cf9a; border:4px solid #111; border-radius:50%; z-index:2; }
  .pel-monkey .eye { position:absolute; top:28%; width:20%; aspect-ratio:1; background:#fff; border:4px solid #111; border-radius:50%; z-index:3; }
  .pel-monkey .eye.l { left:28%; } .pel-monkey .eye.r { left:54%; width:17%; top:30%; }
  .pel-monkey .eye i { position:absolute; left:28%; top:30%; width:46%; aspect-ratio:1; background:#111; border-radius:50%; }
  .pel-monkey .mouth { position:absolute; left:34%; top:62%; width:32%; height:16%; background:#5a0f1e; border:4px solid #111; border-radius:0 0 99px 99px; z-index:3; transition:height .1s; }
  .pel-monkey.chomp .mouth { height:26%; }
  .pel-monkey.hop { animation:pel-hop .4s cubic-bezier(.2,1.6,.4,1) 3; }
  .pel-monkey.sad .mouth { border-radius:99px 99px 0 0; height:10%; }
  .pel-monkey.scared { animation:pel-shake .35s linear; }
  .pel-monkey.scared .mouth { height:24%; border-radius:50%; }
  .pel-monkey.scared .eye i { left:40%; top:40%; }
  .pel-fx { position:absolute; inset:0; pointer-events:none; z-index:9; }
  .pel-word { position:absolute; left:50%; top:20%; transform:translate(-50%, -50%) rotate(-8deg); font-size:2.3rem; color:#ffd400; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:pel-word 1s ease-out forwards; }
  .pel-word.bad { color:#ff4d6d; }
  @keyframes pel-next { 0% { transform:scale(.4); } 60% { transform:scale(1.25); } 100% { transform:none; } }
  @keyframes pel-in { from { scale:.3; opacity:0; } }
  @keyframes pel-goggle { 0%, 100% { transform:translate(-16%, 0); } 50% { transform:translate(16%, -12%); } }
  @keyframes pel-vanish { to { opacity:0; } }
  @keyframes pel-flap-l { to { transform:translate(-90%, 40%) rotate(-70deg); opacity:0; } }
  @keyframes pel-flap-r { to { transform:translate(90%, 40%) rotate(70deg); opacity:0; } }
  @keyframes pel-reveal { from { transform:scale(.3); opacity:0; } }
  @keyframes pel-fizz { to { transform:translate(-50%, 4px) scale(1.25); } from { transform:translate(-50%, 0); } }
  @keyframes pel-fuse { from { transform:translateX(-3px) scale(1); } to { transform:translateX(3px) scale(1.12); } }
  @keyframes pel-bye { to { opacity:0; transform:scale(.4); } }
  @keyframes pel-boom { from { opacity:1; transform:translate(-50%, -50%) scale(.3); } 40% { transform:translate(-50%, -50%) scale(1.3); } to { opacity:0; transform:translate(-50%, -50%) scale(1.7); } }
  @keyframes pel-flash { 0% { opacity:.85; } to { opacity:0; } }
  @keyframes pel-shake { 20% { transform:translate(-7px, 3px); } 40% { transform:translate(6px, -3px); } 60% { transform:translate(-5px, 2px); } 80% { transform:translate(4px, -2px); } }
  @keyframes pel-hop { 50% { transform:translateY(-14%); } }
  @keyframes pel-word { from { opacity:1; transform:translate(-50%, -50%) rotate(-8deg) scale(.5); } 25% { transform:translate(-50%, -60%) rotate(-8deg) scale(1.15); }
    75% { opacity:1; } to { opacity:0; transform:translate(-50%, -110%) rotate(-8deg); } }
  @media (prefers-reduced-motion: reduce) { .pel-word, .pel-nana.in, .pel-nana.lit .core, .pel-scene.shake, .pel-monkey.hop, .pel-monkey.scared, .pel-nana .eye i, .pel-card.next, .pel-bomb::after { animation:none !important; } }
  `;
  function injectCss() {
    if (document.getElementById("pel-css")) return;
    const s = document.createElement("style"); s.id = "pel-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  const BOMB = '<div class="pel-bomb"><div class="eye l"><i></i></div><div class="eye r"><i></i></div><div class="mouth"></div></div>';

  registerMicrogame({
    id: "peel-away",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 12000,       // 3 peels (the beats between them don't count)
    input: "tap",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      const { tone, sweep, noise } = ctx.sfx;
      const N = speed >= 1.75 ? 5 : 4;
      const S = ctx.choiceSteps(NEED, N, { lowercase: true });
      let C = S[0];

      const wrap = document.createElement("div");
      wrap.className = "pel";
      const top = document.createElement("div");
      top.className = "pel-top";
      const card = document.createElement("div");
      card.className = "pel-card";
      const pips = document.createElement("div");
      pips.className = "pel-pips";
      pips.innerHTML = `<div class="pel-row2 hits">${'<span class="pel-pip"></span>'.repeat(NEED)}</div><div class="pel-row2 misses">${'<span class="pel-pip"></span>'.repeat(MISSES)}</div>`;
      top.append(card, pips);
      const scene = document.createElement("div");
      scene.className = "pel-scene";
      const table = document.createElement("div");
      table.className = "pel-table";
      const row = document.createElement("div");
      row.className = "pel-row";
      const monkey = document.createElement("div");
      monkey.className = "pel-monkey";
      monkey.innerHTML = '<div class="ear l"></div><div class="ear r"></div><div class="head"></div><div class="face"></div><div class="eye l"><i></i></div><div class="eye r"><i></i></div><div class="mouth"></div>';
      const flash = document.createElement("div");
      flash.className = "pel-flash";
      const fx = document.createElement("div");
      fx.className = "pel-fx";
      scene.append(table, row, monkey, flash, fx);
      wrap.append(top, scene);
      ctx.root.appendChild(wrap);

      let nanas = [];
      let step = 0, misses = 0, done = false, busy = false;

      function showCard(anim) {
        card.textContent = C.cardText;
        card.style.fontSize = C.cardText.length > 2 ? `${Math.max(22, Math.min(40, 170 / C.cardText.length))}px` : "";
        if (anim) { card.classList.remove("next"); void card.offsetWidth; card.classList.add("next"); }
      }
      function deal(anim) {
        row.textContent = "";
        const order = ctx.shuffle(C.row.slice());
        nanas = order.map((o, i) => {
          const el = document.createElement("button");
          el.className = "pel-nana" + (anim ? " in" : "");
          el.style.setProperty("--pc", PEELS[i % PEELS.length]);
          el.setAttribute("aria-label", o.spoken);
          el.innerHTML = '<div class="core"></div><div class="stalk"></div><div class="skin"></div><div class="flap l"></div><div class="flap r"></div>' +
            '<div class="eye l"><i></i></div><div class="eye r"><i></i></div><div class="mouth"></div><div class="plate"></div>';
          const plate = el.querySelector(".plate");
          plate.textContent = o.text;
          if (o.kind === "word") plate.style.fontSize = `calc(var(--bw) * ${Math.min(0.3, 0.8 / Math.max(2, o.text.length * 0.6))})`;
          el.querySelector(".core").innerHTML = o.right ? "🍌" : BOMB;
          row.appendChild(el);
          const n = { o, el, gone: false, peeled: false };
          el.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(n); });
          return n;
        });
      }

      let W = 0, H = 0;
      function layout() {
        W = scene.clientWidth; H = scene.clientHeight;
        const bw = Math.max(54, Math.min(W / N - 10, H * 0.26, 120));
        scene.style.setProperty("--bw", `${bw}px`);
        scene.style.setProperty("--mz", `${Math.max(70, Math.min(W * 0.28, H * 0.3, 140))}px`);
      }
      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(scene);

      function tap(n) {
        if (done || busy || ctx.ended || n.gone) return;
        busy = true; ctx.pauseTimer(6000);
        n.peeled = true;
        n.el.classList.add("peeled");
        noise(0.08, "highpass", 3000, 6000, 0.25); tone(300, 0.05, "square", 0.06);
        if (n.o.kind === "pic") ctx.say(n.o.spoken);
        ctx.later(() => (n.o.right ? yummy(n) : bomb(n)), 520);
      }
      function centreOf(el) {
        const s = scene.getBoundingClientRect(), r = el.getBoundingClientRect();
        return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 };
      }
      // the right one: the yummy banana flies to the monkey's mouth
      function yummy(n) {
        const core = n.el.querySelector(".core");
        const cr = core.getBoundingClientRect(), mr = monkey.getBoundingClientRect();
        const dx = mr.left + mr.width / 2 - (cr.left + cr.width / 2), dy = mr.top + mr.height * 0.6 - (cr.top + cr.height / 2);
        n.el.style.zIndex = 6;
        monkey.classList.add("chomp");
        core.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 20}px) scale(.8) rotate(-20deg)`, opacity: 1, offset: 0.5 }, { transform: `translate(${dx}px, ${dy}px) scale(.25) rotate(-40deg)`, opacity: 0.2 }],
          { duration: 460, easing: "ease-in", fill: "forwards" });
        ctx.later(() => {
          n.gone = true; n.el.style.visibility = "hidden";
          tone(180, 0.08, "square", 0.1); tone(140, 0.1, "square", 0.1, 0.1);
          word(TEXT.yum[step % 3], false);
          monkey.classList.remove("chomp");
          pips.querySelector(".hits").children[step].classList.add("on");
          const c = centreOf(monkey);
          ctx.confetti(fx, c.x, c.y, { count: 30 });
          step++;
          if (step >= NEED) { win(); return; }
          ctx.later(nextTarget, 500);
        }, 480);
      }
      function nextTarget() {
        if (done) return;
        ctx.pauseTimer(BEAT_MS);
        C = S[step];
        showCard(true);
        tone(98, 0.08, "square", 0.1); tone(98, 0.08, "square", 0.1, 0.16);
        ctx.later(() => { if (!done) ctx.say(C.prompt); }, 150);
        deal(true);
        busy = false;
      }
      // a wrong one: a bomb! it fizzes, shakes, then goes BOOM
      function bomb(n) {
        n.el.classList.add("lit");
        sweep(300, 900, 0.5, "sawtooth", 0.05);
        ctx.later(() => {
          n.gone = true;
          const c = centreOf(n.el);
          n.el.classList.remove("lit");
          n.el.classList.add("boom");
          const b = document.createElement("div");
          b.className = "pel-boom"; b.textContent = "💥";
          b.style.left = `${c.x}px`; b.style.top = `${c.y}px`;
          fx.appendChild(b); ctx.later(() => b.remove(), 600);
          flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go");
          scene.classList.add("shake"); ctx.later(() => scene.classList.remove("shake"), 380);
          monkey.classList.add("scared"); ctx.later(() => monkey.classList.remove("scared"), 400);
          noise(0.4, "lowpass", 1200, 100, 0.4); sweep(220, 40, 0.4, "sawtooth", 0.14);
          word(TEXT.boom, true);
          misses++;
          pips.querySelector(".misses").children[misses - 1].classList.add("miss");
          if (misses >= MISSES) {
            done = true; monkey.classList.add("sad"); ctx.lose();
            ctx.later(showRight, 500); ctx.say(C.answer);
            return;
          }
          ctx.later(() => { n.el.style.visibility = "hidden"; busy = false; ctx.pauseTimer(0); }, 350);
        }, 650);
      }
      function win() {
        if (done) return;
        done = true;
        monkey.classList.add("hop");
        [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "triangle", 0.1, i * 0.08));
        word(TEXT.win, false);
        const c = centreOf(monkey);
        ctx.confetti(fx, c.x, c.y, { count: 90 });
        ctx.say(C.answer);
        ctx.win();
      }
      function showRight() { nanas.forEach((n) => { if (!n.gone) n.el.classList.add(n.o.right ? "right" : "dim"); }); }
      function word(text, bad) {
        const e = document.createElement("div");
        e.className = "pel-word" + (bad ? " bad" : "");
        e.textContent = text;
        fx.appendChild(e);
        ctx.later(() => e.remove(), 1000);
      }
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); if (!done) ctx.say(C.prompt); });
      ctx.onTimeout(() => { done = true; monkey.classList.add("sad"); showRight(); ctx.say(C.answer); });
      function onKey(e) {
        const i = parseInt(e.key, 10) - 1;
        if (i >= 0 && i < nanas.length) { e.preventDefault(); tap(nanas[i]); }
      }
      document.addEventListener("keydown", onKey);

      showCard(false);
      deal(false);
      ctx.say(C.prompt);
      ctx.reveal(card);
      // Tutorial: point at the card, then peel the right banana; again for each new target.
      ctx.tutorial(S.map((s) => s.target), async (f) => {
        await f.point(card, 800);
        for (let k = 0; k < NEED && !done; k++) {
          await f.until(() => !busy && step === k, 5000);
          if (k) await f.point(card, 500);
          const n = nanas.find((x) => x.o.right);
          await f.tap(n.el);
          await f.until(() => step > k || done, 3000);
          await f.step();
        }
      });
      return () => { done = true; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
