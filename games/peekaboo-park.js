// PEEKABOO PARK — a flip-cards memory game (Claude's idea; the shared engine is js/flip.js). Round bushes in a park,
// with silly animals hiding behind them (a different animal behind each bush: they don't give the pairs away).
// Tap a bush: it rustles down and the animal pops up holding half of a pair. Tap another: a pair, and both animals
// dance; not a pair, and they blow raspberries at each other (PFFT!) and duck back down. Find every pair to win.
(function () {
  const TEXT = {
    name: { en: "Peekaboo Park" },
    icon: "🌳",
    howTo: { en: {
      steps: [
        ["🌳", "Tap a bush. An animal pops up with a card!"],
        ["🐻", "Tap another bush. Find the card that matches!"],
        ["🎉", "Find every pair and they all dance!"],
      ],
      tips: ["Not a pair? PFFT! They hide again. Remember where things were!", "The animals are all different: look at the cards.", "When the game speeds up, there are 8 bushes."],
    } },
    instruction: { en: "PEEKABOO!" },
    found: ["PEEKABOO!", "PAIR!", "YAY!", "HOORAY!"],
    nope: "PFFT!",
    win: "PARK PARTY!",
  };
  const ANIMALS = ["🐻", "🐼", "🦊", "🐸", "🐷", "🐵", "🐨", "🐯", "🐰", "🦁"];

  // The park (2026-12-28): hills, trees, a pond with a duck, a picnic; and a proper leafy bush
  const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-10 0 V-50 H10 V0 Z" fill="#8a5a2b"/><path d="M0 -40 q-62 4 -56 -44 q-14 -46 34 -52 q24 -36 58 -8 q42 6 30 54 q8 48 -66 50 Z" fill="#3fa13a"/></g>`;
  const PARK = `<svg class="pbp-park" viewBox="0 0 1000 610" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="1000" height="610" fill="#9fe0ff"/>
    <g fill="#fff"><path d="M250 70 q-36 -2 -30 -26 q8 -20 34 -14 q14 -28 44 -16 q24 -14 40 8 q32 2 26 26 q6 22 -30 22 Z"/><path d="M640 54 q-28 -2 -24 -20 q8 -16 28 -10 q12 -22 36 -12 q20 -10 32 8 q26 2 20 20 q4 14 -24 14 Z"/></g>
    <g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><circle cx="930" cy="52" r="32" fill="#ffe14d"/>
    <path d="M-10 170 Q150 96 330 150 T700 130 T1010 160 V300 H-10 Z" fill="#a9e58c"/><path d="M-10 196 Q250 160 520 190 T1010 184 V620 H-10 Z" fill="#7fd36b"/>
    ${tree(60, 214, 1)}${tree(330, 186, 0.6)}${tree(945, 214, 1.05)}${tree(655, 184, 0.55)}
    <path d="M-10 330 Q90 300 104 372 Q112 436 -10 432 Z" fill="#5cc4f2"/><path d="M8 356 q14 -8 28 0 M30 402 q14 -8 28 0" fill="none" stroke="#fff"/>
    <g transform="translate(56 372)"><path d="M-26 0 Q-30 22 0 22 Q30 22 28 -4 L12 4 Q-6 6 -10 0 Z" fill="#ffd400"/><circle cx="-16" cy="-12" r="14" fill="#ffd400"/><path d="M-30 -12 l-14 5 l14 5 Z" fill="#ff8a1f"/><circle cx="-19" cy="-15" r="5" fill="#fff" stroke-width="2"/><circle cx="-20" cy="-15" r="1.5"/></g>
    <path d="M888 420 L1010 402 V480 L872 482 Z" fill="#fff"/><path d="M914 416 l-14 66 M950 411 l-8 70 M984 406 l-4 74 M880 450 L1010 440" stroke="#e8173c" stroke-width="8"/><path d="M916 430 h46 v-20 h-46 Z" fill="#c98a45"/><path d="M920 410 q19 -34 38 0" fill="none"/>
    </g><g stroke="#2f8a2a" stroke-width="4" fill="none" stroke-linecap="round"><path d="M200 330 l-6 -14 M206 330 v-16 M212 330 l6 -14 M700 560 l-6 -14 M706 560 v-16 M712 560 l6 -14 M250 590 l-6 -14 M256 590 v-16 M262 590 l6 -14"/></g>
    <g stroke="#111" stroke-width="2.5">${[[46, 520, "#ff5a6e"], [80, 560, "#fff"], [940, 560, "#c04dd9"], [900, 530, "#ffd400"], [360, 345, "#fff"], [640, 350, "#ff5a6e"], [500, 596, "#ffd400"]].map(([x, y, c]) => `<g fill="${c}"><circle cx="${x - 7}" cy="${y}" r="6"/><circle cx="${x + 7}" cy="${y}" r="6"/><circle cx="${x}" cy="${y - 7}" r="6"/><circle cx="${x}" cy="${y + 7}" r="6"/></g><circle cx="${x}" cy="${y}" r="4" fill="#ff8a1f"/>`).join("")}</g></svg>`;
  const LOW = '<svg class="pbp-low" viewBox="0 0 360 140" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M-10 60 Q90 14 190 50 Q250 80 210 150 H-10 Z" fill="#5cc4f2"/><path d="M24 112 q16 -9 32 0 M140 120 q16 -9 32 0 M140 74 q14 -8 28 0" fill="none" stroke="#fff"/><g transform="translate(98 86) scale(1.3)"><path d="M-26 0 Q-30 22 0 22 Q30 22 28 -4 L12 4 Q-6 6 -10 0 Z" fill="#ffd400"/><circle cx="-16" cy="-12" r="14" fill="#ffd400"/><path d="M-30 -12 l-14 5 l14 5 Z" fill="#ff8a1f"/><circle cx="-19" cy="-15" r="6" fill="#fff" stroke-width="2"/><circle cx="-20" cy="-15" r="2"/></g><path d="M262 62 L370 48 V124 L246 128 Z" fill="#fff"/><path d="M292 58 l-10 68 M330 53 l-6 72 M254 96 L370 86" stroke="#e8173c" stroke-width="8"/><path d="M290 80 h50 v-24 h-50 Z" fill="#c98a45"/><path d="M295 56 q20 -34 40 0" fill="none"/></g></svg>';
  const BUSH = '<svg viewBox="0 0 240 160" preserveAspectRatio="none" aria-hidden="true"><g stroke="#111" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M22 154 Q-8 130 12 102 Q0 62 42 56 Q52 14 96 24 Q126 -8 158 22 Q200 16 204 58 Q242 68 228 104 Q246 132 216 154 Z" fill="#3fa13a"/><path d="M60 60 Q70 34 98 42 M130 32 Q152 26 166 44 M34 104 Q38 86 56 84 M190 82 Q208 84 210 102" fill="none" stroke="#7fe070" stroke-width="7"/><path d="M84 96 q12 14 26 0 M136 78 q12 14 26 0 M108 128 q12 14 26 0 M160 124 q12 14 26 0 M46 130 q10 12 22 0" fill="none" stroke="#2a7a26"/></g><g stroke="#111" stroke-width="3"><circle cx="78" cy="82" r="10" fill="#ff4f6d"/><circle cx="150" cy="64" r="10" fill="#ff4f6d"/><circle cx="188" cy="110" r="10" fill="#ffd400"/><circle cx="100" cy="118" r="10" fill="#ffd400"/><circle cx="142" cy="106" r="9" fill="#ff4f6d"/></g></svg>';

  const CSS = `
  .pbp-stage { background:#7fd36b; }
  .pbp-park { position:absolute; inset:0; width:100%; height:100%; }
  /* On a tall phone the picture's sides are cut off: a pond and a duck fill the grass at the bottom */
  .pbp-low { display:none; position:absolute; left:0; bottom:0; width:100%; height:24%; }
  @media (max-aspect-ratio: 3/4) { .pbp-low { display:block; } }
  .pbp-cell { overflow:visible; }
  /* The animal (an emoji, as a prop) peeking up from behind; the card sits on its tummy */
  .pbp-ani { position:absolute; left:50%; bottom:22%; transform:translate(-50%, 40%) scale(.6); font-size:calc(var(--cz) * .56); line-height:1; z-index:2; transition:transform .3s cubic-bezier(.2,1.6,.4,1); }
  .pbp-cell.open .pbp-ani, .pbp-cell.matched .pbp-ani, .pbp-cell.hint .pbp-ani { transform:translate(-50%, -62%) scale(1); }
  .pbp-cell.matched .pbp-ani { animation:pbp-dance .3s ease-in-out infinite alternate; }
  .pbp-cell .fc-face { top:40%; z-index:7; }   /* (held up above the squashed bush, in front of it: the teacher found the answers half hidden) */
  /* The bush: round leafy bumps */
  .pbp-bush { position:absolute; left:-3%; right:-3%; bottom:0; height:78%; z-index:6; transition:transform .3s; transform-origin:50% 100%; }
  .pbp-bush svg { width:100%; height:100%; display:block; overflow:visible; }
  .pbp-cell.open .pbp-bush, .pbp-cell.matched .pbp-bush, .pbp-cell.hint .pbp-bush { transform:scaleY(.44); }
  .pbp-cell.rustle .pbp-bush { animation:pbp-rustle .1s ease-in-out 4 alternate; }
  @keyframes pbp-dance { from { rotate:-12deg; translate:0 0; } to { rotate:12deg; translate:0 -10%; } }
  @keyframes pbp-rustle { from { rotate:-4deg; } to { rotate:4deg; } }
  `;
  function injectCss() { if (document.getElementById("pbp-css")) return; const s = document.createElement("style"); s.id = "pbp-css"; s.textContent = CSS; document.head.appendChild(s); }

  registerMicrogame({
    id: "peekaboo-park",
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
      const who = ctx.shuffle(ANIMALS.slice());
      const api = window.FlipCards.start(ctx, {
        cls: "pbp", preview: true,
        text: TEXT,
        scene: (stage) => stage.insertAdjacentHTML("beforeend", PARK + LOW),
        cell: (i) => `<div class="pbp-ani">${who[i % who.length]}</div><div class="pbp-bush">${BUSH}</div>`,
        onOpen: (c) => { c.el.classList.remove("rustle"); void c.el.offsetWidth; c.el.classList.add("rustle"); noise(0.15, "bandpass", 2500, 1200, 0.15); },   // rustle rustle
        onMatch: (a, b, api) => {
          [a, b].forEach((c) => { const m = api.centre(c); ["🎵", "🎶"].forEach((e, k) => api.pop(e, m.x, m.y - 30, 26, (k - 0.5) * 50, -70)); });
          [392, 523, 659, 784].forEach((f, k) => tone(f, 0.08, "square", 0.06, k * 0.07));
        },
        onMiss: (a, b, api) => {
          [a, b].forEach((c, k) => { const m = api.centre(c); api.pop("😛", m.x + (k ? -20 : 20), m.y - 30, 30, (k ? -1 : 1) * 30, -40, 700); });
          sweep(180, 120, 0.4, "sawtooth", 0.1); noise(0.35, "bandpass", 300, 200, 0.25);   // pffffft
        },
        onWin: (api) => { for (let k = 0; k < 6; k++) ctx.later(() => api.pop(["🎈", "🎉", "🎶"][k % 3], api.W * (0.1 + Math.random() * 0.8), api.H * 0.8, 34, 0, -api.H * 0.6, 1400), k * 120); },
      });
      return () => api.cleanup();
    },
  });
})();
