// BUBBLE WRAP — your idea: a sheet of bubble wrap (4 × 3, or 3 × 4 on a tall screen). Most bubbles hold the
// right thing (B, b, ball, cat…) and just a few hold a wrong one. Pop every right bubble: each one goes POP with a
// rising pitch, for that bubble-wrap feeling. Pop them all and every bubble left pops too, with confetti. Pop a
// wrong one and it EXPLODES (BOOM!): one chance only.
//
// ABC: the card shows a capital (B) and the voice says "B for ball"; the bubbles hold that letter. From 1.5× half
// the rounds use lowercase (b, with d / p look-alikes as the wrong ones). Phonics: the card shows the letter and
// the bubbles hold pictures (ball, bee, bus… repeated); the wrong ones start with other letters. CVC / Sounds /
// Vocab / HFW: the card shows the word (with its picture when it has one) and the bubbles hold the word; the wrong
// ones are look-alike words (cat → cot, cut).
// Faster speeds: 3 wrong bubbles instead of 2, and less time.
(function () {
  const TEXT = {
    name: { en: "Bubble Wrap" },
    icon: "🫧",
    howTo: (list) => {
      const what = list.type === "letter" ? "that letter" : list.type === "phonics" ? "a picture that starts with that letter" : "that word";
      return { en: {
        steps: [
          ["👀", list.type === "phonics" ? "Look at the letter at the top and listen, like \"B\"." : "Look at the card at the top and listen."],
          ["🫧", `Pop every bubble with ${what}. Pop, pop, pop!`],
          ["🎉", "Pop them all and the whole sheet pops with confetti!"],
        ],
        tips: [
          "A few bubbles are WRONG. Pop one and it explodes: BOOM! One chance only.",
          "Tap the card to hear it again.",
          "When the game speeds up, there are 3 wrong bubbles and less time.",
        ],
      } };
    },
    instruction: { en: "POP THE\nBUBBLES!" },
    boom: "BOOM!",
    pops: ["POP!", "POP!", "PIP!", "POP!", "PAP!"],
    replayLabel: "Hear it again",
  };

  const CSS = `
  .bwr { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:8px; padding:4px 8px 8px; box-sizing:border-box; }
  .bwr-card { flex:none; position:relative; z-index:4; min-width:72px; height:70px; padding:0 18px; border-radius:18px; font:inherit; font-size:2.6rem;
    line-height:1; background:#fff; border:5px solid #111; box-shadow:0 6px 0 #111; display:flex; align-items:center; justify-content:center; gap:10px;
    touch-action:manipulation; color:#111; animation:bwr-in .3s cubic-bezier(.2,1.8,.4,1) both; }
  .bwr-card .snd { font-size:1.4rem; }
  .bwr-card .pic { font-size:2.4rem; }
  .bwr-card:active { transform:translateY(4px); box-shadow:0 2px 0 #111; }
  .bwr-field { position:relative; flex:1; min-height:0; width:100%; display:flex; align-items:center; justify-content:center; }
  /* The sheet: see-through plastic with a faint crinkle */
  .bwr-sheet { position:relative; display:grid; gap:calc(var(--bz) * .1); padding:calc(var(--bz) * .14); border-radius:22px;
    background:linear-gradient(135deg, rgba(235,250,255,.88), rgba(200,235,255,.8) 45%, rgba(235,250,255,.9));
    border:5px solid #111; box-shadow:0 8px 0 rgba(0,0,0,.3), inset 0 0 0 3px rgba(255,255,255,.7); }
  .bwr-sheet::before { content:""; position:absolute; inset:0; border-radius:inherit; pointer-events:none; opacity:.45;
    background:repeating-linear-gradient(115deg, transparent 0 22px, rgba(255,255,255,.9) 23px 25px, transparent 26px 60px); }
  .bwr-sheet.shake { animation:bwr-shake .45s linear; }
  .bwr-b { position:relative; width:var(--bz); height:var(--bz); padding:0; margin:0; border:0; background:none; font:inherit; cursor:pointer; touch-action:none; }
  .bwr-b:disabled { cursor:default; }
  .bwr-dome { position:absolute; inset:0; border-radius:50%; border:4px solid rgba(20,60,110,.75);
    background:radial-gradient(circle at 34% 30%, #fff 0 9%, rgba(255,255,255,.55) 10% 20%, rgba(220,244,255,.5) 34%, rgba(150,205,240,.55) 70%, rgba(100,170,225,.7));
    box-shadow:inset -6px -8px 0 rgba(60,130,200,.28), 0 5px 0 rgba(20,60,110,.3); transition:transform .12s; animation:bwr-wob var(--wb, 3s) ease-in-out infinite alternate; }
  .bwr-dome::after { content:""; position:absolute; left:20%; top:14%; width:22%; height:16%; border-radius:50%; background:rgba(255,255,255,.95); transform:rotate(-30deg); }
  .bwr-txt { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; pointer-events:none; color:#173a6b; font-size:calc(var(--bz) * .5); line-height:1; }
  .bwr-b.pic .bwr-txt { font-size:calc(var(--bz) * .48); }
  .bwr-b.pic .pic-img { width:1.35em; height:1.35em; } /* (your pictures fill more of the bubble) */
  .bwr-b.word .bwr-txt { font-size:calc(var(--bz) * var(--wf, .3)); }
  .bwr-b:active:not(:disabled) .bwr-dome { transform:scale(.9); }
  /* Popped: the dome squashes flat into crinkled plastic */
  .bwr-b.popped .bwr-dome { animation:bwr-pop .16s ease-out forwards; }
  .bwr-b.popped .bwr-txt { animation:bwr-squash .2s ease-out forwards; }
  .bwr-flat { position:absolute; inset:12%; border-radius:50%; border:4px dashed rgba(20,60,110,.7); background:rgba(170,215,245,.6); pointer-events:none;
    clip-path:polygon(50% 0, 62% 14%, 82% 8%, 84% 30%, 100% 44%, 86% 60%, 94% 82%, 70% 84%, 56% 100%, 42% 86%, 18% 94%, 16% 70%, 0 56%, 14% 40%, 6% 18%, 30% 16%);
    animation:bwr-in .2s ease-out both; }
  .bwr-word { position:absolute; left:50%; top:50%; transform:translate(-50%, -50%); pointer-events:none; z-index:6; font-size:calc(var(--bz) * .26); color:#fff;
    -webkit-text-stroke:5px #111; paint-order:stroke fill; white-space:nowrap; animation:bwr-up .6s ease-out forwards; }
  .bwr-b.right-glow .bwr-dome { box-shadow:0 0 0 6px #fff, 0 0 0 11px #00b86b; animation:bwr-wig .35s ease-in-out infinite; }
  .bwr-b.wrong-show .bwr-dome { box-shadow:0 0 0 6px #fff, 0 0 0 11px #e8173c; }
  .bwr-b.dim { opacity:.35; }
  /* The explosion */
  .bwr-fx { position:absolute; inset:0; pointer-events:none; z-index:5; overflow:visible; }
  .bwr-burst { position:absolute; animation:bwr-burst .5s cubic-bezier(.2,1.6,.4,1) both; }
  .bwr-boom { position:absolute; transform:translate(-50%, -50%) rotate(-8deg); font-size:clamp(2.6rem, 9vmin, 5rem); color:#ffd400;
    -webkit-text-stroke:7px #111; paint-order:stroke fill; text-shadow:0 6px 0 #111; animation:bwr-slam .4s cubic-bezier(.2,1.8,.4,1) both; white-space:nowrap; }
  .bwr-smoke { position:absolute; font-size:2.4rem; transform:translate(-50%, -50%); }
  .bwr-flash { position:absolute; inset:-40px; background:#fff; animation:bwr-flash .4s ease-out forwards; }
  .bwr-b.boomed .bwr-dome { background:radial-gradient(circle, #555, #222); border-color:#111; animation:none; }
  .bwr-b.boomed .bwr-txt { opacity:.25; }
  @keyframes bwr-in { from { transform:scale(.5); opacity:0; } }
  @keyframes bwr-wob { from { transform:scale(1, .97); } to { transform:scale(.98, 1.02); } }
  @keyframes bwr-pop { 40% { transform:scale(1.15); opacity:1; } 100% { transform:scale(.6, .3); opacity:0; } }
  @keyframes bwr-squash { to { transform:scale(1.2, .2); opacity:0; } }
  @keyframes bwr-up { from { transform:translate(-50%, -30%) scale(.6); opacity:1; } to { transform:translate(-50%, -160%) scale(1.1); opacity:0; } }
  @keyframes bwr-wig { 25% { transform:rotate(-8deg) scale(1.06); } 75% { transform:rotate(8deg) scale(1.06); } }
  @keyframes bwr-shake { 20% { transform:translate(-12px, 6px); } 40% { transform:translate(10px, -8px); } 60% { transform:translate(-8px, -4px); } 80% { transform:translate(6px, 6px); } }
  @keyframes bwr-burst { from { transform:scale(.1); } }
  @keyframes bwr-slam { from { transform:translate(-50%, -50%) rotate(-8deg) scale(3); opacity:0; } }
  @keyframes bwr-flash { from { opacity:.9; } to { opacity:0; } }
  @media (prefers-reduced-motion: reduce) {
    .bwr-dome, .bwr-card, .bwr-b.right-glow .bwr-dome, .bwr-sheet.shake, .bwr-burst, .bwr-boom { animation:none; }
  }`;

  function injectCss() {
    if (document.getElementById("bwr-css")) return;
    const s = document.createElement("style");
    s.id = "bwr-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  const letterName = (it) => it.say || it.text.toUpperCase();

  // What goes in the bubbles: { card: {text, pic}, prompt, answer, target, rights[], wrongs[] }, each bubble { text, kind }.
  function makeRound(ctx, nRight, nWrong) {
    const type = ctx.list.type;
    if (type === "phonics") {
      const letter = ctx.items.find((it) => ctx.phonics.pics(it).length >= 2) || ctx.items.find((it) => ctx.phonics.pics(it).length) || ctx.items[0];
      const set = ctx.phonics.set(letter, 4, nWrong);
      const pics = ctx.shuffle(set.right.slice());
      const rights = [...Array(nRight)].map((_, i) => ({ text: pics[i % pics.length].emoji, kind: "pic" }));
      return {
        target: letter, card: { text: letter.text.toUpperCase() }, prompt: letterName(letter),
        answer: `${letterName(letter)} for ${pics[0].word}`,
        rights, wrongs: set.wrong.slice(0, nWrong).map((p) => ({ text: p.emoji, kind: "pic" })),
      };
    }
    const target = ctx.items[0];
    if (type === "letter") {
      const lower = ctx.speed >= 1.5 && Math.random() < 0.5;
      const T = target.text.toUpperCase();
      const notIL = (o) => [o.text.toUpperCase(), T].sort().join("") !== "IL";
      const cands = [...(lower ? ctx.lowerLookalikes(target) : []), ...ctx.pickOptions(target, nWrong + 6)];
      const wrong = [];
      for (const o of cands) {
        if (wrong.length >= nWrong) break;
        if (o.text.toUpperCase() !== T && notIL(o) && !wrong.includes(o)) wrong.push(o);
      }
      const show = (o) => (lower ? o.text.toLowerCase() : o.text.toUpperCase());
      const prompt = target.word ? `${letterName(target)} for ${target.word}` : letterName(target);
      return {
        target, card: { text: T }, prompt, answer: prompt,
        rights: [...Array(nRight)].map(() => ({ text: show(target), kind: "letter" })),
        wrongs: wrong.map((o) => ({ text: show(o), kind: "letter" })),
      };
    }
    // cvc, sounds, vocab, hfw: the word itself; the wrong ones are look-alike words.
    const spoken = target.say || target.text;
    const wrong = ctx.pickOptions(target, nWrong + 6).filter((o) => o !== target && o.text.toLowerCase() !== target.text.toLowerCase()).slice(0, nWrong);
    return {
      target, card: { text: target.text, pic: type === "cvc" ? target.emoji : null }, prompt: spoken, answer: spoken,
      rights: [...Array(nRight)].map(() => ({ text: target.text, kind: "word" })),
      wrongs: wrong.map((o) => ({ text: o.text, kind: "word" })),
    };
  }

  registerMicrogame({
    id: "bubble-wrap",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 10000,
    input: "tap",
    tutorial: true,

    start(ctx) {
      injectCss();
      const { noise, sweep, tone } = ctx.sfx;
      const TOTAL = 12;
      const nWrong = ctx.speed >= 1.5 ? 3 : 2;
      const round = makeRound(ctx, TOTAL - nWrong, nWrong);
      const nRight = round.rights.length;
      let done = false;
      let popped = 0;

      // ---------- DOM ----------
      const wrap = document.createElement("div");
      wrap.className = "bwr";
      const card = document.createElement("button");
      card.className = "bwr-card";
      card.setAttribute("aria-label", TEXT.replayLabel);
      const cardTxt = document.createElement("span");
      cardTxt.textContent = round.card.text;
      card.appendChild(cardTxt);
      if (round.card.pic) { const p = document.createElement("span"); p.className = "pic"; p.textContent = round.card.pic; card.appendChild(p); }
      if (ctx.canSpeak) { const s = document.createElement("span"); s.className = "snd"; s.textContent = "🔊"; card.appendChild(s); }
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!done) ctx.say(round.prompt); });
      const field = document.createElement("div");
      field.className = "bwr-field";
      const sheet = document.createElement("div");
      sheet.className = "bwr-sheet";
      const fx = document.createElement("div");
      fx.className = "bwr-fx";
      field.append(sheet);
      wrap.append(card, field, fx);
      ctx.root.appendChild(wrap);

      const longest = Math.max(...[...round.rights, ...round.wrongs].map((b) => b.text.length));
      const all = ctx.shuffle([...round.rights.map((b) => ({ ...b, right: true })), ...round.wrongs.map((b) => ({ ...b, right: false }))]);
      const bubbles = all.map((b) => {
        const el = document.createElement("button");
        el.className = "bwr-b" + (b.kind === "pic" ? " pic" : b.kind === "word" ? " word" : "");
        if (b.kind === "word" && longest > 3) el.style.setProperty("--wf", (0.92 / longest).toFixed(3));
        el.innerHTML = '<div class="bwr-dome"></div><div class="bwr-txt"></div>';
        el.querySelector(".bwr-txt").textContent = b.text;
        el.querySelector(".bwr-dome").style.cssText = `--wb:${(2.4 + Math.random()).toFixed(2)}s;animation-delay:${(-Math.random() * 2).toFixed(2)}s`;
        const o = { el, ...b, popped: false };
        el.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(o); });
        el.addEventListener("click", (e) => { if (e.detail === 0) tap(o); });
        sheet.appendChild(el);
        return o;
      });

      // 4 × 3 on a wide screen, 3 × 4 on a tall one; bubbles as big as fit.
      function layout() {
        const r = field.getBoundingClientRect();
        const wide = r.width >= r.height;
        const cols = wide ? 4 : 3, rows = TOTAL / cols;
        const bz = Math.max(40, Math.min((r.width - 16) / (cols * 1.1 + 0.18), (r.height - 16) / (rows * 1.1 + 0.18)));
        sheet.style.setProperty("--bz", `${bz}px`);
        sheet.style.gridTemplateColumns = `repeat(${cols}, var(--bz))`;
      }
      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(field);

      const centreOf = (el) => {
        const r = el.getBoundingClientRect(), f = fx.getBoundingClientRect();
        return { x: r.left + r.width / 2 - f.left, y: r.top + r.height / 2 - f.top };
      };

      // ---------- Popping ----------
      function popOne(b, word) {
        b.popped = true;
        b.el.disabled = true;
        b.el.classList.add("popped");
        const flat = document.createElement("div");
        flat.className = "bwr-flat";
        b.el.appendChild(flat);
        if (word) {
          const w = document.createElement("div");
          w.className = "bwr-word";
          w.textContent = word;
          b.el.appendChild(w);
        }
      }
      const popSound = (k) => { noise(0.05, "highpass", 1500, 6000, 0.8); sweep(700 + k * 70, 180, 0.05, "square", 0.09); };

      function tap(b) {
        if (done || ctx.ended || b.popped) return;
        if (b.right) {
          popOne(b, ctx.pick(TEXT.pops));
          popSound(popped);
          popped++;
          if (popped >= nRight) winAll();
          return;
        }
        // A wrong bubble: BOOM.
        done = true;
        ctx.lose();
        b.el.classList.add("boomed");
        b.el.disabled = true;
        explode(centreOf(b.el));
        bubbles.forEach((x) => { x.el.disabled = true; });
        ctx.later(() => showAnswer(b), 700);
      }

      function winAll() {
        done = true;
        ctx.win();
        ctx.say(round.answer);
        // Every bubble still standing pops, one after another, with confetti.
        const rest = ctx.shuffle(bubbles.filter((x) => !x.popped));
        rest.forEach((x, i) => ctx.later(() => {
          popOne(x, ctx.pick(TEXT.pops));
          popSound(nRight + i);
          const c = centreOf(x.el);
          ctx.confetti(fx, c.x, c.y, { count: 30 });
        }, 90 + i * 110));
        const c = centreOf(sheet);
        ctx.later(() => { ctx.confetti(fx, c.x, c.y, { count: 80 }); [523, 659, 784, 1047].forEach((f, k) => tone(f, 0.1, "square", 0.07, k * 0.08)); }, 90 + rest.length * 110);
      }

      function showAnswer(except) {
        bubbles.forEach((x) => {
          if (x.popped || x === except) return;
          x.el.classList.add(x.right ? "right-glow" : "wrong-show");
        });
        ctx.say(round.answer);
      }

      function explode(at) {
        noise(0.7, "lowpass", 1800, 80, 1, 0);
        sweep(160, 40, 0.6, "sawtooth", 0.35);
        sheet.classList.remove("shake"); void sheet.offsetWidth; sheet.classList.add("shake");
        const flash = document.createElement("div");
        flash.className = "bwr-flash";
        fx.appendChild(flash);
        const s = Math.min(fx.clientWidth, fx.clientHeight) * 0.55;
        const pts = [];
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * Math.PI * 2, r = i % 2 ? 0.26 : 0.5 - Math.random() * 0.08;
          pts.push(`${(50 + Math.cos(a) * r * 100).toFixed(1)},${(50 + Math.sin(a) * r * 100).toFixed(1)}`);
        }
        const inner = pts.map((p) => p.split(",").map((v) => (50 + (v - 50) * 0.55).toFixed(1)).join(",")).join(" ");
        const burst = document.createElement("div");
        burst.className = "bwr-burst";
        burst.style.cssText = `left:${at.x - s / 2}px;top:${at.y - s / 2}px;width:${s}px;height:${s}px;`;
        burst.innerHTML = `<svg viewBox="0 0 100 100" width="100%" height="100%"><polygon points="${pts.join(" ")}" fill="#ff7a00" stroke="#111" stroke-width="3" stroke-linejoin="round"/>` +
          `<polygon points="${inner}" fill="#ffe14d"/></svg>`;
        fx.appendChild(burst);
        const boom = document.createElement("div");
        boom.className = "bwr-boom";
        boom.textContent = TEXT.boom;
        boom.style.left = `${at.x}px`;
        boom.style.top = `${at.y}px`;
        fx.appendChild(boom);
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          for (let i = 0; i < 6; i++) {
            const m = document.createElement("div");
            m.className = "bwr-smoke";
            m.textContent = "💨";
            m.style.left = `${at.x}px`;
            m.style.top = `${at.y}px`;
            fx.appendChild(m);
            const a = Math.random() * Math.PI * 2, d = s * (0.4 + Math.random() * 0.4);
            m.animate([{ transform: "translate(-50%, -50%) scale(.4)", opacity: 1 },
              { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(1.5)`, opacity: 0 }],
            { duration: 900, easing: "ease-out", fill: "forwards" });
          }
        }
        if (navigator.vibrate) try { navigator.vibrate(120); } catch (e) { /* no vibration */ }
      }

      ctx.onTimeout(() => {
        done = true;
        bubbles.forEach((x) => { x.el.disabled = true; });
        showAnswer(null);
      });

      ctx.say(round.prompt);
      ctx.reveal(card);

      ctx.tutorial(round.target, async (f) => {
        await f.point(card);
        for (const b of bubbles) if (b.right) await f.tap(b.el);
      });

      return () => { done = true; ro.disconnect(); };
    },
  });
})();
