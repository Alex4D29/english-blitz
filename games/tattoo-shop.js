// TATTOO SHOP (2027-01-01): freehand writing (js/tracer.js, `free`) for SIGHT WORDS. A huge tough pirate wants a word tattooed on his chest. LOOK! The
// whole word is there for a moment (you can't work out "said" by listening), then one letter vanishes: s a _ d. Write it from memory: it hops
// into the gap and he flexes, ARRR!. Surely another letter: his lip wobbles and he cries for his MUMMY!, then the dots. 3 words.
(function () {
  const TEXT = {
    name: { en: "Tattoo Shop" }, icon: "💪", instruction: { en: "WRITE THE\nMISSING LETTER!" },
    howTo: { en: { steps: [["👀", "Look at the word on the pirate's chest. Remember it!"], ["❓", "Oh no! One letter has gone."], ["✍️", "Write that letter, all by yourself, and he shows off his muscles! Do 3 words."]], tips: ["Messy is fine! If the game can't read it, dots appear to help.", "Tap the card to hear the word again.", "He looks tough... but he isn't!"] } },
    look: "LOOK!", go: "WRITE IT!", part: "ONE MORE LINE!", dot: "ADD THE DOT!", dots: "LIKE THIS!", yay: ["ARRR!", "LOVE IT!", "SO COOL!"], bad: "MUMMY!", party: "TOUGH GUY!", late: "HURRY UP!",
  };
  const COL = ["#ff5c93", "#2fb8ff", "#ff9a1f"];
  const CSS = `
  .tat .wk-stage { background:linear-gradient(#0000 0 80%, #111 80% calc(80% + 5px), #7a4b2a 0), repeating-linear-gradient(90deg, #a8693a 0 70px, #955a2f 70px 74px); }
  .tat-pad { position:absolute; box-sizing:border-box; background:#fff6dc; border:5px solid #111; border-radius:12px; box-shadow:0 7px 0 #0003; }
  .tat-guy { position:absolute; left:0; top:0; z-index:3; pointer-events:none; } .tat-guy svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; } .tat-guy .cry, .tat-guy.sob .ok { display:none; } .tat-guy.sob .cry { display:block; } .tat-guy .arm { transform-box:fill-box; }
  .tat-guy.flex { animation:tat-flex .28s ease-in-out infinite alternate; } .tat-guy.sob { animation:tat-sob .09s linear infinite alternate; } .tat-guy .drop { animation:tat-drop .5s linear infinite; }
  .tat-w { position:absolute; left:0; top:0; z-index:4; display:flex; color:#173a8a; line-height:1; pointer-events:none; } .tat-w span { box-sizing:border-box; width:var(--tc); height:calc(var(--tc) * 1.25); font-size:var(--tc); display:flex; align-items:center; justify-content:center; } .tat-w .gap { border:5px dashed #e8173c; border-radius:14px; background:#fff9; color:#e8173c; } .tat-w .gone { visibility:hidden; }
  .tat-pop { position:absolute; left:0; top:0; z-index:5; pointer-events:none; }
  @keyframes tat-flex { from { translate:0 0; } to { translate:0 -10px; } } @keyframes tat-sob { from { translate:-3px 0; } to { translate:3px 2px; } } @keyframes tat-drop { from { transform:translateY(0); } to { transform:translateY(60px); opacity:0; } }
  `;
  const GUY = '<svg viewBox="0 0 320 280"><g stroke="#111" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M44 132Q0 128 6 84Q8 62 30 60L36 42Q50 34 58 46L56 72Q46 92 72 104Z" fill="#f2ad7e"/><path d="M276 132Q320 128 314 84Q312 62 290 60L284 42Q270 34 262 46L264 72Q274 92 248 104Z" fill="#f2ad7e"/><path d="M34 128Q60 92 120 96H200Q260 92 286 128Q292 210 262 280H58Q28 210 34 128Z" fill="#f2ad7e"/><path d="M58 262H262V280H58Z" fill="#2b2f45"/><rect x="142" y="256" width="36" height="28" rx="5" fill="#ffd23f"/><path d="M104 58Q104 110 160 112Q216 110 216 58Z" fill="#f2ad7e"/><path d="M106 72Q112 122 160 124Q208 122 214 72Q196 86 160 84Q124 86 106 72Z" fill="#4a2b18"/><path d="M98 56Q100 4 160 4Q220 4 222 56Q160 36 98 56Z" fill="#e8173c"/><path d="M220 48L250 38L244 56L256 70L222 58Z" fill="#e8173c"/><circle cx="216" cy="82" r="9" fill="none" stroke="#ffd23f"/><circle cx="140" cy="58" r="15" fill="#fff"/><circle cx="182" cy="56" r="18" fill="#fff"/></g><g fill="#fff"><circle cx="134" cy="22" r="5"/><circle cx="162" cy="16" r="5"/><circle cx="190" cy="24" r="5"/></g><circle cx="144" cy="61" r="6"/><circle cx="179" cy="59" r="7"/><g class="ok" stroke="#111" stroke-width="5" stroke-linecap="round"><path d="M122 42L152 48M200 38L170 46"/><path d="M136 94Q160 112 186 94Z" fill="#fff" stroke-linejoin="round"/></g><g class="cry"><path d="M122 46L150 36M202 44L172 34" stroke="#111" stroke-width="5" stroke-linecap="round"/><ellipse cx="160" cy="102" rx="22" ry="15" fill="#5a1020" stroke="#111" stroke-width="5"/><g class="drop" fill="#5fd0ff" stroke="#111" stroke-width="3"><path d="M128 74q-10 16 0 20q10-4 0-20zM196 76q-10 16 0 20q10-4 0-20z"/></g></g></svg>';
  const GUN = '<svg viewBox="0 0 60 120" style="position:absolute;width:52px;height:104px;margin:-2px 0 0 -26px;transform:rotate(-26deg);transform-origin:50% 2px"><path d="M30 2V30" stroke="#111" stroke-width="5"/><g stroke="#111" stroke-width="5" stroke-linejoin="round"><path d="M20 26h20l-4 22H24z" fill="#b8c2cf"/><rect x="18" y="46" width="24" height="66" rx="9" fill="#8a5cf0"/><circle cx="46" cy="60" r="10" fill="#ffd23f"/></g></svg>';
  registerMicrogame({
    id: "tattoo-shop", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base, contentTypes: ["hfw"], skill: "spell", duration: 48000, hardBonusMs: 8000,
    start(ctx) {
      const { spell } = window.WordKit, SHOW = (ctx.speed || 1) >= 1.75 ? 1400 : 2100, okay = (it) => /^[a-z]{2,6}$/.test(it.text) && /[^l]/.test(it.text);
      const pick = (it, at) => ({ it, at, key: it.text[at], v: it.text[at], word: it.text, name: it.say || it.text, sound: it.say || it.text, big: false });
      // (never an l: one line on its own could be half of anything)
      const picks = (n) => { const out = []; for (const it of ctx.items.filter(okay)) { if (out.length >= n) break; const at = ctx.shuffle([...it.text].map((c, i) => i).filter((i) => it.text[i] !== "l")); out.push(pick(it, at.find((i) => !out.some((p) => p.key === it.text[i])) ?? at[0])); } return out; };
      const example = (P) => { const w = ["go", "to", "no", "so", "on"].find((q) => !P.some((p) => p.word === q)) || "go"; return pick(ctx.items.find((q) => q.text === w) || { text: w }, w.indexOf("o")); };
      return window.Tracer.start(ctx, "tat", CSS, (a) => {
        const { mk, host, k } = a, { tone, sweep, noise, slam } = ctx.sfx, back = mk("", null, '<div class="tat-pad"></div>'), pad = back.firstChild, guy = mk("tat-guy", k.stage, GUY), row = mk("tat-w", k.stage), saved = []; k.stage.insertBefore(back, host); let L = null, last = 0, turn = 0, state = "full"; const wide = () => k.W > k.H * 1.05;
        const card = (full) => window.Tracer.gapCard(a.cur.word, a.cur.at, "", full), hear = () => ctx.say(`${a.cur.name}!`), top = () => k.H * (wide() ? 0.14 : 0.55);
        const draw = () => { if (!L) return; const c = a.cur, n = c.word.length, z = Math.min(L.cw / n, L.s * 78); row.style.setProperty("--tc", `${z}px`); row.innerHTML = [...c.word].map((l, i) => `<span class="${i !== c.at || state === "full" ? "" : state}">${i === c.at && state === "gap" ? "?" : l}</span>`).join(""); L.z = z; row.style.transform = `translate(${L.cx - z * n / 2}px, ${L.cy - z * 0.62}px)`; L.gx = L.cx - z * n / 2 + z * (c.at + 0.5); };
        const set = (s) => { state = s; draw(); }, mood = (m) => { guy.className = `tat-guy ${m}`; row.style.animation = m === "flex" ? "tat-flex .28s ease-in-out infinite alternate" : m === "sob" ? "tat-sob .09s linear infinite alternate" : ""; };
        function ink(color) { const me = window.Alive.creature(a, a.drawing(), color); a.inkEl.style.display = "none"; set("gone"); ctx.later(() => { sweep(300, 900, 0.35, "sine", 0.12); me.hop(L.gx, L.cy + L.z * 0.6, L.z * 1.15, 460); }, 240); return me; }
        function good(n, color, eg) {
          const me = ink(color), id = turn; if (!eg) saved.push(a.cur);
          ctx.later(() => { slam(); k.card.innerHTML = card(true); hear(); }, 740);
          ctx.later(() => { mood("flex"); me.el.classList.add("dance"); a.word(TEXT.yay[n % 3], L.cx, L.top + 22 * L.s); [196, 262, 330, 392, 523].forEach((f, i) => tone(f, 0.13, "square", 0.09, i * 0.1)); for (let i = 0; i < 8; i++) a.bit({ x: L.cx, y: L.cy, size: 26, text: i % 2 ? "💪" : "✨", dx: (Math.random() - 0.5) * 340 * L.s, dy: -130, fall: 130, ms: 950 }); }, 1250);
          ctx.later(() => { if (id === turn) me.el.remove(); }, 2700); return 2700;
        }
        return {
          free: true, late: true, big: () => card(true), clear() { turn++; mood(""); row.innerHTML = ""; }, w: 13, tool: GUN, guide: ["#0000", "#7d8fb0"], layers: () => [{ c: "#173a8a", w: 13 }, { c: "#7fa6ff", w: 2.4, off: -2.6, o: 0.8 }],
          card: () => card(a.done), hear, name: (p) => `${p.name}!`, check: (own, p) => (p.v === "i" ? window.Scribble.check(own, "i") : window.Scribble.either(own, p.v)),
          asks(b, name, l, i) { const id = turn; a.word(TEXT.look, L.cx, L.top + 22 * L.s); ctx.say(i < 0 ? `Watch me! ${name}!` : `${i ? "" : "Your turn! "}Look! ${name}!`); ctx.later(() => { if (id === turn && i >= 0) { a.word(TEXT.go, a.box.x, k.H * (wide() ? 0.3 : 0.62)); ctx.say("Which letter is missing?"); } }, SHOW + 250); },
          helps(kind) { a.inkEl.style.display = ""; const dot = kind === "part" && "ij".includes(a.cur.v) && a.cur.strokes[0].done; a.word(TEXT[dot ? "dot" : kind], a.box.x, top()); ctx.say(dot ? "Add the dot!" : kind === "part" ? "One more line!" : `Like this! ${a.cur.name}!`); },
          layout(W, H) {
            const w = wide(), pw = w ? W * 0.44 : W * 0.92, ph = w ? H * 0.88 : H * 0.48, px = w ? W * 0.54 : (W - pw) / 2, py = w ? H * 0.06 : H * 0.5, aw = w ? W * 0.52 : W, ah = w ? H * 0.94 : H * 0.47, s = Math.min(aw * 0.96 / 320, ah / 284), x = (aw - 320 * s) / 2, y = (w ? H : H * 0.49) - 280 * s;
            L = { s, top: y, cx: x + 160 * s, cy: y + 190 * s, cw: 216 * s, z: 0, gx: 0 }; guy.style.width = `${320 * s}px`; guy.style.height = `${280 * s}px`; guy.style.transform = `translate(${x}px, ${y}px)`; pad.style.cssText = `left:${px}px;top:${py}px;width:${pw}px;height:${ph}px`; draw(); return { x: px + pw / 2, y: py + ph / 2, w: pw * 0.62, h: ph * 0.7 };
          },
          paint() { const t = performance.now(); if (t - last < 60) return; last = t; tone(95 + Math.random() * 20, 0.07, "sawtooth", 0.07); },
          next() { turn++; const id = turn; a.inkEl.style.display = ""; mood(""); set("full"); row.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }); ctx.later(() => { if (id === turn) { set("gap"); sweep(900, 200, 0.25, "sine", 0.12); a.bit({ x: L.gx, y: L.cy, size: 40, text: "💨", dx: 40, dy: -60, fall: 0, ms: 600 }); } }, SHOW); return SHOW + 350; },
          intro() { return good(0, "#ffb02e", true); },
          done(n, end) {
            const ms = good(n, COL[n % 3]); if (!end) return ms;
            ctx.later(() => { row.innerHTML = ""; a.word(TEXT.party, L.cx, L.top + 22 * L.s); [196, 196, 262, 330, 392, 330, 523].forEach((f, i) => tone(f, 0.15, "square", 0.09, i * 0.14)); const h = 62 * L.s; saved.forEach((c, i) => { const e = mk("tat-pop", k.stage), b = mk("wk-lab", e); b.innerHTML = `${c.word.slice(0, c.at)}<b>${c.v}</b>${c.word.slice(c.at + 1)}`; b.style.fontSize = `${30 * L.s}px`; e.style.transform = `translate(${L.cx - e.offsetWidth / 2}px, ${L.cy - 66 * L.s + i * h * 0.72}px)`; e.animate([{ rotate: "-5deg" }, { rotate: "5deg" }], { duration: 300, direction: "alternate", iterations: Infinity, easing: "ease-in-out" }); }); }, 2700); return 4700;
          },
          wrong(other) {
            const c = a.cur, me = ink("#a9c26a"), o = other.toLowerCase(), made = c.word.slice(0, c.at) + o + c.word.slice(c.at + 1), real = spell.real(made) && !spell.rude(made);
            ctx.later(() => { mood("sob"); me.el.classList.add("sad"); a.word(TEXT.bad, L.cx, L.top + 22 * L.s, true); [0, 0.45, 0.9].forEach((t) => { tone(620, 0.2, "sawtooth", 0.08, t); tone(430, 0.22, "sawtooth", 0.08, t + 0.2); }); ctx.say(real ? `${made}? No, ${c.name}!` : `Uh oh! We need ${c.name}!`); }, 780);
            ctx.later(() => { noise(0.3, "bandpass", 900, 300, 0.4); me.el.animate([{ transform: me.css() }, { transform: `translate(${me.x - k.W * 0.3}px, ${-k.H * 0.5}px) scale(${me.s}) rotate(-600deg)` }], { duration: 600, easing: "ease-out", fill: "forwards" }); }, 2150); ctx.later(() => { me.el.remove(); mood(""); set("gap"); }, 2750); return 2800;
          },
          timeout() { set("full"); mood("sob"); k.card.innerHTML = card(true); a.word(TEXT.late, L.cx, L.top + 22 * L.s, true); sweep(700, 160, 0.9, "triangle", 0.12); },
        };
      }, { picks, example, rounds: true });
    },
  });
})();
