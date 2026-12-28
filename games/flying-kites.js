// FLYING KITES — a draw-a-line game (Claude's idea; pairs from `ctx.matchPairs`). Kites bob in the sky across the
// top, each with half of a pair; little monster kids stand on the grass below holding the other halves. Draw a
// string from a kid up to the matching kite (or tap one, then the other): the kite catches the wind and soars,
// looping, and the kid cheers. A wrong kite: the string TANGLES and the kite crashes, ✕ (then it bobs back up).
// Fly them all to win; 3 tangles lose.
(function () {
  const TEXT = {
    name: { en: "Flying Kites" },
    icon: "🪁",
    howTo: { en: {
      steps: [
        ["🧒", "Each kid wants the kite that matches their sign."],
        ["🪁", "Draw a string from a kid up to their kite (or tap the kid, then the kite)."],
        ["🌬️", "WHOOSH! It flies. Fly every kite to win."],
      ],
      tips: ["A wrong kite tangles and crashes. Three tangles and it's over.", "Capitals go with small letters, letters with pictures, words with pictures.", "When the game speeds up, there are 4 kites."],
    } },
    instruction: { en: "FLY THE\nKITES!" },
    kidLabel: (t) => `Kid with ${t}`,
    kiteLabel: (t) => `Kite with ${t}`,
    whoosh: ["WHOOSH!", "WHEEE!", "UP UP!", "SO HIGH!"],
    tangle: "TANGLED!",
  };
  const MISSES = 3;
  const KITES = ["#ff5a6e", "#3d8bfd", "#ffd400", "#4dd36b"];
  const KIDS = ["#ff8a1f", "#c04dd9", "#2ec4b6", "#ff6fb0"];

  // A windy hill (2026-12-28): a windmill, trees, and a cloud with a face puffing the wind along
  const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-10 0 Q-6 -30 4 -56 L18 -50 Q10 -26 10 0 Z" fill="#8a5a2b"/><path d="M10 -40 q-60 0 -50 -46 q-6 -44 42 -46 q32 -30 62 0 q46 6 36 52 q0 42 -90 40 Z" fill="#3fa13a"/></g>`;
  const HILL = `<svg class="kit-hill" viewBox="0 0 1000 610" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M-10 420 Q170 320 380 400 T760 380 T1010 400 V620 H-10 Z" fill="#a9e58c"/>
    <path d="M326 400 L340 286 H384 L398 400 Z" fill="#fff"/><path d="M334 288 Q362 250 390 288 Z" fill="#e8173c"/><path d="M350 400 v-30 q12 -16 24 0 v30 Z" fill="#8a5a2b"/><g class="kit-sails"><path d="M362 288 l-9 -76 h18 Z M362 288 l76 -9 v18 Z M362 288 l9 76 h-18 Z M362 288 l-76 9 v-18 Z" fill="#ffd400"/><circle cx="362" cy="288" r="8" fill="#e8173c"/></g>
    ${tree(646, 392, 0.75)}${tree(706, 386, 0.55)}<path d="M-10 462 Q250 420 520 458 T1010 448 V620 H-10 Z" fill="#6fcf5a"/>${tree(12, 470, 0.95)}${tree(972, 462, 0.95)}</g>
    <g stroke="#3f9a34" stroke-width="4" fill="none" stroke-linecap="round"><path d="M330 520 q8 -14 20 -16 M340 520 q8 -8 18 -8 M660 510 q8 -14 20 -16 M670 510 q8 -8 18 -8 M500 590 q8 -14 20 -16 M510 590 q8 -8 18 -8"/></g>
    <g stroke="#111" stroke-width="2.5">${[[300, 586, "#ff5a6e"], [366, 486, "#fff"], [700, 588, "#ffd400"], [626, 480, "#fff"], [470, 492, "#ff8fb0"]].map(([x, y, c]) => `<g fill="${c}"><circle cx="${x - 7}" cy="${y}" r="6"/><circle cx="${x + 7}" cy="${y}" r="6"/><circle cx="${x}" cy="${y - 7}" r="6"/><circle cx="${x}" cy="${y + 7}" r="6"/></g><circle cx="${x}" cy="${y}" r="4" fill="#ff8a1f"/>`).join("")}</g></svg>`;
  const PUFF = '<svg class="kit-puff" viewBox="0 0 260 130" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M44 104 Q6 100 16 66 Q18 40 48 44 Q60 8 98 18 Q130 2 146 36 Q178 40 168 74 Q170 104 134 104 Z" fill="#fff"/><circle cx="92" cy="52" r="13" fill="#fff"/><circle cx="124" cy="52" r="11" fill="#fff"/><circle cx="97" cy="53" r="5" fill="#111"/><circle cx="128" cy="53" r="4" fill="#111"/><circle cx="138" cy="78" r="15" fill="#ffc2d1" stroke="none"/><ellipse cx="160" cy="80" rx="8" ry="10" fill="#5a0f1e"/></g><g class="kit-gust" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"><path d="M182 66 q18 -10 34 0 t34 0 M184 84 q18 -8 32 0 t30 0 M182 102 q14 -8 28 0"/></g></svg>';
  // Something on each kid's head: a cap with a propeller, a tuft, antennae, a bow
  const TOPS = ['<path d="M28 26 Q50 -4 72 26 Z" fill="#1e6bff"/><path d="M50 10 V0 M32 -2 Q50 6 68 -2" stroke-width="5"/>', '<path d="M38 22 L30 0 L46 12 L50 -6 L56 12 L70 0 L62 22 Z" fill="#ffd400"/>', '<path d="M40 20 Q36 4 26 0 M60 20 Q64 4 74 0" fill="none"/><circle cx="26" cy="0" r="6" fill="#ff5a6e"/><circle cx="74" cy="0" r="6" fill="#ff5a6e"/>', '<path d="M50 12 L28 0 V24 Z M50 12 L72 0 V24 Z" fill="#e8173c"/><circle cx="50" cy="12" r="6" fill="#e8173c"/>'];
  // The kite: a big diamond in two shades, crossed sticks, googly eyes above its card
  const DIA = '<svg class="kit-dia" viewBox="0 0 100 120" aria-hidden="true"><g stroke="#111" stroke-width="3.4" stroke-linejoin="round"><path d="M50 3 L97 46 L50 100 L3 46 Z" fill="var(--c)"/><path d="M50 3 L97 46 H50 Z M50 100 L3 46 H50 Z" fill="#fff" fill-opacity=".45"/><path d="M50 3 V100 M3 46 H97" stroke-width="2.4"/><circle cx="42" cy="22" r="8" fill="#fff" stroke-width="2.6"/><circle cx="58" cy="22" r="7" fill="#fff" stroke-width="2.6"/></g><circle cx="43" cy="24" r="3.6"/><circle cx="58" cy="24" r="3"/></svg>';

  const CSS = `
  .kit { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding-bottom:6px; }
  .kit-pips { flex:none; display:flex; gap:5px; min-height:28px; align-items:center; }
  .kit-pip { width:24px; height:24px; border:3px solid #111; border-radius:50%; background:#fff; }
  .kit-pip.x { background:#ff5a6e; } .kit-pip.x::after { content:"✕"; display:block; text-align:center; color:#fff; font-weight:900; font-size:14px; line-height:18px; }
  .kit-sky { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:#8fd8ff; touch-action:none; }
  .kit-hill { position:absolute; inset:0; width:100%; height:100%; }
  .kit-sails { transform-origin:362px 288px; animation:kit-turn 5s linear infinite; }
  .kit-puff { position:absolute; left:33.3%; top:1%; width:clamp(90px, 17%, 180px); transform:translateX(-50%); overflow:visible; }
  .kit-gust { animation:kit-gust .9s ease-out infinite; }
  @keyframes kit-turn { to { transform:rotate(360deg); } }
  @keyframes kit-gust { from { transform:translateX(-12px); opacity:1; } to { transform:translateX(24px); opacity:0; } }
  .kit-cloud { position:absolute; width:90px; height:28px; background:#fff; border-radius:99px; opacity:.9; animation:kit-drift 10s linear infinite alternate; }
  .kit-cloud::before { content:""; position:absolute; left:20px; top:-16px; width:44px; height:40px; background:#fff; border-radius:50%; }
  .kit-svg { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:3; overflow:visible; }
  .kit-svg path { fill:none; stroke:#111; stroke-width:4; stroke-linecap:round; }
  .kit-svg .bad path { stroke:#e8173c; stroke-width:5; }
  /* A kite (--kz): a diamond with crossed sticks, its half in the middle, a tail of bows */
  .kit-kite { position:absolute; width:var(--kz); height:calc(var(--kz) * 1.2); margin:calc(var(--kz) * -.6) 0 0 calc(var(--kz) / -2); z-index:2; cursor:pointer; touch-action:none;
    animation:kit-bob 1.6s ease-in-out infinite alternate; }
  .kit-kite > * { position:absolute; pointer-events:none; }
  .kit-dia { inset:0; width:100%; height:100%; }
  .kit-lbl { left:50%; top:47%; transform:translate(-50%, -50%); padding:1px 6px; background:#fff; border:3px solid #111; border-radius:9px; font-weight:900; color:#111; line-height:1.1; white-space:nowrap; z-index:2; }
  .kit-knot { left:50%; top:83%; width:9px; height:9px; margin:-4.5px 0 0 -4.5px; border-radius:50%; background:#111; z-index:3; }   /* where the string ties on */
  .kit-tail { left:50%; top:83%; width:8%; height:30%; border-left:3px solid #111; transform-origin:0 0; animation:kit-tail .5s ease-in-out infinite alternate; }
  .kit-tail::before, .kit-tail::after { content:""; position:absolute; left:-15px; width:27px; height:17px; background:radial-gradient(circle, #ffd400 0 30%, transparent 32%), var(--c);
    clip-path:polygon(0 0, 50% 50%, 0 100%, 100% 0, 50% 50%, 100% 100%); }
  .kit-tail::before { top:30%; } .kit-tail::after { top:75%; }
  .kit-kite.fly { animation:kit-soar 1.4s ease-in-out infinite alternate; }
  .kit-kite.crash { animation:kit-crash .7s ease-in forwards; }
  .kit-kite.sel .kit-lbl, .kit-kid.sel .kit-sign { box-shadow:0 0 0 5px #fff, 0 0 0 10px #ffd400; }
  .kit-kite.right .kit-lbl, .kit-kid.right .kit-sign { box-shadow:0 0 0 4px #fff, 0 0 0 8px #00b86b; }
  .kit-kite.done, .kit-kid.done { pointer-events:none; }
  /* A little monster kid (--dz) on the grass, holding a sign with its half */
  .kit-kid { position:absolute; width:var(--dz); height:var(--dz); margin:calc(var(--dz) * -.5) 0 0 calc(var(--dz) / -2); z-index:2; cursor:pointer; touch-action:none; }
  .kit-kid > * { position:absolute; box-sizing:border-box; pointer-events:none; }
  .kit-topper { left:0; top:-7%; width:100%; height:100%; overflow:visible; }
  .kit-topper g { stroke:#111; stroke-width:3.4; stroke-linejoin:round; stroke-linecap:round; }
  .kit-kbody { left:18%; right:18%; top:8%; bottom:6%; background:var(--c); border:4px solid #111; border-radius:50% 50% 40% 40%; }
  .kit-keye { top:16%; width:22%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; overflow:hidden; z-index:2; }
  .kit-keye.l { left:28%; } .kit-keye.r { right:28%; width:18%; top:18%; }
  .kit-keye i { position:absolute; left:28%; top:22%; width:46%; aspect-ratio:1; background:#111; border-radius:50%; }   /* looking up at the kites */
  .kit-kmouth { left:40%; right:40%; top:40%; height:8%; background:#5a0f1e; border-radius:0 0 99px 99px; z-index:2; }
  .kit-kid.yay .kit-kmouth { height:14%; border:2px solid #111; }
  .kit-kid.yay { animation:kit-hop .3s ease-in-out infinite alternate; }
  .kit-kid.sad .kit-kmouth { border-radius:99px 99px 0 0; }
  .kit-sign { left:8%; right:8%; top:52%; height:36%; background:#fff; border:3px solid #111; border-radius:8px; z-index:3; display:flex; align-items:center; justify-content:center;
    font-weight:900; color:#111; line-height:1; white-space:nowrap; }
  .kit-fx { position:absolute; inset:0; pointer-events:none; z-index:8; overflow:visible; }
  .kit-word { position:absolute; transform:translate(-50%, -50%) rotate(-8deg); font-size:1.9rem; color:#fff; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:kit-word 1s ease-out forwards; }
  .kit-word.bad { color:#ff5a6e; }
  @keyframes kit-drift { to { translate:80px 0; } }
  @keyframes kit-bob { from { translate:0 -4px; rotate:-5deg; } to { translate:0 4px; rotate:5deg; } }
  @keyframes kit-soar { from { translate:0 -26px; rotate:-14deg; } to { translate:10px -40px; rotate:14deg; } }
  @keyframes kit-crash { 0% { translate:0 0; rotate:0deg; } 70% { translate:20px 120px; rotate:300deg; } 100% { translate:20px 110px; rotate:330deg; } }
  @keyframes kit-tail { from { rotate:-12deg; } to { rotate:12deg; } }
  @keyframes kit-hop { to { translate:0 -12%; } }
  @keyframes kit-word { from { opacity:1; scale:.5; } 25% { scale:1.15; } 75% { opacity:1; } to { opacity:0; translate:0 -40px; } }
  @media (prefers-reduced-motion: reduce) { .kit-sails, .kit-gust, .kit-kite, .kit-tail, .kit-cloud, .kit-kid.yay, .kit-word { animation:none !important; } }
  `;
  function injectCss() { if (document.getElementById("kit-css")) return; const s = document.createElement("style"); s.id = "kit-css"; s.textContent = CSS; document.head.appendChild(s); }

  registerMicrogame({
    id: "flying-kites",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "sounds", "vocab"],
    duration: 16000,
    input: "drag",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { tone, sweep, noise } = ctx.sfx;
      const N = speed >= 1.5 ? 4 : 3;
      const P = ctx.matchPairs(N);

      const wrap = document.createElement("div");
      wrap.className = "kit";
      wrap.innerHTML = `<div class="kit-pips">${'<span class="kit-pip"></span>'.repeat(MISSES)}</div>`;
      const sky = document.createElement("div");
      sky.className = "kit-sky";
      sky.innerHTML = '<div class="kit-cloud" style="left:2%;top:30%"></div><div class="kit-cloud" style="left:62%;top:9%;animation-delay:-5s"></div>' + HILL + PUFF;
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "kit-svg");
      const fx = document.createElement("div");
      fx.className = "kit-fx";
      sky.append(svg, fx);
      wrap.appendChild(sky);
      ctx.root.appendChild(wrap);
      const missPips = wrap.querySelector(".kit-pips").children;

      // Kids along the bottom in the pairs' order; kites across the top, shuffled.
      const kids = P.map((p, i) => {
        const el = document.createElement("div");
        el.className = "kit-kid";
        el.style.setProperty("--c", KIDS[i % KIDS.length]);
        el.setAttribute("aria-label", TEXT.kidLabel(p.a.spoken));
        el.innerHTML = `<svg class="kit-topper" viewBox="0 0 100 100"><g>${TOPS[i % TOPS.length]}</g></svg>` + '<div class="kit-kbody"></div><div class="kit-keye l"><i></i></div><div class="kit-keye r"><i></i></div><div class="kit-kmouth"></div><div class="kit-sign"></div>';
        el.querySelector(".kit-sign").textContent = p.a.text;
        sky.insertBefore(el, svg);
        return { el, p, side: "a", x: 0, y: 0, done: false };
      });
      const kites = ctx.shuffle(P.slice()).map((p, i) => {
        const el = document.createElement("div");
        el.className = "kit-kite";
        el.style.setProperty("--c", KITES[i % KITES.length]);
        el.style.animationDelay = `${-i * 0.5}s`;
        el.setAttribute("aria-label", TEXT.kiteLabel(p.b.spoken));
        el.innerHTML = '<div class="kit-tail"></div>' + DIA + '<div class="kit-lbl"></div><i class="kit-knot"></i>';
        el.querySelector(".kit-lbl").textContent = p.b.text;
        sky.insertBefore(el, svg);
        return { el, p, side: "b", x: 0, y: 0, done: false };
      });

      let W = 0, H = 0, kz = 90, dz = 80;
      function layout() {
        W = sky.clientWidth; H = sky.clientHeight;
        const col = W / N;
        kz = Math.max(60, Math.min(col * 0.88, H * 0.36, 230));
        dz = Math.max(56, Math.min(col * 0.86, H * 0.31, 200));
        sky.style.setProperty("--kz", `${kz}px`); sky.style.setProperty("--dz", `${dz}px`);
        kites.forEach((k, i) => { k.x = col * (i + 0.5); k.y = Math.max(H * (i % 2 ? 0.28 : 0.23), kz * 0.6 + 6); k.el.style.left = `${k.x}px`; k.el.style.top = `${k.y}px`;
          const l = k.el.querySelector(".kit-lbl"); l.style.fontSize = `${k.p.b.kind === "pic" ? kz * 0.31 : Math.min(kz * 0.28, (kz * 0.62) / window.Core.textW(k.p.b.text, l))}px`; });
        kids.forEach((d, i) => { d.x = col * (i + 0.5); d.y = H - dz * 0.54; d.el.style.left = `${d.x}px`; d.el.style.top = `${d.y}px`;
          const g = d.el.querySelector(".kit-sign"); g.style.fontSize = `${Math.min(dz * 0.3, (dz * 0.74) / window.Core.textW(d.p.a.text, g))}px`; });
        strings.forEach(drawString);
      }
      const handOf = (d) => ({ x: d.x, y: d.y - dz * 0.1 });
      const kiteOf = (k) => knotOf(k);
      // The knot where the string ties on (the bottom of the diamond, where the sticks meet), read from the page so
      // it follows the kite's bobbing, tilting and soaring.
      function knotOf(k) {
        const n = k.el.querySelector(".kit-knot");
        if (!n || !n.isConnected) return { x: k.x, y: k.y + kz * 0.3 };
        const r = n.getBoundingClientRect(), sr = sky.getBoundingClientRect();
        return { x: r.left - sr.left + r.width / 2, y: r.top - sr.top + r.height / 2 };
      }

      // ---------- Strings (SVG) ----------
      const strings = [];
      function makeString() {
        const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
        g.innerHTML = "<path/>";
        svg.appendChild(g);
        const s = { g, a: { x: 0, y: 0 }, b: { x: 0, y: 0 }, tangle: false };
        strings.push(s);
        return s;
      }
      function drawString(s) {
        let d;
        if (s.tangle) {   // a scribbly knot halfway along
          const mx = (s.a.x + s.b.x) / 2, my = (s.a.y + s.b.y) / 2;
          d = `M${s.a.x} ${s.a.y} L${mx} ${my}`;
          for (let k = 0; k < 10; k++) d += ` L${(mx + Math.cos(k * 2.4) * 18).toFixed(1)} ${(my + Math.sin(k * 2.4) * 14).toFixed(1)}`;
          d += ` L${s.b.x} ${s.b.y}`;
        } else {
          const mx = (s.a.x + s.b.x) / 2 + 16, my = (s.a.y + s.b.y) / 2 + 10;
          d = `M${s.a.x.toFixed(1)} ${s.a.y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${s.b.x.toFixed(1)} ${s.b.y.toFixed(1)}`;
        }
        s.g.firstChild.setAttribute("d", d);
      }
      function dropString(s) { s.g.remove(); const k = strings.indexOf(s); if (k >= 0) strings.splice(k, 1); }

      // ---------- Dragging (or tap, then tap) ----------
      let done = false, busy = false, drag = null, sel = null, missN = 0, flown = 0;
      const local = (e) => { const r = sky.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
      const near = (list, p, rad) => list.filter((o) => !o.done).map((o) => ({ o, d: Math.hypot(o.x - p.x, o.y - p.y) })).filter((z) => z.d < rad).sort((u, v) => u.d - v.d)[0]?.o;
      const hit = (p) => near(kids, p, dz * 0.62) || near(kites, p, kz * 0.62);
      const end = (o) => (o.side === "a" ? handOf(o) : kiteOf(o));
      sky.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        if (done || busy || ctx.ended) return;
        const p = local(e), o = hit(p);
        if (!o) { clearSel(); return; }
        if (sel && sel.side !== o.side) { const s = sel; clearSel(); join(s, o); return; }
        const s = makeString();
        s.a = end(o); s.b = p;
        drawString(s);
        drag = { from: o, s, start: p, moved: false };
      });
      sky.addEventListener("pointermove", (e) => {
        if (!drag) return;
        const p = local(e);
        if (Math.hypot(p.x - drag.start.x, p.y - drag.start.y) > 14) drag.moved = true;
        drag.s.b = p;
        drawString(drag.s);
      });
      sky.addEventListener("pointerup", (e) => {
        if (!drag) return;
        const d = drag; drag = null;
        const p = e.clientX != null ? local(e) : d.s.b;
        dropString(d.s);
        if (!d.moved) { select(d.from); return; }
        const to = d.from.side === "a" ? near(kites, p, kz * 0.8) : near(kids, p, dz * 0.8);
        if (to) join(d.from, to);
      });
      sky.addEventListener("pointercancel", () => { if (drag) { dropString(drag.s); drag = null; } });
      function select(o) { clearSel(); sel = o; o.el.classList.add("sel"); tone(660, 0.05, "triangle", 0.06); }
      function clearSel() { if (sel) sel.el.classList.remove("sel"); sel = null; }

      function join(x, y) {
        const d = x.side === "a" ? x : y, k = x.side === "a" ? y : x;
        const s = makeString();
        s.a = handOf(d); s.b = kiteOf(k);
        if (d.p === k.p) { drawString(s); fly(d, k, s); } else { s.tangle = true; drawString(s); s.g.classList.add("bad"); crash(d, k, s); }
      }
      function fly(d, k, s) {
        d.done = k.done = true;
        d.el.classList.add("done", "yay"); k.el.classList.add("done", "fly");
        noise(0.6, "bandpass", 900, 600, 0.2); sweep(400, 1200, 0.5, "sine", 0.08);   // whoosh
        word(TEXT.whoosh[flown % TEXT.whoosh.length], false, k.x, k.y - kz * 0.5);
        // The string follows the kite up as it soars.
        const t0 = performance.now();
        (function tug() {
          if (!s.g.isConnected) return;
          s.b = knotOf(k);   // (tied to the knot on the kite, wherever it bobs and soars: the teacher saw strings floating)
          drawString(s);
          if (performance.now() - t0 < 60000) ctx.raf(tug);
        })();
        ctx.say(d.p.say);
        flown++;
        if (flown >= P.length) { done = true; ctx.win(); ctx.confetti(fx, W / 2, H * 0.3, { count: 90 }); [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "triangle", 0.1, 0.3 + i * 0.08)); }
      }
      function crash(d, k, s) {
        busy = true; ctx.pauseTimer(6000);
        k.el.classList.add("crash"); d.el.classList.add("sad");
        (function follow() { if (!s.g.isConnected) return; s.b = knotOf(k); drawString(s); ctx.raf(follow); })();   // (the tangled string goes down with the kite)
        sweep(1200, 200, 0.6, "sawtooth", 0.06); ctx.later(() => noise(0.15, "lowpass", 600, 200, 0.4), 500);   // wheee… crunch
        word(TEXT.tangle, true, (s.a.x + s.b.x) / 2, (s.a.y + s.b.y) / 2);
        missPips[missN].classList.add("x");
        missN++;
        ctx.later(() => { dropString(s); k.el.classList.remove("crash"); d.el.classList.remove("sad"); busy = false; ctx.pauseTimer(0); }, 900);
        if (missN >= MISSES) { done = true; ctx.lose(); ctx.later(showAnswer, 950); }
      }
      function showAnswer() { kids.forEach((d) => { if (!d.done) { d.el.classList.add("right"); kites.find((k) => k.p === d.p).el.classList.add("right"); } }); }
      function word(text, bad, x, y) {
        const w = document.createElement("div");
        w.className = "kit-word" + (bad ? " bad" : "");
        w.textContent = text;
        w.style.left = `${Math.max(80, Math.min(W - 80, x))}px`; w.style.top = `${Math.max(26, y)}px`;
        fx.appendChild(w);
        ctx.later(() => w.remove(), 1000);
      }

      ctx.onTimeout(() => { done = true; clearSel(); showAnswer(); });

      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(sky);
      ctx.later(() => { const d = kids[0]; ctx.hint({ x: sky.offsetLeft + d.x + dz * 0.6, y: sky.offsetTop + H * 0.66 }, { x: sky.offsetLeft + d.x + dz * 0.6, y: sky.offsetTop + H * 0.4 }, { small: true }); }, 80);

      // Tutorial: draw a string from each kid up to their kite.
      ctx.tutorial(P.map((p) => p.item), async (f) => {
        const at = (o) => () => { const rr = ctx.root.getBoundingClientRect(), r = sky.getBoundingClientRect(); return { x: r.left - rr.left + o.x, y: r.top - rr.top + o.y }; };
        for (const d of kids) {
          if (done) break;
          await f.until(() => !busy, 3000);
          await f.drag(at(d), at(kites.find((k) => k.p === d.p)), 700);
          await f.until(() => d.done || done, 2000);
        }
      });
      return () => { done = true; ro.disconnect(); };
    },
  });
})();
