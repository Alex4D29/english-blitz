// SUMO SMASH (2026-12-26): a rhythm game (`choiceSteps`, 3 rounds) with mashing. Big googly-eyed sumo wrestlers stand in
// the ring, each with an answer on his belly. Tap the right one again and again: your character belly-bumps him back,
// BOING, BOING, until he flies out of the ring (4 bumps, 5 from 1.75×). A wrong one just sticks his belly out and bounces
// YOU across the ring (HA HA!, ✕, 2 lose).
(function () {
  const NEED = 3;
  const TEXT = {
    name: { en: "Sumo Smash" }, icon: "🏋️", instruction: { en: "BUMP HIM\nOUT!" },
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find the sumo with it on his tummy."],
        ["👆", "Tap him again and again! BOING, BOING, BOING!"],
        ["💥", "Bump 3 sumos out of the ring to win."],
      ],
      tips: ["Tap fast! Every tap is a bump. If you stop, a finger shows you to keep tapping.", "Tap a wrong sumo and he bounces you away. Two of those and you lose.", "Tap the card to hear it again."],
    } }),
    boing: ["BOING!", "BONK!", "BUMP!", "BOING!"], out: ["OUT!", "BYE BYE!", "SMASH!"], ha: "HA HA!", win: "SUMO CHAMPION!",
  };
  const LOOKS = [["#ffd0a6", "#e8323c"], ["#e3a577", "#7a3fd0"], ["#ffc0c4", "#00a07a"], ["#c98a5c", "#ff9a1f"], ["#ffe0b8", "#2f6fe0"]];
  const SUMO = `<svg viewBox="0 0 200 220"><g stroke="#111" stroke-width="6" stroke-linejoin="round">
    <ellipse cx="58" cy="196" rx="32" ry="22" fill="var(--sk)"/><ellipse cx="142" cy="196" rx="32" ry="22" fill="var(--sk)"/>
    <ellipse class="arm" cx="18" cy="118" rx="17" ry="34" fill="var(--sk)" transform="rotate(28 18 118)"/><ellipse class="arm" cx="182" cy="118" rx="17" ry="34" fill="var(--sk)" transform="rotate(-28 182 118)"/>
    <ellipse cx="100" cy="134" rx="84" ry="66" fill="var(--sk)"/><path d="M24 164 Q100 204 176 164 L168 182 Q100 218 32 182Z" fill="var(--mw)"/>
    <ellipse cx="100" cy="56" rx="50" ry="42" fill="var(--sk)"/><path d="M52 46 Q56 10 100 10 Q144 10 148 46 Q100 26 52 46Z" fill="#111"/><ellipse cx="100" cy="8" rx="17" ry="9" fill="#111"/></g>
    <circle cx="62" cy="70" r="8" fill="#ff8f9c"/><circle cx="138" cy="70" r="8" fill="#ff8f9c"/><path class="frown" d="M84 82 Q100 72 116 82" fill="none" stroke="#111" stroke-width="6" stroke-linecap="round"/><path class="laugh" d="M74 72 Q100 80 126 72 Q122 94 100 94 Q78 94 74 72Z" fill="#6b0f1f" stroke="#111" stroke-width="5"/></svg>`;
  const CSS = `
  .sum .wk-stage { background:linear-gradient(#5b2a86 0 24%, #3a1a5c 24% 27%, #8a5a34 27%); }
  .sum-crowd { position:absolute; left:0; right:0; top:9%; height:16%; background:radial-gradient(circle at 24px 100%, #2a1145 22px, transparent 23px) 0 0 / 48px 100% repeat-x; animation:sum-crowd .6s ease-in-out infinite alternate; }
  .sum-ring { position:absolute; left:4%; right:4%; top:30%; bottom:3%; background:#f1d49a; border:14px solid #d9a95a; outline:5px solid #111; border-radius:50%; box-shadow:inset 0 0 0 5px #111; } .sum-ring::before, .sum-ring::after { content:""; position:absolute; top:52%; width:12%; height:8px; background:#fff; border:3px solid #111; } .sum-ring::before { left:34%; } .sum-ring::after { right:34%; }
  .sum-s { position:absolute; left:0; top:0; width:var(--sz); height:calc(var(--sz) * 1.1); margin:calc(var(--sz) * -1.1) 0 0 calc(var(--sz) * -.5); cursor:pointer; transition:transform .13s cubic-bezier(.2, 1.6, .5, 1); z-index:4; }
  .sum-s .in { position:absolute; inset:0; transform-origin:50% 100%; animation:sum-stomp 1.1s ease-in-out infinite; } .sum-s svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; } .sum-s .laugh { display:none; } .sum-s.ha .laugh { display:block; } .sum-s.ha .frown { display:none; }
  .sum-s .wk-eye { width:17%; top:17%; z-index:2; } .sum-s .wk-eye.l { left:32%; } .sum-s .wk-eye.r { right:31%; width:20%; top:16%; }
  .sum-s .sgn { position:absolute; left:50%; top:62%; transform:translate(-50%, -50%); width:var(--sw); height:var(--sh); box-sizing:border-box; background:#fff; color:#111; border:5px solid #111; border-radius:calc(var(--sh) * .5); display:flex; align-items:center; justify-content:center; line-height:1; white-space:nowrap; z-index:3; }
  .sum-s.bump .in { animation:sum-squash .22s ease-out; } .sum-s.ha .in { animation:sum-ha .16s linear infinite alternate; } .sum-s.off { opacity:.45; } .sum-s.right .sgn { background:#7dffb3; box-shadow:0 0 0 6px #00a854; }
  .sum-me { position:absolute; left:0; top:0; margin:calc(var(--mez) * -1) 0 0 calc(var(--mez) * -.5); transition:transform .12s ease-out; z-index:6; pointer-events:none; } .sum-boom { position:absolute; width:calc(var(--sz) * .8); aspect-ratio:1; margin:calc(var(--sz) * -.4); background:#fff3a0; clip-path:polygon(50% 0, 61% 30%, 90% 12%, 74% 42%, 100% 52%, 72% 62%, 86% 92%, 56% 74%, 44% 100%, 36% 72%, 8% 88%, 24% 58%, 0 46%, 28% 38%, 14% 8%, 42% 28%); z-index:7; pointer-events:none; animation:sum-boom .25s ease-out forwards; }
  .sum-s .wk-tap { top:74%; }
  @keyframes sum-crowd { to { transform:translateY(-6px); } } @keyframes sum-stomp { 0%, 50%, 100% { transform:none; } 25% { transform:rotate(-7deg) translateY(-3%); } 75% { transform:rotate(7deg) translateY(-3%); } } @keyframes sum-squash { 30% { transform:scale(1.2, .78); } 65% { transform:scale(.9, 1.1); } } @keyframes sum-ha { from { transform:scale(1.12, 1.02) rotate(-3deg); } to { transform:scale(1.18, 1.1) rotate(3deg); } } @keyframes sum-boom { from { transform:scale(.3); } to { transform:scale(1.2); opacity:0; } }
  `;
  registerMicrogame({
    id: "sumo-smash", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"], duration: 22000, hardBonusMs: 5000, input: "tap", tutorial: true,
    start(ctx) {
      const { mk, EYES, show, label } = window.WordKit, { tone, sweep, noise } = ctx.sfx, speed = ctx.speed || 1, N = speed >= 1.75 ? 4 : 3, BUMPS = speed >= 1.75 ? 5 : 4;
      const S = ctx.choiceSteps(NEED, N, { lowercase: true }), k = window.WordKit.shell(ctx, { id: "sum", css: CSS, need: NEED, misses: 2 }), M = window.Mascot;
      window.Core.scenery(k.stage, [["lamp", 6, 0, 9, { hang: true }], ["lamp", 22, 0, 7, { hang: true }], ["lamp", 40, 0, 6, { hang: true }], ["lamp", 60, 0, 6, { hang: true }], ["lamp", 78, 0, 7, { hang: true }], ["lamp", 94, 0, 9, { hang: true }]]);
      mk("sum-crowd", k.stage); mk("sum-ring", k.stage);
      const meBox = mk("sum-me", k.stage), me = M.el("var(--mez)"); meBox.appendChild(me);
      let n = 0, done = false, busy = false, sumos = [], sz = 150, mz = 90, home = { x: 0, y: 0 };
      const at = (s) => { const f = s.b / BUMPS; return { x: s.x + (k.W / 2 - s.x) * f * 0.12, y: s.y - f * k.H * 0.17, k: 1 - f * 0.16 }; };
      const putS = (s) => { const p = at(s); s.el.style.transform = `translate(${p.x}px, ${p.y}px) scale(${p.k})`; };
      const putMe = (x, y) => { meBox.style.transform = `translate(${x}px, ${y}px)`; };
      function layout() {
        sz = Math.min(k.W / N * 0.94, k.H * 0.46, 270); mz = Math.min(k.H * 0.25, k.W * 0.26, 150); home = { x: k.W / 2, y: k.H * 0.985 };
        const word = S.some((s) => s.row.some((o) => o.kind === "word")), sw = word ? sz * 0.94 : sz * 0.5, sh = word ? sz * 0.32 : sz * 0.5;
        k.vars({ "--sz": sz, "--mez": mz, "--sw": sw, "--sh": sh });
        sumos.forEach((s) => { s.x = (s.i + 0.5) * k.W / sumos.length; s.y = k.H * 0.72 - (Math.abs(s.i - (sumos.length - 1) / 2) > 0.9 ? k.H * 0.03 : 0); putS(s); label(s.sgn, s.o, sw - 14, sh - 8); });
        if (!busy) putMe(home.x, home.y);
      }
      function deal() {
        sumos.forEach((s) => s.el.remove()); const looks = ctx.shuffle(LOOKS.slice());
        sumos = ctx.shuffle(S[n].row.slice()).map((o, i) => {
          const el = mk("sum-s", k.stage, `<div class="in">${SUMO}${EYES}<div class="sgn"></div></div>`); el.style.setProperty("--sk", looks[i][0]); el.style.setProperty("--mw", looks[i][1]); el.setAttribute("aria-label", o.spoken);
          el.querySelector(".in").style.animationDelay = `${-i * 0.37}s`;
          const s = { el, o, i, b: 0, sgn: el.querySelector(".sgn") }; el.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(s); }); return s;
        }); layout();
        sumos.forEach((s) => s.el.animate([{ translate: `0 ${-k.H}px` }, { translate: "0 0" }], { duration: 300, delay: s.i * 70, easing: "ease-in", fill: "backwards" })); noise(0.12, "lowpass", 300, 80, 0.5, 0.3);
      }
      function boom(x, y) { const b = mk("sum-boom", k.stage); b.style.left = `${x}px`; b.style.top = `${y}px`; ctx.later(() => b.remove(), 260); }
      const clear = () => k.stage.querySelectorAll(".wk-word").forEach((w) => w.remove()); // fast taps: one word at a time
      let back = 0, tip = null;
      const noTip = () => { if (tip) tip.remove(); tip = null; };
      // Only tapped once? Show a finger tapping him again and again (until the next tap)
      const more = (s) => { noTip(); tip = window.WordKit.tapHint(ctx, s.el, sz); s.el.style.zIndex = 7; };
      function tap(s) {
        if (busy || done || ctx.ended || s.off) return;
        noTip(); const p0 = at(s); putMe(p0.x, p0.y + mz * 0.42); M.mood(me, "heave"); if (s.b === 0 && s.o.kind === "pic") ctx.say(s.o.spoken);
        if (!s.o.right) { bad(s); return; }
        s.b++; const id = ++back; boom(p0.x, p0.y - sz * 0.3); s.el.classList.remove("bump"); void s.el.offsetWidth; s.el.classList.add("bump"); putS(s);
        sweep(140 + s.b * 40, 380 + s.b * 90, 0.16, "sine", 0.28); noise(0.05, "lowpass", 700, 200, 0.4);
        if (s.b >= BUMPS) { out(s); return; }
        clear(); k.word(TEXT.boing[(s.b - 1) % 4]); ctx.later(() => { if (id === back && !busy && !done) { putMe(home.x, home.y); M.mood(me, null); if (!ctx.demo) more(s); } }, 900);
      }
      function out(s) {
        busy = true; ctx.pauseTimer(6000); k.hit(); const p = at(s), dir = p.x < k.W / 2 ? -1 : 1;
        clear(); k.word(TEXT.out[n % 3]);
        s.el.style.zIndex = 9; s.el.animate([{ transform: `translate(${p.x}px, ${p.y}px) scale(${p.k})` }, { transform: `translate(${p.x + dir * k.W * 0.2}px, ${-sz * 0.2}px) scale(.35) rotate(${dir * 900}deg)`, opacity: 1, offset: 0.9 }, { transform: `translate(${p.x + dir * k.W * 0.22}px, ${-sz * 0.3}px) scale(.1) rotate(${dir * 1000}deg)`, opacity: 0 }], { duration: 800, easing: "ease-out", fill: "forwards" });
        sweep(300, 1500, 0.7, "sine", 0.18); M.mood(me, "cheer"); [523, 659, 784].forEach((f, i) => tone(f, 0.12, "triangle", 0.09, 0.3 + i * 0.08));
        if (n + 1 >= NEED) { done = true; k.win(1700); ctx.say(S[n].answer); ctx.later(() => { putMe(home.x, k.H * 0.8); k.word(TEXT.win); k.party(); }, 750); return; }
        ctx.later(() => { if (done || ctx.ended) return; n++; M.mood(me, null); putMe(home.x, home.y); deal(); show(k, S[n], true); ctx.say(S[n].prompt); }, 1000);
        ctx.later(() => { if (done || ctx.ended) return; busy = false; ctx.pauseTimer(500); }, 1450);
      }
      function bad(s) {
        busy = true; ctx.pauseTimer(6000); const over = k.miss(); if (over) done = true; const p = at(s), dir = p.x < k.W / 2 ? 1 : -1;
        s.el.classList.add("ha"); boom(p.x, p.y - sz * 0.25); k.word(TEXT.ha, true); sweep(500, 120, 0.4, "sine", 0.25); [0.25, 0.4, 0.55].forEach((d) => tone(190, 0.09, "square", 0.1, d)); M.mood(me, "sad");
        me.animate([{ transform: "none" }, { transform: `translate(${dir * k.W * 0.18}px, ${-k.H * 0.3}px) rotate(${dir * 400}deg)`, offset: 0.45 }, { transform: `translate(${dir * k.W * 0.3}px, ${k.H * 0.12}px) rotate(${dir * 720}deg)` }], { duration: 750, easing: "ease-out" });
        ctx.later(() => putMe(home.x, home.y), 760);
        ctx.later(() => {
          s.el.classList.remove("ha"); s.el.classList.add("off"); s.off = true; if (over) { ctx.lose(); reveal(); return; }
          M.mood(me, null); ctx.say(S[n].prompt); ctx.pauseTimer(0); busy = false;
        }, 1200);
      }
      function reveal() { noTip(); sumos.forEach((s) => { if (s.o.right) s.el.classList.add("right"); else s.el.classList.add("off"); }); M.mood(me, "sad"); ctx.say(S[n].answer); }
      k.card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!done) ctx.say(S[n].prompt); });
      ctx.onTimeout(() => { done = true; reveal(); });
      show(k, S[0]); deal(); const stop = k.fit(layout); ctx.say(S[0].prompt); ctx.reveal(k.card);
      ctx.tutorial(S.map((s) => s.target), async (f) => {
        await f.point(k.card, 800);
        for (let r = 0; r < NEED && !done; r++) {
          await f.until(() => !busy && n === r, 6000); const s = sumos.find((x) => x.o.right);
          for (let b = 0; b < BUMPS && k.hits === r && !done; b++) { if (b) await f.tapNow(s.sgn); else await f.tap(s.sgn); await f.wait(120); }
          await f.until(() => k.hits > r, 2000); await f.step();
        }
      });
      return () => { done = true; stop(); };
    },
  });
})();
