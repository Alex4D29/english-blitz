// FIND MY BABY! — a big capital-letter monster (A) is crying for its lowercase
// baby (a). Little lowercase babies wander around the bottom of the screen,
// sobbing. The player drags the right baby up to the monster.
//
// Right baby: it jumps into the monster's arms, hearts burst out, both stop crying.
// Wrong baby: the monster shakes its head, the baby is tossed back, and the
// real baby glows. Dropping a baby anywhere else just lets it go (no penalty).
// Tapping a baby makes it cry its letter name; tapping the monster repeats the prompt.
// Three families (2026-12-27: one was over after a single drag). Each reunited pair waits by the swings, and
// after the third all three families jump for joy. One wrong baby is allowed (a ✕), the second loses. The
// clock stops while you can't drag. It all happens in a playground, with the babies in the sandpit.
// Faster speeds add babies (5 at 1.5×, 6 at 2×) and make them wander faster.
(function () {
  const TEXT = {
    name: { en: "Find My Baby" },
    icon: "👶",
    // Practice mode's "How to play" card: steps (icon + sentence) and tips.
    howTo: { en: {
      steps: [
        ["😭", "A big capital-letter monster has lost its baby, like big M."],
        ["🔍", "Find its baby: the small letter that matches. Big M's baby is little m."],
        ["👆", "Drag the baby up to the big monster. Bring 3 babies home!"],
      ],
      tips: [
        "Tap a baby to hear its letter. Tap the big monster to hear it again.",
        "Watch out for look-alikes, like m, n and w.",
        "Dropping a baby somewhere else is OK, but two wrong babies and you lose.",
        "When the game speeds up, there are more babies and they move faster.",
      ],
    } },
    instruction: { en: "FIND MY BABY!" },
    prompt: (spoken) => `Where is my baby? ${spoken}!`,
    found: "My baby!",
    no: "No!",
    answer: (spoken) => `There! Little ${spoken}!`,
    monsterLabel: (spoken) => `Big ${spoken} is crying. Tap to hear it again.`,
    babyLabel: (spoken) => `Baby ${spoken}`,
  };

  const ROUNDS = 3, MISSES = 2;
  const MONSTER_COLORS = ["#b04dff", "#ff6a3d", "#00a88f"];
  const PARK = '<svg class="mb-park" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="1000" height="500" fill="#9be3ff"/>' +
    '<g fill="#fff"><ellipse cx="240" cy="70" rx="66" ry="22"/><ellipse cx="270" cy="54" rx="38" ry="24"/><ellipse cx="720" cy="90" rx="60" ry="20"/></g>' +
    '<path d="M0 300 Q250 210 520 290 T1000 250 V500 H0 Z" fill="#b5e878" stroke="#111" stroke-width="5"/>' +
    '<g stroke="#111" stroke-width="5"><path d="M960 320 V250" stroke-width="16"/><circle cx="960" cy="212" r="52" fill="#4fbf4a"/></g>' +
    '<g fill="none" stroke="#111" stroke-width="15" stroke-linecap="round"><path d="M120 390 L160 200 H330 L370 390"/></g><g fill="none" stroke="#ff4d6d" stroke-width="7" stroke-linecap="round"><path d="M120 390 L160 200 H330 L370 390"/></g>' +
    '<g class="swing" stroke="#111" stroke-width="4"><path d="M205 202 V330 M285 202 V330"/><rect x="194" y="328" width="102" height="13" rx="5" fill="#ffd400"/></g>' +
    '<g stroke="#111" stroke-width="6" stroke-linejoin="round"><path d="M812 390 V200 M872 390 V200 M812 240 H872 M812 280 H872 M812 320 H872 M812 360 H872" fill="none" stroke-width="8"/>' +
    '<path d="M806 196 H878 V214 H806 Z" fill="#ffd400"/><path d="M810 206 C740 240 720 350 640 372 V392 C750 384 770 270 816 236 Z" fill="#1e9bff"/></g>' +
    '<rect y="386" width="1000" height="114" fill="#7ed04f"/><path d="M0 386 H1000" stroke="#111" stroke-width="5"/></svg>';
  const BABY_COLORS = ["#ff2e3b", "#1e6bff", "#1fd65f", "#ff8a00", "#ff4fb3", "#00c2c7", "#ffd400"];

  const CSS = `
  .mb { position:absolute; inset:0; overflow:hidden; touch-action:none; background:#7ed04f; border:5px solid #111; border-radius:18px; box-sizing:border-box; --mc:#b04dff; }
  .mb-park { position:absolute; left:0; top:0; width:100%; height:56%; }
  .mb-park .swing { transform-box:view-box; transform-origin:245px 202px; animation:mb-swing 1.5s ease-in-out infinite alternate; }
  .mb-pips { position:absolute; left:10px; top:10px; z-index:6; display:flex; flex-direction:column; gap:5px; }
  .mb-pips div { display:flex; gap:5px; }
  .mb-pip { width:32px; height:32px; box-sizing:border-box; border:3px dashed rgba(0,0,0,.45); border-radius:50%; background:rgba(255,255,255,.5); display:flex; align-items:center; justify-content:center; font-size:18px; line-height:1; color:#fff; }
  .mb-pip.on { background:#ffe14d; border:3px solid #111; } .mb-pip.miss { background:#e8173c; border:3px solid #111; }
  .mb-fam { --F:min(21vw, 15vh); position:absolute; bottom:50%; width:var(--F); height:var(--F); z-index:3; animation:mb-arrive .4s cubic-bezier(.2,1.7,.4,1) both; }
  .mb-fam.f0 { left:12%; } .mb-fam.f1 { right:12%; }
  .mb { container-type:size; }
  @container (max-width: 700px) { .mb-fam { --F:min(15cqw, 13cqh); } .mb-fam.f0 { left:1%; } .mb-fam.f1 { right:6%; } .mb .mb-bubble { left:62%; top:-46%; } } /* phones and Versus halves: clear of the mum */
  .mb-fam > div { position:absolute; bottom:0; }
  .mb-fam .mum { left:0; width:100%; height:100%; font-size:var(--F); }
  .mb-fam .kid { right:-34%; width:55%; height:55%; font-size:calc(var(--F) * .55); }
  .mb-fam .in { position:absolute; inset:0; animation:mb-jump .8s ease-in-out infinite; }
  .mb-fam .kid .in { animation-delay:-.4s; }
  .mb-fam .mb-tear { display:none; }
  .mb-fam .mb-brow { top:-40%; transform:none !important; }
  .mb-fam .mb-mouth { animation:none; border-radius:15% 15% 50% 50% / 10% 10% 90% 90%; }
  .mb.party .mb-fam .in { animation-duration:.4s; }
  .mb.away .mb-mon { transition:transform .25s ease-in, opacity .25s; transform:scale(.2); opacity:0; }
  .mb-mon.arrive { animation:mb-arrive .4s cubic-bezier(.2,1.7,.4,1) both; }
  .mb-baby.bye { transition:opacity .25s; opacity:0; }
  .mb-baby.arrive .mb-baby-body { animation:mb-arrive .4s cubic-bezier(.2,1.7,.4,1) both; }
  @keyframes mb-arrive { from { transform:scale(.1); } }
  @keyframes mb-swing { from { transform:rotate(-13deg); } to { transform:rotate(13deg); } }
  .mb-top { position:absolute; left:0; right:0; top:0; height:50%; display:flex; align-items:flex-end; justify-content:center; padding-bottom:2%; }
  .mb-ground { position:absolute; left:4%; right:4%; top:52%; bottom:3%; border-radius:28px;
    background:radial-gradient(circle, rgba(190,130,50,.4) 0 2px, transparent 3px) 0 0 / 34px 30px, #ffe2a0; border:12px solid #c98a4b; outline:4px solid #111; box-shadow:inset 0 0 0 4px #111; box-sizing:border-box; }

  .mb-mon { --S:min(46vw, 27vh); position:relative; width:var(--S); height:var(--S); font-size:var(--S); cursor:pointer; touch-action:manipulation; }
  .mb-mon-body { position:absolute; inset:0; transform-origin:50% 90%; animation:mb-sob 1.1s ease-in-out infinite; }
  .mb-glyph { position:absolute; left:-50%; right:-50%; top:0; line-height:1; text-align:center; z-index:2;
    -webkit-text-stroke:.045em #111; paint-order:stroke fill; text-shadow:0 .035em 0 #111; user-select:none; }

  .mb-stalk { position:absolute; bottom:45%; width:.05em; height:.6em; margin-left:-.025em; background:#111; border-radius:.03em; z-index:1;
    transform-origin:50% 100%; }
  .mb-stalk.l { left:36%; transform:rotate(-14deg); }
  .mb-stalk.r { left:64%; transform:rotate(14deg); }
  .mb-eye { position:absolute; left:50%; top:-.11em; width:.22em; height:.22em; margin-left:-.11em; background:#fff;
    border:.025em solid #111; border-radius:50%; overflow:visible; }
  .mb-look { position:absolute; inset:0; transition:transform .1s linear; }
  .mb-pupil { position:absolute; left:50%; top:50%; width:44%; height:44%; margin:-22% 0 0 -22%; background:#111; border-radius:50%;
    animation:mb-search 2.4s ease-in-out infinite; }
  .mb-pupil::after { content:""; position:absolute; left:18%; top:16%; width:32%; height:32%; background:#fff; border-radius:50%; }
  .mb-brow { position:absolute; left:-10%; width:120%; top:-28%; height:18%; background:#111; border-radius:99px; }
  .mb-stalk.l .mb-brow { transform:rotate(22deg); }
  .mb-stalk.r .mb-brow { transform:rotate(-22deg); }
  .mb-tear { position:absolute; left:21.5%; top:4%; width:.09em; height:.12em; margin-left:-.045em; background:#5cc8ff;
    border:.012em solid #111; border-radius:50% 50% 50% 50% / 60% 60% 40% 40%; opacity:0; z-index:4; pointer-events:none;
    animation:mb-drip 1s ease-in infinite; }
  .mb-tear.r { left:78.5%; }
  .mb-tear.t2 { animation-delay:.5s; margin-left:-.005em; }

  .mb-mouth { position:absolute; left:50%; top:52%; width:.3em; height:.2em; margin-left:-.15em; z-index:3; background:#3a0010;
    border:.025em solid #111; border-radius:50% 50% 20% 20% / 90% 90% 10% 10%; overflow:hidden; animation:mb-wail .55s ease-in-out infinite alternate; }
  .mb-mouth::after { content:""; position:absolute; left:25%; right:25%; bottom:-10%; height:40%; background:#ff5c8a; border-radius:50% 50% 0 0; }
  .mb-feet { position:absolute; left:20%; right:20%; top:82%; height:.13em; display:flex; justify-content:space-between; z-index:1; }
  .mb-foot { width:.24em; height:.13em; background:var(--mc); border:.025em solid #111; border-radius:50% 50% 30% 30%; box-shadow:0 .02em 0 #111; }

  .mb-bubble { position:absolute; left:100%; top:8%; z-index:4; font-size:.2em; padding:.15em .25em; background:#fff; border:.07em solid #111;
    border-radius:.5em; box-shadow:0 .08em 0 #111; line-height:1; animation:mb-bob .8s ease-in-out infinite alternate; white-space:nowrap; }

  .mb.near .mb-mon-body { animation:none; transform:scale(1.08); }
  .mb.near .mb-eye { transform:scale(1.25); }
  .mb.happy .mb-mon-body { animation:mb-jump .45s cubic-bezier(.2,1.8,.4,1) 3; }
  .mb.happy .mb-tear, .mb.happy .mb-bubble { display:none; }
  .mb.happy .mb-brow { top:-40%; transform:none !important; }
  .mb.happy .mb-pupil { animation:none; height:20%; margin-top:-10%; border-radius:99px 99px 0 0; }
  .mb.happy .mb-pupil::after { display:none; }
  .mb.happy .mb-mouth { animation:none; border-radius:15% 15% 50% 50% / 10% 10% 90% 90%; transform:scale(1.2); }
  .mb.nope .mb-mon-body { animation:mb-no .5s ease-in-out 2; }

  .mb-baby { --B:clamp(64px, 19vw, 96px); position:absolute; left:0; top:0; width:var(--B); height:var(--B); font-size:var(--B);
    margin:calc(var(--B) * -.5) 0 0 calc(var(--B) * -.5); cursor:grab; touch-action:none; z-index:5; will-change:transform; }
  .mb-baby .mb-baby-body { position:absolute; inset:0; animation:mb-wobble .5s ease-in-out infinite alternate; }
  .mb-baby .mb-glyph { -webkit-text-stroke:.07em #111; text-shadow:0 .05em 0 #111; top:-.08em; }
  .mb-baby .mb-stalk { bottom:55%; height:.42em; width:.06em; margin-left:-.03em; }
  .mb-baby .mb-stalk.l { left:40%; } .mb-baby .mb-stalk.r { left:60%; }
  .mb-baby .mb-eye { width:.24em; height:.24em; margin-left:-.12em; top:-.12em; border-width:.035em; }
  .mb-baby .mb-tear { left:30%; top:10%; width:.11em; height:.14em; margin-left:-.055em; border-width:.022em; animation-duration:.7s; }
  .mb-baby .mb-tear.r { left:70%; }
  .mb-baby .mb-tear.t2 { animation-delay:.35s; margin-left:-.03em; }
  .mb-baby .mb-mouth { top:50%; width:.2em; height:.14em; margin-left:-.1em; border-width:.03em; animation-duration:.35s; }
  .mb-baby.lifted { z-index:8; cursor:grabbing; }
  .mb-baby.lifted .mb-baby-body { animation:none; transform:scale(1.18) rotate(var(--tilt, 0deg)); filter:drop-shadow(0 12px 0 rgba(0,0,0,.3)); }
  .mb-baby.say .mb-baby-body { animation:mb-hop .4s cubic-bezier(.2,1.8,.4,1); }
  .mb-baby.home .mb-baby-body { animation:mb-jump .45s cubic-bezier(.2,1.8,.4,1) 3; }
  .mb-baby.home .mb-tear { display:none; }
  .mb-baby.home .mb-brow { top:-40%; transform:none !important; }
  .mb-baby.home .mb-mouth { animation:none; border-radius:15% 15% 50% 50% / 10% 10% 90% 90%; }
  .mb-baby.answer .mb-baby-body { animation:mb-glow .45s ease-in-out infinite alternate; }
  .mb-heart { position:absolute; z-index:9; pointer-events:none; font-size:34px; line-height:1; }

  @keyframes mb-sob    { 0%,100% { transform:scale(1, 1); } 30% { transform:scale(1.03, .95); } 45% { transform:scale(.98, 1.03); } }
  @keyframes mb-search { 0%,100% { transform:translate(-30%, 25%); } 25% { transform:translate(30%, 30%); } 50% { transform:translate(25%, -15%); } 75% { transform:translate(-25%, 10%); } }
  @keyframes mb-drip   { 0% { transform:translateY(0) scale(.5); opacity:0; } 15% { opacity:1; } 100% { transform:translateY(.5em) scale(1); opacity:0; } }
  @keyframes mb-wail   { from { transform:scale(1, .7); } to { transform:scale(1.1, 1.15); } }
  @keyframes mb-bob    { to { transform:translateY(-12%) rotate(4deg); } }
  @keyframes mb-jump   { 40% { transform:translateY(-14%) scale(1.06); } }
  @keyframes mb-no     { 25% { transform:rotate(-9deg); } 75% { transform:rotate(9deg); } }
  @keyframes mb-wobble { from { transform:rotate(-7deg) translateY(0); } to { transform:rotate(7deg) translateY(-4%); } }
  @keyframes mb-hop    { 40% { transform:translateY(-25%) scale(1.15); } }
  @keyframes mb-glow   { from { transform:scale(1); filter:drop-shadow(0 0 0 #fff); } to { transform:scale(1.2); filter:drop-shadow(0 0 10px #fff) drop-shadow(0 0 4px #fff); } }
  @media (prefers-reduced-motion: reduce) {
    .mb-park .swing, .mb-fam, .mb-fam .in, .mb-mon.arrive, .mb-mon-body, .mb-pupil, .mb-tear, .mb-mouth, .mb-bubble, .mb-baby .mb-baby-body { animation:none !important; }
    .mb-tear { opacity:1; }
  }`;

  function injectCss() {
    if (document.getElementById("mb-css")) return;
    const style = document.createElement("style");
    style.id = "mb-css";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  // Eyes on stalks, sad brows, tears and a wailing mouth. Shared by the monster and the babies.
  const FACE = `
    <div class="mb-stalk l"><div class="mb-eye"><div class="mb-brow"></div><div class="mb-look"><div class="mb-pupil"></div></div></div></div>
    <div class="mb-stalk r"><div class="mb-eye"><div class="mb-brow"></div><div class="mb-look"><div class="mb-pupil"></div></div></div></div>
    <div class="mb-glyph"></div>
    <div class="mb-mouth"></div>
    <div class="mb-tear l"></div><div class="mb-tear l t2"></div><div class="mb-tear r"></div><div class="mb-tear r t2"></div>`;

  registerMicrogame({
    id: "find-my-baby",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter"],
    duration: 16000,      // 3 babies (the reunions don't count)
    input: "drag",
    tutorial: true, // has a ctx.tutorial script

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const later = ctx.later;
      const { sweep, tone, noise } = ctx.sfx;
      let done = false;
      let drag = null;

      const n = Math.min(speed >= 2 ? 6 : speed >= 1.5 ? 5 : 4, ctx.items.length);
      // Every round is made now, so the two halves of Versus get the same ones.
      const rounds = ctx.choiceSteps(ROUNDS, 2).map((s) => ({ target: s.target, options: ctx.shuffle(ctx.pickOptions(s.target, n)) }));
      let round = 0, misses = 0, busy = false;
      let target = rounds[0].target;
      const spoken = (it) => it.say || it.text.toUpperCase(); // letter *names*: TTS reads "a" as "uh"

      // ---------- DOM ----------
      const wrap = document.createElement("div");
      wrap.className = "mb";
      wrap.innerHTML = `${PARK}
        <div class="mb-ground"></div>
        <div class="mb-pips"><div>${'<span class="mb-pip"></span>'.repeat(ROUNDS)}</div><div>${'<span class="mb-pip"></span>'.repeat(MISSES)}</div></div>
        <div class="mb-top">
          <div class="mb-mon" role="button" tabindex="0">
            <div class="mb-mon-body">
              ${FACE}
              <div class="mb-feet"><div class="mb-foot"></div><div class="mb-foot"></div></div>
              <div class="mb-bubble">👶❓</div>
            </div>
          </div>
        </div>`;
      const mon = wrap.querySelector(".mb-mon");
      const monGlyph = mon.querySelector(".mb-glyph");
      function showMum() {
        monGlyph.textContent = target.text.toUpperCase();
        monGlyph.style.color = MONSTER_COLORS[round];
        wrap.style.setProperty("--mc", MONSTER_COLORS[round]);
        mon.setAttribute("aria-label", TEXT.monsterLabel(spoken(target)));
      }
      showMum();
      const monLooks = [...mon.querySelectorAll(".mb-look")];
      const ground = wrap.querySelector(".mb-ground");
      ctx.root.appendChild(wrap);
      ctx.later(() => ctx.hint(ground, mon, { noWord: true }), 80); // 👆 just the finger, from the babies up to the monster

      const colors = ctx.shuffle(BABY_COLORS.slice());
      const bring = (options) => options.map((item, i) => {
        const el = document.createElement("div");
        el.className = "mb-baby";
        el.setAttribute("role", "button");
        el.setAttribute("tabindex", "0");
        el.setAttribute("aria-label", TEXT.babyLabel(spoken(item)));
        el.innerHTML = `<div class="mb-baby-body">${FACE}</div>`;
        const g = el.querySelector(".mb-glyph");
        g.textContent = item.text.toLowerCase();
        g.style.color = colors[i % colors.length];
        el.querySelector(".mb-baby-body").style.animationDelay = `${-Math.random()}s`;
        wrap.appendChild(el);
        const b = { el, item, x: 0, y: 0, vx: 0, vy: 0, turn: 0, free: true };
        el.addEventListener("pointerdown", (e) => grab(e, b));
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerup", drop);
        el.addEventListener("pointercancel", cancel);
        el.addEventListener("lostpointercapture", cancel);
        el.addEventListener("keydown", (e) => {
          if ((e.key === "Enter" || e.key === " ") && !done && !busy) { e.preventDefault(); deliver(b); }
        });
        return b;
      });
      let babies = bring(rounds[0].options);

      const replay = (e) => { if (e) e.preventDefault(); if (!done) ctx.say(TEXT.prompt(spoken(target))); };
      mon.addEventListener("pointerdown", replay);
      mon.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") replay(e); });
      ctx.say(TEXT.prompt(spoken(target)));

      // ---------- Geometry (px, relative to wrap) ----------
      function rel(el) {
        const w = wrap.getBoundingClientRect(), r = el.getBoundingClientRect();
        return { x: r.left - w.left, y: r.top - w.top, w: r.width, h: r.height };
      }
      function bounds() {
        const g = rel(ground), half = babies[0].el.offsetWidth * 0.5 + 10;
        return { x0: g.x + half, x1: g.x + g.w - half, y0: g.y + half + 10, y1: g.y + g.h - half };
      }
      function place(b) { b.el.style.transform = `translate(${b.x}px, ${b.y}px)`; }
      function overMonster(b) {
        const m = rel(mon), pad = m.w * 0.25;
        return b.x > m.x - pad && b.x < m.x + m.w + pad && b.y > m.y - pad && b.y < m.y + m.h + pad;
      }
      function lookAt(looks, x, y) {
        const w = wrap.getBoundingClientRect();
        looks.forEach((l) => {
          const r = l.getBoundingClientRect();
          const dx = x - (r.left - w.left + r.width / 2), dy = y - (r.top - w.top + r.height / 2);
          const len = Math.hypot(dx, dy) || 1, k = Math.min(1, len / 100) * 28;
          l.style.transform = `translate(${(dx / len) * k}%, ${(dy / len) * k}%)`;
        });
      }

      // Spread the babies over a grid of cells so nobody starts on top of anybody.
      const baseSpeed = (reduceMotion ? 0 : 38) * speed; // px/s
      function spread() {
      const B0 = bounds();
      const cols = n <= 4 ? 2 : 3, rows = Math.ceil(n / cols);
      const cells = ctx.shuffle([...Array(cols * rows).keys()]);
      babies.forEach((b, i) => {
        const c = cells[i], cx = c % cols, cy = Math.floor(c / cols);
        b.x = B0.x0 + (B0.x1 - B0.x0) * ((cx + 0.3 + Math.random() * 0.4) / cols);
        b.y = B0.y0 + (B0.y1 - B0.y0) * ((cy + 0.3 + Math.random() * 0.4) / rows);
        const a = Math.random() * Math.PI * 2;
        b.vx = Math.cos(a) * baseSpeed;
        b.vy = Math.sin(a) * baseSpeed;
        place(b);
      });
      }
      spread();

      // ---------- Wandering ----------
      let last = performance.now();
      function step(now) {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const B = bounds();
        const free = babies.filter((b) => b.free && b !== (drag && drag.b));
        free.forEach((b) => {
          b.turn -= dt;
          if (b.turn <= 0) { // amble off in a new direction now and then
            const a = Math.atan2(b.vy, b.vx) + (Math.random() - 0.5) * 2.2;
            b.vx = Math.cos(a) * baseSpeed;
            b.vy = Math.sin(a) * baseSpeed;
            b.turn = 0.8 + Math.random() * 1.4;
          }
          // Gentle push apart so the letters stay readable.
          free.forEach((o) => {
            if (o === b) return;
            const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy) || 1, min = b.el.offsetWidth * 1.15;
            if (d < min) { b.x += (dx / d) * (min - d) * 0.08; b.y += (dy / d) * (min - d) * 0.08; }
          });
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          if (b.x < B.x0) { b.x = B.x0; b.vx = Math.abs(b.vx); }
          if (b.x > B.x1) { b.x = B.x1; b.vx = -Math.abs(b.vx); }
          if (b.y < B.y0) { b.y = B.y0; b.vy = Math.abs(b.vy); }
          if (b.y > B.y1) { b.y = B.y1; b.vy = -Math.abs(b.vy); }
          place(b);
        });
        if (!done) ctx.raf(step);
      }
      ctx.raf(step);

      // Quiet baby sobs while the round is on.
      function sob() {
        if (done) return;
        const f = 520 + Math.random() * 200;
        sweep(f, f * 0.75, 0.22, "triangle", 0.035);
        sweep(f * 0.95, f * 0.7, 0.18, "triangle", 0.03, 0.26);
        later(sob, 900 + Math.random() * 700);
      }
      later(sob, 1300);

      // ---------- Dragging ----------
      function grab(e, b) {
        e.preventDefault();
        if (done || busy || drag || ctx.ended || !b.free) return;
        try { b.el.setPointerCapture(e.pointerId); } catch (err) { /* capture is a nicety */ }
        const w = wrap.getBoundingClientRect();
        drag = { b, id: e.pointerId, ox: b.x - (e.clientX - w.left), oy: b.y - (e.clientY - w.top), sx: e.clientX, sy: e.clientY, moved: false };
        b.el.classList.add("lifted");
        sweep(600, 900, 0.08, "sine", 0.08);
      }
      function move(e) {
        if (!drag || e.pointerId !== drag.id || done) return;
        const w = wrap.getBoundingClientRect(), b = drag.b;
        if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 10) drag.moved = true;
        const nx = Math.max(0, Math.min(w.width, e.clientX - w.left + drag.ox));
        const ny = Math.max(0, Math.min(w.height, e.clientY - w.top + drag.oy));
        b.el.style.setProperty("--tilt", `${Math.max(-15, Math.min(15, (nx - b.x) * 1.5))}deg`);
        b.x = nx; b.y = ny;
        place(b);
        lookAt(monLooks, b.x, b.y);
        wrap.classList.toggle("near", overMonster(b));
      }
      function drop(e) {
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag;
        drag = null;
        release(d.b);
        if (done) return;
        if (!d.moved) return cry(d.b);
        if (overMonster(d.b)) deliver(d.b);
      }
      function cancel(e) {
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag;
        drag = null;
        release(d.b);
      }
      function release(b) {
        b.el.classList.remove("lifted");
        wrap.classList.remove("near");
        monLooks.forEach((l) => { l.style.transform = ""; });
      }
      function restartClass(el, cls, ms) {
        el.classList.remove(cls);
        void el.offsetWidth;
        el.classList.add(cls);
        later(() => el.classList.remove(cls), ms);
      }
      function cry(b) { // a tap: the baby hops and cries its own name
        restartClass(b.el, "say", 450);
        ctx.say(spoken(b.item));
      }

      // ---------- Reunion ----------
      function deliver(b) {
        if (done || busy || ctx.ended) return;
        busy = true;
        ctx.pauseTimer(6000); // the clock stops until you can drag again
        release(b);
        const m = rel(mon);
        if (b.item === target) {
          b.free = false;
          const pip = wrap.querySelector(".mb-pips").children[0].children[round];
          pip.classList.add("on");
          pip.textContent = "👶";
          const last = round === ROUNDS - 1;
          if (last) { done = true; ctx.win(); wrap.classList.add("party"); }
          else later(nextFamily, 1250);
          const tx = m.x + m.w * 1.02, ty = m.y + m.h * 0.78; // tucked in beside the big letter
          glide(b, tx, ty, 260, 0.75);
          wrap.classList.add("happy");
          later(() => {
            b.el.classList.add("home");
            hugSound();
            hearts(tx - m.w * 0.4, m.y + m.h * 0.3);
            ctx.confetti(wrap, m.x + m.w / 2, m.y + m.h * 0.3, { count: 40 });
            ctx.say(TEXT.found);
          }, 260);
        } else {
          const pip = wrap.querySelector(".mb-pips").children[1].children[misses++];
          pip.classList.add("miss");
          pip.textContent = "✕";
          if (misses >= MISSES) { done = true; ctx.lose(); }
          restartClass(wrap, "nope", 1050);
          noSound();
          ctx.say(TEXT.no);
          // Toss the stranger back down. The first time you can try again; the second, point out the real baby.
          const B = bounds();
          b.free = false;
          glide(b, B.x0 + Math.random() * (B.x1 - B.x0), B.y0 + (B.y1 - B.y0) * (0.4 + Math.random() * 0.6), 500, 1);
          later(() => {
            if (done) { revealAnswer(); return; }
            b.free = true;
            busy = false;
            ctx.pauseTimer(0);
            ctx.say(TEXT.prompt(spoken(target)));
          }, done ? 650 : 900);
        }
      }
      // The happy pair goes to wait by the swings (or the slide), and the next mum hops in with new babies.
      function nextFamily() {
        if (done) return;
        const fam = document.createElement("div");
        fam.className = `mb-fam f${round}`;
        fam.innerHTML = `<div class="mum"><div class="in">${FACE}</div></div><div class="kid mb-baby-face"><div class="in">${FACE}</div></div>`;
        const home = babies.find((x) => x.item === target), gs = fam.querySelectorAll(".mb-glyph");
        gs[0].textContent = target.text.toUpperCase();
        gs[0].style.color = MONSTER_COLORS[round];
        gs[1].textContent = target.text.toLowerCase();
        gs[1].style.color = home.el.querySelector(".mb-glyph").style.color;
        wrap.appendChild(fam);
        wrap.classList.add("away");
        const old = babies;
        old.forEach((x) => { x.free = false; x.el.classList.add("bye"); });
        later(() => {
          old.forEach((x) => x.el.remove());
          round++;
          target = rounds[round].target;
          wrap.classList.remove("away", "happy", "near");
          showMum();
          restartClass(mon, "arrive", 450);
          babies = bring(rounds[round].options);
          babies.forEach((x) => restartClass(x.el, "arrive", 450));
          spread();
          tone(392, 0.08, "square", 0.08); tone(523, 0.1, "square", 0.08, 0.1);
          ctx.say(TEXT.prompt(spoken(target)));
          later(() => { busy = false; ctx.pauseTimer(0); }, 420);
        }, 280);
      }
      function revealAnswer() {
        const real = babies.find((x) => x.item === target);
        real.free = false;
        real.el.classList.add("answer");
        lookAt(monLooks, real.x, real.y);
        ctx.say(TEXT.answer(spoken(target)));
      }
      function glide(b, tx, ty, ms, scale) {
        const fx = b.x, fy = b.y;
        b.x = tx; b.y = ty;
        b.el.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
        if (reduceMotion) return;
        const hop = Math.min(fy, ty) - 80;
        b.el.animate([
          { transform: `translate(${fx}px, ${fy}px) scale(1.1)` },
          { transform: `translate(${(fx + tx) / 2}px, ${hop}px) scale(${(1.1 + scale) / 2}) rotate(180deg)`, offset: 0.5 },
          { transform: `translate(${tx}px, ${ty}px) scale(${scale}) rotate(360deg)` },
        ], { duration: ms, easing: "ease-out" });
      }

      ctx.onTimeout(() => {
        done = true;
        if (drag) { const d = drag; drag = null; release(d.b); }
        wrap.classList.add("nope");
        revealAnswer();
      });

      function hearts(x, y) {
        if (reduceMotion) return;
        for (let i = 0; i < 8; i++) {
          const h = document.createElement("div");
          h.className = "mb-heart";
          h.textContent = i % 3 ? "❤️" : "💖";
          h.style.left = x + "px";
          h.style.top = y + "px";
          wrap.appendChild(h);
          const dx = (Math.random() - 0.5) * 220, dy = -90 - Math.random() * 120;
          h.animate([
            { transform: "translate(-50%, -50%) scale(.3)", opacity: 1 },
            { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1.2) rotate(${dx / 6}deg)`, opacity: 0 },
          ], { duration: 900 + Math.random() * 400, delay: i * 50, easing: "cubic-bezier(.2,.7,.4,1)", fill: "both" });
        }
      }

      // ---------- Sound effects ----------
      const hugSound = () => { [523, 659, 784].forEach((f, i) => tone(f, 0.16, "triangle", 0.12, i * 0.09)); sweep(784, 1175, 0.3, "sine", 0.15, 0.28); };
      const noSound = () => { tone(200, 0.16, "square", 0.12); tone(150, 0.25, "square", 0.12, 0.18); noise(0.15, "lowpass", 900, 200, 0.2); };


      // Tutorial: point at the big monster's letter, then drag the right baby up to it.
      ctx.tutorial(rounds.map((q) => q.target), async (f) => {
        for (let k = 0; k < ROUNDS && !done; k++) {
          await f.until(() => !busy && round === k, 5000);
          await f.point(mon);
          await f.drag(babies.find((b) => b.item === target).el, mon, 1100);
          await f.until(() => round > k || done, 3000);
          await f.step();
        }
      });

      return function cleanup() {
        done = true;
        drag = null;
      };
    },
  });
})();
