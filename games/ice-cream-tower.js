// ICE CREAM TOWER — a drop-it game (`choiceRows`, one card for the round; Claude's idea, 2026-12-22, for Sunny Sands).
// A beach. Along the top, an ice-cream stall's counter holds a row of googly-eyed scoops, each with a sign; the card
// shows the target. At the bottom a hungry googly-eyed CONE runs back and forth across the sand on little legs. Tap a
// scoop to drop it: it falls straight down. If the cone is under it, it lands on top. The right one stacks up (YUM!)
// and the counter fills with new scoops; a wrong one turns green and stinky, and the cone spits it out (BLEH!, ✕).
// Miss the cone and it SPLATs on the sand (no ✕, just time) and a new scoop pops back on the counter.
// Stack 3 right scoops to win; 2 yucky ones lose.
(function () {
  const TEXT = {
    name: { en: "Ice Cream Tower" },
    icon: "🍦",
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find it on a scoop."],
        ["🏃", "The cone runs back and forth. Wait until it's under the right scoop!"],
        ["👆", "Tap the scoop to drop it. Stack 3 right scoops to win!"],
      ],
      tips: [
        "Missed the cone? SPLAT! Just try again.",
        "A wrong scoop is yucky: BLEH! Two and you lose.",
        "Tap the card to hear it again.",
      ],
    } }),
    instruction: { en: "DROP THE\nRIGHT SCOOP!" },
    yum: ["YUM!", "STACK!", "TALLER!"], bleh: "BLEH!", oops: "OOPS!", win: "SUPER TOWER!",
  };
  const NEED = 3, MISSES = 2;
  const FLAVOURS = ["#ff9ad5", "#fff3c4", "#7a4a2a", "#9be37a", "#ffcf3a", "#b58cff", "#ff6b6b"];
  const CSS = `
  .ict { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding:4px 0 6px; }
  .ict-top { flex:none; display:flex; align-items:center; gap:12px; min-height:60px; }
  .ict-card { min-width:84px; padding:2px 14px; background:#fff; color:#111; border:5px solid #111; border-radius:14px; box-shadow:0 5px 0 #111; font-size:40px; line-height:1.2; text-align:center; cursor:pointer; white-space:nowrap; touch-action:manipulation; }
  .ict-pips { display:flex; flex-direction:column; gap:4px; }
  .ict-row2 { display:flex; gap:5px; }
  .ict-pip { width:22px; height:22px; border:3px solid #111; border-radius:50%; background:#fff; font-size:12px; line-height:1; display:flex; align-items:center; justify-content:center; }
  .ict-pip.on { background:#ff9ad5; } .ict-pip.on::after { content:"🍦"; }
  .ict-pip.miss { background:#444; } .ict-pip.miss::after { content:"✕"; color:#fff; font-weight:900; }
  .ict-scene { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:linear-gradient(#7fd6ff 0 52%, #2fa8e0 52% 62%, #ffe3a1 62%); }
  .ict-scene.shake { animation:ict-shake .35s linear; }
  .ict-sun { position:absolute; right:6%; top:30%; width:50px; height:50px; background:#ffd400; border:4px solid #111; border-radius:50%; box-shadow:0 0 0 8px rgba(255,212,0,.35); }
  .ict-wave { position:absolute; left:0; right:0; top:52%; height:10px; background:radial-gradient(circle at 10px -2px, transparent 9px, #fff 10px) 0 0 / 20px 10px repeat-x; animation:ict-wave 2s linear infinite; }
  .ict-brolly { position:absolute; left:6%; top:46%; width:90px; height:46px; background:repeating-conic-gradient(from -90deg at 50% 100%, #ff4d6d 0 30deg, #fff 30deg 60deg); border:4px solid #111; border-bottom:none; border-radius:90px 90px 0 0; }
  .ict-brolly::after { content:""; position:absolute; left:calc(50% - 3px); top:100%; width:6px; height:70px; background:#6b4a1f; border:2px solid #111; }
  /* the stall: a striped awning and a counter with the scoops */
  .ict-awn { position:absolute; left:0; right:0; top:0; height:9%; background:repeating-linear-gradient(90deg, #ff4d6d 0 30px, #fff 30px 60px); border-bottom:5px solid #111; z-index:3; }
  .ict-awn::after { content:""; position:absolute; left:0; right:0; top:100%; height:14px; background:radial-gradient(circle at 15px 0, #ff4d6d 13px, transparent 14px) 0 0 / 60px 14px repeat-x, radial-gradient(circle at 45px 0, #fff 13px, transparent 14px) 0 0 / 60px 14px repeat-x; }
  .ict-counter { position:absolute; left:0; right:0; top:calc(9% + var(--sz) * 1.05); height:12px; background:#a8682f; border-top:4px solid #111; border-bottom:4px solid #111; z-index:2; }
  .ict-slot { position:absolute; top:9%; width:var(--sz); height:calc(var(--sz) * 1.05); margin-left:calc(var(--sz) * -.5); z-index:4; }
  .ict-guide { position:absolute; top:calc(9% + var(--sz) * 1.05 + 12px); bottom:16%; width:0; border-left:4px dashed rgba(255,255,255,.75); z-index:1; pointer-events:none; }
  .ict-scoop { position:absolute; left:0; top:0; width:var(--sz); height:var(--sz); background:none; border:none; padding:0; cursor:pointer; touch-action:manipulation; font:inherit; }
  .ict-scoop.in { animation:ict-in .35s cubic-bezier(.2,1.6,.4,1) both; }
  .ict-ball { position:absolute; inset:4% 4% 8% 4%; background:var(--fl); border:5px solid #111; border-radius:50% 50% 44% 44%; }
  .ict-ball::after { content:""; position:absolute; left:-6%; right:-6%; bottom:-10%; height:28%; background:var(--fl);
    border:5px solid #111; border-top:none; border-radius:0 0 40% 40%; clip-path:polygon(0 0, 100% 0, 100% 100%, 85% 60%, 70% 100%, 55% 55%, 40% 100%, 25% 60%, 10% 100%, 0 70%); }
  .ict-scoop .eye { position:absolute; top:12%; width:22%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; z-index:2; }
  .ict-scoop .eye.l { left:24%; } .ict-scoop .eye.r { left:54%; width:19%; top:15%; }
  .ict-scoop .eye i { position:absolute; left:26%; top:28%; width:48%; aspect-ratio:1; background:#111; border-radius:50%; animation:ict-goggle 1.3s ease-in-out infinite; }
  .ict-scoop .plate { position:absolute; left:10%; right:10%; top:44%; height:40%; background:#fff; border:4px solid #111; border-radius:10px; display:flex; align-items:center; justify-content:center;
    font-size:calc(var(--sz) * .3); line-height:1; color:#111; white-space:nowrap; z-index:3; }
  .ict-scoop.yuck .ict-ball, .ict-scoop.yuck .ict-ball::after { background:#7da84a; }
  .ict-scoop.yuck::before { content:"💨"; position:absolute; right:-24%; top:-20%; font-size:calc(var(--sz) * .4); animation:ict-stink .4s ease-in-out infinite alternate; }
  .ict-scoop.right .plate { box-shadow:0 0 0 5px #fff, 0 0 0 10px #00b86b; }
  .ict-scoop.dim { opacity:.4; }
  .ict-scoop.small .plate { font-size:calc(var(--sz) * .26); }
  /* the cone runner */
  .ict-cone { position:absolute; left:0; bottom:3%; width:var(--cw); height:calc(var(--cw) * 1.25); margin-left:calc(var(--cw) * -.5); z-index:5; pointer-events:none; }
  .ict-cone .body { position:absolute; left:0; right:0; top:0; height:78%; background:repeating-linear-gradient(45deg, transparent 0 9px, rgba(120,60,10,.45) 9px 12px), repeating-linear-gradient(-45deg, transparent 0 9px, rgba(120,60,10,.45) 9px 12px), #e7a64f;
    border:5px solid #111; clip-path:polygon(0 0, 100% 0, 50% 100%); }
  .ict-cone .rim { position:absolute; left:-4%; right:-4%; top:-4%; height:16%; background:#d99038; border:5px solid #111; border-radius:8px; z-index:2; }
  .ict-cone .eye { position:absolute; top:14%; width:24%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; z-index:3; }
  .ict-cone .eye.l { left:20%; } .ict-cone .eye.r { left:54%; width:21%; top:16%; }
  .ict-cone .eye i { position:absolute; left:26%; top:28%; width:48%; aspect-ratio:1; background:#111; border-radius:50%; animation:ict-goggle 1.1s ease-in-out infinite; }
  .ict-cone .mouth { position:absolute; left:34%; top:36%; width:32%; height:12%; background:#5a0f1e; border:3px solid #111; border-radius:0 0 99px 99px; z-index:3; }
  .ict-cone.bleh .mouth { height:16%; border-radius:99px 99px 0 0; background:#7da84a; }
  .ict-cone.bleh { animation:ict-shake .35s linear; }
  .ict-cone .leg { position:absolute; bottom:0; width:6px; height:26%; background:#111; border-radius:3px; transform-origin:50% 0; animation:ict-run .25s linear infinite alternate; }
  .ict-cone .leg::after { content:""; position:absolute; left:-6px; bottom:-4px; width:16px; height:8px; background:#ff4d6d; border:2px solid #111; border-radius:8px 8px 3px 3px; }
  .ict-cone .leg.l { left:38%; } .ict-cone .leg.r { left:56%; animation-delay:-.25s; }
  .ict-stack { position:absolute; left:0; right:0; bottom:calc(100% - var(--cw) * .12); }
  .ict-stack .ict-scoop { position:absolute; left:50%; top:auto; margin-left:calc(var(--sz) * -.5); pointer-events:none; }
  .ict-stack.wob { animation:ict-wob .5s ease-in-out infinite alternate; transform-origin:50% 100%; }
  .ict-splat { position:absolute; width:var(--sz); height:calc(var(--sz) * .4); margin-left:calc(var(--sz) * -.5); background:var(--fl); border:4px solid #111; border-radius:50%; z-index:2; animation:ict-splat 1.2s ease-out forwards; }
  .ict-fx { position:absolute; inset:0; pointer-events:none; z-index:9; }
  .ict-word { position:absolute; left:50%; top:30%; transform:translate(-50%, -50%) rotate(-8deg); font-size:2.3rem; color:#ff9ad5; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:ict-word 1s ease-out forwards; }
  .ict-word.bad { color:#9be37a; }
  @keyframes ict-in { from { transform:translateY(-120%); opacity:0; } }
  @keyframes ict-goggle { 0%, 100% { transform:translate(-16%, 0); } 50% { transform:translate(16%, -12%); } }
  @keyframes ict-run { from { transform:rotate(-25deg); } to { transform:rotate(25deg); } }
  @keyframes ict-wob { from { transform:rotate(-3deg); } to { transform:rotate(3deg); } }
  @keyframes ict-wave { to { background-position:20px 0; } }
  @keyframes ict-stink { to { transform:translateY(-6px) scale(1.1); } }
  @keyframes ict-splat { 0% { transform:scale(.3, 1.6); } 20% { transform:scale(1.3, .8); } 70% { opacity:1; } to { transform:scale(1.2, .6); opacity:0; } }
  @keyframes ict-shake { 20% { translate:-7px 3px; } 40% { translate:6px -3px; } 60% { translate:-5px 2px; } 80% { translate:4px -2px; } }
  @keyframes ict-word { from { opacity:1; transform:translate(-50%, -50%) rotate(-8deg) scale(.5); } 25% { transform:translate(-50%, -60%) rotate(-8deg) scale(1.15); }
    75% { opacity:1; } to { opacity:0; transform:translate(-50%, -110%) rotate(-8deg); } }
  @media (prefers-reduced-motion: reduce) { .ict-word, .ict-scoop .eye i, .ict-cone .eye i, .ict-cone .leg, .ict-stack.wob, .ict-wave, .ict-scoop.in, .ict-scene.shake { animation:none !important; } }
  `;
  function injectCss() {
    if (document.getElementById("ict-css")) return;
    const s = document.createElement("style"); s.id = "ict-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  const SCOOP = '<div class="ict-ball"></div><div class="eye l"><i></i></div><div class="eye r"><i></i></div><div class="plate"></div>';

  registerMicrogame({
    id: "ice-cream-tower",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 25000, // (you, 2026-12-26: 15 s was too short)
    hardBonusMs: 4000,
    input: "tap",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { tone, sweep, noise } = ctx.sfx;
      const N = speed >= 1.75 ? 4 : 3;
      const R = ctx.choiceRows(NEED + MISSES + 1, N, { lowercase: true });
      let ri = 0;

      const wrap = document.createElement("div");
      wrap.className = "ict";
      wrap.innerHTML = '<div class="ict-top"><div class="ict-card"></div><div class="ict-pips">' +
        `<div class="ict-row2 hits">${'<span class="ict-pip"></span>'.repeat(NEED)}</div><div class="ict-row2 misses">${'<span class="ict-pip"></span>'.repeat(MISSES)}</div></div></div>` +
        '<div class="ict-scene"><div class="ict-wave"></div><div class="ict-brolly"></div><div class="ict-awn"></div><div class="ict-counter"></div>' +
        '<div class="ict-cone"><div class="leg l"></div><div class="leg r"></div><div class="body"></div><div class="rim"></div><div class="eye l"><i></i></div><div class="eye r"><i></i></div><div class="mouth"></div><div class="ict-stack"></div></div>' +
        '<div class="ict-fx"></div></div>';
      ctx.root.appendChild(wrap);
      const card = wrap.querySelector(".ict-card"), pips = wrap.querySelector(".ict-pips"), scene = wrap.querySelector(".ict-scene");
      window.Core.scenery(scene, [["sail", 76, 55, 11], ["palm", 94, 76, 34], ["castle", 22, 94, 20], ["star5", 80, 95, 8], ["island", 38, 53, 15, { wide: true }]]);
      const cone = wrap.querySelector(".ict-cone"), stack = wrap.querySelector(".ict-stack"), fx = wrap.querySelector(".ict-fx");
      card.textContent = R.cardText;
      card.style.fontSize = R.cardText.length > 2 ? `${Math.max(22, Math.min(40, 170 / R.cardText.length))}px` : "";

      let slots = [], guides = [];
      let hits = 0, misses = 0, done = false, busy = false;
      let W = 0, H = 0, sz = 80, cw = 80, coneX = 0, dir = 1;
      const colX = (i) => W * ((i + 0.5) / N);

      function layout() {
        W = scene.clientWidth; H = scene.clientHeight;
        sz = Math.max(56, Math.min(W / N - 16, H * 0.2, 120));
        cw = Math.max(60, Math.min(sz * 1.05, W * 0.24));
        scene.style.setProperty("--sz", `${sz}px`); scene.style.setProperty("--cw", `${cw}px`);
        slots.forEach((s, i) => { s.el.style.left = `${colX(i)}px`; guides[i].style.left = `${colX(i) - 2}px`; });
        if (!coneX) coneX = W * 0.2;
        restack();
      }
      function fill(i, anim) {
        const row = R.rows[ri];
        const o = row[i];
        const s = slots[i];
        s.el.innerHTML = "";
        const b = document.createElement("button");
        b.className = "ict-scoop" + (anim ? " in" : "") + (o.kind === "word" && o.text.length > 3 ? " small" : "");
        b.style.setProperty("--fl", FLAVOURS[(i * 3 + ri) % FLAVOURS.length]);
        b.setAttribute("aria-label", o.spoken);
        b.innerHTML = SCOOP;
        const plate = b.querySelector(".plate");
        plate.textContent = o.text;
        if (o.kind === "word") plate.style.fontSize = `calc(var(--sz) * ${Math.min(0.28, 0.7 / Math.max(2, o.text.length * 0.6))})`;
        b.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(i); });
        s.el.appendChild(b);
        s.o = o; s.b = b; s.empty = false;
      }
      function deal(anim) {
        if (!slots.length) for (let i = 0; i < N; i++) {
          const el = document.createElement("div"); el.className = "ict-slot"; scene.appendChild(el);
          const g = document.createElement("div"); g.className = "ict-guide"; scene.appendChild(g);
          slots.push({ el }); guides.push(g);
        }
        for (let i = 0; i < N; i++) fill(i, anim);
        layout();
      }
      let stackEls = [];
      function restack() { stackEls.forEach((e, k) => { e.style.bottom = `${k * sz * 0.62}px`; }); stack.classList.toggle("wob", stackEls.length >= 2 && !reduceMotion); }

      // the cone runs back and forth (it slows down near each end, like it's turning round)
      let last = 0;
      const v = () => W * 0.00015 * (0.85 + speed * 0.35);
      function run(t) {
        const dt = last ? Math.min(50, t - last) : 16; last = t;
        if (!done) {
          coneX += dir * v() * dt;
          const lo = W * 0.5 / N, hi = W - lo;
          if (coneX < lo) { coneX = lo; dir = 1; }
          if (coneX > hi) { coneX = hi; dir = -1; }
        }
        cone.style.transform = `translateX(${coneX}px) scaleX(${dir < 0 ? -1 : 1})`;
        stack.style.transform = dir < 0 ? "scaleX(-1)" : "";
        ctx.raf(run);
      }

      const coneTop = () => H * 0.97 - cw * 1.25 + cw * 0.1 - stackEls.length * sz * 0.62;
      function tap(i) {
        const s = slots[i];
        if (done || busy || ctx.ended || s.empty) return;
        busy = true; s.empty = true;
        ctx.pauseTimer(6000); // the clock stops while it plays out (until you can tap again)
        if (s.o.kind === "pic") ctx.say(s.o.spoken);
        const b = s.b, o = s.o;
        const x0 = colX(i), y0 = H * 0.09;
        const fall = Math.max(260, 420 / Math.sqrt(speed));
        // where will the cone be when it lands?
        let cx = coneX, d = dir;
        for (let t = 0; t < fall; t += 16) { cx += d * v() * 16; const lo = W * 0.5 / N, hi = W - lo; if (cx < lo) { cx = lo; d = 1; } if (cx > hi) { cx = hi; d = -1; } }
        const caught = Math.abs(cx - x0) < Math.max(cw * 0.55, W / N * 0.42);
        const yEnd = caught ? coneTop() - sz * 0.75 : H * 0.88 - sz;
        sweep(900, 300, fall / 1000, "sine", 0.05);
        b.style.position = "absolute";
        const fly = b;
        fly.style.left = `${x0 - sz / 2}px`; fly.style.top = `${y0}px`;
        fx.appendChild(fly);
        if (!reduceMotion) fly.animate([{ transform: "translateY(0)" }, { transform: `translateY(${yEnd - y0}px)` }], { duration: fall, easing: "cubic-bezier(.5,0,1,1)", fill: "forwards" });
        ctx.later(() => {
          fly.remove();
          if (!caught) return splat(i, x0, o);
          if (o.right) stackUp(o, i); else yuck(o, i);
        }, fall);
      }
      function splat(i, x, o) {
        const p = document.createElement("div");
        p.className = "ict-splat";
        p.style.setProperty("--fl", FLAVOURS[(i * 3 + ri) % FLAVOURS.length]);
        p.style.left = `${x}px`; p.style.top = `${H * 0.86}px`;
        scene.appendChild(p); ctx.later(() => p.remove(), 1250);
        noise(0.25, "lowpass", 900, 200, 0.4);
        word(TEXT.oops, true);
        ctx.later(() => { if (done) return; fill(i, true); layout(); busy = false; ctx.pauseTimer(0); }, 500);
      }
      function stackUp(o, i) {
        const el = document.createElement("div");
        el.className = "ict-scoop" + (o.kind === "word" && o.text.length > 3 ? " small" : "");
        el.style.setProperty("--fl", FLAVOURS[(i * 3 + ri) % FLAVOURS.length]);
        el.innerHTML = SCOOP;
        el.querySelector(".plate").textContent = o.text;
        stack.appendChild(el); stackEls.push(el); restack();
        if (!reduceMotion) el.animate([{ transform: "scale(1.3, .7)" }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,1.8,.4,1)" });
        tone(523, 0.08, "triangle", 0.1); tone(659, 0.1, "triangle", 0.1, 0.08);
        word(TEXT.yum[hits % TEXT.yum.length], false);
        ctx.confetti(fx, coneX, coneTop(), { count: 30 });
        pips.querySelector(".hits").children[hits].classList.add("on");
        hits++;
        if (hits >= NEED) { win(); return; }
        ctx.later(() => { if (done) return; ri++; deal(true); busy = false; ctx.pauseTimer(0); }, 450);
      }
      function yuck(o, i) {
        // it lands, goes green and stinky, and the cone spits it out
        const el = document.createElement("div");
        el.className = "ict-scoop yuck";
        el.style.setProperty("--fl", FLAVOURS[(i * 3 + ri) % FLAVOURS.length]);
        el.innerHTML = SCOOP;
        el.querySelector(".plate").textContent = o.text;
        stack.appendChild(el); stackEls.push(el); restack();
        cone.classList.add("bleh");
        word(TEXT.bleh, true);
        sweep(300, 90, 0.4, "sawtooth", 0.1);
        misses++;
        pips.querySelector(".misses").children[misses - 1].classList.add("miss");
        ctx.later(() => {
          stackEls.pop(); restack();
          const r = el.getBoundingClientRect(), sr = scene.getBoundingClientRect();
          const fly = el; fly.style.position = "absolute"; fly.style.left = `${r.left - sr.left}px`; fly.style.top = `${r.top - sr.top}px`; fly.style.margin = "0"; fly.style.bottom = "auto";
          fx.appendChild(fly);
          const side = coneX < W / 2 ? 1 : -1;
          if (!reduceMotion) fly.animate([{ transform: "none" }, { transform: `translate(${side * W * 0.6}px, ${-H * 0.3}px) rotate(${side * 540}deg)`, opacity: 0.2 }], { duration: 700, easing: "ease-out", fill: "forwards" });
          ctx.later(() => fly.remove(), 720);
          noise(0.2, "highpass", 1500, 3000, 0.3);
          cone.classList.remove("bleh");
          if (misses >= MISSES) { done = true; ctx.lose(); showRight(); ctx.say(R.answer); return; }
          ctx.later(() => { if (done) return; ri++; deal(true); busy = false; ctx.pauseTimer(0); }, 300);
        }, 600);
      }
      function win() {
        if (done) return;
        done = true;
        [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "triangle", 0.1, i * 0.08));
        ctx.later(() => word(TEXT.win, false), 450);
        ctx.confetti(fx, coneX, coneTop(), { count: 90 });
        ctx.say(R.answer);
        ctx.win();
      }
      function showRight() { slots.forEach((s) => { if (s.b && !s.empty) s.b.classList.add(s.o.right ? "right" : "dim"); }); }
      function word(text, bad) {
        const e = document.createElement("div");
        e.className = "ict-word" + (bad ? " bad" : "");
        e.textContent = text;
        fx.appendChild(e);
        ctx.later(() => e.remove(), 1000);
      }
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); if (!done) ctx.say(R.prompt); });
      ctx.onTimeout(() => { done = true; cone.classList.add("bleh"); showRight(); ctx.say(R.answer); });
      function onKey(e) {
        const i = parseInt(e.key, 10) - 1;
        if (i >= 0 && i < N) { e.preventDefault(); tap(i); }
      }
      document.addEventListener("keydown", onKey);

      deal(false);
      const ro = new ResizeObserver(layout);
      ro.observe(scene);
      ctx.raf(run);
      ctx.say(R.prompt);
      ctx.reveal(card);
      // Tutorial: point at the card, wait for the cone to come under the right scoop, and drop it.
      ctx.tutorial(R.target, async (f) => {
        await f.point(card, 800);
        for (let k = 0; k < NEED && !done; k++) {
          await f.until(() => !busy && hits === k, 5000);
          const i = slots.findIndex((s) => s.o && s.o.right && !s.empty);
          await f.point(slots[i].b, 400);
          await f.until(() => Math.abs(coneX + dir * v() * 300 - colX(i)) < W / N * 0.25, 6000);
          await f.tapNow(slots[i].b);
          await f.until(() => hits > k || done, 3000);
          await f.step();
        }
      });
      return () => { done = true; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
