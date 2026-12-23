// JUNK JUMBLE — your idea: a hidden object game. The whole screen is a crowded jumble of junk (socks, teddies,
// trumpets, crayons…) with lots of answer things mixed in (letters, pictures or words), all piled on top of each
// other at odd angles. The right one is hidden in there somewhere: find it in time!
//
// Tap junk and it's flicked away (free: dig through the pile). Tap a wrong letter / picture / word and you get
// dizzy for a moment (NOPE!, no taps for 0.9 s): it only costs time. Tap the right one: the whole pile blasts away
// and it pops up big with confetti. On timeout everything else fades and the right one glows.
//
// ABC: the card shows a capital (B), the voice says "B for ball", the pile hides capital letters. Phonics: the card
// shows the letter, the pile hides pictures, one starts with it. CVC / Sounds / Vocab: the card shows the word, the
// pile hides pictures, find its picture. HFW: the card shows the word, the pile hides words.
// The target is never at the very bottom: it sits mid-pile with a couple of bits of junk over its corners.
// Faster speeds: a bigger pile (more junk and more wrong answers).
(function () {
  const TEXT = {
    name: { en: "Junk Jumble" },
    icon: "🔍",
    howTo: (list) => {
      const what = list.type === "letter" ? "the letter" : list.type === "phonics" ? "the picture that starts with that letter" : list.type === "hfw" ? "the word" : "the word's picture";
      return { en: {
        steps: [
          ["👀", "Look at the card at the top and listen."],
          ["🔍", `Find ${what} hiding in the big messy pile.`],
          ["👆", "Tap it before time runs out!"],
        ],
        tips: [
          "Tap junk to flick it out of the way.",
          "Tap a wrong one and you get dizzy for a moment.",
          "When the game speeds up, the pile gets bigger.",
        ],
      } };
    },
    instruction: { en: "FIND IT!" },
    nope: "NOPE!",
    found: "FOUND IT!",
    replayLabel: "Hear it again",
  };

  // Junk: props only (no googly eyes). Words that are also list words, or that start with the phonics letter,
  // are left out each round so a bit of junk is never a right answer.
  const JUNK = [
    ["🧦", "sock"], ["🧸", "teddy"], ["🧩", "puzzle"], ["🧲", "magnet"], ["🧽", "sponge"], ["🪣", "bucket"], ["🧻", "tissue"],
    ["🪥", "toothbrush"], ["🔦", "torch"], ["📎", "clip"], ["✂️", "scissors"], ["🖍️", "crayon"], ["🧷", "safety pin"], ["🎀", "ribbon"],
    ["🪅", "pinata"], ["🧵", "thread"], ["👓", "glasses"], ["🕶️", "sunglasses"], ["⚽\u2060", "football"], ["🏀", "basketball"], ["🏈", "rugby ball"],
    ["🎾", "tennis ball"], ["🥏", "frisbee"], ["🎳", "bowling"], ["🛼", "roller skate"], ["🎺", "trumpet"], ["📚", "books"], ["🕰️", "clock"],
    ["🔧", "spanner"], ["🪛", "screwdriver"], ["🧰", "toolbox"], ["🧪", "test tube"], ["🪤", "mousetrap"], ["🧯", "extinguisher"], ["🧺", "basket"],
    ["🪑", "chair"], ["🧹", "broom"], ["🪞", "mirror"], ["🖼️", "painting"], ["☎️", "telephone"], ["💾", "disk"], ["🧤", "gloves"], ["👢", "boot"],
    ["🩴", "flip flop"], ["🪒", "razor"], ["🧴", "lotion"], ["🪮", "comb"], ["🎨", "paints"], ["🖌️", "paintbrush"], ["🪃", "boomerang"],
    ["🏓", "ping pong"], ["🏸", "shuttlecock"], ["🥊", "boxing glove"], ["🛹", "skateboard"], ["🎮", "gamepad"], ["🕹️", "joystick"],
    ["🪗", "accordion"], ["📯", "post horn"], ["🧮", "calculator"], ["🔭", "telescope"], ["🔬", "microscope"], ["🗝️", "old key"], ["🪙", "coin"],
    ["🧭", "compass"], ["⏳", "hourglass"], ["🪀", "yo-yo"], ["🎻", "violin"], ["🪘", "bongo"], ["🥍", "lacrosse"], ["🏏", "cricket bat"],
    ["🛟", "ring"], ["🧳", "suitcase"], ["👜", "handbag"], ["🪝", "hook"], ["🧱", "brick"], ["🪵", "wood"], ["🔩", "bolt"], ["⚙️", "cog"],
  ];
  const COLORS = ["#ff2e88", "#1e6bff", "#8a2be2", "#ff8a00", "#00b86b", "#e8173c", "#00a3c4", "#c2185b"];

  const CSS = `
  .jnk { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; }
  .jnk-card { flex:none; position:relative; z-index:400; min-width:72px; height:66px; padding:0 18px; border-radius:18px; font:inherit; font-size:2.4rem;
    line-height:1; background:#fff; border:5px solid #111; box-shadow:0 6px 0 #111; display:flex; align-items:center; justify-content:center; gap:10px;
    touch-action:manipulation; color:#111; animation:jnk-in .3s cubic-bezier(.2,1.8,.4,1) both; }
  .jnk-card .snd { font-size:1.4rem; }
  .jnk-card:active { transform:translateY(4px); box-shadow:0 2px 0 #111; }
  .jnk-pile { position:relative; flex:1; min-height:0; width:100%; overflow:hidden; border-radius:18px 18px 0 0;
    background:radial-gradient(ellipse at 50% 120%, #c98d4e 0 40%, #a86c35 70%, #8a5628); box-shadow:inset 0 6px 0 rgba(0,0,0,.18); }
  .jnk-pile.dizzy, .jnk-pile.dizzy .jnk-hit { pointer-events:none; }
  .jnk-pile.dizzy .jnk-it { filter:saturate(.5); }
  .jnk-it { position:absolute; left:0; top:0; width:var(--s); height:var(--s); pointer-events:none; }
  .jnk-hit { position:absolute; left:12%; top:12%; width:76%; height:76%; border-radius:50%; pointer-events:auto; cursor:pointer; touch-action:none; }
  .jnk-in { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; line-height:1; pointer-events:none;
    transform:rotate(var(--r)) scale(var(--k, 1)); }
  .jnk-it.junk .jnk-in { font-size:calc(var(--s) * .66); filter:drop-shadow(2px 3px 0 rgba(0,0,0,.35)); }
  .jnk-it.pic .jnk-in { font-size:calc(var(--s) * .66); filter:drop-shadow(2px 3px 0 rgba(0,0,0,.35)); }
  .jnk-it.letter .jnk-in { font-size:calc(var(--s) * .78); color:var(--c); -webkit-text-stroke:4px #111; paint-order:stroke fill;
    text-shadow:3px 4px 0 #111; font-weight:900; }
  .jnk-it.word .jnk-hit { left:-6%; width:112%; top:24%; height:52%; border-radius:12px; }
  .jnk-it.word .jnk-in span { background:#fffbe8; border:4px solid #111; border-radius:10px; padding:.12em .3em; color:#111; box-shadow:3px 4px 0 rgba(0,0,0,.35);
    font-size:calc(var(--s) * var(--wf, .34)); white-space:nowrap; }
  .jnk-it.shake .jnk-in { animation:jnk-shake .3s linear; }
  .jnk-it.found { z-index:300 !important; }
  .jnk-it.found .jnk-in { animation:jnk-found .5s cubic-bezier(.2,1.8,.4,1) forwards; }
  .jnk-it.glow .jnk-in { animation:jnk-glow .45s ease-in-out infinite alternate; }
  .jnk-it.glow::before, .jnk-it.found::before { content:""; position:absolute; inset:-10%; border-radius:50%;
    background:radial-gradient(circle, rgba(255,255,160,.95) 0 40%, rgba(255,230,0,.5) 60%, transparent 72%); }
  .jnk-it.dim { opacity:.25; }
  .jnk-fx { position:absolute; inset:0; pointer-events:none; z-index:350; overflow:visible; }
  .jnk-say { position:absolute; transform:translate(-50%, -100%); font-size:clamp(1.6rem, 5vmin, 2.6rem); color:#fff; -webkit-text-stroke:6px #111;
    paint-order:stroke fill; white-space:nowrap; animation:jnk-say .9s ease-out forwards; }
  .jnk-dz { position:absolute; transform:translate(-50%, -50%); font-size:2.2rem; animation:jnk-spin .9s linear forwards; }
  @keyframes jnk-in { from { transform:scale(.5); opacity:0; } }
  @keyframes jnk-shake { 25% { transform:rotate(var(--r)) translateX(-10%); } 75% { transform:rotate(var(--r)) translateX(10%); } }
  @keyframes jnk-found { to { transform:rotate(0deg) scale(1.9); } }
  @keyframes jnk-glow { from { transform:rotate(0deg) scale(1.3); } to { transform:rotate(0deg) scale(1.55); } }
  @keyframes jnk-say { 0% { opacity:0; transform:translate(-50%, -60%) scale(.5); } 20% { opacity:1; transform:translate(-50%, -100%) scale(1.1); } 100% { opacity:0; transform:translate(-50%, -150%); } }
  @keyframes jnk-spin { from { transform:translate(-50%, -50%) rotate(0); } to { transform:translate(-50%, -50%) rotate(540deg); opacity:0; } }
  @media (prefers-reduced-motion: reduce) {
    .jnk-card, .jnk-it.glow .jnk-in, .jnk-it.shake .jnk-in, .jnk-dz { animation:none; }
  }`;

  function injectCss() {
    if (document.getElementById("jnk-css")) return;
    const s = document.createElement("style");
    s.id = "jnk-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  const letterName = (it) => it.say || it.text.toUpperCase();

  // Every word and emoji used by any list: junk must not be one of them.
  function listStuff() {
    const emojis = new Set(), words = new Set();
    (window.WORD_LISTS || []).forEach((l) => (l.items || []).forEach((it) => {
      if (it.emoji) emojis.add(it.emoji);
      if (it.word) words.add(String(it.word).toLowerCase());
      if (it.text) words.add(String(it.text).toLowerCase());
      (it.pics || []).forEach((p) => { if (p.emoji) emojis.add(p.emoji); if (p.word) words.add(String(p.word).toLowerCase()); });
    }));
    return { emojis, words };
  }

  // The round: { target, card, prompt, answer, kind, right: text, wrongs: [text] }
  function makeRound(ctx, nWrong) {
    const type = ctx.list.type;
    if (type === "phonics") {
      const letter = ctx.items.find((it) => ctx.phonics.pics(it).length) || ctx.items[0];
      const set = ctx.phonics.set(letter, 1, nWrong);
      return {
        target: letter, card: letter.text.toUpperCase(), prompt: letterName(letter), answer: `${letterName(letter)} for ${set.right[0].word}`,
        kind: "pic", right: set.right[0].emoji, wrongs: set.wrong.map((p) => p.emoji), letter: letter.text.toUpperCase(),
      };
    }
    if (type === "letter") {
      const target = ctx.items[0];
      const T = target.text.toUpperCase();
      const notIL = (o) => [o.text.toUpperCase(), T].sort().join("") !== "IL";
      const others = ctx.pickOptions(target, 26).filter((o) => o.text.toUpperCase() !== T && notIL(o));
      const wrongs = others.length ? [...Array(nWrong)].map((_, i) => others[i % others.length].text.toUpperCase()) : [];
      const prompt = target.word ? `${letterName(target)} for ${target.word}` : letterName(target);
      return { target, card: T, prompt, answer: prompt, kind: "letter", right: T, wrongs };
    }
    if (type === "hfw") {
      const target = ctx.items[0];
      const others = ctx.pickOptions(target, nWrong + 4).filter((o) => o !== target && o.text.toLowerCase() !== target.text.toLowerCase());
      const spoken = target.say || target.text;
      return { target, card: target.text, prompt: spoken, answer: spoken, kind: "word", right: target.text, wrongs: others.slice(0, nWrong).map((o) => o.text) };
    }
    // cvc, sounds, vocab: find the word's picture.
    const pics = ctx.items.filter((it) => it.emoji);
    const target = pics[0] || ctx.items[0];
    const seen = new Set([target.emoji]);
    const wrongs = [];
    for (const o of pics) {
      if (wrongs.length >= nWrong) break;
      if (o === target || seen.has(o.emoji) || o.text.toLowerCase() === target.text.toLowerCase()) continue;
      seen.add(o.emoji);
      wrongs.push(o.emoji);
    }
    const spoken = target.say || target.text;
    return { target, card: target.text, prompt: spoken, answer: spoken, kind: "pic", right: target.emoji, wrongs };
  }

  registerMicrogame({
    id: "junk-jumble",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 11000,
    input: "tap",
    tutorial: true,

    start(ctx) {
      injectCss();
      const { noise, sweep, tone } = ctx.sfx;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const lvl = ctx.speed >= 2 ? 2 : ctx.speed >= 1.5 ? 1 : 0;
      const nWrong = [12, 15, 18][lvl];
      const nJunk = [48, 56, 64][lvl];
      const round = makeRound(ctx, nWrong);
      let done = false;

      // Junk for this round.
      const stuff = listStuff();
      const okJunk = JUNK.filter(([e, w]) => !stuff.emojis.has(e) && !stuff.words.has(w) && e !== round.right &&
        !(round.letter && w[0].toUpperCase() === round.letter));
      const junkPick = ctx.shuffle(okJunk.slice());

      // ---------- DOM ----------
      const wrap = document.createElement("div");
      wrap.className = "jnk";
      const card = document.createElement("button");
      card.className = "jnk-card";
      card.setAttribute("aria-label", TEXT.replayLabel);
      const ct = document.createElement("span");
      ct.textContent = round.card;
      card.appendChild(ct);
      if (ctx.canSpeak) { const s = document.createElement("span"); s.className = "snd"; s.textContent = "🔊"; card.appendChild(s); }
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!done) ctx.say(round.prompt); });
      const pile = document.createElement("div");
      pile.className = "jnk-pile";
      const fx = document.createElement("div");
      fx.className = "jnk-fx";
      pile.appendChild(fx);
      wrap.append(card, pile);
      ctx.root.appendChild(wrap);

      const longest = round.kind === "word" ? Math.max(round.right.length, ...round.wrongs.map((w) => w.length)) : 1;
      function makeItem(text, kind, role) {
        const el = document.createElement("div");
        el.className = `jnk-it ${kind}`;
        const maxTilt = kind === "letter" || kind === "word" ? 22 : 40; // (letters stay readable: b/d stay themselves)
        el.style.setProperty("--r", `${((Math.random() * 2 - 1) * maxTilt).toFixed(0)}deg`);
        el.style.setProperty("--k", (0.82 + Math.random() * 0.36).toFixed(2));
        el.style.setProperty("--c", ctx.pick(COLORS));
        if (kind === "word") el.style.setProperty("--wf", Math.min(0.34, 1.2 / Math.max(3, longest)).toFixed(3));
        const inner = document.createElement("div");
        inner.className = "jnk-in";
        if (kind === "word") { const s = document.createElement("span"); s.textContent = text; inner.appendChild(s); }
        else inner.textContent = text;
        const hit = document.createElement("div");
        hit.className = "jnk-hit";
        el.append(inner, hit);
        const it = { el, inner, hit, kind, role, text, x: 0, y: 0, gone: false };
        hit.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(it, e); });
        pile.appendChild(el);
        return it;
      }
      const target = makeItem(round.right, round.kind, "right");
      const wrongs = round.wrongs.map((t) => makeItem(t, round.kind, "wrong"));
      const junk = [...Array(nJunk)].map((_, i) => { const j = junkPick[i % junkPick.length]; return makeItem(j[0], "junk", "junk"); });
      const items = [target, ...wrongs, ...junk];

      // ---------- Piling it all up ----------
      // A jittered grid over the whole pile, items bigger than their cells so they overlap. The target gets a
      // cell away from the edges and a middle layer, and two bits of junk lie over its corners.
      let W = 0, H = 0, S = 0;
      const covers = [];
      function place() {
        const r = pile.getBoundingClientRect();
        W = r.width; H = r.height;
        const n = items.length;
        const cols = Math.max(3, Math.round(Math.sqrt(n * W / H))), rows = Math.ceil(n / cols);
        const cw = W / cols, ch = H / rows;
        S = Math.max(40, Math.min(cw, ch) * 1.75);
        pile.style.setProperty("--s", `${S}px`);
        const cells = ctx.shuffle([...Array(cols * rows).keys()]);
        const inner = cells.filter((c) => { const cx = c % cols, cy = Math.floor(c / cols); return cx > 0 && cx < cols - 1 && cy > 0 && cy < rows - 1; });
        const tCell = inner.length ? inner[0] : cells[0];
        const order = [tCell, ...cells.filter((c) => c !== tCell)];
        items.forEach((it, i) => {
          const c = order[i];
          const cx = (c % cols + 0.5) * cw + (Math.random() - 0.5) * cw * 0.7;
          const cy = (Math.floor(c / cols) + 0.5) * ch + (Math.random() - 0.5) * ch * 0.7;
          it.x = Math.min(W - S * 0.55, Math.max(-S * 0.45, cx - S / 2));
          it.y = Math.min(H - S * 0.55, Math.max(-S * 0.45, cy - S / 2));
        });
        // Layers: a random stack, the target about two thirds of the way up.
        const stack = ctx.shuffle(items.filter((it) => it !== target));
        const tz = Math.floor(stack.length * 0.65);
        stack.splice(tz, 0, target);
        stack.forEach((it, z) => { it.el.style.zIndex = String(z + 1); });
        // Two bits of junk over the target's corners (never its middle).
        covers.length = 0;
        const above = stack.slice(tz + 1).filter((it) => it.role === "junk");
        [[-0.38, -0.34], [0.4, 0.36]].forEach(([dx, dy], k) => {
          const j = above[k];
          if (!j) return;
          j.x = target.x + dx * S;
          j.y = target.y + dy * S;
          covers.push(j);
        });
        render();
      }
      function render() { items.forEach((it) => { if (!it.gone) it.el.style.transform = `translate(${it.x}px, ${it.y}px)`; }); }
      place();
      let lastW = W, lastH = H;
      const ro = new ResizeObserver(() => {
        const r = pile.getBoundingClientRect();
        if (Math.abs(r.width - lastW) < 2 && Math.abs(r.height - lastH) < 2) return;
        const sx = r.width / (lastW || 1), sy = r.height / (lastH || 1);
        lastW = r.width; lastH = r.height;
        W = r.width; H = r.height;
        items.forEach((it) => { it.x *= sx; it.y *= sy; });
        render();
      });
      ro.observe(pile);

      const centre = (it) => ({ x: it.x + S / 2, y: it.y + S / 2 });

      // ---------- Tapping ----------
      function flick(it, from) {
        it.gone = true;
        it.hit.style.pointerEvents = "none";
        const c = centre(it);
        let dx = c.x - (from ? from.x : c.x - 1), dy = c.y - (from ? from.y : c.y) - S * 0.3;
        const d = Math.hypot(dx, dy) || 1;
        const far = Math.max(W, H);
        dx = (dx / d) * far; dy = (dy / d) * far;
        const spin = (Math.random() < 0.5 ? -1 : 1) * (300 + Math.random() * 300);
        if (reduceMotion) { it.el.style.visibility = "hidden"; return; }
        it.el.animate([{ transform: `translate(${it.x}px, ${it.y}px) rotate(0deg)`, opacity: 1 },
          { transform: `translate(${it.x + dx}px, ${it.y + dy}px) rotate(${spin}deg)`, opacity: 0.2 }],
        { duration: 520, easing: "cubic-bezier(.3,.6,.5,1)", fill: "forwards" });
      }

      function popText(text, at) {
        const t = document.createElement("div");
        t.className = "jnk-say";
        t.textContent = text;
        t.style.left = `${at.x}px`;
        t.style.top = `${at.y}px`;
        fx.appendChild(t);
        ctx.later(() => t.remove(), 950);
      }

      function tap(it, e) {
        if (done || ctx.ended || it.gone) return;
        const pr = pile.getBoundingClientRect();
        const at = e && e.clientX !== undefined ? { x: e.clientX - pr.left, y: e.clientY - pr.top } : centre(it);
        if (it.role === "junk") {
          flick(it, at);
          noise(0.12, "bandpass", 900, 3000, 0.25);
          sweep(300, 900, 0.1, "triangle", 0.08);
          return;
        }
        if (it.role === "wrong") {
          it.el.classList.remove("shake"); void it.el.offsetWidth; it.el.classList.add("shake");
          sweep(220, 110, 0.25, "square", 0.12);
          popText(TEXT.nope, at);
          const dz = document.createElement("div");
          dz.className = "jnk-dz";
          dz.textContent = "💫";
          dz.style.left = `${at.x}px`;
          dz.style.top = `${at.y}px`;
          fx.appendChild(dz);
          pile.classList.add("dizzy");
          ctx.later(() => { pile.classList.remove("dizzy"); dz.remove(); }, 900);
          return;
        }
        // Found it!
        done = true;
        ctx.win();
        ctx.say(round.answer);
        target.el.classList.add("found");
        const c = centre(target);
        // The whole pile blasts away from it.
        items.forEach((x) => { if (x !== target && !x.gone) flick(x, c); });
        popText(TEXT.found, { x: c.x, y: c.y - S * 0.6 });
        ctx.confetti(fx, c.x, c.y, { count: 80 });
        [523, 659, 784, 1047].forEach((f, k) => tone(f, 0.1, "square", 0.07, k * 0.07));
      }

      ctx.onTimeout(() => {
        done = true;
        items.forEach((x) => { x.hit.style.pointerEvents = "none"; if (x !== target) x.el.classList.add("dim"); });
        target.el.style.zIndex = "300";
        target.el.classList.add("glow");
        ctx.say(round.answer);
      });

      ctx.say(round.prompt);
      ctx.reveal(card);

      // Tutorial: look at the card, flick the junk off the target's corner, then tap it.
      ctx.tutorial(round.target, async (f) => {
        await f.point(card);
        if (covers[0]) await f.tap(covers[0].hit);
        await f.tap(target.hit);
      });

      return () => { done = true; ro.disconnect(); };
    },
  });
})();
