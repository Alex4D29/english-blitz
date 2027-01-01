// WAVE GOODBYE (2027-01-01): freehand writing (js/tracer.js, `free`) from MEMORY. A letter is written in the sand; LOOK!; a big wave washes it away.
// Write it again: it comes alive and surfs off on the next wave, COWABUNGA!. Surely another letter (or the wrong size): a crab pinches
// it, OUCH!, then the dots. The card keeps BIG or little and a ?; tap it to hear the letter. 3 letters.
(function () {
  const TEXT = {
    name: { en: "Wave Goodbye" }, icon: "🌊", instruction: { en: "REMEMBER\nTHE LETTER!" },
    howTo: { en: { steps: [["👀", "Look at the letter in the sand. Remember it!"], ["🌊", "WHOOSH! A wave washes it away."], ["✍️", "Write it again, all by yourself, and it goes surfing! Do 3 letters."]], tips: ["Look at the size too: BIG or little?", "Messy is fine! If the game can't read it, dots appear to help.", "Forgot it? Tap the card to hear the letter."] } },
    look: "LOOK!", go: "WRITE IT!", part: "ONE MORE LINE!", dot: "ADD THE DOT!", dots: "LIKE THIS!", whoosh: "WHOOSH!", surf: ["COWABUNGA!", "SURF'S UP!", "WHEEE!"], ouch: "OUCH!", party: "BEACH PARTY!", late: "TIDE'S IN!",
  };
  const COL = ["#ff5c93", "#8a5cf0", "#ff8a1f"];
  const CSS = `
  .wav .wk-stage { background:radial-gradient(circle, #d9a95c 0 2px, #0000 3px) 0 0 / 34px 30px, radial-gradient(circle, #e8bf78 0 2px, #0000 3px) 17px 13px / 46px 38px, #f7d991; }
  .wav-sea { position:absolute; left:-5%; right:-5%; top:0; height:20%; z-index:1; background:linear-gradient(#1f8fd6, #4fc3ff); border-bottom:6px solid #111; } .wav-sea::after { content:""; position:absolute; left:0; right:0; bottom:0; height:13px; background:radial-gradient(circle at 50% 100%, #fff 0 15px, #0000 16px) 0 0 / 34px 13px; animation:wav-foam 1.6s ease-in-out infinite alternate; }
  .wav-pad { position:absolute; } .wav-show { position:absolute; inset:0; width:100%; height:100%; overflow:visible; z-index:3; pointer-events:none; }
  .wav-w { position:absolute; left:-5%; width:110%; top:0; height:125%; z-index:9; pointer-events:none; transform:translateY(-115%); background:linear-gradient(#4fc3ffee, #1f8fd6ee 88%, #7fd6ff); border-bottom:7px solid #111; border-radius:0 0 50% 50% / 0 0 9% 9%; } .wav-w::after { content:""; position:absolute; left:3%; right:3%; bottom:2px; height:30px; background:radial-gradient(circle at 50% 50%, #fff 0 17px, #0000 18px) 0 0 / 38px 30px; }
  .wav-bit { position:absolute; left:0; top:0; z-index:2; line-height:1; pointer-events:none; } .wav-board { position:absolute; left:0; top:0; z-index:5; pointer-events:none; } .wav-crab { position:absolute; left:0; top:0; z-index:11; line-height:1; pointer-events:none; }
  @keyframes wav-foam { to { transform:translateX(17px) translateY(4px); } }
  `;
  const BOARD = '<svg viewBox="0 0 160 36" width="100%" height="100%"><path d="M4 14Q80 34 156 6Q150 32 80 32Q20 32 4 14Z" fill="#ffe45c" stroke="#111" stroke-width="5" stroke-linejoin="round"/><path d="M34 24Q80 32 130 20" stroke="#e8173c" stroke-width="5" fill="none"/></svg>';
  const STICK = '<svg viewBox="0 0 40 120" style="position:absolute;width:40px;height:120px;margin:-2px 0 0 -20px;transform:rotate(-26deg);transform-origin:50% 2px"><path d="M17 2h6l5 114H12zM24 52l12-16" fill="#a8693a" stroke="#111" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  registerMicrogame({
    id: "wave-goodbye", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base, duration: 45000, hardBonusMs: 8000,
    start(ctx) {
      const SHOW = (ctx.speed || 1) >= 1.75 ? 1300 : 2000, WASH = 900;
      return window.Tracer.start(ctx, "wav", CSS, (a) => {
        const { mk, host, k } = a, { tone, sweep, noise, slam } = ctx.sfx, back = mk("", null, '<div class="wav-sea"></div><div class="wav-pad"></div>'), pad = back.children[1], show = document.createElementNS("http://www.w3.org/2000/svg", "svg"), wave = mk("wav-w", k.stage), says = window.Alive.talk(a), saved = []; k.stage.insertBefore(back, host); show.setAttribute("class", "wav-show"); host.appendChild(show);
        const bits = ["🐚", "⭐", "🏖️", "🪣"].map((t, i) => { const e = mk("wav-bit", back); e.textContent = i === 1 ? "🦀" : t; return e; }); let L = null, last = 0, turn = 0; const size = () => (a.cur.big ? "BIG" : "little"), sea = () => noise(0.9, "lowpass", 500, 1500, 0.4);
        const card = () => `<small>${size()}</small><span>${a.done ? a.cur.key : "?"}</span>`, groove = (lines) => { const s = a.box.s, d = lines.map((l) => (l.length < 2 ? `M${l[0]}h.1` : `M${l.map((p) => p.join(" ")).join("L")}`)).join(""); return [["#a8762f", 13], ["#c99548", 9.5]].map(([c, w]) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w * s}" stroke-linecap="round" stroke-linejoin="round"/>`).join(""); };
        const wash = () => { sea(); wave.animate([{ transform: "translateY(-115%)" }, { transform: "translateY(-6%)", offset: 0.45 }, { transform: "translateY(-6%)", offset: 0.58 }, { transform: "translateY(-115%)" }], { duration: WASH * 1.5, easing: "ease-in-out" }); };
        // It comes alive, jumps on a surfboard and rides along the sea
        function surf(n, color, eg) {
          const me = window.Alive.creature(a, a.drawing(), color), z = L.z, y = L.sea + z * 0.12, b = mk("wav-board", k.stage, BOARD); b.style.width = `${z * 1.3}px`; b.style.height = `${z * 0.3}px`; b.style.transform = `translate(${k.W * 0.16 - z * 0.65}px, ${y - z * 0.1}px)`; a.inkEl.style.display = "none"; me.el.classList.add("idle"); k.card.innerHTML = card(); sweep(300, 900, 0.3, "sine", 0.12);
          ctx.later(() => me.hop(k.W * 0.16, y, z, 480), 450); ctx.later(() => { a.word(TEXT.surf[n % 3], k.W / 2, k.H * 0.42); sea(); me.el.classList.replace("idle", "dance"); const go = (e, x0, y0, s) => e.animate([0, 1, 2, 3, 4].map((i) => ({ transform: `translate(${x0 + (k.W * 1.05) * i / 4}px, ${y0 + (i % 2 ? z * 0.1 : -z * 0.06)}px)${s ? ` scale(${s})` : ""} rotate(${i % 2 ? 6 : -6}deg)` })), { duration: 1150, easing: "linear", fill: "forwards" }); go(me.el, me.x, me.y, me.s); go(b, k.W * 0.16 - z * 0.65, y - z * 0.1); [523, 587, 659, 784, 880, 1047].forEach((f, i) => tone(f, 0.12, "square", 0.08, i * 0.1)); for (let i = 0; i < 9; i++) ctx.later(() => a.bit({ x: k.W * (0.16 + i * 0.1), y, size: 18, css: "background:#dff6ff;border:3px solid #111;border-radius:50%;box-sizing:border-box;", dx: -60, dy: -60, fall: 60, ms: 550 }), i * 110); }, 980);
          ctx.later(() => { me.el.getAnimations().forEach((m) => m.cancel()); me.el.style.visibility = "hidden"; b.remove(); if (eg) me.el.remove(); }, 2130); if (!eg) saved.push(me); return 2200;
        }
        return {
          free: true, late: true, big: (p) => `<small>${size()}</small><span>${p.key}</span>`, w: 13, tool: STICK, guide: ["#0000", "#7a5218"], layers: () => [{ c: "#a8762f", w: 13 }, { c: "#c99548", w: 9.5 }],
          card, hear: () => ctx.say(a.cur.name), name: (p) => `${p.name}!`, check: (own, p) => window.Scribble.sized(own, p.key),
          asks(b, name, l, i) { const id = turn; ctx.say(i < 0 ? `Watch me! ${name}!` : `${i ? "" : "Your turn! "}Look! ${name}!`); a.word(TEXT.look, k.W / 2, k.H * 0.28); ctx.later(() => { if (id === turn) { a.word(TEXT.whoosh, k.W / 2, k.H * 0.4); } }, SHOW); ctx.later(() => { if (id === turn && i >= 0) { a.word(TEXT.go, k.W / 2, k.H * 0.3); ctx.say("Now you write it!"); } }, SHOW + WASH * 1.3); },
          helps(kind) { a.inkEl.style.display = ""; const dot = kind === "part" && "ij".includes(a.cur.key) && a.cur.strokes[0].done, t = TEXT[dot ? "dot" : kind]; a.word(t, k.W / 2, k.H * 0.28); ctx.say(dot ? "Add the dot!" : kind === "part" ? "One more line!" : `Like this! ${a.cur.name}.`); },
          layout(W, H) {
            const z = Math.min(W * 0.2, H * 0.19), pw = Math.min(W * 0.8, H * 1.1), ph = H * 0.72; L = { sea: H * 0.2, z }; pad.style.cssText = `left:${(W - pw) / 2}px;top:${H * 0.25}px;width:${pw}px;height:${ph}px`; const bz = Math.min(W, H) * 0.11, at = [[0.03, 0.86], [W > H ? 0.9 : 0.82, 0.3], [W > H ? 0.88 : 0.8, 0.84], [0.03, 0.3]]; bits.forEach((e, i) => { e.style.fontSize = `${bz}px`; e.style.transform = `translate(${W * at[i][0]}px, ${H * at[i][1]}px)`; }); show.setAttribute("viewBox", `0 0 ${W} ${H}`);
            return { x: W / 2, y: H * 0.61, w: Math.min(W * 0.66, H * 0.9), h: H * 0.58 };
          },
          paint() { const t = performance.now(); if (t - last < 70) return; last = t; noise(0.07, "bandpass", 900 + Math.random() * 400, 700, 0.13); },
          next() {
            turn++; const id = turn; a.inkEl.style.display = ""; show.style.visibility = ""; ctx.later(() => { if (id === turn) show.innerHTML = groove(a.route()); }, 0); show.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
            ctx.later(wash, SHOW); ctx.later(() => { show.innerHTML = ""; }, SHOW + WASH * 0.75); return SHOW + WASH * 1.3;
          },
          intro() { return surf(0, "#ffb02e", true); },
          done(n, end) {
            const ms = surf(n, COL[n % 3]); if (!end) return ms;
            ctx.later(() => { a.word(TEXT.party, k.W / 2, k.H * 0.34); const z = Math.min(k.W * 0.26, k.H * 0.42); saved.forEach((me, i) => { me.el.style.visibility = ""; me.el.className = "liv dance"; me.hop(k.W * (i + 0.5) / saved.length, k.H * 0.92, z, 420); }); [392, 523, 659, 523, 784, 659, 1047].forEach((f, i) => tone(f, 0.15, "triangle", 0.14, i * 0.14)); }, 2200); return 4300;
          },
          wrong(other) {
            const same = other.toLowerCase() === a.cur.key.toLowerCase(), me = window.Alive.creature(a, a.drawing(), "#a9b36a"), z = Math.min(k.W, k.H) * 0.24, c = mk("wav-crab", k.stage), x = a.box.x + a.box.w * 0.1, y = a.box.y + a.box.h * 0.2; a.inkEl.style.display = "none"; c.textContent = "🦀"; c.style.fontSize = `${z}px`; me.el.classList.add("idle");
            c.animate([{ transform: `translate(${k.W + 20}px, ${y}px)` }, { transform: `translate(${x}px, ${y}px)`, offset: 0.35 }, { transform: `translate(${x}px, ${y}px) rotate(-14deg)`, offset: 0.6 }, { transform: `translate(${k.W + 20}px, ${y}px)` }], { duration: 2000, fill: "forwards" }); [0, 1, 2, 3, 4].forEach((i) => tone(700 + (i % 2) * 200, 0.05, "square", 0.07, i * 0.12));
            ctx.later(() => { slam(); a.word(TEXT.ouch, k.W / 2, k.H * 0.3, true); me.el.classList.replace("idle", "rasp"); me.el.classList.add("sad"); ctx.say(same ? `Nearly! We need ${a.cur.name}!` : `Uh oh! We need ${a.cur.name}!`); }, 720); ctx.later(() => { me.el.animate([{ transform: me.css() }, { transform: `translate(${-k.W * 0.6}px, ${me.y - 60}px) rotate(-60deg)` }], { duration: 500, easing: "ease-in", fill: "forwards" }); }, 1500); ctx.later(() => { me.el.remove(); c.remove(); }, 2050); return 2300;
          },
          timeout() { k.card.innerHTML = card(); wash(); a.word(TEXT.late, k.W / 2, k.H * 0.4, true); },
        };
      }, { use: (it) => it.text.toUpperCase() !== "L", rounds: true });
    },
  });
})();
