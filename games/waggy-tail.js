// WAGGY TAIL (2027-01-01): freehand writing (js/tracer.js, `free`) for the LAST sound of a CVC word. A long sausage dog has c a on its side and no tail.
// Listen, write the last letter: it hops on behind and IS the tail, so the whole dog reads c a t. It wags like mad, the picture pops up and off he
// runs. (You, 2027-01-01: it often looked loose. So no legs: its lowest left bit of ink is stuck in the dog's stump, it wags round that point,
// and it's INSIDE the dog's element, so they always move together: `stick`.) Surely another letter: PFFFT!, the dog blows the tail off, then the dots (c for k: "Good idea!", no mistake). Any CVC word works. 3 dogs.
(function () {
  const TEXT = {
    name: { en: "Waggy Tail" }, icon: "🐶", instruction: { en: "WRITE THE\nLAST LETTER!" },
    howTo: { en: { steps: [["🐶", "Oh no! The dog has lost its tail. The last letter of the word is missing!"], ["👂", "Listen to the word, like \"cat\". What sound is at the end?"], ["✍️", "Write that letter, all by yourself. It turns into a waggy tail! Help 3 dogs."]], tips: ["Messy is fine! If the game can't read it, dots appear to help.", "Tap the card to hear the word again.", "The wrong tail gets blown off. Pffft!"] } },
    go: "YOUR TURN!", watch: "WATCH ME!", part: "ONE MORE LINE!", dot: "ADD THE DOT!", dots: "LIKE THIS!", yay: ["WOOF WOOF!", "WAG WAG WAG!", "GOOD DOG!"], bad: "PFFFT!", idea: "GOOD IDEA!", party: "HAPPY DOGS!", late: "WHERE'S MY TAIL?",
  };
  const COL = ["#ff5c93", "#2fb8ff", "#3fc35a"], FUR = ["#d98b4a", "#b9a6e8", "#f2cf63"];
  const CSS = `
  .wag .wk-stage { background:linear-gradient(#9fe0ff 0 30%, #7fd162 30%); }
  .wag-pad { position:absolute; box-sizing:border-box; background:#fff; border:5px solid #111; border-radius:14px; box-shadow:0 7px 0 #0003; }
  .wag-dog { position:absolute; left:0; top:0; z-index:4; pointer-events:none; } .wag-dog > svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; } .wag-dog .hap, .wag-dog.glad .low { display:none; } .wag-dog.glad .hap { display:block; } .wag-l { position:absolute; width:var(--wz); height:var(--wz); }
  .wag-dog.glad { animation:wag-jig .16s ease-in-out infinite alternate; } .wag-dog .ear { transform-box:fill-box; transform-origin:50% 0; } .wag-dog.glad .ear { animation:wag-ear .16s ease-in-out infinite alternate; } .wag .liv .limb { display:none; } .wag .liv.dance .in { animation:wag-tail .13s ease-in-out infinite alternate; }
  .wag-gap { position:absolute; box-sizing:border-box; display:flex; align-items:center; justify-content:center; border:5px dashed #e8173c; border-radius:16px; background:#fffa; color:#e8173c; line-height:1; animation:wag-gap .6s ease-in-out infinite alternate; }
  .wag-pop { position:absolute; left:0; top:0; z-index:12; line-height:1; pointer-events:none; text-align:center; } .wag-pop > * { display:block; }
  @keyframes wag-tail { from { transform:rotate(-13deg); } to { transform:rotate(15deg); } } @keyframes wag-jig { from { translate:-3px 0; } to { translate:3px -5px; } } @keyframes wag-ear { from { transform:rotate(-16deg); } to { transform:rotate(22deg); } } @keyframes wag-gap { to { scale:1.07; } }
  `;
  const DOG = (c) => `<svg viewBox="0 0 440 210"><g stroke="#111" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M126 160v36h-16q-4 10 6 10h36v-46zM300 160v36h-16q-4 10 6 10h36v-46z" fill="${c}" /><path d="M110 92Q112 84 130 84H318Q346 86 346 126T318 172H134Q104 170 104 132Z" fill="${c}"/><path d="M322 116L350 90" stroke-width="34"/><path d="M322 116L350 90" stroke="${c}" stroke-width="24"/><path d="M314 104L332 124L318 140L300 120Z" fill="${c}" stroke="none"/><path d="M16 84Q0 84 2 70T26 52Q34 14 78 14Q124 16 126 62Q126 108 84 110Q50 112 40 92Z" fill="${c}"/><ellipse cx="12" cy="62" rx="13" ry="11" fill="#111"/><path class="ear" d="M104 30Q136 36 134 84Q130 112 112 104Q96 92 98 52Z" fill="#7a4526"/><path d="M100 116Q114 126 132 118" stroke="#e8173c" stroke-width="11" fill="none"/><circle cx="48" cy="40" r="14" fill="#fff"/><circle cx="78" cy="38" r="18" fill="#fff"/></g><circle cx="45" cy="43" r="6"/><circle cx="73" cy="42" r="7"/><g class="low" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round"><path d="M30 90Q46 76 62 88"/><path d="M34 24L54 18M70 12L92 18"/></g><g class="hap" stroke="#111" stroke-width="5" stroke-linejoin="round"><path d="M24 78Q48 92 74 74Q72 102 50 102Q32 102 24 78Z" fill="#5a1020"/><path d="M38 92Q50 84 60 92Q62 122 48 122Q36 120 38 92Z" fill="#ff7d95"/></g></svg>`;
  registerMicrogame({
    id: "waggy-tail", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base, contentTypes: ["cvc"], skill: "spell", duration: 48000, hardBonusMs: 8000,
    start(ctx) {
      const { spell } = window.WordKit, pick = (it) => ({ it, key: it.text[2], v: it.text[2], word: it.text, name: it.say || it.text, sound: it.say || it.text, big: false });
      // Three different endings when there are (MY WORDS always first)
      const picks = (n) => { const all = window.Tracer.cvcWords(ctx, 999), F = window.Core.focus, out = all.filter((it) => F && F.has(it.text)).slice(0, n); for (const any of [false, true]) for (const it of all) if (out.length < n && !out.includes(it) && (any || !out.some((q) => q.text[2] === it.text[2]))) out.push(it); return out.map(pick); };
      const example = (P) => pick(["cat", "sun", "dog", "bus"].filter((w) => !P.some((p) => p.word === w)).map((w) => ctx.items.find((it) => it.text === w)).find(Boolean) || { text: "cat", emoji: "🐱" });
      return window.Tracer.start(ctx, "wag", CSS, (a) => {
        const { mk, host, k } = a, { tone, sweep, noise, slam } = ctx.sfx, back = mk("", null, '<div class="wag-pad"></div>'), pad = back.firstChild, dog = mk("wag-dog", k.stage), saved = []; k.stage.insertBefore(back, host); let L = null, last = 0, turn = 0, now = null; const wide = () => k.W > k.H * 1.05;
        const card = (full) => window.Tracer.gapCard(a.cur.word, 2, a.cur.it.emoji, full), hear = () => ctx.say(`${a.cur.name}!`), top = () => k.H * (wide() ? 0.14 : 0.55), gap = (on) => { const g = dog.querySelector(".wag-gap"); if (g) g.style.visibility = on ? "" : "hidden"; }, woof = () => [0, 0.2].forEach((t) => { tone(300, 0.08, "sawtooth", 0.12, t); tone(170, 0.09, "sawtooth", 0.12, t + 0.05); }), shout = (t, bad) => a.word(t, L.x + 260 * L.s, L.y - 26 * L.s, bad);
        const fit = () => { dog.style.width = `${440 * L.s}px`; dog.style.height = `${210 * L.s}px`; dog.style.transform = `translate(${L.x}px, ${L.y}px)`; };
        function build(el, c, n, s) { el.innerHTML = DOG(FUR[n % 3]); [0, 1].forEach((i) => { const e = mk("wag-l", el); e.appendChild(window.Alive.pal(c.word[i], "var(--wz)")); e.style.cssText = `left:${(150 + i * 92) / 4.4}%;top:${86 / 2.1}%`; e.style.setProperty("--wz", `${78 * s}px`); }); }
        function fresh(n) { dog.getAnimations().forEach((m) => m.cancel()); dog.className = "wag-dog"; build(dog, a.cur, n, L.s); const g = mk("wag-gap", dog, "?"); g.style.cssText = `left:${336 / 4.4}%;top:${14 / 2.1}%;width:${84 / 4.4}%;height:${92 / 2.1}%;font-size:${60 * L.s}px`; }
        // The child's letter as a tail. tie: the lowest left bit of its ink, the end that's stuck to the dog (in its own px)
        function tailOf(lines, color) { const me = window.Alive.creature(a, lines, color), p = lines.flat().reduce((m, q) => (q[0] - q[1] < m[0] - m[1] ? q : m)); me.lines = lines; me.tie = [p[0] - me.x, p[1] - me.y]; me.el.firstChild.style.transformOrigin = `${me.tie[0]}px ${me.tie[1]}px`; return me; }
        const spot = (me, s) => { const z = 112 * s / Math.max(me.w, me.h); return [348 * s - me.tie[0] * z, 92 * s - me.tie[1] * z, z]; }; // (348, 92: the end of the stump)
        function stick(me, el, s) { me.el.getAnimations().forEach((m) => m.cancel()); me.put(...spot(me, s)); me.el.style.zIndex = -1; el.insertBefore(me.el, el.firstChild); }
        function tail(color) {
          const me = now = tailOf(a.drawing(), color); a.inkEl.style.display = "none";
          ctx.later(() => { gap(false); sweep(300, 900, 0.35, "sine", 0.12); const [x, y, z] = spot(me, L.s), X = L.x + x, Y = L.y + y, from = me.css(); me.el.animate([{ transform: from }, { transform: `translate(${(me.x + X) / 2}px, ${Math.min(me.y, Y) - 50}px) scale(${(1 + z) / 2})`, offset: 0.5 }, { transform: `translate(${X}px, ${Y}px) scale(${z})` }], { duration: 460, easing: "ease-in-out", fill: "forwards" }); }, 240);
          ctx.later(() => stick(me, dog, L.s), 705); return me;
        }
        function good(n, color, eg) {
          const me = tail(color), c = a.cur, id = turn; if (!eg) saved.push({ c, lines: me.lines, color });
          ctx.later(() => { slam(); k.card.innerHTML = card(true); hear(); }, 740);
          ctx.later(() => {
            dog.classList.add("glad"); me.el.classList.add("dance"); woof(); shout(TEXT.yay[n % 3]); for (let i = 0; i < 10; i++) tone(500 + (i % 2) * 160, 0.05, "triangle", 0.1, 0.45 + i * 0.1);
            if (c.it.emoji) { const z = Math.min(120 * L.s, L.y + 60 * L.s), p = mk("wag-pop", k.stage), s = document.createElement("span"), x = L.x + 236 * L.s - z / 2, y = L.y + 74 * L.s - z; s.textContent = c.it.emoji; p.style.fontSize = `${z}px`; p.appendChild(s); p.style.transform = `translate(${x}px, ${y}px)`; p.animate([{ transform: `translate(${x}px, ${y + z * 0.6}px) scale(.1)` }, { transform: `translate(${x}px, ${y - 16}px) scale(1.15)`, offset: 0.6 }, { transform: p.style.transform }], { duration: 450 }); ctx.later(() => p.remove(), 1500); }
          }, 1200);
          ctx.later(() => { if (id !== turn) return; const dx = -(L.x + 460 * L.s), run = (e, x, y, s) => e.animate([0, 1, 2, 3, 4].map((i) => ({ transform: `translate(${x + dx * i / 4}px, ${y - (i % 2 ? 16 * L.s : 0)}px)${s}` })), { duration: 600, easing: "ease-in", fill: "forwards" }); run(dog, L.x, L.y, ""); sweep(300, 1100, 0.4, "triangle", 0.1); }, 2750);
          ctx.later(() => me.el.remove(), 3380); return 3400;
        }
        return {
          free: true, w: 13, tool: `<div style="position:absolute;width:34px;height:112px;margin:-2px 0 0 -17px;transform:rotate(-26deg);transform-origin:50% 2px">${window.Alive.pen("#3fc35a")}</div>`, guide: ["#0000", "#7d8fb0"], layers: () => [{ c: "#7a4526", w: 13 }, { c: "#e2a878", w: 2.4, off: -2.6, o: 0.8 }],
          card: () => card(a.done), hear, name: (p) => `${p.name}!`, check: (own, p) => window.Scribble.either(own, p.v),
          asks(b, name, l, i) { if (i < 0) shout(TEXT.watch); ctx.later(() => ctx.say(i < 0 ? `Watch me! ${name}!` : `${i ? "" : "Your turn! "}${name}! What's at the end?`), 250); if (!i) a.word(TEXT.go, a.box.x, k.H * (wide() ? 0.3 : 0.62)); },
          helps(kind) { a.inkEl.style.display = ""; a.word(TEXT[kind], a.box.x, top()); ctx.say(kind === "part" ? "One more line!" : `Like this! ${a.cur.name}!`); },
          layout(W, H) {
            const w = wide(), pw = w ? W * 0.4 : W * 0.92, ph = w ? H * 0.88 : H * 0.49, px = w ? W * 0.58 : (W - pw) / 2, py = w ? H * 0.06 : H * 0.49, aw = w ? W * 0.56 : W, s = Math.min(aw * 0.96 / 476, H * (w ? 0.6 : 0.3) / 210); L = { s, x: (aw - 466 * s) / 2, y: (w ? H * 0.9 : H * 0.46) - 210 * s }; fit(); if (now && now.el.parentNode === dog) stick(now, dog, s); pad.style.cssText = `left:${px}px;top:${py}px;width:${pw}px;height:${ph}px`;
            dog.querySelectorAll(".wag-l").forEach((e) => e.style.setProperty("--wz", `${78 * s}px`)); const g = dog.querySelector(".wag-gap"); if (g) g.style.fontSize = `${60 * s}px`; return { x: px + pw / 2, y: py + ph / 2, w: pw * 0.62, h: ph * 0.7 };
          },
          paint() { const t = performance.now(); if (t - last < 60) return; last = t; noise(0.06, "bandpass", 2100 + Math.random() * 900, 1500, 0.09); },
          next(n) { turn++; const id = turn; a.inkEl.style.display = ""; ctx.later(() => { if (id !== turn) return; fresh(n); dog.animate([{ transform: `translate(${-460 * L.s}px, ${L.y}px)` }, { transform: `translate(${L.x}px, ${L.y}px)` }], { duration: 420, easing: "ease-out" }); }, 0); return 480; },
          intro() { return good(0, "#ffb02e", true); },
          done(n, end) {
            const ms = good(n, COL[n % 3]); if (!end) return ms;
            ctx.later(() => { a.word(TEXT.party, k.W / 2, k.H * 0.14); woof(); const z = Math.min(k.W * 0.2, k.H * 0.3); [523, 523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.14, "square", 0.09, i * 0.15)); pad.style.visibility = dog.style.visibility = "hidden";
              // All three dogs come back, each with its whole word
              const w = wide(), s = Math.min(k.W * (w ? 0.31 : 0.62) / 440, k.H * (w ? 0.5 : 0.21) / 210); saved.forEach(({ c, lines, color }, i) => { const e = mk("wag-dog glad", k.stage), x = (w ? k.W * (i + 0.5) / saved.length : k.W * (0.44 + (i % 2) * 0.14)) - 215 * s, y = w ? k.H * 0.56 - 105 * s + (i % 2) * 30 * s : k.H * (0.38 + i * 0.25) - 105 * s; build(e, c, i, s); const t = tailOf(lines, color); stick(t, e, s); t.el.classList.add("dance"); e.style.zIndex = 5; e.style.width = `${440 * s}px`; e.style.height = `${210 * s}px`; e.style.transform = `translate(${x}px, ${y}px)`; e.animate([{ transform: `translate(${k.W + 20}px, ${y}px)` }, { transform: e.style.transform }], { duration: 420 + i * 120, easing: "ease-out" }); }); }, 3400); return 5400;
          },
          wrong(other) {
            const c = a.cur, o = other.toLowerCase(); if (window.Tracer.same(o, c.v)) { a.word(TEXT.idea, a.box.x, top()); ctx.say(`Good idea! But ${c.name} uses ${spell.sayLetter(c.v)}.`); tone(660, 0.12, "triangle", 0.1); tone(880, 0.14, "triangle", 0.1, 0.1); return 2700; }
            const me = tail("#a9c26a"), made = c.word.slice(0, 2) + o, real = spell.real(made) && !spell.rude(made); ctx.later(() => { me.el.classList.add("sad"); ctx.say(real ? `${made}? No, ${c.name}!` : `Uh oh! We need ${c.name}!`); }, 760);
            ctx.later(() => { shout(TEXT.bad, true); noise(0.55, "lowpass", 420, 120, 0.5); sweep(150, 60, 0.55, "sawtooth", 0.16); for (let i = 0; i < 6; i++) a.bit({ x: L.x + 360 * L.s, y: L.y + 110 * L.s, size: 34, text: "💨", dx: 60 + Math.random() * 120, dy: (Math.random() - 0.5) * 90, fall: 0, ms: 800 }); me.el.animate([{ transform: me.css() }, { transform: `translate(${k.W + 60}px, ${-k.H * 0.3}px) scale(${me.s}) rotate(800deg)` }], { duration: 750, easing: "ease-out", fill: "forwards" }); }, 1750);
            ctx.later(() => { me.el.remove(); gap(true); }, 2550); return 2650;
          },
          timeout() { k.card.innerHTML = card(true); shout(TEXT.late, true); [0, 0.4].forEach((t) => tone(700, 0.35, "triangle", 0.1, t)); },
        };
      }, { picks, example, rounds: true });
    },
  });
})();
