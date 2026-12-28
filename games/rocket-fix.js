// ROCKET FIX — a gap game (the teacher's idea; Core.gapSteps). A rocket on its launch pad is built from letter
// sections, read top to bottom: the nose cone, the body, the tail with fins (c / a / t), with one section
// missing (dashed). Spare sections float about beside it: tap the right one and it clicks into place, then
// 3-2-1… BLAST OFF (flames, smoke, it zooms up) and a new rocket rolls in. A wrong section fizzles and the
// rocket wobbles (✕). 3 launches win; 2 fizzles and you lose (it's dramatic: one mistake allowed).
// Boss Battle (bossArt: Alien Boss's stage 1): his UFO is parked on a little planet at the top right and he stands
// beside it. Each launch scares him: 1 he hops into the UFO, 2 it lifts off and starts to drift away, 3 it zooms off
// (and your rocket blasts off after it). A fizzle makes him laugh; losing (or the clock) and he flies off laughing.
(function () {
  const TEXT = {
    name: { en: "Rocket Fix" },
    icon: "🚀",
    howTo: { en: {
      steps: [
        ["🚀", "The rocket is made of letters, top to bottom. One piece is missing!"],
        ["👂", "Look at the picture and listen to the word."],
        ["👆", "Tap the piece that fixes the word: 3, 2, 1… BLAST OFF! Launch 3 rockets!"],
      ],
      tips: ["A wrong piece fizzles. Two fizzles and it's over!", "Sight words show the whole word first: watch which letter flies out!"],
    } },
    instruction: { en: "FIX THE\nROCKET!" },
    count: ["3", "2", "1"],
    blast: "BLAST OFF!",
    fizz: "FIZZLE!",
    missing: "What's missing?",
    boss: { laugh: "HA HA!", zorp: "ZORP!", eek: "UH-OH!", bye: "BYE BYE!", catchMe: "CATCH ME!" },
  };
  const GOAL = 3, MISSES = 2, BEAT_MS = 900;
  const COLORS = ["#e8173c", "#ffffff", "#2f8fe0", "#ffd400", "#4dd36b", "#b04dff"];

  // Out of the way behind it all: a ringed planet, a comet, a moon base with someone at the window (2026-12-28)
  const SPACE = '<svg class="rk-view" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round">' +
    '<g class="rk-far"><circle cx="150" cy="120" r="46" fill="#ff9f6b"/><path d="M112 104 Q150 122 190 100 M108 132 Q150 152 192 134" fill="none" stroke="#e0733c" stroke-width="7"/><ellipse cx="150" cy="122" rx="82" ry="17" fill="none" stroke="#111" stroke-width="13" transform="rotate(-14 150 122)"/><ellipse cx="150" cy="122" rx="82" ry="17" fill="none" stroke="#ffe08a" stroke-width="6" transform="rotate(-14 150 122)"/>' +
    '<circle cx="430" cy="70" r="24" fill="#7fe0c4"/><circle cx="422" cy="64" r="5" fill="#4fb89a" stroke="none"/><circle cx="438" cy="80" r="4" fill="#4fb89a" stroke="none"/></g>' +
    '<path d="M-10 480 Q160 440 330 474 T680 468 T1010 474 V570 H-10 Z" fill="#8d86b8"/><path d="M-10 520 Q240 492 520 514 T1010 508 V570 H-10 Z" fill="#a9a2d0"/>' +
    '<ellipse cx="500" cy="540" rx="42" ry="10" fill="#8d86b8"/><ellipse cx="250" cy="548" rx="30" ry="7" fill="#8d86b8"/><ellipse cx="930" cy="536" rx="34" ry="8" fill="#8d86b8"/>' +
    '<path d="M56 506 V400 H92 V506 Z" fill="#dfe6f0"/><path d="M36 402 L48 352 H100 L112 402 Z" fill="#9fe3ff"/><path d="M42 352 H106 L98 338 H50 Z" fill="#e8173c"/><path d="M74 338 V308" fill="none"/><circle cx="74" cy="304" r="7" fill="#ffd400"/>' +
    '<ellipse cx="74" cy="390" rx="19" ry="16" fill="#5fd932"/><circle cx="67" cy="378" r="8" fill="#fff"/><circle cx="83" cy="379" r="7" fill="#fff"/><circle cx="69" cy="379" r="3"/><circle cx="84" cy="380" r="2.6"/>' +
    '<path d="M112 508 V474 Q112 450 146 450 Q180 450 180 474 V508 Z" fill="#dfe6f0"/><path d="M134 508 V484 H158 V508 Z" fill="#5b6b86"/></g></svg>';

  const CSS = `
  .rk-view { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; } .rk-sky.boss .rk-far { display:none; }
  .rk { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding-bottom:6px; }
  .rk-top { flex:none; display:flex; gap:10px; }
  .rk-pips { display:flex; gap:4px; }
  .rk-pip { width:24px; height:24px; border:3px solid #111; border-radius:50%; background:#fff; display:flex; align-items:center; justify-content:center; font-size:13px; line-height:1; }
  .rk-pip.on { background:#ffd400; } .rk-pip.on::after { content:"🚀"; } .rk-pip.x { background:#ff5a6e; } .rk-pip.x::after { content:"✕"; color:#fff; }
  .rk-sky { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:radial-gradient(circle at 20% 20%, #fff 0 1px, transparent 2px) 0 0 / 60px 50px, radial-gradient(circle at 70% 60%, #fff 0 1.5px, transparent 2.5px) 0 0 / 90px 70px,
      linear-gradient(#1b1f4d, #3b3f8f 70%, #6b5fb0); }
  .rk-pad { position:absolute; left:34%; bottom:0; width:calc(var(--sw) * 1.8); height:6%; transform:translateX(-50%); background:#666; border:4px solid #111; border-bottom:0; border-radius:8px 8px 0 0; }
  .rk-moon { position:absolute; left:2%; top:2%; font-size:2.4rem; }
  .rk-pic { position:absolute; right:12%; top:7%; padding:6px 12px; background:#fff; border:4px solid #111; border-radius:18px; font-size:calc(var(--sh) * 1.1); line-height:1; z-index:2; }
  .rk-rocket { position:absolute; left:34%; bottom:6%; width:var(--sw); transform:translateX(-50%); display:flex; flex-direction:column; align-items:center; z-index:3; }
  .rk-sec { position:relative; width:100%; height:var(--sh); margin-top:-4px; display:flex; align-items:center; justify-content:center; border:4px solid #111; background:var(--c);
    font-size:calc(var(--sh) * .6); font-weight:900; color:#111; line-height:1; }
  .rk-sec b { background:#fff; border:3px solid #111; border-radius:999px; min-width:calc(var(--sh) * .8); padding:0 .12em; box-sizing:border-box; height:calc(var(--sh) * .8); display:flex; align-items:center; justify-content:center; }
  .rk-sec.nose { border-radius:50% 50% 8% 8% / 80% 80% 20% 20%; height:calc(var(--sh) * 1.3); }
  .rk-sec.tail::before, .rk-sec.tail::after { content:""; position:absolute; bottom:-4px; width:40%; height:90%; background:#e8173c; border:4px solid #111; z-index:-1; }
  .rk-sec.tail::before { left:-30%; clip-path:polygon(100% 0, 100% 100%, 0 100%); } .rk-sec.tail::after { right:-30%; clip-path:polygon(0 0, 100% 100%, 0 100%); }
  .rk-sec.gap { background:rgba(255,255,255,.2); border-style:dashed; border-color:#fff; animation:rk-gap .5s ease-in-out infinite alternate; }
  .rk-sec.gap b { visibility:hidden; }
  .rk-sec.answer b { box-shadow:0 0 0 5px #ffd400, 0 0 18px 8px #ffd400; }
  .rk-flame { position:absolute; left:50%; top:100%; transform:translateX(-50%); font-size:calc(var(--sh) * 1.1); line-height:1; display:none; animation:rk-flame .1s steps(2) infinite; }
  .rk-rocket.go .rk-flame { display:block; }
  .rk-rocket.wobble { animation:rk-wobble .15s linear 4; }
  /* The spare sections floating about */
  .rk-spare { position:absolute; left:0; top:0; width:calc(var(--sw) * .9); height:calc(var(--sh) * .9); border:4px solid #111; border-radius:10px; background:var(--c); display:flex; align-items:center;
    justify-content:center; cursor:pointer; touch-action:manipulation; z-index:4; animation:rk-float 1.6s ease-in-out infinite alternate; }
  .rk-spare b { background:#fff; border:3px solid #111; border-radius:999px; min-width:calc(var(--sh) * .72); padding:0 .12em; box-sizing:border-box; height:calc(var(--sh) * .72); display:flex; align-items:center; justify-content:center;
    font-size:calc(var(--sh) * .52); font-weight:900; line-height:1; color:#111; }
  .rk-spare.used { visibility:hidden; }
  .rk-fx { position:absolute; inset:0; pointer-events:none; z-index:8; overflow:visible; }
  .rk-word { position:absolute; left:50%; top:30%; transform:translate(-50%, -50%); font-size:2.6rem; color:#ffd400; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 5px 0 #111; white-space:nowrap; animation:rk-word .8s ease-out forwards; }
  .rk-word.bad { color:#ff9f43; }
  .rk-smoke { position:absolute; font-size:2rem; line-height:1; pointer-events:none; }
  @keyframes rk-gap { to { background:rgba(255,230,120,.35); } }
  @keyframes rk-flame { 50% { transform:translateX(-50%) scale(1.25, .8); } }
  @keyframes rk-wobble { 25% { rotate:-6deg; } 75% { rotate:6deg; } }
  @keyframes rk-float { from { translate:0 -6px; rotate:-4deg; } to { translate:0 6px; rotate:4deg; } }
  @keyframes rk-word { from { opacity:1; scale:.4; } 30% { scale:1.2; } 80% { opacity:1; } to { opacity:0; scale:1; } }
  /* Boss Battle: Alien Boss's little planet at the top right with his UFO parked on it (--bu) */
  .rk-sky.boss .rk-moon { display:none; }
  .rk-sky.boss .rk-pic { right:auto; left:3%; top:4%; }
  .rk-bs { position:absolute; right:2%; top:3%; width:calc(var(--bu) * 1.55); height:calc(var(--bu) * 1.25); z-index:2; pointer-events:none; }
  .rk-planet { position:absolute; left:8%; width:84%; top:calc(var(--bu) * .64); height:calc(var(--bu) * .5); border:4px solid #111; border-radius:50%; box-sizing:border-box;
    background:radial-gradient(ellipse 16% 12% at 30% 30%, #8a6fc4 0 90%, transparent 100%), radial-gradient(ellipse 11% 8% at 68% 24%, #8a6fc4 0 90%, transparent 100%),
      radial-gradient(ellipse 13% 10% at 55% 66%, #8a6fc4 0 90%, transparent 100%), radial-gradient(circle at 35% 25%, #d9c8ff, #9a7ae0 55%, #5f45a8); box-shadow:inset -10px -8px 0 rgba(0,0,0,.2); }
  .rk-bu { position:absolute; right:4%; top:0; width:var(--bu); height:calc(var(--bu) * .7); transition:translate 1.8s ease-in-out; }
  .rk-bu.lift { translate:calc(var(--bu) * -.4) calc(var(--bu) * -.06); }
  .rk-bu.go { transition:translate 1.5s cubic-bezier(.5,0,.9,.5); translate:calc(var(--bu) * 3) calc(var(--bu) * -2.4); }
  .rk-bui { position:absolute; inset:0; }
  .rk-bu.lift .rk-bui, .rk-bu.go .rk-bui { animation:rk-hover .6s ease-in-out infinite alternate; }
  .rk-bui > * { position:absolute; box-sizing:border-box; }
  .rk-bglass { left:22%; right:22%; top:0; height:62%; z-index:2; border:4px solid #111; border-bottom:0; border-radius:50% 50% 0 0 / 90% 90% 0 0;
    background:radial-gradient(ellipse 30% 22% at 34% 26%, rgba(255,255,255,.75), transparent 70%), rgba(170,230,255,.32); }
  .rk-bdisc { left:0; right:0; top:52%; height:36%; z-index:3; background:linear-gradient(#f2f5fa, #8a96a6); border:4px solid #111; border-radius:50%; }
  .rk-bdisc::after { content:""; position:absolute; left:10%; right:10%; top:34%; height:30%; background:radial-gradient(circle, #ffd400 0 38%, transparent 42%) 0 0 / 20% 100%; filter:grayscale(1) brightness(.7); }
  .rk-bu.on .rk-bdisc::after { filter:none; animation:rk-blink .4s steps(2) infinite; }
  .rk-bfoot { top:80%; width:6%; height:20%; z-index:2; background:#8a96a6; border:3px solid #111; border-radius:3px; }
  .rk-bfoot.l { left:24%; rotate:12deg; } .rk-bfoot.r { right:24%; rotate:-12deg; }
  .rk-bu.lift .rk-bfoot, .rk-bu.go .rk-bfoot { display:none; }
  .rk-bglow { left:28%; right:28%; top:78%; height:40%; z-index:1; opacity:0; transition:opacity .4s; background:radial-gradient(ellipse at 50% 0, rgba(255,240,120,.9), rgba(255,200,60,.3) 50%, transparent 72%); }
  .rk-bu.lift .rk-bglow, .rk-bu.go .rk-bglow { opacity:1; }
  .rk-ba { position:absolute; left:calc(var(--bu) * -.46); top:calc(var(--bu) * .25); width:calc(var(--bu) * .5); height:calc(var(--bu) * .5); z-index:1; scale:1.3; transform-origin:50% 100%; }
  .rk-ba.in { left:25%; top:calc(var(--bu) * .03); scale:1; }
  .rk-bub { position:absolute; right:88%; top:-4%; padding:.2em .45em; background:#fff; border:3px solid #111; border-radius:12px; font-size:max(13px, calc(var(--bu) * .12)); line-height:1;
    color:#111; white-space:nowrap; z-index:5; opacity:0; transition:opacity .15s; }
  .rk-bub.on { opacity:1; animation:rk-bub .3s cubic-bezier(.2,1.8,.4,1); }
  @keyframes rk-hover { from { translate:0 -4px; rotate:-3deg; } to { translate:0 4px; rotate:3deg; } }
  @keyframes rk-blink { 50% { filter:hue-rotate(140deg); } }
  @keyframes rk-bub { from { scale:.4; } }
  @media (prefers-reduced-motion: reduce) { .rk-sec.gap, .rk-spare, .rk-flame, .rk-word { animation:none !important; } }
  `;
  function injectCss() { if (document.getElementById("rk-css")) return; const s = document.createElement("style"); s.id = "rk-css"; s.textContent = CSS; document.head.appendChild(s); }

  registerMicrogame({
    id: "rocket-fix",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 15000, // (the countdowns and launches are beats: they don't count)
    input: "tap",
    tutorial: true,
    bossArt: ["alien"], // Boss Battle: Alien Boss's stage 1 (he escapes in his UFO while you fix the rocket)
    bossDuration: 20000,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { tone, sweep, noise } = ctx.sfx;
      const N = speed >= 1.75 ? 4 : 3;
      const S = ctx.gapSteps(GOAL, N, { lowercase: true });
      let si = 0, st = S[0], hits = 0, missN = 0, done = false, busy = true;

      const wrap = document.createElement("div");
      wrap.className = "rk";
      wrap.innerHTML = `<div class="rk-top"><div class="rk-pips hits">${'<span class="rk-pip"></span>'.repeat(GOAL)}</div><div class="rk-pips miss">${'<span class="rk-pip"></span>'.repeat(MISSES)}</div></div>` +
        '<div class="rk-sky">' + SPACE + '<div class="rk-moon">🌙</div><div class="rk-pic"></div><div class="rk-pad"></div><div class="rk-rocket"></div><div class="rk-fx"></div></div>';
      ctx.root.appendChild(wrap);
      const sky = wrap.querySelector(".rk-sky"), rocket = wrap.querySelector(".rk-rocket"), pic = wrap.querySelector(".rk-pic"), fx = wrap.querySelector(".rk-fx");
      const hitPips = wrap.querySelector(".hits").children, missPips = wrap.querySelector(".miss").children;
      pic.addEventListener("pointerdown", (e) => { e.preventDefault(); replay(); });

      let W = 0, H = 0, sw = 80, sh = 50, bu = 120;

      // ---------- Boss Battle: Alien Boss escaping in his UFO ----------
      const alien = !!(window.Boss && window.Boss.fighting(ctx) === "alien");
      let bScene = null, bUfo = null, bWrap = null, bEl = null, bBub = null, seated = false, gone = false;
      if (alien) {
        sky.classList.add("boss");
        bScene = document.createElement("div");
        bScene.className = "rk-bs";
        bScene.innerHTML = '<div class="rk-planet"></div><div class="rk-bu"><div class="rk-bui"><div class="rk-bglow"></div><div class="rk-bfoot l"></div><div class="rk-bfoot r"></div>' +
          '<div class="rk-ba"><div class="rk-bub"></div></div><div class="rk-bglass"></div><div class="rk-bdisc"></div></div></div>';
        sky.insertBefore(bScene, rocket);
        bUfo = bScene.querySelector(".rk-bu"); bWrap = bScene.querySelector(".rk-ba"); bBub = bScene.querySelector(".rk-bub");
        bEl = window.Boss.el("alien", "calc(var(--bu) * .5)");
        bWrap.prepend(bEl);
      }
      let bubT = null;
      function bossSay(text, mood, ms) {
        if (!alien) return;
        bBub.textContent = text;
        bBub.classList.remove("on"); void bBub.offsetWidth; bBub.classList.add("on");
        if (mood !== undefined) window.Boss.setMood(bEl, mood);
        clearTimeout(bubT);
        bubT = setTimeout(() => { bBub.classList.remove("on"); if (!gone && !done) window.Boss.setMood(bEl, null); }, ms || 1300);
      }
      function hop() {
        if (!alien || seated) return;
        seated = true;
        const dx = bu * 0.71, dy = bu * -0.22;
        sweep(300, 900, 0.25, "square", 0.06); // boing
        if (reduceMotion) { bWrap.classList.add("in"); return; }
        const a = bWrap.animate([{ translate: "0 0" }, { translate: `${dx * 0.5}px ${-bu * 0.5}px`, scale: 1.15, offset: 0.5 }, { translate: `${dx}px ${dy}px`, scale: 1 }], { duration: 650, easing: "ease-in-out", fill: "forwards" });
        ctx.later(() => { bWrap.classList.add("in"); a.cancel(); }, 660);
      }
      // A launch scares him: 1 into the UFO, 2 lift off, 3 away he goes.
      function bossStep(n) {
        if (!alien || gone) return;
        if (n === 1) { bossSay(TEXT.boss.eek, "angry", 900); ctx.later(hop, 350); ctx.later(() => { bUfo.classList.add("on"); tone(140, 0.4, "sawtooth", 0.05); }, 1100); }
        else if (n === 2) { hop(); bUfo.classList.add("on", "lift"); bossSay(TEXT.boss.zorp, "angry", 1100); sweep(150, 500, 1.4, "sine", 0.06); }
        else flyOff(TEXT.boss.catchMe, "laugh");
      }
      function flyOff(text, mood) {
        if (!alien || gone) return;
        gone = true;
        bossSay(text, mood, 2400);
        const go = () => { bUfo.classList.add("on", "lift"); ctx.later(() => { bUfo.classList.add("go"); sweep(200, 1500, 1.2, "sine", 0.07); }, 250); };
        if (!seated) { hop(); ctx.later(go, 700); } else go();
      }
      function layout() {
        W = sky.clientWidth; H = sky.clientHeight;
        const n = st.cells.length;
        sh = Math.max(30, Math.min((H * 0.72) / (n + 0.6), 100));
        sw = Math.min(sh * 1.7, W * 0.22);
        sky.style.setProperty("--sh", `${sh}px`); sky.style.setProperty("--sw", `${sw}px`);
        if (alien) { bu = Math.max(70, Math.min(W * 0.26, H * 0.34, 190)); sky.style.setProperty("--bu", `${bu}px`); }
        placeSpares();
      }

      let secs = [], spares = [];
      function showStep() {
        const n = st.cells.length;
        rocket.getAnimations().forEach((a) => a.cancel()); // (the last launch held it up in the sky)
        rocket.innerHTML = "";
        rocket.className = "rk-rocket";
        rocket.style.transform = "translateX(-50%)";
        secs = st.cells.map((l, i) => {
          const el = document.createElement("div");
          el.className = "rk-sec" + (i === 0 ? " nose" : i === n - 1 ? " tail" : "");
          el.style.setProperty("--c", COLORS[(i + si) % COLORS.length]);
          el.innerHTML = "<b></b>";
          el.firstChild.textContent = l;
          rocket.appendChild(el);
          return el;
        });
        rocket.insertAdjacentHTML("beforeend", '<div class="rk-flame">🔥</div>');
        pic.textContent = st.pic || (st.kind === "letter" ? "🔤" : "🔊") /* (🔤: alphabet order) */;
        spares.forEach((s) => s.el.remove());
        spares = st.options.map((l, k) => {
          const el = document.createElement("div");
          el.className = "rk-spare";
          el.style.setProperty("--c", COLORS[(k + 2) % COLORS.length]);
          el.style.animationDelay = `${-k * 0.4}s`;
          el.innerHTML = "<b></b>";
          el.firstChild.textContent = l;
          el.addEventListener("pointerdown", (e) => { e.preventDefault(); pick(sp); });
          sky.insertBefore(el, fx);
          const sp = { el, l };
          return sp;
        });
        layout();
        if (!reduceMotion && si) rocket.animate([{ transform: "translate(-50%, 120%)" }, { transform: "translateX(-50%)" }], { duration: 400, easing: "ease-out" });
        busy = true;
        const openGap = () => { secs[st.gap].classList.add("gap"); busy = false; };
        if (st.showFirst) {
          ctx.pauseTimer(1500);
          ctx.later(() => {
            if (!reduceMotion) secs[st.gap].animate([{ transform: "none" }, { transform: "translateX(160%) rotate(30deg)", opacity: 0.2 }, { transform: "none", opacity: 1 }], { duration: 460 });
            sweep(600, 1400, 0.25, "triangle", 0.07);
            ctx.later(openGap, 300);
          }, 1050);
        } else openGap();
        if (st.prompt) ctx.say(st.prompt); else if (si === 0) ctx.say(TEXT.missing);
      }
      function placeSpares() {
        // On the right-hand side, always under the picture card (it used to cover part of it).
        const top = alien ? H * 0.46 : Math.max(H * 0.42, pic.offsetTop + pic.offsetHeight + 16);
        const gap = Math.min(sh * 1.25, Math.max(sh * 0.95, (H - 8 - top - sh * 0.95) / Math.max(1, Math.ceil(spares.length / 2) - 1)));
        spares.forEach((s, k) => {
          const x = Math.min(W * 0.62, W - sw * 2) + (k % 2) * sw * 1.05, y = top + Math.floor(k / 2) * gap;
          s.el.style.left = `${Math.min(x, W - sw)}px`; s.el.style.top = `${Math.min(y, H - sh * 1.1)}px`;
        });
      }

      function pick(sp) {
        if (done || busy || ctx.ended || sp.el.classList.contains("used")) return;
        busy = true; ctx.pauseTimer(6000);
        sp.el.classList.add("used");
        const g = secs[st.gap];
        if (sp.l === st.answer) {
          g.classList.remove("gap");
          g.firstChild.textContent = st.answer;
          g.style.setProperty("--c", getComputedStyle(sp.el).getPropertyValue("--c"));
          tone(1200, 0.05, "square", 0.08); tone(600, 0.06, "square", 0.08, 0.05); // CLICK
          launch();
        } else fizzle(sp);
      }
      // 3-2-1… BLAST OFF: the clock stops for the countdown and launch.
      function launch() {
        hitPips[hits].classList.add("on");
        hits++;
        ctx.say(st.say);
        const last = hits >= GOAL;
        if (last) ctx.freezeTimer(); else ctx.pauseTimer(2300 + BEAT_MS);
        TEXT.count.forEach((c, k) => ctx.later(() => { word(c, false); tone(440, 0.12, "square", 0.08); }, 350 + k * 380));
        ctx.later(() => {
          rocket.classList.add("go");
          word(TEXT.blast, false);
          noise(1.2, "lowpass", 800, 150, 0.6); sweep(200, 1200, 1.1, "sawtooth", 0.07);
          if (!reduceMotion) rocket.animate([{ transform: "translateX(-50%)" }, { transform: "translate(-50%, 20px)", offset: 0.15 }, { transform: `translate(-50%, ${-H * 1.4}px)` }],
            { duration: 1000, easing: "cubic-bezier(.6,0,.9,.4)", fill: "forwards" });
          for (let k = 0; k < 6 && !reduceMotion; k++) {
            const s = document.createElement("div");
            s.className = "rk-smoke"; s.textContent = "💨";
            s.style.left = `${W * 0.34 + (k - 2.5) * 22}px`; s.style.top = `${H - 30}px`;
            fx.appendChild(s);
            s.animate([{ transform: "scale(.5)", opacity: 1 }, { transform: `translate(${(k - 2.5) * 30}px, -20px) scale(1.6)`, opacity: 0 }], { duration: 900, fill: "forwards" });
            ctx.later(() => s.remove(), 920);
          }
          ctx.confetti(fx, W * 0.34, H * 0.3, { count: 40 });
          bossStep(hits);
        }, 350 + 3 * 380);
        if (last) { ctx.later(() => { done = true; ctx.win(); }, 1700); busy = true; return; }
        ctx.later(() => {
          st = S[++si];
          tone(98, 0.08, "square", 0.1); tone(98, 0.08, "square", 0.1, 0.16);
          showStep();
        }, 2400);
      }
      function fizzle(sp) {
        missPips[missN].classList.add("x");
        missN++;
        rocket.classList.remove("wobble"); void rocket.offsetWidth; rocket.classList.add("wobble");
        noise(0.5, "highpass", 3000, 800, 0.3); sweep(600, 150, 0.5, "sawtooth", 0.07); // fzzzz…
        word(TEXT.fizz, true);
        if (missN < MISSES) bossSay(TEXT.boss.laugh, "laugh");
        if (!reduceMotion) sp.el.animate([{ opacity: 1 }, { opacity: 0, transform: "scale(.3) rotate(90deg)" }], { duration: 400 });
        if (missN >= MISSES) { done = true; ctx.lose(); showAnswer(); ctx.say(st.say); flyOff(TEXT.boss.bye, "laugh"); return; }
        ctx.later(() => { busy = false; ctx.pauseTimer(0); }, 500);
      }
      function showAnswer() { const g = secs[st.gap]; g.classList.remove("gap"); g.classList.add("answer"); g.firstChild.textContent = st.answer; }
      function word(text, bad) {
        const w = document.createElement("div");
        w.className = "rk-word" + (bad ? " bad" : "");
        w.textContent = text;
        fx.appendChild(w);
        ctx.later(() => w.remove(), 800);
      }
      function replay() { if (!done && st.prompt) ctx.say(st.prompt); }

      ctx.onTimeout(() => { done = true; showAnswer(); ctx.say(st.say); flyOff(TEXT.boss.bye, "laugh"); });
      const ro = new ResizeObserver(layout);
      ro.observe(sky);
      showStep();

      ctx.tutorial(S.map((s) => s.target), async (f) => {
        for (let n = 0; n < GOAL && !done; n++) {
          await f.until(() => !busy && si === n, 5000);
          await f.point(rocket, 600);
          await f.tap(() => (spares.find((s) => s.l === st.answer) || spares[0]).el);
          await f.until(() => hits > n || done, 3000);
          await f.step(); // (a tutorial shows a step or two, then cuts to the child's turn)
        }
      });
      return () => { done = true; ro.disconnect(); clearTimeout(bubT); };
    },
  });
})();
