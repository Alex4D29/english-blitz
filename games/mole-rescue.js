// MOLE RESCUE (2026-12-29): a rhythm game (`choiceSteps`, 3 rounds) with digging. Moles are stuck in little caves under the grass, each
// holding a sign. Hold a finger in the soil and your character tunnels towards it (from the grass above, or from the nearest bit of
// tunnel). Reach the right mole and it zooms up the tunnel and out: FREE! Reach a wrong one and water squirts out: SPLOOSH!
// (✕, 2 lose). Only a tap? DIG! (a finger going down from the grass).
(function () {
  const NEED = 3, SPEED = 0.36; // (digging: stage heights a second; 0.55 got there too fast)
  const TEXT = {
    name: { en: "Mole Rescue" }, icon: "🕳️", instruction: { en: "DIG TO THE\nRIGHT MOLE!" },
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find the mole with it."],
        ["👆", "Put your finger on the ground and slide it down to that mole. You dig a tunnel!"],
        ["🎉", "Dig out 3 moles to win."],
      ],
      tips: ["Keep your finger down and you keep digging.", "A wrong cave is full of water. SPLOOSH! Two of those and you lose.", "Tap the card to hear it again."],
    } }),
    free: ["FREE!", "WAHOO!", "FRESH AIR!"], dig: "DIG!", sayDig: "Dig down to the mole!", splash: "SPLOOSH!", win: "HOLE-Y MOLEY!",
  };
  const MOLE = `<svg viewBox="0 0 160 170"><g stroke="#111" stroke-width="6" stroke-linejoin="round"><path d="M80 10 Q142 10 142 92 Q142 162 80 162 Q18 162 18 92 Q18 10 80 10Z" fill="#7b6a86"/><path d="M80 78 Q118 78 118 124 Q118 160 80 160 Q42 160 42 124 Q42 78 80 78Z" fill="#cdbfd6"/><ellipse cx="80" cy="74" rx="19" ry="14" fill="#ff7fa8"/><path d="M34 30 Q80 -6 126 30 L130 42 Q80 24 30 42Z" fill="#ffd400"/><circle cx="80" cy="18" r="9" fill="#fff"/></g><path d="M66 92 Q80 104 94 92" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round"/></svg>`;
  const SPADE = '<svg viewBox="0 0 60 120"><g stroke="#111" stroke-width="6" stroke-linejoin="round"><path d="M18 6 H42 V18 H35 V66 H25 V18 H18Z" fill="#e0a45a"/><path d="M8 62 H52 V86 Q50 106 30 116 Q10 106 8 86Z" fill="#cfd8e2"/></g></svg>';
  const CSS = `
  .mol .wk-stage { background:linear-gradient(#a5e2ff 0 var(--gy), #a8703d var(--gy), #6e4424); cursor:crosshair; } .mol-grass { position:absolute; left:0; right:0; top:calc(var(--gy) - 9px); height:22px; background:#6cc24a; border-top:6px solid #111; border-bottom:5px solid #3f8f2c; z-index:1; }
  .mol-bit { position:absolute; background:#8d5a30; border-radius:45%; opacity:.75; } .mol-t { position:absolute; inset:0; width:100%; height:100%; z-index:2; pointer-events:none; clip-path:inset(calc(var(--gy) - 3px) 0 0 0); } .mol-t path { fill:none; stroke-linecap:round; stroke-linejoin:round; }
  .mol-m { position:absolute; left:0; top:0; width:var(--cz); height:var(--cz); margin:calc(var(--cz) * -.5) 0 0 calc(var(--cz) * -.5); z-index:3; pointer-events:none; } .mol-m .cave { position:absolute; inset:-4%; background:#3b2213; border:6px solid #111; border-radius:50%; } .mol-m .in { position:absolute; left:13%; top:-3%; width:74%; height:80%; transform-origin:50% 100%; animation:mol-bob .9s ease-in-out infinite alternate; animation-delay:var(--dl); } .mol-m .in svg { width:100%; height:100%; overflow:visible; }
  .mol-m .wk-eye { width:21%; top:22%; } .mol-m .wk-eye.l { left:26%; } .mol-m .wk-eye.r { right:26%; } .mol-m .sgn { position:absolute; left:50%; top:77%; width:var(--sw); height:var(--sh); margin:calc(var(--sh) * -.5) 0 0 calc(var(--sw) * -.5); box-sizing:border-box; background:#fff; color:#111; border:5px solid #111; border-radius:12px; display:flex; align-items:center; justify-content:center; line-height:1; white-space:nowrap; z-index:2; }
  .mol-m.off { opacity:.55; } .mol-m.off .cave { background:#3aa0e0; } .mol-m.right .sgn { background:#7dffb3; box-shadow:0 0 0 7px #00a854; }
  .mol-me { position:absolute; left:0; top:0; width:var(--yz); height:var(--yz); margin:calc(var(--yz) * -.5) 0 0 calc(var(--yz) * -.5); z-index:6; pointer-events:none; } .mol-me .sp { position:absolute; left:58%; top:34%; width:36%; transform-origin:50% 20%; } .mol-me .sp svg { width:100%; overflow:visible; } .mol-me.dig .sp { animation:mol-dig .13s linear infinite alternate; }
  .mol-dirt { position:absolute; width:13px; height:11px; margin:-6px; background:#b57c46; border:3px solid #111; border-radius:4px; z-index:7; pointer-events:none; } .mol-w { position:absolute; width:calc(var(--cz) * .3); height:calc(var(--cz) * .3); margin:calc(var(--cz) * -.15); background:#4db8f5; border:5px solid #111; border-radius:50% 50% 50% 12%; z-index:8; pointer-events:none; }
  .mol-hint { position:absolute; left:0; top:0; width:0; height:0; z-index:19; pointer-events:none; display:none; } .mol-hint i { position:absolute; left:-20px; top:0; font-style:normal; font-size:50px; line-height:1; animation:mol-hint 1.2s ease-in-out infinite; } .mol-hint b { position:absolute; top:-26px; transform:translateX(-50%); padding:1px .5em; background:#ffe95c; color:#111; border:4px solid #111; border-radius:12px; font-size:22px; line-height:1.2; } .mol-hint u { position:absolute; left:-7px; top:4px; width:14px; height:var(--far); background:rgba(255,255,255,.6); border-radius:9px; }
  @keyframes mol-bob { from { transform:rotate(-4deg); } to { transform:rotate(4deg) translateY(-4%); } } @keyframes mol-dig { from { transform:rotate(-28deg); } to { transform:rotate(18deg) translateY(14%); } } @keyframes mol-hint { 0%, 12% { transform:translateY(0); opacity:1; } 72%, 88% { transform:translateY(var(--far)); opacity:1; } 100% { transform:translateY(var(--far)); opacity:0; } }
  `;
  registerMicrogame({
    id: "mole-rescue", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"], duration: 26000, hardBonusMs: 5000, input: "drag", tutorial: true,
    start(ctx) {
      const { mk, EYES, label } = window.WordKit, { tone, sweep, noise } = ctx.sfx, N = (ctx.speed || 1) >= 1.75 ? 4 : 3, M = window.Mascot;
      const S = ctx.choiceSteps(NEED, N, { lowercase: true }), k = window.WordKit.shell(ctx, { id: "mol", css: CSS, need: NEED, misses: 2 }), wordy = S.some((s) => s.row.some((o) => o.kind === "word"));
      const sky = mk("", k.stage); sky.style.cssText = "position:absolute;left:0;right:0;top:0;height:var(--gy)"; window.Core.scenery(sky, [["cloud", 18, 60, 60], ["cloud", 74, 48, 45], ["tree", 7, 100, 80], ["house", 91, 100, 85, { wide: true }], ["flowers", 34, 100, 36]]);
      [[8, 40, 5], [27, 62, 4], [46, 36, 6], [64, 58, 4], [88, 42, 5], [15, 90, 6], [52, 93, 5], [80, 92, 6]].forEach(([x, y, w]) => { const e = mk("mol-bit", k.stage); e.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${w * 0.7}%`; });
      mk("mol-grass", k.stage); k.stage.insertAdjacentHTML("beforeend", '<svg class="mol-t"><path stroke="#111"/><path stroke="#3b2213"/></svg>'); const paths = k.stage.querySelectorAll(".mol-t path");
      const me = mk("mol-me", k.stage, `<div class="sp">${SPADE}</div>`), who = M.el("var(--yz)"); me.prepend(who); const tip = mk("mol-hint", k.stage, `<u></u><i>👆</i><b>${TEXT.dig}</b>`);
      let ms = [], cz = 130, yz = 70, gy = 100, nodes = [], head = null, finger = null, last = 0, dug = 0, d = "", wide = 40;
      const put = (x, y) => { me.style.transform = `translate(${x}px, ${y}px)`; }, home = () => put(k.W / 2, gy - yz * 0.5), draw = () => paths.forEach((p, i) => { p.setAttribute("d", d); p.style.strokeWidth = wide + (i ? 0 : 11); });
      const hint = (x) => { const far = Math.max(60, k.H * 0.77 - gy - cz * 0.55); tip.style.cssText = `display:block;left:${x}px;top:${gy - 4}px;--far:${far}px`; }, hush = () => { tip.style.display = "none"; };
      const clear = () => { nodes = []; head = null; d = ""; draw(); };
      function layout() {
        const old = gy, big = Math.min(k.W / N * 0.8, k.H * 0.36, 230); cz = big * 0.8; yz = Math.min(big * 0.6, k.H * 0.17, 100); gy = k.H * 0.23; wide = yz * 0.95; const sw = wordy ? Math.min(k.W / N * 0.96, Math.max(big * 1.1, 92)) : Math.max(big * 0.58, 48), sh = wordy ? Math.max(big * 0.38, 32) : Math.max(big * 0.44, 42), low = k.H - 10 - Math.max(cz * 0.56, cz * 0.27 + sh / 2); // (small caves, deep down; the signs keep their size)
        k.vars({ "--cz": cz, "--yz": yz, "--gy": gy, "--sw": sw, "--sh": sh }); if (old !== gy) clear();
        ms.forEach((m) => { m.x = (m.i + 0.5) * k.W / N; m.y = low - (m.i % 2 ? 0 : k.H * 0.05); m.el.style.transform = `translate(${m.x}px, ${m.y}px)`; label(m.sgn, m.o, sw - 14, sh - 10); }); if (!head) home(); draw();
      }
      const b = window.WordKit.beat(ctx, k, S, {
        deal(n) {
          ms.forEach((m) => m.el.remove()); clear(); finger = null; M.mood(who, null); me.classList.remove("dig");
          ms = ctx.shuffle(S[n].row.slice()).map((o, i) => { const el = mk("mol-m", k.stage, `<div class="cave"></div><div class="in">${MOLE}${EYES}</div><div class="sgn aim"></div>`); el.style.setProperty("--dl", `${-i * 0.4}s`); el.setAttribute("aria-label", o.spoken); return { el, o, i, sgn: el.querySelector(".sgn"), in: el.querySelector(".in") }; });
          if (k.W) { layout(); home(); }
        },
        reveal() { stopDig(); hush(); ms.forEach((m) => m.el.classList.add(m.o.right ? "right" : "off")); M.mood(who, "sad"); },
      });
      const stopDig = () => { finger = null; me.classList.remove("dig"); };
      // Digging starts at the nearest bit of tunnel, or straight down from the grass above the finger if that's nearer
      k.stage.addEventListener("pointerdown", (e) => {
        e.preventDefault(); if (finger || !b.free()) return; const p = k.xy(e.clientX, e.clientY); finger = { id: e.pointerId, x: p.x, y: p.y, t: performance.now(), n: 0 }; try { k.stage.setPointerCapture(e.pointerId); } catch (err) { /* the tutorial's finger isn't a real pointer */ }
        let near = null, best = Math.max(0, p.y - gy); nodes.forEach((q) => { const v = Math.hypot(q.x - p.x, q.y - p.y); if (v < best) { best = v; near = q; } });
        if (near) head = near; else { head = { x: Math.max(wide / 2, Math.min(k.W - wide / 2, p.x)), y: gy - 2, prev: null }; nodes.push(head); } d += `M${head.x} ${head.y}`; me.classList.add("dig");
      });
      k.stage.addEventListener("pointermove", (e) => { if (!finger || e.pointerId !== finger.id) return; const p = k.xy(e.clientX, e.clientY); finger.x = p.x; finger.y = p.y; });
      const up = (e) => { if (!finger || e.pointerId !== finger.id) return; const quick = performance.now() - finger.t < 350, x = finger.x; stopDig(); if (quick && b.free()) { hint(x); if (!ctx.demo) ctx.say(TEXT.sayDig); } }; k.stage.addEventListener("pointerup", up); k.stage.addEventListener("pointercancel", up);
      function frame() {
        const t = performance.now(), dt = last ? Math.min(50, t - last) : 16; last = t;
        if (finger && head && b.free()) {
          const fy = Math.max(gy + 4, finger.y), dx = finger.x - head.x, dy = fy - head.y, far = Math.hypot(dx, dy), go = Math.min(far, k.H * SPEED * dt / 1000);
          if (far > 3) {
            const q = { x: head.x + dx / far * go, y: Math.max(gy, head.y + dy / far * go), prev: head }; nodes.push(q); head = q; d += `L${q.x.toFixed(1)} ${q.y.toFixed(1)}`; draw(); if (t - finger.t > 350) hush();
            if (t - dug > 95) { dug = t; noise(0.07, "lowpass", 700 + Math.random() * 400, 250, 0.35); const e = mk("mol-dirt", k.stage); e.style.left = `${q.x}px`; e.style.top = `${q.y}px`; e.animate([{ transform: "none" }, { transform: `translate(${(Math.random() - 0.5) * cz * 0.8}px, ${-cz * 0.35}px) rotate(120deg)`, offset: 0.5 }, { transform: `translate(${(Math.random() - 0.5) * cz}px, ${cz * 0.1}px) rotate(240deg)`, opacity: 0 }], { duration: 480 }); ctx.later(() => e.remove(), 480); }
          }
          put(head.x, head.y); const m = ms.find((q) => !q.off && Math.hypot(q.x - head.x, q.y - head.y) < cz * 0.5 + wide * 0.2);
          if (m) { b.lock(); stopDig(); hush(); if (m.o.kind === "pic") ctx.say(m.o.spoken); if (m.o.right) good(m); else bad(m); }
        }
        ctx.raf(frame);
      }
      // The way back up to the grass from here, thinned out to at most 12 points
      function wayUp() { const w = []; for (let q = head; q; q = q.prev) w.push(q); const s = Math.max(1, Math.ceil(w.length / 11)); return w.filter((q, i) => i % s === 0 || i === w.length - 1); }
      function good(m) {
        const w = wayUp(), top = w[w.length - 1], ox = m.x, oy = m.y - cz * 0.12, dir = top.x < k.W / 2 ? 1 : -1; M.mood(who, "cheer"); k.word(TEXT.free[b.n % 3]); m.el.style.zIndex = 9; m.sgn.style.visibility = "hidden"; m.in.style.animation = "none";
        m.in.animate([{ transform: "none" }, ...w.map((q) => ({ transform: `translate(${q.x - ox}px, ${q.y - oy}px) scale(.62)` })), { transform: `translate(${top.x - ox + dir * cz * 0.2}px, ${-cz * 0.1 - oy}px) scale(.95) rotate(${dir * 200}deg)`, easing: "ease-in" }, { transform: `translate(${top.x - ox + dir * cz * 0.62}px, ${gy - cz * 0.33 - oy}px) scale(.85) rotate(${dir * 360}deg)` }], { duration: 1050, fill: "forwards" });
        sweep(200, 1100, 0.6, "sine", 0.2); [523, 659, 784].forEach((f, i) => tone(f, 0.12, "triangle", 0.09, 0.7 + i * 0.08)); if (b.right(1500, 2200)) ctx.later(() => { k.word(TEXT.win); k.party(); }, 1100);
      }
      function bad(m) {
        const w = wayUp(), top = w[w.length - 1], n = head; M.mood(who, "sad"); k.word(TEXT.splash, true); noise(1, "lowpass", 1600, 300, 0.45); sweep(250, 900, 0.5, "sine", 0.15);
        const drops = Array.from({ length: 12 }, (_, i) => { const e = mk("mol-w", k.stage), s = (i % 5 - 2) * cz * 0.28; e.animate([{ transform: `translate(${m.x}px, ${m.y}px) scale(.4)` }, ...w.map((q) => ({ transform: `translate(${q.x}px, ${q.y}px)` })), { transform: `translate(${top.x + s * 0.7}px, ${gy * 0.15}px) scale(.8)` }, { transform: `translate(${top.x + s * 1.5}px, ${gy}px) scale(.3)`, opacity: 0 }], { duration: 850, delay: i * 55, fill: "both" }); e.style.left = e.style.top = "0"; return e; });
        me.animate([{ transform: `translate(${n.x}px, ${n.y}px)` }, ...w.map((q) => ({ transform: `translate(${q.x}px, ${q.y}px) rotate(180deg)` })), { transform: `translate(${top.x}px, ${gy * 0.05}px) rotate(300deg)` }, { transform: `translate(${top.x}px, ${gy - yz * 0.5}px) rotate(360deg)` }], { duration: 1050 }); head = top; put(top.x, gy - yz * 0.5);
        b.wrong(1600, () => { drops.forEach((e) => e.remove()); m.off = true; m.el.classList.add("off"); M.mood(who, null); });
      }
      const stop = b.start(layout); ctx.raf(frame);
      b.teach(async (f) => { const m = ms.find((q) => q.o.right), at = (y) => () => { const g = ctx.root.getBoundingClientRect(), r = k.stage.getBoundingClientRect(); return { x: r.left - g.left + k.stage.clientLeft + m.x, y: r.top - g.top + k.stage.clientTop + y() }; }; await f.drag(at(() => gy + 6), at(() => m.y), 1300, 1300); });
      return stop;
    },
  });
})();
