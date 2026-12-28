// MAGIC HATS — a flip-cards memory game (Claude's idea; the shared engine is js/flip.js). A magician's table with a
// row of top hats. Tap a hat: it lifts, and a bunny pops up holding half of a pair. Tap another: a pair, and TA-DA!
// (sparkles, doves); not a pair, and a custard pie flies across the table (SPLAT!) and the hats drop back down.
// Find every pair to win.
(function () {
  const TEXT = {
    name: { en: "Magic Hats" },
    icon: "🎩",
    howTo: { en: {
      steps: [
        ["🎩", "Tap a hat to lift it. A bunny pops up with a card!"],
        ["🐰", "Tap another hat. Find the bunny with the card that matches!"],
        ["✨", "Find every pair: TA-DA!"],
      ],
      tips: ["Not a pair? SPLAT! The hats go back down. Remember where things were!", "Capitals go with small letters, letters with pictures, words with pictures (sight words: the same word).", "When the game speeds up, there are 8 hats."],
    } },
    instruction: { en: "FIND THE\nPAIRS!" },
    found: ["TA-DA!", "MAGIC!", "ABRACADABRA!", "WOW!"],
    nope: "SPLAT!",
    win: "THE END!",
  };

  const BANDS = ["#e8173c", "#1e6bff", "#ffd400", "#00b86b", "#ff8a1f", "#c04dd9", "#2ec4b6", "#ff6fb0"];   // (a colour per hat: helps you remember where things were)
  // The magician behind the table (2026-12-28): a curly moustache, a cape, a wand; he cheers a pair and gets the pie in the face
  const MAGICIAN = `<svg class="mh-mag" viewBox="0 0 400 360" aria-hidden="true"><g stroke="#111" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
    <path d="M200 176 Q70 190 34 372 H366 Q330 190 200 176 Z" fill="#5b2ea6"/><path d="M200 190 Q120 220 104 372 H296 Q280 220 200 190 Z" fill="#222"/><path d="M174 190 L200 372 L226 190 Z" fill="#fff"/>
    <path d="M200 212 l-34 -18 v36 Z M200 212 l34 -18 v36 Z" fill="#e8173c"/>
    <g class="mh-arm l"><path d="M112 262 Q40 240 40 160" fill="none" stroke-width="40"/><path d="M112 262 Q40 240 40 160" fill="none" stroke="#5b2ea6" stroke-width="30"/><circle cx="40" cy="146" r="22" fill="#fff"/></g>
    <g class="mh-arm r"><path d="M288 262 Q360 240 360 160" fill="none" stroke-width="40"/><path d="M288 262 Q360 240 360 160" fill="none" stroke="#5b2ea6" stroke-width="30"/><path d="M352 150 L300 66" stroke-width="15"/><path d="M308 80 L300 66" stroke="#fff" stroke-width="8"/><circle cx="360" cy="146" r="22" fill="#fff"/></g>
    <g class="mh-head"><ellipse cx="200" cy="122" rx="74" ry="78" fill="#7ed957"/><path d="M128 64 Q200 88 272 64 L262 -6 H138 Z" fill="#222"/><path d="M130 58 Q200 82 270 58 L268 38 Q200 60 132 38 Z" fill="#ffd400"/><path d="M104 62 Q200 104 296 62" fill="none" stroke-width="16"/>
      <circle cx="172" cy="112" r="24" fill="#fff"/><circle cx="228" cy="110" r="20" fill="#fff"/><g class="mh-pup" fill="#111" stroke="none"><circle cx="176" cy="118" r="10"/><circle cx="226" cy="116" r="8"/></g>
      <path class="mh-mouth" d="M176 168 Q200 196 226 168 Z" fill="#5a0f1e"/><ellipse cx="200" cy="140" rx="17" ry="13" fill="#ff8fb0"/>
      <path d="M200 154 Q160 134 132 158 Q104 176 104 146 Q114 184 154 178 Q190 176 200 158 Q210 176 246 178 Q286 184 296 146 Q296 176 268 158 Q240 134 200 154 Z" fill="#222"/>
      <g class="mh-face-pie"><path d="M128 120 Q118 60 180 66 Q230 40 262 84 Q296 120 262 160 Q240 204 190 188 Q130 190 128 120 Z" fill="#fff8e0"/><path d="M150 184 v24 M206 190 v34 M246 172 v20" stroke="#fff8e0" stroke-width="16"/><path d="M146 96 q22 -18 40 0 M150 160 q24 18 46 2 M214 156 q20 12 34 -6" fill="none" stroke="#e8c98a"/><circle cx="172" cy="116" r="22" fill="#fff"/><circle cx="228" cy="114" r="18" fill="#fff"/><circle cx="166" cy="122" r="9" fill="#111"/><circle cx="234" cy="120" r="7" fill="#111"/><path d="M184 164 Q200 152 218 164" fill="none"/><path d="M204 60 Q210 36 226 32" fill="none"/><circle cx="202" cy="68" r="15" fill="#e8173c"/></g></g>
    </g></svg>`;
  const STARS = '<svg class="mh-sky" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M500 60 L240 640 H760 Z" fill="#fff" opacity=".13"/><g fill="#ffd400" stroke="#111" stroke-width="3">' + [[90, 150, 1], [210, 270, 0.6], [70, 400, 0.7], [900, 160, 1], [800, 260, 0.6], [935, 400, 0.7]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -26 L7 -8 L26 -7 L11 5 L16 24 L0 13 L-16 24 L-11 5 L-26 -7 L-7 -8 Z"/>`).join("") + "</g></svg>";

  const CSS = `
  .mh-stage { background:repeating-linear-gradient(90deg, #b3203f 0 30px, #8f1832 30px 60px); }
  .mh-sky { position:absolute; inset:0; width:100%; height:100%; }
  /* A scalloped valance along the top */
  .mh-stage::before { content:""; position:absolute; left:0; right:0; top:0; height:34px; z-index:1; background:radial-gradient(circle at 50% 0, #7a1530 0 26px, #ffd400 26px 30px, #111 30px 33px, transparent 34px) 50% 0 / 60px 34px repeat-x; }
  .mh-mag { position:absolute; left:50%; top:3%; height:52%; max-width:70%; transform:translateX(-50%); overflow:visible; }
  .mh-mag .mh-arm { transition:transform .25s cubic-bezier(.2,1.6,.4,1); transform-box:fill-box; }
  .mh-mag .mh-arm.l { transform-origin:100% 100%; } .mh-mag .mh-arm.r { transform-origin:0 100%; }
  .mh-mag.yay .mh-arm.l { transform:rotate(22deg) translateY(-14px); } .mh-mag.yay .mh-arm.r { transform:rotate(-22deg) translateY(-14px); }
  .mh-mag.yay .mh-head { animation:mh-nod .18s ease-in-out 6 alternate; }
  .mh-mag .mh-pup { animation:mh-look 2.4s steps(3) infinite alternate; }
  .mh-face-pie { opacity:0; } .mh-mag.pied .mh-face-pie { opacity:1; }
  .mh-cell { overflow:visible; }
  /* One long table per row: each hat's piece joins the next one's, and the cloth hangs down behind the row below */
  .mh-table { position:absolute; left:calc(var(--fg) * -.5 - 1px); right:calc(var(--fg) * -.5 - 1px); bottom:calc(var(--cz) * -.24); height:44%; z-index:1; border-top:4px solid #111;
    background:linear-gradient(180deg, #5a45a8 0 42%, #111 42% 45%, transparent 45%), radial-gradient(circle at 50% 0, #ffd400 0 34%, #111 36% 42%, transparent 43%) 0 100% / 25% 24% repeat-x, linear-gradient(180deg, #3d2a6e 0 82%, transparent 82%); }
  /* The hat: a black top hat with a red band; it lifts and tips when open */
  .mh-hat { position:absolute; left:11%; right:11%; bottom:5%; height:80%; z-index:6; transform-origin:30% 100%; transition:transform .35s cubic-bezier(.2,1.6,.4,1); }
  .mh-crown { position:absolute; left:12%; right:12%; top:0; bottom:14%; background:#222; border:4px solid #111; border-radius:8px 8px 2px 2px; box-shadow:inset 6px 0 0 #3a3a3a; }
  .mh-band { position:absolute; left:12%; right:12%; bottom:20%; height:18%; background:var(--bc, #e8173c); border:3px solid #111; }
  .mh-brim { position:absolute; left:0; right:0; bottom:0; height:18%; background:#222; border:4px solid #111; border-radius:50%; }
  .mh-cell.open .mh-hat, .mh-cell.matched .mh-hat, .mh-cell.hint .mh-hat { transform:translate(-30%, -78%) rotate(-28deg); }
  /* The bunny's ears, behind the card */
  .mh-ears { position:absolute; left:50%; top:4%; width:40%; height:40%; transform:translateX(-50%) scaleY(0); transform-origin:50% 100%; transition:transform .3s .1s; z-index:4; }
  .mh-ears::before, .mh-ears::after { content:""; position:absolute; bottom:0; width:34%; height:100%; background:#fff; border:3px solid #111; border-radius:50%; box-shadow:inset 0 0 0 5px #ff9cc0; }
  .mh-ears::before { left:6%; transform:rotate(-12deg); } .mh-ears::after { right:6%; transform:rotate(12deg); }
  .mh-cell.open .mh-ears, .mh-cell.matched .mh-ears, .mh-cell.hint .mh-ears { transform:translateX(-50%) scaleY(1); }
  .mh-cell.matched .mh-ears { animation:mh-wiggle .3s ease-in-out 4 alternate; }
  .mh-splat { position:absolute; z-index:8; background:#fff8e0; border:3px solid #111; border-radius:46% 54% 40% 60% / 50% 40% 60% 50%; pointer-events:none; }
  @keyframes mh-nod { to { transform:translateY(-10px); } }
  @keyframes mh-look { from { transform:translateX(-7px); } to { transform:translateX(7px); } }
  @media (prefers-reduced-motion: reduce) { .mh-mag * { animation:none !important; } }
  @keyframes mh-wiggle { from { rotate:-8deg; } to { rotate:8deg; } }
  `;
  function injectCss() { if (document.getElementById("mh-css")) return; const s = document.createElement("style"); s.id = "mh-css"; s.textContent = CSS; document.head.appendChild(s); }

  registerMicrogame({
    id: "magic-hats",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 28000,
    input: "tap",
    tutorial: true,

    start(ctx) {
      injectCss();
      const { noise, sweep, tone } = ctx.sfx;
      let mag = null, magN = 0;
      const act = (cls, ms) => { const n = ++magN; mag.classList.remove("yay", "pied"); void mag.getBoundingClientRect(); mag.classList.add(cls); ctx.later(() => { if (n === magN) mag.classList.remove(cls); }, ms); };
      const api = window.FlipCards.start(ctx, {
        cls: "mh", preview: true,
        text: TEXT,
        topPad: (H) => H * 0.23,
        scene: (stage) => { stage.insertAdjacentHTML("beforeend", STARS + MAGICIAN); mag = stage.querySelector(".mh-mag"); },
        cell: (i) => `<div class="mh-table"></div><div class="mh-ears"></div><div class="mh-hat" style="--bc:${BANDS[i % BANDS.length]}"><div class="mh-crown"></div><div class="mh-band"></div><div class="mh-brim"></div></div>`,
        onOpen: () => sweep(500, 900, 0.12, "sine", 0.05),   // whoop!
        onMatch: (a, b, api) => {
          act("yay", 1300);
          [a, b].forEach((c) => { const m = api.centre(c); ["✨", "🕊️", "✨"].forEach((e, k) => api.pop(e, m.x, m.y - 20, 28, (k - 1) * 40, -90)); });
          [1047, 1319, 1568].forEach((f, k) => tone(f, 0.1, "sine", 0.07, k * 0.08));   // ting ting ting
        },
        onMiss: (a, b, api) => {
          // A custard pie flies in from the side and splats in the magician's face.
          const sr = api.stage.getBoundingClientRect(), hr = mag.querySelector(".mh-head").getBoundingClientRect();
          const m = { x: hr.left - sr.left + hr.width / 2, y: hr.top - sr.top + hr.height * 0.62 }, pie = document.createElement("div");
          pie.className = "fc-pop"; pie.textContent = "🥧"; pie.style.fontSize = "40px";
          pie.style.left = `${-40}px`; pie.style.top = `${m.y}px`;
          api.fx.appendChild(pie);
          pie.animate([{ transform: "translate(-50%, -50%) rotate(0)" }, { transform: `translate(calc(-50% + ${m.x + 40}px), -50%) rotate(540deg)` }], { duration: 400, easing: "ease-in", fill: "forwards" });
          ctx.later(() => {
            pie.remove();
            noise(0.15, "lowpass", 800, 300, 0.4);
            act("pied", 1100);
            const s = document.createElement("div");
            s.className = "mh-splat";
            s.style.width = "120px"; s.style.height = "90px"; s.style.left = `${m.x - 60}px`; s.style.top = `${m.y - 45}px`;
            api.fx.appendChild(s);
            s.animate([{ transform: "scale(0)" }, { transform: "scale(1.2)", offset: 0.3 }, { transform: "scale(1)", opacity: 0 }], { duration: 450, fill: "forwards" });
            ctx.later(() => s.remove(), 920);
          }, 400);
        },
        onWin: (api) => { act("yay", 4000); for (let k = 0; k < 8; k++) ctx.later(() => api.pop("🕊️", api.W * (0.1 + Math.random() * 0.8), api.H * 0.7, 34, 0, -api.H * 0.6, 1400), k * 120); },
      });
      return () => api.cleanup();
    },
  });
})();
