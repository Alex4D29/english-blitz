// LIGHT UP THE NIGHT — a listening game (2026-12-14, your idea: "hear a letter, touch it; hear a sound, touch
// it. Right windows have lights come on and a character wave, wrong answer breaks the window!"). A tall
// googly-eyed skyscraper at night in a dark city, its windows all dark. Some dark windows show an answer, pale.
// The moon says the target (only heard: 🔊 on the moon; shown when listening games are off; tap the moon to
// hear it again). Tap the right window: the light comes on, a character pops up in it and waves (that letter's own letter monster, or Dash for pictures and words), DING, then the
// beat and a new target in other windows (`ctx.choiceSteps`). A wrong window: CRASH, it breaks (cracks, glass
// falls), ✕, and stays broken. 4 lights win: every window in the city lights up and fireworks go off. 3 broken
// windows lose.
(function () {
  const TEXT = {
    name: { en: "Light Up the Night" },
    icon: "🌃",
    howTo: { en: {
      steps: [
        ["👂", "Listen! The moon says a letter, a picture or a word."],
        ["🪟", "Tap the window with what you heard. The light comes on!"],
        ["💡", "Light up 4 windows to light up the whole city!"],
      ],
      tips: ["The wrong window breaks! Three broken windows and it's over.", "Tap the moon to hear it again.", "When the game speeds up, there are more windows to choose from."],
    } },
    instruction: { en: "LIGHT IT\nUP!" },
    moonLabel: "The moon. Tap to hear it again.",
    winLabel: (t) => `Window ${t}`,
    yay: ["HELLO!", "HI THERE!", "LIGHTS ON!", "YAY!"],
    crash: "CRASH!",
    listen: "🔊",
    party: "WOW!",
  };
  const GOAL = 4, MISSES = 3, BEAT_MS = 900, COLS = 3, ROWS = 4;

  const CSS = `
  .lun { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding-bottom:6px; }
  .lun-pips { flex:none; display:flex; gap:14px; min-height:30px; align-items:center; }
  .lun-row { display:flex; gap:5px; }
  .lun-pip { width:24px; height:24px; border:3px solid #111; border-radius:50%; background:#fff; display:flex; align-items:center; justify-content:center; font-size:13px; line-height:1; }
  .lun-pip.on { background:#ffd400; } .lun-pip.on::after { content:"💡"; }
  .lun-pip.x.on { background:#90a4ae; } .lun-pip.x.on::after { content:"💥"; }
  .lun-sky { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:linear-gradient(180deg, #0b1033 0%, #1b2466 55%, #31307a 100%); transition:background 1s; }
  .lun-sky.party { background:linear-gradient(180deg, #1a237e 0%, #3949ab 55%, #7e57c2 100%); }
  .lun-star { position:absolute; width:4px; height:4px; background:#fff; border-radius:50%; animation:lun-tw 1.6s ease-in-out infinite alternate; }
  .lun-ground { position:absolute; left:0; right:0; bottom:0; height:7%; background:#263238; border-top:4px solid #111; z-index:2; }
  /* Little buildings either side (dark, a few windows lit) */
  .lun-bg { position:absolute; bottom:7%; width:var(--bw); background:#283593; border:4px solid #111; border-bottom:0; z-index:1;
    background:linear-gradient(90deg, #3a48b5 24%, transparent 24% 76%, #3a48b5 76%) 0 0/33.34% 40px, linear-gradient(#3a48b5 26%, transparent 26% 80%, #3a48b5 80%) 0 0/100% 40px, var(--lit, #1a1f4d); }
  .lun-street { position:absolute; bottom:1.5%; height:25%; z-index:4; pointer-events:none; } .lun-street.l { left:3%; } .lun-street.r { right:3%; height:16%; } .lun-sky.slim .lun-street { display:none; }
  .lun-sky.party .lun-bg { --lit:#ffe36e; }
  /* The moon (tap to hear it again) */
  .lun-moon { position:absolute; left:10px; top:10px; width:var(--mz); height:var(--mz); border-radius:50%; background:radial-gradient(circle at 38% 35%, #fffde7, #ffe082 70%); border:4px solid #111;
    box-shadow:0 0 24px 6px rgba(255,236,150,.55); cursor:pointer; touch-action:manipulation; z-index:5; }
  .lun-moon > i { position:absolute; top:30%; width:24%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; box-sizing:border-box; }
  .lun-moon > i.l { left:20%; } .lun-moon > i.r { right:22%; width:20%; top:32%; }
  .lun-moon > i::after { content:""; position:absolute; left:28%; top:30%; width:46%; aspect-ratio:1; background:#111; border-radius:50%; animation:lun-roll 1.2s ease-in-out infinite alternate; }
  .lun-moon > b { position:absolute; left:32%; right:32%; top:58%; height:16%; background:#5a0f1e; border:3px solid #111; border-radius:10% 10% 50% 50% / 14% 14% 86% 86%; box-sizing:border-box; }
  .lun-moon.talk { animation:lun-talk .45s; }
  .lun-say { position:absolute; left:92%; top:8%; padding:2px 10px; background:#fff; border:4px solid #111; border-radius:12px; font-size:calc(var(--mz) * .32); line-height:1.15; white-space:nowrap; color:#111;
    animation:lun-pop .25s cubic-bezier(.2,1.8,.4,1) both; }
  /* The big googly-eyed tower */
  .lun-tower { position:absolute; bottom:7%; left:50%; width:var(--tw); margin-left:calc(var(--tw) / -2); height:var(--th); background:#5c6bc0; border:5px solid #111; border-bottom:0; border-radius:10px 10px 0 0; z-index:3;
    display:grid; grid-template-columns:repeat(${COLS}, 1fr); grid-template-rows:repeat(${ROWS}, 1fr); gap:var(--gap); padding:calc(var(--gap) * 1.2) var(--gap) var(--gap); box-sizing:border-box; }
  .lun-eyes { position:absolute; left:50%; bottom:100%; transform:translateX(-50%); display:flex; gap:calc(var(--tw) * .12); margin-bottom:calc(var(--tw) * -.06); pointer-events:none; }
  .lun-eyes i { position:relative; width:calc(var(--tw) * .2); aspect-ratio:1; background:#fff; border:4px solid #111; border-radius:50%; }
  .lun-eyes i + i { width:calc(var(--tw) * .24); }
  .lun-eyes i::after { content:""; position:absolute; left:28%; top:30%; width:44%; aspect-ratio:1; background:#111; border-radius:50%; animation:lun-roll 1.4s ease-in-out infinite alternate; }
  .lun-tower.ooh .lun-eyes i::after { animation:none; transform:scale(.5); }
  .lun-win { position:relative; border:4px solid #111; border-radius:6px; background:#141a3c; overflow:hidden; padding:0; cursor:default; touch-action:manipulation; display:flex; align-items:center; justify-content:center; font:inherit; }
  .lun-win::before { content:""; position:absolute; inset:0; background:linear-gradient(90deg, transparent 47%, #111 47% 53%, transparent 53%); opacity:.6; z-index:2; pointer-events:none; }
  .lun-win.opt { cursor:pointer; background:#26305e; box-shadow:inset 0 0 0 3px rgba(255,255,255,.18); }
  .lun-win.opt::before { opacity:0; }
  .lun-opt { position:relative; z-index:3; color:#e8eaf6; line-height:1.05; text-align:center; white-space:nowrap; text-shadow:0 0 8px rgba(255,255,255,.35); }
  .lun-opt .pic-img { width:1.05em; height:1.05em; }
  /* Lights on: warm yellow, curtains, a character waving */
  .lun-win.lit { background:radial-gradient(circle at 50% 70%, #fff8c4, #ffd54f 75%); box-shadow:0 0 18px 4px rgba(255,220,90,.7); }
  .lun-win.lit::before { opacity:0; }
  .lun-win.lit::after { content:""; position:absolute; inset:0; background:linear-gradient(90deg, #e53935 0 14%, transparent 14% 86%, #e53935 86%); z-index:4; pointer-events:none; }
  .lun-win.lit .lun-opt { display:none; }
  .lun-who { position:absolute; left:50%; bottom:-8%; transform:translateX(-50%) translateY(100%); transition:transform .35s cubic-bezier(.2,1.6,.4,1); z-index:3; }
  .lun-win.lit .lun-who { transform:translateX(-50%) translateY(0); }
  .lun-win.lit .lun-who > * { animation:lun-wave .5s ease-in-out infinite alternate; transform-origin:50% 100%; }
  /* Broken: dark, cracks, a jagged hole */
  .lun-win.broke { background:#0a0d1f; cursor:default; }
  .lun-win.broke .lun-opt { opacity:.25; }
  .lun-crack { position:absolute; inset:0; z-index:5; pointer-events:none; }
  .lun-win.shake { animation:lun-shake .3s; }
  .lun-shard { position:absolute; width:12px; height:14px; background:rgba(200,230,255,.9); border:2px solid #111; clip-path:polygon(50% 0, 100% 100%, 0 80%); z-index:7; pointer-events:none; animation:lun-fall .9s cubic-bezier(.4,0,.9,.6) forwards; }
  .lun-win.right-show { box-shadow:0 0 0 4px #fff, 0 0 0 8px #00b86b; }
  .lun-fx { position:absolute; inset:0; pointer-events:none; z-index:8; overflow:visible; }
  .lun-word { position:absolute; transform:translate(-50%, -50%) rotate(-8deg); font-size:1.9rem; color:#ffd400; -webkit-text-stroke:2px #111; paint-order:stroke fill; text-shadow:0 4px 0 #111; white-space:nowrap; animation:lun-word 1s ease-out forwards; }
  .lun-word.bad { color:#90caf9; }
  .lun-firework { position:absolute; width:8px; height:8px; border-radius:50%; animation:lun-boom 1.1s ease-out forwards; }
  @keyframes lun-tw { to { opacity:.25; } }
  @keyframes lun-roll { from { transform:translate(-25%, -15%); } to { transform:translate(25%, 15%); } }
  @keyframes lun-talk { 30% { transform:scale(1.08, .94); } 60% { transform:scale(.96, 1.05); } }
  @keyframes lun-pop { from { transform:scale(.3); } }
  @keyframes lun-wave { from { rotate:-10deg; } to { rotate:10deg; } }
  @keyframes lun-shake { 25% { transform:translateX(-5px); } 75% { transform:translateX(5px); } }
  @keyframes lun-fall { to { transform:translate(var(--dx), 260px) rotate(var(--r)); opacity:0; } }
  @keyframes lun-word { from { opacity:1; scale:.5; } 25% { scale:1.15; } 75% { opacity:1; } to { opacity:0; translate:0 -40px; } }
  @keyframes lun-boom { 0% { transform:translate(0, 0) scale(.4); opacity:1; } 100% { transform:translate(var(--dx), var(--dy)) scale(1); opacity:0; } }
  @media (prefers-reduced-motion: reduce) { .lun-star, .lun-moon > i::after, .lun-eyes i::after, .lun-who > *, .lun-word, .lun-shard, .lun-firework { animation:none !important; } }
  `;
  function injectCss() { if (document.getElementById("lun-css")) return; const s = document.createElement("style"); s.id = "lun-css"; s.textContent = CSS; document.head.appendChild(s); }
  // A crack pattern from where the window was hit
  const CRACK = '<svg class="lun-crack" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M50 46L30 6M50 46L84 14M50 46L96 58M50 46L70 98M50 46L18 88M50 46L2 40M38 22L26 30M72 26L86 34M76 70L92 78M30 66L14 62" stroke="#e3f2fd" stroke-width="3" fill="none"/><path d="M42 36L58 34L62 50L52 60L38 54Z" fill="#000" stroke="#e3f2fd" stroke-width="2"/></svg>';

  registerMicrogame({
    id: "light-up-night",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 15000,   // 4 lights (the beats between them don't count)
    hardBonusMs: 4000, // +4 s on HARD (you found it too fast): 10 s
    input: "tap",
    tutorial: true,
    listening: true,   // the target is only ever heard (left out when listening games are off)

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { tone, sweep, noise } = ctx.sfx;
      const N = speed >= 1.75 ? 4 : 3;
      const S = ctx.choiceSteps(GOAL, N, { lowercase: true });
      let si = 0, st = S[0];
      const M = window.Mascot;
      // Who waves from a lit window: a letter's own letter monster (never another letter's: that confused kids),
      // or Dash (the orange monster) for pictures and words.
      const whoFor = (opt) => {
        const L = opt && opt.kind !== "pic" && [...String(opt.text)].length === 1 ? String(opt.text).toUpperCase() : "";
        const c = L && M.CHARS.find((x) => x.letter === L && x.unlock !== "town");
        return c ? c.id : "blitz";
      };

      const wrap = document.createElement("div");
      wrap.className = "lun";
      wrap.innerHTML = `<div class="lun-pips"><div class="lun-row hits">${'<span class="lun-pip"></span>'.repeat(GOAL)}</div><div class="lun-row">${'<span class="lun-pip x"></span>'.repeat(MISSES)}</div></div>`;
      const sky = document.createElement("div");
      sky.className = "lun-sky";
      sky.innerHTML = [...Array(22)].map((_, k) => `<i class="lun-star" style="left:${(k * 37 + 11) % 100}%;top:${(k * 23 + 7) % 55}%;animation-delay:${(k % 7) * 0.2}s"></i>`).join("")
        + [[2, 0.18, 0.42], [20, 0.12, 0.3], [70, 0.14, 0.36], [84, 0.15, 0.5]].map(([l, w, h]) => `<div class="lun-bg" style="left:${l}%;--bw:${w * 100}%;height:${h * 100}%"></div>`).join("")
        + '<div class="lun-ground"></div>'
        + '<svg class="lun-street l" viewBox="0 0 200 200" aria-hidden="true"><path d="M44 44 L4 196 H112 Z" fill="#ffe36e" opacity=".22"/><g stroke="#111" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M100 196 V30 Q98 12 76 14 H56" fill="none" stroke-width="13"/><path d="M100 196 V30 Q98 12 76 14 H56" fill="none" stroke="#90a4ae" stroke-width="5"/><path d="M34 34 Q34 12 56 10 Q78 12 78 34 Z" fill="#ffe36e"/><path d="M140 196 Q132 140 164 138 Q194 142 186 196 Z" fill="#ff9a3c"/><path d="M142 118 L140 90 L156 102 H172 L188 90 L186 118 Q186 146 164 146 Q142 146 142 118 Z" fill="#ff9a3c"/><path d="M186 190 Q206 180 194 158" fill="none"/><circle cx="155" cy="118" r="8" fill="#fff"/><circle cx="174" cy="117" r="7" fill="#fff"/><circle cx="156" cy="116" r="4" fill="#111"/><circle cx="173" cy="115" r="3" fill="#111"/></g></svg>'
        + '<svg class="lun-street r" viewBox="0 0 260 130" aria-hidden="true"><g stroke="#111" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M10 104 V70 Q12 54 46 52 L72 16 H166 L200 52 Q248 54 250 78 V104 Z" fill="#e8455a"/><path d="M62 52 L82 26 H116 V52 Z M128 52 V26 H160 L182 52 Z" fill="#8fd3ff"/><circle cx="64" cy="104" r="21" fill="#222"/><circle cx="198" cy="104" r="21" fill="#222"/><circle cx="64" cy="104" r="8" fill="#ddd"/><circle cx="198" cy="104" r="8" fill="#ddd"/><circle cx="20" cy="76" r="9" fill="#ffe36e"/></g></svg>';
      const moon = document.createElement("div");
      moon.className = "lun-moon";
      moon.setAttribute("role", "button");
      moon.setAttribute("aria-label", TEXT.moonLabel);
      moon.innerHTML = '<i class="l"></i><i class="r"></i><b></b>';
      moon.addEventListener("pointerdown", (e) => { e.preventDefault(); replay(); });
      const tower = document.createElement("div");
      tower.className = "lun-tower";
      tower.innerHTML = '<div class="lun-eyes"><i></i><i></i></div>';
      const fx = document.createElement("div");
      fx.className = "lun-fx";
      sky.append(moon, tower, fx);
      wrap.appendChild(sky);
      ctx.root.appendChild(wrap);
      const hitPips = wrap.querySelector(".hits").children, missPips = wrap.querySelector(".lun-pips").children[1].children;

      const wins = [...Array(COLS * ROWS)].map((_, i) => {
        const b = document.createElement("button");
        b.className = "lun-win";
        b.innerHTML = '<span class="lun-opt"></span><div class="lun-who"></div>';
        tower.appendChild(b);
        const o = { b, opt: null, lit: false, broke: false, i };
        b.addEventListener("pointerdown", (e) => { e.preventDefault(); pick(o); });
        return o;
      });

      let W = 0, H = 0, wz = 60;
      function layout() {
        W = sky.clientWidth; H = sky.clientHeight; sky.classList.toggle("slim", W < 640);
        const th = H * 0.76, tw = Math.min(W * 0.66, th * 1.0);
        const gap = Math.max(6, tw * 0.05);
        wz = Math.min((tw - gap * (COLS + 1)) / COLS, (th - gap * (ROWS + 1.2)) / ROWS);
        sky.style.setProperty("--tw", `${tw}px`); sky.style.setProperty("--th", `${th}px`); sky.style.setProperty("--gap", `${gap}px`);
        sky.style.setProperty("--mz", `${Math.max(54, Math.min(W * 0.14, H * 0.17, 100))}px`);
        wins.forEach(fit);
      }
      function fit(o) {
        const t = o.b.querySelector(".lun-opt");
        if (!o.opt) { t.textContent = ""; return; }
        const len = [...o.opt.text].length;
        t.style.fontSize = o.opt.kind === "pic" ? `${wz * 0.78}px` : `${Math.min(wz * 0.55, (wz * 0.95) / (len * 0.62))}px`;
        // words: shrink until the word really fits inside the window (Arial Black is wide)
        if (o.opt.kind !== "pic") { let fs = parseFloat(t.style.fontSize); const room = o.b.clientWidth * 0.9; for (let k = 0; k < 20 && t.scrollWidth > room && fs > 8; k++) { fs *= 0.9; t.style.fontSize = `${fs}px`; } }
      }

      // A new target: the answers go into dark windows (never lit or broken ones), and the moon says it.
      function deal() {
        st = S[si];
        wins.forEach((o) => { o.opt = null; o.b.classList.remove("opt"); o.b.querySelector(".lun-opt").textContent = ""; o.b.removeAttribute("aria-label"); });
        const free = ctx.shuffle(wins.filter((o) => !o.lit && !o.broke));
        const row = ctx.shuffle(st.row.slice());
        row.forEach((opt, k) => {
          const o = free[k]; if (!o) return;
          o.opt = opt;
          o.b.classList.add("opt");
          o.b.querySelector(".lun-opt").textContent = opt.text;
          o.b.setAttribute("aria-label", TEXT.winLabel(opt.spoken || opt.text));
          fit(o);
        });
        speak();
      }
      function speak() {
        moon.querySelector(".lun-say")?.remove();
        const b = document.createElement("div");
        b.className = "lun-say";
        b.textContent = ctx.canSpeak ? TEXT.listen : st.cardText;
        moon.appendChild(b);
        moon.classList.remove("talk"); void moon.offsetWidth; moon.classList.add("talk");
        ctx.say(st.prompt);
      }
      const centre = (o) => { const r = o.b.getBoundingClientRect(), s = sky.getBoundingClientRect(); return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 }; };

      let hits = 0, missN = 0, done = false, busy = false;
      function pick(o) {
        if (done || busy || ctx.ended || !o.opt || o.lit || o.broke) return;
        if (o.opt.right) light(o); else smash(o);
      }
      // The right window: the light comes on and a character pops up and waves.
      function light(o) {
        busy = true; ctx.pauseTimer(6000);
        o.lit = true;
        o.b.classList.add("lit");
        const who = M ? M.el(wz * 0.7, whoFor(o.opt)) : document.createElement("div");
        if (M) M.mood(who, "cheer");
        o.b.querySelector(".lun-who").appendChild(who);
        tone(1318, 0.3, "sine", 0.1); [523, 659, 784].forEach((f, k) => tone(f, 0.1, "triangle", 0.08, 0.05 + k * 0.07));
        const c = centre(o);
        word(TEXT.yay[hits % TEXT.yay.length], false, c.x, c.y - wz * 0.7);
        if (o.opt.kind === "pic") ctx.say(o.opt.spoken); else ctx.say(st.answer);
        hitPips[hits].classList.add("on");
        hits++;
        if (hits < GOAL) ctx.pauseTimer(1150 + BEAT_MS);   // the clock stops the moment it's right, until the next target has been said
        wins.forEach((w) => { if (w !== o && !w.lit && !w.broke) { w.b.classList.remove("opt"); w.b.querySelector(".lun-opt").textContent = ""; } });
        if (hits >= GOAL) {
          done = true; ctx.win();
          ctx.later(party, 150);
          return;
        }
        ctx.later(() => {
          if (done) return;
          si++;
          ctx.later(() => { deal(); busy = false; }, 350);
        }, 800);
      }
      // A wrong window: CRASH, it cracks and glass falls out; it stays broken.
      function smash(o) {
        o.broke = true;
        o.b.classList.remove("opt");
        o.b.classList.add("broke", "shake");
        o.b.insertAdjacentHTML("beforeend", CRACK);
        noise(0.35, "highpass", 3000, 1500, 0.35); [2093, 2637, 1760, 2349].forEach((f, k) => tone(f, 0.08, "triangle", 0.05, 0.04 + k * 0.06));   // CRASH + tinkle
        const c = centre(o);
        if (!reduceMotion) for (let k = 0; k < 7; k++) {
          const s = document.createElement("i");
          s.className = "lun-shard";
          s.style.left = `${c.x + (Math.random() - 0.5) * wz * 0.6}px`; s.style.top = `${c.y + (Math.random() - 0.5) * wz * 0.4}px`;
          s.style.setProperty("--dx", `${(Math.random() - 0.5) * 120}px`); s.style.setProperty("--r", `${(Math.random() - 0.5) * 720}deg`);
          fx.appendChild(s);
          ctx.later(() => s.remove(), 950);
        }
        tower.classList.add("ooh"); ctx.later(() => tower.classList.remove("ooh"), 700);
        word(TEXT.crash, true, c.x, c.y - wz * 0.6);
        missPips[missN].classList.add("on");
        missN++;
        if (missN >= MISSES) { done = true; ctx.lose(); ctx.later(showAnswer, 600); return; }
        ctx.later(() => { if (!done) speak(); }, 700);
      }
      function showAnswer() { wins.forEach((o) => { if (o.opt && o.opt.right && !o.lit) o.b.classList.add("right-show"); }); ctx.say(st.answer); }
      // All 4: every window in the city lights up, fireworks
      function party() {
        sky.classList.add("party");
        wins.forEach((o, k) => { if (!o.broke && !o.lit) ctx.later(() => { o.b.classList.add("lit"); o.b.querySelector(".lun-opt").textContent = ""; }, k * 60); });
        word(TEXT.party, false, W / 2, H * 0.22);
        [523, 659, 784, 1047].forEach((f, k) => tone(f, 0.12, "triangle", 0.1, k * 0.08));
        for (let b = 0; b < 4; b++) ctx.later(() => {
          const x = W * (0.15 + Math.random() * 0.7), y = H * (0.1 + Math.random() * 0.25);
          sweep(300, 900, 0.25, "sine", 0.05); noise(0.3, "lowpass", 900, 300, 0.25, 0.25);
          for (let k = 0; k < 14; k++) {
            const p = document.createElement("i");
            p.className = "lun-firework";
            p.style.left = `${x}px`; p.style.top = `${y}px`;
            p.style.background = ["#ff5252", "#ffd740", "#69f0ae", "#40c4ff", "#e040fb"][(k + b) % 5];
            const a = (k / 14) * Math.PI * 2, d = 50 + Math.random() * 30;
            p.style.setProperty("--dx", `${Math.cos(a) * d}px`); p.style.setProperty("--dy", `${Math.sin(a) * d}px`);
            fx.appendChild(p);
            ctx.later(() => p.remove(), 1150);
          }
        }, 200 + b * 280);
        ctx.confetti(fx, W / 2, H * 0.3, { count: 60 });
      }
      function word(text, bad, x, y) {
        const w = document.createElement("div");
        w.className = "lun-word" + (bad ? " bad" : "");
        w.textContent = text;
        w.style.left = `${Math.max(110, Math.min(W - 110, x))}px`; w.style.top = `${Math.max(34, y)}px`;
        fx.appendChild(w);
        ctx.later(() => w.remove(), 1000);
      }
      function replay() { if (!done && !busy) speak(); }

      ctx.onTimeout(() => { done = true; showAnswer(); });
      function onKey(e) {
        const live = wins.filter((o) => o.opt && !o.lit && !o.broke);
        const i = parseInt(e.key, 10) - 1;
        if (i >= 0 && i < live.length) { e.preventDefault(); pick(live[i]); }
        else if (e.key === " ") { e.preventDefault(); replay(); }
      }
      document.addEventListener("keydown", onKey);

      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(sky);
      deal();

      // Tutorial: point at the moon (listen!), then tap the right window, each time.
      ctx.tutorial(S.map((s) => s.target), async (f) => {
        for (let n = 0; n < GOAL && !done; n++) {
          await f.until(() => !busy && si === n, 4000);
          await f.point(moon, n ? 500 : 900);
          await f.tap(() => (wins.find((o) => o.opt && o.opt.right && !o.lit) || wins[0]).b);
          await f.until(() => hits > n || done, 3000);
          await f.step();
        }
      });
      return () => { done = true; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
