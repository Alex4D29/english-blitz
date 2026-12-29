// GLOVE HUNT — a flip-cards memory game (the teacher's twist on the sock idea; the shared engine is js/flip.js). A
// giant purple monster with LOTS of bare, chilly hands (eight of them, waving) waits at the top. Below, mittens lie
// face down, all alike. Tap one and it flips over to show half of a pair; tap another: a pair, and the two mittens
// fly up onto two of the monster's hands (WARM!); not a pair, and the monster shivers (BRRR!) and they flip back.
// Find every pair to glove up the hands.
(function () {
  const TEXT = {
    name: { en: "Glove Hunt" },
    icon: "🧤",
    howTo: { en: {
      steps: [
        ["👀", "Look at the pairs of gloves. Then they all get mixed up!"],
        ["🧤", "Tap a glove to turn it over, then another. A matching pair goes on two hands!"],
        ["🙌", "Find every pair to warm up its hands!"],
      ],
      tips: ["Not a pair? BRRR! They turn back over. Remember where things were!", "Capitals go with small letters, letters with pictures, words with pictures (sight words: the same word).", "When the game speeds up, there are 8 gloves."],
    } },
    instruction: { en: "FIND THE\nPAIRS!" },
    found: ["WARM!", "TOASTY!", "COSY!", "AHHH!"],
    nope: "BRRR!",
    win: "ALL WARM!",
  };
  const COLS = ["#ff5a6e", "#3d8bfd", "#ffd400", "#4dd36b"];

  // Snowy hills, pine trees, a cabin with a smoking chimney; a snowman and a sledge in the bottom corners
  const SNOWY = `<svg class="glv-bg" viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M-20 330 Q160 220 360 300 T760 280 T1020 300 V640 H-20 Z" fill="#dff2ff"/><g transform="translate(60 330) scale(1.1)"><rect x="-8" y="-20" width="16" height="22" fill="#8a5a2b"/><path d="M0 -130 L38 -76 H22 L50 -40 H30 L58 -8 H-58 L-30 -40 H-50 L-22 -76 H-38 Z" fill="#2e8b57"/><path d="M0 -130 L20 -101 Q8 -92 0 -100 Q-10 -92 -20 -101 Z" fill="#fff"/></g><g transform="translate(150 316) scale(0.8)"><rect x="-8" y="-20" width="16" height="22" fill="#8a5a2b"/><path d="M0 -130 L38 -76 H22 L50 -40 H30 L58 -8 H-58 L-30 -40 H-50 L-22 -76 H-38 Z" fill="#2e8b57"/><path d="M0 -130 L20 -101 Q8 -92 0 -100 Q-10 -92 -20 -101 Z" fill="#fff"/></g><g transform="translate(700 304) scale(0.8)"><rect x="-8" y="-20" width="16" height="22" fill="#8a5a2b"/><path d="M0 -130 L38 -76 H22 L50 -40 H30 L58 -8 H-58 L-30 -40 H-50 L-22 -76 H-38 Z" fill="#2e8b57"/><path d="M0 -130 L20 -101 Q8 -92 0 -100 Q-10 -92 -20 -101 Z" fill="#fff"/></g><g transform="translate(955 330) scale(1.15)"><rect x="-8" y="-20" width="16" height="22" fill="#8a5a2b"/><path d="M0 -130 L38 -76 H22 L50 -40 H30 L58 -8 H-58 L-30 -40 H-50 L-22 -76 H-38 Z" fill="#2e8b57"/><path d="M0 -130 L20 -101 Q8 -92 0 -100 Q-10 -92 -20 -101 Z" fill="#fff"/></g><g transform="translate(850 316)"><path d="M-54 0 V-56 H54 V0 Z" fill="#b5763a"/><path d="M24 -90 h18 v30 h-18 Z" fill="#a33"/><path d="M-70 -52 L0 -100 L70 -52 Z" fill="#fff"/><rect x="-36" y="-42" width="26" height="22" fill="#ffd76a"/><rect x="10" y="-40" width="26" height="40" fill="#6e4522"/></g><g transform="translate(330 300) scale(0.7)"><rect x="-8" y="-20" width="16" height="22" fill="#8a5a2b"/><path d="M0 -130 L38 -76 H22 L50 -40 H30 L58 -8 H-58 L-30 -40 H-50 L-22 -76 H-38 Z" fill="#2e8b57"/><path d="M0 -130 L20 -101 Q8 -92 0 -100 Q-10 -92 -20 -101 Z" fill="#fff"/></g><path d="M-20 400 Q240 320 520 370 T1020 360 V640 H-20 Z" fill="#fff"/><g transform="translate(66 604)"><path d="M-34 -52 l-26 -20 M34 -52 l24 -26" stroke="#7a4a1a" stroke-width="7"/><circle cy="-34" r="40" fill="#fff"/><circle cy="-96" r="28" fill="#fff"/><circle cx="-10" cy="-102" r="8" fill="#fff"/><circle cx="11" cy="-101" r="7" fill="#fff"/><circle cx="-8" cy="-101" r="4" fill="#111" stroke="none"/><circle cx="12" cy="-100" r="3.5" fill="#111" stroke="none"/><path d="M0 -92 l34 6 -34 6 Z" fill="#ff8a1f"/><path d="M-26 -118 H26 M-16 -118 V-146 H16 V-118 Z" fill="#26324a"/></g><g transform="translate(930 600)"><path d="M-56 -30 H50" stroke="#d9925a" stroke-width="14"/><path d="M-60 0 H48 Q72 0 66 -26 M-36 -28 V0 M26 -28 V0" fill="none" stroke="#e8173c" stroke-width="8"/></g></g></svg>`;

  const CSS = `
  .glv-bg { position:absolute; pointer-events:none; overflow:hidden; inset:0; width:100%; height:100%; }
  /* A snowy field (the teacher found the 2ﾃ・ grid too like the other flip games): the monster stands in the middle and
     the mittens lie scattered round it in a ring, at little tilts; snow falls */
  .glv-stage { background:radial-gradient(circle, #fff 0 2px, transparent 3px) 0 0 / 37px 41px, radial-gradient(circle, #fff 0 1.5px, transparent 2.5px) 13px 20px / 53px 47px,
    radial-gradient(ellipse 70% 30% at 50% 100%, #fff 0 99%, transparent 100%), linear-gradient(180deg, #a9dcff, #e6f6ff 60%, #fff); animation:glv-snow 6s linear infinite; }
  .glv-stage .fc-grid { display:block; left:0 !important; top:0 !important; width:100%; height:100%; }
  .glv-stage .glv-cell { position:absolute; margin:calc(var(--cz) / -2) 0 0 calc(var(--cz) / -2); }
  /* The many-handed monster (--mh), in the middle */
  .glv-mon { position:absolute; left:50%; top:50%; width:calc(var(--mh) * 1.6); height:var(--mh); transform:translate(-50%, -50%); z-index:1; }
  .glv-mon > * { position:absolute; box-sizing:border-box; }
  .glv-body { left:34%; right:34%; top:6%; bottom:0; background:#9c6bff; border:4px solid #111; border-radius:50% 50% 30% 30%; z-index:2; }
  .glv-eye { top:18%; width:16%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; z-index:3; overflow:hidden; }
  .glv-eye { width:11%; } .glv-eye.l { left:38%; } .glv-eye.r { right:38%; width:9%; top:21%; }
  .glv-eye i { position:absolute; left:28%; top:30%; width:46%; aspect-ratio:1; background:#111; border-radius:50%; animation:glv-roll 1.2s ease-in-out infinite alternate; }
  .glv-mouth { left:44%; right:44%; top:56%; height:14%; background:#5a0f1e; border:3px solid #111; border-radius:10% 10% 50% 50%; z-index:3; }
  .glv-mon.cold .glv-mouth { border-radius:4px; background:repeating-linear-gradient(90deg, #fff 0 4px, #111 4px 6px); height:9%; top:58%; }   /* chattering teeth */
  .glv-mon.cold { animation:glv-shiver .06s linear 12 alternate; }
  /* Arms with hands, fanned out each side; a hand is bare (pink) until a glove goes on */
  .glv-arm { left:50%; top:46%; width:46%; height:9%; transform-origin:0 50%; rotate:var(--a); z-index:1; }
  .glv-arm::before { content:""; position:absolute; left:0; right:26%; top:0; bottom:0; background:#9c6bff; border:3px solid #111; border-radius:99px; }
  .glv-hand { position:absolute; right:0; top:50%; width:var(--hw); box-sizing:border-box; aspect-ratio:1; transform:translateY(-50%); background:#ffc9a8; border:4px solid #111; border-radius:42% 50% 50% 42%; transition:background .3s; }
  .glv-hand::after { content:""; position:absolute; left:12%; top:-30%; width:32%; height:46%; box-sizing:border-box; background:inherit; border:4px solid #111; border-bottom:0; border-radius:50% 50% 0 0; }   /* thumb */
  .glv-arm.lf .glv-hand { transform:translateY(-50%) scaleY(-1); }   /* (thumbs up on both sides) */
  .glv-hand.on { background:var(--gc); } .glv-hand.on::before { content:""; position:absolute; left:-20%; top:-6%; bottom:-6%; width:30%; box-sizing:border-box; background:#fff; border:4px solid #111; border-radius:8px; }   /* a woolly cuff */
  .glv-arm { animation:glv-wave .7s ease-in-out infinite alternate; }
  /* A mitten lying face down (all alike), that flips over when open */
  .glv-cell { perspective:400px; }
  .glv-mit { position:absolute; inset:8% 14%; z-index:4; transition:transform .35s; transform-style:preserve-3d; }
  .glv-back { position:absolute; inset:0; border:4px solid #111; border-radius:40% 40% 18% 18%; backface-visibility:hidden;
    background:repeating-linear-gradient(45deg, #c38bff 0 10px, #a76ef0 10px 20px); }
  .glv-back::after { content:""; position:absolute; left:-24%; top:30%; width:34%; height:30%; background:#a76ef0; border:4px solid #111; border-radius:50%; }   /* thumb */
  .glv-cell.open .glv-mit, .glv-cell.matched .glv-mit, .glv-cell.hint .glv-mit { transform:rotateY(180deg); opacity:.25; }
  .glv-cell.matched .glv-mit { opacity:0; }
  /* The pairs of gloves you see first: a colour per pair, thumbs together; then they turn over (all alike) and scatter */
  .glv-pv { position:absolute; inset:8% 14%; } .glv-pv.l { transform:scaleX(-1); } .glv-pv .glv-back { background:var(--gc); } .glv-pv .glv-back::after { background:var(--gc); }
  .hid .glv-pv .glv-back { background:repeating-linear-gradient(45deg, #c38bff 0 10px, #a76ef0 10px 20px); } .hid .glv-pv .glv-back::after { background:#a76ef0; }
  .glv-stage .fc-pvpair { background:rgba(255,255,255,.85); }
  @keyframes glv-snow { to { background-position:0 41px, 13px 67px, 0 0, 0 0; } }
  @keyframes glv-roll { from { transform:translate(-25%, -15%); } to { transform:translate(25%, 15%); } }
  @keyframes glv-shiver { from { translate:-3px 0; } to { translate:3px 0; } }
  @keyframes glv-wave { from { rotate:calc(var(--a) - 6deg); } to { rotate:calc(var(--a) + 6deg); } }
  @media (prefers-reduced-motion: reduce) { .glv-eye i, .glv-mon.cold, .glv-arm, .glv-stage { animation:none !important; } }
  `;
  function injectCss() { if (document.getElementById("glv-css")) return; const s = document.createElement("style"); s.id = "glv-css"; s.textContent = CSS; document.head.appendChild(s); }

  registerMicrogame({
    id: "glove-hunt",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 24000,
    input: "tap",
    tutorial: true,

    start(ctx) {
      injectCss();
      const { tone, noise } = ctx.sfx;
      let mon = null, hands = [], gloved = 0;
      // One hand per glove (6, or 8 from 1.5×), fanned out round the body.
      const NH = (ctx.speed || 1) >= 1.5 ? 8 : 6;
      const ANG = [...Array(NH)].map((_, k) => -192 + (204 * k) / (NH - 1));
      const api = window.FlipCards.start(ctx, {
        cls: "glv",
        text: TEXT,
        scene: (stage) => {
          mon = document.createElement("div");
          mon.className = "glv-mon"; mon.style.setProperty("--hw", NH === 8 ? "32%" : "40%"); // (big hands: you, 2026-12-29)
          mon.innerHTML = ANG.map((a) => `<div class="glv-arm${a < -90 ? " lf" : ""}" style="--a:${a.toFixed(0)}deg"><div class="glv-hand"></div></div>`).join("") +
            '<div class="glv-body"></div><div class="glv-eye l"><i></i></div><div class="glv-eye r"><i></i></div><div class="glv-mouth"></div>';
          stage.insertAdjacentHTML("afterbegin", SNOWY);
          stage.appendChild(mon);
          hands = [...mon.querySelectorAll(".glv-hand")];
          // (pairs fill in from the outside in: left and right hands together)
          const order = [];
          for (let k = 0; k < NH / 2; k++) order.push(k, NH - 1 - k);
          hands = order.map((k) => hands[k]);
        },
        preview: true, pvBack: (k, j) => `<div class="glv-pv ${j ? "r" : "l"}" style="--gc:${COLS[k % COLS.length]}"><div class="glv-back"></div></div>`,
        cell: () => '<div class="glv-mit"><div class="glv-back"></div></div>',
        onOpen: () => tone(700, 0.05, "triangle", 0.05),
        onMatch: (a, b, api) => {
          // The pair flies up onto two bare hands.
          const col = COLS[(gloved / 2) % COLS.length];
          [a, b].forEach((c, k) => {
            const h = hands[gloved + k];
            if (!h) return;
            const m = api.centre(c), hr = h.getBoundingClientRect(), sr = api.stage.getBoundingClientRect();
            const g = document.createElement("div");
            g.className = "fc-pop"; g.textContent = "🧤"; g.style.fontSize = `${Math.round(hr.width * 1.1)}px`; g.style.left = `${m.x}px`; g.style.top = `${m.y}px`;
            api.fx.appendChild(g);
            g.animate([{ transform: "translate(-50%, -50%)" }, { transform: `translate(calc(-50% + ${hr.left - sr.left + hr.width / 2 - m.x}px), calc(-50% + ${hr.top - sr.top + hr.height / 2 - m.y}px)) scale(.9)` }],
              { duration: 500, easing: "ease-in", fill: "forwards" });
            ctx.later(() => { g.remove(); h.style.setProperty("--gc", col); h.classList.add("on"); }, 500);
          });
          gloved += 2;
          ctx.later(() => tone(523, 0.12, "triangle", 0.08), 500);
        },
        onMiss: () => {
          mon.classList.remove("cold"); void mon.offsetWidth; mon.classList.add("cold");
          noise(0.6, "bandpass", 3000, 2000, 0.12);   // teeth chattering
          ctx.later(() => mon.classList.remove("cold"), 800);
        },
        onWin: () => { [523, 659, 784, 1047].forEach((f, k) => tone(f, 0.12, "triangle", 0.1, 0.4 + k * 0.08)); },
      });
      // The ring: mittens round the monster on an ellipse, each at a little tilt (never more than 10ﾂｰ: b/d/p/q).
      const tilt = api.cells.map(() => (Math.random() - 0.5) * 20);
      function ring() {
        const st = api.stage, W = st.clientWidth, H = st.clientHeight, n = api.cells.length;
        const rx = W * 0.39, ry = H * 0.36;
        const cz = Math.max(56, Math.min((2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2)) / n * 0.72, H * 0.25, W * 0.2, 150));
        st.style.setProperty("--cz", `${cz}px`);
        st.style.setProperty("--mh", `${Math.round(Math.min(H * 0.42, W * 0.34))}px`);
        api.cells.forEach((c, k) => {
          const a = (-Math.PI / 2) + (2 * Math.PI * (k + 0.5)) / n;
          c.el.style.left = `${W / 2 + Math.cos(a) * rx}px`; c.el.style.top = `${H / 2 + Math.sin(a) * ry}px`;
          c.el.style.rotate = `${tilt[k].toFixed(1)}deg`;
          c.el.querySelector(".fc-face").style.fontSize = `${c.h.kind === "pic" ? cz * 0.36 : Math.min(cz * 0.32, (cz * 0.86) / ([...c.h.text].length * 0.62))}px`;
        });
      }
      ring();
      const ro = new ResizeObserver(() => ring());
      ro.observe(api.stage);
      return () => { ro.disconnect(); api.cleanup(); };
    },
  });
})();
