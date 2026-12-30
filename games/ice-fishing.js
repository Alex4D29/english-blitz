// ICE FISHING — a rhythm game (`choiceSteps`, 3 rounds; Claude's idea, 2026-12-22, for Frosty Peaks). A frozen lake
// seen from the side: your character stands on a thick band of ice with a pickaxe and a fishing rod; fish swim back
// and forth in the dark water below, each with a sign. The card shows the target. Tap a fish: your character slides
// over the ice to it, CHOPS a hole (the holes stay), drops the line and yanks the fish up. The right one flies out
// and flops onto the ice (BIG ONE!), into the bucket; then new fish and a new card. A wrong one is a grumpy pufferfish:
// it puffs up into a spiky ball and squirts water in your face (✕), then drops back down. 3 catches win; 2 squirts lose.
(function () {
  const TEXT = {
    name: { en: "Ice Fishing" },
    icon: "🎣",
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find it on a fish under the ice."],
        ["👆", "Tap that fish. You chop a hole and pull it up!"],
        ["🐟", "Catch 3 right fish to win."],
      ],
      tips: [
        "Every round has a new card.",
        "A wrong fish is a grumpy pufferfish: SQUIRT! Two squirts and you lose.",
        "Tap the card to hear it again.",
      ],
    } }),
    instruction: { en: "CATCH THE\nRIGHT FISH!" },
    yay: ["BIG ONE!", "GOT IT!", "YUM!"], squirt: "SQUIRT!", win: "WHAT A CATCH!",
  };
  const NEED = 3, MISSES = 2, BEAT_MS = 800;
  const COLS = ["#ff8a1f", "#ff4d6d", "#ffd400", "#36d6a0", "#b58cff"];
  const CSS = `
  .icf { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding:4px 0 6px; }
  .icf-top { flex:none; display:flex; align-items:center; gap:12px; min-height:60px; }
  .icf-card { min-width:84px; padding:2px 14px; background:#fff; color:#111; border:5px solid #111; border-radius:14px; box-shadow:0 5px 0 #111; font-size:40px; line-height:1.2; text-align:center; cursor:pointer; white-space:nowrap; touch-action:manipulation; }
  .icf-card.next { animation:icf-next .45s cubic-bezier(.2,1.8,.4,1); }
  .icf-pips { display:flex; flex-direction:column; gap:4px; }
  .icf-row2 { display:flex; gap:5px; }
  .icf-pip { width:22px; height:22px; border:3px solid #111; border-radius:50%; background:#fff; font-size:12px; line-height:1; display:flex; align-items:center; justify-content:center; }
  .icf-pip.on { background:#bfe6ff; } .icf-pip.on::after { content:"🐟"; }
  .icf-pip.miss { background:#444; } .icf-pip.miss::after { content:"✕"; color:#fff; font-weight:900; }
  .icf-scene { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:linear-gradient(#bfe6ff 0 var(--sky), #1d5fa8 var(--sky), #0d2c5c 100%); }
  .icf-scene.shake { animation:icf-shake .35s linear; }
  .icf-peak { position:absolute; bottom:calc(100% - var(--sky)); width:0; height:0; border-left:60px solid transparent; border-right:60px solid transparent; border-bottom:70px solid #fff; filter:drop-shadow(0 -3px 0 #111); }
  /* the ice: a thick, see-through band */
  .icf-ice { position:absolute; left:0; right:0; top:var(--sky); height:var(--ih); background:linear-gradient(rgba(235,248,255,.95), rgba(170,220,255,.7)); border-top:5px solid #111; border-bottom:4px solid #6fb3e6; z-index:3; }
  .icf-ice::before { content:""; position:absolute; left:8%; top:20%; width:30%; height:4px; background:#fff; border-radius:2px; box-shadow:240px 14px 0 #fff, 120px 30px 0 rgba(255,255,255,.7); }
  .icf-hole { position:absolute; top:-5px; width:var(--hw); height:calc(var(--ih) + 9px); margin-left:calc(var(--hw) * -.5); background:#1d5fa8; border-left:4px solid #111; border-right:4px solid #111; z-index:4; }
  .icf-hole.new { animation:icf-chop .3s ease-out; }
  .icf-water { position:absolute; left:0; right:0; top:calc(var(--sky) + var(--ih)); bottom:0; z-index:1; }
  .icf-weed { position:absolute; bottom:-6px; width:16px; height:22%; background:#2f8a4a; border:3px solid #111; border-radius:99px 99px 0 0; transform-origin:50% 100%; animation:icf-weed 2.4s ease-in-out infinite alternate; }
  .icf-bub { position:absolute; width:10px; height:10px; border:2px solid rgba(255,255,255,.7); border-radius:50%; animation:icf-bub linear infinite; }
  .icf-fish { position:absolute; left:0; top:0; width:var(--fw); height:calc(var(--fw) * .62); margin:calc(var(--fw) * -.31) 0 0 calc(var(--fw) * -.5); background:none; border:none; padding:0; cursor:pointer;
    touch-action:manipulation; font:inherit; z-index:2; }
  .icf-fish .flip { position:absolute; inset:0; }
  .icf-fish.turn .flip { transform:scaleX(-1); }
  .icf-fish .bod { position:absolute; left:0; right:22%; top:0; bottom:0; background:var(--fc); border:5px solid #111; border-radius:50% 46% 46% 50%; }
  .icf-fish .tail { position:absolute; right:0; top:14%; width:30%; height:72%; background:var(--fc); border:5px solid #111; clip-path:polygon(0 50%, 100% 0, 84% 50%, 100% 100%); }
  .icf-fish .tail::after { content:""; }
  .icf-fish .eye { position:absolute; left:5%; top:16%; width:18%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; z-index:2; }
  .icf-fish .eye i { position:absolute; left:20%; top:24%; width:50%; aspect-ratio:1; background:#111; border-radius:50%; animation:icf-goggle 1.2s ease-in-out infinite; }
  .icf-fish .mouth { position:absolute; left:-3%; top:52%; width:14%; height:16%; background:#5a0f1e; border:3px solid #111; border-radius:50%; z-index:2; }
  .icf-fish .plate { position:absolute; left:23%; right:21%; top:9%; bottom:9%; background:#fff; border:4px solid #111; border-radius:10px; display:flex; align-items:center; justify-content:center;
    font-size:calc(var(--fw) * .36); line-height:1; color:#111; white-space:nowrap; z-index:3; }
  .icf-fish .plate.word { right:6%; }   /* (over the tail: room for a long word) */
  .icf-fish.turn .plate.word { left:6%; right:23%; }
  .icf-fish .spikes { display:none; position:absolute; inset:-14%; border-radius:50%; background:repeating-conic-gradient(#111 0 6deg, transparent 6deg 30deg); z-index:-1; }
  .icf-fish.puff .bod { border-radius:50%; background:#ffe08a; }
  .icf-fish.puff .flip { animation:icf-puff .3s cubic-bezier(.2,1.8,.4,1) forwards; }
  .icf-fish.puff .spikes { display:block; }
  .icf-fish.puff .eye i { background:#c00; }
  .icf-fish.right .plate { box-shadow:0 0 0 5px #fff, 0 0 0 10px #00b86b; }
  .icf-fish.dim { opacity:.35; }
  .icf-line { position:absolute; width:3px; margin-left:-1px; background:#111; z-index:5; pointer-events:none; transform-origin:50% 0; }
  .icf-me { position:absolute; left:0; top:var(--sky); z-index:6; pointer-events:none; }
  .icf-me .ms { margin:calc(var(--mez) * -1) 0 0 calc(var(--mez) * -.5); }
  .icf-rod { position:absolute; left:calc(var(--mez) * .25); top:calc(var(--mez) * -.8); width:calc(var(--mez) * .9); height:5px; background:#6b4a1f; border:2px solid #111; border-radius:3px; transform:rotate(-35deg); transform-origin:0 50%; }
  .icf-bucket { position:absolute; right:4%; top:calc(var(--sky) - var(--mez) * .5); width:calc(var(--mez) * .6); height:calc(var(--mez) * .5); background:#9aa6b2; border:4px solid #111; border-radius:4px 4px 14px 14px; z-index:5; }
  .icf-bucket span { position:absolute; left:50%; bottom:70%; transform:translateX(-50%); font-size:calc(var(--mez) * .3); white-space:nowrap; letter-spacing:-6px; }
  .icf-fly { position:absolute; left:0; top:0; z-index:7; pointer-events:none; }
  .icf-drop { position:absolute; width:14px; height:18px; margin:-9px 0 0 -7px; background:#7fd0ff; border:3px solid #111; border-radius:50% 50% 50% 50% / 60% 60% 40% 40%; z-index:9; pointer-events:none; }
  .icf-fx { position:absolute; inset:0; pointer-events:none; z-index:10; }
  .icf-word { position:absolute; left:50%; top:18%; transform:translate(-50%, -50%) rotate(-8deg); font-size:2.3rem; color:#ffd400; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:icf-word 1s ease-out forwards; }
  .icf-word.bad { color:#7fd0ff; }
  @keyframes icf-next { 0% { transform:scale(.4); } 60% { transform:scale(1.25); } 100% { transform:none; } }
  @keyframes icf-goggle { 0%, 100% { transform:translate(-16%, 0); } 50% { transform:translate(16%, -12%); } }
  @keyframes icf-chop { from { transform:scaleX(.2); } }
  @keyframes icf-weed { from { transform:rotate(-8deg); } to { transform:rotate(8deg); } }
  @keyframes icf-bub { from { transform:translateY(0); opacity:.9; } to { transform:translateY(-40cqh); opacity:0; } }
  @keyframes icf-puff { to { transform:scale(1.35); } }
  @keyframes icf-shake { 20% { transform:translate(-7px, 3px); } 40% { transform:translate(6px, -3px); } 60% { transform:translate(-5px, 2px); } 80% { transform:translate(4px, -2px); } }
  @keyframes icf-word { from { opacity:1; transform:translate(-50%, -50%) rotate(-8deg) scale(.5); } 25% { transform:translate(-50%, -60%) rotate(-8deg) scale(1.15); }
    75% { opacity:1; } to { opacity:0; transform:translate(-50%, -110%) rotate(-8deg); } }
  @media (prefers-reduced-motion: reduce) { .icf-word, .icf-fish .eye i, .icf-weed, .icf-bub, .icf-card.next, .icf-scene.shake { animation:none !important; } }
  `;
  function injectCss() {
    if (document.getElementById("icf-css")) return;
    const s = document.createElement("style"); s.id = "icf-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  registerMicrogame({
    id: "ice-fishing",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 14000,       // 3 catches (the beats between them don't count)
    input: "tap",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      ctx.needTime(8000);   // never under 8 s (you, 2026-12-30: 5.6 s on HARD was a little fast)
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { tone, sweep, noise } = ctx.sfx;
      const N = 3;   // (4 at fast speeds made the fish too small to tap: you, 2026-12-30)
      const S = ctx.choiceSteps(NEED, N, { lowercase: true });
      let C = S[0];

      const wrap = document.createElement("div");
      wrap.className = "icf";
      wrap.innerHTML = '<div class="icf-top"><div class="icf-card"></div><div class="icf-pips">' +
        `<div class="icf-row2 hits">${'<span class="icf-pip"></span>'.repeat(NEED)}</div><div class="icf-row2 misses">${'<span class="icf-pip"></span>'.repeat(MISSES)}</div></div></div>` +
        '<div class="icf-scene"><div class="icf-water"></div><div class="icf-ice"></div><div class="icf-bucket"><span></span></div><div class="icf-me"></div><div class="icf-fx"></div></div>';
      ctx.root.appendChild(wrap);
      const card = wrap.querySelector(".icf-card"), pips = wrap.querySelector(".icf-pips"), scene = wrap.querySelector(".icf-scene");
      window.Core.scenery(scene, [["pine", 48, 27.5, 13], ["pine", 57, 27.5, 9, { wide: true }], ["igloo", 80, 27.5, 18, { wide: true }], ["rock", 14, 101, 26], ["coral", 32, 101, 15], ["chest", 74, 101, 16], ["coral", 93, 101, 17, { c: "#ffa24d" }], ["star5", 46, 99, 8]]);
      const water = wrap.querySelector(".icf-water"), ice = wrap.querySelector(".icf-ice"), meBox = wrap.querySelector(".icf-me"), fx = wrap.querySelector(".icf-fx");
      const bucket = wrap.querySelector(".icf-bucket span");
      scene.style.containerType = "size";
      [[6, 1], [30, 0.7], [70, 1.2]].forEach(([x, z]) => { const p = document.createElement("div"); p.className = "icf-peak"; p.style.left = `${x}%`; p.style.scale = z; scene.insertBefore(p, scene.firstChild); });
      [8, 22, 61, 88].forEach((x, i) => { const w = document.createElement("div"); w.className = "icf-weed"; w.style.left = `${x}%`; w.style.animationDelay = `${-i * 0.7}s`; water.appendChild(w); });
      if (!reduceMotion) for (let k = 0; k < 6; k++) { const b = document.createElement("div"); b.className = "icf-bub"; b.style.left = `${10 + Math.random() * 80}%`; b.style.bottom = "0"; b.style.animationDuration = `${3 + Math.random() * 3}s`; b.style.animationDelay = `${-Math.random() * 6}s`; water.appendChild(b); }
      const me = window.Mascot.el("var(--mez)");
      const rod = document.createElement("div"); rod.className = "icf-rod";
      meBox.append(me, rod);

      let fish = [];
      let step = 0, misses = 0, done = false, busy = false;
      let W = 0, H = 0, sky = 0, ih = 0, fw = 100, meX = 0;

      function layout() {
        W = scene.clientWidth; H = scene.clientHeight;
        sky = H * 0.27; ih = Math.max(18, H * 0.08);
        fw = Math.max(90, Math.min(W * 0.36, ((H - sky - ih) / (N + 0.2)) * 1.55, 230));   // each fish fills its lane
        scene.style.setProperty("--sky", `${sky}px`); scene.style.setProperty("--ih", `${ih}px`);
        scene.style.setProperty("--fw", `${fw}px`); scene.style.setProperty("--hw", `${Math.max(30, Math.min(fw * 0.4, 64))}px`);
        scene.style.setProperty("--mez", `${Math.max(50, Math.min(W * 0.16, sky * 0.9, 100))}px`);
        if (!meX) meX = W * 0.15;
        placeMe(meX);
      }
      const placeMe = (x) => { meBox.style.transform = `translate(${x}px, 0)`; };
      const laneY = (i) => sky + ih + (H - sky - ih) * ((i + 0.6) / (N + 0.2));

      function showCard(anim) {
        card.textContent = C.cardText;
        card.style.fontSize = C.cardText.length > 2 ? `${Math.max(22, Math.min(40, 170 / C.cardText.length))}px` : "";
        if (anim) { card.classList.remove("next"); void card.offsetWidth; card.classList.add("next"); }
      }
      function deal() {
        fish.forEach((f) => f.el.remove());
        const order = ctx.shuffle(C.row.slice());
        const cols = ctx.shuffle(COLS.slice());
        fish = order.map((o, i) => {
          const el = document.createElement("button");
          el.className = "icf-fish";
          el.style.setProperty("--fc", cols[i % cols.length]);
          el.setAttribute("aria-label", o.spoken);
          el.innerHTML = '<div class="flip"><div class="spikes"></div><div class="tail"></div><div class="bod"></div><div class="eye"><i></i></div><div class="mouth"></div></div><div class="plate"></div>';
          const plate = el.querySelector(".plate");
          plate.textContent = o.text;
          water.parentNode.insertBefore(el, ice);
          if (o.kind === "word") { // as big as fits its sign (sized in fish widths, so it still fits after a resize)
            plate.classList.add("word");
            plate.style.fontSize = `calc(var(--fw) * ${Math.min(0.34, 0.6 / window.Core.textW(o.text, plate))})`;
          }
          const f = { o, el, lane: i, x: W * (0.15 + Math.random() * 0.7), dir: Math.random() < 0.5 ? -1 : 1, v: (0.06 + Math.random() * 0.05) * speed, caught: false, gone: false };
          el.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(f); });
          return f;
        });
        place();
      }
      function place() {
        fish.forEach((f) => {
          if (f.caught) return;
          f.el.classList.toggle("turn", f.dir > 0);
          f.el.style.transform = `translate(${f.x}px, ${laneY(f.lane)}px)`;
        });
      }
      let last = 0;
      function swim(t) {
        if (done && !ctx.demo) return;
        const dt = last ? Math.min(50, t - last) : 16; last = t;
        fish.forEach((f) => {
          if (f.caught || f.gone) return;
          f.x += f.dir * f.v * dt;
          if (f.x < fw * 0.6) { f.x = fw * 0.6; f.dir = 1; }
          if (f.x > W - fw * 0.6) { f.x = W - fw * 0.6; f.dir = -1; }
        });
        place();
        ctx.raf(swim);
      }

      function tap(f) {
        if (done || busy || ctx.ended || f.caught || f.gone) return;
        busy = true; f.caught = true;
        ctx.pauseTimer(6000); // the clock stops while it plays out (until you can tap again)
        if (f.o.kind === "pic") ctx.say(f.o.spoken);
        const x = f.x, y = laneY(f.lane);
        // slide over to it
        const from = meX; meX = Math.max(W * 0.08, Math.min(W * 0.86, x - fw * 0.05));
        const ms = reduceMotion ? 0 : Math.min(450, 120 + Math.abs(meX - from) * 0.8);
        if (ms) meBox.animate([{ transform: `translate(${from}px, 0)` }, { transform: `translate(${meX}px, 0)` }], { duration: ms, easing: "ease-out" });
        placeMe(meX);
        sweep(500, 900, ms / 1000 || 0.1, "sine", 0.04);
        ctx.later(() => {
          // CHOP: a hole in the ice
          const hole = document.createElement("div");
          hole.className = "icf-hole new";
          hole.style.left = `${x}px`;
          ice.appendChild(hole);
          noise(0.12, "highpass", 2500, 3500, 0.45); tone(120, 0.06, "square", 0.1);
          window.Mascot.mood(me, "heave");
          // the line drops down to the fish
          const line = document.createElement("div");
          line.className = "icf-line";
          line.style.left = `${x}px`; line.style.top = `${sky}px`; line.style.height = `${y - sky}px`;
          scene.appendChild(line);
          if (!reduceMotion) line.animate([{ transform: "scaleY(0)" }, { transform: "scaleY(1)" }], { duration: 250 });
          ctx.later(() => yank(f, line, x, y), 300);
        }, ms + 60);
      }
      function yank(f, line, x, y) {
        tone(700, 0.05, "square", 0.08); sweep(300, 900, 0.3, "square", 0.05);
        if (f.o.right) {
          // up and out, onto the ice, into the bucket
          const bx = W * 0.96 - fw * 0.1, by = sky - 30;
          f.el.style.zIndex = 8;
          const path = [{ transform: `translate(${x}px, ${y}px)` }, { transform: `translate(${x}px, ${sky - H * 0.12}px) rotate(-20deg)`, offset: 0.45 }, { transform: `translate(${bx}px, ${by}px) rotate(200deg) scale(.4)` }];
          line.animate([{ height: `${y - sky}px` }, { height: "0px" }], { duration: 300, fill: "forwards" });
          if (!reduceMotion) f.el.animate(path, { duration: 750, easing: "ease-in-out", fill: "forwards" });
          ctx.later(() => {
            line.remove(); f.gone = true; f.el.style.visibility = "hidden";
            window.Mascot.mood(me, "cheer");
            tone(523, 0.1, "triangle", 0.1); tone(784, 0.12, "triangle", 0.1, 0.1);
            word(TEXT.yay[step % TEXT.yay.length], false);
            bucket.textContent += "🐟";
            ctx.confetti(fx, bx, by, { count: 30 });
            pips.querySelector(".hits").children[step].classList.add("on");
            step++;
            if (step >= NEED) { win(); return; }
            ctx.later(nextTarget, 500);
          }, 760);
        } else {
          // a pufferfish! up to the hole, puffs, squirts
          if (!reduceMotion) f.el.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: `translate(${x}px, ${sky + ih + fw * 0.35}px)` }], { duration: 280, fill: "forwards" });
          line.animate([{ height: `${y - sky}px` }, { height: `${ih + fw * 0.2}px` }], { duration: 280, fill: "forwards" });
          ctx.later(() => {
            f.el.classList.add("puff");
            sweep(200, 500, 0.25, "sawtooth", 0.08);
            ctx.later(() => squirt(f, line, x, y), 350);
          }, 300);
        }
      }
      function squirt(f, line, x, y) {
        noise(0.4, "bandpass", 1200, 2400, 0.4);
        const m = { x: meX, y: sky - H * 0.1 };
        for (let k = 0; k < 9 && !reduceMotion; k++) {
          const d = document.createElement("div"); d.className = "icf-drop";
          d.style.left = `${x}px`; d.style.top = `${sky}px`;
          fx.appendChild(d);
          d.animate([{ transform: "translate(0,0)" }, { transform: `translate(${(m.x - x) * 0.5 + (k - 4) * 6}px, ${-H * 0.18}px)` }, { transform: `translate(${m.x - x + (k - 4) * 8}px, ${m.y - sky + (k % 3) * 10}px)` }],
            { duration: 420, delay: k * 25, fill: "forwards" });
          ctx.later(() => d.remove(), 520 + k * 25);
        }
        ctx.later(() => {
          window.Mascot.mood(me, "sad");
          scene.classList.add("shake"); ctx.later(() => scene.classList.remove("shake"), 380);
          word(TEXT.squirt, true);
          sweep(400, 100, 0.3, "square", 0.08);
          misses++;
          pips.querySelector(".misses").children[misses - 1].classList.add("miss");
          // back down it goes
          line.remove();
          f.el.classList.remove("puff");
          f.el.getAnimations().forEach((a) => a.cancel());
          f.gone = true; f.el.classList.add("dim");
          if (!reduceMotion) f.el.animate([{ transform: `translate(${x}px, ${sky + ih + fw * 0.35}px)` }, { transform: `translate(${x}px, ${H + fw}px)` }], { duration: 500, easing: "ease-in", fill: "forwards" });
          if (misses >= MISSES) { done = true; ctx.lose(); ctx.later(showRight, 300); ctx.say(C.answer); return; }
          ctx.later(() => { window.Mascot.mood(me, null); busy = false; ctx.pauseTimer(0); }, 600);
        }, 450);
      }
      function nextTarget() {
        if (done) return;
        ctx.pauseTimer(BEAT_MS);
        C = S[step];
        showCard(true);
        window.Mascot.mood(me, null);
        tone(98, 0.08, "square", 0.1); tone(98, 0.08, "square", 0.1, 0.16);
        ctx.later(() => { if (!done) ctx.say(C.prompt); }, 150);
        deal();
        busy = false;
      }
      function win() {
        if (done) return;
        done = true;
        [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "triangle", 0.1, i * 0.08));
        ctx.later(() => word(TEXT.win, false), 500);
        ctx.confetti(fx, meX, sky - 40, { count: 90 });
        ctx.say(C.answer);
        ctx.win();
      }
      function showRight() { fish.forEach((f) => { if (f.o.right) { f.el.classList.add("right"); f.el.classList.remove("dim"); } else if (!f.gone) f.el.classList.add("dim"); }); }
      function word(text, bad) {
        const e = document.createElement("div");
        e.className = "icf-word" + (bad ? " bad" : "");
        e.textContent = text;
        fx.appendChild(e);
        ctx.later(() => e.remove(), 1000);
      }
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); if (!done) ctx.say(C.prompt); });
      ctx.onTimeout(() => { done = true; window.Mascot.mood(me, "sad"); showRight(); ctx.say(C.answer); });
      function onKey(e) {
        const i = parseInt(e.key, 10) - 1;
        const byLane = fish.slice().sort((a, b) => a.lane - b.lane);
        if (i >= 0 && i < byLane.length) { e.preventDefault(); tap(byLane[i]); }
      }
      document.addEventListener("keydown", onKey);

      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(scene);
      showCard(false);
      deal();
      ctx.raf(swim);
      ctx.say(C.prompt);
      ctx.reveal(card);
      // Tutorial: point at the card, then tap the right fish (it swims, so the finger follows it).
      ctx.tutorial(S.map((s) => s.target), async (f) => {
        await f.point(card, 800);
        for (let k = 0; k < NEED && !done; k++) {
          await f.until(() => !busy && step === k, 5000);
          if (k) await f.point(card, 500);
          const r = fish.find((x) => x.o.right);
          await f.tap(r.el);
          await f.until(() => step > k || done, 3000);
          await f.step();
        }
      });
      return () => { done = true; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
