// CROP CIRCLES (2027-01-01): two letters to trace (js/tracer.js, `two`): BIG and little. A wheat field from above at night. The card shows a letter in
// one size; find the same letter in the OTHER size and fly the UFO along it, flattening the wheat. Right: aliens land on it for a party. Wrong:
// the farmer's tractor chases you off: GET OFF MY FIELD!. Letters whose two sizes look the same (c, o, s) only come when there's nothing else.
(function () {
  const TEXT = {
    name: { en: "Crop Circles" }, icon: "🛸", instruction: { en: "FIND THE\nMATCHING LETTER!" },
    howTo: { en: { steps: [["👀", "Look at the letter on the card. Is it BIG or little?"], ["🛸", "Find the same letter in the OTHER size. Fly the UFO along it!"], ["👽", "The aliens land for a party! Make 3 crop circles."]], tips: ["Big B goes with little b.", "Start at the green arrow. (Any way round still counts!)", "The wrong letter makes the farmer very cross!"] } },
    yay: ["WE COME IN PEACE!", "BLEEP BLORP!", "TAKE US TO YOUR LETTER!"], bad: "GET OFF MY FIELD!", party: "ALIEN PARTY!", late: "THE FARMER'S COMING!",
  };
  const SAME = "COSVWXZUKPI", NEAR = ["BDPR", "EF", "MNHW", "GQ", "ADQ", "TFJ", "UVY", "LT"];
  const CSS = `
  .crp .wk-stage { background:radial-gradient(ellipse at 50% 40%, #0000 40%, #1b235a88), repeating-linear-gradient(90deg, #d9ad3f 0 7px, #c4962c 7px 12px, #e6c05a 12px 18px); }
  .crp-ufo { position:absolute; width:84px; height:56px; margin:-34px 0 0 -42px; animation:crp-hov .2s ease-in-out infinite alternate; } .crp svg { overflow:visible; }
  .crp-big { position:absolute; left:0; top:0; z-index:8; pointer-events:none; } .crp-ray { position:absolute; left:0; top:0; z-index:5; pointer-events:none; background:linear-gradient(#b6ff6add, #b6ff6a22); clip-path:polygon(38% 0, 62% 0, 100% 100%, 0 100%); }
  .crp-al { position:absolute; left:0; top:0; z-index:7; pointer-events:none; } .crp-al svg { width:100%; height:100%; animation:crp-jig .26s ease-in-out infinite alternate; transform-origin:50% 100%; } .crp-trk { position:absolute; left:0; top:0; z-index:9; line-height:1; pointer-events:none; }
  @keyframes crp-hov { to { transform:translateY(-4px) rotate(5deg); } } @keyframes crp-jig { from { transform:rotate(-13deg); } to { transform:rotate(13deg) translateY(-14%); } }
  `;
  const UFO = '<svg viewBox="0 0 120 80" width="100%" height="100%"><g stroke="#111" stroke-width="5"><path d="M32 40Q32 6 60 6T88 40Z" fill="#bdf3ff"/><circle cx="60" cy="28" r="12" fill="#7be04a"/><ellipse cx="60" cy="48" rx="56" ry="20" fill="#b48cff"/></g><g fill="#ffe45c" stroke="#111" stroke-width="3"><circle cx="24" cy="48" r="6"/><circle cx="48" cy="56" r="6"/><circle cx="73" cy="56" r="6"/><circle cx="97" cy="48" r="6"/></g><circle cx="56" cy="26" r="3.4"/><circle cx="65" cy="26" r="3.4"/></svg>';
  const ALIEN = (c) => `<svg viewBox="0 0 90 120"><g stroke="#111" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M30 18L20 4M60 18L70 4" fill="none"/><circle cx="19" cy="5" r="5" fill="${c}"/><circle cx="71" cy="5" r="5" fill="${c}"/><path d="M26 82L8 66M64 82L82 62M36 104V117M54 104V117" fill="none"/><path d="M26 72h38v24q0 12-19 12T26 96z" fill="${c}"/><ellipse cx="45" cy="44" rx="37" ry="31" fill="${c}"/><ellipse cx="29" cy="42" rx="12" ry="15" fill="#fff"/><ellipse cx="61" cy="41" rx="14" ry="17" fill="#fff"/><path d="M34 64q11 9 22 0" fill="none"/></g><circle cx="32" cy="44" r="6"/><circle cx="58" cy="43" r="7"/></svg>`;
  registerMicrogame({
    id: "crop-circles", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base, duration: 36000, hardBonusMs: 6000,
    start(ctx) {
      const fast = (ctx.speed || 1) >= 1.5, U = (c) => c.toUpperCase();
      const two = (p) => { const L = U(p.key), all = ctx.shuffle([..."ABCDEFGHJKMNOPQRSTUVWXYZ"].filter((c) => c !== L && !(SAME.includes(c) && SAME.includes(L)))), near = (c) => NEAR.some((g) => g.includes(c) && g.includes(L)), c = (fast && all.find(near)) || all.find((q) => !near(q)) || all[0]; return p.big ? c : c.toLowerCase(); };
      return window.Tracer.start(ctx, "crp", CSS, (a) => {
        const { mk, k } = a, { tone, sweep, noise, slam } = ctx.sfx; let last = 0; const swap = (p) => (p.big ? p.key.toLowerCase() : U(p.key)), size = (b) => (b ? "BIG" : "little");
        const card = (p) => `<small>${size(p.big)}?</small><span>${swap(p)}${a.done ? p.key : "?"}</span>`, ask = () => `${a.cur.big ? "little" : "Big"} ${a.cur.sound}! Find ${a.cur.name}!`;
        const aliens = (n, x, y, w, z) => { for (let i = 0; i < n; i++) { const e = mk("crp-al", k.stage, ALIEN(["#7be04a", "#ff8ad0", "#5fd4ff", "#ffb13d", "#c9a0ff"][i % 5])), X = x + (n > 1 ? (i / (n - 1) - 0.5) * w : 0) - z / 2, Y = y + (i % 2) * z * 0.25; e.style.width = `${z}px`; e.style.height = `${z * 1.33}px`; e.style.transform = `translate(${X}px, ${Y}px)`; e.animate([{ transform: `translate(${x - z / 2}px, ${y - k.H * 0.4}px) scale(.2)` }, { transform: e.style.transform }], { duration: 420, easing: "cubic-bezier(.3,1.5,.5,1)" }); } }, clear = () => k.stage.querySelectorAll(".crp-al, .crp-big, .crp-ray").forEach((e) => e.remove());
        return {
          w: 13, tool: `<div class="crp-ufo">${UFO}</div>`, guide: ["#5b3d0955", "#4a2f05"], layers: () => [{ c: "#7c5a14", w: 14 }, { c: "#f4dc8c", w: 11 }, { c: "#c79c36", w: 2, off: -2.8 }, { c: "#c79c36", w: 2, off: 2.8 }],
          card, hear: () => ctx.say(a.done ? a.cur.name : ask()), name: (p) => `${p.name}!`, asks: () => ctx.say(ask()),
          layout: (W, H) => ({ x: W / 2, y: H * 0.5, w: W * 0.95, h: H * 0.86 }),
          paint(x, y) { const t = performance.now(); if (t - last < 90) return; last = t; tone(380 + Math.sin(t / 90) * 130, 0.09, "sine", 0.07); a.bit({ x, y: y + 12, size: 20, text: "🌾", dx: (Math.random() - 0.5) * 110, dy: -30, fall: 60, ms: 450 }); },
          next() { clear(); sweep(900, 400, 0.35, "sine", 0.09); a.host.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380 }); return 400; },
          lock() { tone(660, 0.08, "sine", 0.1); tone(990, 0.1, "sine", 0.1, 0.08); },
          bad(key, side) {
            const q = a.slot(side), z = Math.min(k.W, k.H) * 0.34, y = q.y - z * 0.45, e = mk("crp-trk", k.stage), s = mk("", e, "<span>🚜</span>"); e.style.fontSize = `${z}px`; s.style.cssText = `transform:scaleX(1)`; const it = ctx.items.find((i) => U(i.text) === U(key)); ctx.say(`That's ${(it && it.say) || U(key)}! Get off my field!`); [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => noise(0.12, "lowpass", 260, 120, 0.4, i * 0.2));
            e.animate([{ transform: `translate(${k.W + 20}px, ${y}px)` }, { transform: `translate(${k.W * 0.5 - z / 2}px, ${y - 12}px) rotate(-4deg)`, offset: 0.5 }, { transform: `translate(${-z * 1.4}px, ${y}px)` }], { duration: 2000, fill: "forwards" }); ctx.later(() => { slam(); a.word(TEXT.bad, k.W / 2, k.H * 0.16, true); }, 350); ctx.later(() => e.remove(), 2050); return 2250;
          },
          done(n, end) {
            k.card.innerHTML = card(a.cur); const q = a.slot(a.cur.side), x = end ? k.W / 2 : q.x, z = Math.min(k.W * 0.42, k.H * 0.4), u = mk("crp-big", k.stage, UFO), r = mk("crp-ray", k.stage), y = k.H * 0.03; u.style.cssText = `width:${z}px;height:${z * 0.67}px;transform:translate(${x - z / 2}px, ${y}px)`; r.style.cssText = `width:${z * 1.3}px;height:${k.H * 0.62}px;transform:translate(${x - z * 0.65}px, ${y + z * 0.5}px)`;
            u.animate([{ transform: `translate(${x - z / 2}px, ${-z}px)` }, { transform: u.style.transform }], { duration: 450, easing: "ease-out" }); r.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], { duration: 700 }); sweep(1400, 300, 0.5, "sine", 0.12);
            ctx.later(() => { const az = Math.min(k.W * 0.15, k.H * 0.2); aliens(end ? 5 : 3, x, k.H * 0.6, end ? k.W * 0.74 : Math.min(k.W * 0.34, az * 2.4), az); a.word(end ? TEXT.party : TEXT.yay[n % 3], k.W / 2, k.H * 0.1); (end ? [587, 659, 523, 262, 392, 587, 659, 523, 262, 392, 523, 784] : [587, 659, 523, 262, 392]).forEach((f, i) => tone(f, 0.17, "triangle", 0.14, i * 0.17)); }, 650); return end ? 3600 : 2450;
          },
          timeout() { a.word(TEXT.late, k.W / 2, k.H * 0.2, true); sweep(500, 120, 0.9, "sawtooth", 0.1); },
        };
      }, { two, use: (it) => !"IL".includes(U(it.text)), first: (it) => !SAME.includes(U(it.text)), rounds: true });
    },
  });
})();
