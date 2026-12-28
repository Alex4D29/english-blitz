// SNAKE SNACK — a silly snake slithers round a garden by itself (any direction, not just up/down/left/right).
// Touch or drag where it should go and it turns towards your finger. Two snacks lie about, each with an
// answer; the card shows the target (`choiceSteps`, a new target each snack). The right snack: GULP, the
// snake grows longer, a beat, a new target and two new snacks. A wrong snack (BLEH!) or biting your own
// tail (OUCH!) is a ✕; the second ✕ and a giant eagle swoops down and carries the snake away. 5 snacks:
// the snake gets super long and spins round and round really fast.
(function () {
  const TEXT = {
    name: { en: "Snake Snack" },
    icon: "🐍",
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card."],
        ["👆", "Touch where the snake should go. It slithers to your finger."],
        ["🐍", "Eat the snack that matches the card. The snake grows longer! Eat 5."],
      ],
      tips: [
        "Don't bite your own tail!",
        "A wrong snack or a bite is a ✕. Two ✕ and the eagle gets the snake!",
        "Tap the card to hear it again.",
      ],
    } }),
    instruction: { en: "FEED THE SNAKE!" },
    yum: ["GULP!", "YUM!", "SLURP!", "MUNCH!", "BURP!"], bleh: "BLEH!", ouch: "OUCH!", win: "SUPER SNAKE!", eagle: "BYE BYE!",
  };
  const NEED = 5, MISSES = 2, BEAT_MS = 800;
  const bed = (x, y, f) => `<g transform="translate(${x} ${y}) scale(${f} 1)"><path d="M-10 -10 H168 Q176 44 124 58 Q92 108 38 104 Q30 150 -10 150 Z" fill="#a87a4c"/>${[[24, 24, "#ff7ac0"], [66, 26, "#ffd400"], [108, 20, "#ff6b5a"], [28, 68, "#fff"], [72, 62, "#c77dff"], [16, 110, "#ffd400"], [142, 18, "#fff"]].map(([a, b, c]) => `<g transform="translate(${a} ${b})" stroke-width="3"><g fill="${c}"><circle cy="-10" r="8"/><circle cx="10" cy="-2" r="8"/><circle cx="6" cy="9" r="8"/><circle cx="-6" cy="9" r="8"/><circle cx="-10" cy="-2" r="8"/></g><circle r="6" fill="#ffb000"/></g>`).join("")}</g>`;
  const GARDEN = `<svg class="snk-garden" viewBox="0 0 900 620" preserveAspectRatio="none" aria-hidden="true"><path d="M430 -10 Q400 130 470 250 T440 630 H540 Q580 470 560 330 T530 -10 Z" fill="#e6d3a0" opacity=".75"/><g fill="#cdb67d" opacity=".8"><ellipse cx="486" cy="60" rx="32" ry="17"/><ellipse cx="478" cy="160" rx="30" ry="16"/><ellipse cx="520" cy="262" rx="32" ry="17"/><ellipse cx="514" cy="372" rx="31" ry="17"/><ellipse cx="500" cy="480" rx="32" ry="17"/><ellipse cx="490" cy="580" rx="32" ry="17"/></g>
    <g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${bed(0, 0, 1)}${bed(900, 0, -1)}
    <path d="M-10 500 Q80 470 140 520 Q190 570 160 630 H-10 Z" fill="#7fd0f0"/><path d="M24 556 h44 M70 590 h50" stroke="#fff" fill="none"/><path d="M96 540 a20 13 0 1 0 22 -8 l-8 11 Z" fill="#46c25c"/>
    <path d="M740 630 L770 506 L910 490 V630 Z" fill="#fff"/><path d="M763 534 L910 520 M755 566 L910 556 M748 598 L910 592 M806 502 L784 630 M842 498 L832 630 M878 494 L876 630" stroke="#ff7a8a" stroke-width="9"/><path d="M740 630 L770 506 L910 490" fill="none"/><path d="M814 588 Q814 552 846 552 Q880 552 880 588 Z" fill="#c98a45"/><path d="M822 560 Q846 520 872 560" fill="none"/></g></svg>`;
  const CSS = `
  .snk-garden { position:absolute; inset:0; width:100%; height:100%; opacity:.8; pointer-events:none; }
  .snk { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding:4px 0 6px; }
  .snk-top { flex:none; display:flex; align-items:center; gap:12px; min-height:60px; }
  .snk-card { min-width:84px; padding:2px 14px; background:#fff; color:#111; border:5px solid #111; border-radius:14px; box-shadow:0 5px 0 #111; font-size:40px; line-height:1.2; text-align:center; cursor:pointer; white-space:nowrap; touch-action:manipulation; }
  .snk-card.next { animation:snk-next .45s cubic-bezier(.2,1.8,.4,1); }
  .snk-pips { display:flex; flex-direction:column; gap:4px; }
  .snk-row2 { display:flex; gap:5px; }
  .snk-pip { width:22px; height:22px; border:3px solid #111; border-radius:50%; background:#fff; font-size:12px; line-height:1; display:flex; align-items:center; justify-content:center; }
  .snk-pip.on { background:#7ddc3a; } .snk-pip.on::after { content:"🐍"; }
  .snk-pip.miss { background:#444; } .snk-pip.miss::after { content:"✕"; color:#fff; font-weight:900; }
  .snk-scene { position:relative; flex:1; min-height:0; width:100%; max-width:900px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111; touch-action:none;
    background:radial-gradient(circle at 20% 30%, rgba(255,255,255,.18) 0 6%, transparent 6.5%), radial-gradient(circle at 75% 70%, rgba(255,255,255,.14) 0 8%, transparent 8.5%),
      repeating-linear-gradient(45deg, #8fdc5a 0 34px, #84d250 34px 68px); }
  .snk-scene.shake { animation:snk-shake .35s linear; }
  .snk-deco { position:absolute; font-size:28px; opacity:.55; pointer-events:none; }
  .snk-svg { position:absolute; left:0; top:0; pointer-events:none; z-index:3; overflow:visible; }
  .snk-svg path { fill:none; stroke-linecap:round; stroke-linejoin:round; }
  .snk-svg .ol { stroke:#111; } .snk-svg .bd { stroke:#3fbf3f; } .snk-svg .st { stroke:#ffd84a; }
  .snk-scene.hurt .snk-svg, .snk-scene.hurt .snk-head { animation:snk-blink .16s linear infinite; }
  .snk-scene.sick .snk-svg .bd, .snk-scene.sick .snk-head .sk { stroke:#9aa83a; background:#9aa83a; }
  .snk-scene.party .snk-svg .bd { animation:snk-rainbow .5s linear infinite; }
  /* the head: placed with a transform on .snk-head; it turns on the inner .rot layer */
  .snk-head { position:absolute; left:0; top:0; width:var(--hz); height:var(--hz); margin:calc(var(--hz) * -.5) 0 0 calc(var(--hz) * -.5); z-index:5; pointer-events:none; }
  .snk-head .rot { position:absolute; inset:0; }
  .snk-head .sk { position:absolute; left:4%; right:0; top:14%; bottom:14%; background:#3fbf3f; border:5px solid #111; border-radius:44% 56% 56% 44% / 50%; }
  .snk-head .tongue { position:absolute; left:88%; top:47%; width:34%; height:7%; background:#e8204a; border:2px solid #111; border-radius:3px; transform-origin:0 50%; animation:snk-tongue .6s steps(1) infinite; }
  .snk-head .tongue::after { content:""; position:absolute; right:-14%; top:-60%; width:30%; height:220%; border:4px solid #e8204a; border-left:none; border-radius:0 50% 50% 0; }
  .snk-head .eye { position:absolute; width:34%; aspect-ratio:1; background:#fff; border:4px solid #111; border-radius:50%; z-index:2; }
  .snk-head .eye.l { left:30%; top:-6%; } .snk-head .eye.r { left:56%; top:2%; width:27%; }
  .snk-head .eye i { position:absolute; left:30%; top:28%; width:46%; aspect-ratio:1; background:#111; border-radius:50%; animation:snk-goggle 1.1s ease-in-out infinite; }
  .snk-head .eye.r i { animation-delay:-.4s; }
  .snk-head .mouth { position:absolute; left:52%; top:56%; width:42%; height:16%; background:#5a0f1e; border:4px solid #111; border-radius:0 0 99px 99px; z-index:2; transition:height .1s; }
  .snk-head .cheek { position:absolute; left:40%; top:54%; width:14%; height:10%; background:#ff8fb1; border-radius:50%; z-index:2; }
  .snk-head.yum .mouth { height:30%; } .snk-head.yum .tongue, .snk-head.scared .tongue, .snk-head.sad .tongue { display:none; }
  .snk-head.scared .mouth, .snk-head.sad .mouth { left:62%; width:22%; height:22%; border-radius:50%; }
  .snk-head.scared .eye i { left:38%; top:38%; width:24%; animation:none; }
  .snk-head.dizzy .eye i { animation:snk-dizzy .35s linear infinite; }
  .snk-food { position:absolute; width:var(--fw); height:var(--fh); margin:calc(var(--fh) * -.5) 0 0 calc(var(--fw) * -.5); z-index:2; pointer-events:none; }
  .snk-food .pl { position:absolute; inset:0; background:#fff; border:5px solid #111; border-radius:999px; box-shadow:0 5px 0 rgba(0,0,0,.35);
    display:flex; align-items:center; justify-content:center; font-size:calc(var(--fh) * .5); line-height:1; color:#111; white-space:nowrap; animation:snk-in .35s cubic-bezier(.2,1.6,.4,1) both; }
  .snk-food .pl::before { content:""; position:absolute; inset:5px; border:3px dashed #ffb020; border-radius:999px; }
  .snk-food.right .pl { box-shadow:0 0 0 6px #fff, 0 0 0 12px #00b86b; }
  .snk-food.dim { opacity:.4; }
  .snk-eagle { position:absolute; left:0; top:0; width:var(--ez); height:var(--ez); margin:calc(var(--ez) * -.5) 0 0 calc(var(--ez) * -.5); z-index:7; pointer-events:none; display:none; }
  .snk-eagle.on { display:block; }
  .snk-eagle .wing { position:absolute; top:12%; width:58%; height:34%; background:#6b3f1d; border:5px solid #111; border-radius:50% 50% 40% 40%; animation:snk-flap .22s ease-in-out infinite alternate; }
  .snk-eagle .wing.l { right:62%; transform-origin:100% 60%; border-radius:90% 10% 40% 60%; }
  .snk-eagle .wing.r { left:62%; transform-origin:0 60%; border-radius:10% 90% 60% 40%; animation-name:snk-flap-r; }
  .snk-eagle .wing::after { content:""; position:absolute; left:8%; right:8%; bottom:-18%; height:40%; background:repeating-linear-gradient(90deg, #4a2a12 0 14%, transparent 14% 20%); border-radius:0 0 50% 50%; }
  .snk-eagle .body { position:absolute; left:26%; right:26%; top:24%; bottom:16%; background:#7a4a22; border:5px solid #111; border-radius:50% 50% 45% 45%; }
  .snk-eagle .head { position:absolute; left:24%; right:24%; top:0; height:40%; background:#fff; border:5px solid #111; border-radius:50%; z-index:2; }
  .snk-eagle .eye { position:absolute; top:16%; width:34%; aspect-ratio:1; background:#fff; border:4px solid #111; border-radius:50%; z-index:3; }
  .snk-eagle .eye.l { left:12%; } .snk-eagle .eye.r { left:52%; width:28%; top:20%; }
  .snk-eagle .eye i { position:absolute; left:30%; top:40%; width:44%; aspect-ratio:1; background:#111; border-radius:50%; }
  .snk-eagle .brow { position:absolute; top:6%; width:36%; height:9%; background:#111; border-radius:4px; z-index:4; }
  .snk-eagle .brow.l { left:10%; transform:rotate(16deg); } .snk-eagle .brow.r { left:52%; transform:rotate(-16deg); }
  .snk-eagle .beak { position:absolute; left:34%; top:52%; width:32%; height:44%; background:#ffc21a; border:4px solid #111; border-radius:20% 20% 60% 60% / 20% 20% 90% 90%; z-index:3; }
  .snk-eagle .leg { position:absolute; top:80%; width:8%; height:16%; background:#ffc21a; border:3px solid #111; border-radius:3px; }
  .snk-eagle .leg.l { left:40%; } .snk-eagle .leg.r { left:52%; }
  .snk-eagle .leg::after { content:""; position:absolute; left:-70%; bottom:-30%; width:240%; height:40%; border:4px solid #111; border-top:none; border-radius:0 0 60% 60%; }
  .snk-fx { position:absolute; inset:0; pointer-events:none; z-index:9; }
  .snk-word { position:absolute; transform:translate(-50%, -50%) rotate(-8deg); font-size:2.3rem; color:#ffd400; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:snk-word 1s ease-out forwards; }
  .snk-word.bad { color:#ff4d6d; }
  @keyframes snk-next { 0% { transform:scale(.4); } 60% { transform:scale(1.25); } 100% { transform:none; } }
  @keyframes snk-in { from { transform:scale(.2); opacity:0; } }
  @keyframes snk-goggle { 0%, 100% { transform:translate(-16%, 0); } 50% { transform:translate(16%, -12%); } }
  @keyframes snk-dizzy { from { transform:rotate(0deg) translate(30%) ; } to { transform:rotate(360deg) translate(30%); } }
  @keyframes snk-tongue { 0%, 60% { transform:scaleX(0); } 70%, 90% { transform:scaleX(1); } }
  @keyframes snk-blink { 50% { opacity:.25; } }
  @keyframes snk-rainbow { from { stroke:#ff4d6d; } 25% { stroke:#ffb020; } 50% { stroke:#3fbf3f; } 75% { stroke:#3f8cff; } to { stroke:#ff4d6d; } }
  @keyframes snk-flap { from { transform:rotate(-30deg); } to { transform:rotate(22deg); } }
  @keyframes snk-flap-r { from { transform:rotate(30deg); } to { transform:rotate(-22deg); } }
  @keyframes snk-shake { 20% { transform:translate(-7px, 3px); } 40% { transform:translate(6px, -3px); } 60% { transform:translate(-5px, 2px); } 80% { transform:translate(4px, -2px); } }
  @keyframes snk-word { from { opacity:1; transform:translate(-50%, -50%) rotate(-8deg) scale(.5); } 25% { transform:translate(-50%, -60%) rotate(-8deg) scale(1.15); }
    75% { opacity:1; } to { opacity:0; transform:translate(-50%, -130%) rotate(-8deg); } }
  @media (prefers-reduced-motion: reduce) { .snk-word, .snk-food .pl, .snk-scene.shake, .snk-head .eye i, .snk-card.next, .snk-eagle .wing, .snk-scene.hurt .snk-svg, .snk-scene.hurt .snk-head { animation:none !important; } }
  `;
  function injectCss() {
    if (document.getElementById("snk-css")) return;
    const s = document.createElement("style"); s.id = "snk-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  const SVGNS = "http://www.w3.org/2000/svg";

  registerMicrogame({
    id: "snake-snack",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 26000,       // 5 snacks (the beats between them don't count)
    hardBonusMs: -2000,    // 2 s LESS on HARD (you found HARD a little easy): 8.4 s
    input: "drag",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      const { tone, sweep, noise } = ctx.sfx;
      // HARD was a little easy: from 1.75× the snake speeds up extra (about 1.45× more at 2.5×) (3 snacks was too cluttered, so always 2)
      const pace = (0.6 + 0.4 * speed) * (1 + Math.max(0, speed - 1.75) * 0.6);
      const N = 2;
      const S = ctx.choiceSteps(NEED, N, { lowercase: true });
      let C = S[0];

      // ---------- DOM ----------
      const wrap = document.createElement("div");
      wrap.className = "snk";
      const top = document.createElement("div");
      top.className = "snk-top";
      const card = document.createElement("div");
      card.className = "snk-card";
      const pips = document.createElement("div");
      pips.className = "snk-pips";
      pips.innerHTML = `<div class="snk-row2 hits">${'<span class="snk-pip"></span>'.repeat(NEED)}</div><div class="snk-row2 misses">${'<span class="snk-pip"></span>'.repeat(MISSES)}</div>`;
      top.append(card, pips);
      const scene = document.createElement("div");
      scene.className = "snk-scene";
      scene.innerHTML = GARDEN;
      ["🍄", "🌷", "🌱"].forEach((d, i) => {
        const e = document.createElement("div");
        e.className = "snk-deco"; e.textContent = d;
        e.style.left = `${[24, 34, 74][i]}%`; e.style.top = `${[38, 82, 44][i]}%`;
        scene.appendChild(e);
      });
      const svg = document.createElementNS(SVGNS, "svg");
      svg.setAttribute("class", "snk-svg");
      const mk = (cls) => { const p = document.createElementNS(SVGNS, "path"); p.setAttribute("class", cls); svg.appendChild(p); return p; };
      const pOl = mk("ol"), pBd = mk("bd"), pSt = mk("st");
      const head = document.createElement("div");
      head.className = "snk-head";
      head.innerHTML = '<div class="rot"><div class="tongue"></div><div class="sk"></div><div class="cheek"></div><div class="mouth"></div><div class="eye l"><i></i></div><div class="eye r"><i></i></div></div>';
      const rot = head.firstChild;
      const eagle = document.createElement("div");
      eagle.className = "snk-eagle";
      eagle.innerHTML = '<div class="wing l"></div><div class="wing r"></div><div class="body"></div><div class="leg l"></div><div class="leg r"></div>' +
        '<div class="head"><div class="eye l"><i></i></div><div class="eye r"><i></i></div><div class="brow l"></div><div class="brow r"></div><div class="beak"></div></div>';
      const fx = document.createElement("div");
      fx.className = "snk-fx";
      scene.append(svg, head, eagle, fx);
      wrap.append(top, scene);
      ctx.root.appendChild(wrap);

      // ---------- Sizes (all from the smaller side of the garden) ----------
      let W = 0, H = 0, M = 300, BW = 20, HZ = 40, FZ = 70, TURN_R = 25, V = 100;
      function layout() {
        W = scene.clientWidth; H = scene.clientHeight; M = Math.max(200, Math.min(W, H));
        BW = Math.max(20, M * 0.066);                 // body width
        HZ = BW * 2.6;                                 // head box (big and silly)
        FZ = Math.max(58, Math.min(M * 0.17, 118));    // snack size
        TURN_R = Math.max(BW * 1.3, M * 0.075);         // turning circle (wide enough that a U-turn misses the body)
        V = M * 0.3 * pace * (ctx.demo ? 1.3 : 1);       // px per second
        scene.style.setProperty("--hz", `${HZ}px`);
        scene.style.setProperty("--fz", `${FZ}px`);
        scene.style.setProperty("--ez", `${Math.max(150, M * 0.6)}px`);
        svg.setAttribute("width", W); svg.setAttribute("height", H);
        pOl.setAttribute("stroke-width", BW + 10); pBd.setAttribute("stroke-width", BW);
        pSt.setAttribute("stroke-width", BW * 0.34); pSt.setAttribute("stroke-dasharray", `${BW * 0.5} ${BW * 0.9}`);
      }
      layout();
      const ro = new ResizeObserver(() => { layout(); clampAll(); });
      ro.observe(scene);

      // ---------- The snake: the head leaves a trail of points, the body is the last `len` px of it ----------
      let hx = W * 0.22, hy = H * 0.5, ang = 0;
      let len = M * 0.4, lenGoal = len;
      const trail = [];  // [{x, y}], newest last
      for (let i = 30; i >= 0; i--) trail.push({ x: hx - (len * i) / 30, y: hy });
      function clampAll() {
        hx = Math.max(HZ * 0.4, Math.min(W - HZ * 0.4, hx)); hy = Math.max(HZ * 0.4, Math.min(H - HZ * 0.4, hy));
        foods.forEach((f) => { f.x = Math.max(f.w / 2 + 4, Math.min(W - f.w / 2 - 4, f.x)); f.y = Math.max(f.h / 2 + 4, Math.min(H - f.h / 2 - 4, f.y)); placeFood(f); });
      }
      function drawSnake() {
        // walk the trail back from the head until `len`, trimming the rest
        let d = 0, i = trail.length - 1, cut = 0;
        let pts = `M${hx.toFixed(1)} ${hy.toFixed(1)}`;
        for (; i > 0; i--) {
          const a = trail[i], b = trail[i - 1];
          const seg = Math.hypot(a.x - b.x, a.y - b.y);
          if (d + seg >= len) {
            const k = (len - d) / (seg || 1);
            pts += ` L${(a.x + (b.x - a.x) * k).toFixed(1)} ${(a.y + (b.y - a.y) * k).toFixed(1)}`;
            cut = i - 1;
            break;
          }
          d += seg;
          pts += ` L${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
        }
        if (cut > 40) trail.splice(0, cut - 20);
        pOl.setAttribute("d", pts); pBd.setAttribute("d", pts); pSt.setAttribute("d", pts);
        head.style.transform = `translate(${hx}px, ${hy}px)`;
        const flip = Math.cos(ang) < 0 ? -1 : 1;  // keep the face the right way up when going left
        rot.style.transform = `rotate(${ang}rad) scaleY(${flip})`;
      }
      // Bit your own tail? Only body further back than a U-turn counts.
      function bitTail() {
        const grace = Math.PI * TURN_R + BW * 2;
        let d = 0;
        for (let i = trail.length - 1; i > 0; i--) {
          const a = trail[i], b = trail[i - 1];
          d += Math.hypot(a.x - b.x, a.y - b.y);
          if (d > len) return false;
          if (d > grace && Math.hypot(b.x - hx, b.y - hy) < BW * 0.9) return true;
        }
        return false;
      }
      function bodyNear(x, y, r) {
        let d = 0;
        for (let i = trail.length - 1; i > 0; i--) {
          const a = trail[i], b = trail[i - 1];
          d += Math.hypot(a.x - b.x, a.y - b.y);
          if (d > len) break;
          if (Math.hypot(b.x - x, b.y - y) < r) return true;
        }
        return Math.hypot(hx - x, hy - y) < r;
      }

      // ---------- Snacks: 2 (3 from 2×), one right ----------
      let foods = [];
      function placeFood(f) { f.el.style.left = `${f.x}px`; f.el.style.top = `${f.y}px`; }
      function deal() {
        foods.forEach((f) => f.el.remove());
        const order = ctx.shuffle(C.row.slice());
        const spots = [];
        // words: both snacks become the same wide pill, so a long word gets room (and neither stands out)
        const maxLen = Math.max(...order.map((o) => (o.kind === "pic" ? 1 : o.text.length)));
        const fw = maxLen > 2 ? Math.min(FZ * 2.6, W * 0.45, FZ * (0.32 * maxLen + 0.45)) : FZ, fh = maxLen > 2 ? FZ * 0.8 : FZ;
        foods = order.map((o) => {
          let best = null, bestScore = -1;
          for (let t = 0; t < 40; t++) {
            const x = fw / 2 + 8 + Math.random() * (W - fw - 16), y = fh / 2 + 8 + Math.random() * (H - fh - 16);
            const ahead = { x: hx + Math.cos(ang) * M * 0.15, y: hy + Math.sin(ang) * M * 0.15 };
            let score = Math.min(Math.hypot(x - ahead.x, y - ahead.y) / (M * 0.35), 1.5);
            spots.forEach((s) => { score = Math.min(score, Math.hypot(x - s.x, y - s.y) / (fw * 0.6 + FZ * 1.2)); });
            if (bodyNear(x, y, fw / 2 + BW)) score *= 0.2;
            if (score > bestScore) { bestScore = score; best = { x, y }; }
            if (score >= 1) break;
          }
          spots.push(best);
          const el = document.createElement("div");
          el.className = "snk-food";
          el.innerHTML = '<div class="pl"></div>';
          const pl = el.firstChild;
          pl.textContent = o.text;
          el.style.setProperty("--fw", `${fw}px`); el.style.setProperty("--fh", `${fh}px`);
          scene.insertBefore(el, svg);
          if (o.kind !== "pic" && o.text.length > 1) {   // shrink the word until it fits inside the dashed line
            let size = fh * 0.46;
            pl.style.fontSize = `${size}px`;
            const span = document.createElement("span");
            span.textContent = o.text; pl.textContent = ""; pl.appendChild(span);
            while (size > 14 && span.offsetWidth > fw - 30) { size -= 2; pl.style.fontSize = `${size}px`; }
          }
          const f = { o, el, x: best.x, y: best.y, w: fw, h: fh };
          placeFood(f);
          return f;
        });
      }
      function showCard(anim) {
        card.textContent = C.cardText;
        card.style.fontSize = C.cardText.length > 2 ? `${Math.max(22, Math.min(40, 170 / C.cardText.length))}px` : "";
        if (anim) { card.classList.remove("next"); void card.offsetWidth; card.classList.add("next"); }
      }

      // ---------- Steering: touch / drag sets where to go ----------
      let goal = null, holding = false, pointerId = null;
      function local(e) { const r = scene.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
      scene.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        if (done) return;
        pointerId = e.pointerId; holding = true; goal = local(e);
        try { scene.setPointerCapture(e.pointerId); } catch (_) { /* demo pointers can't be captured */ }
      });
      scene.addEventListener("pointermove", (e) => { if (holding && e.pointerId === pointerId) goal = local(e); });
      const up = (e) => { if (e.pointerId === pointerId) holding = false; };
      scene.addEventListener("pointerup", up);
      scene.addEventListener("pointercancel", up);
      let keyTurn = 0;
      function onKey(e) {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); keyTurn = e.key === "ArrowLeft" ? -1 : 1; goal = null; }
        else if (e.key === " ") { e.preventDefault(); if (!done) ctx.say(C.prompt); }
      }
      function onKeyUp(e) { if (e.key === "ArrowLeft" || e.key === "ArrowRight") keyTurn = 0; }
      document.addEventListener("keydown", onKey);
      document.addEventListener("keyup", onKeyUp);

      // ---------- The loop ----------
      let step = 0, misses = 0, done = false, frozenUntil = 0, hurtUntil = 0, startAt = 0, last = 0, mode = "play";
      let spin = null, carry = null;
      const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
      function frame(now) {
        if (!last) last = now;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (mode === "play") play(now, dt);
        else if (mode === "spin") spinStep(dt);
        else if (mode === "eagle") eagleStep(now);
        len += (lenGoal - len) * Math.min(1, dt * 6);
        drawSnake();
        if (mode !== "gone") ctx.raf(frame);
      }
      function play(now, dt) {
        if (now < startAt || now < frozenUntil || done) return;
        const w = V / TURN_R;   // max turn rate
        let turn = keyTurn * w;
        if (goal) {
          const dx = goal.x - hx, dy = goal.y - hy, dist = Math.hypot(dx, dy);
          const err = angDiff(Math.atan2(dy, dx), ang);
          const inCircle = dist < TURN_R * 2 && Math.abs(err) > 1;   // it can't turn that tight: go straight and come round again
          if (dist < TURN_R * 0.6) { if (!holding) goal = null; }
          else if (!inCircle) turn = Math.max(-w, Math.min(w, err * 8));
        }
        // walls: turn away before you reach one, the way that's already closest
        const m = TURN_R * 1.15 + HZ * 0.4;
        const cx = Math.cos(ang), cy = Math.sin(ang);
        let push = null;
        if (hx < m && cx < 0) push = { nx: 1, ny: 0 }; else if (hx > W - m && cx > 0) push = { nx: -1, ny: 0 };
        if (hy < m && cy < 0) push = { nx: push ? push.nx : 0, ny: 1 }; else if (hy > H - m && cy > 0) push = { nx: push ? push.nx : 0, ny: -1 };
        if (push) {
          const want = Math.atan2(push.ny, push.nx);
          // turn toward running along the wall: whichever side the head is already leaning
          const e = angDiff(want, ang);
          turn = (Math.abs(e) > Math.PI / 2 - 0.05 ? Math.sign(e) || 1 : Math.sign(e)) * w;
        }
        ang += turn * dt;
        hx += Math.cos(ang) * V * dt; hy += Math.sin(ang) * V * dt;
        hx = Math.max(HZ * 0.4, Math.min(W - HZ * 0.4, hx)); hy = Math.max(HZ * 0.4, Math.min(H - HZ * 0.4, hy));
        trail.push({ x: hx, y: hy });
        // eat?
        for (const f of foods) {
          if (Math.hypot((f.x - hx) / (f.w / 2 + HZ * 0.3), (f.y - hy) / (f.h / 2 + HZ * 0.3)) < 1) { eat(f); return; }
        }
        if (now > hurtUntil && !ctx.demo && bitTail()) ouch();
      }

      // ---------- Eating ----------
      function eat(f) {
        foods = foods.filter((x) => x !== f);
        if (f.o.kind === "pic") ctx.say(f.o.spoken);
        if (f.o.right) yummy(f); else bleh(f);
      }
      function yummy(f) {
        head.classList.add("yum");
        f.el.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${hx - f.x}px, ${hy - f.y}px) scale(.15)`, opacity: 0.3 }], { duration: 220, easing: "ease-in", fill: "forwards" });
        ctx.later(() => f.el.remove(), 230);
        tone(180, 0.08, "square", 0.1); tone(140, 0.1, "square", 0.1, 0.1); sweep(300, 900, 0.18, "triangle", 0.08, 0.12);
        if (step < NEED - 1) word(TEXT.yum[step % TEXT.yum.length], false, hx, hy);
        ctx.confetti(fx, hx, hy, { count: 24 });
        pips.querySelector(".hits").children[step].classList.add("on");
        step++;
        lenGoal += M * 0.13;
        foods.forEach((o) => { o.el.style.transition = "opacity .25s"; o.el.style.opacity = "0"; });
        ctx.later(() => head.classList.remove("yum"), 450);
        if (step >= NEED) { winSpin(); return; }
        frozenUntil = performance.now() + 650;
        ctx.pauseTimer(BEAT_MS);
        ctx.later(() => {
          if (done) return;
          C = S[step];
          showCard(true);
          tone(98, 0.08, "square", 0.1); tone(98, 0.08, "square", 0.1, 0.16);
          ctx.later(() => { if (!done) ctx.say(C.prompt); }, 150);
          deal();
        }, 500);
      }
      function bleh(f) {
        scene.classList.add("sick");
        head.classList.add("dizzy");
        // spat out: the snack flies off
        const a = ang + Math.PI + (Math.random() - 0.5);
        f.el.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${Math.cos(a) * M * 0.5}px, ${Math.sin(a) * M * 0.5}px) rotate(540deg) scale(.4)`, opacity: 0 }], { duration: 600, easing: "ease-out", fill: "forwards" });
        ctx.later(() => f.el.remove(), 620);
        noise(0.25, "bandpass", 600, 200, 0.25); sweep(400, 120, 0.35, "sawtooth", 0.1);
        word(TEXT.bleh, true, hx, hy);
        frozenUntil = performance.now() + 700;
        miss(() => {
          ctx.later(() => { scene.classList.remove("sick"); head.classList.remove("dizzy"); if (!done) deal(); }, 700);
        });
      }
      function ouch() {
        hurtUntil = performance.now() + 1700;
        scene.classList.add("hurt", "shake");
        ctx.later(() => scene.classList.remove("shake"), 380);
        ctx.later(() => scene.classList.remove("hurt"), 1600);
        tone(220, 0.12, "square", 0.12); sweep(600, 150, 0.3, "sawtooth", 0.1);
        word(TEXT.ouch, true, hx, hy);
        miss(() => {});
      }
      function miss(then) {
        misses++;
        pips.querySelector(".misses").children[misses - 1].classList.add("miss");
        if (misses >= MISSES) { done = true; ctx.lose(); ctx.say(C.answer); showRight(); eagleGrab(); return; }
        then();
      }
      function showRight() { foods.forEach((f) => f.el.classList.add(f.o.right ? "right" : "dim")); }

      // ---------- Win: super long, spinning round and round ----------
      function winSpin() {
        done = true;
        mode = "spin";
        scene.classList.add("party");
        const cx = W / 2, cy = H / 2;
        spin = { cx, cy, r: Math.hypot(hx - cx, hy - cy), th: Math.atan2(hy - cy, hx - cx), w: 3, rGoal: Math.min(W, H) * 0.3 };
        lenGoal = Math.max(lenGoal, M * 3.2);
        [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.12, "triangle", 0.1, i * 0.08));
        sweep(200, 1600, 1.2, "triangle", 0.06, 0.2);
        word(TEXT.win, false, W / 2, H * 0.3);
        ctx.confetti(fx, W / 2, H / 2, { count: 100 });
        ctx.say(C.answer);
        ctx.win();
      }
      function spinStep(dt) {
        spin.w = Math.min(16, spin.w + dt * 14);                    // faster and faster
        spin.r += (spin.rGoal - spin.r) * Math.min(1, dt * 3);
        spin.th += spin.w * dt;
        hx = spin.cx + Math.cos(spin.th) * spin.r; hy = spin.cy + Math.sin(spin.th) * spin.r;
        ang = spin.th + Math.PI / 2;
        trail.push({ x: hx, y: hy });
      }

      // ---------- Lose: a giant eagle swoops down and carries the snake away ----------
      function eagleGrab() {
        if (mode === "eagle") return;
        mode = "eagle";
        head.classList.remove("yum", "dizzy");
        head.classList.add("scared");
        const ez = Math.max(150, M * 0.6);
        carry = { t0: performance.now(), ez, from: { x: W + ez, y: -ez * 0.6 }, grab: { x: hx, y: hy - ez * 0.56 }, to: { x: -ez, y: -ez * 1.6 }, grabbed: false };
        eagle.classList.add("on");
        sweep(1400, 500, 0.5, "sawtooth", 0.05);
        ctx.later(() => { tone(1200, 0.1, "square", 0.08); tone(900, 0.18, "square", 0.08, 0.1); }, 380);   // SCREECH
      }
      function eagleStep(now) {
        const t = now - carry.t0, SWOOP = 400, LIFT = 1050;
        let ex, ey;
        if (t < SWOOP) {
          const k = t / SWOOP, e = k * k;
          ex = carry.from.x + (carry.grab.x - carry.from.x) * e; ey = carry.from.y + (carry.grab.y - carry.from.y) * e;
        } else {
          if (!carry.grabbed) {
            carry.grabbed = true;
            word(TEXT.eagle, true, carry.grab.x, carry.grab.y);
            scene.classList.add("shake"); ctx.later(() => scene.classList.remove("shake"), 380);
            tone(300, 0.08, "square", 0.1); sweep(500, 1500, 0.6, "triangle", 0.06, 0.1);
          }
          const k = Math.min(1, (t - SWOOP) / LIFT), e = k * k;   // a slow heave up, then off it goes
          ex = carry.grab.x + (carry.to.x - carry.grab.x) * e; ey = carry.grab.y + (carry.to.y - carry.grab.y) * e;
          const nx = ex, ny = ey + carry.ez * 0.56;   // the snake dangles under the talons
          ang = Math.atan2(ny - hy, nx - hx) || ang;
          hx = nx; hy = ny;
          trail.push({ x: hx, y: hy });
          if (k >= 1) { mode = "gone"; }
        }
        eagle.style.transform = `translate(${ex}px, ${ey}px)`;
      }

      function word(text, bad, x, y) {
        const e = document.createElement("div");
        e.className = "snk-word" + (bad ? " bad" : "");
        e.textContent = text;
        e.style.left = `${Math.max(80, Math.min(W - 80, x))}px`; e.style.top = `${Math.max(40, y - HZ)}px`;
        fx.appendChild(e);
        ctx.later(() => e.remove(), 1000);
      }

      card.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); if (!done) ctx.say(C.prompt); });
      ctx.onTimeout(() => { done = true; showRight(); ctx.say(C.answer); eagleGrab(); });

      showCard(false);
      deal();
      drawSnake();
      ctx.say(C.prompt);
      const wait = ctx.reveal(card) || 0;
      startAt = performance.now() + wait + 350;
      ctx.raf(frame);
      ctx.later(() => ctx.hint({ x: hx + M * 0.05, y: hy }, { x: hx + M * 0.2, y: hy + M * 0.22 }, { small: true }), wait + 450);
      // Tutorial: point at the card, then touch the right snack (again if the snake goes round).
      ctx.tutorial(S.map((s) => s.target), async (f) => {
        await f.point(card, 800);
        for (let k = 0; k < NEED && !done; k++) {
          await f.until(() => step === k && foods.length === N, 5000);
          if (k) await f.point(card, 500);
          for (let tries = 0; tries < 6 && step === k && !done; tries++) {
            const food = foods.find((x) => x.o.right);
            if (!food) break;
            await f.tap(food.el);
            await f.until(() => step > k || done, 2200);
          }
          await f.step();
        }
      });
      return () => { done = true; mode = "gone"; ro.disconnect(); document.removeEventListener("keydown", onKey); document.removeEventListener("keyup", onKeyUp); };
    },
  });
})();
