// LETTER SWAP WIZARD — a spelling game (2026-12-25, for the Ninja Castle). The word "cat" stands under its picture, and the
// card shows what it should turn into (🐱 ➜ 🎩). One letter glows: tap the new letter for it. ZAP! cat → hat, and the
// picture transforms. Then hat → hot → pot: 3 swaps in a chain. A wrong letter: POOF, green smoke (✕, 2 lose).
// The letter you tap flies to the wand and the wizard shoots it down a lightning beam into the word (2026-12-25, you asked
// for more drama). Every new pair of words is shown big in the middle first, and the clock waits until the voice is done.
// CVC only (the words where one letter makes a new word with a picture).
(function () {
  const TEXT = {
    name: { en: "Letter Swap Wizard" }, icon: "🧙",
    howTo: { en: {
      steps: [["👀", "Look at the card. The cat wants to turn into a hat!"], ["🔤", "One letter glows. Which letter turns \"cat\" into \"hat\"?"], ["👆", "Tap it and ZAP! Do 3 spells to win!"]],
      tips: ["Tap the card to hear the words again.", "A wrong letter goes POOF! Two and you lose."],
    } },
    instruction: { en: "SWAP THE\nLETTER!" },
    ask: (a, b) => `Change ${a} to ${b}!`, zap: ["ZAP!", "KAZAM!", "SHAZAM!"], poof: "POOF!", win: "ABRACADABRA!",
  };
  const NEED = 3;
  const CSS = `
  .lsw .wk-card { font-size:54px; line-height:1.15; } @media (max-width:480px) { .lsw .wk-card { font-size:38px; } }
  .lsw .wk-stage { background:radial-gradient(circle at 50% 34%, #8a6bff, #2c1a6b 72%); }
  .lsw-pic { position:absolute; left:50%; top:4%; width:var(--pz); height:var(--pz); margin-left:calc(var(--pz) * -.5); box-sizing:border-box; border:6px solid #111; border-radius:50%; background:#fff; outline:6px dashed #ffe95c; outline-offset:5px; display:flex; align-items:center; justify-content:center; font-size:calc(var(--pz) * .6); line-height:1; }
  .lsw-tiles { position:absolute; left:0; right:0; top:calc(4% + var(--pz) + 20px); display:flex; justify-content:center; gap:8px; }
  .lsw-t { width:var(--tz); height:var(--tz); box-sizing:border-box; background:#fff; color:#111; border:5px solid #111; border-radius:16px; box-shadow:0 6px 0 #111; display:flex; align-items:center; justify-content:center; font-size:calc(var(--tz) * .74); line-height:1; }
  .lsw-t.now { background:#ffe95c; box-shadow:0 0 0 7px #ff9a1f; animation:lsw-now .45s ease-in-out infinite alternate; } .lsw-t.new { background:#7dff9a; animation:lsw-pop .4s cubic-bezier(.2,1.8,.4,1); }
  .lsw-wiz { position:absolute; left:3%; bottom:calc(var(--oz) + 26px); width:var(--wz); height:calc(var(--wz) * 1.3); z-index:2; }
  .lsw-wiz .robe { position:absolute; left:4%; right:4%; bottom:0; height:46%; background:#1e6bff; border:5px solid #111; border-radius:50% 50% 8px 8px; }
  .lsw-wiz .head { position:absolute; left:16%; right:16%; top:30%; height:40%; background:#ffcf9e; border:5px solid #111; border-radius:50%; }
  .lsw-wiz .beard { position:absolute; left:22%; right:22%; top:56%; height:40%; background:#fff; border:5px solid #111; border-radius:20% 20% 60% 60%; }
  .lsw-wiz .hat { position:absolute; left:2%; right:2%; top:-8%; height:46%; background:#1e6bff; clip-path:polygon(56% 0, 74% 78%, 100% 84%, 100% 100%, 0 100%, 0 84%, 26% 78%); }
  .lsw-wiz .wk-eye { width:25%; top:38%; } .lsw-wiz .wk-eye.l { left:23%; } .lsw-wiz .wk-eye.r { right:23%; width:20%; }
  .lsw-wiz .wand { position:absolute; right:0; top:46%; width:9%; height:44%; z-index:1; background:#5a3a1e; border:3px solid #111; border-radius:6px; transform:rotate(16deg); transform-origin:50% 100%; } .lsw-wiz .tip { position:absolute; left:50%; top:-1.1em; transform:translateX(-50%); line-height:1.2; font-size:calc(var(--wz) * .24); color:#ffe95c; -webkit-text-stroke:2px #111; paint-order:stroke fill; }
  .lsw-wiz.cast { animation:lsw-cast .4s; } .lsw-wiz.win { animation:lsw-hop .3s ease-in-out infinite alternate; }
  .lsw-wiz.charge .tip { text-shadow:0 0 14px #fff, 0 0 30px #ffe95c, 0 0 46px #ffe95c; }
  .lsw-beam { position:absolute; inset:0; width:100%; height:100%; z-index:6; pointer-events:none; overflow:visible; } .lsw-beam polyline { fill:none; stroke-linejoin:round; stroke-linecap:round; }
  .lsw-beam .g { stroke:var(--c); stroke-width:34; opacity:.4; } .lsw-beam .m { stroke:var(--c); stroke-width:16; } .lsw-beam .w { stroke:#fff; stroke-width:6; }
  .lsw-orb { position:absolute; left:0; top:0; width:var(--os); height:var(--os); margin:calc(var(--os) * -.5) 0 0 calc(var(--os) * -.5); box-sizing:border-box; z-index:8; pointer-events:none; display:flex; align-items:center; justify-content:center; font-size:calc(var(--os) * .66); line-height:1; color:#111; background:#fff; border:4px solid #111; border-radius:50%; box-shadow:0 0 0 7px var(--c), 0 0 34px 12px var(--c); }
  .lsw-flash { position:absolute; inset:0; z-index:4; pointer-events:none; background:var(--c); }
  .lsw-spark { position:absolute; z-index:7; pointer-events:none; line-height:1; font-size:calc(var(--tz) * .4); color:var(--c); -webkit-text-stroke:2px #111; paint-order:stroke fill; }
  .lsw-ops { position:absolute; left:0; right:0; bottom:14px; display:flex; justify-content:center; gap:calc(var(--oz) * .22); }
  .lsw-o { width:var(--oz); height:var(--oz); padding:0; font:inherit; font-size:calc(var(--oz) * .62); line-height:1; color:#111; background:radial-gradient(circle at 34% 26%, #fff 0 10%, var(--c) 40%); border:5px solid #111; border-radius:50%; box-shadow:0 6px 0 #111; cursor:pointer; touch-action:manipulation; } .lsw-o.off { opacity:.3; filter:grayscale(1); pointer-events:none; } .lsw-o.right { box-shadow:0 0 0 9px #00d36b; }
  .lsw-poof { position:absolute; left:50%; top:0; width:calc(var(--pz) * 1.5); height:calc(var(--pz) * 1.5); margin-left:calc(var(--pz) * -.75); background:radial-gradient(circle, var(--c), transparent 66%); z-index:5; pointer-events:none; animation:lsw-poof .8s ease-out forwards; }
  @keyframes lsw-now { to { transform:translateY(-8px); } } @keyframes lsw-pop { from { transform:scale(0) rotate(-90deg); } } @keyframes lsw-cast { 40% { transform:rotate(12deg) translateY(-8%); } } @keyframes lsw-hop { to { transform:translateY(-10%); } } @keyframes lsw-poof { from { transform:scale(.2); } 40% { opacity:1; } to { transform:scale(1.5); opacity:0; } }
  `;
  // A chain of words, each one letter away from the last, starting as near the front of the list as it can.
  function chain(ctx) {
    const ws = ctx.items.filter((it) => it.emoji && /^[a-z]{3}$/.test(it.text));
    const at = (a, b) => { const d = [0, 1, 2].filter((i) => a.text[i] !== b.text[i]); return d.length === 1 && a.emoji !== b.emoji ? d[0] : -1; };
    let best = [];
    const walk = (c) => { if (c.length > best.length) best = c; if (c.length > NEED) return true; return ws.some((w) => !c.includes(w) && at(c[c.length - 1], w) >= 0 && walk([...c, w])); };
    for (const w of ws) if (walk([w])) break;
    return best.slice(1).map((to, i) => ({ from: best[i], to, at: at(best[i], to) }));
  }
  registerMicrogame({
    id: "letter-swap", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    skill: "spell", contentTypes: ["cvc"], duration: 15000, hardBonusMs: 3000, input: "tap", tutorial: true,
    start(ctx) {
      const { mk, EYES, spell } = window.WordKit, { tone, sweep, noise } = ctx.sfx, S = chain(ctx), sayOf = (it) => it.say || it.text;
      const N = Math.max(2, (ctx.speed >= 1.75 ? 4 : 3) - (window.Core.fewer ? 1 : 0));
      const k = window.WordKit.shell(ctx, { id: "lsw", css: CSS, need: S.length, misses: 2 });
      window.Core.scenery(k.stage, [["web", 7, 0, 18, { hang: true }], ["moonwin", 16, 40, 22, { wide: true }], ["potions", 84, 28, 28, { wide: true }], ["books", 84, 52, 28, { wide: true }], ["books", 84, 74, 28, { wide: true, flip: true }]]);
      const pic = mk("lsw-pic", k.stage), tiles = mk("lsw-tiles", k.stage), wiz = mk("lsw-wiz", k.stage, `<div class="robe"></div><div class="wand"><div class="tip">★</div></div><div class="head"></div><div class="beard"></div>${EYES}<div class="hat"></div>`), ops = mk("lsw-ops", k.stage);
      let n = 0, done = false, busy = true;
      const stop = k.fit(() => { const oz = Math.min(k.W / N - 24, k.H * 0.21, 120), pz = Math.min(k.W * 0.44, k.H * (k.W < k.H ? 0.25 : 0.34)), tz = Math.min(k.W * 0.2, k.H * 0.2, 120); k.vars({ "--oz": oz, "--pz": pz, "--tz": tz, "--wz": Math.min(190, Math.max(Math.min((k.W - tz * 3 - 40) / 2 * 0.88, k.H * 0.32), Math.min(k.W * 0.45, (k.H * 0.96 - pz - tz - oz - 46) / 1.45))) }); });
      const ask = () => k.sayHold(TEXT.ask(sayOf(S[n].from), sayOf(S[n].to)), () => busy || done); // (the clock waits for the voice)
      function deal() {
        const s = S[n], right = s.to.text[s.at], like = "aeiou".includes(right);
        k.card.textContent = `${s.from.emoji} ➜ ${s.to.emoji}`;
        pic.textContent = s.from.emoji; tiles.innerHTML = ""; s.from.text.split("").forEach((l, i) => { mk("lsw-t" + (i === s.at ? " now" : ""), tiles).textContent = l; });
        const no = [right, s.from.text[s.at]], wrong = like ? ctx.shuffle("aeiou".split("").filter((l) => !no.includes(l))).slice(0, N - 1) : spell.wrong(ctx, right, [...no, ..."aeiou"], N - 1, ctx.speed >= 1.5); // (a vowel among vowels, so it isn't given away)
        ops.innerHTML = "";
        ctx.shuffle([right, ...wrong]).forEach((l, i) => {
          const b = document.createElement("button"); b.className = "lsw-o"; b.textContent = l; b.style.setProperty("--c", ["#ff9ecb", "#9fe0ff", "#ffd86b", "#b8f09a"][i]);
          b.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(b, l); }); ops.appendChild(b);
        });
      }
      // Lightning from the wand's star to a letter of the word, and the tapped letter rides down it. then() at the hit.
      const FLY = 260, BEAM = 420;
      function shoot(b, l, tile, c, then) {
        const tip = wiz.querySelector(".tip"), from = k.at(b), orb = mk("lsw-orb", k.stage), os = Math.min(b.offsetWidth * 0.8, 84), calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        orb.textContent = l; orb.style.setProperty("--c", c); orb.style.setProperty("--os", `${os}px`);
        const put = (x, y) => { orb.style.transform = `translate(${x}px, ${y}px)`; }; put(from.x, from.y);
        wiz.classList.add("charge"); sweep(200, 900, FLY / 1000, "triangle", 0.1);
        let beam = null, hit = false; const t0 = performance.now();
        const step = () => {
          const t = performance.now() - t0, a = k.at(tip), z = k.at(tile);
          if (t < FLY) { const u = t / FLY; put(from.x + (a.x - from.x) * u, from.y + (a.y - from.y) * u - Math.sin(u * Math.PI) * 30); return ctx.raf(step); }
          if (!beam) {
            beam = mk("", k.stage, '<svg class="lsw-beam"><polyline class="g"/><polyline class="m"/><polyline class="w"/></svg>').firstChild; beam.style.setProperty("--c", c);
            sweep(1500, 240, 0.4, "sawtooth", 0.1); noise(0.35, "bandpass", 900, 4200, 0.28);
          }
          const u = Math.min(1, (t - FLY) / (BEAM * 0.6)), x = a.x + (z.x - a.x) * u, y = a.y + (z.y - a.y) * u, len = Math.hypot(x - a.x, y - a.y) || 1, N = 9; put(x, y);
          const pts = Array.from({ length: N + 1 }, (_, i) => { const v = i / N, j = i && i < N && !calm ? (Math.random() - 0.5) * 34 : 0; return `${a.x + (x - a.x) * v - (y - a.y) / len * j},${a.y + (y - a.y) * v + (x - a.x) / len * j}`; }).join(" ");
          beam.querySelectorAll("polyline").forEach((p) => p.setAttribute("points", pts));
          if (u >= 1 && !hit) { hit = true; orb.style.visibility = "hidden"; burst(z, c); then(); }
          if (t < FLY + BEAM) return ctx.raf(step);
          beam.parentNode.remove(); orb.remove(); wiz.classList.remove("charge");
        };
        step();
      }
      function burst(z, c) {
        const f = mk("lsw-flash", k.stage); f.style.setProperty("--c", c); f.animate([{ opacity: 0.55 }, { opacity: 0 }], { duration: 260, fill: "forwards" }); ctx.later(() => f.remove(), 270);
        for (let i = 0; i < 10; i++) {
          const s = mk("lsw-spark", k.stage), an = i / 10 * Math.PI * 2, d = k.H * (0.14 + Math.random() * 0.14);
          s.textContent = "★"; s.style.setProperty("--c", c); s.style.left = `${z.x}px`; s.style.top = `${z.y}px`;
          s.animate([{ transform: "translate(-50%, -50%) scale(.4)", opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(an) * d}px), calc(-50% + ${Math.sin(an) * d}px)) scale(1) rotate(180deg)`, opacity: 0 }], { duration: 560, easing: "ease-out", fill: "forwards" });
          ctx.later(() => s.remove(), 570);
        }
      }
      // The next pair of words: big in the middle, like at the start, while the voice asks. Then the taps open.
      function next() {
        n++; deal(); const ms = ctx.showAgain(k.card);
        ctx.later(() => { if (!done && !ctx.ended) { busy = false; ask(); } }, ms * 0.7); // (it's flying back by now)
      }
      function poof(c) { const p = mk("lsw-poof", k.stage); p.style.setProperty("--c", c); ctx.later(() => p.remove(), 820); }
      function tap(b, l) {
        if (busy || done || ctx.ended) return;
        busy = true; ctx.pauseTimer(6000); wiz.classList.remove("cast"); void wiz.offsetWidth; wiz.classList.add("cast");
        const s = S[n];
        const tile = tiles.children[s.at], right = l === s.to.text[s.at], last = !right && k.misses + 1 >= 2;
        if (!right) b.classList.add("off");
        if (last || (right && n + 1 >= S.length)) { done = true; ctx.freezeTimer(); }
        shoot(b, l, tile, right ? "#ffe95c" : "#8fe04a", () => (right ? zap(s, l, tile) : fizzle(last)));
      }
      function fizzle(last) {
        k.miss(); poof("#8fd14a"); k.word(TEXT.poof, true); sweep(400, 90, 0.35, "sawtooth", 0.12); noise(0.3, "lowpass", 900, 200, 0.3);
        if (last) { ctx.lose(); reveal(); return; }
        ctx.later(() => { if (!done && !ctx.ended) { busy = false; ask(); } }, 900);
      }
      function zap(s, l, t) {
        k.hit(); poof("#ffe95c"); k.word(TEXT.zap[n % 3]); sweep(400, 1800, 0.25, "square", 0.08); noise(0.2, "highpass", 2500, 6000, 0.2);
        t.textContent = l; t.className = "lsw-t new";
        pic.animate([{ transform: "none" }, { transform: "scale(.1) rotate(360deg)" }, { transform: "scale(1.2) rotate(720deg)" }, { transform: "rotate(720deg)" }], { duration: 600 });
        ctx.later(() => { pic.textContent = s.to.emoji; ctx.say(sayOf(s.to) + "!"); [659, 784, 1047].forEach((f, i) => tone(f, 0.12, "triangle", 0.09, i * 0.08)); }, 280);
        if (done) { k.win(1700); ctx.later(() => { wiz.classList.add("win"); k.word(TEXT.win); k.party(); }, 1100); return; }
        ctx.later(() => { if (!done && !ctx.ended) next(); }, 1500);
      }
      function reveal() { const s = S[n]; [...ops.children].forEach((b) => { if (b.textContent === s.to.text[s.at]) b.classList.add("right"); }); ctx.later(() => ctx.say(sayOf(s.to)), 500); }
      k.card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!done && !busy) ask(); });
      const onKey = (e) => { const b = ops.children[parseInt(e.key, 10) - 1]; if (b) tap(b, b.textContent); };
      document.addEventListener("keydown", onKey);
      ctx.onTimeout(() => { done = true; reveal(); });
      deal();
      // (the clock only starts after the reveal, so it's held from then until the voice has finished)
      ctx.say(TEXT.ask(sayOf(S[0].from), sayOf(S[0].to))); const wait = ctx.reveal(k.card);
      busy = false;
      const first = performance.now(), listen = () => { if (busy || done || n || ctx.ended) return; if (window.Core.isSpeaking() && performance.now() - first < 5000) { ctx.pauseTimer(400); ctx.later(listen, 100); } else ctx.pauseTimer(0); };
      ctx.later(listen, wait + 70);
      ctx.tutorial(S.map((s) => s.to), async (f) => {
        for (let r = 0; r < S.length && !done; r++) {
          await f.until(() => !busy && n === r, 5000); await f.point(k.card, 700);
          await f.tap([...ops.children].find((b) => b.textContent === S[r].to.text[S[r].at]));
          await f.until(() => n > r || done, 3000); await f.step();
        }
      });
      return () => { done = true; stop(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
