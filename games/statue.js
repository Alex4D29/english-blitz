// STATUE. A museum at night (redrawn 2026-12-28): a grumpy guard monster (googly eyes) sits at the top of a hall with 3 snacks on its shelf,
// each with an answer. The card shows the target. HOLD your finger down to sneak your character up the hall
// (slide your finger left or right to steer); the guard now and then turns round: when its eyes go RED you must
// LET GO and freeze like a statue! Moving while it's looking = CAUGHT (back to the start, ✕). Reach the right
// snack to win; reaching a wrong one (EW!) also sends you back with a ✕. 3 ✕ lose.
(function () {
  const TEXT = {
    name: { en: "Statue" },
    icon: "🗿",
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find it on the guard's shelf."],
        ["👆", "Hold your finger down to sneak up. Slide left or right to steer."],
        ["🗿", "When the guard turns round, LET GO and freeze like a statue!"],
      ],
      tips: [
        "Green light: sneak! Red light: freeze!",
        "If you move while it's looking, you go back to the start.",
        "Tap the card to hear it again.",
      ],
    } }),
    instruction: { en: "SNEAK AND\nFREEZE!" },
    freeze: "FREEZE!", caught: "CAUGHT!", yum: "YUM!", ew: "EW!",
  };
  const MISSES = 3;
  const PAINT = {
    a: '<rect width="120" height="100" fill="#8fd3ff"/><circle cx="60" cy="56" r="34" fill="#7ed957"/><circle cx="48" cy="48" r="11" fill="#fff"/><circle cx="74" cy="47" r="9" fill="#fff"/><circle cx="50" cy="50" r="5" fill="#111"/><circle cx="73" cy="49" r="4" fill="#111"/><path d="M42 70 Q60 82 80 68" fill="none"/>',
    b: '<rect width="120" height="100" fill="#ff9be0"/><path d="M22 92 Q20 30 60 28 Q100 30 98 92 Z" fill="#ffd400"/><circle cx="48" cy="54" r="10" fill="#fff"/><circle cx="72" cy="54" r="8" fill="#fff"/><circle cx="49" cy="55" r="4" fill="#111"/><circle cx="72" cy="55" r="4" fill="#111"/><path d="M34 74 Q46 62 60 72 Q74 62 86 74 Q72 80 60 74 Q48 80 34 74 Z" fill="#5a2f10"/>',
  };
  const PIC = (k) => `<svg class="sta-pic ${k}" viewBox="-12 -12 144 124" aria-hidden="true"><rect x="-8" y="-8" width="136" height="116" rx="6" fill="#ffb93c" stroke="#111" stroke-width="6"/><g stroke="#111" stroke-width="4">${PAINT[k]}</g></svg>`;
  // left: a stone head on a block; right: a dinosaur skeleton
  const PROPS = `<svg class="sta-prop l" viewBox="0 0 200 330" aria-hidden="true"><g stroke="#111" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M20 210 H180 V320 H20 Z" fill="#e8e0d0"/><path d="M8 196 H192 V222 H8 Z M8 304 H192 V326 H8 Z" fill="#fff8ea"/><path d="M48 196 Q36 70 62 34 Q100 6 138 34 Q164 70 152 196 Z" fill="#9aa1ad"/><path d="M54 84 Q100 60 146 84 L142 100 Q100 80 58 100 Z" fill="#7d8491"/><path d="M88 92 L80 146 H120 L112 92" fill="#b4bac5"/><circle cx="72" cy="110" r="13" fill="#fff"/><circle cx="130" cy="110" r="11" fill="#fff"/><circle cx="76" cy="112" r="6" fill="#111"/><circle cx="127" cy="112" r="5" fill="#111"/><path d="M70 170 Q100 160 130 170" fill="none"/></g></svg>
    <svg class="sta-prop r" viewBox="0 0 260 330" aria-hidden="true"><g stroke="#111" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M10 288 H250 V326 H10 Z" fill="#e8e0d0"/><g fill="none" stroke-width="20"><path d="M96 74 Q120 150 172 170 Q222 190 246 130 M120 180 L108 284 M170 182 L190 284 M104 142 L74 168"/></g><g fill="none" stroke="#fff8e6" stroke-width="9"><path d="M96 74 Q120 150 172 170 Q222 190 246 130 M120 180 L108 284 M170 182 L190 284 M104 142 L74 168"/></g><path d="M118 146 Q104 190 128 212 M140 158 Q128 204 150 222 M162 166 Q156 206 176 218" fill="none" stroke-width="15"/><path d="M118 146 Q104 190 128 212 M140 158 Q128 204 150 222 M162 166 Q156 206 176 218" fill="none" stroke="#fff8e6" stroke-width="6"/><path d="M14 62 Q20 16 84 14 Q134 20 122 66 Q112 90 84 84 L78 106 Q40 112 20 96 L24 82 Q10 78 14 62 Z" fill="#fff8e6"/><path d="M24 82 l10 10 l9 -10 l9 10 l9 -10 l9 10 l10 -9" fill="none" stroke-width="4"/><circle cx="82" cy="44" r="17" fill="#fff"/><circle cx="79" cy="46" r="8" fill="#111"/></g></svg>`;
  const CSS = `
  .sta-wall { position:absolute; left:0; right:0; top:0; height:40%; background:linear-gradient(#111 0 0) 0 76%/100% 4px no-repeat, linear-gradient(transparent 0 76%, #7a3b52 76%), repeating-linear-gradient(90deg, #b9607d 0 34px, #ad5572 34px 68px); border-bottom:5px solid #111; box-sizing:border-box; }
  .sta-floor { position:absolute; left:-20%; right:-20%; top:40%; bottom:0; perspective:700px; overflow:hidden; } .sta-floor i { position:absolute; inset:0 -30% -20%; transform:rotateX(38deg); transform-origin:50% 0; background:conic-gradient(#e9dcc4 25%, #cdb894 0 50%, #e9dcc4 0 75%, #cdb894 0) 50% 0/130px 130px; }
  .sta-rug { position:absolute; left:50%; top:40%; bottom:0; width:46%; transform:translateX(-50%); clip-path:polygon(34% 0, 66% 0, 100% 100%, 0 100%); background:linear-gradient(#24479b, #3f74d9); }
  .sta-pic { position:absolute; top:4%; height:23%; transform:translateX(-50%); } .sta-pic.a { left:var(--pa); } .sta-pic.b { left:calc(100% - var(--pa)); }
  .sta-prop { position:absolute; height:44%; bottom:5%; pointer-events:none; } .sta-prop.l { left:.8%; } .sta-prop.r { right:.8%; }
  .sta-hall.slim :is(.sta-prop, .sta-pic) { display:none; }
  .sta-shelf::after { content:""; position:absolute; left:2%; right:2%; bottom:-1%; height:5.5%; background:#a8713a; border:4px solid #111; border-radius:8px; box-sizing:content-box; z-index:-1; }
  .sta-guard .badge { position:absolute; left:42%; top:.5%; width:16%; aspect-ratio:1; background:#ffd400; border:4px solid #111; border-radius:50%; z-index:4; } .sta-guard.away .badge { opacity:0; }
  .sta-guard .tache { position:absolute; left:30%; top:42%; width:40%; height:8%; background:#5a2f10; border:3px solid #111; border-radius:60% 60% 40% 40%; z-index:4; } .sta-guard.away .tache { opacity:0; }
  .sta-guard .brow { position:absolute; top:19%; width:20%; height:6%; background:#111; border-radius:9px; z-index:4; } .sta-guard .brow.l { left:23%; transform:rotate(14deg); } .sta-guard .brow.r { left:55%; transform:rotate(-14deg); } .sta-guard.away .brow { opacity:0; }
  .sta-me.freeze::after { content:""; position:absolute; left:4%; right:4%; top:90%; height:26%; background:#b4bac5; border:4px solid #111; border-radius:6px; }
  .sta { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding:4px 0 6px; touch-action:none; user-select:none; }
  .sta-top { flex:none; display:flex; align-items:center; gap:12px; min-height:60px; }
  .sta-card { min-width:84px; padding:2px 14px; background:#fff; color:#111; border:5px solid #111; border-radius:14px; box-shadow:0 5px 0 #111; font-size:40px; line-height:1.2; text-align:center; cursor:pointer; white-space:nowrap; }
  .sta-pips { display:flex; gap:5px; }
  .sta-pip { width:22px; height:22px; border:3px solid #111; border-radius:50%; background:#fff; font-size:12px; display:flex; align-items:center; justify-content:center; }
  .sta-pip.miss { background:#444; } .sta-pip.miss::after { content:"✕"; color:#fff; font-weight:900; }
  .sta-hall { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:#cdb894; }
  .sta-hall::before { content:""; position:absolute; inset:0; z-index:8; pointer-events:none; border-radius:11px; transition:box-shadow .2s; }   /* the light round the hall: go, careful, freeze */
  .sta-hall.green::before { box-shadow:inset 0 0 0 6px rgba(61,220,132,.7); }
  .sta-hall.warn::before { box-shadow:inset 0 0 0 8px rgba(255,170,0,.9); }
  .sta-hall.red::before { box-shadow:inset 0 0 0 10px rgba(255,46,59,.85); }
  .sta-shelf { position:absolute; left:0; right:0; top:0; height:40%; z-index:3; box-sizing:border-box; display:flex; justify-content:space-around; align-items:flex-end; padding-bottom:2%; }
  .sta-snack { width:var(--sw); height:var(--sw); background:#fff; border:5px solid #111; border-radius:18px; box-shadow:0 4px 0 #111; display:flex; align-items:center; justify-content:center;
    font-size:calc(var(--sw) * .55); line-height:1; color:#111; white-space:nowrap; z-index:3; }
  .sta-snack.right { background:#7dff9a; box-shadow:0 0 0 5px #fff, 0 0 0 10px #00b86b; }
  .sta-snack.bad { background:#ff8a99; }
  .sta-snack.dim { opacity:.45; }
  .sta-guard { position:absolute; left:50%; top:3px; width:var(--gz); height:var(--gz); margin-left:calc(var(--gz) * -.5); z-index:2; pointer-events:none; transform-origin:50% 100%; }
  .sta-guard .turner { position:absolute; inset:0; }
  .sta-guard.turning .turner { animation:sta-turn var(--tt) ease-in-out forwards; }
  .sta-guard.back-now .turner .eye, .sta-guard.back-now .turner .mouth { opacity:0; }
  .sta-guard .body { position:absolute; inset:9% 8% 0 8%; background:#7b5cff; border:5px solid #111; border-radius:50% 50% 38% 38%; }
  .sta-guard .cap { position:absolute; left:18%; right:18%; top:0; height:19%; background:#1b2a6b; border:5px solid #111; border-radius:50% 50% 8px 8px; z-index:2; }
  .sta-guard .back { position:absolute; inset:9% 8% 0 8%; background:#5a3fd0; border:5px solid #111; border-radius:50% 50% 38% 38%; z-index:3; opacity:0; transition:opacity .15s; }
  .sta-guard.away .back { opacity:1; }
  .sta-guard.away .eye, .sta-guard.away .mouth { opacity:0; }
  .sta-guard .eye { position:absolute; top:22%; width:22%; aspect-ratio:1; background:#fff; border:4px solid #111; border-radius:50%; z-index:3; }
  .sta-guard .eye.l { left:24%; } .sta-guard .eye.r { left:54%; width:18%; top:24%; }
  .sta-guard .eye i { position:absolute; left:28%; top:30%; width:46%; aspect-ratio:1; background:#111; border-radius:50%; }
  .sta-guard.look .eye { background:#ff3b3b; } .sta-guard.look .eye i { background:#fff; }
  .sta-guard .mouth { position:absolute; left:38%; top:49%; width:24%; height:7%; background:#5a0f1e; border:3px solid #111; border-radius:0 0 99px 99px; z-index:3; }
  .sta-guard.look .mouth { border-radius:99px 99px 0 0; height:7%; }
  .sta-cone { position:absolute; left:50%; top:0; z-index:1; pointer-events:none; transform-origin:50% 0; transform:rotate(180deg); opacity:0;
    clip-path:polygon(50% 0, 0 100%, 100% 100%); background:linear-gradient(rgba(255,40,50,.85), rgba(255,40,50,.25)); }
  .sta-warn { position:absolute; left:50%; top:-6px; transform:translateX(-50%); font-size:calc(var(--gz) * .5); z-index:5; opacity:0; }
  .sta-guard.warn .sta-warn { opacity:1; animation:sta-pulse .2s ease-in-out infinite alternate; }
  .sta-me { transition:filter .2s; position:absolute; left:0; top:0; width:var(--mz); height:var(--mz); margin:calc(var(--mz) * -.5) 0 0 calc(var(--mz) * -.5); z-index:6; pointer-events:none; }
  .sta-me.walk { animation:sta-step .5s ease-in-out infinite alternate; }
  .sta-me.glide { transition:transform .6s cubic-bezier(.3,.7,.3,1), filter .2s; }
  .sta-me.freeze { filter:grayscale(1) contrast(1.1); }
  .sta-fx { position:absolute; inset:0; pointer-events:none; z-index:9; }
  .sta-word { position:absolute; left:50%; top:45%; transform:translate(-50%, -50%) rotate(-8deg); font-size:2.4rem; color:#ffd400; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:sta-word 1s ease-out forwards; }
  .sta-word.bad { color:#ff4d6d; } .sta-word.cool { color:#5ee7ff; }
  @keyframes sta-turn { 0% { transform:scaleX(1) rotate(0); } 12% { transform:scaleX(1) rotate(-5deg); } 24% { transform:scaleX(1) rotate(5deg); } 36% { transform:scaleX(1) rotate(-5deg); } 50% { transform:scaleX(.04); } 100% { transform:scaleX(1); } }
  @keyframes sta-pulse { to { transform:translateX(-50%) scale(1.25); } }
  @keyframes sta-step { from { rotate:-3deg; } to { rotate:3deg; translate:0 -3px; } }
  @keyframes sta-word { from { opacity:1; transform:translate(-50%, -50%) rotate(-8deg) scale(.5); } 25% { transform:translate(-50%, -60%) rotate(-8deg) scale(1.15); }
    75% { opacity:1; } to { opacity:0; transform:translate(-50%, -110%) rotate(-8deg); } }
  @media (prefers-reduced-motion: reduce) { .sta-word, .sta-me.walk, .sta-guard.warn { animation:none !important; } }
  `;
  function injectCss() {
    if (document.getElementById("sta-css")) return;
    const s = document.createElement("style"); s.id = "sta-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  registerMicrogame({
    id: "statue",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 16000,
    hardBonusMs: 2500,   // +2.5 s on HARD (you asked: it was too tight)
    input: "drag",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      const { tone, sweep } = ctx.sfx;
      const N = speed >= 1.75 ? 4 : 3;
      const R = ctx.choiceRows(1, N, { lowercase: true });
      const opts = R.rows[0];
      const pace = (0.6 + 0.4 * speed) * (ctx.demo ? 1.8 : 1);   // a tutorial runs the guard faster

      const wrap = document.createElement("div");
      wrap.className = "sta";
      const top = document.createElement("div");
      top.className = "sta-top";
      const card = document.createElement("div");
      card.className = "sta-card";
      card.textContent = R.cardText;
      if (R.cardText.length > 2) card.style.fontSize = `${Math.max(22, Math.min(40, 170 / R.cardText.length))}px`;
      const pips = document.createElement("div");
      pips.className = "sta-pips";
      pips.innerHTML = '<span class="sta-pip"></span>'.repeat(MISSES);
      top.append(card, pips);
      const hall = document.createElement("div");
      hall.className = "sta-hall green";
      const shelf = document.createElement("div");
      shelf.className = "sta-shelf";
      const snacks = opts.map((o) => {
        const el = document.createElement("div");
        el.className = "sta-snack";
        el.textContent = o.text;
        shelf.appendChild(el);
        return { o, el };
      });
      const guard = document.createElement("div");
      guard.className = "sta-guard away";
      guard.innerHTML = '<div class="turner"><div class="cap"></div><div class="badge"></div><div class="brow l"></div><div class="brow r"></div><div class="tache"></div><div class="body"></div><div class="back"></div><div class="eye l"><i></i></div><div class="eye r"><i></i></div><div class="mouth"></div></div><div class="sta-warn">❗</div>';
      const cone = document.createElement("div");
      cone.className = "sta-cone";
      const me = document.createElement("div");
      me.className = "sta-me";
      const mascot = window.Mascot ? window.Mascot.el("var(--pz)") : document.createElement("div");
      me.appendChild(mascot);
      const fx = document.createElement("div");
      fx.className = "sta-fx";
      hall.innerHTML = `<div class="sta-wall"></div><div class="sta-floor"><i></i></div><div class="sta-rug"></div>${PIC("a")}${PIC("b")}${PROPS}`;
      hall.style.setProperty("--pa", N > 3 ? "25%" : "33.3%");
      hall.append(shelf, cone, guard, me, fx);
      wrap.append(top, hall);
      ctx.root.appendChild(wrap);

      // ---------- Layout and movement ----------
      let W = 0, H = 0, mz = 70, pos = { x: 0, y: 0 }, targetX = 0, holding = false, frozen = false, done = false, busy = false, misses = 0;
      const startY = () => H - mz * 0.8;
      const goalY = () => H * 0.4 + 18;
      function snackX(i) { return W * ((i + 0.5) / N); }
      function layout() {
        W = hall.clientWidth; H = hall.clientHeight;
        mz = Math.max(54, Math.min(W * 0.2, H * 0.19, 125));
        hall.classList.toggle("slim", W < 640);
        hall.style.setProperty("--mz", `${mz}px`); hall.style.setProperty("--pz", `${mz}px`);   // (--pz for the mascot: it sets its own --mz)
        const sw = Math.max(46, Math.min(W / N - 18, H * 0.15, 110));
        hall.style.setProperty("--sw", `${sw}px`);
        // words get wider cards, all in one size (measured), so "because" never sticks out
        if (snacks.some((s) => s.o.kind === "word")) {
          const ww = Math.min(W / N - 10, sw * 1.9), fs = Math.min(sw * 0.5, (ww - 26) / Math.max(...snacks.map((s) => window.Core.textW(s.o.text, s.el))));
          snacks.forEach((s) => { s.el.style.width = `${ww}px`; s.el.style.fontSize = `${fs}px`; });
        }
        hall.style.setProperty("--gz", `${Math.max(80, Math.min(W * 0.42, H * 0.4 - 8, 260))}px`);
        if (!pos.x) { pos.x = W / 2; pos.y = startY(); targetX = pos.x; }
        const L = H * 1.05, HALF = 38;
        cone.style.top = `${3 + parseFloat(getComputedStyle(guard).height || 0) - 8}px`;
        cone.style.height = `${L}px`;
        cone.style.width = `${2 * L * Math.tan(HALF * Math.PI / 180)}px`;
        cone.style.marginLeft = `${-L * Math.tan(HALF * Math.PI / 180)}px`;
        place();
      }
      function inCone() {
        const oy = 3 + guard.offsetHeight - 8, dy = pos.y - oy, dx = Math.abs(pos.x - W / 2);
        return dy > 0 && Math.atan2(dx, dy) < 36 * Math.PI / 180;
      }
      function place() { me.style.transform = `translate(${pos.x}px, ${pos.y}px)`; }
      const upSpeed = () => H * 0.62 * 0.21 * pace * (ctx.demo ? 2.2 : 1);     // px per second: about 4.7 s of holding to reach the shelf at 1× (slow, so the turn is easy to see coming)

      // ---------- The guard: green (back turned) → warn → red (looking) → away again ----------
      let phase = "green", phaseEnd = 0, now = 0;
      function setPhase(p, ms) {
        phase = p; phaseEnd = now + ms;
        guard.classList.toggle("away", p === "green" || p === "warn");
        guard.classList.toggle("warn", p === "warn");
        hall.classList.toggle("warn", p === "warn");
        if (p !== "warn") guard.classList.remove("turning");
        guard.classList.toggle("look", p === "red");
        hall.classList.toggle("green", p === "green");
        hall.classList.toggle("red", p === "red");
        if (p === "warn") {
          // the guard shivers, then slowly turns round (a flip that shows its face half way)
          guard.style.setProperty("--tt", `${ms}ms`);
          guard.classList.remove("turning"); void guard.offsetWidth; guard.classList.add("turning");
          ctx.later(() => { if (phase === "warn") guard.classList.remove("away"); }, ms * 0.5);
          tone(900, 0.08, "square", 0.1); tone(900, 0.08, "square", 0.1, 0.14); tone(900, 0.08, "square", 0.1, ms / 1000 * 0.6);
        }
        if (p === "red") { graceLeft = 450; tone(180, 0.18, "sawtooth", 0.12); word(TEXT.freeze, "cool"); }
        me.classList.toggle("freeze", p === "red");
        // the red field of view: swings round with the guard, then sweeps away again
        if (p === "warn") { cone.style.transition = "none"; cone.style.transform = "rotate(180deg)"; cone.style.opacity = "0"; void cone.offsetWidth;
          cone.style.transition = `transform ${ms}ms ease-in-out, opacity ${ms * 0.6}ms`; cone.style.transform = "rotate(0deg)"; cone.style.opacity = ".4"; }
        else if (p === "red") { cone.style.transition = "opacity .15s"; cone.style.transform = "rotate(0deg)"; cone.style.opacity = ".6"; }
        else { cone.style.transition = `transform ${ms * 0.5}ms ease-in-out, opacity ${ms * 0.5}ms`; cone.style.transform = "rotate(-180deg)"; cone.style.opacity = "0"; }
      }
      function nextPhase() {
        if (phase === "green") setPhase("warn", 1100 / pace);
        else if (phase === "warn") setPhase("red", (1000 + Math.random() * 700) / pace);
        else setPhase("green", (1000 + Math.random() * 800) / pace);
      }

      let last = 0;
      function frame(t) {
        if (done) return;
        const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
        last = t; now += dt * 1000;
        if (!busy) {
          if (now >= phaseEnd) nextPhase();
          if (holding && phase === "red" && inCone()) {
            if (graceLeft > 0) graceLeft -= dt * 1000;
            else caught();
          }
          if (holding && phase !== "red") {
            pos.y = Math.max(goalY(), pos.y - upSpeed() * dt);
            pos.x += (targetX - pos.x) * (1 - Math.exp(-9 * dt));
            me.classList.add("walk");
            if (pos.y <= goalY() + 1) reach();
          } else me.classList.remove("walk");
          place();
        }
        ctx.raf(frame);
      }
      let graceLeft = 0;
      function reach() {
        // the nearest snack to where we are
        let k = 0, d = 1e9;
        snacks.forEach((s, i) => { const dx = Math.abs(snackX(i) - pos.x); if (dx < d) { d = dx; k = i; } });
        busy = true; ctx.pauseTimer(6000); holding = false;
        me.classList.remove("walk");
        pos.x = snackX(k); place();
        const s = snacks[k];
        if (s.o.right) {
          done = true;
          s.el.classList.add("right");
          [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "triangle", 0.1, i * 0.08));
          word(TEXT.yum, "");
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
        sweep(700, 120, 0.4, "sawtooth", 0.1);
        word(TEXT.caught, "bad");
        guard.animate([{ transform: "scale(1)" }, { transform: "scale(1.2)" }, { transform: "scale(1)" }], { duration: 350 });
        miss();
        ctx.later(reset, 800);
      }
      function miss() {
        misses++;
        pips.children[misses - 1].classList.add("miss");
        if (misses >= MISSES) {
          done = true; ctx.lose();
          ctx.later(() => snacks.forEach((s) => s.el.classList.add(s.o.right ? "right" : "dim")), 500);
          ctx.say(R.answer);
        }
      }
      function reset() {
        if (done) return;
        me.classList.add("glide");
        pos.x = W / 2; pos.y = startY(); targetX = pos.x; place();
        ctx.later(() => { me.classList.remove("glide"); busy = false; ctx.pauseTimer(0); setPhase("green", 1200 / pace); }, 650);
      }

      // ---------- Input: hold to sneak, slide to steer, let go to freeze ----------
      function xIn(e) { const r = hall.getBoundingClientRect(); return Math.max(mz * 0.5, Math.min(W - mz * 0.5, e.clientX - r.left)); }
      hall.addEventListener("pointerdown", (e) => {
        if (done || ctx.ended) return;
        e.preventDefault();
        holding = true; targetX = xIn(e);
        graceLeft = 0;
        try { hall.setPointerCapture(e.pointerId); } catch (_) {}
      });
      hall.addEventListener("pointermove", (e) => { if (holding) targetX = xIn(e); });
      const up = () => { holding = false; };
      hall.addEventListener("pointerup", up);
      hall.addEventListener("pointercancel", up);
      card.addEventListener("pointerdown", (e) => { e.stopPropagation(); e.preventDefault(); if (!done) ctx.say(R.prompt); });
      ctx.onTimeout(() => { done = true; snacks.forEach((s) => s.el.classList.add(s.o.right ? "right" : "dim")); ctx.say(R.answer); });

      function word(text, cls) {
        const e = document.createElement("div");
        e.className = "sta-word " + cls;
        e.textContent = text;
        fx.appendChild(e);
        ctx.later(() => e.remove(), 1000);
      }

      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(hall);
      ctx.say(R.prompt);
      const hold0 = ctx.reveal(card) || 0;
      setPhase("green", 1400 / pace + hold0);
      ctx.raf(frame);
      ctx.later(() => ctx.hint(me, { x: pos.x, y: H * 0.35 }, { small: true }), 200 + hold0);

      // Tutorial: hold the finger down on the character, slide towards the right snack, let go when the guard looks, go again.
      ctx.tutorial(R.target, async (f) => {
        await f.point(card, 800);
        const right = snacks.findIndex((s) => s.o.right);
        const goal = () => ({ x: hall.getBoundingClientRect().left + snackX(right) - ctx.root.getBoundingClientRect().left, y: hall.getBoundingClientRect().top + goalY() - ctx.root.getBoundingClientRect().top });
        while (!done) {
          // sneak in short hops, only while the guard has its back turned; stand still (let go) otherwise
          await f.until(() => done || (!busy && phase === "green" && phaseEnd - now > 450), 9000);
          if (done) break;
          const g = goal(), h = hall.getBoundingClientRect(), r0 = ctx.root.getBoundingClientRect();
          const cx = h.left - r0.left + pos.x, cy = h.top - r0.top + pos.y;
          const to = { x: cx + (g.x - cx) * 0.5, y: Math.max(g.y, cy - H * 0.3) };
          await f.drag(me, to, 380);
        }
      });
      return () => { done = true; ro.disconnect(); };
    },
  });
})();
