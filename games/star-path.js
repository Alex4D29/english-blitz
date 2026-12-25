// STAR PATH — spell it in the stars (Claude's idea, 2026-12-23, for the Space Station).
// A night sky full of googly-eyed stars, each with a letter. A little rocket waits at the bottom. Draw a line from
// star to star in order (or just tap them) and the rocket flies along it, leaving a glowing trail:
//   ABC      the alphabet: M is lit, then N, O, P…
//   PHONICS  the card shows a letter: join up the 3 pictures that start with it (any order)
//   CVC / SOUNDS / VOCAB   the card shows the picture: spell its word (the voice says it)
//   SIGHT    the card shows the word: spell it
// When the path is done the stars turn into a constellation and the picture shines in the sky. One path wins (it was 2: too long).
// A wrong star ZAPs the rocket (✕); 3 zaps lose. Sweeping quickly over a wrong star is fine: only stopping on it counts.
(function () {
  const TEXT = {
    name: { en: "Star Path" },
    icon: "🌌",
    howTo: (list) => ({ en: {
      steps: [
        list.type === "letter" ? ["🔤", "Say the ABC! What letter comes next?"]
          : list.type === "phonics" ? ["👀", "Look at the letter. Find the stars that start with it."]
          : ["👂", "Listen to the word. Which letter comes first?"],
        ["👆", "Draw a line from star to star. You can tap them too!"],
        ["🌟", "Finish the path and it lights up the sky."],
      ],
      tips: ["A wrong star goes ZAP! Three zaps and you lose.", "Tap the card to hear it again."],
    } }),
    instruction: (list) => ({ en: list.type === "phonics" ? "JOIN THE\nSTARS!" : list.type === "letter" ? "A B C\nSTARS!" : "SPELL IT IN\nTHE STARS!" }),
    job: { letter: "WHAT COMES NEXT?", phonics: "FIND 3!", word: "SPELL IT!" }, // (on the card, over the boxes to fill)
    spell: "Spell",
    zap: "ZAP!", good: ["STAR-TASTIC!", "SHINY!", "WOW!"],
  };
  const NEED = 1, MISSES = 3;
  const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const COLORS = ["#ffd400", "#ff9ad5", "#7fe0ff", "#a8f07a", "#ffb35c", "#c9a8ff"];
  const CSS = `
  .stp { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding:4px 0 6px; }
  .stp-top { flex:none; display:flex; align-items:center; justify-content:center; gap:10px; min-height:66px; width:100%; }
  .stp-card { display:flex; align-items:center; gap:8px; padding:5px 16px 7px; background:#fff; color:#111; border:5px solid #111; border-radius:14px; box-shadow:0 5px 0 #111; cursor:pointer; touch-action:manipulation; }
  .stp-pic { font-size:84px; line-height:1.1; }
  .stp-job { display:flex; flex-direction:column; align-items:center; gap:4px; }
  .stp-job em { font-style:normal; font-size:21px; line-height:1; color:#e8323c; white-space:nowrap; }
  .stp-pic:empty { display:none; }
  .stp-slots { display:flex; gap:5px; }
  .stp-slot { box-sizing:border-box; min-width:52px; height:60px; padding:0 4px; display:flex; align-items:center; justify-content:center; border:3px dashed #999; border-radius:11px; font-size:42px; line-height:1; color:#bbb; }
  .stp-slot.on { border:3px solid #111; background:#ffd400; color:#111; }
  .stp-slot.now { border:4px solid #e8323c; background:#fff3b0; animation:stp-now .7s ease-in-out infinite alternate; }
  .stp-pips { display:flex; flex-direction:column; gap:4px; }
  .stp-row { display:flex; gap:5px; }
  .stp-pip { width:22px; height:22px; border:3px solid #111; border-radius:50%; background:#fff; font-size:12px; line-height:1; display:flex; align-items:center; justify-content:center; }
  .stp-pip.on { background:#ffd400; } .stp-pip.on::after { content:"★"; color:#111; }
  .stp-pip.miss { background:#444; } .stp-pip.miss::after { content:"✕"; color:#fff; font-weight:900; }
  .stp-sky { position:relative; flex:1; min-height:0; width:100%; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111; touch-action:none;
    background:radial-gradient(circle at 80% 14%, rgba(255,140,220,.35), transparent 36%), radial-gradient(circle at 16% 60%, rgba(90,170,255,.32), transparent 40%), linear-gradient(#150f3d, #3a2a86); }
  .stp-dots { position:absolute; inset:0; pointer-events:none; background:radial-gradient(circle, #fff 0 1.5px, transparent 2px) 0 0 / 74px 82px, radial-gradient(circle, rgba(255,255,255,.7) 0 1px, transparent 1.5px) 31px 44px / 58px 66px; animation:stp-twinkle 2.2s ease-in-out infinite alternate; }
  .stp-planet { position:absolute; left:-5%; bottom:-15%; width:30%; aspect-ratio:1; border:5px solid #111; border-radius:50%; background:repeating-linear-gradient(168deg, #ff9d5c 0 14%, #f0763c 14% 26%); pointer-events:none; }
  .stp-line { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
  .stp-line polyline { fill:none; stroke-linecap:round; stroke-linejoin:round; }
  .stp-line .g { stroke:rgba(255,230,90,.35); stroke-width:22; } .stp-line .m { stroke:#ffe95c; stroke-width:8; }
  .stp-line .d { stroke:rgba(255,255,255,.8); stroke-width:5; stroke-dasharray:2 14; }
  .stp-star { position:absolute; width:var(--sz); height:var(--sz); margin:calc(var(--sz) / -2) 0 0 calc(var(--sz) / -2); z-index:2; }
  .stp-star.in { animation:stp-in .4s cubic-bezier(.2,1.7,.4,1) both; animation-delay:var(--dl); }
  .stp-star svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
  .stp-star .eye { position:absolute; top:19%; width:15%; aspect-ratio:1; background:#fff; border:2.5px solid #111; border-radius:50%; }
  .stp-star .eye.l { left:35%; } .stp-star .eye.r { left:51%; width:13%; top:20%; }
  .stp-star .eye i { position:absolute; left:26%; top:28%; width:50%; aspect-ratio:1; background:#111; border-radius:50%; animation:stp-look 1.7s ease-in-out infinite; }
  .stp-star b { position:absolute; left:50%; top:56%; transform:translate(-50%, -50%); font-size:calc(var(--sz) * .42); line-height:1; color:#111; white-space:nowrap; }
  .stp-star.pic b { width:52%; aspect-ratio:1; display:flex; align-items:center; justify-content:center; background:#fff; border:3px solid #111; border-radius:50%; font-size:calc(var(--sz) * .3); top:60%; }
  .stp-star.lit svg { filter:drop-shadow(0 0 12px #ffe95c) drop-shadow(0 0 5px #fff); }
  .stp-star.lit { animation:stp-lit .35s cubic-bezier(.2,1.8,.4,1); }
  .stp-star.next svg { filter:drop-shadow(0 0 12px #fff) drop-shadow(0 0 12px #fff); }
  .stp-star.bad { opacity:.3; filter:grayscale(1); }
  .stp-star.no { animation:stp-no .4s linear; }
  .stp-ship { position:absolute; left:0; top:0; width:var(--sh); height:var(--sh); margin:calc(var(--sh) / -2) 0 0 calc(var(--sh) / -2); z-index:4; pointer-events:none; }
  .stp-ship > div { position:absolute; inset:0; }
  .stp-ship .hull { position:absolute; left:26%; right:26%; top:2%; bottom:16%; background:#fff; border:4px solid #111; border-radius:50% 50% 30% 30% / 62% 62% 20% 20%; overflow:hidden; }
  .stp-ship .hull::before { content:""; position:absolute; left:0; right:0; top:0; height:26%; background:#ff4d6d; border-bottom:3px solid #111; }
  .stp-ship .fin { position:absolute; bottom:12%; width:22%; height:34%; background:#ff4d6d; border:4px solid #111; }
  .stp-ship .fin.l { left:10%; border-radius:90% 0 0 20%; } .stp-ship .fin.r { right:10%; border-radius:0 90% 20% 0; }
  .stp-ship .eye { position:absolute; top:38%; width:20%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; }
  .stp-ship .eye.l { left:31%; } .stp-ship .eye.r { left:51%; }
  .stp-ship .eye i { position:absolute; left:24%; top:24%; width:52%; aspect-ratio:1; background:#111; border-radius:50%; }
  .stp-ship .fire { position:absolute; left:39%; width:22%; top:84%; height:26%; background:linear-gradient(#ffe95c, #ff7a00); border-radius:30% 30% 60% 60%; animation:stp-fire .12s linear infinite alternate; }
  .stp-ship.zap > div { animation:stp-spin .6s linear; }
  .stp-big { position:absolute; left:50%; top:46%; transform:translate(-50%, -50%); z-index:6; font-size:var(--big); line-height:1; pointer-events:none; filter:drop-shadow(0 0 18px #ffe95c); animation:stp-big 1s cubic-bezier(.2,1.6,.4,1) both; color:#ffe95c; -webkit-text-stroke:3px #111; paint-order:stroke fill; }
  .stp-word { position:absolute; left:50%; top:80%; z-index:7; font-size:2.2rem; color:#ffe95c; -webkit-text-stroke:2px #111; paint-order:stroke fill; text-shadow:0 4px 0 #111; white-space:nowrap; pointer-events:none; animation:stp-word 1s ease-out forwards; }
  .stp-word.zap { color:#ff6b6b; }
  @media (max-width: 480px) { .stp-top { box-sizing:border-box; padding-left:42px; gap:6px; } .stp-card { padding:3px 7px; gap:5px; } .stp-pic { font-size:48px; } .stp-job em { font-size:15px; } .stp-slots { gap:2px; } .stp-slot { min-width:28px; height:42px; padding:0; font-size:28px; } .stp-pip { width:18px; height:18px; font-size:10px; } }
  @media (max-height: 480px) { .stp-pic { font-size:46px; } .stp-job em { font-size:14px; } .stp-slots { gap:2px; } .stp-slot { min-width:34px; height:38px; padding:0; font-size:28px; } }
  @keyframes stp-now { to { transform:scale(1.12); } }
  @keyframes stp-twinkle { from { opacity:.45; } }
  @keyframes stp-in { from { transform:scale(0) rotate(-90deg); } }
  @keyframes stp-lit { 40% { transform:scale(1.35); } }
  @keyframes stp-no { 20%, 60% { transform:translateX(-9px); } 40%, 80% { transform:translateX(9px); } }
  @keyframes stp-look { 0%, 100% { transform:translate(-18%, 0); } 50% { transform:translate(18%, -14%); } }
  @keyframes stp-fire { to { transform:scaleY(1.5); } }
  @keyframes stp-spin { to { transform:rotate(720deg); } }
  @keyframes stp-big { from { transform:translate(-50%, -50%) scale(0) rotate(-40deg); } }
  @keyframes stp-word { from { transform:translate(-50%, -50%) scale(.4) rotate(-6deg); } 25% { transform:translate(-50%, -50%) scale(1.12) rotate(-6deg); opacity:1; } 80% { opacity:1; } to { transform:translate(-50%, -90%) rotate(-6deg); opacity:0; } }
  @media (prefers-reduced-motion: reduce) { .stp *, .stp-star.in { animation:none !important; } .stp-word { transform:translate(-50%, -50%); } }
  `;
  function injectCss() {
    if (document.getElementById("stp-css")) return;
    const s = document.createElement("style"); s.id = "stp-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  const STAR = '<svg viewBox="0 0 100 100"><path d="M50 3 L63 33 L96 37 L72 60 L79 93 L50 76 L21 93 L28 60 L4 37 L37 33 Z" fill="var(--c)" stroke="#111" stroke-width="5" stroke-linejoin="round"/></svg><div class="eye l"><i></i></div><div class="eye r"><i></i></div><b></b>';
  const spellable = (it) => /^[a-z]{2,6}$/i.test(it.text);

  registerMicrogame({
    id: "star-path",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    skill: "spell",
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 14000,
    hardBonusMs: 3000, // (a lot of taps for HARD's clock)
    input: "drag",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1, type = ctx.list.type;
      const { tone, sweep, noise } = ctx.sfx;
      const extra = Math.max(1, (speed >= 1.75 ? 4 : speed >= 1.5 ? 3 : 2) - (window.Core.fewer ? 1 : 0)); // stars that aren't in the path
      const nameOf = (it) => it.say || it.text.toUpperCase();
      const byLetter = new Map(ctx.items.map((it) => [it.text.toUpperCase(), it]));
      const sayLetter = (l) => { const it = byLetter.get(l.toUpperCase()); return it && it.say ? it.say : { A: "Ay", E: "Ee" }[l.toUpperCase()] || l.toUpperCase(); };

      // ---------- The paths ----------
      // { item, pic (on the card), seq: [label], given (stars already lit), wrong: [label], kind, prompt, answer, big }
      function paths() {
        if (type === "letter") {
          const n = speed >= 1.75 ? 5 : 4, used = new Set();
          return ctx.items.slice(0, 12).map((it) => {
            const at = Math.min(ABC.indexOf(it.text.toUpperCase()), 26 - n);
            if (at < 0 || [...used].some((u) => Math.abs(u - at) < n)) return null;
            used.add(at);
            const seq = ABC.slice(at, at + n).split("");
            const wrong = ctx.shuffle(ABC.split("").filter((l) => !seq.includes(l))).slice(0, extra);
            return { item: it, pic: "", seq, given: 1, wrong, kind: "letter", prompt: `${sayLetter(seq[0])}…`, answer: seq.map(sayLetter).join(", "), big: "🌟" };
          }).filter(Boolean).slice(0, NEED);
        }
        if (type === "phonics") {
          return ctx.items.filter((it) => ctx.phonics.pics(it).length >= 3).slice(0, NEED).map((it) => {
            const set = ctx.phonics.set(it, 3, extra);
            return { item: it, pic: it.text.toUpperCase(), seq: set.right.map((p) => p.emoji), any: true, given: 0, wrong: set.wrong.map((p) => p.emoji), kind: "pic",
              spoken: new Map([...set.right, ...set.wrong].map((p) => [p.emoji, p.word])), prompt: nameOf(it), answer: `${nameOf(it)} for ${set.right[0].word}`, big: it.text.toUpperCase() };
          });
        }
        const hfw = type === "hfw", len = (it) => it.text.length;
        const pool = ctx.items.filter((it) => spellable(it) && (hfw || it.emoji) && len(it) <= (speed >= 1.5 ? 6 : 5));
        return (pool.length >= NEED ? pool : ctx.items.filter(spellable)).slice(0, NEED).map((it) => {
          const seq = it.text.split(""); // (as written: TV and I stay capitals)
          const wrong = ctx.shuffle("abcdefghijkmnoprstuw".split("").filter((l) => !it.text.toLowerCase().includes(l))).slice(0, extra);
          return { item: it, pic: it.emoji || "", ghost: hfw || !it.emoji, seq, given: 0, wrong, kind: "letter", prompt: it.say || it.text, answer: it.say || it.text, big: it.emoji || it.text };
        });
      }
      const P = paths();
      if (type !== "letter" && type !== "phonics") ctx.needTime(ctx.paceMs + 5000); // (you: spelling a long word was too hard on MEDIUM)

      const wrap = document.createElement("div");
      wrap.className = "stp";
      const pip = '<span class="stp-pip"></span>';
      wrap.innerHTML = '<div class="stp-top"><div class="stp-card"><span class="stp-pic"></span><span class="stp-job"><em></em><span class="stp-slots"></span></span></div><div class="stp-pips">' +
        `<div class="stp-row hits"${NEED < 2 ? ' style="display:none"' : ""}>${pip.repeat(NEED)}</div><div class="stp-row misses">${pip.repeat(MISSES)}</div></div></div>` +
        '<div class="stp-sky"><div class="stp-dots"></div><div class="stp-planet"></div><svg class="stp-line"><polyline class="g"/><polyline class="m"/><polyline class="d"/></svg>' +
        '<div class="stp-ship"><div><div class="fire"></div><div class="fin l"></div><div class="fin r"></div><div class="hull"></div><div class="eye l"><i></i></div><div class="eye r"><i></i></div></div></div></div>';
      ctx.root.appendChild(wrap);
      const $ = (s) => wrap.querySelector(s);
      const card = $(".stp-card"), slotsEl = $(".stp-slots"), sky = $(".stp-sky"), ship = $(".stp-ship");
      let k = 0, misses = 0, done = false, busy = false, stars = [], trail = [], W = 0, H = 0, sz = 90, shipAt = { x: 0, y: 0, a: 0 };
      const path = () => P[k];

      // ---------- Laying out the sky ----------
      function layout() {
        W = sky.clientWidth; H = sky.clientHeight;
        const n = stars.length, cols = W > H * 0.9 ? Math.ceil(Math.sqrt(n * 1.5)) : Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols);
        const cw = W * 0.96 / cols, ch = H * 0.8 / rows;
        sz = Math.max(58, Math.min(cw * 0.86, ch * 0.92, 128));
        sky.style.setProperty("--sz", `${sz}px`); sky.style.setProperty("--sh", `${Math.max(48, sz * 0.66)}px`); sky.style.setProperty("--big", `${Math.min(W, H) * 0.42}px`);
        stars.forEach((s) => {
          const r = Math.floor(s.cell / cols), inRow = r === rows - 1 ? n - cols * (rows - 1) : cols, c = s.cell % cols;
          const x0 = (W - inRow * cw) / 2;
          s.x = x0 + (c + 0.5) * cw + s.jx * Math.max(0, cw - sz) * 0.5;
          s.y = H * 0.02 + (r + 0.5) * ch + s.jy * Math.max(0, ch - sz) * 0.5;
          s.el.style.left = `${s.x}px`; s.el.style.top = `${s.y}px`;
        });
        if (!trail.length) park(); else { const e = trail[trail.length - 1]; moveShip(e.x, e.y - sz * 0.5, 0, 0); }
        draw();
      }
      function park() { moveShip(W * 0.5, H * 0.91, 0, 0); }
      function moveShip(x, y, a, ms) {
        const from = `translate(${shipAt.x}px, ${shipAt.y}px) rotate(${shipAt.a}deg)`, to = `translate(${x}px, ${y}px) rotate(${a}deg)`;
        shipAt = { x, y, a };
        ship.style.transform = to;
        if (ms) ship.animate([{ transform: from }, { transform: to }], { duration: ms, easing: "ease-out" });
      }
      function draw(finger) {
        const pts = trail.map((s) => `${s.x},${s.y}`).join(" ");
        $(".g").setAttribute("points", pts); $(".m").setAttribute("points", pts);
        const e = trail[trail.length - 1];
        $(".d").setAttribute("points", finger && e ? `${e.x},${e.y} ${finger.x},${finger.y}` : "");
      }
      function fillSlots() {
        const p = path();
        slotsEl.innerHTML = "";
        p.seq.forEach((t, i) => {
          const s = document.createElement("span");
          s.className = "stp-slot" + (trail[i] ? " on" : i === trail.length ? " now" : ""); // (the box to fill next throbs)
          s.textContent = trail[i] ? trail[i].t : p.ghost ? t : "";
          slotsEl.appendChild(s);
        });
      }
      function deal() {
        const p = path();
        stars.forEach((s) => s.el.remove());
        trail = [];
        $(".stp-pic").textContent = p.pic;
        $(".stp-job em").textContent = TEXT.job[type] || TEXT.job.word;
        const all = ctx.shuffle([...p.seq, ...p.wrong]);
        stars = all.map((t, i) => {
          const el = document.createElement("div");
          el.className = `stp-star in ${p.kind}`;
          el.style.setProperty("--c", COLORS[(i + k * 2) % COLORS.length]);
          el.style.setProperty("--dl", `${i * 45}ms`);
          el.innerHTML = STAR;
          el.querySelector("b").textContent = t;
          el.setAttribute("aria-label", t);
          sky.appendChild(el);
          return { t, el, cell: i, jx: Math.random() * 1.6 - 0.8, jy: Math.random() * 1.6 - 0.8 };
        });
        if (p.given) { const s = stars.find((x) => x.t === p.seq[0]); s.lit = true; s.el.classList.add("lit"); trail.push(s); }
        layout(); fillSlots();
      }

      // ---------- Playing ----------
      // Is this star the right one to go to now?
      const fits = (s) => !s.lit && (path().any ? path().seq.includes(s.t) : s.t === path().seq[trail.length]);
      const nextStar = () => stars.find(fits);
      const speak = (s) => { const p = path(); ctx.say(p.kind === "pic" ? p.spoken.get(s.t) : sayLetter(s.t)); };
      function pick(s) {
        if (done || busy || ctx.ended || !s || s.lit || s.bad) return;
        if (!fits(s)) return zap(s);
        const from = trail[trail.length - 1] || shipAt;
        s.lit = true; s.el.classList.remove("in"); s.el.classList.add("lit");
        trail.push(s);
        moveShip(s.x, s.y - sz * 0.5, Math.max(-60, Math.min(60, (s.x - from.x) * 0.3)), 260);
        const f = [523, 587, 659, 784, 880, 1047, 1175][Math.min(6, trail.length - 1)];
        tone(f, 0.18, "triangle", 0.12); tone(f * 2, 0.12, "sine", 0.06, 0.05);
        draw(); fillSlots();
        if (trail.length === path().seq.length) finish(); else speak(s);
      }
      function zap(s) {
        misses++;
        ctx.pauseTimer(800); // (the clock waits for the ZAP)
        s.el.classList.remove("in", "no"); void s.el.offsetWidth; s.el.classList.add("no");
        // (a letter that's needed later in the word stays; one that isn't in the path goes dark)
        if (!path().seq.includes(s.t)) { s.bad = true; ctx.later(() => s.el.classList.add("bad"), 350); }
        ship.classList.remove("zap"); void ship.offsetWidth; ship.classList.add("zap");
        sweep(900, 120, 0.35, "sawtooth", 0.1); noise(0.2, "highpass", 1200, 3000, 0.15);
        word(TEXT.zap, true);
        $(".misses").children[misses - 1].classList.add("miss");
        if (misses >= MISSES) { done = true; ctx.lose(); reveal(); }
      }
      function finish() {
        const p = path(), last = k + 1 >= P.length;
        busy = true;
        $(".hits").children[k].classList.add("on");
        const big = document.createElement("div");
        big.className = "stp-big"; big.textContent = p.big;
        if (p.big.length > 1 && /^[a-z]/i.test(p.big)) big.style.fontSize = `${Math.min(W, H) * 0.9 / p.big.length}px`;
        sky.appendChild(big);
        [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.14, "triangle", 0.1, i * 0.07));
        word(TEXT.good[k % TEXT.good.length]);
        ctx.confetti(sky, W / 2, H * 0.45, { count: last ? 90 : 40 });
        ctx.say(p.answer);
        if (last) { done = true; ctx.win(); return; }
        ctx.pauseTimer(1700);
        ctx.later(() => { if (done || ctx.ended) return; big.remove(); k++; deal(); busy = false; ctx.say(path().prompt); }, 1500);
      }
      function reveal() { // show the star that came next
        const s = nextStar(); if (s) s.el.classList.add("next");
        ctx.say(path().answer);
      }
      function word(text, bad) {
        const e = document.createElement("div");
        e.className = "stp-word" + (bad ? " zap" : ""); e.textContent = text;
        sky.appendChild(e); ctx.later(() => e.remove(), 1000);
      }

      // Dragging: a right star lights as soon as the finger reaches it. A wrong one only counts when the finger
      // stops on it or lets go there, so a line can cross the sky without zapping.
      let drag = null;
      const at = (e) => { const r = sky.getBoundingClientRect(); return { x: e.clientX - r.left - sky.clientLeft, y: e.clientY - r.top - sky.clientTop }; };
      const starAt = (q, m = 0.52) => stars.map((s) => ({ s, d: Math.hypot(s.x - q.x, s.y - q.y) })).filter((o) => o.d < sz * m).sort((a, b) => a.d - b.d).map((o) => o.s)[0];
      sky.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        if (done || busy || drag) return;
        const q = at(e), s = starAt(q, 0.6);
        drag = { id: e.pointerId, over: null, q, t: 0 };
        if (s && !s.lit) { pick(s); drag.over = s; }
      });
      function onMove(e) {
        if (!drag || e.pointerId !== drag.id || done || busy) return;
        const q = at(e), s = starAt(q);
        if (Math.hypot(q.x - drag.q.x, q.y - drag.q.y) > 7) { drag.q = q; drag.t = performance.now(); }
        if (s !== drag.over) { drag.over = null; if (s && fits(s)) { pick(s); drag.over = s; } }
        draw(q);
      }
      function watchStill() { // stopped on a wrong star for a moment?
        if (drag && drag.t && !done && !busy && performance.now() - drag.t > 380) {
          const s = starAt(drag.q, 0.42); drag.t = 0;
          if (s && s !== drag.over && !s.lit && !s.bad) { pick(s); drag.over = s; }
        }
        ctx.raf(watchStill);
      }
      function onUp(e) {
        if (!drag || e.pointerId !== drag.id) return;
        const s = starAt(at(e), 0.42);
        if (s && s !== drag.over && !s.lit && !s.bad && e.type === "pointerup") pick(s);
        drag = null; draw();
      }
      document.addEventListener("pointermove", onMove);
      document.addEventListener("pointerup", onUp);
      document.addEventListener("pointercancel", onUp);
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!done) ctx.say(path().prompt); });
      function onKey(e) { // type the letters on a keyboard
        if (path().kind !== "letter" || !/^[a-z]$/i.test(e.key) || e.metaKey || e.ctrlKey) return;
        const same = stars.filter((s) => !s.lit && !s.bad && s.t.toLowerCase() === e.key.toLowerCase());
        if (same.length) pick(same.find(fits) || same[0]);
      }
      document.addEventListener("keydown", onKey);
      ctx.onTimeout(() => { done = true; reveal(); });

      deal();
      const ro = new ResizeObserver(layout); ro.observe(sky);
      ctx.raf(watchStill);
      const wait = ctx.reveal(card); // the picture and its empty boxes, big in the middle first
      ctx.say(TEXT.job[type] ? path().prompt : `${TEXT.spell} ${path().prompt}!`);
      ctx.later(() => ctx.hint({ x: ctx.root.clientWidth * 0.36, y: ctx.root.clientHeight * 0.93 }, { x: ctx.root.clientWidth * 0.64, y: ctx.root.clientHeight * 0.93 }, { small: true }), wait + 300);
      ctx.tutorial(P.map((p) => p.item), async (f) => {
        for (let r = 0; r < P.length && !done; r++) {
          await f.until(() => !busy && k === r, 5000);
          await f.point(card, 800);
          while (!done && !busy && k === r) {
            const n = trail.length, s = nextStar(), e = trail[n - 1];
            if (!s) break;
            if (e) await f.drag(e.el, s.el, 700); else await f.tap(s.el);
            if (!await f.until(() => trail.length > n || busy || done || k !== r, 2500)) break;
          }
          await f.step();
        }
      });
      return () => { done = true; ro.disconnect(); document.removeEventListener("pointermove", onMove); document.removeEventListener("pointerup", onUp); document.removeEventListener("pointercancel", onUp); document.removeEventListener("keydown", onKey); };
    },
  });
})();
