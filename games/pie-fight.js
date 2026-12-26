// PIE FIGHT — a spelling game (2026-12-26, for the Robot Funfair; the first spelling game with THROWING). Googly-eyed clowns pop up
// from behind circus walls, a letter sign each. The card shows the picture and a box for each letter (sight words: the word, faintly).
// Tap the clowns in spelling order: a custard pie flies over, SPLAT!, and the letter goes into its box. The wrong clown ducks and
// throws one at YOU: custard all over the screen (✕, 3 lose). 2 words win. Clowns bob down now and then, but never for long,
// and the next letter's clown always comes straight back up. Words have up to 4 letters.
(function () {
  const TEXT = {
    name: { en: "Pie Fight" }, icon: "🥧",
    howTo: (list) => ({ en: {
      steps: [list.type === "hfw" ? ["👀", "Look at the word on the card. Which letter comes first?"] : ["👂", "Listen to the word, like \"cat\". Which letter comes first?"], ["🤡", "Find the clown with that letter."], ["🥧", "Tap it to throw a pie! Splat all the letters, in order!"]],
      tips: ["Tap the card to hear the word again.", "Tap the wrong clown and it throws a pie at YOU! Three and you lose."],
    } }),
    instruction: { en: "SPLAT THE\nSPELLING!" }, splat: ["SPLAT!", "SPLOSH!", "BULLSEYE!"], oops: "GOTCHA!", honk: "HONK HONK!", win: "PIE-TASTIC!",
  };
  const NEED = 2, HAIR = ["#ff4d2e", "#1e9bff", "#1fd65f", "#ff4fb3", "#9c4dff", "#ff9a1f"];
  const CREAM = [[-6, -8, 40], [34, 2, 34], [70, -10, 38], [4, 38, 34], [40, 34, 42], [76, 40, 32], [-4, 72, 36], [32, 74, 34], [66, 70, 40]];
  const CSS = `
  .pie .wk-stage { background:repeating-conic-gradient(from 0deg at 50% 110%, #ffd34d 0 9deg, #ffbf2b 9deg 18deg); }
  .pie-wall { position:absolute; left:0; right:0; height:var(--wh); box-sizing:border-box; border-top:6px solid #111; border-bottom:6px solid #111; background:repeating-linear-gradient(90deg, #ff3b4e 0 46px, #fff 46px 92px); pointer-events:none; }
  .pie-c { position:absolute; width:var(--sz); height:var(--sz); margin-left:calc(var(--sz) * -.5); overflow:hidden; cursor:pointer; } /* (its bottom edge is the top of the wall) */
  .pie-c .in { position:absolute; inset:0; font-size:var(--sz); transition:transform .22s cubic-bezier(.3,1.5,.5,1); } .pie-c.down .in { transform:translateY(103%); transition-timing-function:ease-in; }
  .pie-c .bob { position:absolute; inset:0; animation:pie-bob .7s ease-in-out infinite alternate; animation-delay:var(--dl); } .pie-c .bob > div { position:absolute; box-sizing:border-box; }
  .pie-c .hair { top:17%; width:.25em; height:.29em; background:var(--hair); border:4px solid #111; border-radius:50%; } .pie-c .hair.l { left:13%; } .pie-c .hair.r { right:13%; }
  .pie-c .hat { left:40%; width:20%; top:1%; height:15%; background:var(--hat); border:4px solid #111; border-radius:50% 50% 0 0; z-index:3; } .pie-c .hat::before { content:""; position:absolute; left:32%; top:-34%; width:36%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; box-sizing:border-box; }
  .pie-c .head { left:25%; width:50%; top:12%; height:47%; background:#ffe9d6; border:4px solid #111; border-radius:50%; z-index:1; }
  .pie-c .wk-eye { width:.16em; top:20%; height:auto; z-index:4; } .pie-c .wk-eye.l { left:32%; } .pie-c .wk-eye.r { right:32%; width:.135em; }
  .pie-c .nose { left:43%; width:14%; aspect-ratio:1; top:33%; background:#ff1f3d; border:4px solid #111; border-radius:50%; z-index:6; } .pie-c .grin { left:34%; width:32%; top:44%; height:11%; background:#7a1022; border:4px solid #111; border-radius:10% 10% 99px 99px; z-index:2; box-shadow:0 0 0 3px #ff7d9c; }
  .pie-c .sign { left:24%; width:52%; top:57%; height:41%; background:#fff; border:5px solid #111; border-radius:.06em; z-index:7; display:flex; align-items:center; justify-content:center; color:#111; } .pie-c .sign span { font-size:.36em; line-height:1; }
  .pie-c .hand { top:66%; width:.13em; height:.13em; background:#fff; border:4px solid #111; border-radius:50%; z-index:8; } .pie-c .hand.l { left:16%; } .pie-c .hand.r { right:16%; }
  .pie-c .cream { left:21%; width:58%; top:9%; height:51%; background:#fff3b8; border:4px solid #111; border-radius:42% 58% 50% 50%; z-index:3; visibility:hidden; box-shadow:inset 0 -.04em 0 #f5d76a; }
  .pie-c.hit { pointer-events:none; } .pie-c.hit .cream { visibility:visible; animation:pie-splat .18s ease-out; } .pie-c.hit .sign span { opacity:.18; } .pie-c.hit .bob { animation:pie-dizzy .22s ease-in-out infinite alternate; }
  .pie-c.glow .sign { background:#7dffb3; box-shadow:0 0 0 7px #00d36b; }
  .pie-p { position:absolute; left:0; top:0; width:var(--pz); height:calc(var(--pz) * .62); margin:calc(var(--pz) * -.31) 0 0 calc(var(--pz) * -.5); z-index:20; pointer-events:none; } .pie-p::before { content:""; position:absolute; left:0; right:0; bottom:0; height:56%; background:#d98f3a; border:4px solid #111; border-radius:10% 10% 50% 50%; box-sizing:border-box; } .pie-p::after { content:""; position:absolute; left:6%; right:6%; top:0; height:64%; background:#fff3b8; border:4px solid #111; border-radius:60% 60% 30% 30%; box-sizing:border-box; }
  .pie-pile { position:absolute; left:50%; bottom:3%; transform:translateX(-50%); display:flex; gap:4px; z-index:9; pointer-events:none; } .pie-pile .pie-p { position:relative; margin:0; }
  .pie-face { position:absolute; inset:0; z-index:22; pointer-events:none; animation:pie-drip 1.15s ease-in forwards; } .pie-face i { position:absolute; aspect-ratio:1.1; background:#fff3b8; border-radius:46% 54% 50% 50%; box-shadow:0 0 0 5px #f0c948; animation:pie-splat .16s ease-out; }
  @keyframes pie-bob { to { transform:translateY(4%) rotate(2deg); } } @keyframes pie-dizzy { from { transform:rotate(-6deg); } to { transform:rotate(6deg); } } @keyframes pie-splat { from { transform:scale(.2); } } @keyframes pie-drip { 60% { opacity:1; transform:none; } to { opacity:0; transform:translateY(14%); } }
  `;
  registerMicrogame({
    id: "pie-fight", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    skill: "spell", contentTypes: ["cvc", "hfw", "sounds", "vocab"], duration: 24000, hardBonusMs: 5000, input: "tap", tutorial: true,
    start(ctx) {
      const { mk, EYES, spell } = window.WordKit, { tone, sweep, noise } = ctx.sfx, speed = ctx.speed || 1, sayOf = (it) => it.say || it.text;
      const S = spell.items(ctx, NEED), extra = Math.max(1, (speed >= 1.5 ? 3 : 2) - (window.Core.fewer ? 1 : 0));
      const k = window.WordKit.shell(ctx, { id: "pie", css: CSS, need: S.length, misses: 3 });
      const walls = [0, 1].map(() => mk("pie-wall", k.stage)), pile = mk("pie-pile", k.stage, '<div class="pie-p"></div>'.repeat(3));
      let n = 0, step = 0, done = false, busy = true, slots = [], seq = [], gang = [];
      const honk = (d = 0) => [0, 0.16].forEach((t) => sweep(340, 290, 0.12, "sawtooth", 0.09, d + t));
      function size() {
        const m = Math.max(1, gang.length), foot = Math.min(k.H * 0.14, 80), fit = (r) => { const rh = (k.H - foot) / r, wh = Math.min(rh * 0.2, 60), cols = Math.ceil(m / r); return { rows: r, rh, wh, cols, sz: Math.min(k.W / cols * 0.96, rh - wh - 4, 300) }; };
        const { rows, rh, wh, cols, sz } = [1, 2, 3].map(fit).reduce((a, b) => (b.sz >= a.sz * 0.9 ? b : a)), pz = Math.min(foot * 1.2, 90); k.vars({ "--sz": sz, "--wh": wh, "--pz": pz });
        while (walls.length < rows) walls.push(mk("pie-wall", k.stage));
        walls.forEach((w, r) => { w.style.display = r < rows ? "" : "none"; w.style.top = `${(r + 1) * rh - wh}px`; });
        gang.forEach((c, i) => { const r = Math.floor(i / cols), here = Math.min(cols, m - r * cols); c.el.style.left = `${(i % cols + 0.5) * k.W / here}px`; c.el.style.top = `${(r + 1) * rh - wh - sz + 3}px`; });
      }
      const stop = k.fit(size);
      function deal() {
        const it = S[n]; seq = it.text.split(""); step = 0; slots = spell.boxes(k.card, it, ctx.list.type === "hfw"); gang.forEach((c) => c.el.remove());
        const hats = ctx.shuffle(HAIR.slice()), t = performance.now();
        gang = ctx.shuffle([...seq, ...spell.wrong(ctx, seq[0], seq, extra, speed >= 1.5)]).map((l, i) => {
          const el = mk("pie-c down", k.stage, `<div class="in"><div class="bob"><div class="hair l"></div><div class="hair r"></div><div class="head"></div><div class="hat"></div><div class="grin"></div><div class="cream"></div>${EYES}<div class="nose"></div><div class="sign"><span></span></div><div class="hand l"></div><div class="hand r"></div></div></div>`), c = { el, l, up: false, next: t + 80 + i * 90 };
          el.querySelector(".sign span").textContent = l; el.setAttribute("aria-label", l); el.style.setProperty("--hair", hats[i % 6]); el.style.setProperty("--hat", hats[(i + 2) % 6]); el.style.setProperty("--dl", `${-i * 0.23}s`);
          el.addEventListener("pointerdown", (e) => { e.preventDefault(); fling(c); }); return c;
        });
        size(); busy = false; ctx.pauseTimer(0); ctx.say(sayOf(it));
      }
      const show = (c, up) => { c.up = up; c.el.classList.toggle("down", !up); };
      // Up for 2.5 to 4.5 s, down for under a second. The clown with the next letter comes up at once (and stays up a while).
      function frame() {
        const now = performance.now();
        if (!done && !busy) gang.forEach((c) => {
          if (c.hit) return;
          if (!c.up && c.l === seq[step] && c.next > now + 250) c.next = now + 250;
          if (now < c.next) return;
          show(c, !c.up); c.next = now + (c.up ? 2500 + Math.random() * 2000 : 500 + Math.random() * 400) / Math.min(1.4, speed);
          if (c.up) tone(300 + Math.random() * 200, 0.05, "sine", 0.05);
        });
        ctx.raf(frame);
      }
      function throwPie(from, to, big, ms) {
        const p = mk("pie-p", k.stage), mx = (from.x + to.x) / 2, my = Math.min(from.y, to.y) - k.H * 0.12;
        p.animate([{ transform: `translate(${from.x}px, ${from.y}px)` }, { transform: `translate(${mx}px, ${my}px) rotate(170deg) scale(${(1 + big) / 2})`, offset: 0.5 }, { transform: `translate(${to.x}px, ${to.y}px) rotate(360deg) scale(${big})` }], { duration: ms, easing: "linear", fill: "forwards" });
        ctx.later(() => p.remove(), ms); noise(0.2, "bandpass", 500, 1600, 0.2);
      }
      function fling(c) {
        if (busy || done || ctx.ended || c.hit || !c.up) return;
        busy = true; ctx.pauseTimer(6000);
        const me = { x: k.W / 2, y: k.H * 0.95 }, face = k.at(c.el); face.y -= c.el.clientHeight * 0.16;
        throwPie(me, face, 1.3, 260);
        if (c.l !== seq[step]) { // it ducks, and throws one back
          const last = k.miss(); if (last) done = true;
          ctx.later(() => show(c, false), 170); ctx.later(() => { show(c, true); throwPie(face, { x: k.W / 2, y: k.H * 0.55 }, 5, 300); }, 480);
          ctx.later(() => {
            const s = mk("pie-face", k.stage); CREAM.forEach((b) => { const i = document.createElement("i"); i.style.cssText = `left:${b[0]}%;top:${b[1]}%;width:${b[2] * 0.75}%`; s.appendChild(i); }); ctx.later(() => s.remove(), 1150);
            k.word(TEXT.oops, true); noise(0.2, "lowpass", 900, 200, 0.4); honk(0.25);
            if (last) { ctx.lose(); reveal(); return; }
            ctx.later(() => { if (!done && !ctx.ended) { c.next = performance.now() + 2500; busy = false; ctx.pauseTimer(0); } }, 950);
          }, 770);
          return;
        }
        const at = step, full = step + 1 >= seq.length; if (full && n + 1 >= S.length) { done = true; ctx.freezeTimer(); }
        ctx.later(() => {
          c.hit = true; c.el.classList.add("hit"); spell.fill(slots, at, c.l); noise(0.16, "lowpass", 1200, 250, 0.4); tone(523 + at * 110, 0.12, "triangle", 0.11, 0.05); step++;
          if (!full) { k.word(TEXT.splat[at % 3]); ctx.say(spell.sayLetter(c.l)); ctx.later(() => { if (!done) show(c, false); }, 900); ctx.later(() => { if (!done && !ctx.ended) { busy = false; ctx.pauseTimer(0); } }, 160); return; }
          k.hit(); ctx.say(sayOf(S[n]) + "!"); gang.forEach((x) => { if (x.hit) show(x, true); }); honk(0.2);
          if (done) { k.word(TEXT.win); k.party(); honk(0.7); k.win(1600); return; }
          k.word(TEXT.honk); ctx.later(() => { if (done || ctx.ended) return; n++; deal(); }, 1400);
        }, 260);
      }
      function reveal() { spell.show(slots, seq); gang.forEach((c) => { if (!c.hit) show(c, true); }); const c = gang.find((x) => !x.hit && x.l === seq[step]); if (c) c.el.classList.add("glow"); ctx.later(() => ctx.say(sayOf(S[n])), 500); }
      k.card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!done) ctx.say(sayOf(S[n])); });
      ctx.onTimeout(() => { done = true; reveal(); });
      deal(); ctx.raf(frame); ctx.reveal(k.card);
      ctx.tutorial(S, async (f) => {
        for (let w = 0; w < S.length && !done; w++) {
          await f.until(() => !busy && n === w, 4000);
          for (let r = 0; r < S[w].text.length && !done; r++) {
            await f.until(() => !busy && step === r, 3000); await f.point(slots[r], 300);
            const next = () => gang.find((c) => !c.hit && c.l === seq[r]);
            for (let t = 0; t < 4 && step === r && n === w && !done; t++) { await f.until(() => next() && next().up, 2000); const c = next(); if (c) { c.next = performance.now() + 3000; await f.tap(c.el); } await f.until(() => step > r || n > w || done, 600); }
          }
          await f.until(() => k.hits > w, 2000); await f.step();
        }
      });
      return () => { done = true; stop(); };
    },
  });
})();
