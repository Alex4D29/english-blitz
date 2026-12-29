// KARATE CHOP (2026-12-29): a rhythm game (`choiceSteps`, 4 rounds) with slicing. Very serious pandas in a dojo each hold up a
// wooden board with an answer on it. Swipe through the right board: HI-YAH! it snaps in two. A wrong board only wobbles
// (BOINNNG!) and your hand swells up like a balloon (✕, 2 lose). A tap shows SLICE! (`WordKit.slicer`).
(function () {
  const NEED = 4;
  const TEXT = {
    name: { en: "Karate Chop" }, icon: "🥋", instruction: { en: "CHOP THE\nRIGHT BOARD!" },
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find it on a board."],
        ["🥋", "Swipe right through that board. HI-YAH!"],
        ["🐼", "Chop 4 boards to win."],
      ],
      tips: ["Swipe any way you like: down, up or across.", "Chop a wrong one and OUCH, your hand swells up! Two of those and you lose.", "Tap the card to hear it again."],
    } }),
    yah: ["HI-YAH!", "WAAA-CHA!", "KIYAAA!", "HAAAI!"], ow: "OUCH!", win: "BLACK BELT!",
  };
  const PANDA = `<svg viewBox="0 0 200 230"><g stroke="#111" stroke-width="6" stroke-linejoin="round">
    <ellipse cx="62" cy="214" rx="30" ry="15" fill="#222"/><ellipse cx="138" cy="214" rx="30" ry="15" fill="#222"/>
    <path d="M36 122 Q100 92 164 122 L172 208 Q100 222 28 208Z" fill="#fff"/><path d="M70 110 L100 150 L130 110" fill="none"/><path d="M30 180 H170 V194 H30Z" fill="var(--b)"/><path d="M92 178 h16 v18 h-16z M94 196 l-12 20 M106 196 l12 20" fill="var(--b)"/>
    <circle cx="50" cy="26" r="20" fill="#222"/><circle cx="150" cy="26" r="20" fill="#222"/><ellipse cx="100" cy="68" rx="72" ry="58" fill="#fff"/>
    <path d="M32 46 Q100 18 168 46 L171 60 Q100 32 29 60Z" fill="var(--b)"/><path d="M170 50 l22 -12 l-3 14 l9 9 l-26 1Z" fill="var(--b)"/>
    <ellipse cx="70" cy="70" rx="21" ry="18" fill="#222" transform="rotate(-20 70 70)"/><ellipse cx="130" cy="70" rx="21" ry="18" fill="#222" transform="rotate(20 130 70)"/></g>
    <path d="M50 52 L88 62 M150 52 L112 62" stroke="#111" stroke-width="8" stroke-linecap="round"/><ellipse cx="100" cy="88" rx="9" ry="6"/>
    <path class="flat" d="M84 104 H116" stroke="#111" stroke-width="6" stroke-linecap="round"/><ellipse class="ooh" cx="100" cy="106" rx="11" ry="12" fill="#7a1022" stroke="#111" stroke-width="5"/></svg>`;
  const HAND = `<svg viewBox="0 0 120 170"><g stroke="#111" stroke-width="6" stroke-linejoin="round"><path class="skin" d="M34 110 L30 34 Q30 10 48 10 Q58 4 68 12 Q84 10 86 30 L88 66 Q104 58 110 70 Q112 82 90 108 L88 118Z" fill="#ffd0a6"/><path d="M48 14 V58 M66 14 V58" fill="none" stroke-width="4"/><path d="M22 108 H100 L112 170 H10Z" fill="#fff"/><path d="M24 126 H102" fill="none"/></g></svg>`;
  const CSS = `
  .kch .wk-stage { background:linear-gradient(#f7e3bd 0 62%, #111 62% 63%, #d89a55 63%); }
  .kch-wall { position:absolute; left:0; right:0; top:0; height:62%; background:repeating-linear-gradient(90deg, #7a4a22 0 8px, transparent 8px 25%), repeating-linear-gradient(0deg, transparent 0 30%, rgba(122,74,34,.45) 30% 31.5%); } .kch-wall::after { content:""; position:absolute; left:50%; top:6%; width:20%; max-width:120px; aspect-ratio:1; transform:translateX(-50%); background:#e8323c; border:5px solid #111; border-radius:50%; }
  .kch-mat { position:absolute; left:3%; right:3%; bottom:3%; height:27%; background:#7dbb63; border:5px solid #111; border-radius:10px; box-shadow:inset 0 0 0 8px #5a9a45; }
  .kch-p { position:absolute; left:0; top:0; width:var(--pz); height:calc(var(--pz) * 1.15); margin:calc(var(--pz) * -1.15) 0 0 calc(var(--pz) * -.5); z-index:3; pointer-events:none; } .kch-p .in { position:absolute; inset:0; transform-origin:50% 100%; animation:kch-breathe 1.5s ease-in-out infinite alternate; animation-delay:var(--dl); } .kch-p svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
  .kch-p .wk-eye { width:12%; top:26%; border-width:3px; } .kch-p .wk-eye.l { left:30%; } .kch-p .wk-eye.r { right:30%; } .kch-p .ooh { display:none; } .kch-p.wow .ooh { display:block; } .kch-p.wow .flat { display:none; } .kch-p.wow .wk-eye { transform:scale(1.5); } .kch-p.bow .in { animation:kch-bow .5s ease-in-out infinite alternate; }
  .kch-b { position:absolute; left:50%; top:66%; width:var(--bw); height:var(--bh); margin:calc(var(--bh) * -.5) 0 0 calc(var(--bw) * -.5); } .kch-b .pl { position:absolute; inset:0; box-sizing:border-box; border:5px solid #111; border-radius:8px; background:repeating-linear-gradient(4deg, #f3c987 0 11px, #e6b36a 11px 14px); color:#111; display:flex; align-items:center; justify-content:center; line-height:1; white-space:nowrap; } .kch-b .pl.half { display:none; }
  .kch-b .paw { position:absolute; top:50%; width:calc(var(--pz) * .17); aspect-ratio:1; margin-top:calc(var(--pz) * -.085); background:#222; border:4px solid #111; border-radius:50%; } .kch-b .paw.l { left:calc(var(--pz) * -.09); } .kch-b .paw.r { right:calc(var(--pz) * -.09); }
  .kch-p.touch .pl { filter:brightness(1.12); box-shadow:0 0 0 5px #fff; } .kch-p.snap .pl.whole { visibility:hidden; } .kch-p.snap .pl.half { display:flex; } .kch-p.boing .kch-b { animation:kch-boing .09s linear 10 alternate; } .kch-p.off { opacity:.45; } .kch-p.right .pl { background:#7dffb3; box-shadow:0 0 0 7px #00a854; }
  .kch-h { position:absolute; left:0; top:0; width:var(--hz); height:calc(var(--hz) * 1.42); margin:calc(var(--hz) * -.5) 0 0 calc(var(--hz) * -.5); z-index:8; pointer-events:none; transition:transform .16s ease-out; } .kch-h .in { width:100%; height:100%; transform-origin:50% 80%; } .kch-h svg { width:100%; height:100%; overflow:visible; } .kch-h .skin { transform-origin:60px 112px; transition:transform .2s cubic-bezier(.3, 2.2, .5, 1), fill .15s; } .kch-h.fat .skin { transform:scale(1.75, 1.45); fill:#ff5a4d; } .kch-h.fat .in { animation:kch-throb .2s ease-in-out infinite alternate; } .kch-h.hit .in { animation:kch-hit .24s ease-out; }
  .kch-boom { position:absolute; width:calc(var(--pz) * .95); aspect-ratio:1; margin:calc(var(--pz) * -.475); background:#fff3a0; clip-path:polygon(50% 0, 61% 30%, 90% 12%, 74% 42%, 100% 52%, 72% 62%, 86% 92%, 56% 74%, 44% 100%, 36% 72%, 8% 88%, 24% 58%, 0 46%, 28% 38%, 14% 8%, 42% 28%); z-index:2; pointer-events:none; animation:kch-boom .32s ease-out forwards; }
  @keyframes kch-breathe { to { transform:scale(1.02, .975); } } @keyframes kch-bow { to { transform:rotateX(38deg) scaleY(.9); } } @keyframes kch-boing { from { transform:rotate(-7deg) scaleX(1.05); } to { transform:rotate(7deg) scaleX(.95); } } @keyframes kch-throb { to { transform:rotate(8deg) scale(1.08); } } @keyframes kch-hit { 0% { transform:rotate(50deg); } 50% { transform:rotate(-35deg) scale(1.15); } } @keyframes kch-boom { from { transform:scale(.3); } to { transform:scale(1.35); opacity:0; } }
  `;
  registerMicrogame({
    id: "karate-chop", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"], duration: 23000, hardBonusMs: 5000, input: "slice", tutorial: true,
    start(ctx) {
      const { mk, EYES, label } = window.WordKit, { tone, sweep, noise } = ctx.sfx, N = (ctx.speed || 1) >= 1.75 ? 4 : 3;
      const S = ctx.choiceSteps(NEED, N, { lowercase: true }), k = window.WordKit.shell(ctx, { id: "kch", css: CSS, need: NEED, misses: 2 }), wordy = S.some((s) => s.row.some((o) => o.kind === "word"));
      mk("kch-wall", k.stage); mk("kch-mat", k.stage); window.Core.scenery(k.stage.querySelector(".kch-wall"), [["lamp", 12, 0, 16, { hang: true }], ["lamp", 88, 0, 16, { hang: true }]]);
      const hand = mk("kch-h", k.stage, `<div class="in">${HAND}</div>`); let ps = [], pz = 200, bw = 100, bh = 80, hz = 80;
      const rest = () => { hand.style.transform = `translate(${k.W * 0.5}px, ${k.H - hz * 0.3}px)`; };
      function layout() {
        pz = Math.min(k.W / N * 0.86, k.H * 0.68, 330); bw = pz * (wordy ? 0.92 : 0.62); bh = pz * (wordy ? 0.36 : 0.46); hz = Math.min(k.H * 0.2, k.W * 0.2, 120);
        k.vars({ "--pz": pz, "--bw": bw, "--bh": bh, "--hz": hz });
        ps.forEach((p) => { p.x = (p.i + 0.5) * k.W / N; p.foot = k.H * 0.86; p.y = p.foot - pz * 1.15 * 0.34; p.el.style.transform = `translate(${p.x}px, ${p.foot}px)`; p.el.querySelectorAll(".pl").forEach((e) => label(e, p.o, bw - 18, bh - 12)); }); rest();
      }
      const b = window.WordKit.beat(ctx, k, S, {
        deal(n) {
          ps.forEach((p) => p.el.remove()); const c = ctx.shuffle(["#e8323c", "#2f6fe0", "#7a3fd0", "#ff9a1f"]); hand.classList.remove("hit");
          ps = ctx.shuffle(S[n].row.slice()).map((o, i) => {
            const el = mk("kch-p", k.stage, `<div class="in">${PANDA}${EYES}<div class="kch-b"><div class="pl whole"></div><div class="pl half h1"></div><div class="pl half h2"></div><div class="paw l"></div><div class="paw r"></div></div></div>`);
            el.style.setProperty("--b", c[i]); el.style.setProperty("--dl", `${-i * 0.5}s`); el.setAttribute("aria-label", o.spoken); return { el, o, i };
          }); if (k.W) layout();
          ps.forEach((p) => p.el.querySelector(".in").animate([{ translate: "0 130%" }, { translate: "0 0" }], { duration: 300, delay: p.i * 60, easing: "ease-out", fill: "backwards" }));
        },
        reveal() { ps.forEach((p) => p.el.classList.add(p.o.right ? "right" : "off")); },
      });
      function chop(p, a) {
        b.lock(); if (p.o.kind === "pic") ctx.say(p.o.spoken);
        hand.style.transform = `translate(${p.x + bw * 0.1}px, ${p.y}px)`; hand.classList.remove("hit"); void hand.offsetWidth; hand.classList.add("hit"); noise(0.1, "highpass", 2500, 5000, 0.2);
        ctx.later(() => (p.o.right ? good(p, a) : bad(p)), 130);
      }
      function good(p, a) {
        const s = Math.sin(a), c = Math.cos(a), flat = Math.abs(c) > 0.7, t = (flat ? s / c : c / s) * (flat ? bw / bh : bh / bw) * 50, z = (v) => Math.max(8, Math.min(92, v));
        const l = z(50 - t), r = z(50 + t), H = p.el.querySelectorAll(".half"); // (the crack runs along the swipe)
        H[0].style.clipPath = flat ? `polygon(-10% -10%, 110% -10%, 110% ${r}%, -10% ${l}%)` : `polygon(-10% -10%, ${l}% -10%, ${r}% 110%, -10% 110%)`; H[1].style.clipPath = flat ? `polygon(-10% ${l}%, 110% ${r}%, 110% 110%, -10% 110%)` : `polygon(${l}% -10%, 110% -10%, 110% 110%, ${r}% 110%)`;
        p.el.classList.add("snap", "wow"); [-1, 1].forEach((d, i) => H[i].animate([{ transform: "none" }, { transform: `translate(${d * bw * 0.32}px, ${-pz * 0.2}px) rotate(${d * 40}deg)`, offset: 0.35, opacity: 1 }, { transform: `translate(${d * bw * 0.7}px, ${pz * 0.8}px) rotate(${d * 160}deg)`, opacity: 0 }], { duration: 800, easing: "ease-in", fill: "forwards" }));
        const bm = mk("kch-boom", k.stage); bm.style.left = `${p.x}px`; bm.style.top = `${p.y}px`; ctx.later(() => bm.remove(), 330);
        k.word(TEXT.yah[b.n % 4]); noise(0.16, "lowpass", 2600, 300, 0.6); tone(150, 0.12, "square", 0.12); [523, 659, 784].forEach((f, i) => tone(f, 0.12, "triangle", 0.09, 0.2 + i * 0.08)); ctx.later(rest, 300);
        if (b.right(1000, 1800)) ctx.later(() => { ps.forEach((q) => q.el.classList.add("bow")); k.word(TEXT.win); k.party(); tone(131, 1.2, "sine", 0.25); tone(197, 1.2, "sine", 0.1); }, 650);
      }
      function bad(p) {
        p.el.classList.add("boing"); hand.classList.add("fat"); k.word(TEXT.ow, true); [0, 0.12, 0.24, 0.36].forEach((d, i) => sweep(260 - i * 20, 130, 0.12, "sine", 0.22, d)); sweep(500, 1200, 0.35, "square", 0.06, 0.1); ctx.later(rest, 260);
        b.wrong(1300, () => { hand.classList.remove("fat"); p.el.classList.remove("boing"); p.el.classList.add("off"); p.off = true; });
      }
      window.WordKit.slicer(k, ctx, { blade: "🤚", can: b.free, at: (x, y) => ps.find((p) => !p.off && Math.abs(x - p.x) < bw * 0.56 && Math.abs(y - p.y) < bh * 0.75), need: () => Math.min(bw, bh) * 0.55, cut: chop, miss: () => {}, slant: 70, long: () => bh * 1.6, low: () => bh * 0.9 });
      const stop = b.start(layout);
      b.teach(async (f) => { const el = ps.find((p) => p.o.right).el.querySelector(".whole"), at = (d) => () => { const g = ctx.root.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - g.left + r.width / 2 + d * r.width * 0.12, y: r.top - g.top + r.height / 2 + d * r.height * 0.85 }; }; await f.slice(at(-1), at(1), 320); });
      return stop;
    },
  });
})();
