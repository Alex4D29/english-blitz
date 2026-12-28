// BRIDGE BUILDER — a gap game (the teacher's idea; Core.gapSteps). Your character stands on a riverbank; a
// bridge of letter planks spells the word across the water, one plank missing. The far bank's sign shows
// the picture. Drag the right plank from the pile into the gap (or just tap it): it slots in and your
// character trots across, then a beat and the next river. A wrong plank cracks and your character falls in:
// SPLASH (✕), and climbs back. 3 crossings win; 3 splashes and you lose.
(function () {
  const TEXT = {
    name: { en: "Bridge Builder" },
    icon: "🌉",
    howTo: { en: {
      steps: [
        ["🌉", "The bridge spells a word, but one plank is missing!"],
        ["👂", "Look at the picture and listen to the word."],
        ["👆", "Drag the plank that fixes the word into the gap (or tap it). Cross 3 rivers!"],
      ],
      tips: ["A wrong plank cracks, SPLASH! 3 splashes and it's over.", "Sight words show the whole word first: watch which letter flies out!"],
    } },
    instruction: { en: "BUILD THE\nBRIDGE!" },
    across: ["MADE IT!", "HOORAY!", "ACROSS!"],
    splash: "SPLASH!",
    missing: "What's missing?",
  };
  const GOAL = 3, MISSES = 3, BEAT_MS = 900;

  // The canyon, drawn to fit (2026-12-28: it was a plain gap): rocky banks with grass on top, palms, mountains behind.
  function canyon(W, H, rl) {
    const g = H * 0.4, k = Math.max(0.5, Math.min(1.25, H / 560));
    const palm = (x, s) => `<g transform="translate(${x} ${g}) scale(${s})"><path d="M-7 2 Q4 -50 -4 -96 L9 -96 Q18 -48 9 2 Z" fill="#a86d34"/><path d="M2 -98 Q-34 -128 -58 -92 Q-28 -104 2 -98 Q-40 -98 -46 -62 Q-20 -92 2 -98 Q42 -128 62 -92 Q34 -106 2 -98 Q44 -98 50 -60 Q24 -92 2 -98 Z" fill="#3f9d3c"/><circle cx="-3" cy="-90" r="7" fill="#6b3f1d"/><circle cx="9" cy="-89" r="7" fill="#6b3f1d"/></g>`;
    const bank = (out, edge) => { // a rock face, stepped on the river side, with grass hanging over the top
      const e = (d) => edge + (out < edge ? -d : d);
      return `<path d="M${out} ${g} H${edge} L${e(10)} ${g + (H - g) * 0.34} L${e(-6)} ${g + (H - g) * 0.4} L${e(12)} ${g + (H - g) * 0.72} L${e(-4)} ${H + 8} H${out} Z" fill="#c98a4b"/>` +
        `<path d="M${out} ${g + (H - g) * 0.36} H${e(16)} M${out} ${g + (H - g) * 0.7} H${e(18)}" stroke="#a86d34" stroke-width="7" fill="none"/>` +
        `<path d="M${out} ${g - 3} H${edge} v${14 * k} q${(out - edge) / 12} ${16 * k} ${(out - edge) / 6} 0 q${(out - edge) / 12} ${16 * k} ${(out - edge) / 6} 0 q${(out - edge) / 12} ${16 * k} ${(out - edge) / 6} 0 q${(out - edge) / 12} ${16 * k} ${(out - edge) / 6} 0 q${(out - edge) / 12} ${16 * k} ${(out - edge) / 6} 0 q${(out - edge) / 12} ${16 * k} ${(out - edge) / 6} 0 Z" fill="#6cc04a"/>`;
    };
    return `<g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><circle cx="${W * 0.5}" cy="${H * 0.12}" r="${30 * k}" fill="#ffe14d"/>` +
      `<path d="M${rl * 0.6} ${g + 8} L${W * 0.3} ${H * 0.17} L${W * 0.42} ${H * 0.3} L${W * 0.55} ${H * 0.2} L${W * 0.7} ${H * 0.32} L${W * 0.78} ${H * 0.24} L${W - rl * 0.5} ${g + 8} Z" fill="#e3a873"/>` +
      `${palm(rl * 0.16, k * 0.95)}${bank(-8, rl)}${bank(W + 8, W - rl)}</g>`;
  }
  // A googly-eyed crocodile who waits underneath, hoping
  const CROC = '<svg viewBox="0 0 260 130" stroke="#111" stroke-width="4.5" stroke-linejoin="round" aria-hidden="true"><path d="M250 104 Q222 62 176 62 Q150 34 112 60 L104 96 Q150 124 250 104 Z" fill="#3fae4a"/><path d="M176 62 l10 -16 l10 20 M202 68 l12 -13 l7 20" fill="#2f8a3a"/>' +
    '<g class="jaw"><path d="M122 74 Q70 44 14 52 Q4 58 12 70 L118 90 Z" fill="#4fc45a"/><path d="M22 72 l7 13 l9 -10 l8 13 l9 -10 l8 13 l9 -10 l8 13 l9 -9" fill="#fff"/><circle cx="24" cy="56" r="3" fill="#111"/></g><path d="M118 88 L20 92 Q8 100 18 108 Q80 124 124 108 Z" fill="#4fc45a"/><path d="M34 93 l7 -11 l8 11 l8 -11 l8 11 l8 -11 l8 11" fill="#fff"/>' +
    '<circle cx="112" cy="46" r="21" fill="#fff"/><circle cx="146" cy="42" r="17" fill="#fff"/><g class="pup" stroke="none"><circle cx="108" cy="40" r="9"/><circle cx="143" cy="37" r="7.5"/></g></svg>';

  const CSS = `
  .bd-scn { position:absolute; left:0; top:0; width:100%; height:100%; pointer-events:none; }
  .bd-croc { position:absolute; left:50%; bottom:5%; width:var(--crz); margin-left:calc(var(--crz) / -2); z-index:2; pointer-events:none; transition:left .35s ease-out; animation:bd-bob 1.5s ease-in-out infinite alternate; }
  .bd-croc svg { display:block; width:100%; overflow:visible; } .bd-croc .jaw { transform-origin:118px 90px; animation:bd-jaw 1.5s ease-in-out infinite alternate; }
  .bd-croc.bonk .jaw { animation:bd-jaw .12s linear infinite alternate; }
  .bd-wave { position:absolute; left:var(--rl); right:var(--rl); bottom:0; height:12%; background:#2f8fe0; opacity:.75; z-index:2; border-top:4px solid #bfe6ff; }
  @keyframes bd-bob { from { transform:translateY(5px) rotate(-1.5deg); } to { transform:translateY(-5px) rotate(1.5deg); } }
  @keyframes bd-jaw { from { transform:rotate(0); } to { transform:rotate(17deg); } }
  .bd { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding-bottom:6px; }
  .bd-top { flex:none; display:flex; gap:10px; }
  .bd-pips { display:flex; gap:4px; }
  .bd-pip { width:24px; height:24px; border:3px solid #111; border-radius:50%; background:#fff; display:flex; align-items:center; justify-content:center; font-size:13px; line-height:1; }
  .bd-pip.on { background:#ffd400; } .bd-pip.on::after { content:"🌉"; } .bd-pip.x { background:#5ec8ff; } .bd-pip.x::after { content:"💦"; }
  .bd-scene { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:#8fd8ff; touch-action:none; }
  .bd-river { position:absolute; left:var(--rl); right:var(--rl); top:58%; bottom:0; background:repeating-linear-gradient(180deg, #2f8fe0 0 20px, #3a9cf0 20px 40px); border-top:5px solid #111; animation:bd-flow 1s linear infinite; }
  .bd-sign { position:absolute; right:3%; bottom:calc(60% + var(--pz) * .3); padding:4px 10px; background:#f4d28a; border:4px solid #111; border-radius:10px; font-size:calc(var(--pz) * .8); line-height:1; z-index:2; }
  .bd-sign::after { content:""; position:absolute; left:45%; top:100%; width:10%; height:calc(var(--pz) * .3); background:#6b4a1f; border:3px solid #111; z-index:-1; }
  .bd-bridge { position:absolute; left:var(--rl); right:var(--rl); top:calc(40% - 5px); height:var(--pz); display:flex; z-index:2; }
  .bd-plank { flex:1; height:100%; margin:0 -2px; display:flex; align-items:center; justify-content:center; background:linear-gradient(#c98a4b, #a86d34); border:4px solid #111; border-radius:6px;
    font-size:calc(var(--pz) * .6); font-weight:900; color:#fff; -webkit-text-stroke:1.5px #111; paint-order:stroke fill; line-height:1; }
  .bd-plank.gap { background:transparent; border-style:dashed; border-color:#fff; color:transparent; -webkit-text-stroke:0; animation:bd-gap .5s ease-in-out infinite alternate; }
  .bd-plank.gap.hot { background:rgba(255,230,120,.5); }
  .bd-plank.answer { box-shadow:0 0 0 5px #ffd400, 0 0 18px 8px #ffd400; }
  .bd-me { position:absolute; left:0; top:0; z-index:3; pointer-events:none; }
  .bd-me .ms { margin:calc(var(--mez) * -1) 0 0 calc(var(--mez) * -.5); }
  /* The pile of planks to choose from */
  .bd-pile { flex:none; display:flex; gap:10px; justify-content:center; padding:0 8px; min-height:66px; }
  .bd-pick { width:clamp(84px, 10vw, 118px); height:clamp(58px, 9vh, 76px); display:flex; align-items:center; justify-content:center; background:linear-gradient(#c98a4b, #a86d34); border:5px solid #111; border-radius:10px;
    box-shadow:0 5px 0 #111; font-size:clamp(2rem, 6vh, 2.8rem); font-weight:900; color:#fff; -webkit-text-stroke:1.5px #111; paint-order:stroke fill; line-height:1; touch-action:none; cursor:grab; }
  .bd-pick.drag { position:fixed; z-index:200; pointer-events:none; box-shadow:0 12px 0 rgba(0,0,0,.4); }
  .bd-pick.gone { visibility:hidden; }
  .bd-fx { position:absolute; inset:0; pointer-events:none; z-index:8; overflow:visible; }
  .bd-word { position:absolute; transform:translate(-50%, -50%) rotate(-8deg); font-size:2rem; color:#ffd400; -webkit-text-stroke:2px #111; paint-order:stroke fill; text-shadow:0 4px 0 #111;
    white-space:nowrap; animation:bd-word 1s ease-out forwards; }
  .bd-word.bad { color:#5ec8ff; }
  .bd-drop { position:absolute; width:12px; height:12px; margin:-6px 0 0 -6px; background:#bfe6ff; border:2px solid #111; border-radius:50%; }
  @keyframes bd-flow { to { background-position:0 40px; } }
  @keyframes bd-gap { to { border-color:#ffd400; } }
  @keyframes bd-word { from { opacity:1; scale:.5; } 25% { scale:1.15; } 75% { opacity:1; } to { opacity:0; translate:0 -40px; } }
  @media (prefers-reduced-motion: reduce) { .bd-croc, .bd-croc .jaw, .bd-river, .bd-plank.gap, .bd-word { animation:none !important; } }
  `;
  function injectCss() { if (document.getElementById("bd-css")) return; const s = document.createElement("style"); s.id = "bd-css"; s.textContent = CSS; document.head.appendChild(s); }

  registerMicrogame({
    id: "bridge-builder",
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
      wrap.className = "bd";
      wrap.innerHTML = `<div class="bd-top"><div class="bd-pips hits">${'<span class="bd-pip"></span>'.repeat(GOAL)}</div><div class="bd-pips miss">${'<span class="bd-pip"></span>'.repeat(MISSES)}</div></div>` +
        '<div class="bd-scene"><div class="bd-river"></div><svg class="bd-scn" aria-hidden="true"></svg><div class="bd-croc">' + CROC + '</div><div class="bd-wave"></div><div class="bd-sign"></div><div class="bd-bridge"></div><div class="bd-me"></div><div class="bd-fx"></div></div><div class="bd-pile"></div>';
      ctx.root.appendChild(wrap);
      const scene = wrap.querySelector(".bd-scene"), bridge = wrap.querySelector(".bd-bridge"), sign = wrap.querySelector(".bd-sign"), meBox = wrap.querySelector(".bd-me");
      const scn = wrap.querySelector(".bd-scn"), croc = wrap.querySelector(".bd-croc");
      const pile = wrap.querySelector(".bd-pile"), fx = wrap.querySelector(".bd-fx");
      const hitPips = wrap.querySelector(".hits").children, missPips = wrap.querySelector(".miss").children;
      sign.addEventListener("pointerdown", (e) => { e.preventDefault(); replay(); });
      const me = window.Mascot.el("var(--mez)");
      meBox.appendChild(me);

      let W = 0, H = 0, rl = 60, pz = 50;
      function layout() {
        W = scene.clientWidth; H = scene.clientHeight;
        rl = Math.max(50, W * 0.16);
        pz = Math.max(34, Math.min((W - rl * 2) / (st.cells.length + 0.3), H * 0.2, 120));
        scene.style.setProperty("--rl", `${rl}px`); scene.style.setProperty("--pz", `${pz}px`);
        scene.style.setProperty("--mez", `${Math.max(50, Math.min(rl * 1.1, H * 0.32, 160))}px`);
        scene.style.setProperty("--crz", `${Math.min((W - rl * 2) * 0.62, H * 0.62, 330)}px`);
        scn.setAttribute("viewBox", `0 0 ${W} ${H}`);
        scn.innerHTML = canyon(W, H, rl);
        if (!walking) placeMe(rl * 0.55);
      }
      let walking = false;
      const placeMe = (x, y) => { meBox.style.transform = `translate(${x}px, ${y != null ? y : H * 0.4 - 2}px)`; };

      let planks = [], picks = [];
      function showStep() {
        bridge.innerHTML = "";
        planks = st.cells.map((l) => {
          const p = document.createElement("div");
          p.className = "bd-plank";
          p.textContent = l;
          bridge.appendChild(p);
          return p;
        });
        sign.textContent = st.pic || (st.kind === "letter" ? "🔤" : "🔊") /* (🔤: alphabet order) */;
        window.Mascot.mood(me, null);
        walking = false;
        layout();
        pile.innerHTML = "";
        picks = st.options.map((l) => {
          const b = document.createElement("div");
          b.className = "bd-pick";
          b.textContent = l;
          b.addEventListener("pointerdown", (e) => startDrag(e, b, l));
          pile.appendChild(b);
          return { b, l };
        });
        busy = true;
        const openGap = () => { planks[st.gap].classList.add("gap"); busy = false; };
        if (st.showFirst) {
          ctx.pauseTimer(1500);
          ctx.later(() => {
            if (!reduceMotion) planks[st.gap].animate([{ transform: "none" }, { transform: "translateY(160%) rotate(30deg)", opacity: 0.2 }, { transform: "none", opacity: 1 }], { duration: 460 });
            sweep(600, 1400, 0.25, "triangle", 0.07);
            ctx.later(openGap, 300);
          }, 1050);
        } else openGap();
        if (st.prompt) ctx.say(st.prompt); else if (si === 0) ctx.say(TEXT.missing);
      }

      // ---------- Dragging a plank (a tap counts too) ----------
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
          planks[st.gap].classList.toggle("hot", overGap(e.clientX, e.clientY));
        }
      }
      function endDrag(e) {
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag; drag = null;
        if (d.ghost) d.ghost.remove();
        planks[st.gap].classList.remove("hot");
        if (!d.moved || overGap(e.clientX, e.clientY)) choose(d.b, d.l);
        else d.b.classList.remove("gone"); // dropped somewhere else: back to the pile
      }
      const overGap = (x, y) => { const g = planks[st.gap].getBoundingClientRect(); return x > g.left - 40 && x < g.right + 40 && y > g.top - 60 && y < g.bottom + 60; };
      pile.addEventListener("pointermove", moveDrag);
      pile.addEventListener("pointerup", endDrag);
      pile.addEventListener("pointercancel", (e) => { if (drag && e.pointerId === drag.id) { if (drag.ghost) drag.ghost.remove(); drag.b.classList.remove("gone"); drag = null; } });

      function choose(b, l) {
        if (done || busy || ctx.ended) return;
        busy = true; ctx.pauseTimer(6000);
        b.classList.add("gone");
        const g = planks[st.gap];
        g.classList.remove("gap");
        g.textContent = l;
        tone(220, 0.08, "square", 0.1); // clunk
        if (l === st.answer) cross(); else crack(b);
      }
      // Your character trots across.
      function cross() {
        hitPips[hits].classList.add("on");
        hits++;
        ctx.say(st.say);
        walking = true;
        window.Mascot.mood(me, "cheer");
        const y = H * 0.4 - 2;
        if (!reduceMotion) meBox.animate([{ transform: `translate(${rl * 0.55}px, ${y}px)` }, { transform: `translate(${W - rl * 0.55}px, ${y}px)` }], { duration: 900, easing: "ease-in-out", fill: "forwards" });
        for (let k = 0; k < 6; k++) tone(500 + k * 60, 0.05, "square", 0.05, k * 0.14); // patter
        ctx.later(() => { word(TEXT.across[(hits - 1) % TEXT.across.length], false, W - rl, H * 0.25); ctx.confetti(fx, W - rl * 0.6, H * 0.3, { count: 40 }); }, 900);
        if (hits >= GOAL) { done = true; ctx.win(); return; }
        ctx.pauseTimer(1400 + BEAT_MS);
        ctx.later(() => {
          meBox.getAnimations().forEach((a) => a.cancel());
          st = S[++si];
          tone(98, 0.08, "square", 0.1); tone(98, 0.08, "square", 0.1, 0.16);
          showStep();
        }, 1500);
      }
      // CRACK… SPLASH: your character falls in, climbs back out.
      function crack(b) {
        missPips[missN].classList.add("x");
        missN++;
        const g = planks[st.gap];
        const y = H * 0.4 - 2, gx = g.getBoundingClientRect().left - scene.getBoundingClientRect().left + g.clientWidth / 2;
        noise(0.15, "highpass", 2000, 3000, 0.4); // crack
        croc.style.left = `${gx}px`; // (it scoots under you, and you land on its head)
        ctx.later(() => { croc.classList.add("bonk"); tone(180, 0.12, "square", 0.1); }, 680);
        ctx.later(() => { croc.classList.remove("bonk"); croc.style.left = ""; }, 1500);
        walking = true;
        if (!reduceMotion) {
          meBox.animate([{ transform: `translate(${rl * 0.55}px, ${y}px)` }, { transform: `translate(${gx}px, ${y}px)`, offset: 0.5 }, { transform: `translate(${gx}px, ${H * 0.8}px)` }], { duration: 700, easing: "ease-in", fill: "forwards" });
          g.animate([{ transform: "none" }, { transform: "translateY(300%) rotate(60deg)", opacity: 0 }], { duration: 600, delay: 300, fill: "forwards" });
        }
        ctx.later(() => {
          noise(0.5, "lowpass", 1400, 200, 0.6); sweep(500, 150, 0.4, "sine", 0.1); // SPLASH
          window.Mascot.mood(me, "sad");
          word(TEXT.splash, true, gx, H * 0.55);
          for (let k = 0; k < 10 && !reduceMotion; k++) {
            const d = document.createElement("div"); d.className = "bd-drop";
            d.style.left = `${gx}px`; d.style.top = `${H * 0.7}px`;
            fx.appendChild(d);
            const a = Math.PI + (k / 9) * Math.PI;
            d.animate([{ transform: "translate(0,0)" }, { transform: `translate(${Math.cos(a) * 80}px, ${Math.sin(a) * 80}px)`, opacity: 0 }], { duration: 600, fill: "forwards" });
            ctx.later(() => d.remove(), 620);
          }
        }, 700);
        if (missN >= MISSES) { ctx.later(() => { done = true; ctx.lose(); showAnswer(); ctx.say(st.say); }, 750); return; }
        ctx.later(() => {
          meBox.getAnimations().forEach((a) => a.cancel());
          g.getAnimations().forEach((a) => a.cancel());
          walking = false;
          placeMe(rl * 0.55);
          window.Mascot.mood(me, null);
          g.textContent = "";
          g.classList.add("gap");
          b.classList.remove("gone");
          busy = false; ctx.pauseTimer(0);
        }, 1500);
      }
      function showAnswer() { const g = planks[st.gap]; g.getAnimations().forEach((a) => a.cancel()); g.classList.remove("gap"); g.classList.add("answer"); g.textContent = st.answer; }
      function word(text, bad, x, y) {
        const w = document.createElement("div");
        w.className = "bd-word" + (bad ? " bad" : "");
        w.textContent = text;
        w.style.left = `${Math.max(60, Math.min(W - 60, x))}px`; w.style.top = `${y}px`;
        fx.appendChild(w);
        ctx.later(() => w.remove(), 1000);
      }
      function replay() { if (!done && st.prompt) ctx.say(st.prompt); }

      ctx.onTimeout(() => { done = true; showAnswer(); window.Mascot.mood(me, "sad"); ctx.say(st.say); });
      const ro = new ResizeObserver(layout);
      ro.observe(scene);
      showStep();

      // Tutorial: drag the right plank into the gap, three times.
      ctx.tutorial(S.map((s) => s.target), async (f) => {
        for (let n = 0; n < GOAL && !done; n++) {
          await f.until(() => !busy && si === n, 5000);
          await f.point(bridge, 600);
          await f.drag(() => (picks.find((p) => p.l === st.answer) || picks[0]).b, () => planks[st.gap], 700);
          await f.until(() => hits > n || done, 3000);
          await f.step(); // (a tutorial shows a step or two, then cuts to the child's turn)
        }
      });
      return () => { done = true; ro.disconnect(); if (drag && drag.ghost) drag.ghost.remove(); };
    },
  });
})();
