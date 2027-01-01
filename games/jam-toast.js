// JAM TOAST (2027-01-01): two letters to trace (js/tracer.js, `two`) for CVC words. Two slices of toast pop up, a dotted vowel on each; the card
// has the word with a hole (c _ t) and the voice says it. Spread jam along the vowel that belongs: a hungry monster gobbles the slice
// and BURPS out the picture. The wrong one: the toast jumps into your face, jam side first: SPLAT! 3 slices.
(function () {
  const TEXT = {
    name: { en: "Jam Toast" }, icon: "🍞", instruction: { en: "JAM THE\nRIGHT LETTER!" },
    howTo: { en: { steps: [["👂", "Listen to the word, like \"cat\". What sound is in the middle?"], ["🍓", "Two slices, two letters. Drag the jam along the RIGHT letter."], ["😋", "The monster gobbles it up! Make 3 slices."]], tips: ["Tap the card to hear the word again.", "Start at the green arrow. (Any way round still counts!)", "The wrong toast jumps in your face. SPLAT!"] } },
    pop: "POP!", chomp: "CHOMP!", burp: ["BUUURP!", "BUUUUURP!", "BUUUUUUURP!!"], splat: "SPLAT!", late: "BURNT TOAST!",
  };
  const CSS = `
  .jam .wk-stage { background:linear-gradient(#0000 0 70%, #111 70% calc(70% + 5px), #0000 0), linear-gradient(#0000 70%, #c98a4b 0), repeating-conic-gradient(#fff4cf 0 25%, #ffe2a0 0 50%) 0 0 / 76px 76px; }
  .jam-sl { position:absolute; left:0; top:0; z-index:3; pointer-events:none; } .jam-sl svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; } .jam-sl.gone { visibility:hidden; }
  .jam-sl .wk-eye { width:17%; top:-7%; } .jam-sl .wk-eye.l { left:31%; } .jam-sl .wk-eye.r { left:50%; width:20%; top:-10%; }
  .jam-mon { position:absolute; left:0; top:0; z-index:5; pointer-events:none; transition:transform .25s cubic-bezier(.3, 1.4, .5, 1); } .jam-mon svg { width:100%; height:100%; overflow:visible; } .jam-mon .op { display:none; } .jam-mon.open .op { display:block; } .jam-mon.open .cl { display:none; } .jam-mon.nom svg { animation:jam-nom .13s ease-in-out infinite alternate; transform-origin:50% 100%; }
  .jam-mess { position:absolute; inset:0; z-index:14; pointer-events:none; } .jam-mess i { position:absolute; background:#d3173f; border-radius:50% 46% 54% 48%; box-shadow:inset 6px 8px 0 #ff6d8a88; animation:jam-drip 1.5s ease-in forwards; }
  .jam-pop { position:absolute; left:0; top:0; z-index:12; line-height:1; pointer-events:none; }
  @keyframes jam-nom { to { transform:scale(1.06, .9); } } @keyframes jam-drip { 40% { transform:none; opacity:1; } to { transform:translateY(90px) scaleY(1.7); opacity:0; } }
  `;
  const BREAD = '<svg viewBox="0 0 118 135" preserveAspectRatio="none"><path d="M12 48Q-2 34 8 18Q18 3 59 3T110 18Q120 34 106 48V122Q106 132 96 132H22Q12 132 12 122Z" fill="#b8692b" stroke="#111" stroke-width="3.4"/><path d="M19 46Q7 34 15 22Q24 10 59 10T103 22Q111 34 99 46V118Q99 125 92 125H26Q19 125 19 118Z" fill="#f7d595"/><g fill="#e6b766"><circle cx="30" cy="112" r="2"/><circle cx="88" cy="116" r="2.4"/><circle cx="92" cy="60" r="1.8"/><circle cx="27" cy="62" r="2.2"/></g></svg>';
  const MON = '<svg viewBox="0 0 200 160"><g stroke="#111" stroke-width="6" stroke-linejoin="round"><path d="M38 40L26 6L66 24M162 40L174 6L134 24" fill="#ffd23f"/><path d="M12 170Q0 22 100 18Q200 22 188 170Z" fill="#8f6bff"/><circle cx="72" cy="48" r="20" fill="#fff"/><circle cx="126" cy="44" r="24" fill="#fff"/><path class="cl" d="M52 98Q100 126 148 98" fill="none" stroke-linecap="round"/><path class="op" d="M34 84Q100 66 166 84Q176 160 100 162Q24 160 34 84Z" fill="#4a0a1c"/><path class="op" d="M58 142Q100 116 142 142Q124 160 100 160Q74 160 58 142Z" fill="#ff7d95" stroke="none"/><path class="op" d="M58 79l9 20 10-22M124 77l10 22 9-20" fill="#fff" stroke-width="4"/></g><circle cx="74" cy="42" r="9"/><circle cx="122" cy="38" r="10"/></svg>';
  const SPOON = '<svg viewBox="0 0 50 130" style="position:absolute;width:48px;height:125px;margin:-8px 0 0 -24px;transform:rotate(-28deg);transform-origin:50% 8px"><g stroke="#111" stroke-width="5"><rect x="20" y="40" width="10" height="86" rx="5" fill="#b8c2cf"/><ellipse cx="25" cy="24" rx="17" ry="22" fill="#dfe6ee"/></g><ellipse cx="25" cy="22" rx="12" ry="15" fill="#d3173f"/></svg>';
  registerMicrogame({
    id: "jam-toast", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base, contentTypes: ["cvc"], skill: "spell", duration: 36000, hardBonusMs: 6000,
    start(ctx) {
      const { spell } = window.WordKit, picks = (n) => window.Tracer.cvcWords(ctx, n).map((it) => ({ it, key: it.text[1], word: it.text, emoji: it.emoji, name: it.say || it.text, sound: it.say || it.text, big: false }));
      const made = (p, v) => p.word[0] + v + p.word[2], two = (p) => { const all = ctx.shuffle([..."aeiou"].filter((v) => v !== p.key)); return all.find((v) => !spell.rude(made(p, v))) || all[0]; };
      return window.Tracer.start(ctx, "jam", CSS, (a) => {
        const { mk, host, k } = a, { tone, sweep, noise, slam } = ctx.sfx, sl = [0, 1].map(() => mk("jam-sl", host, BREAD + window.WordKit.EYES)), mon = mk("jam-mon", k.stage, MON), saved = []; let L = null, last = 0, up = false;
        const card = (full) => window.Tracer.gapCard(a.cur.word, 1, a.cur.emoji, full), hear = () => ctx.say(`${a.cur.name}!`), monAt = (y) => `translate(${k.W / 2 - L.mw / 2}px, ${y}px)`, seat = () => { mon.style.transform = monAt(up ? L.up : L.down); };
        const ease = (e, to, ms, easing = "ease-in") => { const m = e.animate([{ transform: e.style.transform || "none" }, { transform: to }], { duration: ms, easing, fill: "forwards" }); return m; };
        host.insertBefore(sl[1], host.firstChild); host.insertBefore(sl[0], host.firstChild);
        const inkMove = (to, ms) => a.inkEl.animate([{ transform: "none", opacity: 1 }, to], { duration: ms, easing: "ease-in", fill: "forwards" }), still = () => { [...sl, a.inkEl].forEach((e) => e.getAnimations().forEach((m) => m.cancel())); };
        return {
          w: 13, tool: SPOON, guide: ["#c8893f55", "#8a4a12"], layers: () => [{ c: "#7d0822", w: 14 }, { c: "#d3173f", w: 11.5 }, { c: "#ff8aa2", w: 2.6, off: -2.8, o: 0.8 }],
          card: () => card(a.done), hear, name: (p) => `${p.name}!`, asks: (b, name, key, n) => ctx.say(`${name}! ${n ? "" : "What's in the middle?"}`),
          layout(W, H) {
            const s = Math.min(W * 0.97 / 250, H * 0.73 / 135), mw = Math.min(W * 0.5, H * 0.46), y = Math.max(H * 0.09 + s * 67, (H - mw * 0.2) / 2); L = { s, y, mw, up: H - mw * 0.66, down: H - mw * 0.2 }; mon.style.width = `${mw}px`; mon.style.height = `${mw * 0.8}px`; seat();
            [0, 1].forEach((i) => { const e = sl[i]; e.style.width = `${118 * s}px`; e.style.height = `${135 * s}px`; e.style.transform = `translate(${W / 2 + (i ? 62 : -62) * s - 59 * s}px, ${y - 67.5 * s}px)`; }); return { x: W / 2, y: y + Math.min(10, 45 - a.cur.h / 2) * s /* (an i is tall: its dot still fits on the bread) */, w: (a.cur.w + 13) * s, h: (a.cur.h + 13) * s * 1.001 };
          },
          paint() { const t = performance.now(); if (t - last < 90) return; last = t; noise(0.07, "lowpass", 500 + Math.random() * 300, 260, 0.2); },
          next() {
            up = false; still(); sl.forEach((e) => e.classList.remove("gone")); mon.className = "jam-mon"; if (L) seat(); ctx.later(() => { a.word(TEXT.pop, k.W / 2, k.H * 0.5); tone(880, 0.08, "square", 0.1); }, 120); sweep(200, 900, 0.18, "square", 0.1);
            host.animate([{ transform: `translateY(${k.H}px)` }, { transform: `translateY(${-k.H * 0.07}px)`, offset: 0.65 }, { transform: "none" }], { duration: 480, easing: "ease-out" }); return 520;
          },
          lock(i) { sl[1 - i].classList.add("gone"); const q = a.slot(1 - i); noise(0.2, "bandpass", 700, 300, 0.2); for (let j = 0; j < 6; j++) a.bit({ x: q.x, y: q.y, size: 14, css: "background:#d99a4e;border:3px solid #111;box-sizing:border-box;border-radius:4px;", dx: (Math.random() - 0.5) * 200, dy: -60, fall: 200 }); },
          bad(v, i) {
            const e = sl[i], w = made(a.cur, v), real = spell.real(w) && !spell.rude(w), to = `translate(${k.W / 2 - 59 * L.s}px, ${k.H / 2 - 67 * L.s}px)`; sweep(300, 1400, 0.35, "sine", 0.14); e.style.zIndex = 13;
            const big = document.createElement("b"); big.textContent = v; big.style.cssText = `position:absolute;left:0;right:0;top:26%;text-align:center;color:#d3173f;font-size:${80 * L.s}px;line-height:1;font-weight:400`; e.appendChild(big);
            e.animate([{ transform: e.style.transform }, { transform: `${to} scale(.8) rotate(200deg)`, offset: 0.5 }, { transform: `${to} scale(2.6) rotate(360deg)` }], { duration: 560, easing: "ease-in", fill: "forwards" });
            ctx.later(() => { e.classList.add("gone"); e.style.zIndex = ""; big.remove(); slam(); noise(0.4, "lowpass", 900, 200, 0.5); const m = mk("jam-mess", k.stage); for (let j = 0; j < 13; j++) { const z = Math.min(k.W, k.H) * (0.1 + Math.random() * 0.2), d = document.createElement("i"); d.style.cssText = `left:${Math.random() * 86}%;top:${Math.random() * 74}%;width:${z}px;height:${z * 0.9}px`; m.appendChild(d); } a.word(TEXT.splat, k.W / 2, k.H * 0.35, true); ctx.later(() => m.remove(), 1500); ctx.say(real ? `${w}? No, ${a.cur.name}!` : `Uh oh! We need ${a.cur.name}!`); }, 560); return 2500;
          },
          done(n, end) {
            const i = a.cur.side, e = sl[i], q = a.slot(i); up = true; seat(); mon.classList.add("open"); saved.push(a.cur); k.card.innerHTML = card(true); tone(200, 0.3, "sawtooth", 0.07); const mx = k.W / 2, my = L.up + L.mw * 0.6;
            ctx.later(() => { ease(e, `translate(${mx - 59 * L.s}px, ${my - 67 * L.s}px) scale(.16) rotate(40deg)`, 380); a.inkEl.style.transformOrigin = `${q.x}px ${q.y}px`; inkMove({ transform: `translate(${mx - q.x}px, ${my - q.y}px) scale(.16) rotate(40deg)`, opacity: 1 }, 380); sweep(900, 300, 0.35, "sine", 0.12); }, 420);
            ctx.later(() => { e.classList.add("gone"); a.inkEl.innerHTML = ""; mon.classList.remove("open"); mon.classList.add("nom"); a.word(TEXT.chomp, mx, L.up - 24); [0, 1, 2, 3].forEach((j) => noise(0.09, "bandpass", 1100, 500, 0.35, j * 0.14)); }, 810);
            ctx.later(() => {
              mon.classList.remove("nom"); mon.classList.add("open"); a.word(TEXT.burp[n % 3], mx, k.H * 0.12); sweep(150, 62, 0.75, "sawtooth", 0.2); hear();
              (end ? saved : [a.cur]).forEach((c, j, all) => { const z = Math.min(k.H * 0.3, k.W * 0.26), p = mk("jam-pop", k.stage), x = k.W * (j + 0.5) / all.length - z / 2, y = k.H * 0.2, s = document.createElement("span"); if (c.emoji) { s.textContent = c.emoji; p.style.fontSize = `${z}px`; p.appendChild(s); } else { const b = mk("wk-lab", p); b.textContent = c.word; b.style.fontSize = `${z * 0.36}px`; } p.style.transform = `translate(${x}px, ${y}px)`; p.animate([{ transform: `translate(${mx - z / 2}px, ${my}px) scale(.1)` }, { transform: `translate(${x}px, ${y - 30}px) scale(1.15) rotate(14deg)`, offset: 0.7 }, { transform: p.style.transform }], { duration: 480, easing: "ease-out" }); if (!end) ctx.later(() => p.remove(), 1180); });
            }, 1500); return end ? 3500 : 2700;
          },
          timeout() { a.word(TEXT.late, k.W / 2, k.H * 0.3, true); sl.forEach((e) => { e.style.filter = "brightness(.35)"; }); k.card.innerHTML = card(true); sweep(500, 130, 0.9, "sawtooth", 0.1); },
        };
      }, { picks, two, rounds: true });
    },
  });
})();
