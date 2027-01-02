// ANT TRAIL (2027-01-01): two letters to trace (js/tracer.js, `two`) by first SOUND, for the phonics list. Hungry ants wait by their hill; the
// picnic is at the top. The card has a picture: which letter does it start with? Pour sugar along that letter: it's the WAY to the food. The
// ants march along it, the way it is written, eating it up behind them, take the food and carry it home. The wrong one: the sugar leads to
// an anteater, SLURP!, and they run home with nothing. 3 letters, then an ant party with all the food. (You, 2027-01-02: why would they steal
// pants, and why so fast? The food used to go to the hill first.) Two letters that could make the same sound (c / k) are never together.
(function () {
  const TEXT = {
    name: { en: "Ant Trail" }, icon: "🐜", instruction: { en: "WHAT DOES IT\nSTART WITH?" },
    howTo: { en: { steps: [["👀", "Look at the picture and listen. What letter does it START with?"], ["🍚", "Two letters! Pour the sugar along the RIGHT one."], ["🐜", "The hungry ants follow the sugar to the picnic, and carry the food home! Do 3 letters."]], tips: ["Say the word slowly. What's the first sound?", "Tap the card to hear the word again.", "The wrong letter? An anteater slurps up the sugar!"] } },
    yay: ["YUM YUM!", "HUP, TWO, THREE!", "MARCH!"], slurp: "SLURP!", party: "ANT PARTY!", late: "NO SUGAR!",
  };
  const FOOD = ["🍉", "🥪", "🧁", "🍓", "🧀", "🍪", "🍇", "🍰"];
  const CSS = `
  .ant .wk-stage { background:radial-gradient(circle, #58b548 0 3px, #0000 4px) 0 0 / 46px 40px, #86d968; }
  .ant-rug { position:absolute; z-index:0; box-sizing:border-box; border:5px solid #111; border-radius:14px; background:repeating-linear-gradient(90deg, #e8173c55 0 34px, #0000 34px 68px), repeating-linear-gradient(0deg, #e8173c55 0 34px, #0000 34px 68px), #fff; }
  .ant-food { position:absolute; left:0; top:0; z-index:1; line-height:1; pointer-events:none; } .ant-hill { position:absolute; left:0; top:0; z-index:1; pointer-events:none; }
  .ant-a { position:absolute; left:0; top:0; width:var(--az); height:var(--az); margin:calc(var(--az) * -.5); z-index:7; pointer-events:none; visibility:hidden; } .ant-a svg { width:100%; height:100%; overflow:visible; animation:ant-walk .16s linear infinite alternate; } .ant-a .ld { position:absolute; left:50%; top:-4%; transform:translate(-50%, -50%); font-size:calc(var(--az) * .74); line-height:1; }
  .ant-a.wait { visibility:visible; } .ant-a.wait svg { animation-duration:.7s; } .ant-a.party svg { animation:ant-party .28s ease-in-out infinite alternate; } .ant-pile { position:absolute; left:0; top:0; z-index:6; line-height:1; pointer-events:none; }
  .ant-eater { position:absolute; left:0; top:0; z-index:9; pointer-events:none; } .ant-eater svg { width:100%; height:100%; overflow:visible; } .ant-eater .tg { visibility:hidden; } .ant-eater.slurp .tg { visibility:visible; } .ant-eater.slurp svg { animation:ant-slurp .09s linear infinite alternate; }
  @keyframes ant-party { from { transform:rotate(-14deg); } to { transform:rotate(14deg) translateY(-18%); } } @keyframes ant-slurp { from { transform:translateX(-3px); } to { transform:translateX(3px) scaleY(1.03); } }
  @keyframes ant-walk { from { transform:rotate(-7deg); } to { transform:rotate(7deg) translateY(-5%); } }
  `;
  const ANT = '<svg viewBox="0 0 100 80"><g stroke="#111" stroke-width="5" stroke-linecap="round" fill="none"><path d="M36 50L26 74M50 52V76M62 50L72 74M78 22L86 4M88 24L98 10"/></g><g fill="#7a2f1b" stroke="#111" stroke-width="5"><ellipse cx="24" cy="42" rx="21" ry="17"/><circle cx="52" cy="44" r="12"/><circle cx="78" cy="38" r="18"/></g><g stroke="#111" stroke-width="3" fill="#fff"><circle cx="74" cy="32" r="9"/><circle cx="89" cy="33" r="8"/></g><circle cx="77" cy="33" r="4"/><circle cx="91" cy="34" r="3.6"/></svg>';
  // (the tip of its nose is at 296, 118)
  const EATER = '<svg viewBox="0 0 300 200"><g stroke="#111" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path class="tg" d="M292 118q16 4 22 20" fill="none" stroke="#ff7d95" stroke-width="9"/><path d="M-120 70Q-60 20 30 40Q96 20 140 34Q190 40 214 78Q260 96 294 108Q302 118 292 126Q230 132 186 124Q150 150 110 146V190H70V156H-20V190H-60V150Q-130 130 -120 70Z" fill="#8d7bb8"/><path d="M40 42Q84 84 76 154L110 146Q124 90 84 32Z" fill="#3b3157"/><path d="M112 38Q100 4 124 8Q146 14 142 38Z" fill="#ff9fb5"/><circle cx="162" cy="52" r="21" fill="#fff"/><circle cx="198" cy="58" r="16" fill="#fff"/></g><circle cx="168" cy="56" r="8"/><circle cx="202" cy="61" r="6.5"/><circle cx="288" cy="114" r="6"/></svg>';
  const SHAKER = '<svg viewBox="0 0 56 90" style="position:absolute;width:58px;height:93px;margin:-96px 0 0 -44px;transform:rotate(158deg);transform-origin:50% 50%"><g stroke="#111" stroke-width="5" stroke-linejoin="round"><path d="M8 26H48L52 86H4Z" fill="#dff1ff"/><path d="M6 50H50L52 84H4Z" fill="#fff"/><path d="M10 26Q10 4 28 4T46 26Z" fill="#b8c2cf"/></g><g fill="#111"><circle cx="20" cy="17" r="2.4"/><circle cx="28" cy="13" r="2.4"/><circle cx="36" cy="17" r="2.4"/></g></svg>';
  registerMicrogame({
    id: "ant-trail", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base, contentTypes: ["phonics"], duration: 36000, hardBonusMs: 6000,
    start(ctx) {
      const T = window.Tracer, fast = (ctx.speed || 1) >= 1.5, looks = ["BDPQ", "HNMRU", "OCGQ", "EF", "IJT", "LT", "VWY", "KX"];
      const two = (p) => { const L = p.key.toUpperCase(), all = ctx.shuffle([..."ABCDEFGHIJKLMNOPRSTUVWYZ"].filter((c) => c !== L && !T.alike(c, L) && !(c + L === "IL" || c + L === "LI"))), near = (c) => looks.some((g) => g.includes(c) && g.includes(L)), c = (fast && all.find(near)) || all.find((q) => !near(q)) || all[0]; return p.big ? c : c.toLowerCase(); };
      return T.start(ctx, "ant", CSS, (a) => {
        const { mk, host, k } = a, { tone, sweep, noise } = ctx.sfx, rug = mk("ant-rug", null), hill = mk("ant-hill", null, '<svg viewBox="0 0 140 70" width="100%" height="100%"><path d="M4 68Q34 8 70 8T136 68Z" fill="#a8693a" stroke="#111" stroke-width="5"/><ellipse cx="70" cy="18" rx="22" ry="8" fill="#2b1408"/></svg>'); k.stage.insertBefore(rug, host); k.stage.insertBefore(hill, host);
        let L = null, last = 0, food = [], run = 0, wait = []; const stolen = []; const hear = () => ctx.say(`${a.cur.name}!`);
        const plates = () => food.forEach((f, i) => { const z = L.fz; f.style.fontSize = `${z}px`; f.style.transform = `translate(${k.W * (0.06 + 0.88 * (i + 0.5) / food.length) - z / 2}px, ${L.fy}px)`; });
        // A walk through these points, `step` px at a time
        function walk(pts, step) { const out = []; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], m = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step)); for (let j = 0; j < m; j++) out.push([x0 + (x1 - x0) * j / m, y0 + (y1 - y0) * j / m]); } return out; }
        const ant = (cls = "") => mk(`ant-a ${cls}`, k.stage, ANT), hold = (e, t) => { mk("ld", e).textContent = t; }, set = (e, x, y, flip) => { e.style.transform = `translate(${x}px, ${y - L.az * 0.25}px) scaleX(${flip ? -1 : 1})`; };
        // The hungry ones by the hill
        const queue = () => wait.forEach((e, i) => set(e, L.hx + [-0.8, 0.8, -1.4, 1.4][i] * L.hw, k.H - L.az * 0.25, i % 2)), line = (on) => { wait.forEach((e) => e.remove()); wait = on ? [0, 1, 2, 3].map(() => ant("wait")) : []; if (L) queue(); };
        // One ant after the other, each on its own path: at(i, step) as it goes
        function march(paths, gap, ms, at, every) {
          const id = ++run, ants = paths.map(() => ant()), total = Math.max(...paths.map((P, i) => P.length + i * gap));
          a.anim(ms, (t) => { const head = t * total; ants.forEach((e, i) => { const P = paths[i], q = Math.floor(head - i * gap); if (q < 0 || q >= P.length) { e.style.visibility = "hidden"; return; } const [x, y] = P[q], [x1] = P[Math.min(P.length - 1, q + 2)]; if (at) at(i, q, e); if (Math.abs(x1 - x) > 0.5) e.flip = x1 < x; e.style.visibility = "visible"; set(e, x, y, e.flip); }); if (every) every(head); }, () => ants.forEach((e) => e.remove()));
          for (let i = 0; i * 230 < ms - 100; i++) ctx.later(() => { if (id === run) { tone([196, 262, 196, 330][i % 4], 0.07, "square", 0.08); noise(0.04, "highpass", 3000, 2500, 0.1); } }, i * 230);
        }
        // Sugar: thick lines (the letter) and a trail of crumbs (between it and the hill or the picnic)
        const d = (l) => (l.length < 2 ? "" : `M${l.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L")}`);
        function sugar(lines, crumbs) {
          const s = a.box.s, A = lines.map(d).join(""), B = crumbs.map(d).join(""); a.inkEl.innerHTML = `${B ? [["#5a3a12", 13], ["#fff", 8]].map(([c, w]) => `<path d="${B}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="0.1 20"/>`).join("") : ""}${A ? [["#111", 14.5], ["#fff", 12]].map(([c, w]) => `<path d="${A}" stroke="${c}" stroke-width="${w * s}" stroke-linecap="round"/>`).join("") : ""}`;
        }
        return {
          w: 13, tool: SHAKER, guide: ["#4c3a1a33", "#5a3a12"], layers: () => [{ c: "#111", w: 14.5 }, { c: "#fff", w: 12 }, { c: "#cfd8e6", w: 5, dash: [0.1, 7] }],
          card: (p) => (ctx.canSpeak === false || p.emoji ? `<span>${p.emoji} ${a.done ? p.key : "?"}</span>` : ""), hear, name: (p) => `${p.name}!`, asks: (b, name, key, n) => ctx.say(`${name}! ${n ? "" : "What does it start with?"}`),
          layout(W, H) {
            const fz = Math.min(W * 0.11, H * 0.12), hw = Math.min(W * 0.24, H * 0.24); L = { fz, fy: H * 0.03, az: Math.min(W * 0.14, H * 0.13, 84), hx: W / 2, hy: H - hw * 0.4 }; k.stage.style.setProperty("--az", `${L.az}px`); rug.style.cssText = `left:${W * 0.03}px;top:${-H * 0.05}px;width:${W * 0.94}px;height:${H * 0.07 + fz * 1.25}px`; hill.style.cssText = `width:${hw}px;height:${hw / 2}px;transform:translate(${W / 2 - hw / 2}px, ${H - hw * 0.5}px)`; L.hw = hw; plates(); queue();
            const top = H * 0.06 + fz * 1.3, bot = H - hw * 0.56; return { x: W / 2, y: (top + bot) / 2, w: W * 0.95, h: bot - top };
          },
          paint(x, y) { const t = performance.now(); if (t - last < 70) return; last = t; noise(0.06, "highpass", 4200, 3600, 0.13); a.bit({ x, y: y - 8, size: 7, css: "background:#fff;border:2px solid #8a93a3;border-radius:2px;box-sizing:border-box;", dx: (Math.random() - 0.5) * 50, dy: -12, fall: 26, ms: 350 }); },
          next(n) {
            line(true); food.forEach((f) => f.remove()); food = ctx.shuffle(FOOD.slice()).slice(0, 5).map((t) => { const e = mk("ant-food", null); e.textContent = t; k.stage.insertBefore(e, host); return e; }); if (L) plates(); tone(660, 0.1, "triangle", 0.1); tone(880, 0.12, "triangle", 0.1, 0.09);
            host.animate([{ opacity: 0, transform: "scale(.8)" }, { opacity: 1, transform: "none" }], { duration: 350 }); return 380;
          },
          lock() { tone(587, 0.08, "square", 0.08); tone(784, 0.1, "square", 0.08, 0.08); },
          bad(key, side) {
            const it = ctx.items.find((q) => String(q.text).toUpperCase() === key.toUpperCase()), q = a.slot(side), lines = a.poured, all = lines.flat(), end = all[all.length - 1] || [q.x, q.y], hill0 = [L.hx, L.hy], near = [q.x, q.y + q.h * 0.3]; ctx.say(`No! ${a.cur.name} doesn't start with ${(it && it.say) || key.toUpperCase()}!`);
            line(false); sugar(lines, [[hill0, near]]); const P = [...walk([hill0, near], 8), ...Array(22).fill(near), ...walk([near, hill0], 13)]; march([P, P, P], Math.round(L.az / 9), 2500); // (there, a fright, and back)
            const w = Math.min(k.W * 0.5, k.H * 0.56), e = mk("ant-eater", k.stage, EATER), y = q.y - w * 0.39, in0 = side ? Math.min(q.x - w * 0.02, k.W - w * 0.62) : Math.max(q.x - w * 0.97, -w * 0.38), out = side ? k.W + w * 0.5 : -w * 1.05; e.style.width = `${w}px`; e.style.height = `${w * 0.667}px`; if (side) e.firstChild.style.scale = "-1 1";
            e.animate([{ transform: `translate(${out}px, ${y}px)` }, { transform: `translate(${in0}px, ${y}px)`, offset: 0.16, easing: "linear" }, { transform: `translate(${in0}px, ${y}px)`, offset: 0.8, easing: "ease-in" }, { transform: `translate(${out}px, ${y}px)` }], { duration: 2400, delay: 550, easing: "ease-out", fill: "both" });
            ctx.later(() => { e.classList.add("slurp"); a.word(TEXT.slurp, k.W / 2, k.H * 0.36, true); noise(0.8, "bandpass", 500, 3200, 0.4); sweep(260, 1300, 0.8, "sine", 0.14); a.anim(800, (t) => { sugar(lines.map((l) => l.slice(Math.floor(l.length * t))), t < 0.4 ? [[hill0, near]] : []); if (Math.random() < 0.5) { const p = all[Math.floor(Math.random() * all.length)] || end; a.bit({ x: p[0], y: p[1], size: 9, css: "background:#fff;border:2px solid #8a93a3;border-radius:2px;box-sizing:border-box;", dx: q.x - p[0], dy: q.y - p[1], fall: q.y - p[1], ms: 260 }); } }, () => { a.inkEl.innerHTML = ""; e.classList.remove("slurp"); }); }, 1150);
            ctx.later(() => tone(110, 0.25, "sawtooth", 0.13), 2250); ctx.later(() => { e.remove(); line(true); }, 3000); return 3100;
          },
          done(n, end) {
            k.card.innerHTML = this.card(a.cur); line(false); a.word(TEXT.yay[n % 3], k.W / 2, k.H * 0.3);
            // Out of the hill, along the letter (slowly), up to the picnic; there each takes its own food, and home down the empty side
            const R = a.route().filter((l) => l.length), hill0 = [L.hx, L.hy], tail = R[R.length - 1], up = tail[tail.length - 1], rugY = L.fy + L.fz * 1.15, door = [up[0], rugY], start = walk([hill0, R[0][0]], 14), P = start.slice(), at = [];
            R.forEach((l, i) => { if (i) P.push(...walk([R[i - 1][R[i - 1].length - 1], l[0]], 14)); const w = l.length > 1 ? walk(l, 9) : [l[0]]; at.push({ from: P.length, w }); P.push(...w); }); const off = P.length, last2 = walk([up, door], 14); P.push(...last2);
            const side = [a.slot(1 - a.cur.side).x, a.box.y], gap = Math.round(L.az * 1.1 / 9), list = food.map((f, i) => ({ f, t: f.textContent, x: k.W * (0.06 + 0.88 * (i + 0.5) / food.length) })).sort((p, q) => Math.abs(p.x - door[0]) - Math.abs(q.x - door[0])), grab = [];
            const paths = list.map((o, i) => { const to = walk([door, [o.x, rugY]], 14); grab[i] = P.length + to.length; return [...P, ...to, ...walk([[o.x, rugY], side, hill0], 14)]; }), steps = Math.max(...paths.map((q, i) => q.length + i * gap)), ms = Math.min(7000, steps / 45 * 1000), tailGap = gap * (list.length - 1); let drawn = -9;
            const eaten = (head) => { const q = Math.floor(head - tailGap); if (q - drawn < 2 && drawn >= 0) return; drawn = Math.max(0, q); sugar(at.map(({ from, w }) => w.slice(Math.max(0, q - from))), [start.slice(Math.max(0, q)), last2.slice(Math.max(0, q - off))]); }; // (the last ant eats it up)
            march(paths, gap, ms, (i, q, e) => { if (q >= grab[i] && !e.load) { e.load = true; hold(e, list[i].t); list[i].f.style.visibility = "hidden"; tone(660 + i * 90, 0.09, "triangle", 0.12); } }, eaten); stolen.push(...list.map((o) => o.t));
            if (!end) return ms + 100;
            ctx.later(() => { // the party: all the food in a heap, and everybody dances round it
              a.inkEl.innerHTML = ""; a.word(TEXT.party, k.W / 2, k.H * 0.3); [392, 392, 523, 659, 784, 659, 784].forEach((f, i) => tone(f, 0.14, "square", 0.09, i * 0.15)); const z = Math.min(k.W * 0.13, k.H * 0.13); let m = 0;
              [5, 4, 3, 2, 1].forEach((c, r) => { for (let i = 0; i < c && m < stolen.length; i++, m++) { const e = mk("ant-pile", k.stage); e.textContent = stolen[m]; e.style.fontSize = `${z}px`; const x = k.W / 2 + (i - (c - 1) / 2) * z * 0.92 - z / 2, y = L.hy - z * (1.25 + r * 0.8); e.style.transform = `translate(${x}px, ${y}px)`; e.animate([{ transform: `translate(${L.hx - z / 2}px, ${L.hy}px) scale(.2)` }, { transform: e.style.transform }], { duration: 320, delay: m * 35, easing: "ease-out", fill: "backwards" }); } });
              [[0.1, 0.9], [0.9, 0.9], [0.13, 0.66], [0.87, 0.66], [0.27, 0.93], [0.73, 0.93]].forEach(([x, y], i) => { const e = ant("wait party"); e.style.zIndex = 8; e.style.setProperty("--az", `${L.az * 1.35}px`); set(e, k.W * x, k.H * y, x > 0.5); e.firstChild.style.animationDelay = `${-i * 0.09}s`; });
            }, ms); return ms + 2500;
          },
          timeout() { a.word(TEXT.late, k.W / 2, k.H * 0.3, true); sweep(500, 160, 0.9, "triangle", 0.12); },
        };
      }, { picks: (n) => T.sounds(ctx, n), two, rounds: true });
    },
  });
})();
