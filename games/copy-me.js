// COPY ME — a big-eared teal monster (Echo) shows things in its speech cloud one at a time and says each one.
// Then it's YOUR TURN: tap them back in the same order from the tray. A memory game.
//   ABC      3 letters in a row (B… K… M)           tray: those 3 + 1 look-alike/other letter
//   PHONICS  3 pictures from different letters       tray: those 3 + other pictures
//   CVC      a word's letters (c… a… t), the picture stays up  → tap them back = spell it
//   SOUNDS   the same, but a special sound is ONE piece (sh… i… p)
//   SIGHT    the same with a sight word: short words at slow speeds, longer ones at fast speeds
//   VOCAB    3 words from one topic (dog… cat… fish), as pictures, from 3 pictures + others
// The clock waits while it shows (`pauseTimer`). Tap Echo to see it again. Wrong tile: ✕, 3 of them lose.
(function () {
  const TEXT = {
    name: { en: "Copy Me" },
    icon: "🦻",
    howTo: (list) => ({ en: {
      steps: [
        ["👀", list.type === "phonics" ? "Echo shows 3 pictures, one at a time. Remember them!" : list.type === "letter" ? "Echo shows 3 letters, one at a time. Remember them!"
          : list.vocab ? "Echo shows 3 pictures, one at a time. Remember them!" : "Echo shows the letters of a word, one at a time. Remember them!"],
        ["🧠", "Then it's YOUR TURN! Think about what you saw."],
        ["👆", "Tap them in the same order. Copy Echo!"],
      ],
      tips: [
        "Tap Echo to watch again.",
        "A wrong tap makes a ✕. Three ✕ and you lose.",
        "When the game speeds up, Echo is quicker and the words get longer.",
      ],
    } }),
    instruction: (list) => ({ en: list.type === "letter" || list.type === "phonics" || list.vocab ? "COPY ME!" : "SPELL IT\nBACK!" }),
    watch: "WATCH!",
    turn: "YOUR TURN!",
    good: ["YES!", "NICE!", "WOW!"],
    oops: "OOPS!",
    done: "PERFECT!",
    tile: (t) => `Tap ${t}`,
  };
  const MISSES = 3;
  const LETTER_SAY = { a: "Ay", e: "Ee", i: "Eye", o: "Oh", u: "You" };
  const ALPHA = "abcdefghijklmnopqrstuvwxyz".split("");

  const CSS = `
  .cpy { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding:4px 8px 8px; }
  .cpy-top { flex:1 1 0; min-height:0; width:100%; max-width:600px; display:flex; align-items:center; justify-content:center; gap:10px; }
  .cpy-echo { position:relative; flex:none; width:var(--ez); height:var(--ez); cursor:pointer; touch-action:manipulation; }
  .cpy-echo.talk { animation:cpy-talk .28s ease-in-out infinite alternate; }
  .cpy-echo.hop { animation:cpy-hop .4s cubic-bezier(.2,1.6,.4,1) 3; }
  .cpy-body { position:absolute; left:14%; right:14%; top:12%; bottom:2%; border-radius:48% 48% 42% 42%; border:5px solid #111; background:#2ec4b6; }
  .cpy-ear { position:absolute; top:-8%; width:46%; height:68%; border:5px solid #111; border-radius:50%; background:#2ec4b6; }
  .cpy-ear::after { content:""; position:absolute; inset:18% 22%; border-radius:50%; background:#ff9ec4; }
  .cpy-ear.l { left:-14%; transform:rotate(-18deg); } .cpy-ear.r { right:-14%; transform:rotate(18deg); }
  .cpy-eye { position:absolute; top:34%; width:22%; aspect-ratio:1; background:#fff; border:4px solid #111; border-radius:50%; z-index:2; }
  .cpy-eye.l { left:26%; } .cpy-eye.r { left:52%; width:18%; top:36%; }
  .cpy-eye i { position:absolute; left:28%; top:30%; width:46%; aspect-ratio:1; background:#111; border-radius:50%; animation:cpy-goggle 1.1s ease-in-out infinite; }
  .cpy-mouth { position:absolute; left:38%; top:60%; width:24%; height:12%; background:#5a0f1e; border:3px solid #111; border-radius:0 0 99px 99px; z-index:2; }
  .cpy-echo.talk .cpy-mouth { height:20%; }
  .cpy-echo.sad .cpy-mouth { border-radius:99px 99px 0 0; height:8%; }
  .cpy-echo.sad .cpy-eye i { animation:none; left:36%; top:48%; }
  .cpy-cloud { position:relative; flex:1 1 0; min-width:0; max-width:340px; min-height:var(--cz); padding:6px 10px; background:#fff; color:#111; border:5px solid #111; border-radius:28px; box-shadow:0 6px 0 #111;
    display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; }
  .cpy-cloud::before { content:""; position:absolute; left:-20px; top:50%; margin-top:-10px; width:0; height:0; border:10px solid transparent; border-right:16px solid #111; }
  .cpy-cloud::after { content:""; position:absolute; left:-10px; top:50%; margin-top:-7px; width:0; height:0; border:7px solid transparent; border-right:12px solid #fff; }
  .cpy-item { font-size:calc(var(--cz) * .5); line-height:1.1; white-space:nowrap; }
  .cpy-item.pop { animation:cpy-pop .35s cubic-bezier(.2,1.8,.4,1); }
  .cpy-pic { font-size:calc(var(--cz) * .26); line-height:1; min-height:calc(var(--cz) * .26); }
  .cpy-say { font-size:calc(var(--cz) * .16); min-height:1.1em; color:#555; letter-spacing:.05em; }
  .cpy-pips { position:absolute; right:-6px; top:-10px; display:flex; gap:4px; }
  .cpy-pip { width:20px; height:20px; border:3px solid #111; border-radius:50%; background:#fff; font-size:11px; line-height:1; display:flex; align-items:center; justify-content:center; }
  .cpy-pip.miss { background:#444; } .cpy-pip.miss::after { content:"✕"; color:#fff; font-weight:900; }
  .cpy-slots { flex:none; display:flex; gap:8px; justify-content:center; min-height:calc(var(--tz) * .8); }
  .cpy-slot { width:calc(var(--tz) * .8); height:calc(var(--tz) * .8); border:4px dashed #888; border-radius:14px; background:rgba(255,255,255,.55); display:flex; align-items:center; justify-content:center;
    font-size:calc(var(--tz) * .5); line-height:1; color:#111; }
  .cpy-slot.on { border:4px solid #111; background:#fff; animation:cpy-pop .3s cubic-bezier(.2,1.8,.4,1); }
  .cpy-slot.next { border-color:#ff9a3c; }
  .cpy-tray { flex:none; display:flex; flex-wrap:wrap; gap:10px; justify-content:center; align-items:center; max-width:560px; padding:0 4px; }
  .cpy-tile { width:var(--tz); height:var(--tz); background:#ffd84d; color:#111; border:5px solid #111; border-radius:16px; box-shadow:0 5px 0 #111; padding:0; font:inherit;
    font-size:calc(var(--tz) * .55); line-height:1; cursor:pointer; touch-action:manipulation; display:flex; align-items:center; justify-content:center; }
  .cpy-tile.pic { background:#fff; }
  .cpy-tile.locked { opacity:.55; cursor:default; box-shadow:0 2px 0 #111; }
  .cpy-tile.used { opacity:.2; pointer-events:none; }
  .cpy-tile.bad { animation:cpy-shake .3s linear; background:#ff8a99; }
  .cpy-tile.right { box-shadow:0 0 0 5px #fff, 0 0 0 10px #00b86b; background:#7dff9a; }
  .cpy-fx { position:absolute; inset:0; pointer-events:none; z-index:9; }
  .cpy-word { position:absolute; left:50%; top:30%; transform:translate(-50%, -50%) rotate(-8deg); font-size:2.2rem; color:#ffd400; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:cpy-word 1s ease-out forwards; }
  .cpy-word.bad { color:#ff4d6d; }
  @keyframes cpy-talk { to { transform:scale(1.04, .97); } }
  @keyframes cpy-hop { 50% { transform:translateY(-12%); } }
  @keyframes cpy-goggle { 0%, 100% { transform:translate(-16%, 0); } 50% { transform:translate(16%, -12%); } }
  @keyframes cpy-pop { 0% { transform:scale(.3); } 60% { transform:scale(1.2); } 100% { transform:none; } }
  @keyframes cpy-shake { 25% { transform:translate(-6px, 3px); } 75% { transform:translate(6px, -3px); } }
  @keyframes cpy-word { from { opacity:1; transform:translate(-50%, -50%) rotate(-8deg) scale(.5); } 25% { transform:translate(-50%, -60%) rotate(-8deg) scale(1.15); }
    75% { opacity:1; } to { opacity:0; transform:translate(-50%, -110%) rotate(-8deg); } }
  @media (prefers-reduced-motion: reduce) { .cpy-echo, .cpy-item.pop, .cpy-slot.on, .cpy-tile.bad, .cpy-word, .cpy-eye i { animation:none !important; } }
  `;
  function injectCss() {
    if (document.getElementById("cpy-css")) return;
    const s = document.createElement("style"); s.id = "cpy-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  // How a piece of a word is said by the voice (a lone "a" or "e" comes out wrong).
  const sayLetter = (l) => LETTER_SAY[l] || (l.length > 1 ? l.toUpperCase().split("").join(" ") : l.toUpperCase());

  // Split a word into pieces: letters, except a special sound (sh, ee, ar…) stays ONE piece.
  function pieces(item) {
    const w = item.text.toLowerCase();
    if (item.chunk && /^[a-z]+$/.test(item.chunk) && (item.kind === "cons" || item.kind === "vowel") && w.includes(item.chunk)) {
      const at = w.indexOf(item.chunk);
      return [...w.slice(0, at).split(""), item.chunk, ...w.slice(at + item.chunk.length).split("")];
    }
    return w.split("");
  }

  registerMicrogame({
    id: "copy-me",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 14000,      // the showing doesn't count (the clock waits)
    input: "tap",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      const { tone, sweep } = ctx.sfx;
      const type = ctx.list.type;           // letter | phonics | cvc | hfw   (sounds and vocab play as cvc)
      const isVocab = !!ctx.list.vocab, isSounds = !!ctx.list.sounds;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const stepMs = 1150 / (0.7 + 0.3 * speed);           // how long each thing is shown
      const extra = speed >= 1.5 ? 2 : 1;                   // wrong tiles in the tray
      const len3 = speed >= 1.75 ? 4 : 3;                   // things to remember (letters, pictures, topic words)
      let seq = [], tray = [], picture = "", spokenAll = "", say = (t) => t.spoken;

      // ---------- Build the round ----------
      const mkLetter = (it) => ({ key: it.text.toLowerCase(), text: it.text.toUpperCase(), kind: "letter", spoken: it.say || it.text.toUpperCase() });
      const mkPic = (p) => ({ key: p.emoji, text: p.emoji, kind: "pic", spoken: p.word });
      const mkPiece = (c) => ({ key: c, text: c, kind: "piece", spoken: sayLetter(c), say: true });
      if (type === "letter") {
        const abc = ctx.items.filter((it) => /^[a-z]$/i.test(it.text));
        seq = abc.slice(0, len3).map(mkLetter);
        const rest = ctx.shuffle(abc.slice(len3)).filter((it) => !seq.some((s) => s.key === it.text.toLowerCase()));
        tray = [...seq, ...rest.slice(0, extra).map(mkLetter)];
      } else if (type === "phonics") {
        const withPics = ctx.items.filter((it) => ctx.phonics.pics(it).length);
        const chosen = withPics.slice(0, len3);
        seq = chosen.map((it) => mkPic(ctx.pick(ctx.phonics.pics(it))));
        const seen = new Set(seq.map((s) => s.key));
        const others = [];
        for (const it of ctx.shuffle(withPics.slice(len3))) {
          const p = ctx.pick(ctx.phonics.pics(it));
          if (p && !seen.has(p.emoji)) { seen.add(p.emoji); others.push(mkPic(p)); }
          if (others.length >= extra) break;
        }
        tray = [...seq, ...others];
      } else if (isVocab) {
        const pics = ctx.items.filter((it) => it.emoji && it.group);
        const group = (pics.find((it) => pics.filter((o) => o.group === it.group).length >= len3) || pics[0]).group;
        const same = pics.filter((it) => it.group === group);
        seq = same.slice(0, len3).map((it) => mkPic({ emoji: it.emoji, word: it.text }));
        const others = ctx.shuffle(pics.filter((it) => it.group !== group && !seq.some((s) => s.key === it.emoji))).slice(0, extra).map((it) => mkPic({ emoji: it.emoji, word: it.text }));
        tray = [...seq, ...others];
        spokenAll = group;
      } else {
        // spelling: CVC, SOUNDS and SIGHT words
        const okWord = (it) => /^[a-z]+$/i.test(it.text);
        let target;
        if (type === "hfw") {
          const lo = speed >= 2 ? 5 : speed >= 1.5 ? 4 : 2, hi = speed >= 2 ? 7 : speed >= 1.5 ? 4 : 3;
          const cands = ctx.items.filter((it) => okWord(it) && it.text.length >= lo && it.text.length <= hi);
          target = cands[0] || ctx.items.filter(okWord).sort((a, b) => Math.abs(a.text.length - (lo + hi) / 2) - Math.abs(b.text.length - (lo + hi) / 2))[0] || ctx.items[0];
        } else {
          const cands = ctx.items.filter((it) => okWord(it) && pieces(it).length <= 5);
          target = cands.find((it) => it.emoji) || cands[0] || ctx.items[0];
        }
        const ps = pieces(target);
        seq = ps.map(mkPiece);
        picture = target.emoji || "";
        spokenAll = target.say || target.text;
        const used = new Set(ps);
        const decoys = ctx.shuffle(ALPHA.filter((l) => !used.has(l))).slice(0, extra);
        tray = [...seq, ...decoys.map(mkPiece)];
      }
      const spelling = seq.length && seq[0].kind === "piece";

      // ---------- Scene ----------
      const wrap = document.createElement("div");
      wrap.className = "cpy";
      const top = document.createElement("div");
      top.className = "cpy-top";
      const echo = document.createElement("div");
      echo.className = "cpy-echo";
      echo.innerHTML = '<div class="cpy-ear l"></div><div class="cpy-ear r"></div><div class="cpy-body"></div>' +
        '<div class="cpy-eye l"><i></i></div><div class="cpy-eye r"><i></i></div><div class="cpy-mouth"></div>';
      const cloud = document.createElement("div");
      cloud.className = "cpy-cloud";
      const picEl = document.createElement("div");
      picEl.className = "cpy-pic";
      picEl.textContent = spelling ? picture : "";
      const itemEl = document.createElement("div");
      itemEl.className = "cpy-item";
      const sayEl = document.createElement("div");
      sayEl.className = "cpy-say";
      const pips = document.createElement("div");
      pips.className = "cpy-pips";
      pips.innerHTML = '<span class="cpy-pip"></span>'.repeat(MISSES);
      cloud.append(picEl, itemEl, sayEl, pips);
      top.append(echo, cloud);
      const slots = document.createElement("div");
      slots.className = "cpy-slots";
      seq.forEach(() => { const s = document.createElement("div"); s.className = "cpy-slot"; slots.appendChild(s); });
      const trayEl = document.createElement("div");
      trayEl.className = "cpy-tray";
      const fx = document.createElement("div");
      fx.className = "cpy-fx";
      wrap.append(top, slots, trayEl, fx);
      ctx.root.appendChild(wrap);

      let phase = "show", pos = 0, misses = 0, done = false;
      const tiles = ctx.shuffle(tray.slice()).map((t) => {
        const b = document.createElement("button");
        b.className = "cpy-tile locked" + (t.kind === "pic" ? " pic" : "");
        b.textContent = t.text;
        b.setAttribute("aria-label", TEXT.tile(t.spoken));
        if (t.text.length > 1 && t.kind !== "pic") b.style.fontSize = `calc(var(--tz) * ${t.text.length > 2 ? 0.34 : 0.42})`;
        b.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(tile); });
        trayEl.appendChild(b);
        const tile = { t, el: b, used: false };
        return tile;
      });

      function layout() {
        const w = wrap.clientWidth, h = wrap.clientHeight;
        const n = tiles.length;
        const tz = Math.max(48, Math.min(92, (w - 24) / Math.min(n, 6) - 12, h * 0.17));
        const ez = Math.max(70, Math.min(h * 0.4, w * 0.3, 190));
        wrap.style.setProperty("--tz", `${tz}px`);
        wrap.style.setProperty("--ez", `${ez}px`);
        wrap.style.setProperty("--cz", `${Math.max(100, Math.min(ez * 1.1, 200))}px`);
      }
      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(wrap);

      // ---------- Show it ----------
      const talk = (on) => echo.classList.toggle("talk", on && !reduceMotion);
      function flash(i) {
        const s = seq[i];
        itemEl.textContent = s.text;
        itemEl.style.fontSize = s.text.length > 2 && s.kind !== "pic" ? "calc(var(--cz) * .42)" : "";
        itemEl.classList.remove("pop"); void itemEl.offsetWidth; itemEl.classList.add("pop");
        sayEl.textContent = "";
        tone(440 + i * 110, 0.08, "triangle", 0.1);
        talk(true);
        ctx.say(s.spoken);
        ctx.later(() => talk(false), 450);
      }
      function showAll() {
        phase = "show";
        tiles.forEach((x) => x.el.classList.add("locked"));
        itemEl.textContent = ""; sayEl.textContent = TEXT.watch;
        const lead = 450, total = lead + seq.length * stepMs + 350;
        if (!ctx.demo) ctx.pauseTimer(total);
        // say the whole word first for spelling (hear it, then watch the letters)
        if (spelling) ctx.later(() => ctx.say(spokenAll), 100);
        const first = spelling ? 1100 : lead;
        seq.forEach((_, i) => ctx.later(() => flash(i), first + i * stepMs));
        ctx.later(() => {
          itemEl.textContent = "?"; itemEl.style.fontSize = "";
          sayEl.textContent = TEXT.turn;
          tone(660, 0.08, "square", 0.08); tone(880, 0.1, "square", 0.08, 0.1);
          phase = "play";
          tiles.forEach((x) => { if (!x.used) x.el.classList.remove("locked"); });
          markNext();
        }, first + seq.length * stepMs + 250);
      }
      function markNext() { [...slots.children].forEach((s, i) => s.classList.toggle("next", i === pos && !done)); }

      // ---------- Playing ----------
      function tap(tile) {
        if (done || ctx.ended || tile.used) return;
        if (phase !== "play") { tile.el.animate([{ transform: "rotate(-5deg)" }, { transform: "rotate(5deg)" }, { transform: "none" }], { duration: 220 }); return; }
        const want = seq[pos];
        if (tile.t.key === want.key) {
          tile.used = true; tile.el.classList.add("used");
          const slot = slots.children[pos];
          slot.textContent = tile.t.text; slot.classList.add("on");
          if (tile.t.kind === "pic") slot.style.fontSize = "calc(var(--tz) * .5)";
          tone(660 + pos * 130, 0.08, "triangle", 0.1);
          ctx.say(tile.t.spoken);
          pos++;
          markNext();
          if (pos >= seq.length) win();
        } else {
          tile.el.classList.add("bad"); ctx.later(() => tile.el.classList.remove("bad"), 320);
          sweep(500, 160, 0.25, "sawtooth", 0.08);
          misses++;
          pips.children[misses - 1].classList.add("miss");
          word(TEXT.oops, true);
          if (misses >= MISSES) {
            done = true; echo.classList.add("sad"); ctx.lose();
            ctx.later(showRight, 400);
            ctx.say(spelling ? spokenAll : "");
          }
        }
      }
      function win() {
        done = true;
        echo.classList.add("hop");
        [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "triangle", 0.1, i * 0.08));
        word(TEXT.done, false);
        ctx.confetti(fx, wrap.clientWidth / 2, wrap.clientHeight * 0.3, { count: 90 });
        if (spelling) ctx.later(() => ctx.say(spokenAll), 350);
        ctx.win();
      }
      function showRight() {
        // glow the next tiles that should be tapped
        const taken = new Set();
        seq.slice(pos).forEach((s) => {
          const x = tiles.find((q) => !q.used && !taken.has(q) && q.t.key === s.key);
          if (x) { taken.add(x); x.el.classList.add("right"); }
        });
      }
      function word(text, bad) {
        const e = document.createElement("div");
        e.className = "cpy-word" + (bad ? " bad" : "");
        e.textContent = text;
        fx.appendChild(e);
        ctx.later(() => e.remove(), 1000);
      }
      echo.addEventListener("pointerdown", (e) => { e.preventDefault(); if (phase === "play" && !done) { pos = pos; replay(); } });
      // Echo shows it all again: the slots you've filled stay filled; the clock keeps running
      function replay() {
        phase = "show";
        tiles.forEach((x) => x.el.classList.add("locked"));
        sayEl.textContent = TEXT.watch;
        if (spelling) ctx.say(spokenAll);
        const first = spelling ? 1100 : 300;
        seq.forEach((_, i) => ctx.later(() => flash(i), first + i * stepMs));
        ctx.later(() => {
          itemEl.textContent = "?"; sayEl.textContent = TEXT.turn; phase = "play";
          tiles.forEach((x) => { if (!x.used) x.el.classList.remove("locked"); });
        }, first + seq.length * stepMs + 250);
      }

      ctx.onTimeout(() => { done = true; echo.classList.add("sad"); showRight(); if (spelling) ctx.say(spokenAll); });
      showAll();

      // Tutorial: watch Echo, then tap them back in order.
      const answer = type === "letter" || type === "phonics" ? ctx.items.slice(0, seq.length) : (spelling ? ctx.items.find((it) => it.text === spokenAll) || ctx.items[0] : ctx.items.slice(0, seq.length));
      ctx.tutorial(answer, async (f) => {
        await f.point(echo, 900);
        await f.until(() => phase === "play" || done, 12000);
        for (let n = 0; n < seq.length && !done; n++) {
          const x = tiles.find((q) => !q.used && q.t.key === seq[n].key);
          await f.tap(() => x.el);
          await f.until(() => pos > n || done, 1500);
        }
      });
      return () => { done = true; ro.disconnect(); };
    },
  });
})();
