// RHYME BUBBLES — a rhyming game (2026-12-25, for the Splashy Sea). Googly-eyed bubble creatures bob about under the sea,
// each with a picture; they say their words in turn at the start (the clock waits), and again whenever you touch one. Drag
// one onto the bubble it RHYMES with (or tap one, then the other): they squish into one silly creature, FROG LOG!, and
// float away. Two that don't rhyme go BOING (✕, 3 lose). Join all 3 pairs (4 from 1.75×).
(function () {
  const TEXT = {
    name: { en: "Rhyme Bubbles" }, icon: "🔮",
    howTo: { en: {
      steps: [["👂", "Listen to the bubbles say their words."], ["🤔", "Find two that RHYME, like \"frog\" and \"log\"."], ["👆", "Drag one onto the other and squish them together!"]],
      tips: ["Touch a bubble to hear its word again.", "Bubbles that don't rhyme go BOING! Three and you lose."],
    } },
    instruction: { en: "SQUISH THE\nRHYMES!" },
    boing: "BOING!", win: "SQUISHY!",
  };
  const COLORS = ["#ff8fc4", "#8fd8ff", "#ffd86b", "#a6e88a", "#c9a4ff", "#ffb48a", "#7fe8d0", "#ff9d9d"];
  const CSS = `
  .rbb .wk-stage { background:linear-gradient(#49c3ee, #0f5fa8 82%, #e9cf8a 82%); }
  .rbb-b { position:absolute; width:var(--bz); height:var(--bz); margin:calc(var(--bz) * -.5) 0 0 calc(var(--bz) * -.5); cursor:grab; z-index:2; }
  .rbb-b .in { position:absolute; inset:0; box-sizing:border-box; border:5px solid #111; border-radius:50%; background:radial-gradient(circle at 30% 24%, #fff 0 8%, transparent 9%), radial-gradient(circle, #fff 0 34%, var(--c) 70%); }
  .rbb-b .wk-eye { width:24%; top:4%; } .rbb-b .wk-eye.l { left:25%; } .rbb-b .wk-eye.r { right:25%; width:20%; top:6%; }
  .rbb-b .p { position:absolute; left:0; right:0; top:32%; text-align:center; font-size:calc(var(--bz) * .46); line-height:1.1; pointer-events:none; }
  .rbb-b.hey, .rbb-b.held { z-index:6; } .rbb-b.hey .in { animation:rbb-hey .5s; box-shadow:0 0 0 9px #ffe95c; } .rbb-b.sel .in { box-shadow:0 0 0 9px #ffe95c; }
  .rbb-b.boing .in { animation:rbb-boing .16s linear 4 alternate; }
  .rbb-b.two { z-index:9; width:calc(var(--bz) * 1.35); height:calc(var(--bz) * 1.35); margin:calc(var(--bz) * -.675) 0 0 calc(var(--bz) * -.675); pointer-events:none; }
  .rbb-b.two .in { animation:rbb-squish .5s cubic-bezier(.2,1.8,.4,1); } .rbb-b.two .p { font-size:calc(var(--bz) * .46); white-space:nowrap; }
  .rbb-b .wk-lab { position:absolute; left:50%; bottom:-2%; transform:translateX(-50%); font-size:clamp(1.1rem, calc(var(--bz) * .24), 2.2rem); }
  .rbb-b.glow .in { box-shadow:0 0 0 8px var(--g); }
  @keyframes rbb-hey { 40% { transform:scale(1.16); } } @keyframes rbb-boing { from { transform:translateX(-9px) scale(.92, 1.08); } to { transform:translateX(9px) scale(1.08, .92); } } @keyframes rbb-squish { from { transform:scale(1.5, .3); } }
  `;
  registerMicrogame({
    id: "rhyme-bubbles", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    skill: "rhyme", contentTypes: ["cvc", "sounds"], duration: 22000, input: "drag", tutorial: true,
    start(ctx) {
      const { tail, sayOf, mark } = window.Rhymes, { mk, EYES, drag, sayInTurn } = window.WordKit, { tone, sweep } = ctx.sfx, speed = ctx.speed || 1;
      const words = window.Rhymes.words(ctx.items), P = Math.max(2, (speed >= 1.75 ? 4 : 3) - (window.Core.fewer ? 1 : 0));
      const pairs = [], used = new Set();
      for (const a of words) {
        if (pairs.length >= P) break;
        const t = tail(a.text), b = used.has(t) ? null : ctx.pick(words.filter((o) => o !== a && tail(o.text) === t && o.emoji !== a.emoji));
        if (b) { used.add(t); pairs.push([a, b]); }
      }
      const k = window.WordKit.shell(ctx, { id: "rbb", css: CSS, need: pairs.length, misses: 3 });
      window.Core.scenery(k.stage, [["weed", 5, 92, 15], ["coral", 16, 95, 18], ["rock", 36, 90, 22], ["chest", 57, 97, 16], ["coral", 78, 93, 16, { c: "#ffa24d" }], ["weed", 95, 95, 17, { flip: true }], ["star5", 46, 98, 8]]);
      k.card.textContent = "🔊 ? + ?";
      let done = false, busy = true, sel = null, bz = 90, t0 = performance.now(), token = 0;
      const colors = ctx.shuffle(COLORS.slice());
      const bs = ctx.shuffle(pairs.flat()).map((o, i) => {
        const el = mk("rbb-b", k.stage, `<div class="in">${EYES}<div class="p"></div></div>`), b = { el, o, i, ph: Math.random() * 6 };
        el.style.setProperty("--c", colors[i]); el.querySelector(".p").textContent = o.emoji; el.setAttribute("aria-label", o.text);
        drag(k, el, { can: () => !busy && !done && !ctx.ended && !b.gone, start: () => { b.held = true; el.classList.add("held"); ctx.say(sayOf(o)); },
          move: (x, y) => { b.x = x; b.y = y; }, cancel: () => drop(b), end: (x, y, moved) => { drop(b); if (moved) { const c = near(b, x, y); if (c) join(b, c); } else pickOne(b); } });
        return b;
      });
      const left = () => bs.filter((b) => !b.gone);
      const drop = (b) => { b.held = false; b.el.classList.remove("held"); };
      const near = (b, x, y) => left().filter((c) => c !== b).map((c) => ({ c, d: Math.hypot(c.x - x, c.y - y) })).sort((p, q) => p.d - q.d).filter((q) => q.d < bz * 0.8).map((q) => q.c)[0];
      function pickOne(b) {
        const s = sel; if (s) s.el.classList.remove("sel"); sel = null;
        if (s && s !== b && !s.gone) join(s, b); else if (s !== b) { sel = b; b.el.classList.add("sel"); }
      }
      let cw = 0, ch = 0, cols = 3;
      const stop = k.fit(() => {
        cols = k.W > k.H ? Math.ceil(bs.length / 2) : 2; cw = k.W / cols; ch = k.H * 0.94 / Math.ceil(bs.length / cols);
        bz = Math.min(cw * 0.8, ch * 0.8, 190); k.vars({ "--bz": bz });
      });
      const home = (b, t) => ({ x: (b.i % cols + 0.5) * cw + Math.sin(t * 0.0009 * speed + b.ph) * (cw - bz) * 0.42, y: (Math.floor(b.i / cols) + 0.5) * ch + Math.cos(t * 0.0012 * speed + b.ph) * (ch - bz) * 0.42 });
      function frame() {
        const t = performance.now() - t0;
        left().forEach((b) => {
          if (!b.held && !b.stuck) { const h = home(b, t); if (b.x == null) Object.assign(b, h); b.x += (h.x - b.x) * 0.14; b.y += (h.y - b.y) * 0.14; }
          b.el.style.left = `${b.x}px`; b.el.style.top = `${b.y}px`;
        });
        ctx.raf(frame);
      }
      function join(a, b) {
        if (busy || done) return;
        busy = true; if (sel) sel.el.classList.remove("sel"); sel = null;
        ctx.pauseTimer(6000);
        if (tail(a.o.text) !== tail(b.o.text)) {
          const last = k.miss(); [a, b].forEach((x) => { x.el.classList.add("boing"); ctx.later(() => x.el.classList.remove("boing"), 700); });
          k.word(TEXT.boing, true); [0, 0.14].forEach((t) => sweep(200, 520, 0.13, "square", 0.08, t));
          ctx.later(() => ctx.say(`${sayOf(a.o)}, ${sayOf(b.o)}`), 250);
          if (last) { done = true; ctx.lose(); reveal(); return; }
          ctx.later(() => { if (!done) { busy = false; ctx.pauseTimer(0); } }, 1200);
          return;
        }
        a.gone = b.gone = true; const x = b.x, y = Math.max(bz * 0.8, b.y);
        a.el.remove(); b.el.className = "rbb-b two"; b.el.style.left = `${Math.max(bz * 0.75, Math.min(k.W - bz * 0.75, x))}px`; b.el.style.top = `${y}px`;
        b.el.querySelector(".p").textContent = a.o.emoji + b.o.emoji;
        const lab = mk("wk-lab", b.el); mark(lab, a.o.text); lab.append(" "); mark(lab, b.o.text);
        k.hit(); sweep(300, 900, 0.18, "sine", 0.2); [523, 659, 784].forEach((f, i) => tone(f, 0.12, "triangle", 0.09, 0.15 + i * 0.08));
        ctx.say(`${sayOf(a.o)} ${sayOf(b.o)}!`); ctx.confetti(k.stage, x, y, { count: 24 });
        const last = !left().length;
        if (!last) ctx.later(() => b.el.animate([{ transform: "none" }, { transform: `translateY(${-y - bz * 1.5}px) rotate(14deg)` }], { duration: 900, easing: "ease-in", fill: "forwards" }), 1300);
        if (last) { done = true; k.win(1900); ctx.later(() => { b.el.animate([{ transform: "none" }, { transform: `translate(${k.W / 2 - b.el.offsetLeft - b.el.offsetWidth / 2}px, ${k.H * 0.55 - b.el.offsetTop - b.el.offsetHeight / 2}px) scale(1.4)` }], { duration: 500, easing: "ease-out", fill: "forwards" }); k.word(TEXT.win); k.party(); }, 1100); return; }
        ctx.later(() => { if (!done) { busy = false; ctx.pauseTimer(0); } }, 900);
      }
      function reveal() { const tails = [...new Set(left().map((b) => tail(b.o.text)))]; left().forEach((b) => { b.el.classList.add("glow"); b.el.style.setProperty("--g", ["#ffe95c", "#00d36b", "#ff4d9d", "#fff"][tails.indexOf(tail(b.o.text))]); }); }
      function introduce() {
        const mine = ++token; busy = true;
        sayInTurn(ctx, left().map((b) => ({ el: b.el, say: sayOf(b.o) })), { wait: 200, gap: 850, ok: () => mine === token && !done && !ctx.ended, then: () => { busy = false; } });
      }
      k.card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!busy && !done) introduce(); });
      ctx.onTimeout(() => { done = true; reveal(); });
      ctx.raf(frame);
      const eg = window.Rhymes.example(ctx, k.wrap, words, used);
      ctx.pauseTimer(eg + 300); ctx.later(() => { if (!done) introduce(); }, eg);
      ctx.tutorial(pairs.flat(), async (f) => {
        for (let r = 0; r < pairs.length && !done; r++) {
          await f.until(() => !busy, 14000);
          const [a, b] = pairs[r].map((o) => bs.find((x) => x.o === o));
          await f.drag(a.el, b.el, 900);
          await f.until(() => k.hits > r, 3000); await f.step();
        }
      });
      return () => { done = true; token++; stop(); };
    },
  });
})();
