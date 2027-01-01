// SPELL BOOK (2027-01-01): freehand writing (js/tracer.js, `free`): spell a whole CVC word, one BIG letter at a time (the checker reads single
// letters, and small hands need the room). A witch says the word; write each letter in her spell book and it jumps into the cauldron. Three
// letters: BOOM, the thing itself flies out. Surely another letter: the cauldron spits it out, YUCK!. A letter that makes the same
// sound (k for cat) is no mistake: "Good idea!", then the dots. 2 words, 6 letters. Only words with a picture.
(function () {
  const TEXT = {
    name: { en: "Spell Book" }, icon: "🧙", instruction: { en: "SPELL THE\nWORD!" },
    howTo: { en: { steps: [["👂", "Listen to the word, like \"cat\"."], ["✍️", "Write its letters in the spell book, one at a time. What comes first? What's next?"], ["💥", "After 3 letters, BOOM! The magic works. Make 2 spells."]], tips: ["Say the word slowly: c, a, t.", "Messy is fine! If the game can't read it, dots appear to help.", "Tap the card to hear the word again."] } },
    go: "YOUR TURN!", watch: "WATCH ME!", part: "ONE MORE LINE!", dot: "ADD THE DOT!", dots: "LIKE THIS!", plop: ["PLOP!", "BLOOP!"], boom: ["KABOOM!", "IT WORKED!"], yuck: "YUCK!", idea: "GOOD IDEA!", party: "MAGIC!", late: "FIZZLE...",
  };
  const COL = ["#ff5c93", "#2fb8ff", "#ff9a1f"], BREW = ["#7be04a", "#ffd23f", "#ff7ab0"];
  const CSS = `
  .spb .wk-stage { background:linear-gradient(#0000 0 82%, #111 82% calc(82% + 5px), #6b4a2e 0), radial-gradient(circle at 24% 62%, #a7ff6a44, #0000 40%), repeating-linear-gradient(0deg, #0003 0 4px, #0000 4px 52px), repeating-linear-gradient(90deg, #0002 0 4px, #0000 4px 96px), #4b3f72; }
  .spb-pad { position:absolute; box-sizing:border-box; background:linear-gradient(90deg, #0000 0 6%, #d9b98a 6% calc(6% + 3px), #0000 0), #fff3d6; border:6px solid #111; border-radius:10px 22px 22px 10px; box-shadow:-9px 9px 0 -2px #8a2fb0, -9px 9px 0 3px #111; }
  .spb-pot { position:absolute; left:0; top:0; z-index:6; pointer-events:none; } .spb-pot svg { width:100%; height:100%; overflow:visible; transform-origin:50% 100%; } .spb-pot .brew { transition:fill .3s; } .spb-pot .bb { animation:spb-bb 1s ease-in-out infinite alternate; } .spb-pot.mad svg { animation:spb-mad .07s linear infinite alternate; } .spb-pot.gulp svg { animation:spb-gulp .22s ease-in-out 2 alternate; }
  .spb-wit { position:absolute; left:0; top:0; z-index:3; pointer-events:none; } .spb-wit svg { width:100%; height:100%; overflow:visible; transform-origin:50% 100%; animation:spb-bob 1s ease-in-out infinite alternate; }
  .spb-pop { position:absolute; left:0; top:0; z-index:12; line-height:1; pointer-events:none; }
  @media (max-width:480px) { .spb .wk-pip { width:15px; height:15px; font-size:8px; border-width:2px; } }
  @keyframes spb-bb { to { transform:translateY(-6px); } } @keyframes spb-mad { from { transform:translateX(-5px); } to { transform:translateX(5px) scaleY(1.05); } } @keyframes spb-gulp { to { transform:scale(1.08, .9); } } @keyframes spb-bob { from { transform:rotate(-2deg); } to { transform:rotate(3deg); } }
  `;
  const POT = '<svg viewBox="0 0 200 160"><g stroke="#111" stroke-width="6" stroke-linejoin="round"><path d="M44 132L34 156M156 132L166 156" stroke-width="14" stroke-linecap="round"/><path d="M26 34Q-4 96 50 138Q100 158 150 138Q204 96 174 34Z" fill="#33333f"/><path d="M48 70Q40 98 58 116" fill="none" stroke="#6a6a7d" stroke-width="8" stroke-linecap="round"/><ellipse cx="100" cy="32" rx="86" ry="20" fill="#4a4a5a"/><ellipse class="brew" cx="100" cy="31" rx="70" ry="13" fill="#7be04a"/></g><g class="bb" fill="#eaffd8" stroke="#111" stroke-width="4"><circle cx="70" cy="26" r="9"/><circle cx="118" cy="24" r="12"/><circle cx="142" cy="30" r="6"/></g></svg>';
  const WITCH = '<svg viewBox="0 0 130 180"><g stroke="#111" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M10 180Q14 116 65 114Q116 116 120 180Z" fill="#5a2f8a"/><path d="M22 78Q14 120 30 136L40 96ZM108 78Q116 120 100 136L90 96Z" fill="#ff8a1f"/><circle cx="65" cy="88" r="38" fill="#8fd860"/><path d="M65 92Q92 96 88 108Q72 112 62 102Z" fill="#79c24a"/><path d="M42 110Q62 126 84 114" fill="none"/><circle cx="48" cy="80" r="13" fill="#fff"/><circle cx="82" cy="78" r="16" fill="#fff"/><path d="M4 62Q65 40 126 62Q66 78 4 62Z" fill="#33224f"/><path d="M30 56L74 0L82 18L100 56Q64 66 30 56Z" fill="#33224f"/><path d="M32 50Q64 60 98 50" fill="none" stroke="#ffd23f" stroke-width="8"/></g><circle cx="51" cy="82" r="6"/><circle cx="79" cy="81" r="7"/></svg>';
  const QUILL = '<svg viewBox="0 0 50 130" style="position:absolute;width:48px;height:125px;margin:-2px 0 0 -24px;transform:rotate(-26deg);transform-origin:50% 2px"><path d="M25 2L20 40Q-2 70 22 126Q52 84 30 40Z" fill="#fff" stroke="#111" stroke-width="4" stroke-linejoin="round"/><path d="M25 2L24 110" stroke="#111" stroke-width="3"/><path d="M25 1L21 24H29Z" fill="#5a2f8a" stroke="#111" stroke-width="3"/></svg>';
  registerMicrogame({
    id: "spell-book", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base, contentTypes: ["cvc"], skill: "spell", duration: 75000, hardBonusMs: 12000,
    start(ctx) {
      const T = window.Tracer, { spell } = window.WordKit, letters = (it) => [0, 1, 2].map((i) => ({ it, i, key: it.text[i], v: it.text[i], word: it.text, emoji: it.emoji, name: it.say || it.text, sound: it.say || it.text, big: false }));
      const picks = () => T.cvcWords(ctx, 2, (it) => it.emoji).flatMap(letters), example = (P) => { const it = ["cat", "dog", "sun", "bed", "pig"].filter((w) => !P.some((p) => p.word === w)).map((w) => ctx.items.find((q) => q.text === w)).find(Boolean) || { text: "cat", emoji: "🐱" }; return letters(it)[0]; };
      return T.start(ctx, "spb", CSS, (a) => {
        const { mk, host, k } = a, { tone, sweep, noise, slam } = ctx.sfx, pad = mk("spb-pad", null), wit = mk("spb-wit", k.stage, WITCH), pot = mk("spb-pot", k.stage, POT), says = window.Alive.talk(a), saved = []; k.stage.insertBefore(pad, host);
        let L = null, last = 0; const wide = () => k.W > k.H * 1.05, hear = () => ctx.say(`${a.cur.name}!`), brew = (c) => { pot.querySelector(".brew").style.fill = c; }, pots = (c) => { pot.className = "spb-pot"; void pot.offsetWidth; if (c) pot.classList.add(c); };
        // The word so far: written letters, then a hole for each one to come
        const so = (n, c = a.cur) => [0, 1, 2].map((i) => (i < n ? c.word[i] : i === n ? "<b>_</b>" : "_")).join(" "), card = (n) => `<span><span>${a.cur.emoji}</span> ${so(n)}</span>`;
        const bub = (t) => says(t, L.wx + L.wz * 0.5, L.wy + L.wz * 0.02, Math.max(17, Math.min(30, L.wz * 0.22)));
        const splash = (c, n = 9) => { for (let i = 0; i < n; i++) a.bit({ x: L.px, y: L.py, size: 18, css: `background:${c};border:3px solid #111;border-radius:50%;box-sizing:border-box;`, dx: (Math.random() - 0.5) * L.pz * 1.3, dy: -110, fall: 130, ms: 750 }); };
        function jump(color) { const c = window.Alive.creature(a, a.drawing(), color); a.inkEl.style.display = "none"; says(""); sweep(300, 900, 0.3, "sine", 0.12); ctx.later(() => c.hop(L.px, L.py + L.pz * 0.04, L.pz * 0.5, 400), 200); return c; }
        const sink = (c) => { c.el.animate([{ transform: c.css() }, { transform: `translate(${c.x + c.w * c.s / 2}px, ${L.py + 6}px) scale(.03)` }], { duration: 190, fill: "forwards" }); ctx.later(() => c.el.remove(), 200); };
        function drop(i, color) { const c = jump(color); ctx.later(() => { sink(c); noise(0.25, "lowpass", 900, 200, 0.35); tone(180 + i * 60, 0.18, "sine", 0.2); splash(BREW[i]); brew(BREW[i]); pots("gulp"); k.card.innerHTML = card(i + 1); if (i < 2) a.word(TEXT.plop[i], L.px, L.py - L.pz * 0.3); }, 640); }
        return {
          free: true, w: 13, tool: QUILL, guide: ["#0000", "#a07a4a"], layers: () => [{ c: "#3b1a63", w: 13 }, { c: "#b48cf0", w: 2.6, off: -2.6, o: 0.8 }],
          card: () => card(a.cur.i + (a.done ? 1 : 0)), hear, name: (p) => (p.i < 2 ? `${spell.sayLetter(p.v)}!` : `${p.word.split("").map(spell.sayLetter).join(", ")}. ${p.name}!`), check: (own, p) => (p.v === "i" ? window.Scribble.check(own, "i") : window.Scribble.either(own, p.v)),
          asks(b, name, l, n) { const i = a.cur.i; bub(n < 0 ? TEXT.watch : so(i)); ctx.later(() => ctx.say(n < 0 ? `Watch me! ${name}!` : i ? `${name}! What's next?` : `${n ? "" : "Your turn! "}Spell ${name}! What comes first?`), i ? 0 : 200); if (!n) a.word(TEXT.go, a.box.x, k.H * (wide() ? 0.3 : 0.6)); },
          helps(kind) { a.inkEl.style.display = ""; const dot = kind === "part" && a.cur.v === "i" && a.cur.strokes[0].done; bub(TEXT[dot ? "dot" : kind]); ctx.say(dot ? "Add the dot!" : kind === "part" ? "One more line!" : `Like this! ${a.cur.name}!`); },
          layout(W, H) {
            const w = wide(), pw = w ? W * 0.45 : W * 0.88, ph = w ? H * 0.86 : H * 0.49, px = w ? W * 0.525 : W * 0.075, py = w ? H * 0.06 : H * 0.48, pz = w ? Math.min(W * 0.26, H * 0.44) : Math.min(W * 0.42, H * 0.24), wz = pz * 0.72, fl = w ? H * 0.95 : H * 0.455;
            L = { pz, wz, px: w ? W * 0.34 : W * 0.68, py: fl - pz * 0.65, wx: W * 0.03, wy: fl - wz * 1.38 }; pad.style.cssText = `left:${px}px;top:${py}px;width:${pw}px;height:${ph}px`; pot.style.width = `${pz}px`; pot.style.height = `${pz * 0.8}px`; pot.style.transform = `translate(${L.px - pz / 2}px, ${fl - pz * 0.8}px)`; wit.style.width = `${wz}px`; wit.style.height = `${wz * 1.385}px`; wit.style.transform = `translate(${L.wx}px, ${L.wy}px)`; return { x: px + pw * 0.52, y: py + ph / 2, w: pw * 0.62, h: ph * 0.7 };
          },
          paint() { const t = performance.now(); if (t - last < 60) return; last = t; noise(0.06, "bandpass", 2400 + Math.random() * 900, 1700, 0.09); },
          next(n, eg) { a.inkEl.style.display = ""; if (!a.cur.i) brew("#7be04a"); noise(0.18, "bandpass", 900, 2200, 0.15); pad.animate([{ transform: "rotateY(50deg)", transformOrigin: "0 50%" }, { transform: "none", transformOrigin: "0 50%" }], { duration: 240 }); return eg || !a.cur.i ? 420 : 200; },
          intro() { drop(0, "#ffb02e"); return 1900; },
          done(n, end) {
            const c = a.cur, i = c.i; drop(i, COL[i]); if (i < 2) return 1250; const q = saved.length; saved.push(c);
            ctx.later(() => { pots("mad"); sweep(120, 700, 0.6, "sawtooth", 0.1); }, 1000);
            ctx.later(() => { pots(); slam(); noise(0.5, "lowpass", 1400, 150, 0.5); splash("#ffd23f", 16); a.word(TEXT.boom[q % 2], k.W * (wide() ? 0.28 : 0.5), k.H * 0.1); ctx.say(`${c.name}!`); const z = L.pz * 0.9, p = mk("spb-pop", k.stage), s = document.createElement("span"), x = L.px - z / 2, y = Math.max(4, L.py - z); s.textContent = c.emoji; p.style.fontSize = `${z}px`; p.appendChild(s); p.style.transform = `translate(${x}px, ${y}px)`; p.animate([{ transform: `translate(${x}px, ${L.py}px) scale(.1)` }, { transform: `translate(${x}px, ${y - 24}px) scale(1.2) rotate(-12deg)`, offset: 0.6 }, { transform: p.style.transform }], { duration: 480 }); ctx.later(() => p.remove(), 1500); [523, 659, 784, 1047].forEach((f, j) => tone(f, 0.15, "square", 0.09, j * 0.09)); }, 1650);
            if (!end) return 3250;
            ctx.later(() => { a.word(TEXT.party, k.W / 2, k.H * 0.12); const z = Math.min(k.W * 0.3, k.H * 0.36); saved.forEach((w, j) => { const p = mk("spb-pop", k.stage), s = document.createElement("span"), b = mk("wk-lab", null); s.textContent = w.emoji; b.textContent = w.word; b.style.fontSize = `${z * 0.34}px`; p.append(s, b); p.style.cssText = `font-size:${z}px;text-align:center;z-index:20`; p.style.transform = `translate(${k.W * (j + 0.5) / saved.length - p.offsetWidth / 2}px, ${k.H * 0.5 - p.offsetHeight / 2}px)`; p.animate([{ rotate: "-8deg" }, { rotate: "8deg", translate: "0 -16px" }], { duration: 300, direction: "alternate", iterations: Infinity, easing: "ease-in-out" }); }); [523, 523, 659, 784, 1047, 784, 1047].forEach((f, j) => tone(f, 0.14, "square", 0.09, j * 0.15)); }, 3200); return 5200;
          },
          wrong(other) {
            const c = a.cur, O = other.toUpperCase(); if (T.same(O, c.v)) { bub(TEXT.idea); ctx.say(`Good idea! But ${c.name} uses ${spell.sayLetter(c.v)}.`); tone(660, 0.12, "triangle", 0.1); return 2500; }
            const m = jump("#a9b36a"); ctx.later(() => { pots("mad"); m.el.classList.add("sad"); sweep(420, 160, 0.5, "sawtooth", 0.1); ctx.say(`Uh oh! Not ${spell.sayLetter(other)}. ${c.name}!`); }, 640);
            ctx.later(() => { pots(); a.word(TEXT.yuck, L.px, L.py - L.pz * 0.35, true); splash("#a9b36a"); slam(); m.el.animate([{ transform: m.css() }, { transform: `translate(${m.x - k.W * 0.1}px, ${-k.H * 0.5}px) scale(${m.s}) rotate(-700deg)` }], { duration: 600, easing: "ease-out", fill: "forwards" }); }, 1500); ctx.later(() => { m.el.remove(); }, 2150); return 2300;
          },
          timeout() { says(""); k.card.innerHTML = card(3); a.word(TEXT.late, k.W / 2, k.H * 0.2, true); brew("#8a93a3"); sweep(700, 160, 0.9, "triangle", 0.12); },
        };
      }, { picks, example, rounds: true });
    },
  });
})();
