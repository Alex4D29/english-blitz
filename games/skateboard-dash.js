// SKATEBOARD DASH — a runner (Claude's idea, named by the teacher). Your character skates along a street that
// scrolls by; the card shows one target. Ramps roll in from the right, all alike, each with a sign: TAP to jump at a
// ramp with the right answer and you launch off it and do a trick (RAD!); jump at a wrong one and you land on the
// banana peel hiding behind it and tumble (WHOOPS!), ✕; stay down and a ramp just rolls by (the teacher's way round:
// "jump at the right one"). 4 tricks win; 3 tumbles lose. About every other thing is right (choiceRows rows strung together: phonics, a different picture
// each time).
(function () {
  const TEXT = {
    name: { en: "Skateboard Dash" },
    icon: "🛹",
    howTo: { en: {
      steps: [
        ["👀", "Look at the card."],
        ["🛹", "Ramps roll toward you. TAP to JUMP off the ramp with the card's answer: do a trick!"],
        ["🍌", "Don't jump at the wrong ramps: a banana peel is hiding behind them!"],
      ],
      tips: ["4 tricks win. Slip on 3 peels and it's over.", "Missed a ramp? Don't worry, more are coming.", "Tap the card to hear it again."],
    } },
    instruction: { en: "SKATE!" },
    cardLabel: "The card. Tap to hear it again.",
    rad: ["RAD!", "SICK TRICK!", "AWESOME!", "WOW!"],
    whoops: "WHOOPS!",
    jumpIt: "JUMP!",
  };
  const GOAL = 4, MISSES = 3;

  // The street that rolls by (2026-12-28): a strip of shops, people and a skatepark, drawn once as a tile (1500 x 400)
  // and slid along as its own layer; a paler skyline slides behind it, slower.
  const eyes = (x, y, r = 7) => `<g stroke-width="3"><circle cx="${x - r}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + r}" cy="${y - 1}" r="${r * 0.8}" fill="#fff"/></g><circle cx="${x - r + 2}" cy="${y + 1}" r="${r * 0.42}"/><circle cx="${x + r - 1}" cy="${y}" r="${r * 0.38}"/>`;
  const awning = (x, y, w, c) => { let s = "", n = 6, k = w / n; for (let i = 0; i < n; i++) s += `<path d="M${x + i * k} ${y} h${k} v26 q${-k / 2} 18 ${-k} 0 Z" fill="${i % 2 ? "#fff" : c}"/>`; return s; };
  const shop = (x, w, h, wall, c, inside) => `<rect x="${x}" y="${400 - h}" width="${w}" height="${h + 10}" fill="${wall}"/><rect x="${x - 6}" y="${400 - h - 14}" width="${w + 12}" height="18" fill="${c}"/>`
    + [0, 1].map((i) => `<rect x="${x + w * (0.16 + i * 0.42)}" y="${400 - h + 26}" width="${w * 0.24}" height="44" fill="#fff3b0"/><path d="M${x + w * (0.28 + i * 0.42)} ${400 - h + 26} v44" stroke-width="3"/>`).join("")
    + `<rect x="${x + 14}" y="272" width="${w * 0.56}" height="88" fill="#d8f3ff"/><rect x="${x + w * 0.7}" y="272" width="${w * 0.22}" height="130" fill="${c}"/><circle cx="${x + w * 0.74}" cy="342" r="4" fill="#ffe14d"/>${inside}${awning(x + 4, 246, w - 8, c)}`;
  const person = (x, c, top = "") => `<path d="M${x - 9} 380 v20 M${x + 9} 380 v20" stroke-width="7"/><path d="M${x - 20} 392 V342 Q${x - 20} 318 ${x} 318 Q${x + 20} 318 ${x + 20} 342 V392 Z" fill="${c}"/>${eyes(x, 338)}<path d="M${x - 9} 354 Q${x} 366 ${x + 9} 354 Z" fill="#5a0f1e" stroke-width="3"/><path d="M${x + 19} 350 L${x + 34} 328" stroke-width="5"/>${top}`;
  const svgTile = (w, h, body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`)}")`;
  const SHOPS = svgTile(1500, 400,
    // a bakery, a toy shop, a skatepark with a half-pipe, an ice cream shop, a flower shop
    shop(20, 230, 270, "#ffd9a0", "#e8173c", '<g fill="#d98b3a"><ellipse cx="66" cy="342" rx="24" ry="13"/><ellipse cx="118" cy="342" rx="22" ry="13"/><path d="M52 316 Q92 288 132 316 Z"/></g>')
    + shop(262, 210, 220, "#b9a4ff", "#1e6bff", '<circle cx="306" cy="336" r="18" fill="#ff5a6e"/><rect x="334" y="318" width="34" height="34" fill="#ffd400"/><path d="M296 300 l10 -14 l10 14 Z" fill="#4dd36b"/>')
    + person(498, "#4dd36b", '<path d="M476 326 h44 l-6 -20 h-32 Z" fill="#e8173c"/>')
    + '<path d="M548 402 V250 h34 Q590 372 690 380 Q790 372 798 250 h34 V402 Z" fill="#ff9f43"/><path d="M582 250 Q590 372 690 380 Q790 372 798 250" fill="none" stroke-width="9"/><path d="M548 250 v-34 M832 250 v-34 M540 218 h34 M806 218 h34" stroke-width="6"/>'
    + '<g transform="translate(612 286) rotate(58)"><rect x="-32" y="34" width="64" height="9" rx="4" fill="#e8173c"/><circle cx="-20" cy="49" r="7" fill="#ffd400"/><circle cx="20" cy="49" r="7" fill="#ffd400"/><path d="M-18 34 V4 Q-18 -20 0 -20 Q18 -20 18 4 V34 Z" fill="#c04dd9"/><g transform="translate(0 0)">' + eyes(0, 0) + '</g><path d="M-8 14 Q0 26 8 14 Z" fill="#5a0f1e" stroke-width="3"/><path d="M-18 14 L-36 0 M18 14 L36 0" stroke-width="5"/><path d="M-20 -6 Q0 -32 20 -6 Z" fill="#1e6bff"/></g>'
    + '<path d="M872 402 V310" stroke-width="16"/><path d="M872 402 V310" stroke="#8a5a2b" stroke-width="9"/><path d="M872 324 q-56 4 -50 -42 q-14 -46 32 -50 q22 -34 54 -8 q40 6 26 52 q10 46 -62 48 Z" fill="#4cbf45"/>'
    + shop(944, 220, 240, "#ffc2dc", "#ff4f9a", '<g stroke-width="3"><path d="M976 326 l14 30 l14 -30 Z M1030 326 l14 30 l14 -30 Z" fill="#e0a050"/><circle cx="990" cy="316" r="15" fill="#fff"/><circle cx="1044" cy="316" r="15" fill="#8fe3c0"/></g>')
    + person(1192, "#ffd400", '<path d="M1172 324 Q1192 292 1212 324 Z" fill="#1e6bff"/>')
    + shop(1230, 230, 290, "#a8e6c8", "#ff8a1f", '<g stroke-width="3"><path d="M1270 356 v-30 M1300 356 v-24 M1332 356 v-32" stroke="#2f8a2a" stroke-width="5"/><circle cx="1270" cy="322" r="12" fill="#ff5a6e"/><circle cx="1300" cy="328" r="12" fill="#ffd400"/><circle cx="1332" cy="320" r="12" fill="#c04dd9"/></g>')
    + '<path d="M1480 402 V262" stroke-width="8"/><path d="M1480 262 q0 -18 -20 -18" fill="none" stroke-width="8"/><circle cx="1458" cy="252" r="12" fill="#ffe14d"/>');
  const SKYLINE = svgTile(900, 300, '<g fill="#bfdcf7" stroke="#9cc4ea"><path d="M0 302 V150 h90 V90 h110 v90 h70 V60 l40 -40 l40 40 V170 h90 V110 h120 v70 h70 V80 h110 v90 h80 V130 h80 V302 Z"/></g><g fill="#dcefff" stroke="none">' + [30, 120, 160, 300, 460, 520, 660, 710, 850].map((x) => `<rect x="${x}" y="190" width="20" height="26"/><rect x="${x}" y="238" width="20" height="26"/>`).join("") + '</g>');
  const CLOUD = '<svg class="skd-sky" viewBox="0 0 1000 240" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><circle cx="890" cy="66" r="38" fill="#ffe14d" stroke="#111" stroke-width="4"/><g fill="#fff"><path d="M130 100 q-42 -2 -34 -30 q8 -24 38 -16 q14 -32 50 -20 q26 -18 48 8 q36 0 30 30 q8 28 -34 28 Z"/><path d="M540 76 q-34 -2 -28 -24 q8 -20 32 -14 q14 -26 42 -14 q24 -14 38 8 q30 2 24 24 q6 20 -28 20 Z"/></g></svg>';

  const CSS = `
  .skd { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding-bottom:6px; }
  .skd-top { flex:none; display:flex; align-items:center; gap:10px; }
  .skd-card { padding:4px 16px; background:#fff; border:5px solid #111; border-radius:16px; box-shadow:0 5px 0 #111; font:inherit; color:#111; font-size:clamp(1.8rem, 8vw, 2.8rem);
    line-height:1.05; cursor:pointer; touch-action:manipulation; display:flex; align-items:center; gap:6px; white-space:nowrap; }
  .skd-card .spk { font-size:.45em; }
  .skd-pips { display:flex; flex-direction:column; gap:4px; }
  .skd-row { display:flex; gap:4px; }
  .skd-pip { width:22px; height:22px; border:3px solid #111; border-radius:50%; background:#fff; display:flex; align-items:center; justify-content:center; font-size:12px; line-height:1; }
  .skd-pip.on { background:#ffd400; } .skd-pip.on::after { content:"🛹"; }
  .skd-pip.x.on { background:#ff5a6e; } .skd-pip.x.on::after { content:"✕"; color:#fff; font-weight:900; }
  .skd-street { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:#8fd8ff; touch-action:manipulation; cursor:pointer; }
  .skd-sky { position:absolute; left:0; top:0; width:100%; height:34%; }
  /* (the layers are one tile wider than the street and slide by up to one tile, so nothing is repainted) */
  .skd-city, .skd-shops { position:absolute; left:0; bottom:calc(100% - var(--gy)); background:0 100% / auto 100% repeat-x; will-change:transform; }
  .skd-city { height:calc(var(--sh) * .95); width:calc(100% + var(--sh) * 2.85); background-image:${SKYLINE}; }
  .skd-shops { height:var(--sh); width:calc(100% + var(--sh) * 3.75); background-image:${SHOPS}; }
  .skd-road { position:absolute; left:0; right:0; top:var(--gy); bottom:0; background-color:#666; border-top:5px solid #111; box-shadow:inset 0 12px 0 #cfc8bd, inset 0 16px 0 #111;
    background-image:linear-gradient(90deg, #ffd400 0 40px, transparent 40px 90px); background-size:90px 6px; background-repeat:repeat-x; background-position-y:62%; }
  /* You on your board (--smz) */
  .skd-me { position:absolute; left:0; top:0; width:var(--smz); height:calc(var(--smz) * 1.2); z-index:4; pointer-events:none; }
  .skd-me .ms { position:absolute; left:0; top:0; }
  .skd-board { position:absolute; left:-8%; right:-8%; bottom:0; height:11%; background:#e8173c; border:3px solid #111; border-radius:99px; }
  .skd-board::before, .skd-board::after { content:""; position:absolute; bottom:-80%; width:22%; aspect-ratio:1; background:#ffd400; border:3px solid #111; border-radius:50%; }
  .skd-board::before { left:12%; } .skd-board::after { right:12%; }
  .skd-me.trick .ms { animation:skd-flip .6s ease-in-out; }
  .skd-me.fall { transition:transform .1s; }
  /* A thing on the road (--iz): a ramp (right) or a banana peel (wrong), and a sign above it */
  .skd-thing { position:absolute; left:0; top:0; width:var(--iz); height:var(--iz); z-index:3; pointer-events:none; }
  .skd-sign { position:absolute; left:50%; bottom:100%; transform:translateX(-50%); margin-bottom:6px; padding:2px 8px; background:#fff; border:4px solid #111; border-radius:12px;
    box-shadow:0 4px 0 #111; font-weight:900; color:#111; line-height:1.1; white-space:nowrap; }
  .skd-sign::after { content:""; position:absolute; left:50%; top:100%; width:6px; height:calc(var(--iz) * .8); margin-left:-3px; background:#111; }
  .skd-ramp { position:absolute; left:0; right:0; bottom:0; height:46%; background:#ffd400; border:4px solid #111; clip-path:polygon(0 100%, 100% 0, 100% 100%);
    background-image:repeating-linear-gradient(-30deg, transparent 0 10px, rgba(0,0,0,.15) 10px 14px); }
  .skd-peel { position:absolute; left:10%; right:10%; bottom:0; text-align:center; font-size:calc(var(--iz) * .6); line-height:1; }
  .skd-thing.right .skd-sign { box-shadow:0 0 0 4px #fff, 0 0 0 8px #00b86b; }
  .skd-thing.gone { opacity:0; transition:opacity .2s; }
  .skd-fx { position:absolute; inset:0; pointer-events:none; z-index:8; overflow:visible; }
  .skd-word { position:absolute; transform:translate(-50%, -50%) rotate(-8deg); font-size:1.9rem; color:#ffd400; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:skd-word 1s ease-out forwards; }
  .skd-word.bad { color:#ff5a6e; } .skd-word.small { font-size:1.3rem; color:#fff; }
  @keyframes skd-flip { to { transform:rotate(-360deg); } }
  @keyframes skd-word { from { opacity:1; scale:.5; } 25% { scale:1.15; } 75% { opacity:1; } to { opacity:0; translate:0 -40px; } }
  @media (prefers-reduced-motion: reduce) { .skd-me.trick .ms, .skd-word { animation:none !important; } }
  `;
  function injectCss() { if (document.getElementById("skd-css")) return; const s = document.createElement("style"); s.id = "skd-css"; s.textContent = CSS; document.head.appendChild(s); }

  registerMicrogame({
    id: "skateboard-dash",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 22000,
    input: "tap",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1, pace = 0.6 + 0.4 * speed;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { tone, sweep, noise } = ctx.sfx;
      const C = ctx.choiceRows(GOAL + 3, 3, { lowercase: true });
      // The stream: each row gives a right one and a wrong one, in a random order (about every other is right).
      let rowI = 0;
      const stream = [];
      function refill() {
        const row = C.rows[rowI++ % C.rows.length];
        const right = row.find((o) => o.right), wrong = ctx.pick(row.filter((o) => !o.right));
        stream.push(...ctx.shuffle([right, wrong]));
      }

      const wrap = document.createElement("div");
      wrap.className = "skd";
      const top = document.createElement("div");
      top.className = "skd-top";
      const card = document.createElement("button");
      card.className = "skd-card";
      card.setAttribute("aria-label", TEXT.cardLabel);
      card.innerHTML = '<span class="ct"></span>';
      card.firstChild.textContent = C.listen ? C.target.text : C.cardText;   // (always shown: it's too fast to play by ear)
      if (ctx.canSpeak) card.insertAdjacentHTML("beforeend", '<span class="spk">🔊</span>');
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); ctx.say(C.prompt); });
      const pips = document.createElement("div");
      pips.className = "skd-pips";
      pips.innerHTML = `<div class="skd-row hits">${'<span class="skd-pip"></span>'.repeat(GOAL)}</div><div class="skd-row">${'<span class="skd-pip x"></span>'.repeat(MISSES)}</div>`;
      top.append(card, pips);
      const street = document.createElement("div");
      street.className = "skd-street";
      street.innerHTML = CLOUD + '<div class="skd-city"></div><div class="skd-shops"></div><div class="skd-road"></div>';
      const me = document.createElement("div");
      me.className = "skd-me";
      const fig = window.Mascot ? window.Mascot.el("var(--smz)") : document.createElement("div");
      me.append(fig);
      me.insertAdjacentHTML("beforeend", '<div class="skd-board"></div>');
      const fx = document.createElement("div");
      fx.className = "skd-fx";
      street.append(me, fx);
      wrap.append(top, street);
      ctx.root.appendChild(wrap);
      const hitPips = pips.querySelector(".hits").children, missPips = pips.children[1].children;
      const city = street.querySelector(".skd-city"), road = street.querySelector(".skd-road"), shops = street.querySelector(".skd-shops");

      let W = 0, H = 0, mz = 70, iz = 70, gy = 0, mx = 0, sh = 200;
      function layout() {
        W = street.clientWidth; H = street.clientHeight;
        mz = Math.max(54, Math.min(H * 0.28, W * 0.18, 160));
        iz = Math.max(50, Math.min(H * 0.22, W * 0.14, 125));
        gy = H * 0.82; mx = W * 0.22;
        sh = Math.min(gy * 0.72, Math.max(W * 0.5, H * 0.45, 180));   // (the shops' height; the tile is 3.75 times as wide)
        street.style.setProperty("--sh", `${sh}px`);
        street.style.setProperty("--smz", `${mz}px`); street.style.setProperty("--iz", `${iz}px`); street.style.setProperty("--gy", `${gy}px`);
      }

      // ---------- You ----------
      let air = 0, jumpT = -1, fallen = 0;
      const jumpMs = 760 / Math.sqrt(pace), jumpH = () => H * 0.3;
      function jump() {
        if (done || ctx.ended || jumpT >= 0 || fallen > 0) return;
        jumpT = 0;
        sweep(300, 800, 0.2, "square", 0.06);   // boing
      }
      street.addEventListener("pointerdown", (e) => { e.preventDefault(); jump(); });
      function onKey(e) { if (e.key === " " || e.key === "ArrowUp") { e.preventDefault(); jump(); } }
      document.addEventListener("keydown", onKey);

      // ---------- Things ----------
      const things = [];
      const cross = 2.8 / pace, gap = 1.55 / pace;   // seconds to reach you; seconds between things
      function spawn() {
        if (!stream.length) refill();
        const o = stream.shift();
        const el = document.createElement("div");
        el.className = "skd-thing";
        // (every ramp looks the same, so only the sign tells you: a wrong one hides a banana peel)
        el.innerHTML = '<span class="skd-sign"></span><div class="skd-ramp"></div>';
        const sg = el.firstChild;
        sg.textContent = o.text;
        sg.style.fontSize = `${o.kind === "word" ? Math.min(iz * 0.42, (iz * 1.6) / ([...o.text].length * 0.62)) : iz * 0.46}px`;
        street.insertBefore(el, me);
        things.push({ o, el, x: W + iz, judged: false });
      }

      let hits = 0, missN = 0, done = false, started = false, last = null, nextAt = 0, scroll = 0, clock = 0;
      function frame(ts) {
        const dt = last == null ? 0 : Math.min(50, ts - last) / 1000;
        last = ts;
        const v = (W + iz - mx) / cross;
        if (started && !done) {
          // (spaced out by the street's own clock, not real time: on a slow iPad the ramps used to bunch up)
          const step = dt * (fallen > 0 ? 0.3 : 1);
          clock += step;
          if (clock >= nextAt) { spawn(); nextAt = clock + gap; }
          scroll += v * step;
        }
        // The street scrolls (the city slower, for depth).
        road.style.backgroundPositionX = `${-scroll}px`;
        shops.style.transform = `translateX(${-((scroll * 0.6) % (sh * 3.75))}px)`;
        city.style.transform = `translateX(${-((scroll * 0.2) % (sh * 2.85))}px)`;
        // You: jumping, or fallen over for a moment.
        if (jumpT >= 0) { jumpT += dt * 1000; air = Math.sin(Math.min(1, jumpT / jumpMs) * Math.PI) * jumpH(); if (jumpT >= jumpMs) { jumpT = -1; air = 0; if (slipOn) { const s = slipOn; slipOn = null; tumble(s); } } }
        if (fallen > 0) fallen -= dt;
        me.style.transform = `translate(${mx - mz / 2}px, ${gy - mz * 1.2 - air}px) rotate(${fallen > 0 ? -70 : air > 0 ? -12 : 0}deg)`;
        for (let i = things.length - 1; i >= 0; i--) {
          const t = things[i];
          if (started && !done) t.x -= v * dt * (fallen > 0 ? 0.3 : 1);
          t.el.style.transform = `translate(${t.x - iz / 2}px, ${gy - iz}px)`;
          if (!t.judged && t.x <= mx + iz * 0.1) judge(t);
          if (t.x < -iz * 2) { t.el.remove(); things.splice(i, 1); }
        }
        if (!ctx.ended || things.length) ctx.raf(frame);
      }
      // A ramp reaches you (the teacher's way round: JUMP at the right ramp to launch off it and do a trick; jump at a
      // wrong one and you land on the banana peel hiding behind it; stay down and a wrong ramp just rolls by, and a
      // right one you didn't jump at goes by too, no harm done).
      let slipOn = null;
      function judge(t) {
        t.judged = true;
        if (done || ctx.ended || fallen > 0) return;
        const jumped = jumpT >= 0;
        if (t.o.right && jumped) trick(t);
        else if (!t.o.right && jumped) slipOn = t;   // (the slip happens when you land)
        else if (t.o.right) word(TEXT.jumpIt, false, mx + mz, gy - mz * 2, true);
      }
      function trick(t) {
        jumpT = 0;   // launched off the ramp
        me.classList.remove("trick"); void me.offsetWidth; me.classList.add("trick");
        [523, 659, 784].forEach((f, k) => tone(f, 0.08, "square", 0.07, k * 0.07));
        word(TEXT.rad[hits % TEXT.rad.length], false, mx + mz, gy - mz * 2.2);
        if (t.o.kind === "pic") ctx.say(t.o.spoken);
        hitPips[hits].classList.add("on");
        hits++;
        if (hits >= GOAL) { done = true; ctx.win(); ctx.confetti(fx, mx, gy - mz * 2, { count: 90 }); ctx.say(C.answer); }
      }
      function tumble(t) {
        fallen = 0.9;
        // The banana peel that was hiding behind the wrong ramp, right where you landed, flies up.
        const peel = document.createElement("div");
        peel.className = "skd-peel"; peel.textContent = "🍌";
        peel.style.cssText = `position:absolute; left:${mx - iz / 2}px; top:${gy - iz * 0.6}px; width:${iz}px; right:auto; bottom:auto; --iz:${iz}px`;
        fx.appendChild(peel);
        peel.animate([{ transform: "translateY(0) rotate(0)" }, { transform: `translateY(${-iz}px) rotate(300deg)` }, { transform: `translateY(${-iz * 0.3}px) rotate(400deg)`, opacity: 0 }], { duration: 700, fill: "forwards" });
        ctx.later(() => peel.remove(), 750);
        t.el.classList.add("gone");
        noise(0.15, "lowpass", 700, 200, 0.4); sweep(700, 200, 0.4, "sawtooth", 0.07);   // whoops… thud
        word(TEXT.whoops, true, mx + mz, gy - mz * 2);
        if (t.o.kind === "pic") ctx.say(t.o.spoken);
        missPips[missN].classList.add("on");
        missN++;
        if (missN >= MISSES) { done = true; ctx.lose(); if (window.Mascot) window.Mascot.mood(fig, "sad"); fallen = 99; ctx.later(() => ctx.say(C.answer), 400); }
      }
      function word(text, bad, x, y, small) {
        const w = document.createElement("div");
        w.className = "skd-word" + (bad ? " bad" : "") + (small ? " small" : "");
        w.textContent = text;
        w.style.left = `${Math.max(80, Math.min(W - 80, x))}px`; w.style.top = `${Math.max(26, y)}px`;
        fx.appendChild(w);
        ctx.later(() => w.remove(), 1000);
      }

      ctx.onTimeout(() => { done = true; if (window.Mascot) window.Mascot.mood(fig, "sad"); things.forEach((t) => { if (t.o.right) t.el.classList.add("right"); }); ctx.say(C.answer); });

      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(street);
      ctx.say(C.prompt);
      const rev = ctx.reveal(card);
      ctx.later(() => { started = true; }, (rev || 0) + 200);
      ctx.raf(frame);

      // Tutorial: jump at each right ramp as it comes; let the wrong ones roll by.
      ctx.tutorial(C.target, async (f) => {
        await f.point(card, 800);
        while (!done) {
          const ok = await f.until(() => things.some((t) => !t.judged && t.o.right && t.x - mx < iz * 1.6 && t.x - mx > iz * 0.6), 9000);
          if (!ok || done) break;
          await f.tapNow(street);
          await f.until(() => jumpT < 0, 2000);
          await f.step();
        }
      });
      return () => { done = true; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
