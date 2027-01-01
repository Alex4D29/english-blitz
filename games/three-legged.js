// THREE-LEGGED RACE (2027-01-01): freehand writing (js/tracer.js, `free`) for SOUNDS: both letters of a word's special sound (sh, ch, th, ng, nk; ee, oo,
// ai…), one at a time. They come alive, get tied together and win the race. The word shows with two holes (_ _ i p) and the voice says it.
// Your worry, 2027-01-01: "ee could sometimes be the same as ea". So sh, ch… are written from memory (nothing else fits), but for a vowel
// team two teams wait on the start line, NEVER two that sound the same: pick one and write it. And another sensible spelling (ea for
// ee) is no mistake: "Good idea! But tree uses double E", then the dots. Magic e isn't here: its letters aren't side by side. 3 words.
(function () {
  const TEXT = {
    name: { en: "Three-Legged Race" }, icon: "🏃", instruction: { en: "WRITE THE\nTWO LETTERS!" },
    howTo: { en: { steps: [["👂", "Listen to the word, like \"ship\". Two letters are missing. Together they make ONE sound!"], ["✍️", "Write the two letters, one at a time."], ["🏁", "They get tied together and RUN! Win 3 races."]], tips: ["Two teams at the start? Pick the one that fits the word, and write it.", "Messy is fine! If the game can't read it, dots appear to help.", "Tap the card to hear the word again."] } },
    go: "YOUR TURN!", watch: "WATCH ME!", part: "ONE MORE LINE!", dot: "ADD THE DOT!", dots: "LIKE THIS!", yay: ["WINNERS!", "WHAT A TEAM!", "PHOTO FINISH!"], trip: "WHOOPS!", idea: "GOOD IDEA!", party: "GOLD MEDAL!", late: "TOO SLOW!", tie: "TIED UP!",
  };
  // Another way to spell the same sound: the letter a child could sensibly write first (0) or second (1) instead
  const ALT = { ee: ["i", "a"], ai: ["", "y"], oa: ["", "w"], oo: ["u", "u"], ow: ["", "u"], or: ["a", "a"], ar: ["", ""], nk: ["", "c"], ch: ["t", ""] };
  const COL = [["#ff5c93", "#ffb02e"], ["#2fb8ff", "#8a5cf0"], ["#3fc35a", "#ff8a1f"]];
  const CSS = `
  .leg .wk-stage { background:linear-gradient(#8fdcff 0 30%, #7fd162 30% 62%, #d9633f 62%); }
  .leg-back { position:absolute; inset:0; width:100%; height:100%; } .leg-pad { position:absolute; box-sizing:border-box; background:#fff; border:5px solid #111; border-radius:14px; box-shadow:0 7px 0 #0003; } .leg-pad::before, .leg-pad::after { content:""; position:absolute; top:-5px; width:18px; height:18px; background:#b8c2cf; border:4px solid #111; border-radius:50%; } .leg-pad::before { left:12px; } .leg-pad::after { right:12px; }
  .leg-team { position:absolute; left:0; top:0; z-index:4; display:flex; pointer-events:none; } .leg-team > div { animation:leg-hop .5s ease-in-out infinite alternate; } .leg-team > div + div { margin-left:-10%; animation-delay:-.25s; }
  .leg-pop { position:absolute; left:0; top:0; z-index:12; line-height:1; pointer-events:none; } .leg-run { position:absolute; left:0; top:0; z-index:9; pointer-events:none; } .leg-tie { position:absolute; left:0; top:0; z-index:8; pointer-events:none; height:12px; background:#e8173c; border:4px solid #111; border-radius:8px; }
  .leg-show { position:absolute; inset:0; z-index:18; pointer-events:none; background:radial-gradient(circle at 50% 45%, #fff6b8, #ffd23f00 60%), linear-gradient(#8fdcff 0 62%, #7fd162 62%); } .leg-step { position:absolute; box-sizing:border-box; display:flex; align-items:center; justify-content:center; gap:.25em; background:#fff; color:#111; border:5px solid #111; border-radius:12px 12px 0 0; line-height:1; white-space:nowrap; } .leg-step b { color:#e8173c; font-weight:inherit; }
  @media (max-width:480px) { .leg .wk-pip { width:13px; height:13px; font-size:7px; border-width:2px; } .leg .wk-card { font-size:30px; padding:3px 6px; } .leg .wk-card > span { zoom:.8; } }
  @keyframes leg-hop { from { transform:rotate(-5deg); } to { transform:rotate(5deg) translateY(-7%); } }
  `;
  registerMicrogame({
    id: "three-legged", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base, contentTypes: ["sounds"], skill: "spell", duration: 80000, hardBonusMs: 12000,
    start(ctx) {
      const { spell } = window.WordKit, say = spell.sayLetter, both = (c) => (c[0] === c[1] ? `double ${say(c[0])}` : `${say(c[0])}, ${say(c[1])}`), okay = (it) => /^[a-z]{2}$/.test(it.chunk || "") && /^[a-z]{3,6}$/.test(it.text);
      const clash = (x, y) => [["oa", "ow"], ["oa", "or"], ["ar", "or"]].some((p) => p.includes(x) && p.includes(y)), letters = (it, rival) => [0, 1].map((i) => ({ it, i, rival, chunk: it.chunk, key: it.chunk[i], v: it.chunk[i], word: it.text, at: it.text.indexOf(it.chunk), emoji: it.emoji, name: it.say || it.text, sound: it.say || it.text, big: false }));
      const rivalOf = (it) => { if (it.kind !== "vowel") return ""; const all = ctx.shuffle([...new Set(ctx.items.filter((q) => q.kind === "vowel" && okay(q) && q.chunk !== it.chunk && !clash(q.chunk, it.chunk)).map((q) => q.chunk))]); return all.find((c) => c[0] !== it.chunk[0] && !spell.real(it.text.replace(it.chunk, c))) || all.find((c) => !spell.real(it.text.replace(it.chunk, c))) || ""; };
      const picks = () => { const all = ctx.items.filter(okay), out = []; for (const any of [false, true]) for (const it of all) if (out.length < 3 && !out.includes(it) && (any || !out.some((q) => q.chunk === it.chunk))) out.push(it); return out.flatMap((it) => letters(it, rivalOf(it))); };
      const example = (P) => { const it = ["ship", "chick", "king", "bath"].filter((w) => !P.some((p) => p.word === w)).map((w) => ctx.items.find((q) => q.text === w)).find(Boolean) || { text: "ship", emoji: "🚢", chunk: "sh" }; return letters(it, "")[0]; };
      return window.Tracer.start(ctx, "leg", CSS, (a) => {
        const { mk, host, k } = a, { tone, sweep, noise, slam } = ctx.sfx, back = mk("", null, '<svg class="leg-back"></svg><div class="leg-pad"></div>'), [bg, pad] = back.children, says = window.Alive.talk(a), saved = [], drawn = []; k.stage.insertBefore(back, host);
        let L = null, last = 0, first = null, teams = []; const wide = () => k.W > k.H * 1.05, hear = () => ctx.say(`${a.cur.name}!`), word = (n) => { const { word: w, at } = a.cur; return [...w].map((c, i) => (i < at || i > at + 1 ? c : i - at < n ? `<b>${c}</b>` : "<b>_</b>")).join(w.length > 5 ? "" : " "); };
        const card = (n) => `<span style="font-size:${a.cur.word.length > 5 ? 34 : 40}px"><span>${a.cur.emoji}</span> ${word(n)}</span>`, bub = (t) => says(t, L.x + L.w * 0.5, L.top + 46, Math.max(17, Math.min(28, L.z * 0.3))), stand = (me, i, ms) => me.hop(L.x + L.w * 0.5 + (i ? 1 : -1) * L.z * 0.46, L.lane, L.z, ms);
        const lineUp = () => teams.forEach((t, i) => { t.style.transform = `translate(${L.x + L.w * (i ? 0.56 : 0.04)}px, ${L.ty}px)`; });
        function setTeams() { teams.forEach((t) => t.remove()); teams = []; if (!a.cur.rival) return; teams = ctx.shuffle([a.cur.chunk, a.cur.rival]).map((c) => { const t = mk("leg-team", k.stage); [...c].forEach((l) => { const d = mk("", t); d.appendChild(window.Alive.pal(l, "var(--lz)")); }); t.dataset.c = c; return t; }); if (L) lineUp(); }
        function up(color) { const me = window.Alive.creature(a, a.drawing(), color); a.inkEl.style.display = "none"; says(""); me.el.classList.add("idle"); sweep(300, 900, 0.3, "sine", 0.12); return me; }
        // Both are here: tie them together, off they go through the ribbon
        function race(n, me) {
          const A = first, B = me, c = a.cur, z = L.z; first = null; teams.forEach((t) => t.animate([{ opacity: 1 }, { opacity: 0.25 }], { duration: 250, fill: "forwards" })); const tie = mk("leg-tie", k.stage); tie.style.width = `${z * 0.7}px`; tie.style.transform = `translate(${L.x + L.w * 0.5 - z * 0.35}px, ${L.lane - z * 0.2}px)`; a.word(TEXT.tie, L.x + L.w / 2, L.lane - z * 1.35); tone(660, 0.08, "square", 0.1); hear();
          ctx.later(() => { noise(0.12, "highpass", 2000, 900, 0.5); const dx = k.W - L.x - L.w * 0.5 + z * 1.4, run = (e, x, y, s) => e.animate([0, 1, 2, 3, 4, 5, 6].map((i) => ({ transform: `translate(${x + dx * i / 6}px, ${y - (i % 2 ? z * 0.16 : 0)}px) scale(${s})` })), { duration: 1150, easing: "ease-in", fill: "forwards" }); [A, B].forEach((q) => { if (q) { q.el.classList.replace("idle", "walk"); q.el.style.zIndex = 9; run(q.el, q.x, q.y, q.s); } }); run(tie, L.x + L.w * 0.5 - z * 0.35, L.lane - z * 0.2, 1); for (let i = 0; i < 9; i++) tone(200 + (i % 2) * 70, 0.05, "square", 0.1, i * 0.12); }, 700);
          ctx.later(() => { a.word(TEXT.yay[n % 3], k.W / 2, k.H * 0.12); slam(); [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.15, "square", 0.09, i * 0.09)); const pz = Math.min(k.W * 0.34, k.H * 0.36), p = mk("leg-pop", k.stage), s = document.createElement("span"), x = k.W / 2 - pz / 2, y = k.H * 0.26; s.textContent = c.emoji; p.style.fontSize = `${pz}px`; p.appendChild(s); p.style.transform = `translate(${x}px, ${y}px)`; p.animate([{ transform: `translate(${k.W}px, ${y}px) scale(.3) rotate(90deg)` }, { transform: `translate(${x - 20}px, ${y - 16}px) scale(1.12)`, offset: 0.7 }, { transform: p.style.transform }], { duration: 420, easing: "ease-out" }); ctx.later(() => p.remove(), 1250); }, 1850);
          ctx.later(() => { [A && A.el, B.el, tie].forEach((e) => e && e.remove()); }, 2000); return 3150;
        }
        return {
          free: true, w: 13, tool: `<div style="position:absolute;width:34px;height:112px;margin:-2px 0 0 -17px;transform:rotate(-26deg);transform-origin:50% 2px">${window.Alive.pen("#ff8a1f")}</div>`, guide: ["#0000", "#8a93a3"], layers: () => [{ c: COL[0][0], w: 13 }, { c: "#ffd0e0", w: 2.6, off: -2.6, o: 0.8 }],
          card: () => card(a.cur.i + (a.done ? 1 : 0)), hear, name: (p) => (p.i ? `${both(p.chunk)}. ${p.name}!` : `${say(p.v)}!`), check: (own, p) => (p.v === "i" ? window.Scribble.check(own, "i") : window.Scribble.either(own, p.v)),
          asks(b, name, l, n) { const i = a.cur.i; if (n < 0) bub(TEXT.watch); ctx.later(() => ctx.say(n < 0 ? `Watch me! ${name}!` : i ? `${name}! And the next letter?` : `${n ? "" : "Your turn! "}${name}! ${a.cur.rival ? "Which team fits?" : "What's missing?"}`), i ? 0 : 200); if (!n) a.word(TEXT.go, a.box.x, k.H * (wide() ? 0.3 : 0.6)); },
          helps(kind) { a.inkEl.style.display = ""; const dot = kind === "part" && a.cur.v === "i" && a.cur.strokes[0].done; a.word(TEXT[dot ? "dot" : kind], a.box.x, k.H * (wide() ? 0.14 : 0.53)); ctx.say(dot ? "Add the dot!" : kind === "part" ? "One more line!" : `Like this! ${say(a.cur.v)}.`); },
          layout(W, H) {
            const w = wide(), pw = w ? W * 0.45 : W * 0.9, ph = w ? H * 0.84 : H * 0.47, px = w ? W * 0.525 : (W - pw) / 2, py = w ? H * 0.07 : H * 0.505, sw = w ? W * 0.5 : W, z = w ? Math.min(W * 0.14, H * 0.27) : Math.min(W * 0.22, H * 0.16), lz = Math.min(sw * 0.22, H * (w ? 0.2 : 0.12)), lane = w ? H * 0.9 : H * 0.47; L = { x: 0, w: sw, z, lz, lane, top: H * 0.03, ty: w ? H * 0.36 : H * 0.13 }; k.stage.style.setProperty("--lz", `${lz}px`); pad.style.cssText = `left:${px}px;top:${py}px;width:${pw}px;height:${ph}px`;
            const t0 = w ? H * 0.68 : H * 0.34, t1 = w ? H : H * 0.49; let flags = ""; for (let i = 0; i < 16; i++) flags += `<path d="M${W * i / 16} ${H * 0.045}h${W / 16}l${-W / 32} ${H * 0.045}z" fill="${["#ff5c93", "#ffd23f", "#4fc3ff", "#7be04a"][i % 4]}" stroke="#111" stroke-width="3"/>`; bg.setAttribute("viewBox", `0 0 ${W} ${H}`); bg.innerHTML = `<rect width="${W}" height="${H}" fill="#7fd162"/><rect width="${W}" height="${H * (w ? 0.34 : 0.13)}" fill="#8fdcff"/>${flags}<rect x="-5" y="${t0}" width="${W + 10}" height="${t1 - t0}" fill="#d9633f" stroke="#111" stroke-width="5"/><path d="M0 ${(t0 + t1) / 2}H${W}" stroke="#fff" stroke-width="5" stroke-dasharray="26 18"/><path d="M${sw * 0.16} ${t0}V${t1}" stroke="#fff" stroke-width="9"/>`; lineUp(); if (first) stand(first, 0, 1); return { x: px + pw / 2, y: py + ph / 2, w: pw * 0.62, h: ph * 0.72 };
          },
          paint() { const t = performance.now(); if (t - last < 60) return; last = t; noise(0.06, "bandpass", 2100 + Math.random() * 900, 1500, 0.09); },
          next(n, eg) { a.inkEl.style.display = ""; if (!a.cur.i) { setTeams(); tone(784, 0.1, "triangle", 0.1); tone(1047, 0.12, "triangle", 0.1, 0.1); } return eg || !a.cur.i ? 420 : 150; },
          // (the example: the first letter by the child's side of the track, and its friend comes by itself)
          intro() { const me = up("#ffb02e"); ctx.later(() => stand(me, 0, 400), 250); first = me; const c = a.cur, f = window.Alive.pal(c.chunk[1], "var(--lz)"), e = mk("leg-team", k.stage); e.appendChild(f); e.style.transform = `translate(${L.x + L.w * 0.5 + L.z * 0.1}px, ${L.lane - L.lz}px)`; e.animate([{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1 }], { duration: 1000 }); ctx.later(() => { k.card.innerHTML = card(2); ctx.say(`${both(c.chunk)}. ${c.name}!`); me.el.classList.replace("idle", "dance"); }, 1000); ctx.later(() => { me.el.remove(); e.remove(); first = null; }, 2500); return 2600; },
          done(n, end) {
            const q = saved.length, i = a.cur.i; drawn.push({ lines: a.drawing(), col: COL[q % 3][i] }); const me = up(COL[q % 3][i]); k.card.innerHTML = card(i + 1); ctx.later(() => stand(me, i, 400), 220); if (!i) { first = me; return 900; } saved.push(a.cur); let ms = 700; ctx.later(() => race(q, me), ms); ms += 3150; if (!end) return ms;
            // The prize-giving: the letters the child drew, still in their pairs, dance on three steps (you, 2027-01-01: not the words)
            ctx.later(() => {
              const show = mk("leg-show", k.stage), N = saved.length, cw = k.W / N, z = Math.min(cw * 0.43, k.H * 0.36);
              saved.forEach((c, j) => {
                const top = k.H * [0.72, 0.64, 0.78][j % 3], mid = cw * (j + 0.5), b = mk("leg-step", show); b.innerHTML = `<span>${c.emoji}</span><span>${c.word.replace(c.chunk, `<b>${c.chunk}</b>`)}</span>`; b.style.cssText = `left:${mid - cw * 0.47}px;top:${top}px;width:${cw * 0.94}px;height:${k.H - top + 8}px;font-size:${Math.min(k.H * 0.1, cw * 0.94 / (c.word.length * 0.62 + 2.2))}px`;
                drawn.slice(j * 2, j * 2 + 2).forEach((d, m) => { const e = window.Alive.creature(a, d.lines, d.col, { parent: show }); e.hop(mid + (m ? 1 : -1) * z * 0.5, top + 4, z, 1); e.el.classList.add("dance"); e.el.firstChild.style.animationDelay = `${-(j * 2 + m) * 0.15}s`; });
              });
              a.word(TEXT.party, k.W / 2, k.H * 0.13); [523, 523, 659, 784, 1047, 784, 1047].forEach((f, j) => tone(f, 0.14, "square", 0.09, j * 0.15));
            }, ms); return ms + 3200;
          },
          wrong(other) {
            const c = a.cur, o = other.toLowerCase(); if ((ALT[c.chunk] || ["", ""])[c.i] === o) { a.word(TEXT.idea, a.box.x, k.H * (wide() ? 0.14 : 0.53)); ctx.say(`Good idea! But ${c.name} uses ${both(c.chunk)}.`); tone(660, 0.12, "triangle", 0.1); tone(880, 0.14, "triangle", 0.1, 0.1); return 2900; } // (ea for ee: the right sound, so no mistake)
            const me = up("#a9b36a"); ctx.later(() => stand(me, c.i, 400), 220); ctx.later(() => { slam(); a.word(TEXT.trip, L.x + L.w / 2, L.lane - L.z * 1.35, true); ctx.say(`Uh oh! Not ${say(o)}. ${c.name}!`); sweep(600, 150, 0.5, "sawtooth", 0.1); me.el.classList.add("sad"); me.el.animate([{ transform: me.css() }, { transform: `translate(${me.x + me.h * me.s * 0.8}px, ${L.lane - me.w * me.s * 0.5}px) scale(${me.s}) rotate(88deg)`, offset: 0.35 }, { transform: `translate(${me.x + me.h * me.s * 0.8}px, ${L.lane - me.w * me.s * 0.5}px) scale(${me.s}) rotate(88deg)`, offset: 0.75 }, { transform: `translate(${me.x}px, ${k.H + 40}px) scale(${me.s}) rotate(120deg)` }], { duration: 1500, fill: "forwards" }); }, 800); ctx.later(() => { me.el.remove(); }, 2350); return 2450;
          },
          timeout() { says(""); k.card.innerHTML = card(2); a.word(TEXT.late, k.W / 2, k.H * 0.2, true); sweep(700, 160, 0.9, "triangle", 0.12); },
        };
      }, { picks, example, rounds: true });
    },
  });
})();
