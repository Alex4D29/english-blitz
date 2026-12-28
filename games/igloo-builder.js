// IGLOO BUILDER — a gap game (Claude's idea, 2026-12-22, for Frosty Peaks; Core.gapSteps). A googly-eyed penguin
// shivers in the door of its igloo; the igloo's bottom row of ice blocks spells the word, one block missing, and the
// wind whistles through the hole. The picture is on a little sign in the snow. Drag the right block from the sled into
// the hole (or just tap it): it slides in, the igloo glows warm and the penguin cheers (COSY!), then a new igloo.
// A wrong block cracks to bits, a gust of snow blows in and the penguin turns blue (BRRR!, ✕).
// 3 cosy igloos win; 3 gusts and you lose.
(function () {
  const TEXT = {
    name: { en: "Igloo Builder" },
    icon: "🧊",
    howTo: { en: {
      steps: [
        ["🧊", "The igloo spells a word, but one ice block is missing! Brrr!"],
        ["👂", "Look at the picture and listen to the word."],
        ["👆", "Drag the block that fixes the word into the hole (or tap it). Build 3 igloos!"],
      ],
      tips: ["A wrong block cracks, and the penguin gets colder! 3 and it's over.", "Sight words show the whole word first: watch which block flies out!"],
    } },
    instruction: { en: "FIX THE\nIGLOO!" },
    cosy: ["COSY!", "TOASTY!", "WARM!"],
    brrr: "BRRR!",
    missing: "What's missing?",
  };
  const GOAL = 3, MISSES = 3, BEAT_MS = 900;

  const CSS = `
  .igl { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding-bottom:6px; }
  .igl-top { flex:none; display:flex; gap:10px; }
  .igl-pips { display:flex; gap:4px; }
  .igl-pip { width:24px; height:24px; border:3px solid #111; border-radius:50%; background:#fff; display:flex; align-items:center; justify-content:center; font-size:13px; line-height:1; }
  .igl-pip.on { background:#ffd400; } .igl-pip.on::after { content:"🏠"; } .igl-pip.x { background:#5ec8ff; } .igl-pip.x::after { content:"❄️"; }
  .igl-scene { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:linear-gradient(#5b7fd6 0, #9fc8ff 55%, #f2f9ff 55%); touch-action:none; transition:background-color .4s; }
  .igl-scene::before { content:""; position:absolute; inset:0; background:radial-gradient(circle at 50% 70%, rgba(255,190,80,.55), transparent 60%); opacity:0; transition:opacity .5s; pointer-events:none; }
  .igl-scene.warm::before { opacity:1; }
  .igl-moon { position:absolute; right:7%; top:7%; width:44px; height:44px; border-radius:50%; background:#fff6c8; border:4px solid #111; }
  .igl-star { position:absolute; color:#fff; font-size:12px; }
  /* the igloo: a dome of ice bricks, a door with the penguin, and the word's row along the bottom */
  .igl-house { position:absolute; left:50%; bottom:13%; width:var(--iw); transform:translateX(-50%); z-index:2; }
  .igl-dome { position:relative; width:100%; height:calc(var(--iw) * .42); background:
      repeating-linear-gradient(0deg, transparent 0 calc(var(--pz) * .62 - 3px), #9ccbf0 calc(var(--pz) * .62 - 3px) calc(var(--pz) * .62)),
      linear-gradient(#ffffff, #e4f2ff); border:5px solid #111; border-bottom:none; border-radius:50% 50% 0 0 / 100% 100% 0 0; overflow:hidden; }
  .igl-door { position:absolute; left:50%; bottom:0; width:calc(var(--iw) * .26); height:72%; transform:translateX(-50%); background:#1c2340; border:5px solid #111; border-bottom:none;
    border-radius:50% 50% 0 0 / 60% 60% 0 0; overflow:hidden; transition:background .4s; }
  .igl-scene.warm .igl-door { background:#ffb03a; }
  .igl-row { display:flex; height:var(--pz); }
  .igl-blk { flex:1; height:100%; margin:0 -2px; display:flex; align-items:center; justify-content:center; background:linear-gradient(#eaf7ff, #bfe2fb); border:4px solid #111; border-radius:6px;
    font-size:calc(var(--pz) * .62); font-weight:900; color:#1e6bff; line-height:1; box-shadow:inset 4px 4px 0 #fff; }
  .igl-blk.gap { background:#1c2340; border-style:dashed; border-color:#fff; color:transparent; box-shadow:none; animation:igl-gap .5s ease-in-out infinite alternate; }
  .igl-blk.gap.hot { background:rgba(255,230,120,.6); }
  .igl-blk.answer { box-shadow:0 0 0 5px #ffd400, 0 0 18px 8px #ffd400; }
  .igl-blk.slam { animation:igl-slam .3s cubic-bezier(.2,1.8,.4,1); }
  /* the penguin in the door */
  .igl-peng { position:absolute; left:50%; bottom:-4%; width:calc(var(--iw) * .2); height:calc(var(--iw) * .24); transform:translateX(-50%); }
  .igl-peng .bod { position:absolute; inset:0; background:var(--pc, #222); border:4px solid #111; border-radius:50% 50% 40% 40% / 60% 60% 40% 40%; transition:background .3s; }
  .igl-peng .tum { position:absolute; left:20%; right:20%; top:38%; bottom:0; background:#fff; border:3px solid #111; border-bottom:none; border-radius:50% 50% 0 0; }
  .igl-peng .eye { position:absolute; top:16%; width:30%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; z-index:2; }
  .igl-peng .eye.l { left:14%; } .igl-peng .eye.r { left:54%; width:26%; top:20%; }
  .igl-peng .eye i { position:absolute; left:28%; top:28%; width:46%; aspect-ratio:1; background:#111; border-radius:50%; animation:igl-goggle 1.2s ease-in-out infinite; }
  .igl-peng .beak { position:absolute; left:38%; top:42%; width:24%; height:14%; background:#ff9a1f; border:3px solid #111; border-radius:40% 40% 60% 60%; z-index:2; }
  .igl-peng .scarf { position:absolute; left:6%; right:6%; top:54%; height:10%; background:#e8323c; border:3px solid #111; border-radius:6px; z-index:2; }
  .igl-peng.cold { --pc:#3a7bd5; animation:igl-shiver .08s linear infinite; }
  .igl-peng.cold .beak { height:8%; }
  .igl-peng.cheer { animation:igl-hop .4s cubic-bezier(.2,1.6,.4,1) 3; }
  .igl-sign { position:absolute; left:5%; top:8%; padding:4px 10px; background:#f4d28a; border:4px solid #111; border-radius:10px; font-size:calc(var(--pz) * .95); line-height:1; z-index:3; cursor:pointer; }
  .igl-sign::after { content:""; position:absolute; left:45%; top:100%; width:10%; height:40%; background:#6b4a1f; border:3px solid #111; z-index:-1; }
  .igl-gust { position:absolute; z-index:6; font-size:28px; color:#fff; -webkit-text-stroke:1px #7ab; pointer-events:none; }
  /* the sled of blocks to choose from */
  .igl-sled { flex:none; display:flex; gap:10px; justify-content:center; padding:4px 14px 10px; min-height:66px; background:linear-gradient(transparent 80%, #c0392b 80%); border-radius:0 0 30px 30px; }
  .igl-pick { width:80px; height:58px; display:flex; align-items:center; justify-content:center; background:linear-gradient(#eaf7ff, #bfe2fb); border:5px solid #111; border-radius:10px;
    box-shadow:0 5px 0 #111, inset 4px 4px 0 #fff; font-size:2rem; font-weight:900; color:#1e6bff; line-height:1; touch-action:none; cursor:grab; }
  .igl-pick.drag { position:fixed; z-index:200; pointer-events:none; box-shadow:0 12px 0 rgba(0,0,0,.4); }
  .igl-pick.gone { visibility:hidden; }
  .igl-fx { position:absolute; inset:0; pointer-events:none; z-index:8; overflow:visible; }
  .igl-word { position:absolute; transform:translate(-50%, -50%) rotate(-8deg); font-size:2rem; color:#ffd400; -webkit-text-stroke:2px #111; paint-order:stroke fill; text-shadow:0 4px 0 #111;
    white-space:nowrap; animation:igl-word 1s ease-out forwards; }
  .igl-word.bad { color:#9fdcff; }
  .igl-bit { position:absolute; width:14px; height:14px; margin:-7px 0 0 -7px; background:#bfe2fb; border:3px solid #111; border-radius:3px; }
  @keyframes igl-gap { to { border-color:#ffd400; } }
  @keyframes igl-slam { from { transform:translateY(-60%) scale(1.2); } }
  @keyframes igl-goggle { 0%, 100% { transform:translate(-16%, 0); } 50% { transform:translate(16%, -12%); } }
  @keyframes igl-shiver { 50% { margin-left:3px; } }
  @keyframes igl-hop { 50% { transform:translate(-50%, -18%); } }
  @keyframes igl-word { from { opacity:1; scale:.5; } 25% { scale:1.15; } 75% { opacity:1; } to { opacity:0; translate:0 -40px; } }
  @media (prefers-reduced-motion: reduce) { .igl-blk.gap, .igl-word, .igl-peng .eye i, .igl-peng.cold, .igl-peng.cheer { animation:none !important; } }
  `;
  function injectCss() { if (document.getElementById("igl-css")) return; const s = document.createElement("style"); s.id = "igl-css"; s.textContent = CSS; document.head.appendChild(s); }

  registerMicrogame({
    id: "igloo-builder",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 16000,
    input: "drag",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { tone, sweep, noise } = ctx.sfx;
      const N = speed >= 1.75 ? 4 : 3;
      const S = ctx.gapSteps(GOAL, N, { lowercase: true });
      let si = 0, st = S[0], hits = 0, missN = 0, done = false, busy = true;

      const wrap = document.createElement("div");
      wrap.className = "igl";
      wrap.innerHTML = `<div class="igl-top"><div class="igl-pips hits">${'<span class="igl-pip"></span>'.repeat(GOAL)}</div><div class="igl-pips miss">${'<span class="igl-pip"></span>'.repeat(MISSES)}</div></div>` +
        '<div class="igl-scene"><div class="igl-moon"></div><div class="igl-sign"></div>' +
        '<div class="igl-house"><div class="igl-dome"><div class="igl-door"></div></div><div class="igl-row"></div></div><div class="igl-fx"></div></div><div class="igl-sled"></div>';
      ctx.root.appendChild(wrap);
      const scene = wrap.querySelector(".igl-scene"), row = wrap.querySelector(".igl-row"), sign = wrap.querySelector(".igl-sign"), door = wrap.querySelector(".igl-door");
      window.Core.scenery(scene, [["peaks", 50, 56, 100, { h: 26 }], ["pine", 12, 62, 18], ["pine", 22, 58, 12, { wide: true }], ["pine", 90, 64, 20], ["pine", 79, 58, 12, { wide: true }], ["cabin", 30, 59, 14, { wide: true }]]);
      const sled = wrap.querySelector(".igl-sled"), fx = wrap.querySelector(".igl-fx");
      const hitPips = wrap.querySelector(".hits").children, missPips = wrap.querySelector(".miss").children;
      for (let k = 0; k < 8; k++) { const s = document.createElement("div"); s.className = "igl-star"; s.textContent = "✦"; s.style.left = `${5 + Math.random() * 80}%`; s.style.top = `${4 + Math.random() * 30}%`; scene.insertBefore(s, scene.firstChild); }
      const peng = document.createElement("div");
      peng.className = "igl-peng cold";
      peng.innerHTML = '<div class="bod"></div><div class="tum"></div><div class="scarf"></div><div class="eye l"><i></i></div><div class="eye r"><i></i></div><div class="beak"></div>';
      door.appendChild(peng);
      sign.addEventListener("pointerdown", (e) => { e.preventDefault(); replay(); });

      let W = 0, H = 0, pz = 50;
      function layout() {
        W = scene.clientWidth; H = scene.clientHeight;
        const iw = Math.max(200, Math.min(W * 0.86, H * 1.2, 420));
        pz = Math.max(34, Math.min(iw / (st.cells.length + 0.4), H * 0.2, 84));
        scene.style.setProperty("--iw", `${iw}px`); scene.style.setProperty("--pz", `${pz}px`);
      }

      let blocks = [], picks = [], gustT = 0;
      function showStep() {
        row.innerHTML = "";
        blocks = st.cells.map((l) => {
          const p = document.createElement("div");
          p.className = "igl-blk";
          p.textContent = l;
          row.appendChild(p);
          return p;
        });
        sign.textContent = st.pic || (st.kind === "letter" ? "🔤" : "🔊");
        scene.classList.remove("warm");
        peng.classList.remove("cheer"); peng.classList.add("cold");
        layout();
        sled.innerHTML = "";
        picks = st.options.map((l) => {
          const b = document.createElement("div");
          b.className = "igl-pick";
          b.textContent = l;
          b.addEventListener("pointerdown", (e) => startDrag(e, b, l));
          sled.appendChild(b);
          return { b, l };
        });
        busy = true;
        const openGap = () => { blocks[st.gap].classList.add("gap"); busy = false; };
        if (st.showFirst) {
          ctx.pauseTimer(1500);
          ctx.later(() => {
            if (!reduceMotion) blocks[st.gap].animate([{ transform: "none" }, { transform: "translateY(-160%) rotate(-30deg)", opacity: 0.2 }, { transform: "none", opacity: 1 }], { duration: 460 });
            sweep(600, 1400, 0.25, "triangle", 0.07);
            ctx.later(openGap, 300);
          }, 1050);
        } else openGap();
        if (st.prompt) ctx.say(st.prompt); else if (si === 0) ctx.say(TEXT.missing);
      }
      // the wind whistles through the hole now and then
      function whistle() {
        if (done) return;
        if (!busy && blocks[st.gap] && blocks[st.gap].classList.contains("gap")) sweep(900, 1300, 0.5, "sine", 0.015);
        gustT = ctx.later(whistle, 1800);
      }

      // ---------- Dragging a block (a tap counts too) ----------
      let drag = null;
      function startDrag(e, b, l) {
        e.preventDefault();
        if (done || busy || ctx.ended || drag) return;
        const r = b.getBoundingClientRect();
        drag = { b, l, id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, moved: false, ghost: null };
        try { b.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
      }
      function moveDrag(e) {
        if (!drag || e.pointerId !== drag.id) return;
        if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 8) {
          drag.moved = true;
          drag.ghost = drag.b.cloneNode(true);
          drag.ghost.classList.add("drag");
          document.body.appendChild(drag.ghost);
          drag.b.classList.add("gone");
        }
        if (drag.ghost) {
          drag.ghost.style.left = `${e.clientX - drag.dx}px`; drag.ghost.style.top = `${e.clientY - drag.dy}px`;
          blocks[st.gap].classList.toggle("hot", overGap(e.clientX, e.clientY));
        }
      }
      function endDrag(e) {
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag; drag = null;
        if (d.ghost) d.ghost.remove();
        blocks[st.gap].classList.remove("hot");
        if (!d.moved || overGap(e.clientX, e.clientY)) choose(d.b, d.l);
        else d.b.classList.remove("gone");
      }
      const overGap = (x, y) => { const g = blocks[st.gap].getBoundingClientRect(); return x > g.left - 40 && x < g.right + 40 && y > g.top - 60 && y < g.bottom + 60; };
      sled.addEventListener("pointermove", moveDrag);
      sled.addEventListener("pointerup", endDrag);
      sled.addEventListener("pointercancel", (e) => { if (drag && e.pointerId === drag.id) { if (drag.ghost) drag.ghost.remove(); drag.b.classList.remove("gone"); drag = null; } });

      function centreOf(el) { const s = scene.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 }; }
      function choose(b, l) {
        if (done || busy || ctx.ended) return;
        busy = true;
        ctx.pauseTimer(6000); // the clock stops while it plays out (until you can tap again)
        b.classList.add("gone");
        const g = blocks[st.gap];
        g.classList.remove("gap");
        g.textContent = l;
        g.classList.remove("slam"); void g.offsetWidth; g.classList.add("slam");
        tone(240, 0.08, "square", 0.1);
        if (l === st.answer) cosy(); else crack(b);
      }
      function cosy() {
        hitPips[hits].classList.add("on");
        hits++;
        ctx.say(st.say);
        scene.classList.add("warm");
        peng.classList.remove("cold"); peng.classList.add("cheer");
        [392, 523, 659].forEach((f, i) => tone(f, 0.12, "triangle", 0.08, 0.1 + i * 0.09));
        const c = centreOf(door);
        word(TEXT.cosy[(hits - 1) % TEXT.cosy.length], false, c.x, c.y - H * 0.25);
        ctx.confetti(fx, c.x, c.y - 20, { count: 40 });
        if (hits >= GOAL) { done = true; ctx.win(); return; }
        ctx.pauseTimer(1300 + BEAT_MS);
        ctx.later(() => {
          st = S[++si];
          tone(98, 0.08, "square", 0.1); tone(98, 0.08, "square", 0.1, 0.16);
          showStep();
        }, 1400);
      }
      // CRACK: the block shatters, a gust blows in, BRRR
      function crack(b) {
        missPips[missN].classList.add("x");
        missN++;
        const g = blocks[st.gap], c = centreOf(g);
        noise(0.15, "highpass", 2500, 3500, 0.4);
        ctx.later(() => {
          g.textContent = "";
          for (let k = 0; k < 8 && !reduceMotion; k++) {
            const d = document.createElement("div"); d.className = "igl-bit";
            d.style.left = `${c.x}px`; d.style.top = `${c.y}px`;
            fx.appendChild(d);
            const a = (k / 8) * Math.PI * 2;
            d.animate([{ transform: "translate(0,0)" }, { transform: `translate(${Math.cos(a) * 70}px, ${Math.sin(a) * 50 + 60}px) rotate(200deg)`, opacity: 0 }], { duration: 650, fill: "forwards" });
            ctx.later(() => d.remove(), 670);
          }
          // the gust: snowflakes blow in from the side, through the hole
          noise(0.7, "bandpass", 600, 1800, 0.3);
          for (let k = 0; k < 7 && !reduceMotion; k++) {
            const f = document.createElement("div"); f.className = "igl-gust"; f.textContent = "❄";
            fx.appendChild(f);
            const y = c.y - 30 + Math.random() * 60;
            f.animate([{ transform: `translate(${W + 20}px, ${y - 40}px)` }, { transform: `translate(${c.x}px, ${y}px)` }, { transform: `translate(${-40}px, ${y - 20}px)`, opacity: 0 }],
              { duration: 700, delay: k * 60, fill: "forwards" });
            ctx.later(() => f.remove(), 800 + k * 60);
          }
          peng.classList.remove("cheer"); peng.classList.add("cold");
          word(TEXT.brrr, true, c.x, c.y - H * 0.3);
          sweep(300, 120, 0.3, "square", 0.06);
        }, 250);
        if (missN >= MISSES) { ctx.later(() => { done = true; ctx.lose(); showAnswer(); ctx.say(st.say); }, 700); return; }
        ctx.later(() => {
          g.textContent = "";
          g.classList.add("gap");
          b.classList.remove("gone");
          busy = false;
          ctx.pauseTimer(0);
        }, 1100);
      }
      function showAnswer() { const g = blocks[st.gap]; g.classList.remove("gap"); g.classList.add("answer"); g.textContent = st.answer; }
      function word(text, bad, x, y) {
        const w = document.createElement("div");
        w.className = "igl-word" + (bad ? " bad" : "");
        w.textContent = text;
        w.style.left = `${Math.max(60, Math.min(W - 60, x))}px`; w.style.top = `${Math.max(30, y)}px`;
        fx.appendChild(w);
        ctx.later(() => w.remove(), 1000);
      }
      function replay() { if (!done && st.prompt) ctx.say(st.prompt); }

      ctx.onTimeout(() => { done = true; showAnswer(); peng.classList.add("cold"); ctx.say(st.say); });
      const ro = new ResizeObserver(layout);
      ro.observe(scene);
      showStep();
      whistle();

      // Tutorial: drag the right block into the hole, three times.
      ctx.tutorial(S.map((s) => s.target), async (f) => {
        for (let n = 0; n < GOAL && !done; n++) {
          await f.until(() => !busy && si === n, 5000);
          await f.point(row, 600);
          await f.drag(() => (picks.find((p) => p.l === st.answer) || picks[0]).b, () => blocks[st.gap], 700);
          await f.until(() => hits > n || done, 3000);
          await f.step();
        }
      });
      return () => { done = true; ro.disconnect(); if (drag && drag.ghost) drag.ghost.remove(); };
    },
  });
})();
