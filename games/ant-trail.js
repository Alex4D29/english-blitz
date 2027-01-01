// ANT TRAIL (2027-01-01): two letters to trace (js/tracer.js, `two`) by first SOUND, for the phonics list. A picnic seen from above. The card has a
// picture: which letter does it start with? Pour sugar along that letter and a parade of googly ants marches over it, the way it is
// written, and carries off the picnic. The wrong one: they march off with YOUR PANTS. 3 letters. Two letters that could make the same
// sound (c / k) are never together (Tracer.alike).
(function () {
  const TEXT = {
    name: { en: "Ant Trail" }, icon: "🐜", instruction: { en: "WHAT DOES IT\nSTART WITH?" },
    howTo: { en: { steps: [["👀", "Look at the picture and listen. What letter does it START with?"], ["🍚", "Two letters! Pour the sugar along the RIGHT one."], ["🐜", "The ants march along it and steal the picnic! Do 3 letters."]], tips: ["Say the word slowly. What's the first sound?", "Tap the card to hear the word again.", "The wrong letter? The ants take your pants!"] } },
    yay: ["YUM YUM!", "HUP, TWO, THREE!", "MARCH!"], pants: "MY PANTS!", party: "PICNIC THIEVES!", late: "NO SUGAR!",
  };
  const FOOD = ["🍉", "🥪", "🧁", "🍓", "🧀", "🍪", "🍇", "🍰"];
  const CSS = `
  .ant .wk-stage { background:radial-gradient(circle, #58b548 0 3px, #0000 4px) 0 0 / 46px 40px, #86d968; }
  .ant-rug { position:absolute; z-index:0; box-sizing:border-box; border:5px solid #111; border-radius:14px; background:repeating-linear-gradient(90deg, #e8173c55 0 34px, #0000 34px 68px), repeating-linear-gradient(0deg, #e8173c55 0 34px, #0000 34px 68px), #fff; }
  .ant-food { position:absolute; left:0; top:0; z-index:1; line-height:1; pointer-events:none; } .ant-hill { position:absolute; left:0; top:0; z-index:1; pointer-events:none; }
  .ant-a { position:absolute; left:0; top:0; width:var(--az); height:var(--az); margin:calc(var(--az) * -.5); z-index:7; pointer-events:none; visibility:hidden; } .ant-a svg { width:100%; height:100%; overflow:visible; animation:ant-walk .16s linear infinite alternate; } .ant-a .ld { position:absolute; left:50%; top:-4%; transform:translate(-50%, -50%); font-size:calc(var(--az) * .74); line-height:1; }
  .ant-pants { position:absolute; left:0; top:0; z-index:9; line-height:1; pointer-events:none; }
  @keyframes ant-walk { from { transform:rotate(-7deg); } to { transform:rotate(7deg) translateY(-5%); } }
  `;
  const ANT = '<svg viewBox="0 0 100 80"><g stroke="#111" stroke-width="5" stroke-linecap="round" fill="none"><path d="M36 50L26 74M50 52V76M62 50L72 74M78 22L86 4M88 24L98 10"/></g><g fill="#7a2f1b" stroke="#111" stroke-width="5"><ellipse cx="24" cy="42" rx="21" ry="17"/><circle cx="52" cy="44" r="12"/><circle cx="78" cy="38" r="18"/></g><g stroke="#111" stroke-width="3" fill="#fff"><circle cx="74" cy="32" r="9"/><circle cx="89" cy="33" r="8"/></g><circle cx="77" cy="33" r="4"/><circle cx="91" cy="34" r="3.6"/></svg>';
  const SHAKER = '<svg viewBox="0 0 56 90" style="position:absolute;width:58px;height:93px;margin:-96px 0 0 -44px;transform:rotate(158deg);transform-origin:50% 50%"><g stroke="#111" stroke-width="5" stroke-linejoin="round"><path d="M8 26H48L52 86H4Z" fill="#dff1ff"/><path d="M6 50H50L52 84H4Z" fill="#fff"/><path d="M10 26Q10 4 28 4T46 26Z" fill="#b8c2cf"/></g><g fill="#111"><circle cx="20" cy="17" r="2.4"/><circle cx="28" cy="13" r="2.4"/><circle cx="36" cy="17" r="2.4"/></g></svg>';
  registerMicrogame({
    id: "ant-trail", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base, contentTypes: ["phonics"], duration: 36000, hardBonusMs: 6000,
    start(ctx) {
      const T = window.Tracer, fast = (ctx.speed || 1) >= 1.5, looks = ["BDPQ", "HNMRU", "OCGQ", "EF", "IJT", "LT", "VWY", "KX"];
      const two = (p) => { const L = p.key.toUpperCase(), all = ctx.shuffle([..."ABCDEFGHIJKLMNOPRSTUVWYZ"].filter((c) => c !== L && !T.alike(c, L) && !(c + L === "IL" || c + L === "LI"))), near = (c) => looks.some((g) => g.includes(c) && g.includes(L)), c = (fast && all.find(near)) || all.find((q) => !near(q)) || all[0]; return p.big ? c : c.toLowerCase(); };
      return T.start(ctx, "ant", CSS, (a) => {
        const { mk, host, k } = a, { tone, sweep, noise } = ctx.sfx, rug = mk("ant-rug", null), hill = mk("ant-hill", null, '<svg viewBox="0 0 140 70" width="100%" height="100%"><path d="M4 68Q34 8 70 8T136 68Z" fill="#a8693a" stroke="#111" stroke-width="5"/><ellipse cx="70" cy="18" rx="22" ry="8" fill="#2b1408"/></svg>'); k.stage.insertBefore(rug, host); k.stage.insertBefore(hill, host);
        let L = null, last = 0, food = [], run = 0; const hear = () => ctx.say(`${a.cur.name}!`);
        const plates = () => food.forEach((f, i) => { const z = L.fz; f.style.fontSize = `${z}px`; f.style.transform = `translate(${k.W * (0.06 + 0.88 * (i + 0.5) / food.length) - z / 2}px, ${L.fy}px)`; });
        // Every line of the letter as one walk, in px, about 9 px a step: out of the hill, along the lines, off to the side
        function walk(lines, off) {
          const far = [[L.hx, L.hy], ...lines.flat(), off], out = []; for (let i = 1; i < far.length; i++) { const [x0, y0] = far[i - 1], [x1, y1] = far[i], m = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 9)); for (let j = 0; j < m; j++) out.push([x0 + (x1 - x0) * j / m, y0 + (y1 - y0) * j / m]); } return out;
        }
        function parade(lines, n, ms, load, off) {
          const P = walk(lines, off), id = ++run, gap = Math.round(L.az * 1.05 / 9), ants = Array.from({ length: n }, (_, i) => { const e = mk("ant-a", k.stage, ANT), t = load(i); if (t) { const s = mk("ld", e); s.textContent = t; } return e; }), total = P.length + gap * n;
          a.anim(ms, (t) => { const head = t * total; ants.forEach((e, i) => { const q = Math.floor(head - i * gap); if (q < 0 || q >= P.length - 1) { e.style.visibility = "hidden"; return; } const [x, y] = P[q], [x1] = P[Math.min(P.length - 1, q + 2)]; e.style.visibility = "visible"; e.style.transform = `translate(${x}px, ${y - L.az * 0.25}px) scaleX(${x1 < x - 0.5 ? -1 : 1})`; }); }, () => ants.forEach((e) => e.remove()));
          const beat = ms / 12; for (let i = 0; i < 12; i++) ctx.later(() => { if (id === run) { tone([196, 262, 196, 330][i % 4], 0.07, "square", 0.08); noise(0.04, "highpass", 3000, 2500, 0.1); } }, i * beat); return ants;
        }
        return {
          w: 13, tool: SHAKER, guide: ["#4c3a1a33", "#5a3a12"], layers: () => [{ c: "#111", w: 14.5 }, { c: "#fff", w: 12 }, { c: "#cfd8e6", w: 5, dash: [0.1, 7] }],
          card: (p) => (ctx.canSpeak === false || p.emoji ? `<span>${p.emoji} ${a.done ? p.key : "?"}</span>` : ""), hear, name: (p) => `${p.name}!`, asks: (b, name, key, n) => ctx.say(`${name}! ${n ? "" : "What does it start with?"}`),
          layout(W, H) {
            const fz = Math.min(W * 0.11, H * 0.12), hw = Math.min(W * 0.24, H * 0.24); L = { fz, fy: H * 0.03, az: Math.min(W * 0.1, H * 0.1, 64), hx: W / 2, hy: H - hw * 0.4 }; k.stage.style.setProperty("--az", `${L.az}px`); rug.style.cssText = `left:${W * 0.03}px;top:${-H * 0.05}px;width:${W * 0.94}px;height:${H * 0.07 + fz * 1.25}px`; hill.style.cssText = `width:${hw}px;height:${hw / 2}px;transform:translate(${W / 2 - hw / 2}px, ${H - hw * 0.5}px)`; plates();
            const top = H * 0.06 + fz * 1.3, bot = H - hw * 0.56; return { x: W / 2, y: (top + bot) / 2, w: W * 0.95, h: bot - top };
          },
          paint(x, y) { const t = performance.now(); if (t - last < 70) return; last = t; noise(0.06, "highpass", 4200, 3600, 0.13); a.bit({ x, y: y - 8, size: 7, css: "background:#fff;border:2px solid #8a93a3;border-radius:2px;box-sizing:border-box;", dx: (Math.random() - 0.5) * 50, dy: -12, fall: 26, ms: 350 }); },
          next(n) {
            food.forEach((f) => f.remove()); food = ctx.shuffle(FOOD.slice()).slice(0, 5).map((t) => { const e = mk("ant-food", null); e.textContent = t; k.stage.insertBefore(e, host); return e; }); if (L) plates(); tone(660, 0.1, "triangle", 0.1); tone(880, 0.12, "triangle", 0.1, 0.09);
            host.animate([{ opacity: 0, transform: "scale(.8)" }, { opacity: 1, transform: "none" }], { duration: 350 }); return 380;
          },
          lock() { tone(587, 0.08, "square", 0.08); tone(784, 0.1, "square", 0.08, 0.08); },
          bad(key, side) {
            const it = ctx.items.find((q) => String(q.text).toUpperCase() === key.toUpperCase()), q = a.slot(side), z = Math.min(k.W, k.H) * 0.24, off = side ? k.W + 90 : -90; ctx.say(`No! ${a.cur.name} doesn't start with ${(it && it.say) || key.toUpperCase()}!`);
            const P = [[L.hx, L.hy], [q.x, q.y + q.h * 0.2], [off, q.y + q.h * 0.2]]; parade([[P[1]]], 7, 2300, () => "", P[2]); const p = mk("ant-pants", k.stage); p.textContent = "🩲"; p.style.fontSize = `${z}px`; const y = P[1][1] - L.az * 0.7 - z * 0.75, me = k.W * 0.5 - z / 2;
            p.animate([{ transform: `translate(${me}px, ${k.H}px)` }, { transform: `translate(${q.x - z / 2}px, ${y}px) rotate(-8deg)`, offset: 0.4 }, { transform: `translate(${q.x - z / 2 + (off - q.x) * 0.3}px, ${y - 8}px) rotate(8deg)`, offset: 0.6 }, { transform: `translate(${off + (side ? z : -z * 2)}px, ${y}px) rotate(-8deg)` }], { duration: 2300, fill: "forwards" }); ctx.later(() => { a.word(TEXT.pants, k.W / 2, k.H * 0.3, true); sweep(900, 300, 0.5, "triangle", 0.12); }, 800); ctx.later(() => p.remove(), 2350); return 2500;
          },
          done(n, end) {
            k.card.innerHTML = this.card(a.cur); const ms = end ? 3600 : 2700, take = food.map((f) => f.textContent); a.word(TEXT.yay[n % 3], k.W / 2, k.H * 0.3); parade(a.route(), end ? 12 : 8, ms, (i) => take[i % take.length], [k.W + 90, k.H * 0.5]);
            food.forEach((f, i) => ctx.later(() => f.animate([{ transform: f.style.transform, opacity: 1 }, { transform: `translate(${L.hx - L.fz / 2}px, ${L.hy}px) scale(.5)`, opacity: 0 }], { duration: 420, easing: "ease-in", fill: "forwards" }), i * 110)); if (end) ctx.later(() => a.word(TEXT.party, k.W / 2, k.H * 0.16), 1500); return ms + 100;
          },
          timeout() { a.word(TEXT.late, k.W / 2, k.H * 0.3, true); sweep(500, 160, 0.9, "triangle", 0.12); },
        };
      }, { picks: (n) => T.sounds(ctx, n), two, rounds: true });
    },
  });
})();
