// SNIP THE STRING (2026-12-29): a rhythm game (`choiceSteps`, 4 rounds) with slicing. Googly-eyed monsters dangle from balloons, each
// with an answer on its tummy. Snip the right one's string: it drops onto a trampoline, BOING! and off it flies. Snip a wrong
// one and it drops SPLAT into a mud puddle, and it's cross (✕, 2 lose). A tap shows SLICE! (`WordKit.slicer`).
(function () {
  const NEED = 4;
  const TEXT = {
    name: { en: "Snip the String" }, icon: "🎈", instruction: { en: "SNIP THE\nRIGHT STRING!" },
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find the monster with it on its tummy."],
        ["✂️", "Swipe across its string. SNIP!"],
        ["🤸", "BOING! Bounce 4 monsters to win."],
      ],
      tips: ["The balloons bob up and down, so aim for the string.", "A wrong monster lands in the mud. Two of those and you lose.", "Tap the card to hear it again."],
    } }),
    boing: ["BOING!", "WHEEE!", "BOING!", "WAHOO!"], splat: "SPLAT!", win: "BOING-TASTIC!",
  };
  const COL = [["#ff5d5d", "#8fe06a"], ["#3fa9ff", "#ffb13d"], ["#ffc42e", "#c08bff"], ["#ff7fc4", "#5fd6d0"]];
  const MON = `<svg viewBox="0 0 200 210"><g stroke="#111" stroke-width="6" stroke-linejoin="round"><path d="M36 96 Q-20 -10 88 -6 M164 96 Q220 -10 112 -6" fill="none" stroke-width="20" stroke-linecap="round"/><path d="M36 96 Q-20 -10 88 -6 M164 96 Q220 -10 112 -6" fill="none" stroke="var(--m)" stroke-width="9" stroke-linecap="round"/><path d="M70 40 L60 10 L88 30 M130 40 L140 10 L112 30" fill="#fff3c4"/><path d="M70 184 v18 h-20 M130 184 v18 h20" fill="none" stroke-width="9" stroke-linecap="round"/><path d="M100 24 Q176 24 176 110 Q176 190 100 190 Q24 190 24 110 Q24 24 100 24Z" fill="var(--m)"/><circle cx="93" cy="-14" r="13" fill="var(--m)"/><circle cx="107" cy="3" r="13" fill="var(--m)"/></g><path class="smile" d="M78 88 Q100 104 122 88" fill="none" stroke="#111" stroke-width="6" stroke-linecap="round"/><path class="cross" d="M78 98 Q100 82 122 98" fill="none" stroke="#111" stroke-width="6" stroke-linecap="round"/><g class="mud" fill="#7a4a22" stroke="#111" stroke-width="4"><path d="M30 80 Q50 20 100 30 Q80 60 60 60 Q56 90 30 80Z"/><circle cx="150" cy="150" r="17"/><circle cx="52" cy="160" r="13"/></g></svg>`;
  const BALLOON = `<svg viewBox="0 0 120 150"><path d="M60 6 Q112 6 112 62 Q112 112 60 130 Q8 112 8 62 Q8 6 60 6Z" fill="var(--b)" stroke="#111" stroke-width="6"/><path d="M50 144 L60 128 L70 144Z" fill="var(--b)" stroke="#111" stroke-width="5" stroke-linejoin="round"/><path d="M30 52 Q32 30 50 24" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".7"/></svg>`;
  const CSS = `
  .snp .wk-stage { background:linear-gradient(#8fd8ff, #d6f3ff 78%, #111 78% 78.8%, #86d160 78.8%); }
  .snp-c { position:absolute; left:0; top:0; width:0; height:0; z-index:4; pointer-events:none; }
  .snp-c .bal { position:absolute; left:calc(var(--mz) * -.42); top:0; width:calc(var(--mz) * .84); height:var(--bh); } .snp-c .bal svg { width:100%; height:100%; overflow:visible; }
  .snp-c .str { position:absolute; left:-4px; top:calc(var(--bh) * .95); width:8px; height:calc(var(--st) * 1.25); background:repeating-linear-gradient(#fff 0 9px, #ffcf5c 9px 18px); border:3px solid #111; border-radius:6px; box-sizing:border-box; } .snp-c.cut .str { height:calc(var(--st) * .5); }
  .snp-m { position:absolute; left:calc(var(--mz) * -.5); top:calc(var(--bh) + var(--st)); width:var(--mz); height:calc(var(--mz) * 1.05); } .snp-m .in { position:absolute; inset:0; transform-origin:50% 0; animation:snp-sway 1.5s ease-in-out infinite alternate; animation-delay:var(--dl); } .snp-m svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; } .snp-m .cross, .snp-m .mud { display:none; } .snp-m.yuck .cross, .snp-m.yuck .mud { display:block; } .snp-m.yuck .smile { display:none; }
  .snp-m .wk-eye { width:21%; top:17%; } .snp-m .wk-eye.l { left:27%; } .snp-m .wk-eye.r { right:26%; width:24%; top:16%; }
  .snp-m .sgn { position:absolute; left:50%; top:70%; width:var(--sw); height:var(--sh); margin:calc(var(--sh) * -.5) 0 0 calc(var(--sw) * -.5); box-sizing:border-box; background:#fff; color:#111; border:5px solid #111; border-radius:calc(var(--sh) * .4); display:flex; align-items:center; justify-content:center; line-height:1; white-space:nowrap; }
  .snp-c.touch .str { background:#fff; box-shadow:0 0 0 5px #ffe95c; } .snp-c.right .sgn { background:#7dffb3; box-shadow:0 0 0 7px #00a854; } .snp-c.off { opacity:.4; }
  .snp-tr, .snp-pud { position:absolute; left:0; bottom:2%; width:calc(var(--mz) * 1.3); height:calc(var(--mz) * .42); margin-left:calc(var(--mz) * -.65); z-index:3; pointer-events:none; display:none; } .snp-tr::before { content:""; position:absolute; left:0; right:0; top:0; height:42%; box-sizing:border-box; background:#2f6fe0; border:6px solid #111; border-radius:50%; box-shadow:inset 0 0 0 6px #ffd400; } .snp-tr::after { content:""; position:absolute; left:9%; right:9%; top:26%; bottom:0; border:7px solid #111; border-top:0; border-bottom:0; } .snp-pud { background:#7a4a22; border:6px solid #111; border-radius:50%; box-sizing:border-box; height:calc(var(--mz) * .3); }
  .snp-cutw { position:absolute; width:calc(var(--mz) * .5); height:7px; margin:-3px 0 0 calc(var(--mz) * -.25); background:#fff; border:3px solid #111; border-radius:9px; z-index:9; pointer-events:none; }
  @keyframes snp-sway { from { transform:rotate(-5deg); } to { transform:rotate(5deg); } }
  `;
  registerMicrogame({
    id: "snip-string", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"], duration: 24000, hardBonusMs: 5000, input: "slice", tutorial: true,
    start(ctx) {
      const { mk, EYES, label } = window.WordKit, { tone, sweep, noise } = ctx.sfx, speed = ctx.speed || 1, N = speed >= 1.75 ? 4 : 3;
      const S = ctx.choiceSteps(NEED, N, { lowercase: true }), k = window.WordKit.shell(ctx, { id: "snp", css: CSS, need: NEED, misses: 2 }), wordy = S.some((s) => s.row.some((o) => o.kind === "word"));
      window.Core.scenery(k.stage, [["cloud", 14, 20, 20], ["cloud", 60, 14, 15], ["cloud", 90, 32, 18], ["hills", 50, 79, 100, { h: 18, c: "#a6e08c" }], ["tree", 5, 80, 17], ["tree", 95, 80, 17], ["flowers", 50, 82, 11]]);
      const tramp = mk("snp-tr", k.stage), pud = mk("snp-pud", k.stage); let cs = [], mz = 120, bh = 100, st = 60, t0 = performance.now();
      function layout() {
        mz = Math.min(k.W / N * (wordy ? 0.84 : 0.78), k.H * 0.34, 220); bh = Math.min(mz, k.H * 0.24); st = k.H * 0.17; const sw = mz * (wordy ? 0.98 : 0.54), sh = mz * (wordy ? 0.36 : 0.46);
        k.vars({ "--mz": mz, "--bh": bh, "--st": st, "--sw": sw, "--sh": sh }); cs.forEach((c) => { c.x = (c.i + 0.5) * k.W / N; label(c.sgn, c.o, sw - 14, sh - 10); }); place();
      }
      function place() { const t = (performance.now() - t0) / 1000; cs.forEach((c) => { if (c.cut) return; c.top = k.H * 0.05 + Math.sin(t * (1 + speed * 0.4) + c.i * 2.1) * k.H * 0.028; c.y = c.top + bh + st * 0.5; c.el.style.transform = `translate(${c.x}px, ${c.top}px)`; }); }
      const frame = () => { if (k.W) place(); ctx.raf(frame); };
      const b = window.WordKit.beat(ctx, k, S, {
        deal(n) {
          cs.forEach((c) => c.el.remove()); tramp.style.display = pud.style.display = "none"; const col = ctx.shuffle(COL.slice());
          cs = ctx.shuffle(S[n].row.slice()).map((o, i) => { const el = mk("snp-c", k.stage, `<div class="str"></div><div class="bal">${BALLOON}</div><div class="snp-m"><div class="in">${MON}${EYES}<div class="sgn"></div></div></div>`); el.style.setProperty("--b", col[i][0]); el.style.setProperty("--m", col[i][1]); el.style.setProperty("--dl", `${-i * 0.6}s`); el.setAttribute("aria-label", o.spoken); return { el, o, i, x: 0, y: 0, sgn: el.querySelector(".sgn"), m: el.querySelector(".snp-m") }; });
          if (k.W) layout(); cs.forEach((c) => c.el.animate([{ translate: `0 ${-k.H}px` }, { translate: "0 0" }], { duration: 360, delay: c.i * 60, easing: "ease-out", fill: "backwards" }));
        },
        reveal() { cs.forEach((c) => c.el.classList.add(c.o.right ? "right" : "off")); },
      });
      function snip(c) {
        b.lock(); c.cut = true; c.el.classList.add("cut"); c.el.style.zIndex = 6; if (c.o.kind === "pic") ctx.say(c.o.spoken);
        [0, 0.07].forEach((d) => noise(0.04, "highpass", 5000, 3000, 0.35, d)); const w = mk("snp-cutw", k.stage); w.style.left = `${c.x}px`; w.style.top = `${c.y}px`; ctx.later(() => w.remove(), 160);
        c.el.querySelector(".bal").animate([{ transform: "none" }, { transform: `translateY(${-k.H * 0.6}px) rotate(14deg)` }], { duration: 700, easing: "ease-in", fill: "forwards" }); c.el.querySelector(".str").animate([{ transform: "none" }, { transform: `translateY(${-k.H * 0.6}px)` }], { duration: 700, easing: "ease-in", fill: "forwards" });
        const land = k.H * 0.98 - mz * 0.4 - (c.top + bh + st) - mz * 0.85, on = c.o.right ? tramp : pud; on.style.display = "block"; on.style.left = `${c.x}px`; on.animate([{ scale: 0 }, { scale: 1 }], { duration: 180 }); sweep(900, 260, 0.36, "sine", 0.14);
        if (c.o.right) good(c, land); else bad(c, land + mz * 0.12);
      }
      function good(c, d) {
        const dir = c.x < k.W / 2 ? 1 : -1; c.m.animate([{ transform: "none", easing: "ease-in" }, { transform: `translateY(${d}px)`, offset: 0.26 }, { transform: `translateY(${d + mz * 0.1}px) scale(1.25, .7)`, offset: 0.33, easing: "ease-out" }, { transform: `translate(${dir * mz * 0.3}px, ${-k.H * 0.1}px) rotate(${dir * 360}deg)`, offset: 0.66, easing: "ease-in" }, { transform: `translate(${dir * mz * 0.9}px, ${-k.H}px) rotate(${dir * 900}deg)` }], { duration: 1400, fill: "forwards" });
        ctx.later(() => { k.word(TEXT.boing[b.n % 4]); sweep(130, 620, 0.32, "sine", 0.3); tramp.animate([{ transform: "none" }, { transform: "scale(1.06, .6)" }, { transform: "scale(.97, 1.2)" }, { transform: "none" }], { duration: 320 }); [523, 659, 784].forEach((f, i) => tone(f, 0.12, "triangle", 0.09, 0.2 + i * 0.08)); if (b.right(950, 1900)) ctx.later(() => { k.word(TEXT.win); k.party(); }, 800); }, 380);
      }
      function bad(c, d) {
        c.m.animate([{ transform: "none", easing: "ease-in" }, { transform: `translateY(${d}px)`, offset: 0.7 }, { transform: `translateY(${d + mz * 0.08}px) scale(1.2, .75)`, offset: 0.82 }, { transform: `translateY(${d}px)` }], { duration: 480, fill: "forwards" });
        ctx.later(() => { c.m.classList.add("yuck"); k.word(TEXT.splat, true); noise(0.35, "lowpass", 900, 120, 0.6); sweep(200, 90, 0.35, "sawtooth", 0.1, 0.25); }, 340);
        b.wrong(1450, () => { c.el.style.visibility = "hidden"; c.off = true; pud.style.display = "none"; });
      }
      window.WordKit.slicer(k, ctx, { blade: "✂️", can: b.free, at: (x, y) => cs.find((c) => !c.cut && Math.abs(x - c.x) < mz * 0.46 && y > c.top + bh * 0.5 && y < c.top + bh + st + mz * 0.75), need: () => mz * 0.28, cut: snip, miss: () => {}, slant: 0, long: () => mz * 0.95, low: () => 40 });
      const stop = b.start(layout); ctx.raf(frame);
      b.teach(async (f) => { const c = cs.find((q) => q.o.right), at = (d) => () => { const g = ctx.root.getBoundingClientRect(), r = k.stage.getBoundingClientRect(); return { x: r.left - g.left + k.stage.clientLeft + c.x + d * mz * 0.5, y: r.top - g.top + k.stage.clientTop + c.y }; }; await f.slice(at(-1), at(1), 320); });
      return () => { stop(); };
    },
  });
})();
