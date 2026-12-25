// SHADOW PUPPETS — your idea (2026-12-22). A theatre: a spotlight on a big red curtain shows a black
// SHADOW of something. Tap the answer it matches and the curtain pulls back: there it is, in colour,
// taking a bow, and the audience cheers. Then the curtain closes and a new shadow comes (3 shows win).
//   ABC      the shadow is a LOWERCASE letter (b); the answers are capitals (B, D, P).
//   PHONICS  the shadow is a picture; the answers are letters (which letter does it start with?).
//   CVC / SOUNDS / VOCAB  the shadow is the word's picture; the answers are words. A word with no
//            picture gets a word-shape shadow (below).
//   HFW      a WORD-SHAPE shadow: one block per letter, tall for b d f h k l t (and capitals), short
//            for a c e…, hanging down for g j p q y, with a dot over i and j. The wrong answers all have
//            different shapes, so the shadow alone tells you. On the reveal the letters light up
//            inside their blocks, so you see why.
// Nothing is said before the answer (it would give it away); the reveal says it.
// A wrong answer: that button greys out, a 🍅 flies out of the audience and SPLATs on the shadow, ✕.
// 3 ✕ lose (the curtain opens anyway and the right answer glows). The beats don't count.
(function () {
  const TEXT = {
    name: { en: "Shadow Puppets" },
    icon: "🎭",
    howTo: (list) => {
      const pick = {
        letter: "It's a small letter! Tap its BIG letter.",
        phonics: "What is it? Tap the letter it starts with!",
        hfw: "Look at the shape of the word. Tap the word that fits!",
      }[list.type] || "What is it? Tap its word!";
      return { en: {
        steps: [
          ["🔦", "The spotlight shows a shadow on the curtain."],
          ["🤔", "Who's that? " + pick],
          ["🎭", "Right? The curtain opens and there it is! 3 shows to win."],
        ],
        tips: [
          "Tall letters make tall blocks, and g, j, p, q, y hang down.",
          "A wrong answer gets a tomato! Three tomatoes and the show's over.",
        ],
      } };
    },
    instruction: { en: "WHO'S\nTHAT?" },
    forWord: (l, w) => `${l} for ${w}`,
    optLabel: (s) => `Answer ${s}`,
    cheers: ["TA-DA!", "BRAVO!", "WOW!"],
    win: "BRAVO!",
    splat: "SPLAT!",
  };
  const GOAL = 3, MISSES = 3;
  const FONT = '"Dash A", "Arial Black", "Arial Rounded MT Bold", "Segoe UI Black", system-ui, sans-serif';
  const OPT_COLORS = ["#e8173c", "#1e6bff", "#00a35a", "#8a2be2"];

  const CSS = `
  .shp { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:8px; padding-bottom:10px; }
  .shp-pips { flex:none; display:flex; gap:18px; min-height:30px; align-items:center; }
  .shp-row { display:flex; gap:5px; }
  .shp-pip { width:26px; height:26px; border:3px solid #111; border-radius:50%; background:#fff; display:flex; align-items:center; justify-content:center; font-size:14px; line-height:1; }
  .shp-pip.on::after { content:"⭐"; } .shp-pip.on { background:#ffd400; }
  .shp-pip.x.on::after { content:"🍅"; } .shp-pip.x.on { background:#ffc2c2; }
  /* The theatre: a lit stage behind, two curtains, a valance on top, the audience's heads in front */
  .shp-th { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:linear-gradient(180deg, #ffe7a3 0 70%, #b8743a 70% 72%, #d99a5b 72%); }
  .shp-th::before { content:""; position:absolute; inset:0; background:radial-gradient(ellipse 55% 60% at 50% 46%, rgba(255,255,255,.9), transparent 70%); }
  .shp-cur { position:absolute; top:0; bottom:0; width:51%; z-index:2; transition:transform .7s cubic-bezier(.6,0,.3,1);
    background:repeating-linear-gradient(90deg, #8e0f22 0 6%, #c4142f 10%, #e0263f 13%, #c4142f 16%, #8e0f22 22%); border:0 solid #111; }
  .shp-cur.l { left:0; transform-origin:0 0; border-right-width:3px; } .shp-cur.r { right:0; transform-origin:100% 0; border-left-width:3px; }
  .shp-th.open .shp-cur.l { transform:translateX(-88%) scaleX(.9); } .shp-th.open .shp-cur.r { transform:translateX(88%) scaleX(.9); }
  .shp-val { position:absolute; left:0; right:0; top:0; height:11%; z-index:5; background:repeating-linear-gradient(90deg, #a3122a 0 8%, #d61d38 12%, #a3122a 16%);
    border-bottom:4px solid #111; border-radius:0 0 50% 50% / 0 0 30% 30%; box-shadow:0 6px 0 #e0a400; }
  /* The spotlight on the curtain (it fades when the curtain opens: the whole stage is lit then) */
  .shp-spot { position:absolute; left:50%; top:46%; width:min(78%, 88cqh); aspect-ratio:1.15; transform:translate(-50%, -50%); z-index:3; border-radius:50%; pointer-events:none;
    background:radial-gradient(ellipse at center, rgba(255,250,215,.95) 0 52%, rgba(255,240,170,.6) 64%, transparent 71%); transition:opacity .4s; }
  .shp-th { container-type:size; }
  .shp-th.open .shp-spot { opacity:0; }
  .shp-beam { position:absolute; left:50%; bottom:-10%; width:70%; height:120%; transform:translateX(-50%); z-index:3; pointer-events:none; opacity:.25;
    background:linear-gradient(0deg, rgba(255,255,220,.0), rgba(255,255,220,.8)); clip-path:polygon(44% 100%, 56% 100%, 100% 0, 0 0); transition:opacity .4s; }
  .shp-th.open .shp-beam { opacity:0; }
  /* The thing: black while it's a shadow, in colour on the reveal */
  .shp-thing { position:absolute; left:50%; top:46%; transform:translate(-50%, -50%); z-index:4; display:flex; align-items:center; justify-content:center; line-height:1; white-space:nowrap;
    color:#111; transition:filter .45s, color .45s; pointer-events:none; }
  .shp-thing.shadow { filter:brightness(0) drop-shadow(5px 6px 0 rgba(0,0,0,.25)); }
  .shp-thing.letter { font-size:min(62cqh, 50cqw); }
  .shp-thing.pic { font-size:min(44cqh, 42cqw); }
  .shp-thing.word { width:min(82cqw, 150cqh); }
  .shp-thing.word svg { width:100%; height:auto; display:block; overflow:visible; }
  .shp-thing.in { animation:shp-in .45s cubic-bezier(.2,1.6,.4,1) both; }
  .shp-thing.bow .shp-bw { animation:shp-bow 1s ease-in-out; }
  .shp-thing.nope .shp-bw { animation:shp-nope .4s ease-in-out; }
  .shp-bw { display:flex; align-items:center; justify-content:center; transform-origin:50% 90%; }
  .shp-blk { fill:#111; transition:fill .45s; } .shp-ltr { fill:#e8173c; opacity:0; transition:opacity .45s .2s; font-family:${FONT}; font-weight:900; font-size:100px; text-anchor:middle; }
  .shp-thing:not(.shadow) .shp-blk { fill:#fff2b8; stroke:#111; stroke-width:3; } .shp-thing:not(.shadow) .shp-ltr { opacity:1; }
  .shp-thing.letter:not(.shadow) { color:#1e6bff; -webkit-text-stroke:3px #111; paint-order:stroke fill; }
  /* The audience: heads along the bottom, in front */
  .shp-aud { position:absolute; left:-2%; right:-2%; bottom:-3%; height:16%; z-index:6; display:flex; justify-content:space-around; align-items:flex-end; pointer-events:none; }
  .shp-head { width:11%; aspect-ratio:1; border-radius:50% 50% 30% 30%; background:#2a1630; box-shadow:0 30px 0 10px #2a1630; transform-origin:50% 100%; }
  .shp-head:nth-child(even) { width:12.5%; background:#341c3a; box-shadow:0 30px 0 10px #341c3a; }
  .shp-th.cheer .shp-head { animation:shp-cheer .28s ease-in-out infinite alternate; } .shp-th.cheer .shp-head:nth-child(odd) { animation-delay:.14s; }
  .shp-fx { position:absolute; inset:0; z-index:8; pointer-events:none; overflow:visible; }
  .shp-pop { position:absolute; left:50%; top:16%; transform:translate(-50%, 0) rotate(-6deg); font-size:2.4rem; color:#ffd400; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:shp-word 1.1s ease-out forwards; }
  .shp-pop.bad { color:#ff5a6e; }
  .shp-fly { position:absolute; left:0; top:0; font-size:2.2rem; line-height:1; will-change:transform; }
  .shp-blob { position:absolute; width:22%; aspect-ratio:1; transform:translate(-50%, -50%); z-index:7; pointer-events:none;
    background:radial-gradient(circle at 40% 40%, #ff6b5a, #d4142c 60%); clip-path:polygon(50% 0, 62% 22%, 88% 8%, 78% 36%, 100% 50%, 78% 62%, 92% 90%, 62% 78%, 50% 100%, 38% 78%, 8% 92%, 22% 62%, 0 50%, 22% 38%, 10% 8%, 38% 22%);
    animation:shp-splat 1.1s ease-out forwards; }
  /* The answers */
  .shp-opts { flex:none; display:flex; gap:10px; justify-content:center; width:100%; max-width:620px; padding:0 10px; }
  .shp-opt { flex:1; max-width:160px; height:clamp(70px, 12dvh, 100px); border-radius:18px; font:inherit; font-family:${FONT}; line-height:1; white-space:nowrap; overflow:hidden; padding:0 6px;
    background:#fff; color:var(--c); border:5px solid #111; box-shadow:0 7px 0 #111; display:flex; align-items:center; justify-content:center; cursor:pointer; touch-action:manipulation; }
  .shp-opt.word { color:#111; }
  .shp-opt:active { transform:translateY(5px); box-shadow:0 2px 0 #111; }
  .shp-opt.used { filter:grayscale(1); opacity:.35; pointer-events:none; }
  .shp-opt.right { background:#b8ffcf; box-shadow:0 0 0 6px #00b86b, 0 7px 0 #111; }
  .shp-opt.dim { opacity:.4; }
  .shp-opt.glow { background:#b8ffcf; box-shadow:0 0 0 6px #00b86b, 0 7px 0 #111; animation:shp-wig .4s ease-in-out 3; }
  @keyframes shp-in { from { transform:translate(-50%, -50%) scale(.6); } }
  @keyframes shp-bow { 30% { transform:rotate(-4deg) scaleY(.82) translateY(6%); } 55% { transform:scale(1.12) translateY(-8%); } 75% { transform:rotate(3deg); } }
  @keyframes shp-nope { 25% { transform:translateX(-8%) rotate(-5deg); } 75% { transform:translateX(8%) rotate(5deg); } }
  @keyframes shp-cheer { to { transform:translateY(-22%) rotate(4deg); } }
  @keyframes shp-word { from { opacity:1; transform:translate(-50%, 0) rotate(-6deg) scale(.4); } 25% { transform:translate(-50%, -10%) rotate(-6deg) scale(1.15); }
    75% { opacity:1; } to { opacity:0; transform:translate(-50%, -60%) rotate(-6deg); } }
  @keyframes shp-splat { from { transform:translate(-50%, -50%) scale(.2); opacity:1; } 15% { transform:translate(-50%, -50%) scale(1.15); } 70% { opacity:.95; }
    to { transform:translate(-50%, -30%) scale(1); opacity:0; } }
  @keyframes shp-wig { 25% { transform:rotate(-6deg) scale(1.06); } 75% { transform:rotate(6deg) scale(1.06); } }
  @media (prefers-reduced-motion: reduce) { .shp-cur { transition-duration:.2s; } .shp-th.cheer .shp-head, .shp-thing .shp-bw, .shp-opt.glow { animation:none !important; } }
  `;
  function injectCss() {
    if (document.getElementById("shp-css")) return;
    const s = document.createElement("style"); s.id = "shp-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  // ---------- Word shapes ----------
  const TALL = "bdfhklt", LOW = "gjpqy";
  // One character's shape class: T tall, D hangs down, i / j (dotted), x short, " " a space.
  const cls = (ch) => (ch === " " ? " " : ch === "i" ? "i" : ch === "j" ? "j" : /[A-Z0-9]/.test(ch) || TALL.includes(ch) ? "T" : LOW.includes(ch) ? "D" : "x");
  const shapeOf = (w) => [...String(w)].map(cls).join("");
  let measureCtx = null;
  function widths(word) {
    measureCtx = measureCtx || document.createElement("canvas").getContext("2d");
    measureCtx.font = `900 100px ${FONT}`;
    return [...word].map((ch) => (ch === " " ? 40 : measureCtx.measureText(ch).width || 60));
  }
  // An SVG of the word's shape: a black block per letter (the shadow), with the letter itself inside,
  // hidden until the reveal. Baseline at y=100; tall blocks reach 24, short ones 44, low ones 128.
  function shapeSvg(word) {
    const ws = widths(word), GAP = 7;
    let x = 0, blocks = "", letters = "";
    [...word].forEach((ch, i) => {
      const w = ws[i], c = cls(ch);
      if (c !== " ") {
        const top = c === "T" ? 22 : 44, bot = c === "D" || c === "j" ? 130 : 104;
        blocks += `<rect class="shp-blk" x="${(x + GAP / 2).toFixed(1)}" y="${top}" width="${(w - GAP).toFixed(1)}" height="${bot - top}" rx="9"/>`;
        if (c === "i" || c === "j") blocks += `<circle class="shp-blk" cx="${(x + w / 2).toFixed(1)}" cy="24" r="${Math.min(13, w / 2 - 4).toFixed(1)}"/>`;
        letters += `<text class="shp-ltr" x="${(x + w / 2).toFixed(1)}" y="100">${ch.replace("&", "&amp;").replace("<", "&lt;")}</text>`;
      }
      x += w;
    });
    return `<svg viewBox="-6 6 ${(x + 12).toFixed(0)} 134" xmlns="http://www.w3.org/2000/svg">${blocks}${letters}</svg>`;
  }

  registerMicrogame({
    id: "shadow-puppets",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 15000,   // 3 shows (the reveals and the beats between don't count)
    input: "tap",
    tutorial: true,

    start(ctx) {
      injectCss();
      const type = ctx.list.type, speed = ctx.speed || 1;
      const N = speed >= 1.75 ? 4 : 3;
      const { tone, sweep, noise } = ctx.sfx;
      const letterName = (it) => it.say || it.text.toUpperCase();
      const notIL = (a, b) => [a, b].map((x) => x.toUpperCase()).sort().join("") !== "IL";

      // ---------- The shows: { target, kind (letter | pic | word), shadow, opts: [{ text, right }], answer, optKind } ----------
      const picked = ctx.choiceSteps(GOAL + 2, N); // (only for the targets, in a fair order; MY WORDS first)
      function wordOpts(target, needShape) {
        const tShape = shapeOf(target.text), shapes = new Set([tShape]), out = [];
        for (const o of ctx.pickOptions(target, 40)) {
          if (out.length >= N - 1) break;
          if (o === target || o.text === target.text) continue;
          if (!needShape && target.emoji && o.emoji === target.emoji) continue;
          if (needShape) { const s = shapeOf(o.text); if (shapes.has(s)) continue; shapes.add(s); }
          out.push(o);
        }
        if (!out.length) out.push(...ctx.pickOptions(target, N).filter((o) => o !== target && o.text !== target.text).slice(0, N - 1)); // (a tiny MY WORDS pool)
        return out;
      }
      const shows = picked.map((st) => {
        const t = st.target;
        if (type === "letter") {
          const wrong = [...new Set([...ctx.lowerLookalikes(t), ...ctx.pickOptions(t, N + 6)])].filter((o) => o !== t && o.text.toUpperCase() !== t.text.toUpperCase() && notIL(o.text, t.text)).slice(0, N - 1);
          return { target: t, kind: "letter", shadow: t.text.toLowerCase(), optKind: "letter", answer: t.word ? TEXT.forWord(letterName(t), t.word) : letterName(t),
            opts: [t, ...wrong].map((o) => ({ text: o.text.toUpperCase(), right: o === t })) };
        }
        if (type === "phonics") {
          const pic = (st.row.find((o) => o.right)) || { text: t.emoji, spoken: t.word };
          return { target: t, kind: "pic", shadow: pic.text, optKind: "letter", answer: TEXT.forWord(letterName(t), pic.spoken),
            opts: ctx.pickOptions(t, N).map((o) => ({ text: o.text.toUpperCase(), right: o === t })) };
        }
        const pic = type !== "hfw" && t.emoji;
        const wrong = wordOpts(t, !pic);
        return { target: t, kind: pic ? "pic" : "word", shadow: pic ? t.emoji : t.text, optKind: "word", answer: t.say || t.text,
          opts: [t, ...wrong].map((o) => ({ text: o.text, right: o === t })) };
      });

      // ---------- DOM ----------
      const wrap = document.createElement("div"); wrap.className = "shp";
      const pips = document.createElement("div"); pips.className = "shp-pips";
      pips.innerHTML = `<div class="shp-row win">${'<span class="shp-pip"></span>'.repeat(GOAL)}</div><div class="shp-row bad">${'<span class="shp-pip x"></span>'.repeat(MISSES)}</div>`;
      const th = document.createElement("div"); th.className = "shp-th";
      th.innerHTML = '<div class="shp-cur l"></div><div class="shp-cur r"></div><div class="shp-beam"></div><div class="shp-spot"></div>' +
        '<div class="shp-thing shadow"><div class="shp-bw"></div></div><div class="shp-val"></div>' +
        `<div class="shp-aud">${'<span class="shp-head"></span>'.repeat(9)}</div><div class="shp-fx"></div>`;
      const thing = th.querySelector(".shp-thing"), bw = th.querySelector(".shp-bw"), fx = th.querySelector(".shp-fx");
      const row = document.createElement("div"); row.className = "shp-opts";
      wrap.append(pips, th, row);
      ctx.root.appendChild(wrap);

      let si = 0, hits = 0, misses = 0, done = false, busy = true, buttons = [];
      const show = () => shows[si];
      function deal() {
        const s = show();
        thing.className = `shp-thing shadow ${s.kind}`;
        bw.innerHTML = "";
        if (s.kind === "word") bw.innerHTML = shapeSvg(s.shadow); else bw.textContent = s.shadow;
        void thing.offsetWidth; thing.classList.add("in");
        row.innerHTML = "";
        buttons = ctx.shuffle(s.opts.slice()).map((o, i) => {
          const b = document.createElement("button");
          b.className = "shp-opt" + (s.optKind === "word" ? " word" : "");
          b.textContent = o.text;
          b.style.setProperty("--c", OPT_COLORS[i % OPT_COLORS.length]);
          b.setAttribute("aria-label", TEXT.optLabel(o.text));
          b.shpOpt = o;
          b.addEventListener("pointerdown", (e) => { e.preventDefault(); choose(b); });
          b.addEventListener("click", (e) => { if (e.detail === 0) choose(b); });
          row.appendChild(b);
          return b;
        });
        fit();
        sweep(300, 900, 0.18, "sine", 0.06); // the spotlight clunks on… whoo
        noise(0.05, "lowpass", 400, 200, 0.3);
        busy = false; ctx.pauseTimer(0);
      }
      function fit() {
        if (!buttons.length) return;
        const s = show();
        if (s.optKind === "word") {
          const longest = Math.max(...s.opts.map((o) => o.text.length));
          buttons.forEach((b) => { b.style.fontSize = `${Math.max(14, Math.min(40, (b.clientWidth - 18) / (longest * 0.66)))}px`; });
        } else buttons.forEach((b) => { b.style.fontSize = `${Math.min(52, b.clientHeight * 0.62)}px`; });
      }
      const ro = new ResizeObserver(fit);
      ro.observe(row);

      function pop(text, bad) {
        const w = document.createElement("div");
        w.className = "shp-pop" + (bad ? " bad" : "");
        w.textContent = text;
        fx.appendChild(w);
        ctx.later(() => w.remove(), 1100);
      }
      // Something thrown from the audience (🌹 at a bow, 🍅 at a wrong answer), landing near the thing's middle.
      function toss(emoji, onLand) {
        const W = th.clientWidth, H = th.clientHeight;
        const fromX = W * (0.15 + Math.random() * 0.7), fromY = H * 1.02;
        const toX = W * (0.4 + Math.random() * 0.2), toY = H * (0.38 + Math.random() * 0.14);
        const f = document.createElement("div"); f.className = "shp-fly"; f.textContent = emoji;
        fx.appendChild(f);
        const t0 = performance.now(), ms = 520, spin = Math.random() < 0.5 ? -540 : 540;
        (function step(now) {
          const k = Math.min(1, (now - t0) / ms);
          const x = fromX + (toX - fromX) * k, y = fromY + (toY - fromY) * k - Math.sin(k * Math.PI) * H * 0.3;
          f.style.transform = `translate(${x - 18}px, ${y - 18}px) rotate(${spin * k}deg)`;
          if (k < 1) ctx.raf(step); else { f.remove(); if (onLand) onLand(toX, toY); }
        })(t0);
      }

      function choose(b) {
        if (done || busy || ctx.ended || b.classList.contains("used")) return;
        if (b.shpOpt.right) return right(b);
        // Wrong: a tomato!
        b.classList.add("used");
        misses++;
        pips.querySelector(".bad").children[misses - 1].classList.add("on");
        sweep(400, 200, 0.2, "triangle", 0.06);
        thing.classList.remove("nope"); void thing.offsetWidth; thing.classList.add("nope");
        const last = misses >= MISSES;
        if (last) { done = true; busy = true; ctx.freezeTimer(); }
        toss("🍅", (x, y) => {
          noise(0.12, "lowpass", 900, 200, 0.45); tone(160, 0.12, "sawtooth", 0.08);
          const blob = document.createElement("div"); blob.className = "shp-blob";
          blob.style.left = `${x}px`; blob.style.top = `${y}px`;
          fx.appendChild(blob); ctx.later(() => blob.remove(), 1100);
          pop(TEXT.splat, true);
          if (last) ctx.later(() => { ctx.lose(); showRight(); }, 350);
        });
      }
      function right(b) {
        busy = true; ctx.pauseTimer(6000);
        hits++;
        b.classList.add("right");
        buttons.forEach((x) => { if (x !== b) x.classList.add("dim"); });
        pips.querySelector(".win").children[hits - 1].classList.add("on");
        const final = hits >= GOAL;
        if (final) { done = true; ctx.freezeTimer(); } else ctx.pauseTimer(2600);
        reveal();
        pop(final ? TEXT.win : TEXT.cheers[(hits - 1) % TEXT.cheers.length]);
        [523, 659, 784].forEach((f, i) => tone(f, 0.14, "triangle", 0.1, 0.25 + i * 0.09)); // ta-da
        [0, 0.15, 0.3, 0.45].forEach((d) => noise(0.3, "bandpass", 2200, 1400, 0.12, d + 0.3)); // applause
        ctx.later(() => toss("🌹"), 500); ctx.later(() => toss("🌹"), 700);
        ctx.say(show().answer);
        if (final) {
          ctx.win();
          ctx.later(() => ctx.confetti(fx, th.clientWidth / 2, th.clientHeight * 0.4, { count: 80 }), 300);
          ctx.later(() => toss("🌹"), 900);
          return;
        }
        ctx.later(() => { // curtain closes, the next shadow
          th.classList.remove("open", "cheer");
          ctx.later(() => { if (done || ctx.ended) return; si++; deal(); }, 700);
        }, 1800);
      }
      function reveal() {
        th.classList.add("open", "cheer");
        thing.classList.remove("shadow", "in", "nope");
        void thing.offsetWidth; thing.classList.add("bow");
        noise(0.5, "bandpass", 600, 300, 0.15); // the curtain swishes
      }
      function showRight() {
        reveal(); th.classList.remove("cheer");
        sweep(500, 180, 0.6, "sine", 0.08); // awww
        buttons.forEach((x) => { if (x.shpOpt.right) x.classList.add("glow"); else x.classList.add("dim"); });
        ctx.say(show().answer);
      }
      ctx.onTimeout(() => { done = true; busy = true; showRight(); });

      function onKey(e) {
        const i = parseInt(e.key, 10) - 1;
        if (buttons[i]) { e.preventDefault(); choose(buttons[i]); }
      }
      document.addEventListener("keydown", onKey);

      deal();

      ctx.tutorial(shows.slice(0, GOAL).map((s) => s.target), async (f) => {
        for (let n = 0; n < GOAL && !done; n++) {
          await f.until(() => !busy && si === n, 4000);
          await f.point(thing, n ? 600 : 1100);
          await f.tap(() => buttons.find((b) => b.shpOpt.right));
          await f.until(() => hits > n || done, 3000);
          await f.step();
        }
      });
      return () => { done = true; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
