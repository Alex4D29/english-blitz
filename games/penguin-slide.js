// PENGUIN SLIDE — a two-lane runner (Claude's idea, named by the teacher). A silly penguin belly-slides down an icy
// slope in one of two lanes; the card shows one target. Fish slide toward it in both lanes, all alike, each with a
// sign. Tap the top or bottom half (or swipe, or ↑ ↓) to switch lanes: catch the right fish (GULP!) and dodge the
// wrong ones (catch one and it turns into a stinky old boot: BLEH!, the penguin spins, ✕). Catch 4 to win; 3 boots
// lose. A missed fish just slides by (more come).
(function () {
  const TEXT = {
    name: { en: "Penguin Slide" },
    icon: "🐧",
    howTo: { en: {
      steps: [
        ["👀", "Look at the card."],
        ["🐧", "Tap the top or bottom to slide into that lane."],
        ["🐟", "Catch the fish that match the card. Dodge the wrong ones!"],
      ],
      tips: ["Catch 4 fish to win. A wrong fish is really a stinky boot! Three boots and it's over.", "Missed one? More are coming.", "Tap the card to hear it again."],
    } },
    instruction: { en: "CATCH THE\nFISH!" },
    cardLabel: "The card. Tap to hear it again.",
    gulp: ["GULP!", "YUM!", "FISHY!", "MMM!"],
    bleh: "BLEH!",
  };
  const GOAL = 4, MISSES = 3;

  // Sliding by along the back (one tile): an igloo, seals watching, penguins waving, a sign, pine trees
  const SIDE = `<svg class="png-tile" viewBox="0 0 1300 130" preserveAspectRatio="none" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(40 128) scale(0.85)"><rect x="-8" y="-20" width="16" height="22" fill="#8a5a2b"/><path d="M0 -130 L38 -76 H22 L50 -40 H30 L58 -8 H-58 L-30 -40 H-50 L-22 -76 H-38 Z" fill="#2e8b57"/><path d="M0 -130 L20 -101 Q8 -92 0 -100 Q-10 -92 -20 -101 Z" fill="#fff"/></g><g transform="translate(100 128) scale(0.65)"><rect x="-8" y="-20" width="16" height="22" fill="#8a5a2b"/><path d="M0 -130 L38 -76 H22 L50 -40 H30 L58 -8 H-58 L-30 -40 H-50 L-22 -76 H-38 Z" fill="#2e8b57"/><path d="M0 -130 L20 -101 Q8 -92 0 -100 Q-10 -92 -20 -101 Z" fill="#fff"/></g><path d="M170 128 Q172 40 250 40 Q328 40 330 128 Z" fill="#e4f6ff"/><path d="M178 96 H322 M192 66 H308 M250 40 V66 M220 66 V96 M280 66 V96" fill="none" stroke="#7cb8dc" stroke-width="3"/><path d="M224 128 V104 Q250 72 276 104 V128 Z" fill="#26324a"/><g transform="translate(440 128) scale(1.05)"><path d="M-58 0 q-24 -6 -30 -20 q18 -2 34 8 Q-20 -36 0 -40 Q6 -76 34 -74 Q60 -70 54 -36 Q50 0 30 0 Z" fill="#8a96a6"/><circle cx="26" cy="-56" r="8" fill="#fff"/><circle cx="43" cy="-55" r="7" fill="#fff"/><circle cx="28" cy="-55" r="4" fill="#111" stroke="none"/><circle cx="44" cy="-54" r="3.5" fill="#111" stroke="none"/><circle cx="37" cy="-43" r="5" fill="#111" stroke="none"/><path d="M12 -8 l-14 12 h24 Z" fill="#8a96a6"/></g><g transform="translate(560 128) scale(0.8)"><path d="M-58 0 q-24 -6 -30 -20 q18 -2 34 8 Q-20 -36 0 -40 Q6 -76 34 -74 Q60 -70 54 -36 Q50 0 30 0 Z" fill="#a8b2c0"/><circle cx="26" cy="-56" r="8" fill="#fff"/><circle cx="43" cy="-55" r="7" fill="#fff"/><circle cx="28" cy="-55" r="4" fill="#111" stroke="none"/><circle cx="44" cy="-54" r="3.5" fill="#111" stroke="none"/><circle cx="37" cy="-43" r="5" fill="#111" stroke="none"/><path d="M12 -8 l-14 12 h24 Z" fill="#a8b2c0"/></g><g transform="translate(660 128) scale(0.8)"><rect x="-8" y="-20" width="16" height="22" fill="#8a5a2b"/><path d="M0 -130 L38 -76 H22 L50 -40 H30 L58 -8 H-58 L-30 -40 H-50 L-22 -76 H-38 Z" fill="#2e8b57"/><path d="M0 -130 L20 -101 Q8 -92 0 -100 Q-10 -92 -20 -101 Z" fill="#fff"/></g><g transform="translate(740 126) scale(0.85)"><path d="M-14 -2 l-10 8 h20 Z M14 -2 l10 8 h-20 Z" fill="#ff8a1f"/><path d="M-30 -40 l-18 24 M30 -40 l18 24" stroke-width="13"/><ellipse cx="0" cy="-46" rx="34" ry="46" fill="#26324a"/><ellipse cx="0" cy="-34" rx="22" ry="32" fill="#fff"/><circle cx="-11" cy="-66" r="10" fill="#fff"/><circle cx="12" cy="-65" r="9" fill="#fff"/><circle cx="-8" cy="-65" r="4.5" fill="#111" stroke="none"/><circle cx="9" cy="-64" r="4" fill="#111" stroke="none"/><path d="M-8 -54 H9 L0 -43 Z" fill="#ff8a1f"/><path d="M-28 -36 Q0 -22 28 -36" fill="none" stroke="#111" stroke-width="15"/><path d="M-28 -36 Q0 -22 28 -36" fill="none" stroke="#e8173c" stroke-width="8"/></g><g transform="translate(815 126) scale(0.7)"><path d="M-14 -2 l-10 8 h20 Z M14 -2 l10 8 h-20 Z" fill="#ff8a1f"/><path d="M-30 -40 l-18 24 M30 -40 l18 24" stroke-width="13"/><ellipse cx="0" cy="-46" rx="34" ry="46" fill="#26324a"/><ellipse cx="0" cy="-34" rx="22" ry="32" fill="#fff"/><circle cx="-11" cy="-66" r="10" fill="#fff"/><circle cx="12" cy="-65" r="9" fill="#fff"/><circle cx="-8" cy="-65" r="4.5" fill="#111" stroke="none"/><circle cx="9" cy="-64" r="4" fill="#111" stroke="none"/><path d="M-8 -54 H9 L0 -43 Z" fill="#ff8a1f"/></g><path d="M930 128 V60" stroke-width="9"/><path d="M880 34 H970 L992 52 L970 70 H880 Z" fill="#ffd400"/><circle cx="1070" cy="98" r="30" fill="#fff"/><circle cx="1070" cy="50" r="22" fill="#fff"/><circle cx="1063" cy="46" r="3.5" fill="#111"/><circle cx="1078" cy="46" r="3.5" fill="#111"/><path d="M1070 54 l24 5 -24 4 Z" fill="#ff8a1f" stroke-width="3"/><path d="M1050 32 h40 M1058 32 v-20 h24 v20 Z" fill="#26324a"/><g transform="translate(1180 128) scale(0.9)"><rect x="-8" y="-20" width="16" height="22" fill="#8a5a2b"/><path d="M0 -130 L38 -76 H22 L50 -40 H30 L58 -8 H-58 L-30 -40 H-50 L-22 -76 H-38 Z" fill="#2e8b57"/><path d="M0 -130 L20 -101 Q8 -92 0 -100 Q-10 -92 -20 -101 Z" fill="#fff"/></g><g transform="translate(1245 128) scale(0.6)"><rect x="-8" y="-20" width="16" height="22" fill="#8a5a2b"/><path d="M0 -130 L38 -76 H22 L50 -40 H30 L58 -8 H-58 L-30 -40 H-50 L-22 -76 H-38 Z" fill="#2e8b57"/><path d="M0 -130 L20 -101 Q8 -92 0 -100 Q-10 -92 -20 -101 Z" fill="#fff"/></g></g></svg>`;

  const CSS = `
  .png-side { position:absolute; pointer-events:none; overflow:hidden; left:0; right:0; top:8%; height:19%; }
  .png { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding-bottom:6px; }
  .png-top { flex:none; display:flex; align-items:center; gap:10px; }
  .png-card { padding:4px 16px; background:#fff; border:5px solid #111; border-radius:16px; box-shadow:0 5px 0 #111; font:inherit; color:#111; font-size:clamp(1.8rem, 8vw, 2.8rem);
    line-height:1.05; cursor:pointer; touch-action:manipulation; display:flex; align-items:center; gap:6px; white-space:nowrap; }
  .png-card .spk { font-size:.45em; }
  .png-pips { display:flex; flex-direction:column; gap:4px; }
  .png-row { display:flex; gap:4px; }
  .png-pip { width:22px; height:22px; border:3px solid #111; border-radius:50%; background:#fff; display:flex; align-items:center; justify-content:center; font-size:12px; line-height:1; }
  .png-pip.on { background:#8fd3ff; } .png-pip.on::after { content:"🐟"; }
  .png-pip.x.on { background:#a86a35; } .png-pip.x.on::after { content:"👢"; }
  .png-ice { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:linear-gradient(180deg, #bfe9ff 0 18%, #e9f8ff 18%); touch-action:none; cursor:pointer; }
  .png-hills { position:absolute; left:0; right:0; top:4%; height:18%; background:radial-gradient(ellipse 60px 40px at 50% 100%, #fff 0 98%, transparent 100%) 0 100% / 120px 100% repeat-x; opacity:.9; }
  .png-lane { position:absolute; left:0; right:0; height:var(--lh); margin-top:calc(var(--lh) / -2); background:linear-gradient(90deg, rgba(120,190,230,.25) 0 40px, transparent 40px 80px) 0 0 / 80px 100% repeat-x;
    border-top:3px dashed rgba(120,170,210,.7); border-bottom:3px dashed rgba(120,170,210,.7); }
  /* Things on the ice that whizz past (the teacher: it has to look like it's sliding, not lying there): snowy pine
     trees along the back, sparkles and cracks on the ice; all scrolled in the frame loop */
  .png-trees { position:absolute; left:0; right:0; top:10%; height:13%; pointer-events:none;
    background:conic-gradient(from 150deg at 50% 0, #2e8b57 0 60deg, transparent 0) 0 0 / 46px 100% repeat-x,
      conic-gradient(from 150deg at 50% 0, #3fa36b 0 60deg, transparent 0) 23px 30% / 70px 70% repeat-x; }
  .png-bits { position:absolute; left:0; right:0; top:24%; bottom:0; pointer-events:none;
    background:radial-gradient(circle, #fff 0 3px, transparent 4px) 0 0 / 97px 61px repeat,
      radial-gradient(circle, #9fd3f0 0 2px, transparent 3px) 40px 30px / 143px 83px repeat,
      linear-gradient(160deg, transparent 47%, rgba(110,165,205,.4) 47% 53%, transparent 53%) 70px 10px / 60px 22px no-repeat;
    background-repeat:repeat, repeat, no-repeat; }
  .png-streak { position:absolute; height:4px; border-radius:99px; background:rgba(255,255,255,.95); pointer-events:none; z-index:3; }
  /* The penguin (--pz): lying on its tummy, sliding (black back, white tummy, orange beak and feet, googly eyes) */
  .png-pen { position:absolute; left:0; top:0; width:calc(var(--pz) * 1.4); height:var(--pz); z-index:4; pointer-events:none; transition:none; }
  .png-pin { position:absolute; inset:0; }
  .png-pin > * { position:absolute; box-sizing:border-box; }   /* (animations on this inner layer: .png-pen is placed with a transform) */
  .png-back { left:4%; right:10%; top:22%; bottom:8%; background:#222; border:4px solid #111; border-radius:50% 60% 50% 46%; }
  .png-belly { left:12%; right:22%; top:50%; bottom:10%; background:#fff; border-radius:50%; z-index:1; }
  .png-head { right:0; top:6%; width:46%; height:72%; background:#222; border:4px solid #111; border-radius:50%; z-index:2; }
  .png-face { right:6%; top:18%; width:32%; height:50%; background:#fff; border-radius:50%; z-index:3; }
  .png-eye { top:24%; width:14%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; z-index:4; overflow:hidden; }
  .png-eye.l { right:24%; } .png-eye.r { right:8%; width:12%; top:28%; }
  .png-eye i { position:absolute; left:28%; top:30%; width:46%; aspect-ratio:1; background:#111; border-radius:50%; animation:png-roll 1s ease-in-out infinite alternate; }
  .png-beak { right:-12%; top:44%; width:22%; height:16%; background:#ff8a1f; border:3px solid #111; border-radius:20% 80% 80% 20%; z-index:4; }
  .png-pen.eat .png-beak { animation:png-chomp .1s ease-in-out 6 alternate; }
  .png-feet { left:-6%; top:40%; width:16%; height:30%; background:#ff8a1f; border:3px solid #111; border-radius:50% 10% 10% 50%; }
  .png-flip { left:30%; top:26%; width:30%; height:18%; background:#222; border:3px solid #111; border-radius:99px; z-index:2; transform-origin:0 50%; animation:png-flap .3s ease-in-out infinite alternate; }
  .png-spray { left:-30%; top:60%; width:30%; height:40%; background:radial-gradient(circle, #fff 0 30%, transparent 32%) 0 0 / 33% 50%; opacity:.9; animation:png-spray .2s linear infinite; }
  .png-pen.spin .png-pin { animation:png-spin .6s ease-in-out; }
  /* A fish (--fz) with a sign; a wrong one becomes a boot when caught */
  .png-fish { position:absolute; left:0; top:0; width:var(--fz); height:var(--fz); z-index:3; pointer-events:none; }
  .png-body { position:absolute; left:-16%; right:16%; top:12%; bottom:12%; background:#ff8fb8; border:4px solid #111; border-radius:50%; }
  .png-tail { position:absolute; right:-12%; top:20%; width:36%; height:60%; background:#ff8fb8; border:4px solid #111; clip-path:polygon(0 50%, 100% 0, 100% 100%); }
  .png-feye { position:absolute; left:-2%; top:36%; width:12%; aspect-ratio:1; background:#111; border-radius:50%; box-shadow:0 0 0 3px #fff; }
  .png-sign { position:absolute; left:50%; top:50%; transform:translate(-50%, -50%); padding:1px 5px; background:#fff; border:3px solid #111; border-radius:8px; font-weight:900; color:#111; line-height:1.1; white-space:nowrap; z-index:2; }
  .png-fish.right .png-sign { box-shadow:0 0 0 4px #fff, 0 0 0 8px #00b86b; }
  .png-fish.gone { opacity:0; transition:opacity .25s; }
  .png-fx { position:absolute; inset:0; pointer-events:none; z-index:8; overflow:visible; }
  .png-boot { position:absolute; line-height:1; pointer-events:none; }
  .png-word { position:absolute; transform:translate(-50%, -50%) rotate(-8deg); font-size:1.9rem; color:#3d8bfd; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:png-word 1s ease-out forwards; }
  .png-word.bad { color:#a86a35; }
  /* Boss Battle (Snowman Boss's stage 2): he sleds along ahead of you at the top right */
  .png-bb { position:absolute; left:0; top:0; width:var(--bbz); height:calc(var(--bbz) * 1.2); z-index:5; pointer-events:none; }
  .png-bbi { position:absolute; inset:0; animation:png-sled .35s ease-in-out infinite alternate; }
  .png-bb .bx-boss { position:absolute; left:0; top:0; }
  .png-bb .bx-bub { left:20%; }
  .png-sled { position:absolute; left:-8%; right:-8%; top:84%; height:10%; background:#e8173c; border:3px solid #111; border-radius:6px 40% 6px 6px; z-index:1; }
  .png-sled::after { content:""; position:absolute; left:-4%; right:-12%; top:130%; height:50%; border:3px solid #111; border-top:none; border-radius:0 0 30% 6px; }
  .png-bspray { position:absolute; left:-36%; top:74%; width:34%; height:26%; background:radial-gradient(circle, #fff 0 30%, transparent 32%) 0 0 / 33% 50%; animation:png-spray .2s linear infinite; }
  @keyframes png-sled { from { translate:0 0; rotate:-2deg; } to { translate:0 -4%; rotate:2deg; } }
  @keyframes png-roll { from { transform:translate(-25%, -15%); } to { transform:translate(25%, 15%); } }
  @keyframes png-chomp { to { transform:scaleY(.4); } }
  @keyframes png-flap { from { transform:rotate(-20deg); } to { transform:rotate(20deg); } }
  @keyframes png-spray { to { background-position:-20px 0; } }
  @keyframes png-spin { to { rotate:360deg; } }
  @keyframes png-word { from { opacity:1; scale:.5; } 25% { scale:1.15; } 75% { opacity:1; } to { opacity:0; translate:0 -40px; } }
  @media (prefers-reduced-motion: reduce) { .png-eye i, .png-flip, .png-spray, .png-pen.spin .png-pin, .png-word { animation:none !important; } }
  `;
  function injectCss() { if (document.getElementById("png-css")) return; const s = document.createElement("style"); s.id = "png-css"; s.textContent = CSS; document.head.appendChild(s); }

  registerMicrogame({
    id: "penguin-slide",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 22000,
    input: "tap",
    tutorial: true,
    bossArt: ["snowman"], // Boss Battle: Snowman Boss's stage 2 (race him down the hill: every fish gets you closer)
    bossDuration: 26000,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1, pace = 0.6 + 0.4 * speed;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { tone, sweep, noise } = ctx.sfx;
      const C = ctx.choiceRows(GOAL + 3, 3, { lowercase: true });
      let rowI = 0;
      const stream = [];
      function refill() {
        const row = C.rows[rowI++ % C.rows.length];
        stream.push(...ctx.shuffle([row.find((o) => o.right), ctx.pick(row.filter((o) => !o.right))]));
      }

      const wrap = document.createElement("div");
      wrap.className = "png";
      const top = document.createElement("div");
      top.className = "png-top";
      const card = document.createElement("button");
      card.className = "png-card";
      card.setAttribute("aria-label", TEXT.cardLabel);
      card.innerHTML = '<span class="ct"></span>';
      card.firstChild.textContent = C.listen ? C.target.text : C.cardText;
      if (ctx.canSpeak) card.insertAdjacentHTML("beforeend", '<span class="spk">🔊</span>');
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); ctx.say(C.prompt); });
      const pips = document.createElement("div");
      pips.className = "png-pips";
      pips.innerHTML = `<div class="png-row hits">${'<span class="png-pip"></span>'.repeat(GOAL)}</div><div class="png-row">${'<span class="png-pip x"></span>'.repeat(MISSES)}</div>`;
      top.append(card, pips);
      const ice = document.createElement("div");
      ice.className = "png-ice";
      ice.innerHTML = '<div class="png-hills"></div><div class="png-trees"></div><div class="png-bits"></div><div class="png-side"></div><div class="png-lane a"></div><div class="png-lane b"></div>';
      const pen = document.createElement("div");
      pen.className = "png-pen";
      pen.innerHTML = '<div class="png-pin"><div class="png-spray"></div><div class="png-feet"></div><div class="png-back"></div><div class="png-belly"></div><div class="png-flip"></div><div class="png-head"></div>' +
        '<div class="png-face"></div><div class="png-eye l"><i></i></div><div class="png-eye r"><i></i></div><div class="png-beak"></div></div>';
      const fx = document.createElement("div");
      fx.className = "png-fx";
      ice.append(pen, fx);
      wrap.append(top, ice);
      ctx.root.appendChild(wrap);
      const hitPips = pips.querySelector(".hits").children, missPips = pips.children[1].children;
      const lanes = ice.querySelectorAll(".png-lane");

      // ---------- Boss Battle: race Snowman Boss down the hill ----------
      // He sleds along ahead of you at the top right. Every fish you catch, your penguin slides closer; every
      // boot, he pulls away again (HA HA!). The 4th fish: you catch him up and BONK his sled, and he tumbles off
      // into the snow. Lose and he zooms off laughing.
      const sb = !!(window.Boss && window.Boss.fighting(ctx) === "snowman");
      let bb = null, bEl = null, bBub = null, gain = 0, bonk = false, bbz = 0;
      if (sb) {
        bb = document.createElement("div");
        bb.className = "png-bb";
        bb.innerHTML = '<div class="png-bbi"><div class="png-bspray"></div><div class="png-sled"></div></div>';
        bEl = window.Boss.el("snowman", "var(--bbz)");
        bb.firstChild.appendChild(bEl);
        ice.insertBefore(bb, fx);
      }
      function bossSay(text, mood, ms) {
        if (!sb) return;
        if (bBub) bBub.remove();
        const s = (bBub = document.createElement("div"));
        s.className = "bx-bub";
        s.textContent = text;
        bEl.appendChild(s);
        if (mood !== undefined) window.Boss.setMood(bEl, mood);
        ctx.later(() => { if (bBub === s) { s.remove(); bBub = null; } if (!done && mood) window.Boss.setMood(bEl, null); }, ms || 1200);
      }
      const pxAt = () => W * (0.2 + 0.075 * gain);
      // He zooms off to the right, laughing (you lost).
      function bossEscape(text) {
        if (!sb || bonk) return;
        bossSay(text, "laugh", 2500);
        if (!reduceMotion) bb.animate([{ transform: "none" }, { transform: `translateX(${bbz * 0.4}px)`, offset: 0.3 }, { transform: `translateX(${bbz * 2}px)` }], { duration: 1200, delay: 500, easing: "ease-in", fill: "forwards" });
        sweep(500, 1200, 0.5, "square", 0.05, 0.5);
      }
      const bits = ice.querySelector(".png-bits"), trees = ice.querySelector(".png-trees"), hills = ice.querySelector(".png-hills"), side = window.Core.strip(ice.querySelector(".png-side"), SIDE, 10);

      let W = 0, H = 0, pz = 60, fz = 70, px = 0, laneY = [0, 0];
      function layout() {
        W = ice.clientWidth; H = ice.clientHeight;
        pz = Math.max(46, Math.min(H * 0.22, W * 0.13, 135));
        fz = Math.max(56, Math.min(H * 0.27, W * 0.17, 160));
        laneY = [H * 0.42, H * 0.76]; px = sb ? pxAt() : W * 0.2;
        if (sb) {
          bbz = Math.max(50, Math.min(H * 0.22, W * 0.2, 120));
          ice.style.setProperty("--bbz", `${bbz}px`);
          bb.style.left = `${W - bbz * 1.2}px`; bb.style.top = `${Math.max(2, H * 0.3 - bbz * 1.2)}px`;
        }
        ice.style.setProperty("--pz", `${pz}px`); ice.style.setProperty("--fz", `${fz}px`); ice.style.setProperty("--lh", `${H * 0.26}px`);
        side.fit();
        lanes[0].style.top = `${laneY[0]}px`; lanes[1].style.top = `${laneY[1]}px`;
      }

      // ---------- Switching lanes ----------
      let lane = 1, py = null;
      function go(l) {
        if (done || ctx.ended || l === lane) return;
        lane = l;
        sweep(l ? 700 : 400, l ? 400 : 700, 0.12, "triangle", 0.06);   // whee
      }
      let sy = null;
      ice.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        const r = ice.getBoundingClientRect();
        sy = e.clientY;
        go(e.clientY - r.top < (laneY[0] + laneY[1]) / 2 ? 0 : 1);
      });
      ice.addEventListener("pointermove", (e) => { if (sy == null) return; const dy = e.clientY - sy; if (Math.abs(dy) > 30) { go(dy < 0 ? 0 : 1); sy = null; } });
      ice.addEventListener("pointerup", () => { sy = null; });
      function onKey(e) {
        if (e.key === "ArrowUp") { e.preventDefault(); go(0); } else if (e.key === "ArrowDown") { e.preventDefault(); go(1); }
        else if (e.key === " ") { e.preventDefault(); ctx.say(C.prompt); }
      }
      document.addEventListener("keydown", onKey);

      // ---------- Fish ----------
      const fish = [];
      const cross = 2.8 / pace, gap = 1.3 / pace;
      function spawn() {
        if (!stream.length) refill();
        const o = stream.shift();
        const el = document.createElement("div");
        el.className = "png-fish";
        el.innerHTML = '<div class="png-tail"></div><div class="png-body"></div><div class="png-feye"></div><span class="png-sign"></span>';
        const sg = el.querySelector(".png-sign");
        sg.textContent = o.text;
        sg.style.fontSize = `${o.kind === "word" ? Math.min(fz * 0.34, (fz * 1.1) / ([...o.text].length * 0.62)) : fz * 0.31}px`;
        ice.insertBefore(el, pen);
        // Right fish come in the lane you're NOT in more often, so you have to move; wrong ones the lane you're in.
        const l = Math.random() < 0.7 ? (o.right ? 1 - lane : lane) : Math.floor(Math.random() * 2);
        fish.push({ o, el, x: W + fz, lane: l, judged: false });
      }

      let hits = 0, missN = 0, done = false, started = false, last = null, nextAt = 0, spin = 0, scroll = 0, streakAt = 0;
      function frame(ts) {
        const dt = last == null ? 0 : Math.min(50, ts - last) / 1000;
        last = ts;
        const now = performance.now();
        const v = (W + fz - W * 0.2) / cross;
        // (Boss Battle: the penguin creeps up on Snowman Boss; on the 4th fish it whooshes up into his sled.)
        if (sb) {
          const tx = bonk ? W - bbz * 1.2 - pz * 0.5 : pxAt();
          px += (tx - px) * Math.min(1, dt * (bonk ? 9 : 4));
        }
        if (started && !done && now >= nextAt) { spawn(); nextAt = now + gap * 1000; }
        // The world whizzes past (the ice at the fish's speed, the trees a bit slower, the hills slower still).
        if (started && !done) scroll += v * dt;
        lanes.forEach((l) => { l.style.backgroundPositionX = `${-scroll}px`; });
        bits.style.backgroundPositionX = `${-scroll}px, ${40 - scroll}px, ${70 - scroll}px`;
        trees.style.backgroundPositionX = `${-scroll * 0.6}px, ${23 - scroll * 0.5}px`;
        hills.style.backgroundPositionX = `${-scroll * 0.2}px`;
        side.move(scroll * 0.75);
        // Speed lines streaming off behind the penguin.
        if (started && !done && !reduceMotion && now >= streakAt) {
          streakAt = now + 110;
          const s = document.createElement("div");
          s.className = "png-streak";
          const sw = pz * (0.5 + Math.random() * 0.6);
          s.style.cssText = `left:${px - pz * 0.7}px; top:${(py || 0) + pz * (0.3 + Math.random() * 0.6)}px; width:${sw}px`;
          ice.insertBefore(s, pen);
          s.animate([{ transform: "translateX(0)", opacity: 0.9 }, { transform: `translateX(${-W * 0.35}px)`, opacity: 0 }], { duration: 450, easing: "linear", fill: "forwards" });
          ctx.later(() => s.remove(), 470);
        }
        // The penguin glides to its lane.
        const want = bonk ? Math.max(2, H * 0.3 - pz * 0.9) : laneY[lane] - pz / 2;
        py = py == null ? want : py + (want - py) * Math.min(1, dt * 12);
        pen.style.transform = `translate(${px - pz * 0.7}px, ${py}px)`;
        if (spin > 0) spin -= dt;
        for (let i = fish.length - 1; i >= 0; i--) {
          const f = fish[i];
          if (started && !done) f.x -= v * dt;
          f.el.style.transform = `translate(${f.x - fz / 2}px, ${laneY[f.lane] - fz / 2}px)`;
          if (!f.judged && f.x <= px + pz * 0.6) judge(f);
          if (f.x < -fz * 2) { f.el.remove(); fish.splice(i, 1); }
        }
        if (!ctx.ended || fish.length) ctx.raf(frame);
      }
      function judge(f) {
        f.judged = true;
        if (done || ctx.ended || f.lane !== lane || Math.abs(py - (laneY[lane] - pz / 2)) > pz * 0.6) return;   // (another lane, or still switching)
        f.el.classList.add("gone");
        if (f.o.right) gulp(f); else boot(f);
      }
      function gulp(f) {
        pen.classList.remove("eat"); void pen.offsetWidth; pen.classList.add("eat");
        [0, 0.1].forEach((t) => noise(0.05, "lowpass", 800, 300, 0.3, t)); tone(880, 0.08, "triangle", 0.1, 0.15);
        word(TEXT.gulp[hits % TEXT.gulp.length], false, px + pz, laneY[lane] - pz);
        if (f.o.kind === "pic") ctx.say(f.o.spoken);
        hitPips[hits].classList.add("on");
        hits++;
        if (sb && hits >= GOAL) { done = true; bossBonk(); return; }
        if (sb) { gain++; bossSay(["HEY!", "GO AWAY!", "NOT FAIR!"][Math.min(2, hits - 1)], "angry", 900); }
        if (hits >= GOAL) { done = true; ctx.win(); ctx.confetti(fx, px, laneY[lane] - pz, { count: 90 }); ctx.say(C.answer); }
      }
      // The 4th fish: the penguin whooshes up and BONKs his sled; he flies off it, tumbling, and lands head first in the snow.
      function bossBonk() {
        ctx.freezeTimer();
        bonk = true;
        fish.forEach((f) => { f.judged = true; f.el.classList.add("gone"); });   // (clear the ice for the chase)
        bossSay("UH-OH!", "angry", 600);
        sweep(300, 1400, 0.4, "triangle", 0.08);   // whoosh
        ctx.later(() => {
          sweep(500, 80, 0.3, "square", 0.12); noise(0.2, "lowpass", 900, 200, 0.5);   // BONK
          word("BONK!", false, W - bbz, H * 0.3);
          window.Boss.setMood(bEl, "hurt");
          if (bBub) { bBub.remove(); bBub = null; }
          const inner = bb.firstChild;
          if (!reduceMotion) {
            bEl.animate([{ transform: "none" }, { transform: `translate(${bbz * 0.15}px, ${-bbz * 0.8}px) rotate(140deg)`, offset: 0.45 }, { transform: `translate(${-bbz * 0.05}px, ${bbz * 0.95}px) rotate(180deg)` }], { duration: 900, easing: "ease-in", fill: "forwards" });
            inner.querySelector(".png-sled").animate([{ transform: "none" }, { transform: `translateX(${bbz * 3}px) rotate(20deg)` }], { duration: 700, easing: "ease-in", fill: "forwards" });
          }
          inner.querySelector(".png-bspray").remove();
          ctx.later(() => { noise(0.3, "lowpass", 1200, 200, 0.5); word("SPLAT!", false, W - bbz * 0.7, H * 0.3 + bbz * 1.3); }, 900);
          ctx.confetti(fx, px, H * 0.3, { count: 90 });
          ctx.say(C.answer);
          ctx.later(() => ctx.win(), 1000);
        }, 350);
      }
      // A wrong fish turns into a stinky old boot; the penguin spins.
      function boot(f) {
        const b = document.createElement("div");
        b.className = "png-boot"; b.textContent = "👢"; b.style.fontSize = `${fz * 0.6}px`;
        b.style.left = `${px}px`; b.style.top = `${laneY[lane] - fz * 0.4}px`;
        fx.appendChild(b);
        b.animate([{ transform: "scale(.4) rotate(0)" }, { transform: `translate(${-fz}px, ${-fz * 1.2}px) scale(1.2) rotate(-200deg)`, opacity: 0 }], { duration: 800, fill: "forwards" });
        ctx.later(() => b.remove(), 820);
        pen.classList.remove("spin"); void pen.offsetWidth; pen.classList.add("spin");
        sweep(400, 150, 0.4, "sawtooth", 0.08); noise(0.1, "lowpass", 500, 200, 0.3);   // BLEH
        word(TEXT.bleh, true, px + pz, laneY[lane] - pz);
        if (f.o.kind === "pic") ctx.say(f.o.spoken);
        missPips[missN].classList.add("on");
        missN++;
        if (sb) { gain = Math.max(0, gain - 1); if (missN < MISSES) bossSay("HA HA!", "laugh", 1000); }
        if (missN >= MISSES) { done = true; ctx.lose(); ctx.later(() => ctx.say(C.answer), 400); bossEscape("BYE BYE!"); }
      }
      function word(text, bad, x, y) {
        const w = document.createElement("div");
        w.className = "png-word" + (bad ? " bad" : "");
        w.textContent = text;
        w.style.left = `${Math.max(80, Math.min(W - 80, x))}px`; w.style.top = `${Math.max(26, y)}px`;
        fx.appendChild(w);
        ctx.later(() => w.remove(), 1000);
      }

      ctx.onTimeout(() => { done = true; fish.forEach((f) => { if (f.o.right && !f.judged) f.el.classList.add("right"); }); ctx.say(C.answer); bossEscape("TOO SLOW!"); });

      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(ice);
      ctx.say(C.prompt);
      const rev = ctx.reveal(card);
      ctx.later(() => { started = true; nextAt = performance.now(); }, (rev || 0) + 200);
      ctx.raf(frame);

      // Tutorial: move into the lane of each right fish as it comes (and out of the way of wrong ones).
      ctx.tutorial(C.target, async (f) => {
        const laneAt = (l) => () => { const rr = ctx.root.getBoundingClientRect(), r = ice.getBoundingClientRect(); return { x: r.left - rr.left + W * 0.6, y: r.top - rr.top + laneY[l] }; };
        await f.point(card, 800);
        while (!done) {
          // The next fish that matters: the nearest unjudged one.
          const ok = await f.until(() => fish.some((x) => !x.judged && x.x - px < W * 0.5), 9000);
          if (!ok || done) break;
          const nx = fish.filter((x) => !x.judged).sort((a, b) => a.x - b.x)[0];
          const want = nx.o.right ? nx.lane : 1 - nx.lane;
          if (want !== lane) await f.tapNow(laneAt(want));
          await f.until(() => nx.judged || done, 4000);
          if (nx.o.right) await f.step();
        }
      });
      return () => { done = true; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
