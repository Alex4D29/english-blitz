// WORD DOCTOR (2027-01-01): freehand writing (js/tracer.js, `free`) for CVC words; any word in the list works, because the patient is the WORD
// (you, 2027-01-01). Its first and last letters lie in a hospital bed with a hole between them: c _ t. Doctor Quack (a duck) says the word, its
// picture is on the chart (if it has one). Write the missing vowel on the pad: it hops into the hole, the three jump out of bed and the picture
// pops out. Surely another letter: they all go green, ACHOO!, it's sneezed out again, then the dots. If that made a real word
// (cut), the doctor reads it. 3 words: ALL BETTER!
(function () {
  const TEXT = {
    name: { en: "Word Doctor" }, icon: "🩺", instruction: { en: "WRITE THE\nMISSING LETTER!" },
    howTo: { en: { steps: [["🤒", "Oh no! The word is poorly. The letter in the middle is missing!"], ["👂", "Listen to the word, like \"cat\". What sound is in the middle?"], ["✍️", "Write that letter on the doctor's pad, all by yourself. Make 3 words better!"]], tips: ["The missing letter is always a, e, i, o or u.", "Messy is fine! If the game can't read it, dots appear to help.", "Tap the card to hear the word again."] } },
    go: "YOUR TURN!", watch: "WATCH ME!", part: "ONE MORE LINE!", dot: "ADD THE DOT!", dots: "LIKE THIS!", yay: ["QUACK! BETTER!", "HOORAY!", "GOOD AS NEW!"], achoo: "ACHOO!", yuck: "YUCK!", party: "ALL BETTER!", late: "OH NO!",
  };
  const COL = ["#ff5c93", "#2fb8ff", "#ff9a1f"], V = "aeiou";
  const CSS = `
  .doc .wk-stage { background:linear-gradient(#0000 0 74%, #7fb9b0 74% calc(74% + 6px), #b9e4dc 0), repeating-linear-gradient(90deg, #d5f5ef 0 60px, #c5ede6 60px 120px); }
  .doc-pad { position:absolute; box-sizing:border-box; background:repeating-linear-gradient(#0000 0 50px, #cfe3ff 50px 53px), #fff; border:5px solid #111; border-radius:12px; box-shadow:0 7px 0 #0003; } .doc-pad::before { content:""; position:absolute; left:50%; top:-16px; width:110px; height:28px; margin-left:-55px; box-sizing:border-box; background:#b8c2cf; border:5px solid #111; border-radius:10px; }
  .doc-bed { position:absolute; z-index:4; box-sizing:border-box; pointer-events:none; } .doc-bed i { position:absolute; box-sizing:border-box; border:5px solid #111; } .doc-bed .hd { left:0; top:0; width:100%; height:80%; background:#fff; border-radius:26px 26px 0 0; } .doc-bed .pl { left:6%; top:12%; width:88%; height:45%; background:#eaf3ff; border-radius:24px; } .doc-bed .lg { bottom:0; width:16px; height:26%; background:#8a98a8; } .doc-bed .lg.b { right:3%; } .doc-bed .lg.a { left:3%; }
  .doc-blk { position:absolute; z-index:8; box-sizing:border-box; pointer-events:none; background:repeating-linear-gradient(90deg, #5aa9ff 0 26px, #8cc6ff 26px 52px); border:5px solid #111; border-radius:14px 14px 8px 8px; } .doc-blk::before { content:""; position:absolute; left:-5px; right:-5px; top:-5px; height:26%; background:#fff; border:5px solid #111; border-radius:14px; }
  .doc-kid { position:absolute; left:0; top:0; z-index:6; width:var(--kz); height:var(--kz); pointer-events:none; } .doc-kid .sw { position:absolute; inset:0; transform-origin:50% 100%; animation:doc-sick 1.1s ease-in-out infinite alternate; } .doc-kid .th { position:absolute; left:58%; top:42%; font-size:calc(var(--kz) * .34); line-height:1; transform:rotate(50deg); }
  .doc-kid.green .sw { filter:sepia(1) hue-rotate(55deg) saturate(3); animation:doc-shake .08s linear infinite alternate; } .doc-kid.well .sw { animation:doc-well .3s ease-in-out infinite alternate; } .doc-kid.well .th { display:none; }
  .doc-gap { position:absolute; left:0; top:0; z-index:5; box-sizing:border-box; width:var(--kz); height:calc(var(--kz) * .95); border:6px dashed #e8173c; border-radius:18px; background:#fff9; color:#e8173c; display:flex; align-items:center; justify-content:center; padding-bottom:calc(var(--kz) * .2); font-size:calc(var(--kz) * .5); line-height:1; pointer-events:none; animation:doc-gap .6s ease-in-out infinite alternate; }
  .doc-duck { position:absolute; left:0; top:0; z-index:3; pointer-events:none; } .doc-duck svg { width:100%; height:100%; overflow:visible; } .doc-duck.quack .bk { animation:doc-bk .14s ease-in-out 8 alternate; } .doc-bk, .bk { transform-box:fill-box; transform-origin:50% 0; }
  .doc-chart { position:absolute; left:0; top:0; z-index:3; box-sizing:border-box; background:#fff; border:5px solid #111; border-radius:10px; display:flex; align-items:center; justify-content:center; line-height:1; pointer-events:none; } .doc-chart::before { content:""; position:absolute; top:-12px; width:40%; height:16px; background:#ff9a1f; border:4px solid #111; border-radius:6px; }
  .doc-pop { position:absolute; left:0; top:0; z-index:10; line-height:1; pointer-events:none; } .doc-pop > * { display:block; }
  @keyframes doc-sick { from { transform:rotate(-5deg); } to { transform:rotate(5deg) scaleY(.96); } } @keyframes doc-shake { from { transform:translateX(-4%); } to { transform:translateX(4%); } } @keyframes doc-well { from { transform:rotate(-12deg); } to { transform:rotate(12deg) translateY(-14%); } } @keyframes doc-gap { to { scale:1.06; } } @keyframes doc-bk { to { transform:scaleY(1.7); } }
  `;
  const DUCK = '<svg viewBox="0 0 130 170"><g stroke="#111" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M14 170Q8 98 65 96Q122 98 116 170Z" fill="#fff"/><path d="M65 100V170M48 99L65 126L82 99" fill="none"/><path d="M40 101Q36 140 56 142" fill="none" stroke="#3b4a63" stroke-width="6"/><circle cx="60" cy="143" r="8" fill="#b8c2cf"/><circle cx="65" cy="56" r="44" fill="#ffd93b"/><path d="M58 14Q56 0 66 3Q64 9 76 4Q74 12 70 14" fill="#ffd93b"/><path class="bk" d="M40 74Q65 92 92 74Q90 94 66 95Q42 94 40 74Z" fill="#e2701a"/><path d="M34 70Q65 50 98 70Q92 84 65 82Q38 84 34 70Z" fill="#ff9a1f"/><circle cx="46" cy="44" r="15" fill="#fff"/><circle cx="82" cy="42" r="18" fill="#fff"/><path d="M22 30Q65 14 108 30" fill="none" stroke="#3b4a63" stroke-width="7"/><circle cx="65" cy="20" r="12" fill="#dff1ff"/></g><circle cx="49" cy="46" r="6.5"/><circle cx="79" cy="45" r="7.5"/></svg>';
  registerMicrogame({
    id: "word-doctor", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base, contentTypes: ["cvc"], skill: "spell", duration: 48000, hardBonusMs: 8000,
    start(ctx) {
      const { spell } = window.WordKit, cvc = (it) => /^[a-z][aeiou][a-z]$/.test(String(it.text)) && (it.emoji || ctx.canSpeak !== false), pick = (it) => ({ it, key: it.text[1], v: it.text[1], word: it.text, name: it.say || it.text, sound: it.say || it.text, big: false });
      // Three words with three different vowels when there are (the chosen words of MY WORDS always come first, whatever their vowels)
      const picks = (n) => { const all = ctx.items.filter(cvc), F = window.Core.focus, out = all.filter((it) => F && F.has(it.text)).slice(0, n); for (const any of [false, true]) for (const it of all) if (out.length < n && !out.includes(it) && (any || !out.some((q) => q.text[1] === it.text[1]))) out.push(it); return out.map(pick); };
      const example = (P) => { const free = (w) => !P.some((p) => p.word === w), find = (w) => ctx.items.find((it) => it.text === w); return pick(["cat", "dog", "sun", "bed", "pig"].filter(free).map(find).find(Boolean) || { text: "cat", emoji: "🐱" }); };
      return window.Tracer.start(ctx, "doc", CSS, (a) => {
        const { mk, host, k } = a, { tone, sweep, noise, slam } = ctx.sfx, back = mk("", null, '<div class="doc-pad"></div><div class="doc-chart"></div><div class="doc-bed"><i class="lg a"></i><i class="lg b"></i><i class="hd"></i><i class="pl"></i></div>'), [pad, chart, bed] = back.children, duck = mk("doc-duck", k.stage, DUCK), blk = mk("doc-blk", k.stage), gap = mk("doc-gap", k.stage, "?"), says = window.Alive.talk(a), saved = []; k.stage.insertBefore(back, host);
        let L = null, kids = [], col = COL[0], last = 0, over = false, turn = 0; const wide = () => k.W > k.H * 1.05;
        const put = (e, x, y) => { e.style.transform = `translate(${x}px, ${y}px)`; }, mood = (m) => kids.forEach((q) => window.Mascot.mood(q.ms, m)), quack = () => { duck.classList.remove("quack"); void duck.offsetWidth; duck.classList.add("quack"); [0, 0.16].forEach((t) => { tone(430, 0.1, "sawtooth", 0.09, t); tone(300, 0.08, "sawtooth", 0.07, t + 0.06); }); };
        const bub = (t) => says(t, L.dx + L.dz * 0.5, L.dy + L.dz * 0.05, Math.max(17, Math.min(32, L.kz * 0.27))), word3 = (m) => `${a.cur.word[0]}<b>${m}</b>${a.cur.word[2]}`, hearIt = () => ctx.say(`${a.cur.name}!`);
        const seat = (i) => ({ x: L.x + (L.w - L.kz * 3.2) / 2 + i * L.kz * 1.1, y: L.y + L.kz * 0.12 });
        const place = () => { kids.forEach((q) => { const s = seat(q.i); put(q.el, s.x, s.y); }); const g = seat(1); put(gap, g.x, g.y); };
        const picture = (size) => { if (!a.cur.it.emoji) return null; const e = mk("doc-pop", k.stage), s = document.createElement("span"); s.textContent = a.cur.it.emoji; e.style.fontSize = `${size}px`; e.appendChild(s); return e; };
        const clear = () => { kids.forEach((q) => q.el.remove()); kids = []; };
        // The drawing comes alive and hops into the hole
        function hopIn(color) { const me = window.Alive.creature(a, a.drawing(), color), g = seat(1); a.inkEl.style.display = "none"; says(""); me.el.style.zIndex = 7; gap.style.visibility = "hidden"; ctx.later(() => { sweep(300, 900, 0.35, "sine", 0.12); me.hop(g.x + L.kz / 2, g.y + L.kz * 1.02, L.kz * 0.98, 480); }, 260); return me; }
        function heal(n, color, eg) {
          const me = hopIn(color), cur = a.cur, id = turn;
          ctx.later(() => { slam(); tone(523, 0.1, "square", 0.09); tone(784, 0.16, "square", 0.09, 0.09); k.card.innerHTML = cardOf(cur, true); hearIt(); }, 760);
          ctx.later(() => {
            quack(); a.word(TEXT.yay[n % 3], L.x + L.w / 2, L.y - L.kz * 0.25); mood("cheer"); kids.forEach((q) => q.el.classList.add("well")); me.el.classList.add("dance"); blk.animate([{ transform: "none" }, { transform: `translate(${-k.W * 0.3}px, ${-k.H * 0.9}px) rotate(-160deg)` }], { duration: 700, easing: "ease-out", fill: "forwards" }); sweep(200, 1200, 0.4, "triangle", 0.1); [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, "square", 0.08, 0.1 + i * 0.1));
            const z = L.kz * 1.5, p = picture(z); if (p) { const x = L.x + L.w / 2 - z / 2, y = L.y - z * 0.95; put(p, x, y); p.style.zIndex = 12; p.animate([{ transform: `translate(${x}px, ${L.y + L.kz * 0.4}px) scale(.1)` }, { transform: `translate(${x}px, ${y - 24}px) scale(1.2) rotate(12deg)`, offset: 0.6 }, { transform: p.style.transform }], { duration: 560 }); ctx.later(() => p.remove(), 1850); }
            for (let i = 0; i < 8; i++) a.bit({ x: L.x + L.w / 2, y: L.y + L.kz * 0.5, size: 26, text: i % 2 ? "💖" : "✨", dx: (Math.random() - 0.5) * L.w * 1.2, dy: -130, fall: 130, ms: 950 });
          }, 1350);
          if (!eg) saved.push({ cur });
          ctx.later(() => { if (id === turn && !over) { const all = [...kids.map((q) => q.el), me.el]; all.forEach((e) => e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: "forwards" })); ctx.later(() => all.forEach((e) => e.remove()), 260); } }, 3000); return 3250;
        }
        const cardOf = (p, full) => { const e = p.it.emoji; return `${e ? "" : "<small>LISTEN</small>"}<span>${e ? `<span>${e}</span> ` : full ? "" : "👂 "}${p.word[0]}<b>${full ? p.v : "_"}</b>${p.word[2]}</span>`; };
        return {
          free: true, w: 13, tool: `<div style="position:absolute;width:34px;height:112px;margin:-2px 0 0 -17px;transform:rotate(-26deg);transform-origin:50% 2px">${window.Alive.pen("#e8173c")}</div>`, guide: ["#0000", "#7d8fb0"], layers: () => [{ c: "#8f0f2a", w: 13 }, { c: "#ff8fa3", w: 2.4, off: -2.6, o: 0.8 }],
          card: (p) => cardOf(p, a.done), hear: hearIt, name: (p) => `${p.name}!`,
          // (a big vowel is fine too; but one line on its own is an i waiting for its dot, not a big I)
          check: (own, p) => (p.v === "i" ? window.Scribble.check(own, "i") : window.Scribble.either(own, p.v)),
          asks(b, name, l, i) { bub(i < 0 ? TEXT.watch : word3("_")); quack(); ctx.later(() => ctx.say(i < 0 ? `Watch me! ${name}!` : `${i ? "" : "Your turn! "}${name}! What's in the middle?`), 250); if (!i) a.word(TEXT.go, a.box.x, k.H * (wide() ? 0.3 : 0.6)); },
          helps(kind) { const dot = kind === "part" && a.cur.v === "i" && a.cur.strokes[0].done; bub(TEXT[dot ? "dot" : kind]); quack(); ctx.say(dot ? "Add the dot!" : kind === "part" ? "One more line!" : `Like this! ${a.cur.name}!`); },
          layout(W, H) {
            const w = wide(), pw = w ? W * 0.46 : W * 0.93, ph = w ? H * 0.88 : H * 0.5, px = w ? W * 0.52 : (W - pw) / 2, py = w ? H * 0.07 : H * 0.475, bw = w ? W * 0.46 : W * 0.93, kz = Math.min(bw / 3.7, H * (w ? 0.24 : 0.142)), by = w ? H * 0.94 - kz * 1.75 : H * 0.435 - kz * 1.45, x = w ? W * 0.03 : (W - bw) / 2;
            const dz = w ? Math.min(kz * 1.35, H * 0.3) : kz * 0.8; L = { x, y: by, w: bw, kz, dz, dx: x + bw * 0.06, dy: by - dz * 1.06 }; k.stage.style.setProperty("--kz", `${kz}px`);
            pad.style.cssText = `left:${px}px;top:${py}px;width:${pw}px;height:${ph}px`; bed.style.cssText = `left:${x}px;top:${by - kz * 0.12}px;width:${bw}px;height:${kz * (w ? 1.9 : 1.62)}px`; blk.style.cssText += `;left:${x - 4}px;top:${by + kz * 0.98}px;width:${bw + 8}px;height:${kz * 0.5}px`;
            duck.style.width = `${dz}px`; duck.style.height = `${dz * 1.31}px`; put(duck, L.dx, L.dy); const cz = dz * 0.86; chart.style.width = chart.style.height = `${cz}px`; chart.style.fontSize = `${cz * 0.62}px`; put(chart, x + bw - cz * 1.15, by - cz * 1.25); place(); return { x: px + pw / 2, y: py + ph * 0.5, w: pw * 0.62, h: ph * 0.7 };
          },
          paint() { const t = performance.now(); if (t - last < 60) return; last = t; noise(0.06, "bandpass", 2100 + Math.random() * 900, 1500, 0.09); },
          next(n, eg) {
            turn++; clear(); a.inkEl.style.display = ""; col = COL[n % 3]; const cur = a.cur; [0, 2].forEach((i) => { const el = mk("doc-kid", k.stage, '<div class="sw"></div><div class="th">🌡️</div>'), ms = window.Alive.pal(cur.word[i], "var(--kz)"); el.firstChild.appendChild(ms); kids.push({ el, ms, i }); el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350 }); }); mood("sad"); gap.style.visibility = ""; blk.getAnimations().forEach((m) => m.cancel()); chart.textContent = cur.it.emoji || "👂"; if (L) place();
            pad.animate([{ transform: `translateY(${k.H}px) rotate(5deg)` }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(.2,1.2,.4,1)" }); noise(0.25, "bandpass", 900, 2200, 0.18); return 450;
          },
          intro() { return heal(0, "#ffb02e", true); },
          done(n, end) {
            const ms = heal(n, col); if (!end) return ms;
            ctx.later(() => { // everybody's picture (or word) has a dance
              over = true; clear(); k.stage.querySelectorAll(".liv").forEach((e) => e.remove()); gap.style.visibility = "hidden"; quack(); a.word(TEXT.party, k.W / 2, k.H * 0.12); const z = Math.min(k.W * 0.24, k.H * 0.3); [523, 523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.14, "square", 0.09, i * 0.15));
              saved.forEach((q, i) => { const e = mk("doc-pop", k.stage), b = mk("wk-lab", null), x = k.W * (i + 0.5) / saved.length; if (q.cur.it.emoji) { const s = document.createElement("span"); s.textContent = q.cur.it.emoji; e.appendChild(s); } b.textContent = q.cur.word; b.style.fontSize = `${z * (q.cur.it.emoji ? 0.34 : 0.5)}px`; e.appendChild(b); e.style.cssText = `font-size:${z * 0.9}px;text-align:center;z-index:20`; put(e, x - e.offsetWidth / 2, k.H * 0.5 - e.offsetHeight / 2); e.animate([{ rotate: "-9deg" }, { rotate: "9deg", translate: "0 -16px" }], { duration: 300, direction: "alternate", iterations: Infinity, easing: "ease-in-out" }); });
            }, 3250); return 5400;
          },
          wrong(other) {
            const me = hopIn("#a9c26a"), w = a.cur.word, made = w[0] + other.toLowerCase() + w[2], real = V.includes(other.toLowerCase()) && spell.real(made) && !spell.rude(made), g = seat(1);
            ctx.later(() => { kids.forEach((q) => q.el.classList.add("green")); me.el.classList.add("sad"); a.word(TEXT.yuck, L.x + L.w / 2, L.y - L.kz * 0.2, true); sweep(420, 160, 0.5, "sawtooth", 0.1); ctx.say(real ? `${made}? No, ${a.cur.name}!` : `Uh oh! We need ${a.cur.name}!`); }, 820);
            ctx.later(() => { a.word(TEXT.achoo, L.x + L.w / 2, L.y - L.kz * 0.2, true); noise(0.4, "bandpass", 900, 300, 0.45); slam(); kids.forEach((q) => q.el.classList.remove("green")); me.el.animate([{ transform: me.css() }, { transform: `translate(${g.x + k.W * 0.3}px, ${-k.H * 0.5}px) scale(${me.s}) rotate(700deg)` }], { duration: 650, easing: "ease-out", fill: "forwards" }); }, 2300);
            ctx.later(() => { me.el.remove(); gap.style.visibility = ""; a.inkEl.style.display = ""; }, 2950); return 3000;
          },
          timeout() { says(""); mood("sad"); k.card.innerHTML = cardOf(a.cur, true); a.word(TEXT.late, L.x + L.w / 2, L.y - L.kz * 0.2, true); sweep(700, 160, 0.9, "triangle", 0.12); },
        };
      }, { picks, example });
    },
  });
})();
