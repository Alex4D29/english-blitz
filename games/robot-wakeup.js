// ROBOT WAKE-UP (2027-01-01): two letters to trace (js/tracer.js, `two`), always LOOK-ALIKES (b / d, m / n, E / F). Two sleeping robots, each with a
// letter of loose wire on its chest. The voice asks for one, with a word ("little b, like ball": b and d sound alike too). Trace it with the
// spark: the robot wakes up and boogies. The wrong one goes haywire: sparks, its head shoots off on a spring. 3 robots.
(function () {
  const TEXT = {
    name: { en: "Robot Wake-Up" }, icon: "🤖", instruction: { en: "LISTEN! WAKE\nTHE ROBOT!" },
    howTo: { en: { steps: [["👂", "Listen! Which letter do you hear?"], ["🔍", "Look carefully: the two letters look nearly the same!"], ["⚡", "Trace the RIGHT one and the robot wakes up and dances. Wake 3 robots."]], tips: ["Tap the card to hear the letter again.", "Start at the green arrow. (Any way round still counts!)", "The wrong robot goes haywire!"] } },
    yay: ["BEEP BOOP!", "POWER ON!", "BOOGIE TIME!"], bad: "MALFUNCTION!", party: "ROBOT DISCO!", late: "BATTERY LOW...",
  };
  const PAIRS = { little: ["bd", "pq", "mn", "hn", "uv", "vw", "ft", "ad", "gq", "nr", "ce", "sz", "kx"], big: ["EF", "OQ", "CG", "MN", "MW", "PR", "BR", "UV", "VW", "VY", "DO", "BP", "KX", "SZ", "HN", "TJ"] };
  const COL = ["#4fc3ff", "#ff9a3d", "#b48cff"];
  const CSS = `
  .rbt .wk-stage { background:linear-gradient(#0000 0 84%, #111 84% calc(84% + 5px), #59657a 0), radial-gradient(circle, #ffffff18 0 5px, #0000 6px) 0 0 / 60px 60px, linear-gradient(#35476b, #5c7399); }
  .rbt-b { position:absolute; left:0; top:0; z-index:2; pointer-events:none; } .rbt-b svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; } .rbt-b .on, .rbt-b.wake .off { display:none; } .rbt-b.wake .on { display:block; } .rbt-b.dim { filter:brightness(.55); }
  .rbt-b.wake, .rbt-ink.wake { animation:rbt-boogie .3s ease-in-out infinite alternate; } .rbt-b.wake .arm { animation:rbt-arm .3s ease-in-out infinite alternate; transform-box:fill-box; transform-origin:50% 0; }
  .rbt-b.mad { animation:rbt-mad .06s linear infinite alternate; } .rbt-b .hd { transition:transform .22s cubic-bezier(.3, 2, .5, 1); } .rbt-b .spr { opacity:0; } .rbt-b.boom .hd { transform:translateY(-34px) rotate(24deg); } .rbt-b.boom .spr { opacity:1; }
  @keyframes rbt-boogie { from { translate:-9px 0; } to { translate:9px -12px; } } @keyframes rbt-arm { from { transform:rotate(-26deg); } to { transform:rotate(26deg); } } @keyframes rbt-mad { from { translate:-5px 2px; } to { translate:5px -2px; } }
  `;
  const BOT = (c) => `<svg viewBox="0 0 118 190"><g stroke="#111" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"><path class="arm" d="M2 70h8v56h-8z" fill="#93a1b5"/><path class="arm" d="M108 70h8v56h-8z" fill="#93a1b5"/><path d="M28 168v14h-14v6h28v-20zM90 168v14h14v6h-28v-20z" fill="#6d7c92"/><path class="spr" d="M59 46l-9-6 18-6-18-6 18-6-9-6" fill="none"/><g class="hd"><path d="M59 12V4" /><circle class="off" cx="59" cy="4" r="4" fill="#77828f"/><circle class="on" cx="59" cy="4" r="5" fill="#ffe45c"/><rect x="30" y="11" width="58" height="34" rx="8" fill="${c}"/><g class="off"><path d="M39 27h13M64 27h15M50 38h18" fill="none"/></g><g class="on"><circle cx="46" cy="25" r="9" fill="#fff"/><circle cx="72" cy="24" r="11" fill="#fff"/><path d="M46 38h27" stroke-width="5"/></g></g><rect x="7" y="45" width="104" height="125" rx="10" fill="${c}"/><rect x="13" y="51" width="92" height="113" rx="6" fill="#15202f"/></g><g class="on" fill="#111"><circle cx="48" cy="26" r="4"/><circle cx="70" cy="25" r="5"/></g></svg>`;
  const SPARK = '<svg viewBox="0 0 60 120" style="position:absolute;width:56px;height:112px;margin:-20px 0 0 -28px;transform:rotate(-26deg);transform-origin:50% 20px"><path d="M30 2l6 12 13-4-7 11 9 9-13 1-4 13-7-11-13 4 6-12-9-9 13-2z" fill="#ffe45c" stroke="#111" stroke-width="3"/><path d="M26 36h10v24H26z" fill="#b8c2cf" stroke="#111" stroke-width="4"/><rect x="19" y="58" width="24" height="58" rx="9" fill="#e8173c" stroke="#111" stroke-width="5"/></svg>';
  registerMicrogame({
    id: "robot-wakeup", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base, duration: 36000, hardBonusMs: 6000,
    start(ctx) {
      const mates = (key) => PAIRS[key === key.toLowerCase() ? "little" : "big"].filter((p) => p.includes(key)).map((p) => p.replace(key, ""));
      const picks = (n) => { const out = []; for (const it of ctx.items) { const L = String(it.text).toUpperCase(), ok = ctx.shuffle([L, L.toLowerCase()]).filter((q) => mates(q).length); if (out.length >= n || !ok.length || out.some((p) => p.key.toUpperCase() === L)) continue; const key = ok[0], big = key === L, like = it.word && it.word[0].toUpperCase() === L ? `, like ${it.word}` : ""; out.push({ it, key, big, like, sound: it.say || L, name: `${big ? "Big" : "little"} ${it.say || L}` }); } return out; };
      return window.Tracer.start(ctx, "rbt", CSS, (a) => {
        const { mk, host, k } = a, { tone, sweep, noise, slam } = ctx.sfx, bots = [0, 1].map(() => mk("rbt-b", host)); bots.slice().reverse().forEach((b) => host.insertBefore(b, host.firstChild)); let last = 0, L = null, hum = 0;
        const ask = () => `Find ${a.cur.name}${a.cur.like}!`, sayOf = (key) => { const it = ctx.items.find((q) => String(q.text).toUpperCase() === key.toUpperCase()); return `${key === key.toLowerCase() ? "little" : "Big"} ${(it && it.say) || key.toUpperCase()}`; };
        const card = () => `<small>${a.cur.big ? "BIG" : "little"}</small><span>${ctx.canSpeak === false || a.done ? a.cur.key : "👂"}</span>`, sparks = (x, y, n) => { for (let i = 0; i < n; i++) a.bit({ x, y, size: 24, text: i % 2 ? "⚡" : "✨", dx: (Math.random() - 0.5) * 300, dy: -120, fall: 150, ms: 800 }); };
        return {
          w: 13, tool: SPARK, guide: ["#ffffff22", "#8fd0ff"], layers: () => [{ c: "#0b6b3a", w: 13 }, { c: "#36f08a", w: 9 }, { c: "#eafff2", w: 2.8 }],
          card, hear: () => ctx.say(a.done ? a.cur.name : ask()), name: (p) => `Yes! ${p.name}!`, asks: () => ctx.say(ask()),
          layout(W, H) { const s = Math.min(W * 0.97 / 250, H * 0.9 / 196), y = H * 0.94 - 95 * s; L = { s, y }; [0, 1].forEach((i) => { const e = bots[i]; e.style.width = `${118 * s}px`; e.style.height = `${190 * s}px`; e.style.transform = `translate(${W / 2 + (i ? 62 : -62) * s - 59 * s}px, ${y - 95 * s}px)`; }); return { x: W / 2, y: y + 12.5 * s, w: (a.cur.w + 13) * s, h: (a.cur.h + 13) * s * 1.001 }; },
          paint() { const t = performance.now(); if (t - last < 80) return; last = t; tone(110 + (hum = (hum + 17) % 240), 0.06, "sawtooth", 0.05); if (Math.random() < 0.4) noise(0.04, "highpass", 5000, 4000, 0.12); },
          next(n) { hum = 0; a.inkEl.classList.remove("rbt-ink", "wake"); bots.forEach((b, i) => { b.className = "rbt-b"; b.innerHTML = BOT(COL[(n + i) % 3]); }); tone(200, 0.1, "square", 0.08); host.animate([{ transform: `translateY(${k.H}px)` }, { transform: "none" }], { duration: 480, easing: "cubic-bezier(.2,1.1,.4,1)" }); return 520; },
          lock(i) { bots[1 - i].classList.add("dim"); sweep(200, 700, 0.2, "square", 0.07); },
          bad(key, i) {
            const b = bots[i], q = a.slot(i); b.classList.add("mad"); sweep(200, 1600, 0.6, "sawtooth", 0.12); sparks(q.x, q.y, 8); ctx.later(() => { b.classList.add("boom"); slam(); noise(0.4, "lowpass", 1200, 200, 0.45); sparks(q.x, L.y - 80 * L.s, 12); a.word(TEXT.bad, k.W / 2, L.y + 20 * L.s, true); ctx.say(`Oops! That's ${sayOf(key)}.`); }, 620);
            ctx.later(() => { b.classList.remove("mad"); b.classList.add("dim"); sweep(600, 70, 0.7, "sawtooth", 0.09); }, 1750); ctx.later(() => ctx.say(ask()), 2450); return 2500;
          },
          done(n, end) {
            const i = a.cur.side, q = a.slot(i), all = () => { bots.forEach((b) => { b.className = "rbt-b wake"; }); }; k.card.innerHTML = card(); bots[i].classList.add("wake"); a.inkEl.classList.add("rbt-ink", "wake"); a.word(TEXT.yay[n % 3], k.W / 2, k.H * 0.12); sparks(q.x, q.y, 8);
            (end ? [0, 1, 2, 3] : [0, 1]).forEach((r) => [262, 262, 392, 330, 262, 466, 392].forEach((f, j) => { if (r < 2 || end) tone(f * (r % 2 ? 1.12 : 1), 0.09, "square", 0.08, (r * 7 + j) * 0.12); })); if (end) ctx.later(() => { all(); a.word(TEXT.party, k.W / 2, k.H * 0.12); k.stage.animate([{ filter: "hue-rotate(0deg)" }, { filter: "hue-rotate(360deg)" }], { duration: 1700 }); }, 1500); return end ? 3500 : 1950;
          },
          timeout() { a.word(TEXT.late, k.W / 2, k.H * 0.2, true); bots.forEach((b) => b.classList.add("dim")); sweep(400, 60, 1.1, "sawtooth", 0.1); },
        };
      }, { picks, two: (p) => ctx.pick(mates(p.key)), rounds: true });
    },
  });
})();
