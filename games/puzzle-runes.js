// PUZZLE RUNES (2026-12-27): freehand writing (js/tracer.js, `free`) with alphabet order. An old temple: four rune stones in a row
// over a big stone door, one of them blank (A B _ D). Write the missing letter on the door: it glows, flies up into the gap, and the
// door grinds open on a treasure (a gem, a vase, and at last… a golden toilet). Surely another letter: a bucket of custard
// tips over you. Can't tell: the dots appear. The card never shows the letter, only BIG or little.
(function () {
  const TEXT = {
    name: { en: "Puzzle Runes" }, icon: "🗿", instruction: { en: "WRITE THE\nMISSING LETTER!" },
    howTo: { en: { steps: [["🗿", "Look at the stones. The letters are in ABC order, but one is missing."], ["✍️", "Write the missing letter on the big stone door, all by yourself."], ["🚽", "The door opens! Open 3 doors to find the golden treasure."]], tips: ["Messy is fine! If the game can't read it, dots appear to help.", "Look at the other stones: are they BIG letters or little ones?", "Tap the card to hear the letters again."] } },
    go: "YOUR TURN!", watch: "WATCH ME!", part: "ONE MORE LINE!", dot: "ADD THE DOT!", dots: "LIKE THIS!", open: ["OPEN!", "RUMBLE!", "OPEN!"], prize: ["SHINY!", "OOOH!", "A GOLDEN TOILET!"], splat: "SPLAT!", shut: "TOO LATE!",
  };
  const PRIZE = ["💎", "🏺", "🚽"], HUE = [0, 150, 265];
  const CSS = `
  .rune .wk-stage { background:#2a1c12; } .rune .wk-card span { color:#0a93a8; }
  .rune .trc-wipe { top:auto; bottom:10px; }
  .rune-back { position:absolute; inset:0; }
  .rune-wall { position:absolute; inset:0; background:linear-gradient(#0000 60%, #0006), repeating-linear-gradient(0deg, #0004 0 4px, #0000 4px 74px), repeating-linear-gradient(90deg, #0003 0 4px, #0000 4px 132px), #b98a4e; } .rune-floor { position:absolute; left:0; right:0; bottom:0; height:9%; background:#7a5630; border-top:5px solid #111; }
  .rune-torch { position:absolute; font-size:calc(var(--sl) * .7); line-height:1; animation:rune-fl .25s ease-in-out infinite alternate; filter:drop-shadow(0 0 18px #ffb02e); }
  .rune-slab { position:absolute; box-sizing:border-box; width:var(--sl); height:var(--sl); display:flex; align-items:center; justify-content:center; background:linear-gradient(145deg, #d9cdb8, #a99a80); border:5px solid #111; border-radius:16% 12% 18% 13%; box-shadow:0 6px 0 #0007; color:#4b3a22; font-size:calc(var(--sl) * .62); line-height:1; } .rune-slab.gap { background:#1b120a; border-style:dashed; border-color:#5ff4ff; color:#5ff4ff; animation:rune-gap .6s ease-in-out infinite alternate; } .rune-slab.gap.in { border:5px solid #111; background:#0c4954; box-shadow:0 0 26px #3df0ff; animation:none; }
  .rune-frame { position:absolute; box-sizing:border-box; overflow:hidden; border:9px solid #111; outline:7px solid #8a6a3c; border-radius:26px 26px 0 0; background:radial-gradient(circle at 50% 60%, #fff3a8, #d88a12 55%, #4a2a06); }
  .rune-door { position:absolute; inset:0; background:linear-gradient(120deg, #c9bca4, #9c8d74); transition:transform .9s cubic-bezier(.5, 0, .7, 1); } .rune-door::after { content:""; position:absolute; inset:12px; border:5px solid #7d6f58; border-radius:16px; } .rune-frame.open .rune-door { transform:translateY(-104%); }
  .rune-prize { position:absolute; left:50%; bottom:20%; font-size:calc(var(--fh) * .4); line-height:1; transform:translateX(-50%); } .rune-prize i { display:block; font-style:normal; } .rune-frame.open .rune-prize i { animation:rune-prize .45s ease-in-out .5s infinite alternate; } .rune-prize.gold i { filter:sepia(1) saturate(3.4) hue-rotate(-8deg) brightness(.95) drop-shadow(0 0 14px #fff6b0); }
  .rune-coins { position:absolute; left:-4%; right:-4%; bottom:-4%; height:30%; background:radial-gradient(circle, #ffe27a 0 32%, #111 34% 40%, #0000 42%) 0 0 / 34px 26px, #f0a818; border-top:5px solid #111; border-radius:50% 50% 0 0 / 60% 60% 0 0; }
  .rune-me { position:absolute; left:0; top:0; z-index:9; pointer-events:none; } .rune-fly { position:absolute; left:0; top:0; z-index:11; pointer-events:none; transform-origin:0 0; overflow:visible; }
  .rune-pail { position:absolute; left:0; top:0; z-index:14; font-size:calc(var(--hz) * .62); line-height:1; pointer-events:none; } .rune-goo { position:absolute; left:0; top:0; z-index:13; pointer-events:none; width:calc(var(--hz) * 1.1); height:var(--hz); } .rune-goo svg { width:100%; height:100%; overflow:visible; }
  .rune-dark { position:absolute; inset:0; z-index:20; background:#0d0703; opacity:0; pointer-events:none; }
  @keyframes rune-fl { to { transform:scale(1.08, .93); } } @keyframes rune-gap { to { box-shadow:0 0 24px #3df0ff; } } @keyframes rune-prize { to { transform:translateY(-10%) rotate(5deg); } }
  `;
  const GOO = '<svg viewBox="0 0 110 100"><path d="M8 34 Q10 6 54 4 Q100 6 102 34 V66 Q102 78 95 76 Q88 76 88 62 Q84 54 78 62 V84 Q78 96 70 94 Q62 94 62 80 Q58 66 50 74 Q46 90 38 86 Q32 84 33 66 Q26 58 22 70 Q20 80 13 77 Q7 74 8 60Z" fill="#ffd94a" stroke="#111" stroke-width="5" stroke-linejoin="round"/><path d="M24 22 Q38 12 56 14" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/></svg>';
  registerMicrogame({
    id: "puzzle-runes", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base, duration: 45000, hardBonusMs: 8000,
    start(ctx) {
      return window.Tracer.start(ctx, "rune", CSS, (a) => {
        const { mk, host, k } = a, { tone, sweep, noise, slam } = ctx.sfx, back = mk("rune-back", null, '<div class="rune-wall"></div><div class="rune-floor"></div><div class="rune-torch">🔥</div><div class="rune-torch">🔥</div><div class="rune-frame"><div class="rune-coins"></div><div class="rune-prize"><i></i></div><div class="rune-door"></div></div>');
        k.stage.insertBefore(back, host); const [wall, , t1, t2, frame] = back.children, prize = frame.children[1], slabs = [0, 1, 2, 3].map(() => mk("rune-slab", back)), me = mk("rune-me", k.stage), hero = window.Mascot.el("var(--hz)"), dark = mk("rune-dark", k.stage), says = window.Alive.talk(a); me.appendChild(hero);
        let row = [], gap = 1, last = 0, L = null, fast = 0; const mood = (m) => window.Mascot.mood(hero, m);
        // The row: four letters in ABC order round this one, the gap anywhere (first only when it's fast)
        function deal(key, eg) { const low = key === key.toLowerCase(), c = key.toUpperCase().charCodeAt(0) - 65, can = [0, 1, 2, 3].filter((g) => c - g >= 0 && c - g <= 22 && (g || a.speed >= 1.5 || c === 0)); gap = eg ? 3 : ctx.pick(can); row = [0, 1, 2, 3].map((i) => { const l = String.fromCharCode(65 + c - gap + i); return low ? l.toLowerCase() : l; }); slabs.forEach((s, i) => { s.className = `rune-slab${i === gap ? " gap" : ""}`; s.textContent = i === gap ? "?" : row[i]; }); }
        const spoken = (l) => (ctx.items.find((it) => it.text.toUpperCase() === l.toUpperCase()) || {}).say || l.toUpperCase(), read = () => row.map((l, i) => (i === gap ? "hmm" : spoken(l))).join(", ");
        const bub = (t, big) => says(t, L.mx + L.mz / 2, L.my, Math.max(17, Math.min(34, L.mz * (big ? 0.22 : 0.17))));
        return {
          free: true, w: 13, tool: `<div style="position:absolute;width:34px;height:112px;margin:-2px 0 0 -17px;transform:rotate(-26deg);transform-origin:50% 2px">${window.Alive.pen("#3df0ff")}</div>`, guide: ["#0000", "#0a7d8f"], layers: () => [{ c: "#07424d", w: 15 }, { c: "#22cfe0", w: 10.5 }, { c: "#eaffff", w: 3.4 }],
          card: (p, label) => `<small>${label}</small><span>${a.done ? p.key : "?"}</span>`, hear: () => ctx.say(a.done ? a.cur.name : `${read()}. What's missing?`), name: () => row.map(spoken).join(", ") + "!",
          asks(big, name, l, i) { bub(i < 0 ? TEXT.watch : `<b>${big ? "BIG" : "little"} ?</b>`, i >= 0); ctx.say(i < 0 ? `Watch me! ${read()}` : `${i ? "" : "Your turn! "}${read()}. What's missing?`); if (!i) a.word(TEXT.go, k.W / 2, k.H * 0.5); },
          helps(kind) { const dot = kind === "part" && "ij".includes(a.cur.key) && a.cur.strokes[0].done; bub(TEXT[dot ? "dot" : kind]); ctx.say(dot ? "Add the dot!" : kind === "part" ? "One more line!" : `Like this! ${a.cur.name}`); },
          layout(W, H) {
            const big = W > H * 1.05, sl = big ? Math.min(W * 0.12, H * 0.2) : Math.min(W * 0.2, H * 0.13), fw = big ? Math.min(W * 0.52, H * 1.02) : W * 0.88, fy = sl + H * 0.065, fh = (big ? H * 0.925 : H * 0.76) - fy, fx = (W - fw) / 2, step = sl * 1.12, x0 = W / 2 - step * 1.5 - sl / 2, mz = big ? Math.min(W * 0.19, H * 0.36) : Math.min(W * 0.3, H * 0.17);
            L = { sl, fw, fh, fx, fy, mz, mx: W * 0.025, my: H * 0.975 - mz, x0, step, y0: H * 0.02 }; back.style.setProperty("--sl", `${sl}px`); back.style.setProperty("--fh", `${fh}px`); k.stage.style.setProperty("--hz", `${mz}px`);
            slabs.forEach((s, i) => { s.style.left = `${x0 + step * i}px`; s.style.top = `${L.y0}px`; }); frame.style.cssText = `left:${fx}px; top:${fy}px; width:${fw}px; height:${fh}px;`; me.style.transform = `translate(${L.mx}px, ${L.my}px)`;
            [[t1, fx - sl * 0.9], [t2, fx + fw + sl * 0.2]].forEach(([t, x]) => { t.style.left = `${big ? x : -999}px`; t.style.top = `${fy + sl * 0.1}px`; }); return { x: W / 2, y: fy + fh / 2, w: fw * 0.72, h: fh * 0.8 };
          },
          paint(x, y) { const t = performance.now(); if (t - last < 70) return; last = t; noise(0.06, "bandpass", 900 + Math.random() * 400, 700, 0.14); a.bit({ x, y, size: 9, css: "background:#8d7f68;border-radius:3px;", dx: (Math.random() - 0.5) * 70, dy: -20, fall: 90, ms: 480 }); },
          next(n, eg) {
            deal(a.cur.key, eg); mood(""); const first = eg || (n === 0 && !fast); fast = 1; wall.style.filter = `hue-rotate(${HUE[n % 3]}deg)`; frame.classList.remove("open"); prize.className = `rune-prize${n % 3 === 2 && !eg ? " gold" : ""}`; prize.firstChild.textContent = `${eg ? "🪙" : PRIZE[n % 3]}\u2060`;
            dark.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420 }); if (!first) { me.animate([{ translate: `${-L.mz * 1.4}px 0` }, { translate: "0 0" }], { duration: 400, easing: "ease-out" }); ctx.later(slam, 60); } return 480;
          },
          // The letter flies up into the gap and the door grinds open
          unlock(n, eg) {
            const lines = a.drawing(), P = lines.flat(), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, lw = a.box.s * 12, d = lines.map((l) => (l.length === 1 ? `M${l[0]}h.1` : `M${l.join("L")}`)).join("");
            const fly = mk("rune-fly", k.stage, `<svg style="position:absolute;overflow:visible" width="1" height="1" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="#07424d" stroke-width="${lw * 1.4}"/><path d="${d}" stroke="#3df0ff" stroke-width="${lw}"/><path d="${d}" stroke="#fff" stroke-width="${lw * 0.35}"/></svg>`), s = L.sl * 0.6 / Math.max(w, h), tx = L.x0 + L.step * gap + L.sl / 2 - (x0 + w / 2) * s, ty = L.y0 + L.sl / 2 - (y0 + h / 2) * s; a.inkEl.innerHTML = ""; says("");
            fly.animate([{ transform: "none" }, { transform: `translate(${tx}px, ${ty}px) scale(${s})` }], { duration: 520, easing: "cubic-bezier(.5,-.3,.6,1)", fill: "forwards" }); sweep(300, 1300, 0.5, "sine", 0.14);
            ctx.later(() => { slabs[gap].classList.add("in"); slabs[gap].textContent = ""; [659, 880, 1175].forEach((f, i) => tone(f, 0.14, "triangle", 0.12, i * 0.07)); k.card.querySelector("span").textContent = a.cur.key; }, 520);
            ctx.later(() => { frame.classList.add("open"); a.word(TEXT.open[n % 3], k.W / 2, L.fy + L.fh * 0.2); noise(0.9, "lowpass", 260, 120, 0.6); back.animate([{ transform: "translate(-3px, 2px)" }, { transform: "translate(3px, -2px)" }], { duration: 70, iterations: 12 }); }, 760);
            ctx.later(() => { mood("cheer"); [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "square", 0.08, i * 0.09)); if (!eg) a.word(TEXT.prize[n % 3], k.W / 2, L.fy + L.fh * 0.16); for (let i = 0; i < 10; i++) a.bit({ x: k.W / 2, y: L.fy + L.fh * 0.6, size: 20, css: "background:#ffd23f;border:3px solid #111;border-radius:50%;", dx: (Math.random() - 0.5) * L.fw, dy: -L.fh * (0.3 + Math.random() * 0.3), fall: L.fh * 0.7, ms: 900 }); }, 1650);
            ctx.later(() => fly.remove(), eg ? 2600 : 9000); this.fly = fly;
          },
          intro() { this.unlock(0, true); return 2700; },
          done(n, end) { this.unlock(n); if (!end) ctx.later(() => { me.animate([{ translate: "0 0" }, { translate: `${k.W / 2 - L.mx - L.mz / 2}px ${-L.fh * 0.12}px`, scale: 0.7 }], { duration: 480, easing: "ease-in" }); dark.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 460 }); const f = this.fly; ctx.later(() => f.remove(), 470); }, 2850); return end ? 3900 : 3330; },
          // A bucket of custard
          wrong() {
            const cx = L.mx + L.mz / 2, pail = mk("rune-pail", k.stage, "🪣"), z = L.mz * 0.62, y = Math.max(0, L.my - L.mz * 0.85); says(""); a.inkEl.innerHTML = ""; slam(); pail.animate([{ transform: `translate(${cx - z / 2}px, ${-z * 1.2}px)` }, { transform: `translate(${cx - z / 2}px, ${y}px)`, offset: 0.35 }, { transform: `translate(${cx - z / 2}px, ${y}px) rotate(170deg)`, offset: 0.55 }, { transform: `translate(${cx - z / 2}px, ${y}px) rotate(170deg)` }], { duration: 1200, fill: "forwards" }); sweep(900, 200, 0.45, "sine", 0.12);
            ctx.later(() => { const goo = mk("rune-goo", k.stage, GOO), at = `translate(${cx - L.mz * 0.55}px, ${L.my - L.mz * 0.08}px)`; goo.animate([{ transform: `translate(${cx - L.mz * 0.55}px, ${y}px) scale(.4, 1.2)` }, { transform: `${at} scale(1.2, .8)`, offset: 0.7 }, { transform: at }], { duration: 260, fill: "forwards" }); mood("sad"); a.word(TEXT.splat, cx + L.mz * 0.5, L.my - L.mz * 0.2, true); noise(0.4, "lowpass", 700, 150, 0.6); goo.animate([{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 1700, fill: "forwards" }); ctx.later(() => { goo.remove(); mood(""); }, 1700); }, 720);
            ctx.later(() => pail.remove(), 1500); return 2400;
          },
          timeout() { mood("sad"); slabs[gap].classList.add("in"); slabs[gap].textContent = a.cur.key; says(""); a.word(TEXT.shut, k.W / 2, L.fy + L.fh * 0.86, true); slam(); },
        };
      }, { first: (it) => it.text.toUpperCase() !== "D", eg: ["D", "E", "F", "G"] /* the example is always A B C _ (you, 2026-12-27: Q _ S was too hard to follow); the others are only for MY WORDS with a D in it */ });
    },
  });
})();
