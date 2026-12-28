// ICE SCULPTOR — a carve-it-out game (the teacher's idea: "more uses of tracing"; the shared engine is js/carve.js).
// Reworked at the teacher's request (the frozen animals were small and didn't react, and it didn't make sense):
// a BIG block of ice fills most of the screen, empty. Frosty patches sit in a vertical line down it, each with an answer. Saw round the chunk
// that matches the card: it chips off and the block is carved a bit more. Three right answers turn
// the block into a cute ice cat (block → rough cat → smooth cat → face, whiskers and sparkles). A wrong
// chunk just cracks apart, the block shakes and the carving doesn't move on.
(function () {
  const TEXT = {
    name: { en: "Ice Sculptor" },
    icon: "🧊",
    howTo: { en: {
      steps: [
        ["👀", "Look at the card."],
        ["🪚", "Saw all the way round the ice chunk with the same thing."],
        ["🐱", "It flies up and carves the big ice block. Do it 3 times to finish the ice cat!"],
      ],
      tips: ["Saw round the dotted circle: the dashes light up as you cut.", "A wrong chunk cracks and the carving doesn't move on. Two of those and it's over.", "Tap the card to hear it again."],
    } },
    instruction: { en: "SCULPT\nTHE CAT!" },
    cut: ["CHIP!", "CARVED!", "NICE!"],
    nope: "CRACK!",
    win: "PURR-FECT!",
  };

  // The sculpture: an SVG (200 × 200), four stages. 0: a big block. 1: a rough, angular cat. 2: a smooth cat.
  // 3: the finished cat with a face, whiskers, a bow and sparkles. The base stays under it the whole time.
  const ICE = "url(#ics-g)", LINE = "#2a6a9a";
  const SCULPTURE = `
  <svg viewBox="0 0 200 200" class="ics-svg" aria-hidden="true">
    <defs>
      <linearGradient id="ics-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4fcff"/><stop offset=".45" stop-color="#bfe8ff"/><stop offset="1" stop-color="#7cc4ee"/></linearGradient>
    </defs>
    <g stroke="${LINE}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
      <rect class="base" x="28" y="152" width="144" height="40" rx="9" fill="${ICE}"/>
      <g class="blk">
        <rect x="28" y="14" width="144" height="140" rx="10" fill="${ICE}"/>
        <path d="M44 34 L74 34 M44 34 L44 64" stroke="#fff" stroke-width="6" fill="none" opacity=".9"/>
        <path d="M118 120 L150 88 M128 134 L158 104" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>
      </g>
      <polygon class="rough" fill="${ICE}" points="62,24 92,46 108,46 138,24 142,64 140,98 144,130 170,108 176,130 152,154 48,154 58,128 60,98 58,64"/>
      <g class="smooth">
        <path d="M138 138 C176 138 186 98 168 84" fill="none" stroke="${LINE}" stroke-width="22"/>
        <path d="M138 138 C176 138 186 98 168 84" fill="none" stroke="#bfe8ff" stroke-width="15"/>
        <ellipse cx="100" cy="124" rx="42" ry="32" fill="${ICE}"/>
        <ellipse cx="80" cy="152" rx="14" ry="9" fill="${ICE}"/><ellipse cx="120" cy="152" rx="14" ry="9" fill="${ICE}"/>
        <polygon points="62,62 60,22 94,46" fill="${ICE}"/><polygon points="138,62 140,22 106,46" fill="${ICE}"/>
        <polygon points="68,54 67,34 83,47" fill="#ffc2dc" stroke="none"/><polygon points="132,54 133,34 117,47" fill="#ffc2dc" stroke="none"/>
        <ellipse cx="100" cy="76" rx="42" ry="36" fill="${ICE}"/>
        <path d="M70 66 Q80 52 98 50" stroke="#fff" stroke-width="5" fill="none" opacity=".9"/>
      </g>
      <g class="face">
        <ellipse cx="83" cy="75" rx="7" ry="10" fill="#17406a" stroke="none"/><ellipse cx="117" cy="75" rx="7" ry="10" fill="#17406a" stroke="none"/>
        <circle cx="85" cy="71" r="3" fill="#fff" stroke="none"/><circle cx="119" cy="71" r="3" fill="#fff" stroke="none"/>
        <circle cx="70" cy="90" r="7" fill="#ff9ec4" stroke="none" opacity=".8"/><circle cx="130" cy="90" r="7" fill="#ff9ec4" stroke="none" opacity=".8"/>
        <polygon points="94,86 106,86 100,93" fill="#ff7aa8" stroke-width="2"/>
        <path d="M100 93 Q95 102 88 97 M100 93 Q105 102 112 97" fill="none" stroke-width="3"/>
        <path d="M60 80 L38 74 M60 88 L36 90 M140 80 L162 74 M140 88 L164 90" fill="none" stroke-width="2.5"/>
        <path d="M84 108 L116 108 L100 120 Z" fill="#ff5a6e" stroke-width="3"/>
        <circle cx="100" cy="109" r="5" fill="#ff5a6e" stroke-width="3"/>
      </g>
    </g>
    <g class="spark" font-size="22"><text x="22" y="40">✨</text><text x="160" y="30">✨</text><text x="166" y="140">✨</text><text x="14" y="130">✨</text></g>
  </svg>`;

  // Boss Battle (Snowman Boss's finale): he froze the sunshine in a big block of ice. Each right chunk cracks the
  // block more and the sun inside shines brighter (and he starts to drip); the third smashes it, the sun bursts out
  // and he starts melting. 0: frozen, 1: cracked, 2: very cracked, 3: smashed, sun free.
  const BTEXT = { cut: ["CHIP!", "CRACK!", "SMASH!"], nope: "TOO HARD!", win: "SUNSHINE!", boss: { s1: "HEY! STOP!", s2: "IT'S HOT!", melt: "I'M MELTING!", ha: "HA HA!", lose: "WINTER FOREVER!" } };
  const RAYS = [...Array(12)].map((_, k) => { const a = (k * Math.PI) / 6, c = Math.cos(a), s = Math.sin(a); return `M${(100 + c * 40).toFixed(1)} ${(84 + s * 40).toFixed(1)} L${(100 + c * 56).toFixed(1)} ${(84 + s * 56).toFixed(1)}`; }).join(" ");
  const FROZEN = `
  <svg viewBox="0 0 200 200" class="ics-svg" aria-hidden="true">
    <defs>
      <linearGradient id="icb-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4fcff"/><stop offset=".45" stop-color="#bfe8ff"/><stop offset="1" stop-color="#7cc4ee"/></linearGradient>
      <radialGradient id="icb-glow"><stop offset="0" stop-color="#fff6b0" stop-opacity=".95"/><stop offset=".6" stop-color="#ffd23f" stop-opacity=".45"/><stop offset="1" stop-color="#ffd23f" stop-opacity="0"/></radialGradient>
    </defs>
    <g stroke="${LINE}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
      <rect class="base" x="28" y="152" width="144" height="40" rx="9" fill="url(#icb-g)"/>
      <circle class="icb-glow" cx="100" cy="84" r="96" fill="url(#icb-glow)" stroke="none"/>
      <g class="icb-sun" transform="translate(100 84) scale(1.3) translate(-100 -84)">
        <g class="icb-rays"><path d="${RAYS}" stroke="#ff9f1c" stroke-width="9" fill="none"/></g>
        <circle cx="100" cy="84" r="34" fill="#ffd23f" stroke="#111" stroke-width="4"/>
        <ellipse class="icb-sad" cx="88" cy="80" rx="5" ry="2" fill="#111" stroke="none"/><ellipse class="icb-sad" cx="112" cy="80" rx="5" ry="2" fill="#111" stroke="none"/>
        <path class="icb-sad" d="M88 100 Q100 92 112 100" fill="none" stroke="#111" stroke-width="3.5"/>
        <g class="icb-happy" stroke="#111" stroke-width="3.5" fill="#fff">
          <circle cx="88" cy="78" r="8"/><circle cx="113" cy="77" r="6.5"/>
          <circle cx="90" cy="80" r="3.5" fill="#111" stroke="none"/><circle cx="114" cy="78" r="3" fill="#111" stroke="none"/>
          <path d="M84 92 Q100 112 116 92 Z" fill="#a3122e"/>
          <circle cx="76" cy="92" r="5" fill="#ff8fab" stroke="none"/><circle cx="124" cy="92" r="5" fill="#ff8fab" stroke="none"/>
        </g>
      </g>
      <g class="icb-blk">
        <rect x="28" y="14" width="144" height="140" rx="10" fill="url(#icb-g)" fill-opacity=".6"/>
        <path d="M44 34 L74 34 M44 34 L44 64" stroke="#fff" stroke-width="6" fill="none" opacity=".9"/>
        <path class="icb-c1" d="M100 14 L92 40 L106 58 L96 84 M150 154 L138 126 L152 104" fill="none" stroke="#1d4a72" stroke-width="3"/>
        <path class="icb-c2" d="M28 70 L56 78 L64 100 L92 108 M172 50 L146 62 L150 84 L124 96 M60 154 L72 128 L96 120" fill="none" stroke="#1d4a72" stroke-width="3"/>
      </g>
      <g class="icb-shards" fill="url(#icb-g)">
        <polygon points="20,150 44,128 50,156"/><polygon points="150,156 176,132 182,158"/><polygon points="64,160 80,146 88,162"/><polygon points="118,162 132,146 140,160"/>
      </g>
    </g>
  </svg>`;

  // Either side of the block: snowy hills, an igloo, penguins watching (they hop when a chunk comes off)
  const ARCTIC = `<svg class="ics-bg" viewBox="0 0 1000 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M-20 470 L110 330 L200 430 L300 340 L420 470 L600 460 L720 340 L820 440 L900 320 L1020 460 V640 H-20 Z" fill="#cfeaf8"/><path d="M110 330 l-34 38 22 8 14 -12 20 14 14 -8 Z M900 320 l-30 42 22 8 12 -14 18 14 12 -6 Z" fill="#fff"/><path d="M-20 500 Q200 440 480 490 T1020 480 V640 H-20 Z" fill="#fff"/>
<path d="M20 520 Q24 410 122 410 Q220 410 224 520 Z" fill="#d6f1ff"/><path d="M30 480 H214 M46 446 H198 M122 410 V446 M84 446 V480 M160 446 V480" fill="none" stroke="#7cb8dc" stroke-width="3"/><path d="M92 522 V492 Q122 456 152 492 V522 Z" fill="#26324a"/><g transform="translate(20 470) scale(0.8)"><rect x="-8" y="-20" width="16" height="22" fill="#8a5a2b"/><path d="M0 -130 L38 -76 H22 L50 -40 H30 L58 -8 H-58 L-30 -40 H-50 L-22 -76 H-38 Z" fill="#2e8b57"/><path d="M0 -130 L20 -101 Q8 -92 0 -100 Q-10 -92 -20 -101 Z" fill="#fff"/></g><g transform="translate(960 460) scale(0.9)"><rect x="-8" y="-20" width="16" height="22" fill="#8a5a2b"/><path d="M0 -130 L38 -76 H22 L50 -40 H30 L58 -8 H-58 L-30 -40 H-50 L-22 -76 H-38 Z" fill="#2e8b57"/><path d="M0 -130 L20 -101 Q8 -92 0 -100 Q-10 -92 -20 -101 Z" fill="#fff"/></g></g></svg><svg class="ics-pals" viewBox="0 0 1000 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><g class="a"><g transform="translate(70 606) scale(0.95)"><path d="M-14 -2 l-10 8 h20 Z M14 -2 l10 8 h-20 Z" fill="#ff8a1f"/><path d="M-30 -40 l-18 24 M30 -40 l18 24" stroke-width="13"/><ellipse cx="0" cy="-46" rx="34" ry="46" fill="#26324a"/><ellipse cx="0" cy="-34" rx="22" ry="32" fill="#fff"/><circle cx="-11" cy="-66" r="10" fill="#fff"/><circle cx="12" cy="-65" r="9" fill="#fff"/><circle cx="-8" cy="-65" r="4.5" fill="#111" stroke="none"/><circle cx="9" cy="-64" r="4" fill="#111" stroke="none"/><path d="M-8 -54 H9 L0 -43 Z" fill="#ff8a1f"/><path d="M-28 -36 Q0 -22 28 -36" fill="none" stroke="#111" stroke-width="15"/><path d="M-28 -36 Q0 -22 28 -36" fill="none" stroke="#e8173c" stroke-width="8"/></g></g><g class="b"><g transform="translate(180 600) scale(0.75)"><path d="M-14 -2 l-10 8 h20 Z M14 -2 l10 8 h-20 Z" fill="#ff8a1f"/><path d="M-30 -40 l-18 24 M30 -40 l18 24" stroke-width="13"/><ellipse cx="0" cy="-46" rx="34" ry="46" fill="#26324a"/><ellipse cx="0" cy="-34" rx="22" ry="32" fill="#fff"/><circle cx="-11" cy="-66" r="10" fill="#fff"/><circle cx="12" cy="-65" r="9" fill="#fff"/><circle cx="-8" cy="-65" r="4.5" fill="#111" stroke="none"/><circle cx="9" cy="-64" r="4" fill="#111" stroke="none"/><path d="M-8 -54 H9 L0 -43 Z" fill="#ff8a1f"/></g></g></g></svg>`;

  // More penguins on the right (not in Snowman Boss's battle: he stands there)
  const PALS2 = `<svg class="ics-pals" viewBox="0 0 1000 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><g class="a"><g transform="translate(815 600) scale(0.75)"><path d="M-14 -2 l-10 8 h20 Z M14 -2 l10 8 h-20 Z" fill="#ff8a1f"/><path d="M-30 -40 l-18 24 M30 -40 l18 24" stroke-width="13"/><ellipse cx="0" cy="-46" rx="34" ry="46" fill="#26324a"/><ellipse cx="0" cy="-34" rx="22" ry="32" fill="#fff"/><circle cx="-11" cy="-66" r="10" fill="#fff"/><circle cx="12" cy="-65" r="9" fill="#fff"/><circle cx="-8" cy="-65" r="4.5" fill="#111" stroke="none"/><circle cx="9" cy="-64" r="4" fill="#111" stroke="none"/><path d="M-8 -54 H9 L0 -43 Z" fill="#ff8a1f"/></g></g><g class="b"><g transform="translate(925 606) scale(1)"><path d="M-14 -2 l-10 8 h20 Z M14 -2 l10 8 h-20 Z" fill="#ff8a1f"/><path d="M-30 -40 l-18 24 M30 -40 l18 24" stroke-width="13"/><ellipse cx="0" cy="-46" rx="34" ry="46" fill="#26324a"/><ellipse cx="0" cy="-34" rx="22" ry="32" fill="#fff"/><circle cx="-11" cy="-66" r="10" fill="#fff"/><circle cx="12" cy="-65" r="9" fill="#fff"/><circle cx="-8" cy="-65" r="4.5" fill="#111" stroke="none"/><circle cx="9" cy="-64" r="4" fill="#111" stroke="none"/><path d="M-8 -54 H9 L0 -43 Z" fill="#ff8a1f"/><path d="M-28 -36 Q0 -22 28 -36" fill="none" stroke="#111" stroke-width="15"/><path d="M-28 -36 Q0 -22 28 -36" fill="none" stroke="#ffd400" stroke-width="8"/></g></g></g></svg>`;

  const CSS = `
  .ics-bg, .ics-pals { position:absolute; pointer-events:none; overflow:hidden; inset:0; width:100%; height:100%; }
  .ics-pals .a, .ics-pals .b { transition:translate .15s; }
  .ics-pals.hop > g > g { animation:ics-hop .16s ease-in-out 6 alternate; }
  @keyframes ics-hop { to { translate:0 -34px; } }
  .ics-stage { background:radial-gradient(circle at 50% 45%, #ffffff 0 30%, #d9f2ff 75%); }
  .ics-sc { position:absolute; left:50%; top:1.5%; height:97%; aspect-ratio:1; max-width:99%; transform:translateX(-50%); z-index:1; pointer-events:none; }
  .ics-svg { width:100%; height:100%; overflow:visible; filter:drop-shadow(0 6px 0 rgba(30,70,110,.25)); }
  .ics-sc.bump .ics-svg { animation:ics-bump .6s cubic-bezier(.2,1.6,.4,1); }
  .ics-sc.shake .ics-svg { animation:ics-shake .4s linear; }
  .ics-svg .blk, .ics-svg .rough, .ics-svg .smooth, .ics-svg .face, .ics-svg .spark { transition:opacity .5s ease; }
  .ics-svg .rough, .ics-svg .smooth, .ics-svg .face, .ics-svg .spark { opacity:0; }
  .ics-sc[data-s="1"] .blk, .ics-sc[data-s="2"] .blk, .ics-sc[data-s="3"] .blk { opacity:0; }
  .ics-sc[data-s="1"] .rough { opacity:1; }
  .ics-sc[data-s="2"] .smooth, .ics-sc[data-s="3"] .smooth { opacity:1; }
  .ics-sc[data-s="3"] .face, .ics-sc[data-s="3"] .spark { opacity:1; }
  .ics-sc[data-s="3"] .spark text { animation:ics-twinkle .5s ease-in-out infinite alternate; transform-box:fill-box; transform-origin:center; }
  .ics-ice { position:absolute; inset:0; border-radius:50%; border:3px solid rgba(42,106,154,.75);
    background:radial-gradient(circle at 38% 32%, rgba(255,255,255,.85) 0 14%, rgba(255,255,255,.35) 45%, rgba(190,232,255,.55)); box-shadow:inset 0 0 0 6px rgba(255,255,255,.35); }
  .ics-piece .co-lbl { background:rgba(255,255,255,.95); }
  .ics-crack { position:absolute; inset:6%; opacity:0; background:linear-gradient(60deg, transparent 47%, #1d4a72 48% 52%, transparent 53%), linear-gradient(-30deg, transparent 47%, #1d4a72 48% 52%, transparent 53%); }
  .ics-piece.dud .ics-crack { opacity:1; }
  /* Boss Battle: the frozen sun (data-s 0–3 on .ics-sc) and Snowman Boss in the bottom-right corner */
  .ics-svg .icb-blk, .ics-svg .icb-sun, .ics-svg .icb-glow, .ics-svg .icb-c1, .ics-svg .icb-c2, .ics-svg .icb-shards, .ics-svg .icb-sad, .ics-svg .icb-happy { transition:opacity .5s ease; }
  .ics-svg .icb-sun { opacity:.75; } .ics-svg .icb-glow, .ics-svg .icb-c1, .ics-svg .icb-c2, .ics-svg .icb-shards, .ics-svg .icb-happy { opacity:0; }
  .ics-sc[data-s="1"] .icb-c1, .ics-sc[data-s="2"] .icb-c1, .ics-sc[data-s="2"] .icb-c2 { opacity:1; }
  .ics-sc[data-s="1"] .icb-sun { opacity:.85; } .ics-sc[data-s="2"] .icb-sun { opacity:.95; } .ics-sc[data-s="2"] .icb-glow { opacity:.35; }
  .ics-sc[data-s="3"] .icb-blk, .ics-sc[data-s="3"] .icb-sad { opacity:0; }
  .ics-sc[data-s="3"] .icb-sun, .ics-sc[data-s="3"] .icb-glow, .ics-sc[data-s="3"] .icb-shards, .ics-sc[data-s="3"] .icb-happy { opacity:1; }
  .ics-sc[data-s="3"] .icb-rays { animation:icb-spin 4s linear infinite; transform-box:fill-box; transform-origin:center; }
  .ics-stage.sunny { background:radial-gradient(circle at 50% 42%, #fffbe0 0 30%, #ffe9a8 75%); transition:background .6s; }
  .ics-bb { position:absolute; right:1%; bottom:1%; z-index:1; pointer-events:none; }
  .ics-bb .bx-bub { left:25%; }
  @keyframes icb-spin { to { rotate:360deg; } }
  @keyframes ics-bump { 0% { scale:.9; } 50% { scale:1.1; } }
  @keyframes ics-shake { 25% { translate:-5% 0; } 75% { translate:5% 0; } }
  @keyframes ics-twinkle { from { scale:.6; opacity:.5; } to { scale:1.2; opacity:1; } }
  @media (prefers-reduced-motion: reduce) { .ics-sc .ics-svg, .ics-sc[data-s="3"] .spark text { animation:none !important; } }
  `;
  function injectCss() { if (document.getElementById("ics-css")) return; const s = document.createElement("style"); s.id = "ics-css"; s.textContent = CSS; document.head.appendChild(s); }

  registerMicrogame({
    id: "ice-sculptor",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 26000,
    input: "drag",
    tutorial: true,
    bossArt: ["snowman"], // Boss Battle: Snowman Boss's finale (free the sunshine he froze in the ice)

    start(ctx) {
      injectCss();
      const { tone, noise, sweep } = ctx.sfx;
      const N = (ctx.speed || 1) >= 1.75 ? 4 : 3;
      let sc = null, stage = 0, st0 = null, finished = false;
      const retrigger = (cls) => { sc.classList.remove(cls); void sc.offsetWidth; sc.classList.add(cls); };
      // ---------- Boss Battle: Snowman Boss froze the sunshine ----------
      const sb = !!(window.Boss && window.Boss.fighting(ctx) === "snowman");
      let bEl = null, bBub = null, bro = null;
      function bossSay(text, mood, ms) {
        if (!sb) return;
        if (bBub) bBub.remove();
        const s = (bBub = document.createElement("div"));
        s.className = "bx-bub";
        s.textContent = text;
        bEl.appendChild(s);
        if (mood !== undefined) window.Boss.setMood(bEl, mood);
        ctx.later(() => { if (bBub === s) { s.remove(); bBub = null; } if (!finished && mood && stage < 2) window.Boss.setMood(bEl, null); }, ms || 1200);
      }
      const api = window.CarveOut.start(ctx, {
        hint: "side", cls: "ics", tool: "🪚", sound: "saw", text: sb ? BTEXT : TEXT,
        cols: 1, rW: 0.3, rH: N === 4 ? 0.1 : 0.135,   // (a vertical line of chunks, on the block)
        scene: (st) => {
          st0 = st;
          st.insertAdjacentHTML("beforeend", `${ARCTIC}${sb ? "" : PALS2}<div class="ics-sc" data-s="0">${sb ? FROZEN : SCULPTURE}</div>`);
          sc = st.querySelector(".ics-sc");
          if (sb) {
            const bb = document.createElement("div");
            bb.className = "ics-bb";
            bEl = window.Boss.el("snowman", 120);
            bb.appendChild(bEl);
            st.appendChild(bb);
            const fit = () => bEl.style.setProperty("--bs", `${Math.round(Math.max(80, Math.min(st.clientHeight * 0.34, st.clientWidth * 0.28, 190)))}px`);
            fit();
            bro = new ResizeObserver(fit);
            bro.observe(st);
          }
        },
        spots: (n, W, H) => {   // on the block, top to bottom (it's a square in the middle, 7% to 95% of the way down; on a tall phone they use the whole height)
          const sq = Math.min(H * 0.97, W * 0.99), r = Math.min(W * 0.3, H * (n === 4 ? 0.1 : 0.135)) * 1.12;
          if (sq < H * 0.9) return [...Array(n)].map((_, i) => ({ x: W / 2, y: H * (i + 0.5) / n }));
          const y0 = H / 2 - sq * 0.42 + r, y1 = H / 2 + sq * 0.45 - r;
          return [...Array(n)].map((_, i) => ({ x: W / 2, y: y0 + (y1 - y0) * i / (n - 1) }));
        },
        piece: () => `<div class="ics-ice"></div><div class="ics-crack"></div>`,
        onRight: (p, api) => {
          st0.querySelectorAll(".ics-pals").forEach((e) => { e.classList.remove("hop"); void e.getBoundingClientRect(); e.classList.add("hop"); });
          const last = stage === 2;
          // The chunk is chipped off the block (it tumbles away); the block is carved a stage further.
          if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
            p.el.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${(p.x < api.W / 2 ? -1 : 1) * 30}px, ${api.R * 1.4}px) rotate(40deg) scale(.5)`, opacity: 0 }], { duration: 600, easing: "cubic-bezier(.4,0,.9,.6)", fill: "forwards" });
          for (let k = 0; k < 8; k++) api.pop("❄️", p.x, p.y, 24, Math.cos(k * 0.8) * 90, Math.sin(k * 0.8) * 70, 700);
          ctx.later(() => {
            stage++;
            sc.dataset.s = String(stage);
            retrigger("bump");
            noise(0.25, "highpass", 1800, 3000, 0.3);   // chisel crunch
            [1319, 1568, 1976].forEach((f, k) => tone(f, 0.08, "sine", 0.07, k * 0.06));   // tinkle of ice
          }, 250);
          // The last one: the other patches melt away so the finished cat can sparkle on its own.
          if (last) api.pieces.forEach((q) => { if (q !== p) { q.el.style.transition = "opacity .4s"; q.el.style.opacity = "0"; } });
          if (sb) {
            if (!last) { ctx.later(() => bossSay(stage >= 2 ? BTEXT.boss.s2 : BTEXT.boss.s1, stage >= 2 ? "hurt" : "angry", 1300), 300); return 0; }
            // The block smashes, the sun bursts out, and he starts to melt in its rays.
            finished = true;
            ctx.later(() => {
              st0.classList.add("sunny");
              sweep(300, 1200, 0.6, "triangle", 0.08);
              [523, 659, 784, 1047, 1319].forEach((f, k) => tone(f, 0.14, "triangle", 0.1, 0.2 + k * 0.08));
              bossSay(BTEXT.boss.melt, "hurt", 2500);
              bEl.classList.add("melt");
              if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
                bEl.querySelector(".bx-in").animate([{ scale: "1 1" }, { scale: "1.08 .8" }], { duration: 1200, easing: "ease-in", fill: "forwards" });
            }, 300);
            return 1500;
          }
          return last ? 700 : 0;
        },
        onWrong: (p, api) => {
          noise(0.18, "highpass", 1500, 2500, 0.3);   // crack
          retrigger("shake");
          for (let k = 0; k < 6; k++) api.pop("🧊", p.x, p.y, 22, (k - 2.5) * 34, 60 + (k % 2) * 30, 800);
          bossSay(BTEXT.boss.ha, "laugh", 1200);
        },
        onWin: (api) => {
          api.pieces.forEach((q) => { q.el.style.opacity = "0"; });   // (in case any is left)
          for (let k = 0; k < 10; k++) ctx.later(() => api.pop("✨", api.W * (0.15 + 0.7 * Math.random()), api.H * (0.15 + 0.7 * Math.random()), 34, 0, -30, 900), k * 120);
          tone(784, 0.12, "triangle", 0.1); tone(988, 0.12, "triangle", 0.1, 0.12); tone(1319, 0.3, "triangle", 0.1, 0.24);   // meow-ish chirp
          for (let k = 0; k < 8; k++) ctx.later(() => api.pop("❄️", api.W * Math.random(), -10, 26, 0, api.H, 1600), k * 100);
        },
      });
      // Snowman Boss: you lost, the sun stays frozen.
      if (sb) ctx.onEnd((won) => { if (!won) bossSay(BTEXT.boss.lose, "laugh", 2500); });
      return () => { if (bro) bro.disconnect(); api.cleanup(); };
    },
  });
})();
