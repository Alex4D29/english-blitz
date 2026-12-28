// RECYCLING ROBOT — a quick-sort game (Claude's idea, named by the teacher; groups from `ctx.sortSets`). A friendly
// sorting robot stands at the top of a chute; bits of junk (a can, a bottle, a box) drop out one at a time, each
// with a letter, picture or word. Two big recycling bins wait below, one each side, each with a label. Flick the
// junk into the right bin (or tap the bin, or ← →): CLUNK, the bin burps happily. A wrong bin: the robot JAMS
// (sparks, its head spins, a ⚙️ pops off) and the junk bounces back, ✕. Sort it all to win; 3 jams lose.
(function () {
  const TEXT = {
    name: { en: "Recycling Robot" },
    icon: "♻️",
    howTo: { en: {
      steps: [
        ["♻️", "Look at the two bins. Each one takes a different letter."],
        ["🥫", "The robot drops some junk. Flick it into the right bin (or tap the bin)."],
        ["🤖", "Sort it all!"],
      ],
      tips: ["The wrong bin jams the robot! Three jams and it's over.", "Arrow keys work too.", "When the game speeds up, there's more junk."],
    } },
    instruction: { en: "SORT IT!" },
    binLabel: (t) => `Bin for ${t}`,
    clunk: ["CLUNK!", "BEEP BOOP!", "SORTED!", "NICE!"],
    jam: "JAMMED!",
    clean: "ALL CLEAN!",
  };
  const MISSES = 3;
  const JUNK = ["🥫", "🧃", "📦", "🍼", "🥡"];

  // The recycling yard (2026-12-28): a fence, hills, and two heaps of junk behind the bins
  const YARD = '<svg class="rcy-yard" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="1000" height="600" fill="#a8e2ff"/><g fill="#fff"><path d="M170 130 q-40 -2 -32 -28 q8 -22 36 -14 q14 -30 46 -18 q26 -16 44 8 q34 2 28 28 q6 24 -32 24 Z M730 110 q-34 -2 -28 -24 q8 -20 32 -14 q14 -26 42 -14 q24 -14 38 8 q30 2 24 24 q6 20 -28 20 Z"/></g><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M-10 320 Q160 240 360 300 T720 290 T1010 310 V440 H-10 Z" fill="#a9e58c"/><path d="M-10 330 H1010 V420 H-10 Z" fill="#d9a066"/><path d="M50 330 V420 M130 330 V420 M210 330 V420 M290 330 V420 M370 330 V420 M450 330 V420 M530 330 V420 M610 330 V420 M690 330 V420 M770 330 V420 M850 330 V420 M930 330 V420" stroke-width="3"/><rect x="-10" y="416" width="1020" height="200" fill="#c2b59b"/></g><g fill="#a89a7e"><ellipse cx="420" cy="500" rx="26" ry="7"/><ellipse cx="590" cy="540" rx="34" ry="8"/><ellipse cx="480" cy="572" rx="20" ry="5"/></g></svg>';
  const HEAPS = '<svg class="rcy-heap l" viewBox="0 0 400 330" preserveAspectRatio="xMinYMax meet" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M-10 334 Q20 170 130 120 Q220 90 280 200 Q330 260 372 334 Z" fill="#8a7a6a"/><circle cx="54" cy="230" r="34" fill="#444"/><circle cx="54" cy="230" r="17" fill="#9aa3b5"/><g transform="translate(150 140) rotate(-10)"><rect x="-46" y="-54" width="92" height="108" rx="8" fill="#fff"/><path d="M-46 -30 h92"/><circle cx="0" cy="14" r="30" fill="#8fd8ff"/><circle cx="28" cy="-42" r="5" fill="#e8173c"/><g stroke-width="3"><circle cx="-11" cy="8" r="11" fill="#fff"/><circle cx="11" cy="7" r="8.8" fill="#fff"/></g><g fill="#111" stroke="none"><circle cx="-10" cy="9" r="4.95"/><circle cx="11" cy="8" r="4.4"/></g></g><g transform="translate(238 190) rotate(24)"><rect x="-17" y="-26" width="34" height="52" rx="6" fill="#ff5a6e"/><rect x="-17" y="-10" width="34" height="20" fill="#fff"/></g><g transform="translate(74 300) rotate(6)"><rect x="-45" y="-30" width="90" height="60" fill="#c98a4b"/><path d="M0 -30 v60" stroke="#e0b86a" stroke-width="8"/></g><circle cx="200" cy="262" r="40" fill="#444"/><circle cx="200" cy="262" r="20" fill="#9aa3b5"/><g transform="translate(136 262) rotate(-30)"><rect x="-17" y="-26" width="34" height="52" rx="6" fill="#4dd36b"/><rect x="-17" y="-10" width="34" height="20" fill="#fff"/></g><g transform="translate(290 296) rotate(-8)"><rect x="-40" y="-28" width="80" height="56" fill="#e8a860"/><path d="M0 -28 v56" stroke="#e0b86a" stroke-width="8"/></g><path d="M30 176 l-10 -44 h28 l-6 44 Z M22 132 v-16 h24 v16" fill="#7ed957"/></g></svg><svg class="rcy-heap r" viewBox="0 0 400 330" preserveAspectRatio="xMaxYMax meet" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M410 334 Q390 180 280 130 Q180 100 120 210 Q70 270 28 334 Z" fill="#8a7a6a"/><g transform="translate(286 150) rotate(12)"><rect x="-55" y="-42" width="110" height="84" fill="#c98a4b"/><path d="M0 -42 v84" stroke="#e0b86a" stroke-width="8"/></g><circle cx="200" cy="200" r="38" fill="#444"/><circle cx="200" cy="200" r="19" fill="#9aa3b5"/><g transform="translate(350 220) rotate(-16)"><rect x="-17" y="-26" width="34" height="52" rx="6" fill="#1e6bff"/><rect x="-17" y="-10" width="34" height="20" fill="#fff"/></g><g transform="translate(136 250) rotate(32)"><rect x="-17" y="-26" width="34" height="52" rx="6" fill="#ffd400"/><rect x="-17" y="-10" width="34" height="20" fill="#fff"/></g><circle cx="326" cy="292" r="36" fill="#444"/><circle cx="326" cy="292" r="18" fill="#9aa3b5"/><g transform="translate(228 292) rotate(-5)"><rect x="-50" y="-31" width="100" height="62" fill="#e8a860"/><path d="M0 -31 v62" stroke="#e0b86a" stroke-width="8"/></g><g transform="translate(108 306) rotate(80)"><rect x="-17" y="-26" width="34" height="52" rx="6" fill="#c04dd9"/><rect x="-17" y="-10" width="34" height="20" fill="#fff"/></g><path d="M250 236 q24 -20 44 0 q-20 20 -44 0 Z M294 236 h34 M302 226 v20 M314 226 v20 M326 222 l12 14 l-12 14" fill="#fff"/><circle cx="262" cy="234" r="2"/></g></svg>';
  const ARM = '<svg viewBox="0 0 100 160" aria-hidden="true"><g stroke="#111" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M92 20 Q20 20 34 92" fill="none" stroke-width="28"/><path d="M92 20 Q20 20 34 92" fill="none" stroke="#c3d2e0" stroke-width="17"/><path d="M34 92 Q-2 104 8 146 L24 132 Q22 116 36 114 Q50 116 48 132 L64 146 Q72 104 34 92 Z" fill="#ffd400"/></g></svg>';

  const CSS = `
  .rcy { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding-bottom:6px; }
  .rcy-top { flex:none; display:flex; gap:12px; align-items:center; min-height:28px; }
  .rcy-left { font-size:1.1rem; padding:2px 10px; background:#fff; border:3px solid #111; border-radius:99px; }
  .rcy-pips { display:flex; gap:5px; }
  .rcy-pip { width:24px; height:24px; border:3px solid #111; border-radius:50%; background:#fff; }
  .rcy-pip.x { background:#ffd400; } .rcy-pip.x::after { content:"⚙️"; display:block; text-align:center; font-size:12px; line-height:18px; }
  .rcy-room { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:#a8e2ff; touch-action:none; }
  .rcy-yard { position:absolute; inset:0; width:100%; height:100%; }
  .rcy-heap { position:absolute; bottom:27%; width:40%; height:52%; } .rcy-heap.l { left:-2%; } .rcy-heap.r { right:-2%; }
  .rcy-arm { width:42%; height:70%; top:34%; z-index:-1; } .rcy-arm svg { width:100%; height:100%; overflow:visible; display:block; }
  .rcy-arm.l { left:-24%; transform-origin:92% 12%; animation:rcy-sway 1.2s ease-in-out infinite alternate; }
  .rcy-arm.r { right:-24%; transform-origin:8% 12%; animation:rcy-sway 1.2s ease-in-out infinite alternate-reverse; } .rcy-arm.r svg { transform:scaleX(-1); }
  .rcy-bot.happy .rcy-arm { animation:rcy-cheer .16s ease-in-out infinite alternate; } .rcy-bot.jam .rcy-arm { animation:rcy-sway .07s linear infinite alternate; }
  @keyframes rcy-sway { from { rotate:-7deg; } to { rotate:7deg; } }
  @keyframes rcy-cheer { from { rotate:-24deg; } to { rotate:24deg; } }
  /* The bins' silly eyes, on the lid */
  .rcy-beye { top:-9%; width:22%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; z-index:3; transition:translate .2s; }
  .rcy-beye.a { left:24%; } .rcy-beye.b { right:24%; width:18%; top:-6%; }
  .rcy-beye::after { content:""; position:absolute; left:30%; top:20%; width:42%; aspect-ratio:1; background:#111; border-radius:50%; }
  .rcy-bin.open .rcy-beye { translate:0 -50%; }
  .rcy-room::before { content:""; z-index:1; border-bottom:4px solid #111; position:absolute; left:0; right:0; top:0; height:14px; background:repeating-linear-gradient(-45deg, #ffd400 0 12px, #111 12px 24px); }
  /* The robot at the top (--rz): a box head with a screen face, a little antenna, and its chute */
  .rcy-bot { position:absolute; left:50%; top:4%; width:var(--rz); height:var(--rz); margin-left:calc(var(--rz) / -2); z-index:3; }
  .rcy-bot > * { position:absolute; box-sizing:border-box; }
  .rcy-head { left:10%; right:10%; top:12%; bottom:20%; background:#9fb3c8; border:4px solid #111; border-radius:14px; transition:transform .3s; }
  .rcy-face { left:20%; right:20%; top:26%; bottom:32%; background:#1d2a3a; border:3px solid #111; border-radius:8px; z-index:2; }
  .rcy-eye { top:36%; width:14%; height:12%; background:#7cf0ff; border-radius:50%; z-index:3; box-shadow:0 0 8px #7cf0ff; }
  .rcy-eye.l { left:32%; } .rcy-eye.r { right:32%; }
  .rcy-smile { left:38%; right:38%; top:52%; height:8%; border-bottom:3px solid #7cf0ff; border-radius:0 0 99px 99px; z-index:3; }
  .rcy-ant { left:48%; top:0; width:4%; height:14%; background:#555; }
  .rcy-ant::after { content:""; position:absolute; left:-110%; top:-60%; width:320%; aspect-ratio:1; border-radius:50%; background:#4dd36b; border:2px solid #111; }
  .rcy-chute { left:30%; right:30%; bottom:0; height:22%; background:#6b7c8c; border:4px solid #111; border-top:0; border-radius:0 0 8px 8px; }
  .rcy-bot.jam .rcy-head { animation:rcy-spin .5s ease-in-out; } .rcy-bot.jam .rcy-eye { background:#ff4d6d; box-shadow:0 0 8px #ff4d6d; }
  .rcy-bot.jam .rcy-smile { border-bottom:0; border-top:3px solid #ff4d6d; border-radius:99px 99px 0 0; }
  .rcy-bot.happy .rcy-eye { height:6%; top:40%; }
  /* The junk (--jz): an emoji with its label */
  .rcy-junk { position:absolute; left:50%; top:0; width:var(--jz); height:var(--jz); margin-left:calc(var(--jz) / -2); z-index:4; pointer-events:none;
    display:flex; flex-direction:column; align-items:center; justify-content:center; }
  .rcy-junk i { font-style:normal; line-height:1; filter:drop-shadow(0 3px 0 rgba(0,0,0,.3)); }
  .rcy-junk b { margin-top:-8%; padding:2px 8px; background:#fff; border:3px solid #111; border-radius:8px; font-weight:900; color:#111; line-height:1.1; white-space:nowrap; }
  .rcy-junk u { text-decoration:none; line-height:1; }
  /* A recycling bin (--bz): a green or blue bin with the ♻️ sign and its label */
  .rcy-bin { position:absolute; bottom:3%; width:var(--bz); height:calc(var(--bz) * 1.05); z-index:3; cursor:pointer; touch-action:none; }
  .rcy-bin.l { left:6%; } .rcy-bin.r { right:6%; }
  .rcy-bin > * { position:absolute; box-sizing:border-box; pointer-events:none; }
  .rcy-can { left:6%; right:6%; top:14%; bottom:0; background:var(--c); border:4px solid #111; border-radius:6px 6px 14px 14px;
    background-image:repeating-linear-gradient(90deg, transparent 0 18%, rgba(0,0,0,.14) 18% 22%); }
  .rcy-lid { left:0; right:0; top:4%; height:14%; background:var(--c); border:4px solid #111; border-radius:8px; transform-origin:10% 100%; transition:transform .2s; filter:brightness(.85); }
  .rcy-bin.open .rcy-lid { transform:rotate(-40deg); }
  .rcy-tag { left:12%; right:12%; top:44%; height:40%; background:#fff; border:3px solid #111; border-radius:8px; z-index:2; display:flex; align-items:center; justify-content:center;
    font-weight:900; color:#111; line-height:1; white-space:nowrap; }
  .rcy-tag::before { content:"♻️"; position:absolute; top:-58%; font-size:calc(var(--bz) * .15); }
  .rcy-bin.yum { animation:rcy-hop .2s ease-in-out 2 alternate; }
  .rcy-bin.hint .rcy-tag { box-shadow:0 0 0 4px #fff, 0 0 0 8px #00b86b; }
  .rcy-arrow { position:absolute; top:52%; font-size:calc(var(--jz) * .34); line-height:1; color:var(--c); -webkit-text-stroke:3px #111; paint-order:stroke fill; font-weight:900; z-index:2; animation:rcy-nudge .6s ease-in-out infinite alternate; }
  .rcy-arrow.l { left:34%; } .rcy-arrow.r { right:34%; animation-direction:alternate-reverse; }
  .rcy-fx { position:absolute; inset:0; pointer-events:none; z-index:8; overflow:visible; }
  .rcy-pop { position:absolute; line-height:1; transform:translate(-50%, -50%); pointer-events:none; }
  .rcy-word { position:absolute; transform:translate(-50%, -50%) rotate(-8deg); font-size:1.9rem; color:#7cf0ff; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:rcy-word 1s ease-out forwards; }
  .rcy-word.bad { color:#ff4d6d; }
  @keyframes rcy-spin { 50% { transform:rotate(200deg); } to { transform:rotate(360deg); } }
  @keyframes rcy-hop { to { translate:0 -8%; } }
  @keyframes rcy-nudge { to { translate:-8px 0; } }
  @keyframes rcy-word { from { opacity:1; scale:.5; } 25% { scale:1.15; } 75% { opacity:1; } to { opacity:0; translate:0 -40px; } }
  @media (prefers-reduced-motion: reduce) { .rcy-bot.jam .rcy-head, .rcy-arm, .rcy-bin.yum, .rcy-arrow, .rcy-word { animation:none !important; } }
  `;
  function injectCss() { if (document.getElementById("rcy-css")) return; const s = document.createElement("style"); s.id = "rcy-css"; s.textContent = CSS; document.head.appendChild(s); }

  registerMicrogame({
    id: "recycling-robot",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 18000,
    input: "slice",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { tone, sweep, noise } = ctx.sfx;
      const G = ctx.sortSets(speed >= 1.5 ? 8 : 6);
      const queue = G.items.slice();

      const wrap = document.createElement("div");
      wrap.className = "rcy";
      wrap.innerHTML = `<div class="rcy-top"><span class="rcy-left">♻️ <b>${queue.length}</b></span><div class="rcy-pips">${'<span class="rcy-pip"></span>'.repeat(MISSES)}</div></div>`;
      const room = document.createElement("div");
      room.className = "rcy-room";
      room.innerHTML = YARD + HEAPS + '<div class="rcy-arrow l" style="--c:#4dd36b">◀</div><div class="rcy-arrow r" style="--c:#3d8bfd">▶</div>';
      const bot = document.createElement("div");
      bot.className = "rcy-bot";
      bot.innerHTML = `<div class="rcy-arm l">${ARM}</div><div class="rcy-arm r">${ARM}</div>` + '<div class="rcy-ant"></div><div class="rcy-chute"></div><div class="rcy-head"></div><div class="rcy-face"></div><div class="rcy-eye l"></div><div class="rcy-eye r"></div><div class="rcy-smile"></div>';
      const bins = G.bins.map((b, i) => {
        const el = document.createElement("div");
        el.className = `rcy-bin ${i ? "r" : "l"}`;
        el.style.setProperty("--c", i ? "#3d8bfd" : "#4dd36b");
        el.setAttribute("aria-label", TEXT.binLabel(b.say));
        el.innerHTML = '<div class="rcy-can"></div><div class="rcy-lid"></div><div class="rcy-beye a"></div><div class="rcy-beye b"></div><div class="rcy-tag"></div>';
        el.querySelector(".rcy-tag").textContent = b.text;
        room.appendChild(el);
        el.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); send(i); });
        return el;
      });
      const junk = document.createElement("div");
      junk.className = "rcy-junk";
      const fx = document.createElement("div");
      fx.className = "rcy-fx";
      room.append(bot, junk, fx);
      wrap.appendChild(room);
      ctx.root.appendChild(wrap);
      const leftEl = wrap.querySelector(".rcy-left b"), missPips = wrap.querySelector(".rcy-pips").children;

      let W = 0, H = 0, rz = 100, jz = 100, bz = 130;
      function layout() {
        W = room.clientWidth; H = room.clientHeight;
        rz = Math.max(70, Math.min(H * 0.36, W * 0.36, 240));
        jz = Math.max(76, Math.min(W * 0.28, H * 0.32, 200));
        bz = Math.max(100, Math.min(W * 0.33, H * 0.42, 260));
        room.style.setProperty("--rz", `${rz}px`); room.style.setProperty("--jz", `${jz}px`); room.style.setProperty("--bz", `${bz}px`);
        bins.forEach((b, i) => { b.querySelector(".rcy-tag").style.fontSize = `${Math.min(bz * 0.24, (bz * 0.64) / window.Core.textW(G.bins[i].text, b))}px`; });
        if (cur) dress();
        if (cur && !busy) junk.style.transform = `translateY(${restY()}px)`;
      }
      const restY = () => H * 0.04 + rz + 6;

      let cur = null, done = false, busy = true, missN = 0, sorted = 0;
      function dress() {
        junk.innerHTML = "<i></i><b></b><u></u>";
        const i = junk.querySelector("i"), b = junk.querySelector("b"), u = junk.querySelector("u");
        i.textContent = cur.look; i.style.fontSize = `${jz * 0.46}px`;
        b.textContent = cur.text;
        b.style.fontSize = `${cur.kind === "pic" ? jz * 0.3 : Math.min(jz * 0.28, (jz * 0.9) / window.Core.textW(cur.text, b))}px`;
        u.textContent = cur.kind === "word" && cur.pic ? cur.pic : ""; u.style.fontSize = `${jz * 0.18}px`;
      }
      function next() {
        cur = queue.shift();
        if (!cur) return;
        cur.look = JUNK[(sorted + missN) % JUNK.length];
        dress();
        junk.style.opacity = "1";
        bot.classList.remove("happy");
        junk.animate([{ transform: `translateY(${restY() - jz * 0.8}px) scale(.4)`, opacity: 0 }, { transform: `translateY(${restY()}px)`, opacity: 1 }], { duration: reduceMotion ? 1 : 380, easing: "cubic-bezier(.3,1.6,.5,1)", fill: "forwards" });
        sweep(600, 300, 0.15, "square", 0.05);   // ka-chunk out of the chute
        ctx.later(() => { busy = false; ctx.pauseTimer(0); if (cur && cur.kind !== "letter") ctx.say(cur.spoken); }, reduceMotion ? 10 : 400);
      }
      function send(i) {
        if (done || busy || ctx.ended || !cur) return;
        busy = true; ctx.pauseTimer(6000);
        const b = bins[i], br = b.getBoundingClientRect(), rr = room.getBoundingClientRect();
        const dx = br.left - rr.left + br.width / 2 - W / 2, dy = br.top - rr.top + br.height * 0.1 - restY() - jz * 0.3;
        b.classList.add("open");
        junk.animate([{ transform: `translateY(${restY()}px)` }, { transform: `translate(${dx * 0.6}px, ${restY() + dy * 0.2}px) rotate(${i ? 90 : -90}deg)`, offset: 0.4 },
          { transform: `translate(${dx}px, ${restY() + dy}px) scale(.5) rotate(${i ? 200 : -200}deg)` }], { duration: reduceMotion ? 1 : 420, easing: "ease-in", fill: "forwards" });
        sweep(500, 900, 0.15, "triangle", 0.06);
        ctx.later(() => { b.classList.remove("open"); if (cur.bin === i) clunk(b, i); else jam(b, i, dx, dy); }, reduceMotion ? 10 : 430);
      }
      function clunk(b, i) {
        junk.style.opacity = "0";
        b.classList.remove("yum"); void b.offsetWidth; b.classList.add("yum");
        bot.classList.add("happy");
        noise(0.08, "lowpass", 500, 200, 0.4); tone(660, 0.06, "square", 0.07, 0.08); tone(990, 0.08, "square", 0.07, 0.16);   // CLUNK, beep boop
        word(TEXT.clunk[sorted % TEXT.clunk.length], false, i ? W * 0.78 : W * 0.22, H * 0.5);
        sorted++;
        leftEl.textContent = queue.length;
        if (!queue.length) { done = true; ctx.win(); allClean(); return; }
        ctx.later(next, 250);
      }
      // A wrong bin: the robot jams (sparks, its head spins, a cog pops off) and the junk bounces back.
      function jam(b, i, dx, dy) {
        bot.classList.remove("jam", "happy"); void bot.offsetWidth; bot.classList.add("jam");
        noise(0.3, "highpass", 2000, 5000, 0.35); sweep(900, 150, 0.5, "sawtooth", 0.08);   // grrrzzzt
        word(TEXT.jam, true, W / 2, H * 0.08 + rz);
        if (cur.kind !== "letter") ctx.say(cur.spoken);
        const br = bot.getBoundingClientRect(), rr = room.getBoundingClientRect();
        ["⚡", "⚙️", "⚡", "🔩"].forEach((e, k) => pop(e, br.left - rr.left + br.width / 2, br.top - rr.top + br.height * 0.4, k));
        missPips[missN].classList.add("x");
        missN++;
        junk.animate([{ transform: `translate(${dx}px, ${restY() + dy}px) scale(.5)` }, { transform: `translate(${dx * 0.5}px, ${restY() - jz * 0.3}px) rotate(${i ? -60 : 60}deg)`, offset: 0.5 }, { transform: `translateY(${restY()}px)` }],
          { duration: reduceMotion ? 1 : 520, easing: "ease-out", fill: "forwards" });
        ctx.later(() => bot.classList.remove("jam"), 600);
        if (missN >= MISSES) { done = true; ctx.lose(); ctx.later(showAnswer, 540); return; }
        ctx.later(() => { busy = false; ctx.pauseTimer(0); }, 540);
      }
      function pop(e, x, y, k) {
        if (reduceMotion) return;
        const p = document.createElement("div");
        p.className = "rcy-pop"; p.textContent = e; p.style.fontSize = `${rz * 0.26}px`;
        p.style.left = `${x}px`; p.style.top = `${y}px`;
        fx.appendChild(p);
        const a = -Math.PI / 2 + (k - 1.5) * 0.6;
        p.animate([{ transform: "translate(-50%, -50%) scale(.4)" }, { transform: `translate(calc(-50% + ${Math.cos(a) * 80}px), calc(-50% + ${Math.sin(a) * 60 + 40}px)) rotate(240deg)`, opacity: 0 }], { duration: 800, fill: "forwards" });
        ctx.later(() => p.remove(), 820);
      }
      function allClean() {
        [523, 659, 784, 1047].forEach((f, k) => tone(f, 0.12, "square", 0.08, 0.2 + k * 0.08));
        word(TEXT.clean, false, W / 2, H * 0.42);
        ctx.confetti(fx, W / 2, H * 0.4, { count: 80 });
      }
      function showAnswer() { if (cur) bins[cur.bin].classList.add("hint"); }
      function word(text, bad, x, y) {
        const w = document.createElement("div");
        w.className = "rcy-word" + (bad ? " bad" : "");
        w.textContent = text;
        w.style.left = `${Math.max(80, Math.min(W - 80, x))}px`; w.style.top = `${Math.max(26, y)}px`;
        fx.appendChild(w);
        ctx.later(() => w.remove(), 1000);
      }

      let start = null;
      room.addEventListener("pointerdown", (e) => { e.preventDefault(); start = { x: e.clientX, y: e.clientY }; });
      room.addEventListener("pointermove", (e) => {
        if (!start) return;
        const dx = e.clientX - start.x;
        if (Math.abs(dx) > 30) { start = null; send(dx < 0 ? 0 : 1); }
      });
      room.addEventListener("pointerup", () => { start = null; });
      function onKey(e) {
        if (e.key === "ArrowLeft") { e.preventDefault(); send(0); } else if (e.key === "ArrowRight") { e.preventDefault(); send(1); }
        else if (e.key === " ") { e.preventDefault(); if (cur) ctx.say(cur.spoken); }
      }
      document.addEventListener("keydown", onKey);

      ctx.onTimeout(() => { done = true; showAnswer(); });

      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(room);
      ctx.say(`${G.bins[0].say}, ${G.bins[1].say}`);
      ctx.later(next, 300);
      ctx.later(() => ctx.hint({ x: room.offsetLeft + W * 0.5, y: room.offsetTop + H * 0.6 }, { x: room.offsetLeft + W * 0.3, y: room.offsetTop + H * 0.6 }, { small: true }), 900);

      // Tutorial: tap the right bin for each piece of junk.
      ctx.tutorial(null, async (f) => {
        for (let n = 0; n < G.items.length && !done; n++) {
          await f.until(() => !busy && cur, 3000);
          const c = cur;
          await f.tap(bins[c.bin]);
          await f.until(() => cur !== c || done, 2000);
          await f.step();
        }
      });
      return () => { done = true; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
