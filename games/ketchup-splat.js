// KETCHUP SPLAT — a spelling game (2026-12-25, for the Sports Stadium: hot dogs). A giant googly-eyed hot dog waits above a row of
// squeezy ketchup bottles, a letter on each. The card shows the picture and a box for each letter (sight words: the word, faintly).
// Tap the bottles in order and the word is squirted onto the hot dog. A wrong bottle squirts YOU: SPLAT, all over the
// screen (✕, 3 lose). 2 hot dogs win. A letter that comes twice uses the same bottle twice.
(function () {
  const TEXT = {
    name: { en: "Ketchup Splat" }, icon: "🌭",
    howTo: (list) => ({ en: {
      steps: [list.type === "hfw" ? ["👀", "Look at the word on the card. Which letter comes first?"] : ["👂", "Listen to the word, like \"cat\". Which letter comes first?"], ["👆", "Tap that ketchup bottle. SQUIRT!"], ["🌭", "Write the whole word on the hot dog. Do 2 hot dogs to win!"]],
      tips: ["Tap the card to hear the word again.", "The wrong bottle squirts YOU! Three and you lose."],
    } }),
    instruction: { en: "SQUIRT\nTHE WORD!" }, yum: "YUM!", splat: "SPLAT!", win: "HOT DOG!",
  };
  const NEED = 2;
  const CSS = `
  .kts .wk-stage { background:repeating-conic-gradient(#ffe08a 0 25%, #ffd15c 0 50%) 0 0 / 90px 90px; }
  .kts-dog { position:absolute; left:50%; top:11%; width:var(--dw); height:var(--dh); margin-left:calc(var(--dw) * -.5); z-index:2; }
  .kts-dog .in { position:absolute; inset:0; } .kts-dog.hop .in { animation:kts-hop .28s ease-in-out infinite alternate; }
  .kts-dog .bun { position:absolute; left:3%; right:3%; box-sizing:border-box; background:#e6a65a; border:6px solid #111; } .kts-dog .bun.t { top:12%; height:46%; border-radius:99px 99px 30px 30px; } .kts-dog .bun.b { bottom:0; height:46%; border-radius:30px 30px 99px 99px; background:#f2bd74; }
  .kts-dog .dog { position:absolute; left:0; right:0; top:32%; height:46%; box-sizing:border-box; background:#c9572f; border:6px solid #111; border-radius:999px; display:flex; align-items:center; justify-content:center; gap:3%; font-size:calc(var(--dh) * .36); line-height:1; color:#ffe95c; -webkit-text-stroke:3px #111; paint-order:stroke fill; }
  .kts-dog .dog { background:linear-gradient(#f0a878, #e08a55); } .kts-dog .dog span { color:#e0121f; -webkit-text-stroke:5px #fff; animation:kts-sq .25s cubic-bezier(.2,1.8,.4,1); }
  .kts-dog .wk-eye { width:calc(var(--dh) * .25); top:-6%; z-index:1; } .kts-dog .wk-eye.l { left:calc(50% - var(--dh) * .29); } .kts-dog .wk-eye.r { left:calc(50% + var(--dh) * .03); width:calc(var(--dh) * .21); top:-3%; }
  .kts-row { position:absolute; left:0; right:0; bottom:12px; display:flex; justify-content:center; gap:var(--gp); z-index:4; }
  .kts-b { position:relative; width:var(--bw); height:var(--bh); padding:0; border:0; background:none; font:inherit; cursor:pointer; touch-action:manipulation; }
  .kts-b .noz { position:absolute; left:38%; width:24%; top:0; height:24%; background:#fff; border:4px solid #111; box-sizing:border-box; clip-path:polygon(30% 0, 70% 0, 100% 100%, 0 100%); background:#ffb3b8; }
  .kts-b .bod { position:absolute; inset:22% 0 0; box-sizing:border-box; background:#e0121f; border:5px solid #111; border-radius:22px 22px 14px 14px; } .kts-b .lab { position:absolute; left:8%; right:8%; top:40%; bottom:12%; background:#fff; border:3px solid #111; border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:calc(var(--bw) * .66); line-height:1; color:#111; }
  .kts-b.sq { animation:kts-press .3s; } .kts-b.off { opacity:.3; filter:grayscale(1); pointer-events:none; } .kts-b.right .bod { box-shadow:0 0 0 8px #00d36b; }
  .kts-drop { position:absolute; width:22px; height:22px; margin:-11px; background:#e0121f; border:3px solid #111; border-radius:50%; z-index:6; pointer-events:none; }
  .kts-splat { position:absolute; inset:0; z-index:12; pointer-events:none; animation:kts-drip 1.1s ease-in forwards; } .kts-splat i { position:absolute; background:#e0121f; border-radius:46% 54% 50% 50%; box-shadow:0 0 0 4px #8f0a13; animation:kts-pop .16s ease-out; }
  @keyframes kts-hop { to { transform:translateY(-8%) rotate(2deg); } } @keyframes kts-sq { from { transform:scale(0) rotate(-40deg); } } @keyframes kts-press { 40% { transform:scale(1.2, .72); } } @keyframes kts-pop { from { transform:scale(0); } } @keyframes kts-drip { 60% { opacity:1; transform:none; } to { opacity:0; transform:translateY(12%); } }
  `;
  registerMicrogame({
    id: "ketchup-splat", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    skill: "spell", contentTypes: ["cvc", "hfw", "sounds", "vocab"], duration: 16000, hardBonusMs: 3000, input: "tap", tutorial: true,
    start(ctx) {
      const { mk, EYES, spell } = window.WordKit, { tone, sweep, noise } = ctx.sfx, speed = ctx.speed || 1, sayOf = (it) => it.say || it.text;
      const S = spell.items(ctx, NEED), extra = Math.max(1, (speed >= 1.5 ? 3 : 2) - (window.Core.fewer ? 1 : 0));
      const k = window.WordKit.shell(ctx, { id: "kts", css: CSS, need: S.length, misses: 3 });
      const dog = mk("kts-dog", k.stage, `<div class="in"><div class="bun t"></div>${EYES}<div class="dog"></div><div class="bun b"></div></div>`), saus = dog.querySelector(".dog"), row = mk("kts-row", k.stage);
      dog.firstChild.appendChild(saus); // (the sausage in front of both halves of the bun)
      let n = 0, step = 0, done = false, busy = false, slots = [], seq = [];
      const stop = k.fit(size);
      function size() { const m = Math.max(1, row.children.length), gp = Math.min(16, k.W * 0.02), bw = Math.min((k.W - 20) / m - gp, k.H * 0.24, 120), dw = Math.min(k.W * 0.9, k.H * 1.25); k.vars({ "--gp": gp, "--bw": bw, "--bh": Math.min(bw * 1.7, k.H * 0.36), "--dw": dw, "--dh": Math.min(dw * 0.46, k.H * 0.46) }); }
      function deal() {
        const it = S[n]; seq = it.text.split(""); step = 0; slots = spell.boxes(k.card, it, ctx.list.type === "hfw"); saus.innerHTML = ""; dog.classList.remove("hop");
        row.innerHTML = ""; const own = [...new Set(seq)];
        ctx.shuffle([...own, ...spell.wrong(ctx, seq[0], seq, extra, speed >= 1.5)]).forEach((l) => {
          const b = document.createElement("button"); b.className = "kts-b"; b.innerHTML = '<div class="noz"></div><div class="bod"></div><div class="lab"></div>'; b.lastChild.textContent = l; b.setAttribute("aria-label", l);
          b.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(b, l); }); row.appendChild(b);
        });
        size(); busy = false; ctx.pauseTimer(0); ctx.say(sayOf(it));
      }
      function tap(b, l) {
        if (busy || done || ctx.ended) return;
        busy = true; ctx.pauseTimer(6000); b.classList.remove("sq"); void b.offsetWidth; b.classList.add("sq"); noise(0.22, "bandpass", 700, 300, 0.4);
        if (l !== seq[step]) {
          const last = k.miss(), s = mk("kts-splat", k.stage); k.word(TEXT.splat, true); sweep(300, 80, 0.3, "sawtooth", 0.12);
          for (let i = 0; i < 9; i++) { const d = document.createElement("i"), z = 12 + Math.random() * 22; d.style.cssText = `left:${Math.random() * 84}%;top:${Math.random() * 74}%;width:${z}%;aspect-ratio:1.1;`; s.appendChild(d); }
          ctx.later(() => s.remove(), 1120);
          if (last) { done = true; ctx.lose(); reveal(); return; }
          ctx.later(() => { if (!done && !ctx.ended) { busy = false; ctx.pauseTimer(0); } }, 900);
          return;
        }
        const a = k.at(b), z = k.at(saus), d = mk("kts-drop", k.stage); d.style.left = `${a.x}px`; d.style.top = `${a.y - b.clientHeight / 2}px`;
        d.animate([{ transform: "none" }, { transform: `translate(${z.x - a.x}px, ${z.y - a.y + b.clientHeight / 2}px) scale(1.6)` }], { duration: 190, easing: "ease-in", fill: "forwards" });
        ctx.later(() => {
          d.remove(); const t = document.createElement("span"); t.textContent = l; saus.appendChild(t); spell.fill(slots, step, l); tone(523 + step * 110, 0.12, "triangle", 0.11); step++;
          if (step < seq.length) { ctx.say(spell.sayLetter(l)); ctx.later(() => { if (!done) { busy = false; ctx.pauseTimer(0); } }, 120); return; }
          k.hit(); dog.classList.add("hop"); ctx.say(sayOf(S[n]) + "!"); [523, 659, 784].forEach((f, i) => tone(f, 0.12, "triangle", 0.09, 0.1 + i * 0.09));
          if (n + 1 >= S.length) { done = true; k.win(1200); k.word(TEXT.win); k.party(); return; }
          k.word(TEXT.yum); ctx.later(() => { if (done || ctx.ended) return; n++; deal(); }, 1400);
        }, 190);
      }
      function reveal() { spell.show(slots, seq); [...row.children].forEach((b) => { if (b.getAttribute("aria-label") === seq[step]) b.classList.add("right"); }); ctx.later(() => ctx.say(sayOf(S[n])), 500); }
      k.card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!done) ctx.say(sayOf(S[n])); });
      const onKey = (e) => { const b = row.children[parseInt(e.key, 10) - 1]; if (b) tap(b, b.getAttribute("aria-label")); };
      document.addEventListener("keydown", onKey);
      ctx.onTimeout(() => { done = true; reveal(); });
      deal(); ctx.reveal(k.card);
      ctx.tutorial(S, async (f) => {
        for (let w = 0; w < S.length && !done; w++) {
          await f.until(() => !busy && n === w, 4000);
          for (let r = 0; r < S[w].text.length && !done; r++) {
            await f.until(() => !busy && step === r, 3000); await f.point(slots[r], 300);
            await f.tap([...row.children].find((b) => b.getAttribute("aria-label") === seq[r]));
          }
          await f.until(() => k.hits > w, 2000); await f.step();
        }
      });
      return () => { done = true; stop(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
