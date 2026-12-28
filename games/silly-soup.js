// SILLY SOUP — a rhyming game (2026-12-25, for the Cosy Cottage). A googly-eyed witch stirs a big pot. She wants something
// that RHYMES with the word on the card ("bug!"); each thing on the shelf says its word in turn (the clock waits). Drag the
// one that rhymes into the pot (or tap it): PLOP, the soup changes colour. A wrong one: BURP!, a green cloud, and it's
// spat back out (✕). 3 rhymes and the witch tastes it… and turns into a frog. 2 burps lose.
(function () {
  const TEXT = {
    name: { en: "Silly Soup" }, icon: "🍲",
    howTo: { en: {
      steps: [["👂", "The witch says a word, like \"bug\"."], ["🍄", "Listen to the things on the shelf. Which one RHYMES? Bug… mug!"], ["👆", "Drag it into the pot! Make 3 rhymes to win!"]],
      tips: ["Tap the card to hear them all again.", "The wrong thing makes the soup BURP! Two and you lose."],
    } },
    instruction: { en: "RHYMING\nSOUP!" },
    ask: (w) => `What rhymes with ${w}?`, plop: ["PLOP!", "BLOOP!", "GLUG!"], burp: "BUUURP!", win: "RIBBIT!",
  };
  const NEED = 3, SOUPS = ["#7ed957", "#ff6fb5", "#4db8ff", "#ffb52e"];
  const CSS = `
  .sou .wk-stage { background:radial-gradient(circle at 50% 40%, #7a5aa8, #3a2560 75%); }
  .sou-w { position:absolute; left:50%; bottom:calc(var(--sh) + var(--pw) * .5); width:var(--wz); height:var(--wz); margin-left:calc(var(--wz) * -.5); animation:sou-stir 1.2s ease-in-out infinite alternate; transform-origin:50% 100%; }
  .sou-w .head { position:absolute; inset:26% 12% -20%; background:#a9d977; border:5px solid #111; border-radius:46%; }
  .sou-w .hat { position:absolute; left:-4%; right:-4%; top:-34%; height:72%; background:#2b2140; clip-path:polygon(50% 0, 72% 74%, 100% 82%, 100% 100%, 0 100%, 0 82%, 28% 74%); }
  .sou-w .band { position:absolute; left:23%; right:23%; top:16%; height:8%; background:#ffb52e; }
  .sou-w .wk-eye { width:25%; top:44%; } .sou-w .wk-eye.l { left:22%; } .sou-w .wk-eye.r { right:22%; width:21%; }
  .sou-w .nose { position:absolute; left:43%; top:62%; width:16%; height:24%; background:#86bd52; border:4px solid #111; border-radius:40% 40% 60% 60%; }
  .sou-w.frog { animation:sou-hop .3s ease-in-out infinite alternate; } .sou-w.frog .head { background:#4fc94a; inset:30% -4% -20%; border-radius:50%; } .sou-w.frog .nose { left:14%; width:72%; top:82%; height:10%; background:#e8305a; border-radius:0 0 99px 99px; } .sou-w.frog .wk-eye { top:38%; width:32%; } .sou-w.frog .hat { top:-42%; } .sou-w.frog .band { top:8%; }
  .sou-pot { position:absolute; left:50%; bottom:calc(var(--sh) + 6px); width:var(--pw); height:calc(var(--pw) * .62); margin-left:calc(var(--pw) * -.5); z-index:3; }
  .sou-pot .b { position:absolute; inset:14% 0 0; background:#3c3c48; border:6px solid #111; border-radius:20% 20% 46% 46%; }
  .sou-pot .s { position:absolute; left:-4%; right:-4%; top:0; height:34%; background:var(--soup); border:6px solid #111; border-radius:50%; transition:background .4s; }
  .sou-pot .bub { position:absolute; width:9%; aspect-ratio:1; background:rgba(255,255,255,.6); border:3px solid #111; border-radius:50%; top:8%; animation:sou-bub 1.1s ease-in infinite; }
  .sou-pot.gulp { animation:sou-gulp .3s ease-in-out 2; }
  .sou-shelf { position:absolute; left:0; right:0; bottom:0; height:var(--sh); background:#a86a3a; border-top:6px solid #111; }
  .sou-it { position:absolute; width:var(--iz); height:var(--iz); margin:calc(var(--iz) * -.5) 0 0 calc(var(--iz) * -.5); z-index:5; cursor:grab; }
  .sou-it .in { position:absolute; inset:0; box-sizing:border-box; background:#fff; border:5px solid #111; border-radius:24px; box-shadow:0 6px 0 rgba(0,0,0,.45); display:flex; align-items:center; justify-content:center; font-size:calc(var(--iz) * .6); line-height:1; }
  .sou-it.hey .in { animation:sou-hey .5s; box-shadow:0 0 0 9px #ffe95c; } .sou-it.held { z-index:12; } .sou-it.off { opacity:.35; filter:grayscale(1); pointer-events:none; } .sou-it.right .in { box-shadow:0 0 0 9px #00d36b; }
  .sou-say { position:absolute; left:50%; top:5%; transform:translateX(-50%); z-index:14; display:flex; gap:10px; font-size:clamp(1.6rem, 6vw, 2.8rem); }
  .sou-cloud { position:absolute; left:50%; bottom:calc(var(--sh) + var(--pw) * .4); width:var(--pw); height:var(--pw); margin-left:calc(var(--pw) * -.5); border-radius:50%; background:radial-gradient(circle, #a4e04a, transparent 68%); z-index:8; pointer-events:none; animation:sou-cloud 1s ease-out forwards; }
  @keyframes sou-stir { from { transform:rotate(-5deg); } to { transform:rotate(5deg); } } @keyframes sou-hop { to { transform:translateY(-12%); } }
  @keyframes sou-bub { from { transform:translateY(60%) scale(.4); } to { transform:translateY(-160%) scale(1.1); opacity:0; } }
  @keyframes sou-gulp { 50% { transform:scale(1.08, .92); } } @keyframes sou-hey { 40% { transform:translateY(-14%) scale(1.12); } }
  @keyframes sou-cloud { from { transform:scale(.2); } 40% { opacity:1; } to { transform:scale(1.7); opacity:0; } }
  `;
  registerMicrogame({
    id: "silly-soup", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    skill: "rhyme", contentTypes: ["cvc", "sounds"], duration: 15000, input: "drag", tutorial: true,
    start(ctx) {
      const { sayOf, mark } = window.Rhymes, { mk, EYES, drag, sayInTurn } = window.WordKit, { tone, sweep, noise } = ctx.sfx;
      const N = Math.max(2, (ctx.speed >= 1.75 ? 4 : 3) - (window.Core.fewer ? 1 : 0));
      const { S, usedTails } = window.Rhymes.steps(ctx, NEED, N);
      const k = window.WordKit.shell(ctx, { id: "sou", css: CSS, need: S.length, misses: 2 });
      window.Core.scenery(k.stage, [["web", 7, 0, 22, { hang: true }], ["moonwin", 17, 42, 24], ["potions", 84, 26, 28], ["books", 84, 46, 26], ["web", 93, 0, 18, { hang: true, flip: true }]]);
      const witch = mk("sou-w", k.stage, `<div class="head"></div><div class="nose"></div>${EYES}<div class="hat"></div><div class="band"></div>`);
      const pot = mk("sou-pot", k.stage, '<div class="b"></div><div class="s"></div><div class="bub" style="left:22%"></div><div class="bub" style="left:48%;animation-delay:-.4s"></div><div class="bub" style="left:70%;animation-delay:-.8s"></div>');
      mk("sou-shelf", k.stage);
      k.stage.style.setProperty("--soup", SOUPS[0]);
      let n = 0, done = false, busy = true, token = 0, its = [], iz = 90;
      const place = (r) => { r.el.style.left = `${r.x}px`; r.el.style.top = `${r.y}px`; };
      const home = (r) => { r.x = (r.i + 0.5) * k.W / its.length; r.y = k.H - iz * 0.64; place(r); };
      const stop = k.fit(() => {
        iz = Math.min(k.W / N - 16, k.H * 0.25, 150);
        const sh = iz * 0.8, pw = Math.min(k.W * 0.6, (k.H - sh) * 0.66), wz = Math.min(pw * 0.66, (k.H - sh - pw * 0.5) * 0.72);
        k.vars({ "--iz": iz, "--sh": sh, "--pw": pw, "--wz": wz });
        its.forEach(home);
      });
      function deal() {
        const s = S[n]; its.forEach((r) => r.el.remove());
        k.card.textContent = `${s.it.emoji} ${s.it.text}`;
        its = s.row.map((o, i) => {
          const el = mk("sou-it", k.stage, '<div class="in"></div>'), r = { el, o, i };
          el.firstChild.textContent = o.emoji; el.setAttribute("aria-label", o.text);
          drag(k, el, { can: () => !busy && !done && !ctx.ended && !r.off, start: () => el.classList.add("held"),
            move: (x, y) => { r.x = x; r.y = y; place(r); }, cancel: () => { el.classList.remove("held"); home(r); },
            end: (x, y, moved) => { el.classList.remove("held"); if (!moved || y < k.H - iz) give(r); else home(r); } });
          return r;
        });
        its.forEach(home);
      }
      function introduce(wait) {
        const mine = ++token, s = S[n], ok = () => mine === token && !done && !ctx.ended;
        busy = true;
        ctx.later(() => ok() && ctx.say(TEXT.ask(sayOf(s.it))), wait);
        sayInTurn(ctx, its.filter((r) => !r.off).map((r) => ({ el: r.el, say: sayOf(r.o) })), { wait: wait + 1500, ok, then: () => { busy = false; } });
      }
      function give(r) {
        if (busy || done) return;
        busy = true; token++; ctx.pauseTimer(6000);
        const from = { x: r.x, y: r.y }, to = k.at(pot), inn = r.el.firstChild;
        r.x = to.x; r.y = to.y - iz * 0.3; place(r); r.el.classList.add("held");
        inn.animate([{ transform: `translate(${from.x - r.x}px, ${from.y - r.y}px)` }, { transform: `translate(${(from.x - r.x) * 0.4}px, ${-iz * 0.9}px) rotate(120deg)`, offset: 0.55 }, { transform: "scale(.35) rotate(300deg)" }], { duration: 480, easing: "ease-in" });
        ctx.later(() => (r.o === S[n].right ? good(r) : bad(r)), 460);
      }
      function good(r) {
        r.el.style.visibility = "hidden"; pot.classList.remove("gulp"); void pot.offsetWidth; pot.classList.add("gulp");
        k.hit(); k.word(TEXT.plop[n % 3]); k.stage.style.setProperty("--soup", SOUPS[n + 1]);
        sweep(500, 120, 0.2, "sine", 0.25); [523, 659, 784].forEach((f, i) => tone(f, 0.12, "triangle", 0.09, 0.15 + i * 0.09));
        const say = mk("sou-say", k.stage); [S[n].it, r.o].forEach((o) => mark(mk("wk-lab", say), o.text));
        ctx.later(() => ctx.say(`${sayOf(S[n].it)}, ${sayOf(r.o)}!`), 200);
        if (n + 1 >= S.length) {
          done = true; k.win(2500);
          ctx.later(() => { say.remove(); witch.classList.add("frog"); k.word(TEXT.win); noise(0.3, "highpass", 1500, 4000, 0.2); [0, 0.22].forEach((t) => sweep(150, 420, 0.16, "square", 0.08, t)); k.party(); }, 1600);
          return;
        }
        ctx.later(() => { if (done || ctx.ended) return; say.remove(); n++; deal(); introduce(200); }, 1900);
      }
      function bad(r) {
        const last = k.miss(); r.off = true;
        k.word(TEXT.burp, true); mk("sou-cloud", k.stage); sweep(140, 60, 0.6, "sawtooth", 0.2); noise(0.5, "lowpass", 500, 120, 0.25);
        const x = r.x, y = r.y; home(r); r.el.classList.remove("held"); r.el.classList.add("off");
        r.el.firstChild.animate([{ transform: `translate(${x - r.x}px, ${y - r.y}px) scale(.35)` }, { transform: `translate(${(x - r.x) * 0.5}px, ${-k.H * 0.6}px) rotate(-200deg)`, offset: 0.5 }, { transform: "none" }], { duration: 700, easing: "ease-out" });
        if (last) { done = true; ctx.lose(); reveal(); return; }
        ctx.later(() => { const c = k.stage.querySelector(".sou-cloud"); if (c) c.remove(); if (!done && !ctx.ended) introduce(0); }, 1100);
      }
      function reveal() { const s = S[n], r = its.find((x) => x.o === s.right); if (r) r.el.classList.add("right"); ctx.later(() => ctx.say(`${sayOf(s.it)}, ${sayOf(s.right)}!`), 400); }
      k.card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!busy && !done) introduce(0); });
      ctx.onTimeout(() => { done = true; token++; reveal(); });
      deal();
      const eg = window.Rhymes.example(ctx, k.wrap, window.Rhymes.words(ctx.items), usedTails);
      ctx.pauseTimer(eg + 300); ctx.later(() => { if (!done) introduce(0); }, eg);
      ctx.tutorial(S.map((s) => s.it), async (f) => {
        for (let r = 0; r < S.length && !done; r++) {
          await f.until(() => !busy && n === r, 14000);
          await f.drag(its.find((x) => x.o === S[r].right).el, pot, 800);
          await f.until(() => k.hits > r, 4000); await f.step();
        }
      });
      return () => { done = true; token++; stop(); };
    },
  });
})();
