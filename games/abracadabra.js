// ABRACADABRA (2027-01-01): freehand writing (js/tracer.js, `free`) by first SOUND, for the phonics list. Your character is a magician. The voice
// says a word, the card has it with its first letter missing (_og), and something wriggles in the big top hat. Write the letter: it
// dives into the hat and out pops the dog. Surely another letter: out pops something that starts with THAT one ("Cat! No, we need
// dog!"). A letter that makes the same sound (k for cat) is no mistake: "Good idea!", then the dots. BIG or little.
(function () {
  const TEXT = {
    name: { en: "Abracadabra" }, icon: "🎩", instruction: { en: "WRITE THE\nFIRST LETTER!" },
    howTo: { en: { steps: [["🎩", "Something is hiding in the magic hat!"], ["👂", "Listen to its name. What letter does it START with?"], ["✍️", "Write that letter, all by yourself, and out it pops! Do 3 magic tricks."]], tips: ["Say the word slowly. What's the first sound?", "Messy is fine! If the game can't read it, dots appear to help.", "Tap the card to hear the word again."] } },
    go: "YOUR TURN!", watch: "WATCH ME!", part: "ONE MORE LINE!", dot: "ADD THE DOT!", dots: "LIKE THIS!", yay: ["TA-DA!", "ABRACADABRA!", "HOCUS POCUS!"], oops: "OOPS!", idea: "GOOD IDEA!", party: "WHAT A SHOW!", late: "STAGE FRIGHT!",
  };
  const COL = ["#ff5c93", "#2fb8ff", "#ff9a1f"];
  const CSS = `
  .abr .wk-stage { background:linear-gradient(#0000 0 80%, #111 80% calc(80% + 5px), #c98a4b 0), radial-gradient(ellipse at 50% 90%, #ffe9a0aa, #0000 62%), repeating-linear-gradient(90deg, #7a1fa0 0 46px, #651888 46px 92px); }
  .abr-top { position:absolute; left:0; right:0; top:-14px; height:52px; z-index:1; background:radial-gradient(circle at 50% 0, #e8173c 0 38px, #111 39px 43px, #0000 44px) 0 0 / 88px 60px repeat-x; }
  .abr-pad { position:absolute; box-sizing:border-box; background:radial-gradient(circle, #ffffff22 0 2px, #0000 3px) 0 0 / 54px 46px, #1b1456; border:6px solid #111; border-radius:18px; box-shadow:0 0 0 6px #ffd23f, 0 0 0 11px #111; }
  .abr-hat { position:absolute; left:0; top:0; z-index:6; pointer-events:none; } .abr-hat svg { position:absolute; left:0; top:0; width:100%; height:100%; overflow:visible; transform-origin:50% 100%; } .abr-hat.wig svg { animation:abr-wig .5s ease-in-out infinite alternate; } .abr-hat.mad svg { animation:abr-wig .08s linear infinite alternate; }
  .abr-me { position:absolute; left:0; top:0; z-index:3; pointer-events:none; } .abr-me .hh { position:absolute; left:26%; top:-27%; width:50%; height:37%; transform:rotate(172deg); }
  .abr-out { position:absolute; left:0; top:0; width:100%; height:20.5%; clip-path:inset(-999px -999px 0 -999px); }
  .abr-pop { position:absolute; left:0; top:0; z-index:5; line-height:1; pointer-events:none; }
  @keyframes abr-wig { from { transform:rotate(-4deg); } to { transform:rotate(4deg) scaleY(1.05); } }
  `;
  const HAT = '<svg viewBox="0 0 200 150"><g stroke="#111" stroke-width="6" stroke-linejoin="round"><path d="M34 26L50 142Q100 156 150 142L166 26Z" fill="#2b2b3d"/><path d="M38 52L42 80Q100 94 158 80L162 52Q100 66 38 52Z" fill="#e8173c"/><ellipse cx="100" cy="24" rx="96" ry="19" fill="#3a3a52"/><ellipse cx="100" cy="23" rx="64" ry="10" fill="#0b0b14"/></g></svg>';
  // The hat on the stage is two drawings, the hole behind and the front of the hat before it, so things really come up OUT of it
  const BACK = '<svg viewBox="0 0 200 150"><g stroke="#111" stroke-width="6"><ellipse cx="100" cy="24" rx="96" ry="19" fill="#3a3a52"/><ellipse cx="100" cy="23" rx="64" ry="10" fill="#0b0b14"/></g></svg>', FRONT = '<svg viewBox="0 0 200 150"><g stroke="#111" stroke-width="6" stroke-linejoin="round"><path d="M36 38L50 142Q100 156 150 142L164 38Q100 48 36 38Z" fill="#2b2b3d"/><path d="M38 52L42 80Q100 94 158 80L162 52Q100 66 38 52Z" fill="#e8173c"/><path d="M4 24A96 19 0 0 0 196 24L164 23A64 10 0 0 1 36 23Z" fill="#3a3a52" stroke="none"/><path d="M4 24A96 19 0 0 0 196 24M164 23A64 10 0 0 1 36 23" fill="none"/></g></svg>';
  const WAND = '<svg viewBox="0 0 40 120" style="position:absolute;width:40px;height:120px;margin:-10px 0 0 -20px;transform:rotate(-26deg);transform-origin:50% 10px"><g stroke="#111" stroke-width="4"><rect x="15" y="10" width="10" height="106" rx="4" fill="#222"/><rect x="15" y="10" width="10" height="22" rx="4" fill="#fff"/></g><path d="M20 -6l4 10 11 1-8 7 3 11-10-6-10 6 3-11-8-7 11-1z" fill="#ffe45c" stroke="#111" stroke-width="3"/></svg>';
  registerMicrogame({
    id: "abracadabra", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base, contentTypes: ["phonics"], duration: 48000, hardBonusMs: 8000,
    start(ctx) {
      const T = window.Tracer, mute = ctx.canSpeak === false, picks = (n) => T.sounds(ctx, n, "little").map((p) => ({ ...p, v: p.key }));
      const example = (P) => { const used = (c) => P.some((p) => p.v === c.toLowerCase()); for (const c of "DSMBTP") { const it = !used(c) && ctx.items.find((q) => q.text.toUpperCase() === c), q = it && T.fairPics(it)[0]; if (q) return { it, key: c.toLowerCase(), v: c.toLowerCase(), big: false, word: q.word, emoji: q.emoji, name: q.word, sound: q.word }; } return { it: { text: "D" }, key: "d", v: "d", big: false, word: "dog", emoji: "🐶", name: "dog", sound: "dog" }; };
      return T.start(ctx, "abr", CSS, (a) => {
        const { mk, host, k } = a, { tone, sweep, noise, slam } = ctx.sfx, back = mk("", null, '<div class="abr-top"></div><div class="abr-pad"></div>'), pad = back.children[1], me = mk("abr-me", k.stage), hat = mk("abr-hat wig", k.stage, `${BACK}<div class="abr-out"></div>${FRONT}`), says = window.Alive.talk(a), hero = window.Mascot.el("var(--abz)"), saved = []; k.stage.insertBefore(back, host); me.append(hero, mk("hh", null)); me.lastChild.innerHTML = HAT;
        let L = null, col = COL[0], last = 0; const wide = () => k.W > k.H * 1.05, card = (full) => T.gapCard(a.cur.word, 0, a.cur.emoji, full, !mute), hear = () => ctx.say(`${a.cur.name}!`), mood = (m) => window.Mascot.mood(hero, m);
        const bub = (t) => says(t, L.mx + L.mz * 0.5, L.my - L.mz * 0.27, Math.max(17, Math.min(30, L.mz * 0.24))), puff = (n = 12) => { for (let i = 0; i < n; i++) a.bit({ x: L.hx, y: L.hy, size: 30, text: i % 2 ? "✨" : "⭐", dx: (Math.random() - 0.5) * L.hz * 2, dy: -150, fall: 120, ms: 900 }); };
        // The letter comes alive and dives into the hat
        function dive(color) { const c = window.Alive.creature(a, a.drawing(), color); a.inkEl.style.display = "none"; says(""); sweep(300, 900, 0.3, "sine", 0.12); ctx.later(() => c.hop(L.hx, L.hy + L.hz * 0.02, L.hz * 0.5, 420), 320); ctx.later(() => { c.el.animate([{ transform: c.css(), opacity: 1 }, { transform: `translate(${c.x + c.w * c.s / 2}px, ${L.hy + 8}px) scale(.03)`, opacity: 1 }], { duration: 200, fill: "forwards" }); sweep(900, 200, 0.25, "sine", 0.12); }, 760); ctx.later(() => { c.el.remove(); hat.className = "abr-hat mad"; noise(0.5, "bandpass", 400, 1600, 0.25); }, 970); }
        // Up out of the hole (small enough to fit through it), then it grows and lands on the brim
        function pop(emoji, ms) {
          hat.className = "abr-hat"; slam(); puff(); const h = L.hz, z = h * 0.85, p = mk("abr-pop", hat.children[1]), s = document.createElement("span"), at = (low, size, r = 0) => `translate(${h / 2 - z / 2}px, ${low * h - z}px) rotate(${r}deg) scale(${size})`;
          s.textContent = emoji; p.style.cssText = `font-size:${z}px;width:${z}px;text-align:center;transform-origin:50% 100%`; p.appendChild(s); p.style.transform = at(0.1, 1); p.animate([{ transform: at(0.62, 0.5) }, { transform: at(0.1, 0.6), offset: 0.4 }, { transform: at(-0.28, 1.1, 10), offset: 0.7 }, { transform: p.style.transform }], { duration: 750, easing: "ease-out" });
          ctx.later(() => { p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: "forwards" }); ctx.later(() => p.remove(), 210); }, ms);
        }
        function trick(n, color, eg) { const cur = a.cur; dive(color); ctx.later(() => { pop(cur.emoji, 1350); k.card.innerHTML = card(true); a.word(TEXT.yay[n % 3], k.W * (wide() ? 0.27 : 0.5), k.H * 0.1); hear(); mood("cheer"); [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.15, "square", 0.09, i * 0.09)); }, 1420); if (!eg) saved.push(cur); return 3050; }
        return {
          free: true, w: 13, tool: WAND, guide: ["#0000", "#ffe9a0"], layers: () => [{ c: "#b8730f", w: 13 }, { c: "#ffd23f", w: 9.5 }, { c: "#fff8d0", w: 2.6, off: -2 }],
          card: () => card(a.done), hear, name: (p) => `${p.name}!`, check: (own, p) => (p.v === "i" ? window.Scribble.check(own, "i") : window.Scribble.either(own, p.v)),
          asks(b, name, l, i) { bub(i < 0 ? TEXT.watch : `<b>_</b>${a.cur.word.slice(1)}`); ctx.later(() => ctx.say(i < 0 ? `Watch me! ${name}!` : `${i ? "" : "Your turn! "}${name}! What does it start with?`), 200); if (!i) a.word(TEXT.go, a.box.x, k.H * (wide() ? 0.3 : 0.6)); },
          helps(kind) { a.inkEl.style.display = ""; const dot = kind === "part" && a.cur.v === "i" && a.cur.strokes[0].done; bub(TEXT[dot ? "dot" : kind]); ctx.say(dot ? "Add the dot!" : kind === "part" ? "One more line!" : `Like this! ${a.cur.name}!`); },
          layout(W, H) {
            const w = wide(), pw = w ? W * 0.45 : W * 0.89, ph = w ? H * 0.84 : H * 0.49, px = w ? W * 0.525 : (W - pw) / 2, py = w ? H * 0.1 : H * 0.48, hz = w ? Math.min(W * 0.26, H * 0.42) : Math.min(W * 0.42, H * 0.24), mz = hz * (w ? 0.72 : 0.68), fl = w ? H * 0.94 : H * 0.455;
            L = { hz, mz, hx: w ? W * 0.34 : W * 0.68, hy: fl - hz * 0.63, mx: W * 0.035, my: fl - mz }; k.stage.style.setProperty("--abz", `${mz}px`); pad.style.cssText = `left:${px}px;top:${py}px;width:${pw}px;height:${ph}px`; hat.style.width = `${hz}px`; hat.style.height = `${hz * 0.75}px`; hat.style.transform = `translate(${L.hx - hz / 2}px, ${fl - hz * 0.75}px)`; me.style.width = me.style.height = `${mz}px`; me.style.transform = `translate(${L.mx}px, ${L.my}px)`; return { x: px + pw / 2, y: py + ph / 2, w: pw * 0.62, h: ph * 0.7 };
          },
          paint(x, y) { const t = performance.now(); if (t - last < 80) return; last = t; tone(900 + Math.random() * 900, 0.05, "sine", 0.05); a.bit({ x, y, size: 16, text: "✨", dx: (Math.random() - 0.5) * 70, dy: -20, fall: 50, ms: 450 }); },
          next(n) { a.inkEl.style.display = ""; col = COL[n % 3]; hat.className = "abr-hat wig"; mood(""); tone(440, 0.1, "triangle", 0.1); tone(660, 0.12, "triangle", 0.1, 0.1); return 400; },
          intro() { return trick(1, "#ffb02e", true); },
          done(n, end) {
            const ms = trick(n, col); if (!end) return ms;
            ctx.later(() => { a.word(TEXT.party, k.W / 2, k.H * 0.14); const z = Math.min(k.W * 0.21, k.H * 0.34); saved.forEach((c, i) => { const p = mk("abr-pop", k.stage), s = document.createElement("span"), x = k.W * (i + 0.5) / saved.length - z / 2, y = k.H * 0.42 - z / 2; s.textContent = c.emoji; p.style.fontSize = `${z}px`; p.style.zIndex = 20; p.appendChild(s); p.style.transform = `translate(${x}px, ${y}px)`; p.animate([{ rotate: "-9deg" }, { rotate: "9deg", translate: "0 -18px" }], { duration: 300, direction: "alternate", iterations: Infinity, easing: "ease-in-out" }); }); puff(18); [523, 523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.14, "square", 0.09, i * 0.15)); }, 3000); return 5100;
          },
          wrong(other) {
            const O = other.toUpperCase(), c = a.cur, it = ctx.items.find((q) => String(q.text).toUpperCase() === O), q = it && T.fairPics(it)[0];
            if (T.same(O, c.v)) { bub(TEXT.idea); ctx.say(`Good idea! But ${c.name} starts with ${c.it.say || c.v.toUpperCase()}.`); tone(660, 0.12, "triangle", 0.1); return 2600; } // (k for cat: the right sound, so no mistake)
            dive("#a9b36a"); ctx.later(() => { pop(q ? q.emoji : "🧦", 1500); a.word(TEXT.oops, k.W * (wide() ? 0.27 : 0.5), k.H * 0.1, true); mood("sad"); sweep(420, 160, 0.5, "sawtooth", 0.1); ctx.say(q ? `${q.word}! No, we need ${c.name}!` : `Uh oh! We need ${c.name}!`); }, 1420); ctx.later(() => { hat.className = "abr-hat wig"; mood(""); }, 3150); return 3200;
          },
          timeout() { says(""); mood("sad"); k.card.innerHTML = card(true); a.word(TEXT.late, k.W / 2, k.H * 0.2, true); sweep(700, 160, 0.9, "triangle", 0.12); },
        };
      }, { picks, example, rounds: true });
    },
  });
})();
