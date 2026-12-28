// ALIEN TWINS — reworked (the teacher found the first version, UFO pods that open like Magic Hats' hats, too alike).
// Now it's a moving-pairs game, not a memory one: a flying saucer hovers over a bumpy moon, and little aliens wander
// about on the moon below, each holding up half of a pair (`ctx.matchPairs`: B and b, B and 🐝, cat and 🐱, said and
// said), always in view; every alien is a random colour, so only the signs tell you who's a twin. Tap an alien: the
// saucer's tractor beam grabs it and it floats up in the light. Tap its twin: both get sucked up into the saucer
// (BEAM ME UP!), which wobbles happily. The wrong one: the beam fizzles, ZAP!, both drop back down with frizzy hair
// and run about in a panic for a moment, ✕. Beam up every pair (3, 4 from 1.5×) and the saucer zooms off; 3 zaps lose.
// They wander faster with speed.
// Boss Battle (bossArt: Alien Boss's stage 2): Alien Boss sits in the saucer's dome and your character stands on the
// moon at the top left. Every little alien carries a bomb: beam up a right pair and the bombs go off inside the saucer
// (KA-BOOM!, he's hurt, the saucer gets sootier and smokes), and the last pair sends it spinning off. A wrong pair:
// the beam fizzles and both aliens throw their bombs at YOU (BOOM, sooty and dizzy; he laughs), then grab new ones.
(function () {
  const TEXT = {
    name: { en: "Alien Twins" },
    icon: "👽",
    howTo: { en: {
      steps: [
        ["👽", "Aliens wander on the moon, each with a card."],
        ["🛸", "Tap one: the flying saucer grabs it with its beam!"],
        ["👯", "Now tap its twin, the one with the matching card. Beam them up!"],
      ],
      tips: ["The wrong twin? ZAP! Three zaps and it's over.", "The colours are just for fun: look at the cards.", "When the game speeds up, there are more aliens and they wander faster."],
    } },
    instruction: { en: "BEAM UP\nTHE TWINS!" },
    alienLabel: (t) => `An alien holding ${t}`,
    found: ["BEAM ME UP!", "TWINS!", "ZOOP!", "WHEEE!"],
    zap: "ZAP!",
    win: "TAKE OFF!",
    boss: { boom: ["BOOM!", "KA-BOOM!", "KABLAM!", "BOOM!"], ouch: "OUCH!", haha: "HA HA!", hahaha: "HA HA HA!", bye: "BYE BYE!" },
  };
  const MISSES = 3;
  const SKINS = ["#7dff6a", "#6ad7ff", "#ff8af0", "#ffd84d", "#b28aff", "#ff9a5c", "#6affc8", "#ff6a8a"];

  // The sky (a ringed planet, the Earth) and, on the moon, craters, a rocket and a flag
  const SPACE = `<svg class="alt-stars" viewBox="0 0 1000 240" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><circle cx="120" cy="80" r="44" fill="#ff9f6b"/><path d="M84 60 q36 14 72 0 M80 92 q40 16 80 0" fill="none" stroke="#e0703f"/><ellipse cx="120" cy="82" rx="76" ry="16" fill="none" stroke="#ffe066" stroke-width="7" transform="rotate(-14 120 82)"/><circle cx="860" cy="74" r="46" fill="#4db8ff"/><path d="M826 52 q22 -18 34 2 t-16 22 q-18 -4 -18 -24 Z M868 82 q24 -8 30 8 t-22 22 q-14 -12 -8 -30 Z" fill="#6bd36b" stroke-width="3"/></g></svg><svg class="alt-land" viewBox="0 0 1000 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="150" cy="130" rx="70" ry="25.2" fill="#8d93a3" stroke-width="3"/><path d="M94 135.6 Q150 159.4 206 135.6" fill="none" stroke="#d9dde6"/><ellipse cx="480" cy="200" rx="90" ry="32.4" fill="#8d93a3" stroke-width="3"/><path d="M408 207.2 Q480 237.8 552 207.2" fill="none" stroke="#d9dde6"/><ellipse cx="820" cy="150" rx="60" ry="21.599999999999998" fill="#8d93a3" stroke-width="3"/><path d="M772 154.8 Q820 175.2 868 154.8" fill="none" stroke="#d9dde6"/><ellipse cx="250" cy="330" rx="80" ry="28.799999999999997" fill="#8d93a3" stroke-width="3"/><path d="M186 336.4 Q250 363.6 314 336.4" fill="none" stroke="#d9dde6"/><ellipse cx="700" cy="340" rx="100" ry="36" fill="#8d93a3" stroke-width="3"/><path d="M620 348 Q700 382 780 348" fill="none" stroke="#d9dde6"/><ellipse cx="930" cy="290" rx="44" ry="15.84" fill="#8d93a3" stroke-width="3"/><path d="M894.8 293.52 Q930 308.48 965.2 293.52" fill="none" stroke="#d9dde6"/><ellipse cx="30" cy="260" rx="40" ry="14.399999999999999" fill="#8d93a3" stroke-width="3"/><path d="M-2 263.2 Q30 276.8 62 263.2" fill="none" stroke="#d9dde6"/></g></svg>`;

  // Standing on the moon's rim
  const PROPS = `<svg class="alt-rocket" viewBox="0 0 120 200" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M30 130 L4 190 H34 Z M90 130 L116 190 H86 Z" fill="#e8173c"/><path d="M60 4 Q104 60 88 176 H32 Q16 60 60 4 Z" fill="#fff"/><path d="M60 4 Q84 32 90 66 H30 Q36 32 60 4 Z" fill="#e8173c"/><circle cx="60" cy="98" r="19" fill="#8fe0ff"/><rect x="44" y="176" width="32" height="16" fill="#555"/></g></svg><svg class="alt-flag" viewBox="0 0 100 140" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M18 136 V8" stroke-width="7"/><path d="M20 10 Q46 0 62 12 T96 10 V58 Q74 66 58 58 T20 58 Z" fill="#ffd400"/><circle cx="48" cy="32" r="9" fill="#fff" stroke-width="3"/><circle cx="68" cy="33" r="7" fill="#fff" stroke-width="3"/><circle cx="50" cy="33" r="3.5" fill="#111" stroke="none"/><circle cx="69" cy="34" r="3" fill="#111" stroke="none"/></g></svg>`;

  const CSS = `
  .alt-stars { position:absolute; pointer-events:none; overflow:hidden; left:0; top:0; width:100%; height:calc(var(--my) + 30px); }
  .alt-land { position:absolute; pointer-events:none; overflow:hidden; left:0; top:calc(var(--my) + 40px); width:100%; height:calc(100% - var(--my) - 40px); }
  .alt-rocket, .alt-flag { position:absolute; pointer-events:none; overflow:hidden; bottom:calc(100% - var(--my) - 34px); height:calc(var(--my) * .8); overflow:visible; }
  .alt-rocket { right:3%; } .alt-flag { left:27%; height:calc(var(--my) * .5); }
  .alt { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding-bottom:6px; }
  .alt-top { flex:none; display:flex; gap:12px; align-items:center; min-height:28px; }
  .alt-pips { display:flex; gap:5px; }
  .alt-pip { width:24px; height:24px; border:3px solid #111; border-radius:50%; background:#fff; display:flex; align-items:center; justify-content:center; font-size:13px; line-height:1; }
  .alt-pip.on { background:#7dff6a; } .alt-pip.on::after { content:"👯"; }
  .alt-pip.x.on { background:#ff5a6e; } .alt-pip.x.on::after { content:"⚡"; }
  .alt-sky { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111; touch-action:none; cursor:pointer;
    background:radial-gradient(circle, #fff 0 1px, transparent 2px) 0 0 / 46px 40px, linear-gradient(180deg, #140a3a, #3a1f7a); }
  /* The moon's surface (from --my down): grey, with craters */
  .alt-moon { position:absolute; left:-10%; right:-10%; top:var(--my); bottom:-10%; border-top:5px solid #111; border-radius:50% 50% 0 0 / 40px 40px 0 0;
    background:radial-gradient(ellipse 34px 14px at 20% 30%, #8d93a3 0 90%, transparent 100%), radial-gradient(ellipse 50px 18px at 70% 55%, #8d93a3 0 90%, transparent 100%),
      radial-gradient(ellipse 26px 10px at 45% 80%, #8d93a3 0 90%, transparent 100%), #b9bfcc; }
  /* The flying saucer (--uz): a silver disc with blinking lights and a glass dome with a tiny pilot */
  .alt-ufo { position:absolute; left:50%; top:3%; width:var(--uz); height:calc(var(--uz) * .5); margin-left:calc(var(--uz) / -2); z-index:5; pointer-events:none; animation:alt-hover 1.4s ease-in-out infinite alternate; }
  .alt-ufo > * { position:absolute; box-sizing:border-box; }
  .alt-dome { left:28%; right:28%; top:0; height:56%; background:rgba(190,235,255,.75); border:4px solid #111; border-bottom:0; border-radius:50% 50% 0 0 / 90% 90% 0 0; overflow:hidden; }
  .alt-pilot { left:38%; right:38%; top:22%; height:60%; background:#7dff6a; border:3px solid #111; border-radius:50% 50% 30% 30%; }
  .alt-pilot::before, .alt-pilot::after { content:""; position:absolute; top:26%; width:30%; aspect-ratio:1; background:#fff; border:2px solid #111; border-radius:50%; }
  .alt-pilot::before { left:8%; } .alt-pilot::after { right:8%; }
  .alt-disc { left:0; right:0; top:42%; height:40%; background:linear-gradient(#e8edf3, #8a96a6); border:4px solid #111; border-radius:50%; }
  .alt-disc::after { content:""; position:absolute; left:10%; right:10%; top:36%; height:28%; background:radial-gradient(circle, #ffd400 0 40%, transparent 44%) 0 0 / 20% 100%; animation:alt-blink .5s steps(2) infinite; }
  .alt-belly { left:34%; right:34%; top:74%; height:18%; background:#ffe066; border:3px solid #111; border-radius:0 0 50% 50%; }
  .alt-ufo.happy { animation:alt-wobble .14s ease-in-out 6 alternate; }
  .alt-ufo.go { animation:none; transition:transform 1.1s ease-in; transform:translate(120%, -200%) rotate(-20deg); }
  /* The tractor beam: a cone of yellow light from the saucer's belly to the grabbed alien */
  .alt-beam { position:absolute; left:0; top:0; width:var(--bw); margin-left:calc(var(--bw) / -2); z-index:2; pointer-events:none; transform-origin:50% 0; opacity:0; transition:opacity .15s;
    background:repeating-linear-gradient(180deg, rgba(255,240,120,.65) 0 12px, rgba(255,240,120,.4) 12px 24px); clip-path:polygon(38% 0, 62% 0, 100% 100%, 0 100%); }
  .alt-beam.on { opacity:1; }
  .alt-beam.fizz { opacity:1; animation:alt-fizz .06s steps(2) 8; }
  /* An alien (--az, --ac): a blob with three googly eyes, a bobbly antenna and little legs, holding its sign up */
  .alt-al { position:absolute; left:0; top:0; width:var(--az); height:var(--az); z-index:3; pointer-events:none; }
  .alt-in { position:absolute; inset:0; }
  .alt-in > * { position:absolute; box-sizing:border-box; }
  .alt-al.walk .alt-in { animation:alt-bob .22s ease-in-out infinite alternate; }
  .alt-body { left:16%; right:16%; top:14%; bottom:12%; background:var(--ac); border:3px solid #111; border-radius:50% 50% 40% 40%; }
  .alt-ant { left:48%; top:2%; width:5%; height:14%; background:#111; }
  .alt-ant::after { content:""; position:absolute; left:-110%; top:-70%; width:320%; aspect-ratio:1; border-radius:50%; background:var(--ac); border:2px solid #111; }
  .alt-eye { top:22%; width:18%; aspect-ratio:1; background:#fff; border:2px solid #111; border-radius:50%; overflow:hidden; z-index:2; }
  .alt-eye.a { left:22%; } .alt-eye.b { left:41%; top:17%; width:20%; } .alt-eye.c { right:22%; }
  .alt-eye i { position:absolute; left:28%; top:28%; width:46%; aspect-ratio:1; border-radius:50%; background:#111; animation:alt-roll .9s ease-in-out infinite alternate; }
  .alt-leg { bottom:2%; width:12%; height:14%; background:var(--ac); border:2px solid #111; border-radius:40%; } .alt-leg.l { left:30%; } .alt-leg.r { right:30%; }
  .alt-al.walk .alt-leg.l { animation:alt-step .22s ease-in-out infinite alternate; } .alt-al.walk .alt-leg.r { animation:alt-step .22s ease-in-out infinite alternate-reverse; }
  .alt-frizz { left:12%; right:12%; top:2%; height:16%; opacity:0; background:#111; clip-path:polygon(0 100%, 8% 0, 16% 100%, 24% 0, 32% 100%, 40% 0, 48% 100%, 56% 0, 64% 100%, 72% 0, 80% 100%, 88% 0, 100% 100%); }
  .alt-al.zapped .alt-frizz { opacity:1; }
  .alt-al.zapped .alt-body { filter:brightness(.7); }
  .alt-sign { left:50%; top:62%; transform:translate(-50%, -50%); padding:1px 7px; background:#fff; border:3px solid #111; border-radius:9px; font-weight:900; color:#111; line-height:1.1; white-space:nowrap; z-index:3; }
  .alt-sign .pic-img { width:1.7em; height:1.7em; } /* (pictures bigger: they were tiny on the signs) */
  .alt-al.grab .alt-sign { box-shadow:0 0 0 4px #fff, 0 0 0 8px #ffd400; }
  .alt-al.hint .alt-sign { box-shadow:0 0 0 4px #fff, 0 0 0 8px #00b86b; }
  .alt-fx { position:absolute; inset:0; pointer-events:none; z-index:8; overflow:visible; }
  .alt-word { position:absolute; transform:translate(-50%, -50%) rotate(-8deg); font-size:1.8rem; color:#7dff6a; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:alt-word 1s ease-out forwards; }
  .alt-word.bad { color:#ffd400; }
  .alt-pop { position:absolute; transform:translate(-50%, -50%); line-height:1; pointer-events:none; }
  @keyframes alt-hover { from { translate:0 -4px; } to { translate:0 4px; } }
  @keyframes alt-wobble { from { rotate:-8deg; } to { rotate:8deg; } }
  @keyframes alt-blink { 50% { filter:hue-rotate(140deg); } }
  @keyframes alt-fizz { 50% { opacity:.15; } }
  @keyframes alt-bob { to { transform:translateY(-5%); } }
  @keyframes alt-step { to { transform:translateY(-30%); } }
  @keyframes alt-roll { from { transform:translate(-25%, -15%); } to { transform:translate(25%, 15%); } }
  @keyframes alt-word { from { opacity:1; scale:.5; } 25% { scale:1.15; } 75% { opacity:1; } to { opacity:0; translate:0 -40px; } }
  /* Boss Battle: Alien Boss in a bigger dome, your character on the moon (--alz), bombs */
  .alt-sky.boss .alt-ufo { top:calc(3% + var(--uz) * .14); }
  .alt-sky.boss .alt-dome { left:23%; right:23%; top:-26%; height:84%; background:rgba(190,235,255,.35); }
  .alt-sky.boss .alt-dome::after { content:""; position:absolute; inset:0; z-index:2; background:radial-gradient(ellipse 26% 18% at 30% 24%, rgba(255,255,255,.8), transparent 70%); }
  .alt-sky.boss .alt-pilot { display:none; }
  .alt-boss { position:absolute; left:2%; right:2%; top:4%; }
  .alt-ufo.hurt { animation:alt-jolt .08s linear 8; }
  .alt-ufo.d1 .alt-disc, .alt-ufo.d1 .alt-belly { filter:brightness(.75) sepia(.3); }
  .alt-ufo.d2 .alt-disc, .alt-ufo.d2 .alt-belly { filter:brightness(.5) sepia(.4); }
  .alt-ufo.d2 .alt-disc::before { content:""; position:absolute; left:58%; top:10%; width:16%; height:70%; background:#111; clip-path:polygon(40% 0, 70% 30%, 45% 50%, 80% 100%, 30% 55%, 55% 35%); }
  .alt-ufo.crash { animation:none; transition:transform 1.6s cubic-bezier(.5,0,.9,.6); transform:translate(140%, 180%) rotate(260deg); }
  .alt-me { position:absolute; left:0; top:0; z-index:2; pointer-events:none; }
  .alt-me .ms { position:absolute; left:0; top:0; }
  .alt-me.sooty .ms { filter:brightness(.3) saturate(.3); }
  .alt-me.hit { animation:alt-jolt .07s linear 8; }
  .alt-bomb { left:68%; top:40%; width:38%; aspect-ratio:1; z-index:1; border:3px solid #111; border-radius:50%; background:radial-gradient(circle at 34% 30%, #888 0 12%, #222 40%, #000); transition:scale .2s; }
  .alt-bomb::before { content:""; position:absolute; left:52%; top:-34%; width:12%; height:40%; background:#c8a165; border:2px solid #111; border-radius:3px; rotate:20deg; }
  .alt-bomb::after { content:""; position:absolute; left:58%; top:-62%; width:40%; aspect-ratio:1; border-radius:50%; background:radial-gradient(circle, #fff 0 20%, #ffd400 40%, #ff6a00 60%, transparent 70%); animation:alt-spark .12s steps(2) infinite; }
  .alt-al.nobomb .alt-bomb { scale:0; }
  .alt-fb { position:absolute; left:0; top:0; z-index:9; pointer-events:none; }
  .alt-fb .alt-bomb { position:absolute; left:0; top:0; width:100%; }
  .alt-boom { position:absolute; transform:translate(-50%, -50%); line-height:1; pointer-events:none; z-index:9; }
  .alt-flash { position:absolute; inset:0; z-index:20; background:#fff; opacity:0; pointer-events:none; }
  .alt-smoke { position:absolute; width:22px; height:22px; border-radius:50%; background:#6a6a78; border:3px solid #111; pointer-events:none; z-index:4; }
  @keyframes alt-jolt { 0% { translate:-4px 0; } 50% { translate:4px 2px; } 100% { translate:0 -2px; } }
  @keyframes alt-spark { 50% { scale:.6; } }
  @media (prefers-reduced-motion: reduce) { .alt-ufo, .alt-disc::after, .alt-eye i, .alt-al.walk .alt-in, .alt-al.walk .alt-leg, .alt-beam.fizz, .alt-word { animation:none !important; } }
  `;
  function injectCss() { if (document.getElementById("alt2-css")) return; const s = document.createElement("style"); s.id = "alt2-css"; s.textContent = CSS; document.head.appendChild(s); }

  registerMicrogame({
    id: "alien-twins",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 20000,
    input: "tap",
    tutorial: true,
    bossArt: ["alien"], // Boss Battle: Alien Boss's stage 2 (he's in the saucer; the aliens carry bombs)
    bossDuration: 36000,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1, pace = 0.6 + 0.4 * speed;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { tone, sweep, noise } = ctx.sfx;
      const P = ctx.matchPairs(speed >= 1.5 ? 4 : 3);
      const N = P.length;

      const wrap = document.createElement("div");
      wrap.className = "alt";
      wrap.innerHTML = `<div class="alt-top"><div class="alt-pips hits">${'<span class="alt-pip"></span>'.repeat(N)}</div><div class="alt-pips miss">${'<span class="alt-pip x"></span>'.repeat(MISSES)}</div></div>`;
      const sky = document.createElement("div");
      sky.className = "alt-sky";
      sky.innerHTML = SPACE.replace(/<svg class="alt-land"[^]*/, "") + '<div class="alt-moon"></div>' + SPACE.replace(/^[^]*?<\/svg>/, "") + PROPS + '<div class="alt-beam"></div>' +
        '<div class="alt-ufo"><div class="alt-dome"><div class="alt-pilot"></div></div><div class="alt-disc"></div><div class="alt-belly"></div></div>';
      const fx = document.createElement("div");
      fx.className = "alt-fx";
      sky.appendChild(fx);
      wrap.appendChild(sky);
      ctx.root.appendChild(wrap);
      const ufo = sky.querySelector(".alt-ufo"), beam = sky.querySelector(".alt-beam");

      // ---------- Boss Battle: Alien Boss in the saucer, you on the moon, bombs ----------
      const alien = !!(window.Boss && window.Boss.fighting(ctx) === "alien");
      let bEl = null, me = null, meCh = null, dmg = 0;
      if (alien) {
        sky.classList.add("boss");
        const bw = document.createElement("div");
        bw.className = "alt-boss";
        bEl = window.Boss.el("alien", "calc(var(--uz) * .5)");
        bw.appendChild(bEl);
        sky.querySelector(".alt-dome").appendChild(bw);
        me = document.createElement("div");
        me.className = "alt-me";
        meCh = window.Mascot ? window.Mascot.el("var(--alz)") : document.createElement("div");
        me.appendChild(meCh);
        sky.insertBefore(me, fx);
      }
      const bossMood = (m, ms) => { if (!alien) return; window.Boss.setMood(bEl, m); if (ms) ctx.later(() => { if (!done) window.Boss.setMood(bEl, null); }, ms); };
      const meMood = (m) => { if (meCh && window.Mascot && window.Mascot.mood) window.Mascot.mood(meCh, m); };
      const hitPips = wrap.querySelector(".hits").children, missPips = wrap.querySelector(".miss").children;

      // ---------- The aliens (each half of each pair, a random colour each) ----------
      const cols = ctx.shuffle(SKINS.slice());
      const halves = ctx.shuffle(P.flatMap((p, pi) => [{ pi, h: p.a }, { pi, h: p.b }]));
      const als = halves.map((x, i) => {
        const el = document.createElement("div");
        el.className = "alt-al walk";
        el.style.setProperty("--ac", cols[i % cols.length]);
        el.style.animationDelay = `${-Math.random()}s`;
        el.innerHTML = '<div class="alt-in"><div class="alt-ant"></div><div class="alt-leg l"></div><div class="alt-leg r"></div><div class="alt-body"></div><div class="alt-frizz"></div>' + (alien ? '<div class="alt-bomb"></div>' : '') +
          '<div class="alt-eye a"><i></i></div><div class="alt-eye b"><i></i></div><div class="alt-eye c"><i></i></div><span class="alt-sign"></span></div>';
        el.querySelector(".alt-sign").textContent = x.h.text;
        el.setAttribute("aria-label", TEXT.alienLabel(x.h.spoken || x.h.text));
        sky.insertBefore(el, fx);
        const a = Math.random() * Math.PI * 2;
        return { el, pi: x.pi, h: x.h, x: 0, y: 0, dx: Math.cos(a), dy: Math.sin(a), lift: 0, state: "walk", panic: 0 };
      });

      let W = 0, H = 0, az = 80, uz = 160, my = 0, mz = 80, meX = 0, meY = 0;
      const ufoTop = () => H * 0.03 + (alien ? uz * 0.14 : 0);
      const ufoPt = () => ({ x: W / 2, y: ufoTop() + uz * 0.46 });
      function layout() {
        const first = !W;
        W = sky.clientWidth; H = sky.clientHeight;
        uz = Math.max(110, Math.min(W * 0.34, H * 0.36, 200));
        az = Math.max(62, Math.min(H * 0.26, W / (N + 1.6), 150));
        my = ufoTop() + uz * 0.62;
        if (alien) {   // you stand on the moon's rim at the top left
          mz = Math.min(az * 1.25, uz * 0.75);
          meX = Math.max(mz * 0.6, W * 0.1); meY = my + az * 0.15;   // (the middle of your feet)
          sky.style.setProperty("--alz", `${mz}px`);
          me.style.transform = `translate(${meX - mz / 2}px, ${meY - mz}px)`;
        }
        sky.style.setProperty("--uz", `${uz}px`); sky.style.setProperty("--az", `${az}px`); sky.style.setProperty("--my", `${my}px`); sky.style.setProperty("--bw", `${az * 1.3}px`);
        als.forEach((a, i) => {
          a.el.querySelector(".alt-sign").style.fontSize = `${a.h.kind === "pic" ? az * 0.32 : Math.min(az * 0.32, (az * 0.92) / ([...a.h.text].length * 0.62))}px`;
          if (first) {   // spread out over the moon to start
            const c = Math.ceil(als.length / 2), r = Math.floor(i / c), k = i % c;
            a.x = (W / (c + 1)) * (k + 1) + (Math.random() - 0.5) * az * 0.4;
            a.y = my + az * 0.6 + r * ((H - my - az * 1.2) * 0.75) + (Math.random() - 0.5) * az * 0.2;
          }
          clamp(a);
        });
      }
      function clamp(a) {
        const x0 = az * 0.55, x1 = W - az * 0.55, y0 = my + az * 0.45, y1 = H - az * 0.55;
        if (a.x < x0) { a.x = x0; a.dx = Math.abs(a.dx); } if (a.x > x1) { a.x = x1; a.dx = -Math.abs(a.dx); }
        if (a.y < y0) { a.y = y0; a.dy = Math.abs(a.dy); } if (a.y > y1) { a.y = y1; a.dy = -Math.abs(a.dy); }
        if (alien) {   // keep clear of you
          const cx = meX + mz * 0.5 + az * 0.5, cy = meY + az * 0.5;
          if (a.x < cx && a.y < cy) { if (cx - a.x < cy - a.y) { a.x = cx; a.dx = Math.abs(a.dx); } else { a.y = cy; a.dy = Math.abs(a.dy); } }
        }
      }

      // ---------- Moving and drawing ----------
      let last = null, started = false, sel = null, busy = false, done = false, found = 0, missN = 0;
      function frame(ts) {
        const dt = last == null ? 0 : Math.min(50, ts - last) / 1000;
        last = ts;
        const v = az * 0.55 * pace;
        for (const a of als) {
          if (a.state === "walk" && started && !done) {
            const sp = v * (a.panic > 0 ? 3 : 1);
            if (a.panic > 0) a.panic -= dt;
            if (Math.random() < dt * 0.4) { const t = Math.random() * Math.PI * 2; a.dx = Math.cos(t); a.dy = Math.sin(t); }   // wander
            a.x += a.dx * sp * dt; a.y += a.dy * sp * dt * 0.6;
            // keep a little apart
            for (const b of als) if (b !== a && b.state === "walk") { const ex = a.x - b.x, ey = a.y - b.y, d = Math.hypot(ex, ey); if (d > 0 && d < az * 0.95) { a.x += (ex / d) * (az * 0.95 - d) * 0.5; a.y += (ey / d) * (az * 0.95 - d) * 0.3; } }
            clamp(a);
          }
          if (a.state === "grab") a.lift = Math.min(az * 0.6, a.lift + dt * az * 2);
          else if (a.state === "walk") a.lift = Math.max(0, a.lift - dt * az * 4);
          if (a.state !== "up") a.el.style.transform = `translate(${a.x - az / 2}px, ${a.y - az / 2 - a.lift}px)`;
        }
        // The beam points at the grabbed alien.
        if (sel) aimBeam(sel);
        ctx.raf(frame);
      }
      function aimBeam(a) {
        const u = ufoPt(), tx = a.x, ty = a.y - a.lift + az * 0.3;
        const d = Math.hypot(tx - u.x, ty - u.y), ang = Math.atan2(tx - u.x, ty - u.y);
        beam.style.left = `${u.x}px`; beam.style.top = `${u.y}px`; beam.style.height = `${d}px`;
        beam.style.transform = `rotate(${-ang}rad)`;
      }

      // ---------- Tapping ----------
      function nearest(cx, cy) {
        let best = null, bd = Infinity;
        for (const a of als) { if (a.state === "up") continue; const d = Math.hypot(a.x - cx, a.y - a.lift - cy); if (d < bd) { bd = d; best = a; } }
        return bd < az * 0.75 ? best : null;
      }
      sky.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        const r = sky.getBoundingClientRect();
        const a = nearest(e.clientX - r.left, e.clientY - r.top);
        if (a) pick(a);
      });
      function pick(a) {
        if (done || busy || ctx.ended || a.state === "up") return;
        ctx.say(a.h.spoken || a.h.text);
        if (!sel) {
          sel = a; a.state = "grab"; a.el.classList.remove("walk"); a.el.classList.add("grab");
          aimBeam(a); beam.className = "alt-beam on";
          sweep(500, 1100, 0.25, "sine", 0.06);   // bweee
          return;
        }
        if (a === sel) { release(a); beam.className = "alt-beam"; sel = null; return; }   // let go again
        if (a.pi === sel.pi) beamUp(sel, a); else zap(sel, a);
      }
      function release(a) { a.state = "walk"; a.el.classList.remove("grab"); a.el.classList.add("walk"); }

      function beamUp(a, b) {
        busy = true; ctx.pauseTimer(6000);
        b.state = "grab"; b.el.classList.remove("walk"); b.el.classList.add("grab");
        sweep(300, 1600, 0.9, "sine", 0.07);
        word(TEXT.found[found % TEXT.found.length], false, (a.x + b.x) / 2, Math.min(a.y, b.y) - az);
        const u = ufoPt();
        [a, b].forEach((x) => {
          x.state = "up";
          const from = `translate(${x.x - az / 2}px, ${x.y - az / 2 - x.lift}px)`;
          x.el.animate([{ transform: from }, { transform: `translate(${u.x - az / 2}px, ${u.y - az / 2}px) scale(.2) rotate(360deg)`, opacity: 0.2 }], { duration: reduceMotion ? 1 : 750, easing: "ease-in", fill: "forwards" });
        });
        beam.style.left = `${u.x}px`;
        hitPips[found].classList.add("on");
        found++;
        ctx.later(() => {
          [a, b].forEach((x) => x.el.remove());
          beam.className = "alt-beam"; sel = null;
          if (alien) ufoBoom(found >= N);
          else { ufo.classList.remove("happy"); void ufo.offsetWidth; ufo.classList.add("happy"); }
          [659, 880].forEach((f, k) => tone(f, 0.1, "triangle", 0.08, k * 0.08));
          ctx.say(P[a.pi].say);
          if (found >= N && alien) { done = true; ctx.freezeTimer(); ctx.later(() => ctx.win(), 1300); }
          else if (found >= N) {
            done = true; ctx.win();
            ctx.later(() => { ufo.classList.add("go"); sweep(200, 1400, 1.1, "sine", 0.08); word(TEXT.win, false, W / 2, H * 0.3); ctx.confetti(fx, W / 2, H * 0.3, { count: 90 }); }, 300);
          } else { busy = false; ctx.pauseTimer(0); }
        }, reduceMotion ? 20 : 780);
      }
      function zap(a, b) {
        busy = true; ctx.pauseTimer(6000);
        beam.className = "alt-beam fizz";
        noise(0.25, "highpass", 2000, 5000, 0.35); sweep(900, 200, 0.3, "sawtooth", 0.06);
        word(TEXT.zap, true, (a.x + b.x) / 2, Math.min(a.y, b.y) - az * 0.8);
        [a, b].forEach((x) => { x.el.classList.add("zapped"); pop("⚡", x.x, x.y - az * 0.6); });
        missPips[missN].classList.add("on");
        missN++;
        if (alien) { bombsAtMe(a, b, missN >= MISSES); if (missN >= MISSES) ctx.freezeTimer(); }
        ctx.later(() => {
          beam.className = "alt-beam"; sel = null;
          [a, b].forEach((x) => { release(x); x.panic = 1.2; const t = Math.random() * Math.PI * 2; x.dx = Math.cos(t); x.dy = Math.sin(t); });
          if (missN >= MISSES) { done = true; if (alien) ctx.later(() => ctx.lose(), 600); else ctx.lose(); showPair(); return; }
          busy = false; ctx.pauseTimer(0);
        }, 520);
        ctx.later(() => [a, b].forEach((x) => x.el.classList.remove("zapped")), 1700);
      }
      function showPair() { const p = als.find((x) => x.state !== "up"); if (p) als.filter((x) => x.pi === p.pi).forEach((x) => x.el.classList.add("hint")); }
      function pop(e, x, y) {
        const p = document.createElement("div");
        p.className = "alt-pop"; p.textContent = e; p.style.fontSize = "30px";
        p.style.left = `${x}px`; p.style.top = `${y}px`;
        fx.appendChild(p);
        p.animate([{ opacity: 1, transform: "translate(-50%, -50%) scale(.5)" }, { opacity: 0, transform: "translate(-50%, -120%) scale(1.3)" }], { duration: 600, fill: "forwards" });
        ctx.later(() => p.remove(), 620);
      }
      // ---------- Boss Battle: booms ----------
      function boom(x, y, size) {
        const b = document.createElement("div");
        b.className = "alt-boom"; b.textContent = "💥"; b.style.fontSize = `${size}px`; b.style.left = `${x}px`; b.style.top = `${y}px`;
        fx.appendChild(b);
        b.animate([{ scale: 0.2, opacity: 1 }, { scale: 1.2, opacity: 1, offset: 0.4 }, { scale: 1.5, opacity: 0 }], { duration: reduceMotion ? 1 : 700, fill: "forwards" });
        ctx.later(() => b.remove(), 720);
        noise(0.5, "lowpass", 1600, 120, 0.5); tone(70, 0.4, "square", 0.12); sweep(220, 40, 0.5, "sawtooth", 0.09);
      }
      function flash() {
        const f = document.createElement("div");
        f.className = "alt-flash"; sky.appendChild(f);
        f.animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 350, fill: "forwards" });
        ctx.later(() => f.remove(), 360);
      }
      function shake() { if (!reduceMotion) sky.animate([{ translate: "0 0" }, { translate: "-7px 4px" }, { translate: "7px -4px" }, { translate: "-4px -3px" }, { translate: "0 0" }], { duration: 420 }); }
      function smoke(x, y, n) {
        for (let i = 0; i < n; i++) {
          const s = document.createElement("div");
          s.className = "alt-smoke"; s.style.left = `${x + (Math.random() - 0.5) * uz * 0.4}px`; s.style.top = `${y}px`;
          fx.appendChild(s);
          s.animate([{ transform: "translate(-50%,-50%) scale(.5)", opacity: 0.9 }, { transform: `translate(calc(-50% + ${(Math.random() - 0.5) * uz * 0.5}px), calc(-50% - ${uz * (0.3 + Math.random() * 0.4)}px)) scale(1.8)`, opacity: 0 }],
            { duration: 1100, delay: i * 90, fill: "both" });
          ctx.later(() => s.remove(), 1200 + i * 90);
        }
      }
      // A right pair: their bombs go off inside the saucer.
      function ufoBoom(last) {
        const u = ufoPt();
        dmg++;
        boom(u.x, u.y - uz * 0.1, uz * 0.7); flash(); shake();
        ctx.later(() => boom(u.x + uz * 0.3, u.y, uz * 0.45), 160);
        word(TEXT.boss.boom[(found - 1) % TEXT.boss.boom.length], false, u.x, u.y + uz * 0.35);
        ufo.classList.remove("hurt"); void ufo.offsetWidth; ufo.classList.add("hurt");
        if (dmg >= 1) ufo.classList.add("d1"); if (dmg >= 2) ufo.classList.add("d2");
        bossMood("hurt", last ? 0 : 1300);
        smoke(u.x, u.y, 5);
        if (!last) { ctx.later(() => ufo.classList.remove("hurt"), 700); return; }
        // The last one: it spins off, smoking, with him crying inside.
        ctx.later(() => {
          window.Boss.setMood(bEl, "cry");
          ufo.classList.remove("hurt"); ufo.classList.add("crash");
          sweep(1200, 150, 1.4, "sawtooth", 0.07);
          for (let i = 0; i < 6; i++) ctx.later(() => { const r = ufo.getBoundingClientRect(), s = sky.getBoundingClientRect(); smoke(r.left - s.left + r.width / 2, r.top - s.top + r.height / 2, 1); }, i * 180);
          meMood("cheer");
          ctx.confetti(fx, W / 2, H * 0.35, { count: 70 });
        }, 700);
      }
      // A wrong pair: both aliens throw their bombs at you.
      function bombsAtMe(a, b, last) {
        const tx = meX, ty = meY - mz * 0.5;
        [a, b].forEach((x, k) => {
          x.el.classList.add("nobomb");
          const fb = document.createElement("div");
          fb.className = "alt-fb"; fb.innerHTML = '<div class="alt-bomb"></div>';
          const s = az * 0.38;
          fb.style.width = `${s}px`;
          fx.appendChild(fb);
          const x0 = x.x + az * 0.35, y0 = x.y - x.lift;
          fb.animate([{ transform: `translate(${x0}px, ${y0}px) rotate(0)` }, { transform: `translate(${(x0 + tx) / 2}px, ${Math.min(y0, ty) - az * 1.2}px) rotate(300deg)`, offset: 0.5 },
            { transform: `translate(${tx - s / 2}px, ${ty - s / 2}px) rotate(600deg)` }], { duration: reduceMotion ? 1 : 650 + k * 120, easing: "ease-in", fill: "forwards" });
          ctx.later(() => fb.remove(), 660 + k * 120);
        });
        bossMood("laugh", last ? 0 : 1800);
        ctx.later(() => {
          boom(tx, ty, mz * 1.3); flash(); shake();
          ctx.later(() => boom(tx + mz * 0.3, ty - mz * 0.2, mz * 0.9), 120);
          me.classList.add("sooty"); me.classList.remove("hit"); void me.offsetWidth; me.classList.add("hit");
          meMood("sad");
          pop("💫", tx, ty - mz * 0.6);
          word(last ? TEXT.boss.hahaha : TEXT.boss.haha, true, W / 2, ufoPt().y + uz * 0.4);
          smoke(tx, ty, 3);
        }, 700);
        if (!last) {
          ctx.later(() => { me.classList.remove("sooty"); meMood(null); }, 2300);
          ctx.later(() => [a, b].forEach((x) => x.el.classList.remove("nobomb")), 1900);   // they grab new ones
        }
      }
      function word(text, bad, x, y) {
        const w = document.createElement("div");
        w.className = "alt-word" + (bad ? " bad" : "");
        w.textContent = text;
        w.style.left = `${Math.max(100, Math.min(W - 100, x))}px`; w.style.top = `${Math.max(26, y)}px`;
        fx.appendChild(w);
        ctx.later(() => w.remove(), 1000);
      }

      ctx.onTimeout(() => { done = true; showPair(); if (alien) { bossMood("laugh"); meMood("sad"); word(TEXT.boss.hahaha, true, W / 2, ufoPt().y + uz * 0.4); } });

      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(sky);
      ctx.raf(frame);
      ctx.later(() => { started = true; }, 300);

      // Tutorial: grab one of each pair, then its twin (following them as they wander).
      const at = (a) => () => { const rr = ctx.root.getBoundingClientRect(), r = sky.getBoundingClientRect(); return { x: r.left - rr.left + a.x, y: r.top - rr.top + a.y - a.lift }; };
      ctx.tutorial(P.map((p) => p.item), async (f) => {
        for (let pi = 0; pi < N && !done; pi++) {
          const [a, b] = als.filter((x) => x.pi === pi);
          await f.until(() => !busy, 3000);
          await f.tap(at(a));
          await f.until(() => sel === a, 1500);
          await f.tap(at(b));
          await f.until(() => found > pi || done, 2500);
        }
      });
      return () => { done = true; ro.disconnect(); };
    },
  });
})();
