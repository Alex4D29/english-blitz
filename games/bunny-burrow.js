// BUNNY BURROW — a bunny runs through underground tunnels to a carrot. At each junction there's a row
// of round burrow doors, each with a sign. Tap the right door: the bunny hops to it, the door swings
// open and the bunny dives in (whoosh) to the next junction. A wrong door has a grumpy mole behind it
// ("HEY!"): the bunny leaps back scared, the round is lost and the right door glows. Through the last
// door: a sunny carrot patch, and the bunny munches a big carrot. Carrot pips at the top show the
// progress. Content comes from ctx.choiceRows (ABC: half the rounds are capital → lowercase).
// 3 junctions, 4 from 1.5×; 4 doors from 2×.
(function () {
  const TEXT = {
    name: { en: "Bunny Burrow" },
    icon: "🐰",
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\"."] : ["👀", "Look at the card at the top."],
        ["🚪", "Tap the door with the same one. The bunny runs through!"],
        ["🥕", "Door by door, find the way to the carrot!"],
      ],
      tips: [
        "Tap the card to hear it again.",
        "A grumpy mole lives behind the wrong door! The right one glows.",
        "When the game speeds up, there are more doors to go through.",
      ],
    } }),
    instruction: { en: "FIND THE\nCARROT!" },
    hey: "HEY!",
    cardLabel: "Hear it again",
    doorLabel: (t) => `Open the door ${t}`,
  };

  // Down in the earth: grass and roots above, bones, a worm, a sleepy beetle and buried treasure (2026-12-28: plain brown)
  const EARTH = '<svg class="bn-view" viewBox="0 0 1000 540" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H1000 V30 Q960 52 920 30 T840 32 T760 30 T680 34 T600 30 T520 34 T440 30 T360 34 T280 30 T200 34 T120 30 T40 34 L0 30 Z" fill="#6cc04a" stroke="#111" stroke-width="4"/></svg>';
  const bit = (x, y, w, vb, art) => `<svg class="bn-bit" style="left:${x}%;top:${y}%;width:${w}%" viewBox="${vb}" stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${art}</svg>`;
  const BITS =
    bit(17, 4, 11, "0 0 140 90", '<path d="M70 0 Q60 30 30 44 Q14 54 8 80 M70 0 Q78 36 104 48 Q124 58 130 82 M70 0 Q70 40 66 84" fill="none" stroke-width="13"/><path d="M70 0 Q60 30 30 44 Q14 54 8 80 M70 0 Q78 36 104 48 Q124 58 130 82 M70 0 Q70 40 66 84" fill="none" stroke="#b98350" stroke-width="6"/>') +
    bit(70, 4, 10, "0 0 140 90", '<path d="M70 0 Q50 30 24 34 M70 0 Q74 40 52 84 M70 0 Q96 26 126 66" fill="none" stroke-width="13"/><path d="M70 0 Q50 30 24 34 M70 0 Q74 40 52 84 M70 0 Q96 26 126 66" fill="none" stroke="#b98350" stroke-width="6"/>') +
    bit(33, 17, 8, "0 0 110 50", '<path d="M26 18 H84 A12 12 0 1 1 98 27 A12 12 0 1 1 84 34 H26 A12 12 0 1 1 12 25 A12 12 0 1 1 26 18 Z" fill="#fff6e0"/>') +
    bit(57, 14, 9, "0 0 120 60", '<path d="M12 44 Q26 8 46 34 T84 30 Q96 16 102 22" fill="none" stroke-width="22"/><path d="M12 44 Q26 8 46 34 T84 30 Q96 16 102 22" fill="none" stroke="#ff9db5" stroke-width="14"/><circle cx="96" cy="14" r="8" fill="#fff"/><circle cx="110" cy="16" r="7" fill="#fff"/><circle cx="98" cy="15" r="3"/><circle cx="111" cy="17" r="2.6"/>') +
    bit(3, 24, 6, "0 0 80 70", '<path d="M10 36 L26 10 H56 L70 36 L40 64 Z" fill="#5ce0ff"/><path d="M10 36 H70 M26 10 L32 36 L40 64 L50 36 L56 10" fill="none" stroke-width="3"/>') +
    bit(90, 23, 6, "0 0 80 70", '<path d="M14 46 L6 56 M40 50 V62 M66 46 L74 56"/><ellipse cx="40" cy="34" rx="30" ry="22" fill="#e8173c"/><path d="M40 13 V55"/><circle cx="27" cy="30" r="5"/><circle cx="54" cy="30" r="5"/>') +
    bit(5, 87, 7, "0 0 110 50", '<path d="M26 18 H84 A12 12 0 1 1 98 27 A12 12 0 1 1 84 34 H26 A12 12 0 1 1 12 25 A12 12 0 1 1 26 18 Z" fill="#fff6e0"/>') +
    bit(87, 85, 8, "0 0 100 60", '<ellipse cx="34" cy="38" rx="28" ry="18" fill="#a99c93"/><ellipse cx="72" cy="42" rx="22" ry="14" fill="#c4b8ae"/>');

  const CSS = `
  .bn-view { position:absolute; left:0; top:0; width:100%; height:100%; pointer-events:none; }
  .bn-bit { position:absolute; pointer-events:none; overflow:visible; min-width:34px; }
  .bn-dirt.sunny .bn-bit, .bn-dirt.sunny .bn-view { display:none; }
  .bn { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:8px; padding-bottom:8px; }
  .bn-top { flex:none; display:flex; align-items:center; gap:12px; }
  .bn-card { min-width:84px; height:72px; padding:0 18px; border-radius:18px; font:inherit; font-size:2.6rem; line-height:1; background:#fff; color:#111;
    border:5px solid #111; box-shadow:0 6px 0 #111; display:flex; align-items:center; justify-content:center; gap:8px; cursor:pointer; touch-action:manipulation; }
  .bn-card .spk { font-size:1.3rem; opacity:.6; }
  .bn-pips { display:flex; gap:2px; font-size:1.5rem; }
  .bn-pip { filter:grayscale(1) opacity(.35); } .bn-pip.on { filter:none; }
  .bn-dirt { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:#7a4d29; background-image:radial-gradient(circle at 20% 30%, #8b5a2b 0 6px, transparent 7px), radial-gradient(circle at 70% 60%, #6b4222 0 5px, transparent 6px),
      radial-gradient(circle at 40% 80%, #8b5a2b 0 4px, transparent 5px); background-size:90px 80px; }
  .bn-dirt::before { content:""; position:absolute; left:0; right:0; top:58%; height:22%; background:#4a2d17; border-top:4px solid #111; border-bottom:4px solid #111; opacity:.6; }
  .bn-dirt.whoosh { animation:bn-whoosh .45s ease-in-out; }
  .bn-dirt.sunny { background:linear-gradient(180deg, #8fd3ff, #b8f0a0 60%, #6cc04a 60%); }
  .bn-dirt.sunny::before { display:none; }
  .bn-door { position:absolute; width:var(--dz); height:calc(var(--dz) * 1.1); transform:translate(-50%, -100%); padding:0; border:0; background:none; font:inherit;
    cursor:pointer; touch-action:manipulation; }
  .bn-hole { position:absolute; inset:0; background:#1a0f08; border:5px solid #111; border-radius:50% 50% 8px 8px; }
  .bn-leaf { position:absolute; inset:0; background:#c98a4b; border:5px solid #111; border-radius:50% 50% 8px 8px; transform-origin:0 50%; transition:transform .35s ease-in;
    background-image:repeating-linear-gradient(90deg, transparent 0 20px, rgba(0,0,0,.18) 20px 24px); display:flex; align-items:center; justify-content:center; }
  .bn-leaf::after { content:""; position:absolute; right:12%; top:78%; width:10px; height:10px; background:#ffd60a; border:2px solid #111; border-radius:50%; }
  .bn-sign { position:relative; min-width:70%; height:44%; padding:0 4px; background:#fff; border:4px solid #111; border-radius:10px; color:#111; display:flex;
    align-items:center; justify-content:center; font-size:calc(var(--dz) * .36); line-height:1; white-space:nowrap; }
  .bn-door.open .bn-leaf { transform:perspective(300px) rotateY(-75deg); }
  .bn-door.live .bn-leaf { box-shadow:0 0 0 4px rgba(255,255,255,.6); }
  .bn-door.right .bn-leaf { box-shadow:0 0 0 6px #fff, 0 0 0 11px #00b86b; animation:bn-wiggle .4s ease-in-out 3; }
  .bn-door.dim { opacity:.5; }
  .bn-mole { position:absolute; left:50%; bottom:6%; width:70%; height:70%; transform:translate(-50%, 30%) scale(.4); opacity:0; transition:transform .25s cubic-bezier(.2,1.8,.4,1), opacity .1s; }
  .bn-door.mole .bn-mole { transform:translate(-50%, 0) scale(1); opacity:1; }
  /* The mole: grumpy but silly. Big angry googly eyes under heavy brows, a big pink nose, a cross mouth with teeth. */
  .bn-mbody { position:absolute; inset:6% 2% 0; background:#5a5a68; border:4px solid #111; border-radius:50% 50% 40% 40%;
    background-image:radial-gradient(circle at 50% 78%, #8a8a98 0 26%, transparent 27%); }
  .bn-meye { position:absolute; top:20%; width:30%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; }
  .bn-meye.l { left:14%; } .bn-meye.r { right:14%; width:25%; top:23%; }
  .bn-meye::after { content:""; position:absolute; left:34%; top:42%; width:36%; aspect-ratio:1; background:#111; border-radius:50%; }
  .bn-mbrow { position:absolute; top:14%; width:34%; height:10%; background:#111; border-radius:99px; z-index:1; }
  .bn-mbrow.l { left:10%; transform:rotate(24deg); } .bn-mbrow.r { right:10%; transform:rotate(-24deg); }
  .bn-mnose { position:absolute; left:50%; top:46%; width:30%; height:22%; margin-left:-15%; background:#ff7aa2; border:3px solid #111; border-radius:50%; z-index:1; }
  .bn-mmouth { position:absolute; left:28%; right:28%; top:70%; height:16%; background:#5a0f1c; border:3px solid #111; border-radius:999px 999px 6px 6px; overflow:hidden; }
  .bn-mmouth::before { content:""; position:absolute; left:18%; right:18%; bottom:0; height:45%; background:repeating-linear-gradient(90deg, #fff 0 44%, #111 44% 56%, #fff 56% 100%); }
  .bn-hey { position:absolute; left:50%; bottom:100%; transform:translate(-50%, -6px) rotate(-6deg); padding:2px 10px; background:#fff; border:4px solid #111; border-radius:99px;
    font-size:1.3rem; white-space:nowrap; color:#e8173c; box-shadow:0 3px 0 #111; }

  /* The bunny: big and silly, like the train. One ear up, one flopped over (and waggling), big mismatched
     googly eyes, pink cheeks, a big grin with two buck teeth, little paws. --bz is its width. */
  .bn-bunny { position:absolute; left:0; top:0; width:var(--bz); height:calc(var(--bz) * 1.3); margin:calc(var(--bz) * -1.3) 0 0 calc(var(--bz) * -.5); z-index:4;
    pointer-events:none; will-change:transform; filter:drop-shadow(0 5px 0 rgba(0,0,0,.25)); }
  .bn-ear { position:absolute; top:0; width:24%; height:50%; background:#fff; border:4px solid #111; border-radius:50% 50% 45% 45%; transform-origin:50% 100%; }
  .bn-ear::after { content:""; position:absolute; inset:14% 24% 18%; background:#ffb3c7; border-radius:50%; }
  .bn-ear.l { left:18%; transform:rotate(-12deg); }
  .bn-ear.r { right:16%; top:10%; transform:rotate(58deg); animation:bn-flop 1.3s ease-in-out infinite; }
  .bn-bbody { position:absolute; left:4%; right:4%; top:34%; bottom:0; background:#fff; border:4px solid #111; border-radius:48% 48% 42% 42%;
    background-image:radial-gradient(ellipse at 50% 92%, #ffe8d1 0 30%, transparent 31%); }
  .bn-beye { position:absolute; top:12%; width:34%; aspect-ratio:1; background:#fff; border:4px solid #111; border-radius:50%; z-index:1; }
  .bn-beye.l { left:9%; } .bn-beye.r { right:11%; width:27%; top:17%; }
  .bn-beye i { position:absolute; left:28%; top:30%; width:48%; aspect-ratio:1; background:#111; border-radius:50%; animation:bn-goggle 1.1s ease-in-out infinite; }
  .bn-beye.r i { animation-delay:-.45s; }
  .bn-cheek { position:absolute; top:46%; width:16%; height:10%; background:#ff8fab; border-radius:50%; opacity:.8; }
  .bn-cheek.l { left:6%; } .bn-cheek.r { right:6%; }
  .bn-bnose { position:absolute; left:50%; top:44%; width:16%; height:10%; margin-left:-8%; background:#ff7aa2; border:3px solid #111; border-radius:50%; z-index:2; }
  .bn-bmouth { position:absolute; left:26%; right:26%; top:54%; height:22%; background:#6b1020; border:3px solid #111; border-radius:4px 4px 999px 999px; overflow:hidden; }
  .bn-bmouth::before { content:""; position:absolute; left:26%; right:26%; top:0; height:48%; background:linear-gradient(90deg, #fff 0 46%, #111 46% 54%, #fff 54%);
    border:2px solid #111; border-top:0; border-radius:0 0 4px 4px; }   /* two buck teeth */
  .bn-bmouth::after { content:""; position:absolute; left:28%; right:28%; bottom:-22%; height:50%; background:#ff6f91; border-radius:50%; }
  .bn-paw { position:absolute; bottom:-3%; width:22%; height:14%; background:#fff; border:4px solid #111; border-radius:50%; }
  .bn-paw.l { left:12%; } .bn-paw.r { right:12%; }
  .bn-bunny.scared .bn-ear.l, .bn-bunny.scared .bn-ear.r { transform:rotate(0) scaleY(1.15); animation:none; }
  .bn-bunny.scared .bn-ear.r { top:0; }
  .bn-bunny.scared .bn-beye i { width:22%; left:39%; top:39%; animation:none; }
  .bn-bunny.scared .bn-bmouth { left:40%; right:40%; height:14%; top:58%; border-radius:50%; }
  .bn-bunny.scared .bn-bmouth::before, .bn-bunny.scared .bn-bmouth::after { display:none; }
  .bn-bunny.happy { animation:bn-hop .35s cubic-bezier(.2,1.6,.4,1) 4; }
  .bn-carrot { position:absolute; left:50%; top:30%; font-size:var(--cz); line-height:1; transform:translate(-50%, -50%) rotate(30deg); }
  .bn-carrot.eat { animation:bn-eat .9s steps(3) forwards; }
  .bn-fx { position:absolute; inset:0; pointer-events:none; overflow:visible; z-index:6; }
  /* Boss Battle showdown: the boss is down here too, pacing about and choosing doors */
  .bn-boss { position:absolute; left:0; top:0; z-index:4; pointer-events:none; will-change:transform; }
  .bn-boss .bx-boss { margin:calc(var(--bbs) * -1) 0 0 calc(var(--bbs) * -.5); transition:opacity .2s, transform .25s; }
  .bn-boss.in .bx-boss { opacity:0; transform:scale(.4) translateY(-30%); }

  @keyframes bn-whoosh { 50% { filter:brightness(0); transform:scale(1.08); } }
  @keyframes bn-wiggle { 25% { rotate:-6deg; } 75% { rotate:6deg; } }
  @keyframes bn-hop { 50% { translate:0 -14%; } }
  @keyframes bn-goggle { 0%, 100% { transform:translate(-16%, 0); } 50% { transform:translate(16%, -12%); } }
  @keyframes bn-flop { 0%, 100% { transform:rotate(58deg); } 50% { transform:rotate(70deg); } }
  @keyframes bn-eat { to { clip-path:inset(0 0 0 100%); } }
  @media (prefers-reduced-motion: reduce) { .bn-dirt.whoosh, .bn-door.right .bn-leaf, .bn-bunny.happy, .bn-beye i, .bn-ear.r { animation:none !important; } }`;

  function injectCss() {
    if (document.getElementById("bn-css")) return;
    const style = document.createElement("style");
    style.id = "bn-css";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  registerMicrogame({
    id: "bunny-burrow",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 10000,
    input: "tap",
    tutorial: true, // has a ctx.tutorial script
    bossRival: true, // Boss Battle showdown: the boss paces about choosing doors

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const R = speed >= 1.5 ? 4 : 3, N = speed >= 2 ? 4 : 3;
      const { tone, sweep, noise } = ctx.sfx;
      const C = ctx.choiceRows(R, N, { lowercase: true });

      const wrap = document.createElement("div");
      wrap.className = "bn";
      const top = document.createElement("div");
      top.className = "bn-top";
      const card = document.createElement("button");
      card.className = "bn-card";
      card.setAttribute("aria-label", TEXT.cardLabel);
      card.innerHTML = '<span class="ct"></span>';
      card.firstChild.textContent = C.cardText;
      if (ctx.canSpeak && !C.listen) card.insertAdjacentHTML("beforeend", '<span class="spk">🔊</span>');
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); replay(); });
      const pips = document.createElement("div");
      pips.className = "bn-pips";
      pips.innerHTML = '<span class="bn-pip">🥕</span>'.repeat(R);
      top.append(card, pips);
      const dirt = document.createElement("div");
      dirt.className = "bn-dirt";
      dirt.innerHTML = EARTH + BITS + '<div class="bn-fx"></div>';
      const fx = dirt.firstChild;
      const bunny = document.createElement("div");
      bunny.className = "bn-bunny";
      bunny.innerHTML = '<div class="bn-ear l"></div><div class="bn-ear r"></div><div class="bn-bbody">' +
        '<div class="bn-beye l"><i></i></div><div class="bn-beye r"><i></i></div><div class="bn-cheek l"></div><div class="bn-cheek r"></div>' +
        '<div class="bn-bnose"></div><div class="bn-bmouth"></div><div class="bn-paw l"></div><div class="bn-paw r"></div></div>';
      dirt.appendChild(bunny);

      // Boss Battle showdown: the boss is down here too, pacing about between the doors and scratching its
      // head (it never stops under a door, so it never gives one away); at time up it runs through the right one.
      const rv = window.Boss && Boss.rival(ctx);
      let boss = null, bossX = 0;
      if (rv) {
        boss = document.createElement("div");
        boss.className = "bn-boss";
        boss.appendChild(rv.el("var(--bbs)"));
        dirt.appendChild(boss);
      }
      function setBoss(x, y, ms) {
        bossX = x;
        boss.style.transition = ms ? `transform ${ms}ms cubic-bezier(.3,.7,.4,1)` : "";
        boss.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      }
      wrap.append(top, dirt);
      ctx.root.appendChild(wrap);

      let W = 0, H = 0, dz = 80, doorY = 0, homeY = 0;
      function measure() {
        W = dirt.clientWidth; H = dirt.clientHeight;
        dz = Math.max(56, Math.min((W - 20) / N - 14, H * 0.34, 170));
        dirt.style.setProperty("--dz", `${dz}px`);
        dirt.style.setProperty("--bz", `${Math.max(60, Math.min(dz * 0.95, H * 0.31, 160))}px`); // big, like the train
        dirt.style.setProperty("--cz", `${Math.min(W * 0.4, H * 0.4, 170)}px`);
        doorY = H * 0.58; homeY = H - 12;
        if (rv) dirt.style.setProperty("--bbs", `${Math.max(56, Math.min(dz * 0.9, H * 0.28, 110))}px`);
      }
      measure();
      let pos = { x: 0, y: 0 };
      function setBunny(x, y, ms) {
        pos = { x, y };
        bunny.style.transition = ms ? `transform ${ms}ms cubic-bezier(.3,.7,.4,1)` : "";
        bunny.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      }

      let step = 0, done = false, busy = false, doors = [];
      function buildDoors(r) {
        doors.forEach((d) => d.el.remove());
        doors = C.rows[r].map((item, i) => {
          const b = document.createElement("button");
          b.className = "bn-door live";
          b.style.left = `${(W / N) * (i + 0.5)}px`;
          b.style.top = `${doorY}px`;
          b.setAttribute("aria-label", TEXT.doorLabel(item.spoken));
          b.innerHTML = '<div class="bn-hole"></div><div class="bn-mole"><div class="bn-mbody"></div><div class="bn-meye l"></div><div class="bn-meye r"></div><div class="bn-mbrow l"></div><div class="bn-mbrow r"></div><div class="bn-mnose"></div><div class="bn-mmouth"></div></div>' +
            '<div class="bn-leaf"><div class="bn-sign"></div></div>';
          const s = b.querySelector(".bn-sign");
          s.textContent = item.text;
          if (item.kind === "word") s.style.fontSize = `${Math.min(dz * 0.3, (dz * 0.66) / (item.text.length * 0.6))}px`;
          b.addEventListener("pointerdown", (e) => { e.preventDefault(); choose(i); });
          b.addEventListener("click", (e) => { if (e.detail === 0) choose(i); });
          dirt.insertBefore(b, bunny);
          return { el: b, item, x: (W / N) * (i + 0.5) };
        });
      }

      function choose(i) {
        if (done || busy || ctx.ended) return;
        busy = true; ctx.pauseTimer(6000);
        const d = doors[i];
        doors.forEach((x) => x.el.classList.remove("live"));
        sweep(400, 700, 0.12, "square", 0.06); // hop
        setBunny(d.x, doorY + dz * 0.15, reduceMotion ? 0 : 300);
        ctx.later(() => {
          d.el.classList.add("open");
          noise(0.15, "bandpass", 500, 900, 0.3); // creak
          if (d.item.right) ctx.later(() => through(d), 280);
          else ctx.later(() => mole(d), 200);
        }, reduceMotion ? 10 : 320);
      }

      function through(d) {
        if (d.item.kind === "pic") ctx.say(d.item.spoken);
        pips.children[step].classList.add("on");
        sweep(900, 200, 0.35, "sine", 0.1); // whoosh down the hole
        bunny.style.opacity = "0";
        step++;
        dirt.classList.remove("whoosh"); void dirt.offsetWidth; dirt.classList.add("whoosh");
        ctx.later(() => {
          bunny.style.opacity = "";
          setBunny(W / 2, homeY, 0);
          if (step >= R) { win(); return; }
          buildDoors(step);
          busy = false; ctx.pauseTimer(0);
        }, reduceMotion ? 10 : 230);
      }

      function win() {
        done = true;
        ctx.win();
        doors.forEach((x) => x.el.remove());
        dirt.classList.add("sunny");
        const c = document.createElement("div");
        c.className = "bn-carrot";
        c.textContent = "🥕";
        dirt.insertBefore(c, bunny);
        setBunny(W / 2, H * 0.62, reduceMotion ? 0 : 300);
        bunny.classList.add("happy");
        ctx.later(() => c.classList.add("eat"), 350);
        [0.35, 0.65, 0.95].forEach((t) => noise(0.08, "bandpass", 1000, 1500, 0.3, t)); // crunch crunch crunch
        ctx.later(() => ctx.confetti(fx, W / 2, H * 0.3), 300);
        ctx.say(C.answer);
      }

      function mole(d) {
        done = true;
        ctx.lose();
        d.el.classList.add("mole");
        const h = document.createElement("div");
        h.className = "bn-hey";
        h.textContent = TEXT.hey;
        d.el.querySelector(".bn-mole").appendChild(h);
        sweep(300, 180, 0.25, "sawtooth", 0.12); // grumpy
        bunny.classList.add("scared");
        sweep(900, 1600, 0.15, "sine", 0.08, 0.1); // eek
        setBunny(d.x, homeY, reduceMotion ? 0 : 300);
        ctx.later(() => { showRight(); ctx.say(C.answer); }, 500);
      }
      function showRight() { doors.forEach((x) => { if (!x.el.classList.contains("mole")) x.el.classList.add(x.item.right ? "right" : "dim"); x.el.classList.remove("live"); }); }
      function replay() { if (!done) ctx.say(C.prompt); }

      ctx.onTimeout(() => { done = true; bunny.classList.add("scared"); showRight(); ctx.say(C.answer); });
      function onKey(e) {
        const i = parseInt(e.key, 10) - 1;
        if (i >= 0 && i < N) { e.preventDefault(); choose(i); }
        else if (e.key === " ") { e.preventDefault(); replay(); }
      }
      document.addEventListener("keydown", onKey);

      buildDoors(0);
      setBunny(W / 2, homeY, 0);
      if (rv) {
        const bz = Math.max(56, Math.min(dz * 0.9, H * 0.28, 110));
        setBoss(Math.min(W - bz * 0.55, W / 2 + bz * 1.1), homeY, 0);
        // Pacing: from gap to gap between the doors (or the sides), never under one.
        rv.tries(4, () => {
          if (done) return;
          const spots = [...Array(N + 1)].map((_, k) => Math.max(bz * 0.55, Math.min(W - bz * 0.55, (W / N) * k))).filter((x) => Math.abs(x - bossX) > 10 && Math.abs(x - pos.x) > bz * 0.6);
          setBoss(ctx.pick(spots.length ? spots : [bossX]), homeY, 450);
          ctx.later(() => { if (!done) rv.bubble(ctx.pick(["🤔", "HMM…", "❓"])); }, 450);
          tone(300, 0.05, "square", 0.04);
        });
        // Time's up: it runs through the right door.
        rv.onTimeUp(() => {
          const d = doors.find((o) => o.item.right);
          if (!d) return;
          setBoss(d.x, doorY + dz * 0.15, 300);
          ctx.later(() => {
            d.el.classList.add("open");
            noise(0.15, "bandpass", 500, 900, 0.3);
            rv.bubble(window.Boss.TEXT.done, 900);
            ctx.later(() => { boss.classList.add("in"); sweep(900, 200, 0.35, "sine", 0.08); }, 650); // …and in it goes
          }, 320);
        });
      }
      ctx.say(C.prompt);
      // Show the target big in the middle for a moment before play starts (ctx.reveal).
      ctx.reveal(card);

      // Tutorial: point at the card, then at each step tap the right one once the game is ready for it.
      ctx.tutorial(C.target, async (f) => {
        await f.point(card);
        for (let r = 0; r < R; r++) {
          await f.until(() => !busy && step === r && doors.length && C.rows[r].includes(doors[0].item) && doors[0].el.isConnected, 5000);
          await f.tap(() => doors.find((o) => o.item.right).el);
          await f.step();
        }
      });
      return () => { done = true; document.removeEventListener("keydown", onKey); };
    },
  });
})();
