// LOWER CASE LOVERS (2026-12-27): freehand writing (js/tracer.js, `free`): the little letter for a BIG one. A lonely capital (the A to
// Z characters) sighs in the park at sunset. Write its little letter on the love letter: it comes alive, they fall in love
// (roses, hearts, MWAH!) and stroll off to the hill. Another capital: an awkward handshake, JUST FRIENDS!. Any other letter:
// WHO ARE YOU?. Then the dots. The card shows the BIG letter and a ?, never the answer. 3 couples: LOVE IS IN THE AIR!
(function () {
  const TEXT = {
    name: { en: "Lower Case Lovers" }, icon: "💌", instruction: { en: "WRITE THE\nLITTLE LETTER!" },
    howTo: { en: { steps: [["💔", "A BIG letter is lonely."], ["✍️", "Write its little letter on the love letter, all by yourself."], ["💕", "They fall in love! Make 3 happy couples."]], tips: ["Write the LITTLE letter. Another BIG one is just a friend!", "Messy is fine! If the game can't read it, dots appear to help.", "Tap the card to hear the letter again."] } },
    go: "YOUR TURN!", watch: "WATCH ME!", part: "ONE MORE LINE!", dot: "ADD THE DOT!", dots: "LIKE THIS!", love: ["MWAH!", "TRUE LOVE!", "SMOOCH!"], friends: "JUST FRIENDS!", who: "WHO ARE YOU?", party: "LOVE IS IN THE AIR!", alone: "BOO HOO!",
  };
  const COL = ["#ff5c93", "#2fb8ff", "#8a5cf0"];
  const CSS = `
  .lov .wk-stage { background:linear-gradient(#ff9d7a, #ffc7a0 45%, #ffe3c0 62%); } .lov-sun { position:absolute; right:8%; top:12%; width:min(20%, 150px); aspect-ratio:1; border-radius:50%; background:#fff0a8; box-shadow:0 0 0 16px #fff0a855; } .lov-hill { position:absolute; left:-10%; right:-10%; bottom:0; height:38%; background:#7cc46a; border-top:5px solid #111; border-radius:50% 50% 0 0 / 34% 34% 0 0; } .lov-grass { position:absolute; left:0; right:0; bottom:0; height:13%; background:#5aa84c; }
  .lov-paper { position:absolute; box-sizing:border-box; background:repeating-linear-gradient(#0000 0 50px, #ffc4d6 50px 53px), #fff5f8; border:5px solid #111; border-radius:14px; box-shadow:0 9px 0 #0004, inset 0 0 0 10px #ffd3e1; transition:opacity .3s, transform .3s; } .lov-paper::after { content:"❤\\FE0E"; position:absolute; left:50%; bottom:-24px; margin-left:-24px; width:48px; font-size:52px; line-height:1; text-align:center; color:#e8173c; -webkit-text-stroke:4px #111; paint-order:stroke fill; } .lov.party .lov-paper { opacity:0; transform:translateY(60px) scale(.8); }
  .lov-big { position:absolute; left:0; top:0; z-index:6; pointer-events:none; transform-origin:0 0; width:var(--bz); height:var(--bz); } .lov-big > i { position:absolute; left:86%; top:-6%; font-style:normal; font-size:calc(var(--bz) * .26); line-height:1; animation:lov-bob .7s ease-in-out infinite alternate; }
  @keyframes lov-bob { to { transform:translateY(-14%) scale(1.1); } }
  `;
  registerMicrogame({
    id: "lower-case-lovers", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base, duration: 45000, hardBonusMs: 8000,
    start(ctx) {
      return window.Tracer.start(ctx, "lov", CSS, (a) => {
        const { mk, host, k } = a, { tone, sweep, noise } = ctx.sfx, back = mk("", null, '<div class="lov-sun"></div><div class="lov-hill"></div><div class="lov-grass"></div>'), paper = mk("lov-paper", host), says = window.Alive.talk(a), pairs = []; k.stage.insertBefore(back, host);
        let big = null, L = null, col = COL[0], last = 0; const wide = () => k.W > k.H * 1.05, mood = (m) => window.Mascot.mood(big.ms, m), icon = (t) => { big.el.lastChild.textContent = t; };
        const put = (b, x, y, s = 1) => { b.x = x; b.y = y; b.s = s; b.el.style.transform = `translate(${x}px, ${y}px) scale(${s})`; }, slide = (b, x, y, s, ms) => { const from = b.el.style.transform; put(b, x, y, s); b.el.animate([{ transform: from }, { transform: b.el.style.transform }], { duration: ms, easing: "ease-in-out" }); };
        const bub = (t, big1) => says(t, L.bx + L.bz / 2, L.by - L.bz * 0.06, Math.max(17, Math.min(34, L.bz * (big1 ? 0.2 : 0.15))));
        const hearts = (x, y, n) => { for (let i = 0; i < n; i++) ctx.later(() => a.bit({ x, y, size: 26 + Math.random() * 22, text: i % 4 === 3 ? "🌹" : "💗", dx: (Math.random() - 0.5) * 320, dy: -90 - Math.random() * 130, fall: -60, ms: 1100, keep: false }), i * 45); };
        // Where a happy couple waits: on the hill at the side
        const home = (i) => (wide() ? { x: k.W * 0.885, y: k.H * [0.95, 0.67, 0.39][i], z: Math.min(k.W * 0.085, k.H * 0.19) } : { x: k.W * 0.85, y: k.H * [0.975, 0.87, 0.765][i], z: Math.min(k.W * 0.11, k.H * 0.1) }), park = (p, i, ms) => { const q = home(i); slide(p.b, q.x - q.z * 0.98, q.y - q.z, q.z / L.bz, ms); p.me.hop(q.x + q.z * 0.45, q.y, q.z * 0.82, ms); };
        // The little one hops off the page and lands beside the big one
        function meet(lines, color, lift) { const me = window.Alive.creature(a, lines, color); a.inkEl.innerHTML = ""; me.el.classList.add("idle"); sweep(300, 900, 0.3, "sine", 0.14); ctx.later(() => me.hop(L.bx + L.bz * (wide() ? 1.28 : 1.42), L.by + L.bz, L.bz * (lift || 0.72), 480), 350); return me; }
        return {
          free: true, w: 13, tool: `<div style="position:absolute;width:34px;height:112px;margin:-2px 0 0 -17px;transform:rotate(-26deg);transform-origin:50% 2px">${window.Alive.pen("#ff5c93")}</div>`, guide: ["#0000", "#d64f86"], layers: () => [{ c: col, w: 13 }, { c: "#fff", w: 2.4, off: -2.6, o: 0.45 }],
          card: (p, label) => `<small>${label}</small><span>${p.key.toUpperCase()}${a.done ? p.key : "?"}</span>`, hear: (p) => ctx.say(a.done ? `Big ${p.sound || p.key}, little ${p.sound || p.key}!` : `Write little ${p.sound || p.key}!`), name: (p) => `Big ${p.sound}, little ${p.sound}!`, check: (own, p) => window.Scribble.sized(own, p.key),
          asks(b, name, l, i) { bub(i < 0 ? TEXT.watch : `<b>little ${l.toUpperCase()}?</b>`, i >= 0); ctx.say(i < 0 ? "Watch me!" : `${i ? "" : "Your turn! "}Big ${a.cur.sound} is sad. Write ${name}!`); if (!i) a.word(TEXT.go, k.W / 2, k.H * 0.4); },
          helps(kind) { const dot = kind === "part" && "ij".includes(a.cur.key) && a.cur.strokes[0].done; bub(TEXT[dot ? "dot" : kind]); ctx.say(dot ? "Add the dot!" : kind === "part" ? "One more line!" : `Like this! ${a.cur.name}`); },
          layout(W, H) {
            const w = wide(), pw = w ? Math.min(W * 0.46, H) : W * 0.93, ph = w ? H * 0.86 : H * 0.62, x = w ? W * 0.54 - pw / 2 : (W - pw) / 2, y = H * 0.03, bz = w ? Math.min(W * 0.24, H * 0.46) : Math.min(W * 0.32, H * 0.2); L = { bz, bx: W * 0.015, by: H * 0.965 - bz }; paper.style.cssText = `left:${x}px; top:${y}px; width:${pw}px; height:${ph}px;`; k.stage.style.setProperty("--bz", `${bz}px`);
            if (big && !big.off) put(big, L.bx, L.by); pairs.forEach((p, i) => park(p, i, 1)); return { x: x + pw / 2, y: y + ph * 0.48, w: pw * 0.7, h: ph * 0.76 };
          },
          paint() { const t = performance.now(); if (t - last < 60) return; last = t; noise(0.06, "bandpass", 2100 + Math.random() * 900, 1500, 0.09); },
          next(n) {
            col = COL[n % 3]; const el = mk("lov-big", k.stage), ms = window.Alive.pal(a.cur.key.toUpperCase(), "var(--bz)"); el.append(ms, mk("", null).appendChild(document.createElement("i"))); big = { el, ms }; if (L) put(big, L.bx, L.by); mood("sad"); icon("💔"); el.animate([{ translate: "-120% 0" }, { translate: "0 0" }], { duration: 400, easing: "ease-out" });
            paper.animate([{ transform: `translateY(${-k.H}px) rotate(6deg)` }, { transform: "none" }], { duration: 400, easing: "cubic-bezier(.2,1.2,.4,1)" }); return 440;
          },
          // Eyes meet, hearts, a kiss
          fall(n, me) {
            says(""); k.card.innerHTML = k.card.innerHTML.replace("?", a.cur.key); ctx.later(() => { mood("cheer"); icon("❤️\u2060"); me.el.classList.replace("idle", "dance"); [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, "sine", 0.14, i * 0.12)); }, 860);
            ctx.later(() => { const x = L.bx + L.bz * 1.1, y = L.by + L.bz * 0.4; a.word(TEXT.love[n % 3], x + L.bz * 0.4, L.by - L.bz * 0.05); hearts(x, y, 14); sweep(1400, 500, 0.12, "sine", 0.2); noise(0.08, "highpass", 3000, 1500, 0.3); }, 1350);
          },
          intro() { const me = meet(a.drawing(), "#ffb02e"); this.fall(0, me); const b = big; b.off = true; ctx.later(() => { slide(b, -L.bz * 1.6, L.by, 1, 480); me.hop(-L.bz * 0.5, L.by + L.bz, L.bz * 0.7, 480); }, 2350); ctx.later(() => { b.el.remove(); me.el.remove(); }, 2850); return 2860; },
          done(n, end) {
            const me = meet(a.drawing(), col), p = { b: big, me }; this.fall(n, me); ctx.later(() => { p.b.off = true; pairs.push(p); park(p, pairs.length - 1, 480); me.el.classList.replace("dance", "idle"); }, 2650); if (!end) return 3200;
            ctx.later(() => { k.wrap.classList.add("party"); a.word(TEXT.party, k.W / 2, k.H * 0.12); const w = wide(), z = w ? Math.min(k.W * 0.15, k.H * 0.38) : Math.min(k.W * 0.23, k.H * 0.2); pairs.forEach((q, i) => { const cx = w ? k.W * (pairs.length < 2 ? 0.5 : 0.18 + 0.32 * i) : k.W * 0.5, fl = w ? k.H * 0.88 : k.H * (0.42 + 0.27 * i); slide(q.b, cx - z, fl - z, z / L.bz, 450); q.me.hop(cx + z * 0.45, fl, z * 0.8, 450); q.me.el.classList.replace("idle", "dance"); hearts(cx, fl - z * 0.6, 8); }); [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, "triangle", 0.12, i * 0.18)); }, 3250); return 5700;
          },
          wrong(other) {
            const same = other.toLowerCase() === a.cur.key.toLowerCase(), me = meet(a.drawing(), same ? "#a7b4c4" : "#a9b36a", same ? 0.9 : 0.72); says("");
            ctx.later(() => { bub(same ? TEXT.friends : TEXT.who); ctx.say(same ? "Just friends!" : "Who are you?"); if (same) { a.bit({ x: L.bx + L.bz * 1.05, y: L.by + L.bz * 0.55, size: 54, text: "🤝", dx: 0, dy: -16, fall: 16, ms: 1200, keep: true }); [330, 330, 294].forEach((f, i) => tone(f, 0.16, "square", 0.07, i * 0.2)); } else sweep(500, 220, 0.4, "square", 0.08); }, 950);
            ctx.later(() => { me.el.animate([{ transform: me.css() }, { transform: `translate(${k.W + 60}px, ${me.y}px) scale(${me.s})` }], { duration: 480, easing: "ease-in", fill: "forwards" }); }, 2250); ctx.later(() => me.el.remove(), 2750); return 2780;
          },
          timeout() { mood("sad"); icon("💔"); k.card.innerHTML = k.card.innerHTML.replace("?", a.cur.key); says(""); bub(TEXT.alone); sweep(500, 180, 0.8, "triangle", 0.12); },
        };
      }, { size: "little", first: (it) => "ABDEFGHLMNQRT".includes(it.text.toUpperCase()), eg: ["r", "e", "h", "t", "b"] });
    },
  });
})();
