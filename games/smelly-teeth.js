// SMELLY TEETH (2026-12-29): a rhythm game (`choiceSteps`, 3 rounds) with scrubbing. Crocodiles open wide, each with an answer on its
// tongue and filthy teeth. Scrub the right one's teeth with the toothbrush until they sparkle: DING! Scrub a wrong one and it
// lets out a giant green BUUURP (✕, 2 lose). A tap shows SCRUB! (`WordKit.rub`).
(function () {
  const NEED = 3, SCRUB = 5, WRONG = 2.2, TAP = 0.3; // (in half-crocodile widths; lifting off a wrong one forgets it)
  const TEXT = {
    name: { en: "Smelly Teeth" }, icon: "🪥", instruction: { en: "SCRUB THE\nRIGHT TEETH!" },
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find it on a crocodile's tongue."],
        ["🪥", "Put your finger on that crocodile and scrub, scrub, scrub!"],
        ["✨", "DING! Clean 3 crocodiles to win."],
      ],
      tips: ["Keep scrubbing until the teeth are white.", "A wrong crocodile burps in your face! Two of those and you lose.", "Tap the card to hear it again."],
    } }),
    clean: ["DING!", "SPARKLY!", "SHINY!"], scrub: "SCRUB!", sayScrub: "Scrub, scrub, scrub!", burp: "BUUURP!", win: "WHAT A SMILE!",
  };
  const K = 'stroke="#111" stroke-width="6" stroke-linejoin="round"';
  const TOPS = [44, 68, 92, 116, 140, 164], tooth = (x, y, d) => `<path d="M${x - 11} ${y} H${x + 11} L${x} ${y + d * 25}Z"/>`, TEETH = TOPS.map((x) => tooth(x, 88, 1)).join("") + TOPS.map((x) => tooth(x, 214, -1)).join("");
  const CROC = `<svg viewBox="0 0 208 250"><g ${K}><path d="M22 84 Q14 150 24 220 Q104 262 184 220 Q194 150 186 84Z" fill="#7a1022"/><path d="M52 214 Q48 128 104 126 Q160 128 156 214Z" fill="#ff7b93"/>
    <path d="M10 204 Q104 236 198 204 Q206 246 170 246 H38 Q2 246 10 204Z" fill="var(--c)"/><path d="M10 96 Q2 40 44 40 Q40 6 68 6 Q94 6 92 36 H116 Q114 6 140 6 Q168 6 164 40 Q206 40 198 96 Q104 74 10 96Z" fill="var(--c)"/></g>
    <g fill="#fff" stroke="#111" stroke-width="5" stroke-linejoin="round">${TEETH}</g><g class="dirt" stroke="#111" stroke-width="5" stroke-linejoin="round" fill="#c9b83a">${TEETH}</g><g class="dirt" fill="#7ba32f"><circle cx="50" cy="96" r="6"/><circle cx="96" cy="99" r="7"/><circle cx="143" cy="96" r="6"/><circle cx="70" cy="206" r="6"/><circle cx="118" cy="204" r="7"/><circle cx="163" cy="207" r="5"/></g>
    <circle cx="88" cy="60" r="5"/><circle cx="120" cy="60" r="5"/></svg>`;
  const BRUSH = `<svg viewBox="0 0 220 80"><g ${K}><path d="M10 14 V46 H78 V14Z" fill="#fff"/><path d="M27 14 V46 M44 14 V46 M61 14 V46" stroke-width="4"/><path d="M4 42 H92 Q112 42 124 48 H200 Q214 50 214 60 Q214 70 200 70 H16 Q4 70 4 58Z" fill="#ff5da8"/></g></svg>`;
  const CSS = `
  .smt .wk-stage { background:repeating-linear-gradient(90deg, rgba(255,255,255,.5) 0 4px, transparent 4px 74px), repeating-linear-gradient(0deg, rgba(255,255,255,.5) 0 4px, transparent 4px 74px), #9fe0ea; }
  .smt-floor { position:absolute; left:0; right:0; bottom:0; height:var(--fl); background:#4f86c6; border-top:6px solid #111; }
  .smt-c { position:absolute; left:0; top:0; width:var(--cz); height:calc(var(--cz) * 1.2); margin:calc(var(--cz) * -1.2) 0 0 calc(var(--cz) * -.5); transform-origin:50% 100%; pointer-events:none; z-index:3; } .smt-c .in { position:absolute; inset:0; transform-origin:50% 100%; animation:smt-sway 1.4s ease-in-out infinite alternate; animation-delay:var(--dl); } .smt-c svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
  .smt-c .wk-eye { width:18%; top:5%; } .smt-c .wk-eye.l { left:24%; } .smt-c .wk-eye.r { right:23%; } .smt-c .dirt { opacity:calc(1 - var(--p, 0)); }
  .smt-c .sgn { position:absolute; left:50%; top:63%; width:var(--sw); height:var(--sh); margin:calc(var(--sh) * -.5) 0 0 calc(var(--sw) * -.5); box-sizing:border-box; background:#fff; color:#111; border:5px solid #111; border-radius:14px; display:flex; align-items:center; justify-content:center; line-height:1; white-space:nowrap; }
  .smt-c.rub .in { animation:smt-giggle .1s linear infinite alternate; } .smt-c.happy .in { animation:smt-jump .3s ease-in-out infinite alternate; } .smt-c.burp .in { animation:smt-burp 1.3s ease-out; } .smt-c.off { opacity:.45; } .smt-c.right .sgn { background:#7dffb3; box-shadow:0 0 0 7px #00a854; }
  .smt-br { position:absolute; left:0; top:0; visibility:hidden; z-index:9; pointer-events:none; } .smt-br svg { position:absolute; width:var(--bw); left:calc(var(--bw) * -.2); top:calc(var(--bw) * -.12); overflow:visible; } .smt .wk-rub > b { top:-66px; }
  .smt-foam { position:absolute; width:22px; height:22px; margin:-11px; background:#fff; border:3px solid #7fc4da; border-radius:50%; z-index:7; pointer-events:none; } .smt-star { position:absolute; width:calc(var(--cz) * .24); aspect-ratio:1; margin:calc(var(--cz) * -.12); background:#fff; clip-path:polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%); z-index:8; pointer-events:none; }
  .smt-gas { position:absolute; width:calc(var(--cz) * .8); aspect-ratio:1.2; margin:calc(var(--cz) * -.33) 0 0 calc(var(--cz) * -.4); z-index:10; pointer-events:none; } .smt-gas svg { width:100%; height:100%; overflow:visible; }
  @keyframes smt-sway { from { transform:rotate(-1.6deg); } to { transform:rotate(1.6deg) scaleY(.98); } } @keyframes smt-giggle { from { transform:translateX(-1.6%); } to { transform:translateX(1.6%); } } @keyframes smt-jump { to { transform:translateY(-9%) scale(1.03, 1.03); } } @keyframes smt-burp { 0% { transform:none; } 22% { transform:scale(1.14, .84); } 38% { transform:scale(.92, 1.14); } 60% { transform:scale(1.04, .97); } 100% { transform:none; } }
  `;
  const GAS = '<svg viewBox="0 0 120 100"><path d="M24 84 Q-4 78 6 54 Q0 30 28 30 Q36 4 62 12 Q92 4 96 32 Q122 38 112 62 Q114 86 86 82 Q70 100 52 86 Q36 96 24 84Z" fill="#a9d84a" stroke="#111" stroke-width="5"/><path d="M42 46 l12 7 M78 46 l-12 7 M48 68 q12 -10 24 0" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round"/></svg>';
  registerMicrogame({
    id: "smelly-teeth", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"], duration: 24000, hardBonusMs: 5000, input: "drag", tutorial: true,
    start(ctx) {
      const { mk, EYES, label } = window.WordKit, { tone, sweep, noise } = ctx.sfx, N = (ctx.speed || 1) >= 1.75 ? 4 : 3;
      const S = ctx.choiceSteps(NEED, N, { lowercase: true }), k = window.WordKit.shell(ctx, { id: "smt", css: CSS, need: NEED, misses: 2 }), wordy = S.some((s) => s.row.some((o) => o.kind === "word"));
      mk("smt-floor", k.stage); window.Core.scenery(k.stage, [["daywin", 33.3, 26, 20, { wide: true }], ["daywin", 66.7, 26, 20, { wide: true }], ["potions", 12, 20, 18, { wide: true }], ["potions", 88, 20, 18, { wide: true }]]);
      const brush = mk("smt-br", k.stage, BRUSH), hint = window.WordKit.rubHint(k, "smt-br", BRUSH); k.stage.lastChild.insertAdjacentHTML("beforeend", `<b>${TEXT.scrub}</b>`);
      let cs = [], cz = 200, foot = 300, knows = false, foamed = 0;
      function layout() {
        cz = Math.min(k.W / N * 0.92, k.H * 0.72, 380); foot = Math.min(k.H * 0.95, k.H * 0.5 + cz * 1.0); const sw = cz * (wordy ? 0.78 : 0.42), sh = cz * (wordy ? 0.3 : 0.38); k.vars({ "--fl": Math.max(k.H * 0.16, k.H - foot + cz * 0.2), "--cz": cz, "--sw": sw, "--sh": sh, "--bw": Math.min(cz * 0.8, 200) });
        cs.forEach((c) => { c.x = (c.i + 0.5) * k.W / N; c.y = foot - cz * 0.52; c.el.style.transform = `translate(${c.x}px, ${foot}px)`; label(c.sgn, c.o, sw - 16, sh - 12); });
      }
      const b = window.WordKit.beat(ctx, k, S, {
        deal(n) {
          cs.forEach((c) => c.el.remove()); const col = ctx.shuffle(["#58b84a", "#3fae9a", "#8dbb3a", "#4f9fd0"]);
          cs = ctx.shuffle(S[n].row.slice()).map((o, i) => { const el = mk("smt-c", k.stage, `<div class="in">${CROC}${EYES}<div class="sgn aim"></div></div>`); el.style.setProperty("--c", col[i]); el.style.setProperty("--dl", `${-i * 0.6}s`); el.setAttribute("aria-label", o.spoken); return { el, o, i, p: 0, sgn: el.querySelector(".sgn") }; });
          if (k.W) layout(); cs.forEach((c) => c.el.querySelector(".in").animate([{ translate: "0 115%" }, { translate: "0 0" }], { duration: 320, delay: c.i * 60, easing: "ease-out", fill: "backwards" }));
        },
        reveal() { letGo(); hint.hide(); cs.forEach((c) => c.el.classList.add(c.o.right ? "right" : "off")); },
      });
      const bar = (c) => c.el.style.setProperty("--p", Math.min(1, c.p / SCRUB));
      const letGo = window.WordKit.rub(k, { tool: brush, size: () => cz * 0.5, tap: TAP, can: b.free, at: (x, y) => cs.find((c) => !c.off && Math.abs(x - c.x) < cz * 0.5 && y > foot - cz * 1.15), enter: (c) => c.el.classList.add("rub"), leave: (c) => { c.el.classList.remove("rub"); if (!c.o.right) { c.p = 0; bar(c); } },
        on(c, w, x, y, tapped) {
          if (tapped) { hint.show(c.x, c.y - cz * 0.12, cz * 0.8); if (!ctx.demo) ctx.say(TEXT.sayScrub); } else if (w > 0.03) hint.hide();
          c.p += w; bar(c); const now = performance.now();
          if (now - foamed > 90) { foamed = now; noise(0.07, "highpass", 2500 + Math.random() * 1200, 3500, 0.16); const f = mk("smt-foam", k.stage), r = () => (Math.random() - 0.5) * cz * 0.4; f.style.left = `${x + r()}px`; f.style.top = `${y + r() * 0.5}px`; f.animate([{ transform: "scale(.3)" }, { transform: "scale(1.2)", offset: 0.4 }, { transform: `translateY(${-cz * 0.15}px) scale(1.4)`, opacity: 0 }], { duration: 650 }); ctx.later(() => f.remove(), 650); }
          if (c.p >= (c.o.right ? SCRUB : WRONG)) { b.lock(); knows = true; letGo(); hint.hide(); if (c.o.kind === "pic") ctx.say(c.o.spoken); if (c.o.right) good(c); else bad(c); }
        } });
      function good(c) {
        c.el.classList.add("happy"); k.word(TEXT.clean[b.n % 3]); [1568, 2093, 2637].forEach((f, i) => tone(f, 0.5, "sine", 0.12, i * 0.09)); [523, 659, 784].forEach((f, i) => tone(f, 0.12, "triangle", 0.09, 0.3 + i * 0.08));
        [[-0.32, -0.12], [0.3, -0.14], [-0.22, 0.34], [0.26, 0.32], [0, -0.16]].forEach(([dx, dy], i) => { const s = mk("smt-star", k.stage); s.style.left = `${c.x + dx * cz}px`; s.style.top = `${c.y + dy * cz}px`; s.animate([{ transform: "scale(0)" }, { transform: "scale(1.3) rotate(45deg)", offset: 0.5 }, { transform: "scale(0) rotate(90deg)" }], { duration: 600, delay: i * 110, fill: "both" }); ctx.later(() => s.remove(), 1200); });
        if (b.right(1200, 1900)) ctx.later(() => { cs.forEach((q) => { q.p = SCRUB; bar(q); q.el.classList.add("happy"); }); k.word(TEXT.win); k.party(); }, 750);
      }
      function bad(c) {
        c.el.classList.add("burp"); ctx.later(() => { k.word(TEXT.burp, true); for (let i = 0; i < 9; i++) sweep(120 - i * 5 + (i % 2) * 16, 74 - i * 3, 0.1, "sawtooth", 0.17, i * 0.075); }, 280);
        const gs = [0, 1, 2].map((i) => { const g = mk("smt-gas", k.stage, GAS); g.style.left = `${c.x}px`; g.style.top = `${c.y}px`; g.animate([{ transform: "scale(.1)", opacity: 1 }, { transform: `translate(${(k.W / 2 - c.x) * 0.5 + (i - 1) * cz * 0.45}px, ${-cz * (0.15 + (i % 2) * 0.25)}px) scale(1.25)`, opacity: 1, offset: 0.6 }, { transform: `translate(${(k.W / 2 - c.x) * 0.7 + (i - 1) * cz * 0.7}px, ${-cz * 0.6}px) scale(1.7)`, opacity: 0 }], { duration: 1200, delay: 300 + i * 90, fill: "both", easing: "ease-out" }); return g; });
        b.wrong(1650, () => { gs.forEach((g) => g.remove()); c.el.classList.remove("burp"); c.off = true; c.el.classList.add("off"); });
      }
      const stop = b.start(layout); if (!ctx.demo) ctx.later(() => { if (!knows && b.free()) hint.show(k.W / 2, Math.max(74, (foot - cz * 1.2) * 0.75), Math.min(k.W * 0.5, 240)); }, 1700);
      b.teach(async (f) => { const c = cs.find((q) => q.o.right), at = (d) => () => { const g = ctx.root.getBoundingClientRect(), r = k.stage.getBoundingClientRect(); return { x: r.left - g.left + k.stage.clientLeft + c.x + d * cz * 0.34, y: r.top - g.top + k.stage.clientTop + c.y - cz * 0.2 }; }; for (let q = 0; q < 3 && b.free(); q++) await f.path([at(-1), at(1), at(-1), at(1), at(-1), at(1), at(-1)], 230); });
      return stop;
    },
  });
})();
