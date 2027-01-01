// SNAKE CHARMER (2027-01-01): a letter tracing game with a CHOICE (js/tracer.js, `two`; your idea: two letters, listen, trace the right
// one). Two baskets in a desert bazaar, a dotted letter floating over each. The voice asks for one. Play the flute along its lines and a
// snake rises out of the basket in the shape of the letter (one snake for every line), then dances. The wrong letter: a grumpy
// snake bites the flute to bits, says which letter it is, and its basket shuts. 3 letters: a snake party.
(function () {
  const TEXT = {
    name: { en: "Snake Charmer" }, icon: "🐍", instruction: { en: "LISTEN! TRACE\nTHE LETTER!" },
    howTo: { en: { steps: [["👂", "Listen! Which letter do you hear?"], ["🐍", "Two baskets, two letters. Drag along the dotted lines of the RIGHT one."], ["🎶", "A snake comes up and dances! Charm 3 letters."]], tips: ["Not sure? Tap the card to hear the letter again.", "Start at the green arrow. (Any way round still counts!)", "The wrong snake bites your flute!"] } },
    yay: ["SSSUPER!", "HISS-TASTIC!", "SSSENSATIONAL!"], bite: "CHOMP!", flute: "MY FLUTE!", party: "SSSNAKE PARTY!", late: "ZZZ...",
  };
  // Letters whose names sound alike are never side by side (the voice is the only clue); ones that look alike only when it's fast
  const SOUND = ["BCDEGPTVZ", "AJKH", "MN", "FSX", "IYL", "QUW"], SHAPE = ["bdpqg", "nhmur", "oaceq", "ijlt", "ft", "vwyx", "sz", "kx", "OQCGD", "EFBPR", "MNWVU", "VYUX", "ILTJ", "KXR", "SZ"];
  const COL = [["#3fc35a", "#ffe45c"], ["#ff7ab0", "#fff3a8"], ["#39a7ff", "#ffd23f"]], BAD = ["#a06bd6", "#5a2f8a"];
  const CSS = `
  .snk .wk-stage { background:linear-gradient(#ffb765, #ffe3a1 62%, #e9b062 62%, #d8954a); }
  .snk-back { position:absolute; inset:0; width:100%; height:100%; }
  .snk-bas { position:absolute; left:0; top:0; width:var(--bw); height:var(--bh); z-index:6; pointer-events:none; } .snk-bas svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
  .snk-bas .lid { transform-box:fill-box; transform-origin:50% 100%; transition:transform .25s cubic-bezier(.4, 1.6, .5, 1), opacity .15s; transform:translateY(-130%) rotate(14deg); opacity:0; } .snk-bas.shut .lid { transform:none; opacity:1; } .snk-bas.shut .peep { display:none; }
  .snk-bas .peep { animation:snk-peep 1.5s ease-in-out infinite alternate; } .snk-bas.shake { animation:snk-shake .09s linear 6 alternate; }
  .snk-pic { position:absolute; inset:0; width:100%; height:100%; overflow:visible; z-index:5; pointer-events:none; } .snk-pic g.s { transform-box:fill-box; transform-origin:50% 100%; }
  .snk-pic.dance g.s { animation:snk-dance .36s ease-in-out infinite alternate; } .snk-pic.dance g.s:nth-child(even) { animation-direction:alternate-reverse; } .snk-pic.mad g.s { animation:snk-mad .07s linear infinite alternate; }
  .snk-pic .tongue { transform-box:fill-box; transform-origin:0 50%; animation:snk-lick .5s steps(2) infinite; }
  @keyframes snk-peep { from { transform:translateY(8%); } to { transform:translateY(-6%); } } @keyframes snk-shake { from { margin-left:-6px; } to { margin-left:6px; } } @keyframes snk-dance { from { transform:skewX(-7deg) scaleY(.96); } to { transform:skewX(7deg) scaleY(1.04); } } @keyframes snk-mad { from { transform:translateX(-4px); } to { transform:translateX(4px); } } @keyframes snk-lick { 50% { transform:scaleX(.3); } }
  `;
  const FLUTE = '<svg viewBox="0 0 60 130" style="position:absolute;width:56px;height:121px;margin:-4px 0 0 -28px;transform:rotate(-24deg);transform-origin:50% 4px"><g stroke="#111" stroke-width="5" stroke-linejoin="round"><path d="M22 2h16l6 44H16z" fill="#c9853e"/><ellipse cx="30" cy="66" rx="25" ry="26" fill="#e8a24f"/><path d="M24 90h12v36H24z" fill="#c9853e"/></g><g fill="#111"><circle cx="30" cy="14" r="2.6"/><circle cx="30" cy="25" r="2.6"/><circle cx="30" cy="36" r="2.6"/></g><path d="M10 62q20 12 40 0" stroke="#e8173c" stroke-width="6" fill="none"/></svg>';
  const WEAVE = (id) => `<pattern id="${id}" width="22" height="18" patternUnits="userSpaceOnUse"><rect width="22" height="18" fill="#dba04f"/><path d="M0 9h11M11 0v9M11 18h11M0 18V9" stroke="#8d5722" stroke-width="3"/></pattern>`;
  const f1 = (v) => Math.round(v * 10) / 10;
  // Every line of the letter is a snake: fat striped body, and a googly head where the line starts
  function snakes(lines, [c, belly], lw, mad) {
    return lines.map((l) => {
      const d = l.length < 2 ? `M${l[0].map(f1)}h.1` : `M${l.map((p) => p.map(f1).join(" ")).join("L")}`, [x, y] = l[0], r = lw * 0.82, q = l[Math.min(l.length - 1, 3)], side = q[0] > x + 2 ? -1 : 1, e = (dx, z) => `<circle cx="${f1(dx * r)}" cy="${f1(-r * 0.42)}" r="${f1(r * z)}" fill="#fff" stroke="#111" stroke-width="${f1(r * 0.13)}"/><circle cx="${f1((dx + 0.1 * side) * r)}" cy="${f1(-r * 0.36)}" r="${f1(r * z * 0.45)}" fill="#111"/>`;
      return `<g class="s"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="#111" stroke-width="${f1(lw + 10)}"/><path d="${d}" stroke="${c}" stroke-width="${f1(lw)}"/><path d="${d}" stroke="${belly}" stroke-width="${f1(lw * 0.42)}" stroke-dasharray="0.1 ${f1(lw * 0.85)}"/></g>
        <g transform="translate(${f1(x)} ${f1(y)})"><g transform="scale(${side} 1)"><path class="tongue" d="M${f1(r * 0.8)} ${f1(r * 0.3)}h${f1(r * 0.7)}l${f1(r * 0.3)} ${f1(-r * 0.2)}m${f1(-r * 0.3)} ${f1(r * 0.2)}l${f1(r * 0.3)} ${f1(r * 0.2)}" stroke="#e8173c" stroke-width="${f1(r * 0.16)}" fill="none"/></g><ellipse rx="${f1(r * 1.15)}" ry="${f1(r * 0.92)}" fill="${c}" stroke="#111" stroke-width="5"/>${e(-0.5, 0.42)}${e(0.5, 0.48)}${mad ? `<path d="M${f1(-r)} ${f1(-r * 0.95)}L${f1(-r * 0.1)} ${f1(-r * 0.5)}M${f1(r)} ${f1(-r * 0.95)}L${f1(r * 0.1)} ${f1(-r * 0.5)}" stroke="#111" stroke-width="${f1(r * 0.24)}" stroke-linecap="round"/><path d="M${f1(-r * 0.5)} ${f1(r * 0.3)}h${f1(r)}l${f1(-r * 0.2)} ${f1(r * 0.4)}h${f1(-r * 0.6)}z" fill="#7a1022" stroke="#111" stroke-width="3"/>` : `<path d="M${f1(-r * 0.45)} ${f1(r * 0.28)}q${f1(r * 0.45)} ${f1(r * 0.5)} ${f1(r * 0.9)} 0" fill="none" stroke="#111" stroke-width="${f1(r * 0.14)}" stroke-linecap="round"/>`}</g></g>`;
    }).join("");
  }
  registerMicrogame({
    id: "snake-charmer", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base, duration: 36000, hardBonusMs: 6000,
    start(ctx) {
      const fast = (ctx.speed || 1) >= 1.5, shapes = window.Core.letterShapes;
      const two = (p) => {
        const up = p.key.toUpperCase(), big = p.key === up, size = (c) => (big ? c : c.toLowerCase()), near = (c) => SHAPE.some((g) => g.includes(p.key) && g.includes(size(c)));
        const ok = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").filter((c) => c !== up && shapes[size(c)] && !SOUND.some((g) => g.includes(up) && g.includes(c)));
        const same = ctx.shuffle(ok.filter(near)), far = ctx.shuffle(ok.filter((c) => !near(c))); return size((fast && same.length ? same : far)[0]);
      };
      return window.Tracer.start(ctx, "snk", CSS, (a) => {
        const { mk, host, k } = a, { tone, sweep, noise, slam } = ctx.sfx, NS = "http://www.w3.org/2000/svg", svg = (cls, parent, before) => { const e = document.createElementNS(NS, "svg"); e.setAttribute("class", cls); parent.insertBefore(e, before || null); return e; };
        const back = svg("snk-back", k.stage, host), pic = svg("snk-pic", host), TUNE = [294, 311, 370, 392, 440, 466, 440, 392, 370, 311], saved = []; let col = COL[0], last = 0, note = 0, L = null;
        const bas = [0, 1].map((i) => mk("snk-bas", host, `<svg viewBox="0 0 200 130" preserveAspectRatio="none"><defs>${WEAVE(`snk-w${i}`)}</defs><g class="peep"><circle cx="84" cy="10" r="15" fill="#fff" stroke="#111" stroke-width="5"/><circle cx="118" cy="8" r="17" fill="#fff" stroke="#111" stroke-width="5"/><circle cx="86" cy="9" r="6.5"/><circle cx="117" cy="7" r="7.5"/></g><path d="M8 18H192L172 122Q100 134 28 122Z" fill="url(#snk-w${i})" stroke="#111" stroke-width="7" stroke-linejoin="round"/><rect x="2" y="10" width="196" height="24" rx="12" fill="#f0bd6d" stroke="#111" stroke-width="7"/><path class="lid" d="M4 16Q100 -46 196 16Z" fill="#e8a24f" stroke="#111" stroke-width="7" stroke-linejoin="round"/></svg>`));
        const lw = () => a.box.s * 13, tune = (ns, gap = 0.1, from = 0) => ns.forEach((f, i) => tone(f, gap * 1.3, "sawtooth", 0.06, from + i * gap));
        const view = () => { [back, pic].forEach((e) => e.setAttribute("viewBox", `0 0 ${k.W} ${k.H}`)); };
        const ask = () => `Find ${a.cur.name}!`;
        // Where the letters are (px) → the same lines, moved and resized
        const fitTo = (lines, x, y, w, h) => { const P = lines.flat(), X = P.map((p) => p[0]), Y = P.map((p) => p[1]), x0 = Math.min(...X), y0 = Math.min(...Y), W = Math.max(...X) - x0, H = Math.max(...Y) - y0, s = Math.min(w / Math.max(W, 1), h / Math.max(H, 1)); return { s, lines: lines.map((l) => l.map(([u, v]) => [x + (u - x0 - W / 2) * s, y + (v - y0 - H / 2) * s])) }; };
        function bazaar(W, H) {
          const g = H * 0.62, u = Math.min(W / 10, H / 7), dome = (x, r, h) => `<path d="M${x - r} ${g}V${g - h}Q${x - r * 1.25} ${g - h - r} ${x} ${g - h - r * 1.9}Q${x + r * 1.25} ${g - h - r} ${x + r} ${g - h}V${g}Z"/>`;
          back.innerHTML = `<circle cx="${W * 0.5}" cy="${H * 0.3}" r="${u * 1.5}" fill="#fff0b8"/><g fill="#f0985a">${dome(W * 0.12, u * 0.9, u * 1.2)}${dome(W * 0.27, u * 0.5, u * 0.7)}${dome(W * 0.76, u * 0.6, u * 0.9)}${dome(W * 0.91, u, u * 1.3)}</g><path d="M0 ${g}Q${W * 0.25} ${g - u * 0.7} ${W * 0.5} ${g}T${W} ${g}V${g + 9}H0Z" fill="#e9b062"/><ellipse cx="${W / 2}" cy="${H * 0.95}" rx="${W * 0.49}" ry="${H * 0.11}" fill="#c93a4e" stroke="#111" stroke-width="5"/><ellipse cx="${W / 2}" cy="${H * 0.95}" rx="${W * 0.44}" ry="${H * 0.08}" fill="none" stroke="#ffd23f" stroke-width="6" stroke-dasharray="16 12"/>`;
        }
        return {
          w: 13, tool: FLUTE, guide: ["#fff9", "#8a4a12"], layers: () => [{ c: "#111", w: 14.5 }, { c: col[0], w: 12 }, { c: col[1], w: 5, dash: [0.1, 10] }],
          card: (p) => (ctx.canSpeak === false || a.done ? `<small>${p.big ? "BIG" : "little"}</small><span>${p.key}</span>` : `<small>${p.big ? "BIG" : "little"}</small><span>👂</span>`), hear: () => ctx.say(a.done ? a.cur.name : ask()), name: (p) => `Yes! ${p.name}!`,
          asks() { ctx.say(ask()); },
          layout(W, H) {
            const bw = Math.min(W * 0.34, H * 0.42), bh = Math.min(bw * 0.6, H * 0.2), top = H * 0.05, bot = H - bh - H * 0.05; view(); bazaar(W, H); k.stage.style.setProperty("--bw", `${bw}px`); k.stage.style.setProperty("--bh", `${bh}px`);
            L = { bw, bh, y: H - bh - H * 0.015 }; ctx.later(() => [0, 1].forEach((i) => { bas[i].style.transform = `translate(${a.slot(i).x - bw / 2}px, ${L.y}px)`; }), 0); const w = W * 0.95, h = bot - top, s = Math.min(w / (a.cur.w + 13), h / (a.cur.h + 13)); return { x: W / 2, y: bot - (a.cur.h + 13) * s / 2, w, h }; // (just over the baskets, however tall the screen is)
          },
          paint(x, y) { const t = performance.now(); if (t - last < 110) return; last = t; tone(TUNE[note++ % TUNE.length], 0.15, "sawtooth", 0.055); if (note % 3 === 0) a.bit({ x, y: y - 20, size: 28, text: "🎵", dx: (Math.random() - 0.5) * 120, dy: -90, fall: -130, ms: 900 }); },
          next(n) {
            col = COL[n % 3]; note = 0; pic.innerHTML = ""; pic.setAttribute("class", "snk-pic"); bas.forEach((b) => b.classList.remove("shut")); sweep(260, 520, 0.3, "triangle", 0.08);
            host.animate([{ transform: `translateX(${k.W * 1.1}px)` }, { transform: "none" }], { duration: 480, easing: "ease-out" }); return 520;
          },
          lock(side) { bas[1 - side].classList.add("shut"); tone(150, 0.1, "square", 0.08); tune([587, 740], 0.08); },
          bad(key, side) {
            const mine = window.Core.letterShapes[key], q = a.slot(side), X = mine.flat(), mx = (Math.min(...X.map((p) => p[0])) + Math.max(...X.map((p) => p[0]))) / 2, s = a.box.s, lines = mine.map((st) => st.map(([x, y]) => [q.x + (x - mx) * s, a.box.y + (y - a.cur.my) * s])), fx = k.W / 2, fy = a.box.y, big = key !== key.toLowerCase();
            pic.innerHTML = snakes(lines, BAD, lw(), true); pic.setAttribute("class", "snk-pic mad"); pic.animate([{ transform: `translateY(${k.H * 0.6}px)` }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,1.5,.5,1)" }); noise(0.7, "highpass", 3800, 6000, 0.16); sweep(220, 420, 0.25, "sawtooth", 0.1);
            const fl = mk("", k.stage); fl.innerHTML = FLUTE; fl.style.cssText = `position:absolute;left:${fx}px;top:${fy - 40}px;z-index:9;pointer-events:none`;
            ctx.later(() => { pic.animate([{ transform: "none" }, { transform: `translateX(${(fx - q.x) * 0.55}px)`, offset: 0.4 }, { transform: "none" }], { duration: 420 }); }, 520);
            ctx.later(() => { fl.remove(); slam(); noise(0.2, "bandpass", 1200, 500, 0.35); a.word(TEXT.bite, fx, fy, true); for (let i = 0; i < 9; i++) a.bit({ x: fx, y: fy, size: 16, css: "background:#c9853e;border:3px solid #111;border-radius:4px;box-sizing:border-box;", dx: (Math.random() - 0.5) * 320, dy: -130, fall: 220, ms: 900 }); ctx.say(`Oops! That's ${big ? "Big" : "little"} ${nameOf(key)}.`); }, 690);
            ctx.later(() => a.word(TEXT.flute, fx, k.H * 0.2, true), 1350);
            ctx.later(() => { pic.animate([{ transform: "none" }, { transform: `translateY(${k.H}px)` }], { duration: 380, easing: "ease-in", fill: "forwards" }); sweep(600, 150, 0.35, "sine", 0.1); }, 2150);
            ctx.later(() => { pic.getAnimations().forEach((m) => m.cancel()); pic.innerHTML = ""; pic.setAttribute("class", "snk-pic"); bas[side].classList.add("shut", "shake"); slam(); }, 2530); ctx.later(() => { bas[side].classList.remove("shake"); ctx.say(ask()); }, 3100); return 3150;
          },
          done(n, end) {
            const lines = a.route(); saved.push({ lines, col, lw: lw() / a.box.s }); a.inkEl.innerHTML = ""; pic.innerHTML = snakes(lines, col, lw()); pic.setAttribute("class", "snk-pic dance"); k.card.innerHTML = this.card(a.cur); const s = a.slot(a.cur.side);
            bas[a.cur.side].classList.add("shake"); ctx.later(() => bas[a.cur.side].classList.remove("shake"), 600); a.word(TEXT.yay[n % 3], k.W / 2, k.H * 0.14); tune([294, 370, 440, 466, 440, 370, 440, 587], 0.13); for (let i = 0; i < 8; i++) ctx.later(() => a.bit({ x: s.x, y: s.y, size: 30, text: i % 2 ? "🎶" : "✨", dx: (Math.random() - 0.5) * 340, dy: -130, fall: 60, ms: 1000 }), i * 90);
            if (!end) { ctx.later(() => { pic.animate([{ transform: "none" }, { transform: `translateY(${k.H}px)` }], { duration: 400, easing: "ease-in" }); sweep(700, 200, 0.4, "sine", 0.09); ctx.later(() => { pic.innerHTML = ""; }, 390); }, 1500); return 1950; }
            ctx.later(() => { // the party: everybody up
              bas.forEach((b) => b.classList.add("shut")); const N = saved.length, tall = k.H > k.W * 1.1; pic.innerHTML = saved.map((q, i) => { const r = fitTo(q.lines, tall && N > 2 ? k.W * [0.28, 0.72, 0.5][i] : k.W * (i + 0.5) / N, tall && N > 2 ? k.H * [0.32, 0.32, 0.64][i] : k.H * 0.46, k.W * (tall ? 0.3 : 0.2), k.H * (tall ? 0.2 : 0.42)); return snakes(r.lines, q.col, Math.min(k.W, k.H) * 0.06); }).join("");
              pic.animate([{ transform: `translateY(${k.H}px)` }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.2,1.3,.4,1)" }); a.word(TEXT.party, k.W / 2, k.H * 0.1); tune([587, 622, 740, 784, 740, 622, 587, 440, 587, 587], 0.13);
            }, 1700); return 3900;
          },
          timeout() { a.word(TEXT.late, k.W / 2, k.H * 0.3, true); bas.forEach((b) => b.classList.add("shut")); sweep(500, 140, 1, "sine", 0.12); },
        };
        function nameOf(key) { const it = ctx.items.find((q) => String(q.text).toUpperCase() === key.toUpperCase()); return (it && it.say) || key.toUpperCase(); }
      }, { two, rounds: true });
    },
  });
})();
