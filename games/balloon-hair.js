// BALLOON HAIR (2026-12-29): a rhythm game (`choiceSteps`, 3 rounds) with rubbing. Monsters with long floppy hair, each with an answer on
// its tummy. Rub the balloon on the right one's head: the hair rises, more and more, until ZAP! it stands straight up. Rub a wrong
// one and the shock is YOURS: your character fizzes, with silly hair of its own (✕, 2 lose). A tap shows RUB! (`WordKit.rub`).
(function () {
  const NEED = 3, RUB = 5, WRONG = 2.2, TAP = 0.3; // (in half-monster widths; lifting off a wrong one forgets it)
  const TEXT = {
    name: { en: "Balloon Hair" }, icon: "⚡", instruction: { en: "RUB THE\nRIGHT HEAD!" },
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find the monster with it on its tummy."],
        ["🎈", "Rub the balloon on that monster's head, side to side!"],
        ["⚡", "ZAP! Make 3 monsters' hair stand up to win."],
      ],
      tips: ["Keep rubbing: watch the hair go up.", "Rub a wrong one and YOU get the shock! Two of those and you lose.", "Tap the card to hear it again."],
    } }),
    zap: ["ZAP!", "BZZZT!", "KA-ZAP!"], rub: "RUB!", sayRub: "Rub, rub, rub!", ow: "YOWCH!", win: "HAIR-RAISING!",
  };
  const MON = `<svg viewBox="0 0 200 220"><g stroke="#111" stroke-width="6" stroke-linejoin="round"><path d="M34 120 Q8 132 14 162 M166 120 Q192 132 186 162" fill="none" stroke-width="15" stroke-linecap="round"/><path d="M70 196 V214 H50 M130 196 V214 H150" fill="none" stroke-width="10" stroke-linecap="round"/><path d="M100 14 Q172 14 172 110 Q172 202 100 202 Q28 202 28 110 Q28 14 100 14Z" fill="var(--c)"/></g><circle cx="56" cy="92" r="9" fill="#ff9ab8"/><circle cx="144" cy="92" r="9" fill="#ff9ab8"/><path class="sm" d="M80 94 Q100 108 120 94" fill="none" stroke="#111" stroke-width="6" stroke-linecap="round"/><path class="ooh" d="M76 90 H124 Q124 116 100 116 Q76 116 76 90Z" fill="#7a1022" stroke="#111" stroke-width="5" stroke-linejoin="round"/></svg>`;
  const BOLT = '<svg viewBox="0 0 60 100"><path d="M36 4 L8 56 H28 L20 96 L54 40 H33Z" fill="#ffe95c" stroke="#111" stroke-width="5" stroke-linejoin="round"/></svg>';
  const BAL = '<svg viewBox="0 0 110 140"><path d="M55 6 Q104 6 104 58 Q104 108 55 122 Q6 108 6 58 Q6 6 55 6Z" fill="#ff4d6d" stroke="#111" stroke-width="6"/><path d="M46 136 L55 120 L64 136Z" fill="#ff4d6d" stroke="#111" stroke-width="5" stroke-linejoin="round"/><path d="M27 48 Q28 28 46 22" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".75"/></svg>';
  const HAIR = [-9, -7, -5, -3, -1, 1, 3, 5, 7, 9].map((i) => `<i style="--x:${50 + i * 3.7}%;--a:${Math.sign(i) * (104 + Math.abs(i) * 7)}deg;--e:${i * 3}deg;--y:${(i * i * 0.0022).toFixed(3)}"></i>`).join("");
  const CSS = `
  .blh .wk-stage { background:linear-gradient(#ffd9a0 0 var(--wl), #111 var(--wl) calc(var(--wl) + 5px), #c98bd6 calc(var(--wl) + 5px)); } .blh-wall { position:absolute; left:0; right:0; top:0; height:var(--wl); background:radial-gradient(circle, rgba(255,255,255,.55) 11px, transparent 12px) 0 0 / 76px 76px; }
  .blh-m { position:absolute; left:0; top:0; width:var(--qz); height:calc(var(--qz) * 1.1); margin:calc(var(--qz) * -1.1) 0 0 calc(var(--qz) * -.5); pointer-events:none; z-index:3; } .blh-m .in { position:absolute; inset:0; transform-origin:50% 100%; animation:blh-sway 1.3s ease-in-out infinite alternate; animation-delay:var(--dl); } .blh-m svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
  .blh-m .wk-eye { width:21%; top:19%; } .blh-m .wk-eye.l { left:27%; } .blh-m .wk-eye.r { right:26%; width:24%; top:18%; } .blh-m .ooh { display:none; } .blh-m.zap .ooh, .blh-m.rub .ooh { display:block; } .blh-m.zap .sm, .blh-m.rub .sm { display:none; }
  .blh-h { position:absolute; left:0; right:0; top:8%; height:0; z-index:2; } .blh-h i { position:absolute; left:var(--x); bottom:calc(var(--qz) * var(--y) * -1); width:calc(var(--qz) * .065); height:calc(var(--qz) * .42); margin:0 0 0 calc(var(--qz) * -.032); top:auto; box-sizing:border-box; background:var(--h); border:max(1px, calc(var(--qz) * .013)) solid #111; border-radius:99px; transform-origin:50% 100%; transform:rotate(calc(var(--a) * (1 - var(--p, 0)) + var(--e) * var(--p, 0))) scaleY(calc(.85 + var(--p, 0) * .35)); transition:transform .12s; }
  .blh-m .sgn { position:absolute; left:50%; top:72%; width:var(--sw); height:var(--sh); margin:calc(var(--sh) * -.5) 0 0 calc(var(--sw) * -.5); box-sizing:border-box; background:#fff; color:#111; border:5px solid #111; border-radius:calc(var(--sh) * .35); display:flex; align-items:center; justify-content:center; line-height:1; white-space:nowrap; z-index:4; }
  .blh-m.zap .in { animation:blh-buzz .07s linear infinite alternate; } .blh-m.off { opacity:.45; } .blh-m.right .sgn { background:#7dffb3; box-shadow:0 0 0 7px #00a854; } .blh-m.up .in { animation:blh-jump .3s ease-in-out infinite alternate; }
  .blh-b { position:absolute; left:0; top:0; visibility:hidden; z-index:9; pointer-events:none; } .blh-b svg { position:absolute; width:var(--bw); left:calc(var(--bw) * -.5); top:calc(var(--bw) * -.6); overflow:visible; } .blh .wk-rub > b { top:-74px; }
  .blh-bolt { position:absolute; width:calc(var(--qz) * .24); margin:calc(var(--qz) * -.2) 0 0 calc(var(--qz) * -.12); z-index:8; pointer-events:none; } .blh-bolt svg { width:100%; overflow:visible; } .blh-spark { position:absolute; width:14px; height:14px; margin:-7px; background:#ffe95c; border:2px solid #111; clip-path:polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%); z-index:8; pointer-events:none; }
  .blh-me { position:absolute; left:0; top:0; width:var(--yz); height:var(--yz); margin:calc(var(--yz) * -1) 0 0 calc(var(--yz) * -.5); z-index:6; pointer-events:none; } .blh-me .blh-h { --qz:calc(var(--yz) * .95); --h:#ffe95c; --p:1; top:14%; display:none; } .blh-me .blh-h i { width:calc(var(--yz) * .11); border-width:2px; } .blh-me.zap .blh-h { display:block; } .blh-me.zap { animation:blh-buzz2 .07s linear infinite alternate; }
  .blh-flash { position:absolute; inset:0; background:#fff; z-index:12; pointer-events:none; }
  @keyframes blh-sway { from { transform:rotate(-2deg); } to { transform:rotate(2deg); } } @keyframes blh-buzz { from { transform:translateX(-2.5%) scale(1.03); } to { transform:translateX(2.5%) scale(1.03); } } @keyframes blh-buzz2 { from { translate:-5px 0; } to { translate:5px 0; } } @keyframes blh-jump { to { transform:translateY(-8%); } }
  `;
  registerMicrogame({
    id: "balloon-hair", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"], duration: 24000, hardBonusMs: 5000, input: "drag", tutorial: true,
    start(ctx) {
      const { mk, EYES, label } = window.WordKit, { tone, sweep, noise } = ctx.sfx, N = (ctx.speed || 1) >= 1.75 ? 4 : 3, M = window.Mascot;
      const S = ctx.choiceSteps(NEED, N, { lowercase: true }), k = window.WordKit.shell(ctx, { id: "blh", css: CSS, need: NEED, misses: 2 }), wordy = S.some((s) => s.row.some((o) => o.kind === "word"));
      mk("blh-wall", k.stage); window.Core.scenery(k.stage.lastChild, [["bunting", 50, 0, 100, { hang: true, h: 15 }]]);
      const me = mk("blh-me", k.stage, `<div class="blh-h">${HAIR}</div>`), who = M.el("var(--yz)"); me.prepend(who); const bal = mk("blh-b", k.stage, BAL), hint = window.WordKit.rubHint(k, "blh-b", BAL); k.stage.lastChild.insertAdjacentHTML("beforeend", `<b>${TEXT.rub}</b>`);
      let ms = [], qz = 180, yz = 80, foot = 300, knows = false, last = 0;
      function layout() {
        qz = Math.min(k.W / N * 0.8, k.H * 0.56, 320); yz = Math.min(k.H * 0.2, k.W * 0.18, 110); foot = Math.min(k.H * 0.9, k.H * 0.5 + qz * 0.9); const sw = wordy ? qz * 0.98 : Math.max(qz * 0.5, 54), sh = wordy ? qz * 0.34 : Math.max(qz * 0.42, 46); k.vars({ "--wl": Math.min(k.H * 0.72, foot - qz * 0.25), "--qz": qz, "--yz": yz, "--sw": sw, "--sh": sh, "--bw": Math.min(qz * 0.5, 120) });
        ms.forEach((m) => { m.x = (m.i + 0.5) * k.W / N; m.y = foot - qz * 1.02; m.el.style.transform = `translate(${m.x}px, ${foot}px)`; label(m.sgn, m.o, sw - 14, sh - 10); }); me.style.transform = `translate(${yz * 0.6}px, ${k.H - 3}px)`;
      }
      const b = window.WordKit.beat(ctx, k, S, {
        deal(n) {
          ms.forEach((m) => m.el.remove()); const col = ctx.shuffle([["#7fd6ff", "#ff7a3d"], ["#a8e06a", "#c04dff"], ["#ffb3d6", "#3f6bff"], ["#ffd45c", "#00a88a"]]); M.mood(who, null);
          ms = ctx.shuffle(S[n].row.slice()).map((o, i) => { const el = mk("blh-m", k.stage, `<div class="in">${MON}<div class="blh-h aim">${HAIR}</div>${EYES}<div class="sgn"></div></div>`); el.style.setProperty("--c", col[i][0]); el.style.setProperty("--h", col[i][1]); el.style.setProperty("--dl", `${-i * 0.5}s`); el.setAttribute("aria-label", o.spoken); return { el, o, i, p: 0, sgn: el.querySelector(".sgn") }; });
          if (k.W) layout(); ms.forEach((m) => m.el.querySelector(".in").animate([{ translate: "0 130%" }, { translate: "0 0" }], { duration: 320, delay: m.i * 60, easing: "ease-out", fill: "backwards" }));
        },
        reveal() { letGo(); hint.hide(); ms.forEach((m) => m.el.classList.add(m.o.right ? "right" : "off")); M.mood(who, "sad"); },
      });
      const bar = (m) => m.el.style.setProperty("--p", Math.min(1, m.p / RUB));
      const letGo = window.WordKit.rub(k, { tool: bal, size: () => qz * 0.5, tap: TAP, can: b.free, at: (x, y) => ms.find((m) => !m.off && Math.abs(x - m.x) < k.W / N * 0.5 && y > m.y - qz * 0.55), enter: (m) => m.el.classList.add("rub"), leave: (m) => { m.el.classList.remove("rub"); if (!m.o.right) { m.p = 0; bar(m); } },
        on(m, w, x, y, tapped) {
          if (tapped) { hint.show(m.x, m.y, qz * 0.8); if (!ctx.demo) ctx.say(TEXT.sayRub); } else if (w > 0.03) hint.hide();
          m.p += w; bar(m); const now = performance.now();
          if (now - last > 100) { last = now; sweep(500 + m.p * 120, 760 + m.p * 160, 0.07, "triangle", 0.1); noise(0.03, "highpass", 5000, 7000, 0.12); const s = mk("blh-spark", k.stage); s.style.left = `${x}px`; s.style.top = `${y}px`; s.animate([{ transform: "scale(.4)" }, { transform: `translate(${(Math.random() - 0.5) * qz * 0.7}px, ${-Math.random() * qz * 0.45}px) scale(1.5) rotate(120deg)`, opacity: 0 }], { duration: 420 }); ctx.later(() => s.remove(), 420); }
          if (m.p >= (m.o.right ? RUB : WRONG)) { b.lock(); knows = true; letGo(); hint.hide(); if (m.o.kind === "pic") ctx.say(m.o.spoken); if (m.o.right) good(m); else bad(m); }
        } });
      const crackle = (n) => { for (let i = 0; i < n; i++) { noise(0.05, "highpass", 2500 + Math.random() * 2500, 5000, 0.28, i * 0.07); tone(90 + (i % 3) * 40, 0.05, "square", 0.09, i * 0.07); } };
      function bolts(x, y, z) { [-1, 0, 1].forEach((d, i) => { const e = mk("blh-bolt", k.stage, BOLT); e.style.left = `${x + d * z * 0.55}px`; e.style.top = `${y - (d ? 0 : z * 0.25)}px`; e.animate([{ transform: `rotate(${d * 24}deg) scale(0)` }, { transform: `rotate(${d * 24}deg) scale(1.2)`, offset: 0.3 }, { transform: `rotate(${d * 24}deg) scale(1)`, offset: 0.7 }, { transform: `rotate(${d * 24}deg) scale(0)` }], { duration: 520, delay: i * 80, fill: "both" }); ctx.later(() => e.remove(), 720); }); }
      function good(m) {
        m.p = RUB; bar(m); m.el.classList.add("zap"); k.word(TEXT.zap[b.n % 3]); crackle(6); bolts(m.x, m.y - qz * 0.35, qz); M.mood(who, "cheer"); [523, 659, 784].forEach((f, i) => tone(f, 0.12, "triangle", 0.09, 0.45 + i * 0.08)); ctx.later(() => { m.el.classList.remove("zap"); m.el.classList.add("up"); }, 520);
        if (b.right(1250, 1900)) ctx.later(() => { ms.forEach((q) => { q.p = RUB; bar(q); q.el.classList.add("up"); }); k.word(TEXT.win); k.party(); }, 750);
      }
      function bad(m) {
        me.classList.add("zap"); M.mood(who, "sad"); k.word(TEXT.ow, true); crackle(12); bolts(yz * 0.9, k.H - yz * 1.1, yz * 1.4); sweep(900, 200, 0.6, "sawtooth", 0.07, 0.1);
        b.wrong(1450, () => { me.classList.remove("zap"); M.mood(who, null); m.p = 0; bar(m); m.off = true; m.el.classList.add("off"); });
      }
      const stop = b.start(layout); if (!ctx.demo) ctx.later(() => { if (!knows && b.free()) hint.show(k.W / 2, k.H - 32, Math.min(k.W * 0.45, 230)); }, 1700);
      b.teach(async (f) => { const m = ms.find((q) => q.o.right), at = (d) => () => { const g = ctx.root.getBoundingClientRect(), r = k.stage.getBoundingClientRect(); return { x: r.left - g.left + k.stage.clientLeft + m.x + d * qz * 0.36, y: r.top - g.top + k.stage.clientTop + m.y }; }; for (let q = 0; q < 3 && b.free(); q++) await f.path([at(-1), at(1), at(-1), at(1), at(-1), at(1), at(-1)], 230); });
      return stop;
    },
  });
})();
