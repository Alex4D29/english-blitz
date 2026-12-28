// COOKIE CUTTER — a gap game (the teacher's idea; Core.gapSteps). A big cookie has the word piped on it in
// icing, with one letter missing: a round hole. A picture card sits beside it. Chocolate letters slide back
// and forth on a tray below: drag the right one into the hole (or tap it). It fits, the cookie is done and a
// big monster mouth takes bites out of it (CHOMP!), then the next cookie. A wrong letter doesn't fit: it
// bounces back out (✕). 3 cookies win; 3 bounces and you lose.
(function () {
  const TEXT = {
    name: { en: "Cookie Cutter" },
    icon: "🍪",
    howTo: { en: {
      steps: [
        ["🍪", "The cookie has a word on it, but one letter is missing: there's a hole!"],
        ["👂", "Look at the picture and listen to the word."],
        ["👆", "Drag the chocolate letter that fits into the hole (or tap it). Finish 3 cookies!"],
      ],
      tips: ["A wrong letter won't fit and bounces out. 3 of those and it's over.", "Sight words show the whole word first: watch which letter flies out!"],
    } },
    instruction: { en: "FINISH THE\nCOOKIE!" },
    chomp: ["CHOMP!", "YUM!", "MUNCH!"],
    nope: "DOESN'T FIT!",
    missing: "What's missing?",
  };
  const GOAL = 3, MISSES = 3, BEAT_MS = 900;
  const ICING = ["#ff6fb0", "#2f8fe0", "#ffffff", "#4dd36b", "#b04dff"];

  // The bakery: shelves of bread and cupcakes, a window, a silly baker; the cookie stands on the counter (2026-12-28)
  const BAKERY = '<svg class="ck-view" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="1000" height="560" fill="#ffe3ee"/><g stroke="#ffd0e2" stroke-width="16"><path d="M25 0 V460"/><path d="M75 0 V460"/><path d="M125 0 V460"/><path d="M175 0 V460"/><path d="M225 0 V460"/><path d="M275 0 V460"/><path d="M325 0 V460"/><path d="M375 0 V460"/><path d="M425 0 V460"/><path d="M475 0 V460"/><path d="M525 0 V460"/><path d="M575 0 V460"/><path d="M625 0 V460"/><path d="M675 0 V460"/><path d="M725 0 V460"/><path d="M775 0 V460"/><path d="M825 0 V460"/><path d="M875 0 V460"/><path d="M925 0 V460"/><path d="M975 0 V460"/></g><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><rect x="26" y="112" width="250" height="13" fill="#a5672f"/><rect x="26" y="206" width="250" height="13" fill="#a5672f"/><path d="M44 112 q-8 -30 22 -32 h26 q30 2 22 32 Z" fill="#d9954a"/><path d="M62 84 l6 14 M78 82 l6 14 M94 84 l5 13" stroke-width="3" fill="none"/><path d="M120 112 q-8 -30 22 -32 h26 q30 2 22 32 Z" fill="#d9954a"/><path d="M138 84 l6 14 M154 82 l6 14 M170 84 l5 13" stroke-width="3" fill="none"/><path d="M196 112 q-8 -30 22 -32 h26 q30 2 22 32 Z" fill="#d9954a"/><path d="M214 84 l6 14 M230 82 l6 14 M246 84 l5 13" stroke-width="3" fill="none"/><path d="M52 206 l-5 -20 h34 l-5 20 Z" fill="#fff"/><path d="M45 186 q0 -22 19 -24 q19 2 19 24 Z" fill="#ff8fc0"/><circle cx="64" cy="161" r="5" fill="#e8173c"/><path d="M108 206 l-5 -20 h34 l-5 20 Z" fill="#fff"/><path d="M101 186 q0 -22 19 -24 q19 2 19 24 Z" fill="#8fd3ff"/><circle cx="120" cy="161" r="5" fill="#e8173c"/><path d="M164 206 l-5 -20 h34 l-5 20 Z" fill="#fff"/><path d="M157 186 q0 -22 19 -24 q19 2 19 24 Z" fill="#ffe066"/><circle cx="176" cy="161" r="5" fill="#e8173c"/><path d="M220 206 l-5 -20 h34 l-5 20 Z" fill="#fff"/><path d="M213 186 q0 -22 19 -24 q19 2 19 24 Z" fill="#a8e6a1"/><circle cx="232" cy="161" r="5" fill="#e8173c"/><path d="M724 14 h250 v44 q-21 20 -42 0 q-21 20 -42 0 q-21 20 -42 0 q-21 20 -41 0 q-21 20 -42 0 q-21 20 -41 0 Z" fill="#ff5a9e"/><rect x="744" y="66" width="210" height="150" rx="8" fill="#9fe0ff"/><path d="M746 180 Q800 146 850 176 T952 166 V214 H746 Z" fill="#8fd66a"/><path d="M849 66 V216 M744 140 H954" fill="none"/><g class="ck-baker"><path d="M66 470 V350 Q66 282 134 282 Q202 282 202 350 V470 Z" fill="#7fd0c0"/><path d="M82 470 V392 H186 V470 Z" fill="#fff"/><path d="M80 300 Q50 248 92 242 Q100 212 134 220 Q168 212 176 242 Q218 248 188 300 Z" fill="#fff"/><path d="M80 300 H188" fill="none"/><circle cx="112" cy="328" r="20" fill="#fff"/><circle cx="156" cy="329" r="16" fill="#fff"/><circle cx="118" cy="330" r="8"/><circle cx="160" cy="331" r="7"/><ellipse cx="135" cy="350" rx="13" ry="10" fill="#ff8fa3"/><path d="M106 364 Q134 392 164 364 Z" fill="#5a0f1e"/></g></g></svg>';

  const CSS = `
  .ck-view { position:absolute; left:0; top:0; width:100%; height:100%; pointer-events:none; } .ck-baker { animation:ck-bake 1s steps(4) infinite alternate; } .ck-table.slim .ck-baker { display:none; }
  @keyframes ck-bake { to { transform:translateY(8px); } }
  .ck-counter { position:absolute; left:-6px; right:-6px; bottom:-6px; height:calc(20% + 6px); border:5px solid #111; background:linear-gradient(#fff6e8 0 26%, #111 26% calc(26% + 4px), #c98a4b calc(26% + 4px)); pointer-events:none; }
  .ck { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding-bottom:6px; }
  .ck-top { flex:none; display:flex; gap:10px; }
  .ck-pips { display:flex; gap:4px; }
  .ck-pip { width:24px; height:24px; border:3px solid #111; border-radius:50%; background:#fff; display:flex; align-items:center; justify-content:center; font-size:13px; line-height:1; }
  .ck-pip.on { background:#ffd400; } .ck-pip.on::after { content:"🍪"; } .ck-pip.x { background:#ff5a6e; } .ck-pip.x::after { content:"✕"; color:#fff; }
  .ck-table { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:#ffe3ee; touch-action:none; }
  .ck-cookie { position:absolute; z-index:1; left:46%; top:49%; width:var(--kz); height:var(--kz); transform:translate(-50%, -50%); border-radius:50%; border:6px solid #111;
    background:radial-gradient(circle at 25% 30%, #5a3510 0 4%, transparent 5%), radial-gradient(circle at 70% 25%, #5a3510 0 3.5%, transparent 4.5%), radial-gradient(circle at 65% 75%, #5a3510 0 4%, transparent 5%),
      radial-gradient(circle at 30% 72%, #5a3510 0 3%, transparent 4%), radial-gradient(circle, #e8b26a 0 60%, #c98a4b 100%);
    display:flex; align-items:center; justify-content:center; gap:4px; box-shadow:0 8px 0 rgba(0,0,0,.25); }
  .ck-l { width:var(--lz); height:var(--lz); display:flex; align-items:center; justify-content:center; font-size:calc(var(--lz) * .82); font-weight:900; line-height:1; color:var(--ic);
    -webkit-text-stroke:2px #111; paint-order:stroke fill; text-shadow:0 3px 0 rgba(0,0,0,.3); }
  .ck-l.hole { border-radius:50%; background:#5a3510; box-shadow:inset 0 6px 10px rgba(0,0,0,.6); border:3px dashed #fff3; }
  .ck-l.hole.hot { box-shadow:inset 0 6px 10px rgba(0,0,0,.6), 0 0 0 5px #ffd400; }
  .ck-l.choc { color:#6b3e1a; -webkit-text-stroke:2px #2b1608; }
  .ck-l.answer { box-shadow:0 0 0 5px #ffd400, 0 0 18px 8px #ffd400; border-radius:50%; }
  .ck-bite { position:absolute; width:34%; aspect-ratio:1; border-radius:50%; background:#fff; z-index:2; pointer-events:none; }
  .ck-pic { position:absolute; right:5%; bottom:calc(14% + var(--yz) * 1.12); padding:6px 12px; background:#fff; border:4px solid #111; border-radius:18px; font-size:calc(var(--kz) * .22); line-height:1; z-index:2; }
  /* The tray of chocolate letters */
  .ck-tray { position:relative; flex:none; width:100%; max-width:600px; height:78px; background:#c0c0c8; border:5px solid #111; border-radius:16px; overflow:hidden; touch-action:none; }
  .ck-choc { position:absolute; top:6px; width:62px; height:56px; display:flex; align-items:center; justify-content:center; background:radial-gradient(circle at 30% 30%, #8a5a2b, #5a3510);
    border:4px solid #111; border-radius:50%; font-size:2rem; font-weight:900; color:#ffe8c4; line-height:1; cursor:grab; touch-action:none; }
  .ck-choc.drag { position:fixed; z-index:200; pointer-events:none; }
  .ck-choc.gone { visibility:hidden; }
  .ck-fx { position:absolute; inset:0; pointer-events:none; z-index:8; overflow:visible; }
  .ck-word { position:absolute; transform:translate(-50%, -50%) rotate(-8deg); font-size:2rem; color:#ffd400; -webkit-text-stroke:2px #111; paint-order:stroke fill; text-shadow:0 4px 0 #111;
    white-space:nowrap; animation:ck-word 1s ease-out forwards; }
  .ck-word.bad { color:#ff4d6d; }
  .ck-me { position:absolute; right:4%; bottom:12%; z-index:2; pointer-events:none; } /* you, waiting for a cookie */
  .ck-crumb { position:absolute; width:10px; height:8px; border-radius:40%; background:#c98a4b; border:2px solid #5a3510; z-index:6; pointer-events:none; }
  .ck-mouth { position:absolute; width:calc(var(--kz) * .7); height:calc(var(--kz) * .5); z-index:7; pointer-events:none; border-radius:50% 50% 45% 45%; background:#5a0f1e; border:6px solid #111; }
  .ck-mouth::before { content:""; position:absolute; left:5%; right:5%; top:0; height:24%; background:repeating-linear-gradient(90deg, #fff 0 18%, #ddd 18% 22%); }
  @keyframes ck-word { from { opacity:1; scale:.5; } 25% { scale:1.15; } 75% { opacity:1; } to { opacity:0; translate:0 -40px; } }
  @media (prefers-reduced-motion: reduce) { .ck-word, .ck-baker { animation:none !important; } }
  `;
  function injectCss() { if (document.getElementById("ck-css")) return; const s = document.createElement("style"); s.id = "ck-css"; s.textContent = CSS; document.head.appendChild(s); }

  registerMicrogame({
    id: "cookie-cutter",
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
      const speed = ctx.speed || 1, pace = 0.6 + 0.4 * speed;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { tone, sweep, noise } = ctx.sfx;
      const N = speed >= 1.75 ? 4 : 3;
      const S = ctx.gapSteps(GOAL, N, { lowercase: true });
      let si = 0, st = S[0], hits = 0, missN = 0, done = false, busy = true;

      const wrap = document.createElement("div");
      wrap.className = "ck";
      wrap.innerHTML = `<div class="ck-top"><div class="ck-pips hits">${'<span class="ck-pip"></span>'.repeat(GOAL)}</div><div class="ck-pips miss">${'<span class="ck-pip"></span>'.repeat(MISSES)}</div></div>` +
        '<div class="ck-table">' + BAKERY + '<div class="ck-counter"></div><div class="ck-me"></div><div class="ck-cookie"></div><div class="ck-pic"></div><div class="ck-fx"></div></div><div class="ck-tray"></div>';
      ctx.root.appendChild(wrap);
      const table = wrap.querySelector(".ck-table"), cookie = wrap.querySelector(".ck-cookie"), pic = wrap.querySelector(".ck-pic"), tray = wrap.querySelector(".ck-tray"), fx = wrap.querySelector(".ck-fx");
      const hitPips = wrap.querySelector(".hits").children, missPips = wrap.querySelector(".miss").children;
      // Your character waits at the counter the whole time, then leans over and munches each cookie.
      const me = wrap.querySelector(".ck-me"), fig = window.Mascot.el("var(--yz)");
      me.appendChild(fig);
      pic.addEventListener("pointerdown", (e) => { e.preventDefault(); replay(); });

      let W = 0, H = 0, kz = 200;
      function layout() {
        W = table.clientWidth; H = table.clientHeight;
        kz = Math.max(140, Math.min(H * 0.84, W * 0.6, 460));
        table.classList.toggle("slim", W < 760); // (no room for the baker)
        table.style.setProperty("--yz", `${Math.max(70, Math.min(W * 0.24, H * 0.42, 250))}px`);
        table.style.setProperty("--kz", `${kz}px`);
        table.style.setProperty("--lz", `${Math.min(kz * 0.24, (kz * 0.78) / st.cells.length)}px`);
      }

      let ls = [], chocs = [];
      function showStep() {
        cookie.innerHTML = "";
        cookie.getAnimations().forEach((a) => a.cancel());
        cookie.style.transition = "none"; cookie.style.transform = ""; // (a whole new cookie)
        const ic = ICING[si % ICING.length];
        ls = st.cells.map((l) => {
          const el = document.createElement("div");
          el.className = "ck-l";
          el.style.setProperty("--ic", ic);
          el.textContent = l;
          cookie.appendChild(el);
          return el;
        });
        pic.textContent = st.pic || (st.kind === "letter" ? "🔤" : "🔊") /* (🔤: alphabet order) */;
        layout();
        tray.innerHTML = "";
        chocs = st.options.map((l, k) => {
          const el = document.createElement("div");
          el.className = "ck-choc";
          el.textContent = l;
          el.addEventListener("pointerdown", (e) => startDrag(e, c));
          tray.appendChild(el);
          const c = { el, l, x: 20 + k * 90, dir: k % 2 ? -1 : 1 };
          return c;
        });
        busy = true;
        const openGap = () => { const g = ls[st.gap]; g.textContent = ""; g.classList.add("hole"); busy = false; };
        if (st.showFirst) {
          ctx.pauseTimer(1500);
          ctx.later(() => {
            if (!reduceMotion) ls[st.gap].animate([{ transform: "none" }, { transform: "translateY(-160%) rotate(40deg) scale(.6)", opacity: 0 }], { duration: 450, easing: "ease-in" });
            sweep(600, 1400, 0.25, "triangle", 0.07);
            ctx.later(openGap, 430);
          }, 1050);
        } else openGap();
        if (st.prompt) ctx.say(st.prompt); else if (si === 0) ctx.say(TEXT.missing);
      }

      // The chocolates slide back and forth on the tray.
      let last = null;
      function frame(ts) {
        const dt = last == null ? 0 : Math.min(50, ts - last) / 1000;
        last = ts;
        const TW = tray.clientWidth, v = 50 * pace;
        chocs.forEach((c) => {
          if (drag && drag.c === c) return;
          c.x += c.dir * v * dt;
          if (c.x < 6) { c.x = 6; c.dir = 1; }
          if (c.x > TW - 74) { c.x = TW - 74; c.dir = -1; }
          c.el.style.left = `${c.x}px`;
        });
        if (!ctx.ended) ctx.raf(frame);
      }

      // ---------- Dragging a chocolate (a tap counts too) ----------
      let drag = null;
      function startDrag(e, c) {
        e.preventDefault();
        if (done || busy || ctx.ended || drag) return;
        const r = c.el.getBoundingClientRect();
        drag = { c, id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, moved: false, ghost: null };
        try { c.el.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
      }
      tray.addEventListener("pointermove", (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 8) {
          drag.moved = true;
          drag.ghost = drag.c.el.cloneNode(true);
          drag.ghost.classList.add("drag");
          document.body.appendChild(drag.ghost);
          drag.c.el.classList.add("gone");
        }
        if (drag.ghost) {
          drag.ghost.style.left = `${e.clientX - drag.dx}px`; drag.ghost.style.top = `${e.clientY - drag.dy}px`;
          ls[st.gap].classList.toggle("hot", overHole(e.clientX, e.clientY));
        }
      });
      tray.addEventListener("pointerup", (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag; drag = null;
        if (d.ghost) d.ghost.remove();
        ls[st.gap].classList.remove("hot");
        if (!d.moved || overHole(e.clientX, e.clientY)) choose(d.c);
        else d.c.el.classList.remove("gone");
      });
      tray.addEventListener("pointercancel", (e) => { if (drag && e.pointerId === drag.id) { if (drag.ghost) drag.ghost.remove(); drag.c.el.classList.remove("gone"); drag = null; } });
      const overHole = (x, y) => { const g = ls[st.gap].getBoundingClientRect(); return x > g.left - 50 && x < g.right + 50 && y > g.top - 60 && y < g.bottom + 60; };

      function choose(c) {
        if (done || busy || ctx.ended) return;
        busy = true; ctx.pauseTimer(6000);
        c.el.classList.add("gone");
        if (c.l === st.answer) eat(); else bounce(c);
      }
      // It fits! Then a big mouth takes three bites out of the cookie.
      function eat() {
        const g = ls[st.gap];
        g.classList.remove("hole"); g.classList.add("choc");
        g.textContent = st.answer;
        tone(700, 0.06, "sine", 0.1); tone(1000, 0.08, "sine", 0.1, 0.06); // pop in
        hitPips[hits].classList.add("on");
        hits++;
        ctx.say(st.say);
        const cr = cookie.getBoundingClientRect(), tr = table.getBoundingClientRect();
        const cx = cr.left - tr.left + cr.width / 2, cy = cr.top - tr.top + cr.height / 2;
        // Your character leans over from its place at the counter and munches it: it shrinks with each bite, crumbs fly.
        const mr = me.getBoundingClientRect(), gx = cr.right - cr.width * 0.2 - mr.left, gy = cr.top + cr.height * 0.5 - (mr.top + mr.height * 0.5);
        window.Mascot.mood(fig, "eat");
        me.style.zIndex = 7;
        const go = me.animate([{ transform: "none" }, { transform: `translate(${gx}px, ${gy}px)`, offset: 0.18 }, { transform: `translate(${gx}px, ${gy}px)`, offset: 0.82 }, { transform: "none" }], { duration: reduceMotion ? 1 : 1750, easing: "ease-in-out" });
        void go;
        ctx.later(() => { me.style.zIndex = ""; window.Mascot.mood(fig, done ? "cheer" : null); }, 1750);
        [0.72, 0.44, 0.12].forEach((sc, k) => ctx.later(() => {
          if (!reduceMotion) me.animate([{ translate: "0 0" }, { translate: `${-kz * 0.18}px 0` }, { translate: "0 0" }], { duration: 220 }); // lean in, CHOMP
          cookie.style.transition = "transform .15s"; cookie.style.transform = `translate(-50%, -50%) scale(${sc})`;
          noise(0.08, "bandpass", 900, 500, 0.5); tone(120, 0.06, "square", 0.08);
          word(TEXT.chomp[k], false, cx, cy - kz * 0.6);
          for (let n = 0; n < 6 && !reduceMotion; n++) {
            const c = document.createElement("div");
            c.className = "ck-crumb";
            c.style.left = `${cx + kz * 0.25}px`; c.style.top = `${cy}px`;
            fx.appendChild(c);
            const a = Math.random() * Math.PI * 2, d = kz * (0.2 + Math.random() * 0.3);
            c.animate([{ transform: "translate(0,0)" }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d + kz * 0.3}px)`, opacity: 0 }], { duration: 600, fill: "forwards" });
            ctx.later(() => c.remove(), 620);
          }
        }, 450 + k * 380));
        ctx.later(() => ctx.confetti(fx, cx, cy, { count: 30 }), 1600);
        if (hits >= GOAL) { done = true; ctx.win(); return; }
        ctx.pauseTimer(1800 + BEAT_MS);
        ctx.later(() => {
          st = S[++si];
          tone(98, 0.08, "square", 0.1); tone(98, 0.08, "square", 0.1, 0.16);
          showStep();
        }, 1900);
      }
      // It doesn't fit: it bounces back out onto the tray.
      function bounce(c) {
        missPips[missN].classList.add("x");
        missN++;
        const g = ls[st.gap];
        if (!reduceMotion) g.animate([{ transform: "none" }, { transform: "scale(1.3)" }, { transform: "none" }], { duration: 250 });
        sweep(300, 600, 0.12, "square", 0.08); sweep(600, 250, 0.2, "square", 0.08, 0.12); // boing-oing
        const gr = g.getBoundingClientRect(), tr = table.getBoundingClientRect();
        word(TEXT.nope, true, gr.left - tr.left + gr.width / 2, gr.top - tr.top - 30);
        if (missN >= MISSES) { done = true; ctx.lose(); showAnswer(); ctx.say(st.say); return; }
        ctx.later(() => { c.el.classList.remove("gone"); busy = false; ctx.pauseTimer(0); }, 500);
      }
      function showAnswer() { const g = ls[st.gap]; g.classList.remove("hole"); g.classList.add("answer"); g.textContent = st.answer; }
      function word(text, bad, x, y) {
        const w = document.createElement("div");
        w.className = "ck-word" + (bad ? " bad" : "");
        w.textContent = text;
        w.style.left = `${Math.max(70, Math.min(W - 70, x))}px`; w.style.top = `${Math.max(64, y)}px`;
        fx.appendChild(w);
        ctx.later(() => w.remove(), 1000);
      }
      function replay() { if (!done && st.prompt) ctx.say(st.prompt); }

      ctx.onTimeout(() => { done = true; showAnswer(); ctx.say(st.say); });
      const ro = new ResizeObserver(layout);
      ro.observe(table);
      showStep();
      ctx.raf(frame);

      // Tutorial: drag the right chocolate into the hole, three times.
      ctx.tutorial(S.map((s) => s.target), async (f) => {
        for (let n = 0; n < GOAL && !done; n++) {
          await f.until(() => !busy && si === n, 5000);
          await f.point(cookie, 600);
          await f.drag(() => (chocs.find((c) => c.l === st.answer) || chocs[0]).el, () => ls[st.gap], 700);
          await f.until(() => hits > n || done, 3500);
          await f.step(); // (a tutorial shows a step or two, then cuts to the child's turn)
        }
      });
      return () => { done = true; ro.disconnect(); if (drag && drag.ghost) drag.ghost.remove(); };
    },
  });
})();
