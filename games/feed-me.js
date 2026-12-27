// FEED ME! — a hungry picture (🍎 with crazy eyes and a big mouth) wants its
// letter. The voice only says the word ("apple"), so the player has to work
// out the first letter and drag the A into the apple's mouth.
// Word lists work the same way: 🐱 says "cat" and wants "cat".
//
// Drop the right tile in the mouth: CHOMP, yum. Drop a wrong one: it gets spat
// out. Dropping anywhere else just springs the tile back (no penalty).
// Tapping a tile without dragging wiggles it and the mouth says "AHH" as a hint.
// Tapping the creature repeats the voice prompt.
// Three guests at a dinner table (2026-12-27: one was over after a single drag): each one is a new picture,
// gets fat when it's fed, and stays at the table while the next one pops up. The first wrong tile only costs
// a ✕ (that tile is gone), the second loses. The clock stops while you can't drag.
// Faster speeds add a 4th tile, then the creature starts swaying side to side.
(function () {
  const TEXT = {
    name: { en: "Feed Me" },
    icon: "😋",
    // Practice mode's "How to play" card: steps (icon + sentence) and tips.
    howTo: (list) => ({ en: {
      steps: [
        ["👂", "A hungry picture says its name, like \"apple\"."],
        ["🔤", list.type === "phonics" ? "Which letter does it start with? Apple starts with A!" : "Find the word that matches the picture."],
        ["👆", "Drag that plate into its mouth. Yum! Feed 3 guests."],
      ],
      tips: [
        "Tap the picture to hear it again.",
        "Feed it the wrong plate and it spits it out. Two of those and you lose.",
        "Dropping a plate somewhere else is OK. It just bounces back.",
        "When the game speeds up, there are more plates and the picture sways.",
      ],
    } }),
    instruction: { en: "FEED ME!" },
    answer: (spoken, word) => (word ? `${spoken} for ${word}` : spoken), // said after a miss
    yum: "Yummy!",
    yuck: "Yuck!",
    creatureLabel: (word) => `Hungry ${word}. Tap to hear it again.`,
    tileLabel: (spoken) => `Feed ${spoken}`,
  };

  const ROUNDS = 3, MISSES = 2;
  const DINER = '<svg class="fm-room" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="1000" height="600" fill="#ffb3a0"/>' +
    '<g fill="#ff9d87">' + [...Array(13)].map((_, i) => `<rect x="${i * 80}" width="40" height="600"/>`).join("") + '</g>' +
    '<g stroke="#111" stroke-width="6" stroke-linejoin="round"><rect x="60" y="90" width="150" height="170" fill="#7d5cff"/><rect x="78" y="108" width="114" height="134" fill="#fff3c4"/>' +
    '<rect x="790" y="90" width="150" height="170" fill="#00a88f"/><rect x="808" y="108" width="114" height="134" fill="#d6f5ff"/>' +
    '<path d="M500 0 V40 M400 78 Q500 -8 600 78 Z" fill="#ffd400"/></g>' +
    '<g stroke="#111" stroke-width="5"><circle cx="135" cy="170" r="36" fill="#ff8a00"/><circle cx="122" cy="160" r="11" fill="#fff"/><circle cx="148" cy="161" r="9" fill="#fff"/><path d="M118 186 q17 14 34 0" fill="none"/>' +
    '<rect x="832" y="140" width="66" height="66" rx="16" fill="#ff4fb3"/><circle cx="851" cy="163" r="10" fill="#fff"/><circle cx="878" cy="163" r="12" fill="#fff"/><path d="M850 188 h32" /></g>' +
    '<g><circle cx="125" cy="162" r="4"/><circle cx="146" cy="163" r="4"/><circle cx="853" cy="165" r="4"/><circle cx="876" cy="165" r="5"/></g></svg>';
  const TILE_COLORS = ["#ff2e3b", "#1e6bff", "#1fd65f", "#b04dff", "#ff8a00"];

  const CSS = `
  .fm { position:absolute; inset:0; display:flex; flex-direction:column; border:5px solid #111; border-radius:18px; box-sizing:border-box; overflow:hidden; }
  .fm-room { position:absolute; inset:0; width:100%; height:100%; }
  .fm-pips { position:absolute; left:10px; top:10px; z-index:4; display:flex; flex-direction:column; gap:5px; }
  .fm-pips div { display:flex; gap:5px; }
  .fm-pip { width:32px; height:32px; box-sizing:border-box; border:3px dashed rgba(0,0,0,.45); border-radius:50%; background:rgba(255,255,255,.6); display:flex; align-items:center; justify-content:center; font-size:18px; line-height:1; color:#fff; }
  .fm-pip.on { background:#ffe14d; border:3px solid #111; } .fm-pip.miss { background:#e8173c; border:3px solid #111; }
  /* guests who've eaten: fat, sleepy and happy, one on each side */
  .fm-guest { position:absolute; bottom:-3%; z-index:1; width:min(23cqw, 42cqh); height:min(23cqw, 42cqh); font-size:min(23cqw, 42cqh); animation:fm-seat .45s cubic-bezier(.2,1.6,.4,1) both; }
  .fm-guest.g0 { left:3cqw; } .fm-guest.g1 { right:3cqw; }
  .fm-guest .fm-body { transform:scale(1.22, 1); }
  .fm-guest .fm-mouth { animation:none; transform:scale(.8, .5); }
  .fm-guest .fm-emoji { animation-duration:1.4s; }
  .fm-area { z-index:1; }
  .fm.fat .fm-creature:not(.leave) { scale:1.16 1.04; transition:scale .3s cubic-bezier(.2,1.8,.4,1); }
  .fm-creature.leave { transition:transform .25s ease-in; transform:translateY(130%); }
  .fm-creature.pop { animation:fm-seat .45s cubic-bezier(.2,1.6,.4,1) both; }
  .fm-tile.spat { visibility:hidden; }
  .fm-tile.in { animation:fm-deal .35s cubic-bezier(.2,1.6,.4,1) both; }
  .fm-burp { position:absolute; left:50%; top:8%; z-index:7; font-size:clamp(2.2rem, 9vmin, 4.4rem); line-height:1; color:#9be22d; -webkit-text-stroke:7px #111; paint-order:stroke fill; pointer-events:none; animation:fm-burp 1.1s ease-out both; }
  @keyframes fm-seat { from { transform:translateY(120%); } }
  @keyframes fm-deal { from { translate:0 140%; } }
  @keyframes fm-burp { 0% { transform:translateX(-50%) scale(.2) rotate(-10deg); } 30%, 80% { transform:translateX(-50%) scale(1) rotate(-5deg); opacity:1; } 100% { transform:translateX(-50%) scale(1.2); opacity:0; } }
  .fm-area { position:relative; flex:1; min-height:0; display:flex; align-items:center; justify-content:center; container-type:size; }
  .fm-creature { --s:min(80vw, 40vh); position:relative; width:var(--s); height:var(--s); font-size:var(--s); cursor:pointer; touch-action:manipulation; }
  @supports (width:1cqw) { .fm-creature { --s:min(70cqw, 84cqh); } }
  .fm-body { position:absolute; inset:0; }
  .fm.sway .fm-body { animation:fm-sway var(--fm-sway, 1.6s) ease-in-out infinite alternate; }
  .fm-emoji { position:absolute; inset:0; display:flex; align-items:center; justify-content:center;
    font-size:.82em; line-height:1; filter:drop-shadow(0 .03em 0 #111); animation:fm-breathe .6s ease-in-out infinite alternate; }

  .fm-eye { position:absolute; background:#fff; border:.018em solid #111; border-radius:50%;
    box-shadow:0 .012em 0 #111; overflow:hidden; transition:transform .15s; }
  .fm-eye.l { left:21%; top:24%; width:.25em; height:.25em; }
  .fm-eye.r { left:55%; top:28%; width:.19em; height:.19em; }
  .fm-look { position:absolute; inset:0; transition:transform .08s linear; }
  .fm-pupil { position:absolute; left:50%; top:50%; width:46%; height:46%; margin:-23% 0 0 -23%;
    background:#111; border-radius:50%; animation:fm-crazy .9s ease-in-out infinite; }
  .fm-pupil::after { content:""; position:absolute; left:20%; top:18%; width:30%; height:30%; background:#fff; border-radius:50%; }
  .fm-eye.r .fm-pupil { animation-duration:.55s; animation-direction:reverse; }

  .fm-mouth { position:absolute; left:28%; top:58%; width:.44em; height:.26em; background:#3a0010;
    border:.02em solid #111; border-radius:30% 30% 50% 50% / 25% 25% 75% 75%; overflow:hidden;
    box-shadow:0 .014em 0 #111; transform-origin:50% 20%; animation:fm-gnash .5s ease-in-out infinite alternate; }
  .fm-teeth { position:absolute; left:6%; right:6%; top:-2%; height:28%; background:#fff;
    clip-path:polygon(0 0,100% 0,100% 30%,91% 100%,82% 30%,73% 100%,64% 30%,55% 100%,46% 30%,37% 100%,28% 30%,19% 100%,10% 30%,0 100%); }
  .fm-tongue { position:absolute; left:22%; right:22%; bottom:-20%; height:55%; background:#ff5c8a; border-radius:50% 50% 0 0;
    border:.012em solid #111; }

  .fm.near .fm-mouth { animation:none; transform:scale(1.25, 1.35); }
  .fm.near .fm-eye { transform:scale(1.2); }
  .fm.chomp .fm-mouth { animation:fm-chomp .45s ease-in-out; }
  /* full up: happy closed eyes (^ ^) */
  .fm.happy .fm-eye, .fm-guest .fm-eye { height:.13em; margin-top:.05em; background:none; border-color:#111 transparent transparent; border-width:.04em .02em 0; box-shadow:none; }
  .fm.happy .fm-look, .fm-guest .fm-look { display:none; }
  .fm.happy .fm-emoji { animation:fm-bounce .5s cubic-bezier(.2,1.8,.4,1) 2; }
  .fm.sick .fm-emoji { filter:drop-shadow(0 .03em 0 #111) hue-rotate(80deg) saturate(1.6); }
  .fm.sick .fm-look { animation:fm-spin .5s linear infinite; transform:translate(22%, 0); }
  .fm.sick .fm-pupil, .fm.happy .fm-pupil { animation:none; }
  .fm.shake .fm-area { animation:fm-shake .4s linear; }
  .fm.ahh .fm-mouth { animation:fm-ahh .5s ease-in-out; }

  .fm-tray { flex:none; position:relative; z-index:2; display:flex; justify-content:center; gap:14px; padding:12px 0 14px; border-top:6px solid #111;
    background:repeating-conic-gradient(#fff 0 25%, #ff6b6b 0 50%) 0 0 / 44px 44px; /* the tablecloth */
    --t:clamp(72px, min(26vw, 19vh), 150px); }
  .fm-tray.n4 { --t:clamp(62px, min(20vw, 18vh), 140px); gap:10px; }
  .fm-tile { position:relative; width:var(--t); height:var(--t); padding:0; font:inherit; cursor:grab;
    background:#fff; border:5px solid #111; border-radius:50%; box-shadow:inset 0 0 0 5px #fff, inset 0 0 0 9px currentColor, 0 6px 0 #111;
    font-size:calc(var(--t) * .62); line-height:1; display:flex; align-items:center; justify-content:center;
    -webkit-text-stroke:2px #111; paint-order:stroke fill; touch-action:none; }
  .fm-tile.word { font-size:calc(var(--t) * .34); }
  .fm-tile.lifted { z-index:5; cursor:grabbing; box-shadow:inset 0 0 0 5px #fff, inset 0 0 0 9px currentColor, 0 14px 0 rgba(0,0,0,.35); }
  .fm-tile.wiggle { animation:fm-wiggle .4s ease-in-out; }
  .fm-tile.answer { background:#1fd65f; animation:fm-pulse .3s ease-in-out 4; }
  .fm-tile:disabled { cursor:default; }
  .fm-crumb { position:absolute; width:12px; height:12px; border:2px solid #111; border-radius:3px; pointer-events:none; z-index:6; }

  @keyframes fm-breathe { to { transform:scale(1.04, .97); } }
  @keyframes fm-crazy  { 0% { transform:translate(-18%, -10%); } 33% { transform:translate(20%, 14%); } 66% { transform:translate(-8%, 22%); } 100% { transform:translate(-18%, -10%); } }
  @keyframes fm-gnash  { from { transform:scale(1, .55); } to { transform:scale(1.05, 1); } }
  @keyframes fm-chomp  { 0%,50%,100% { transform:scale(1.1, 1.2); } 25%,75% { transform:scale(1.1, .08); } }
  @keyframes fm-ahh    { 50% { transform:scale(1.3, 1.4); } }
  @keyframes fm-bounce { 40% { transform:translateY(-12%) scale(1.1); } }
  @keyframes fm-spin   { from { transform:rotate(0) translate(22%, 0); } to { transform:rotate(360deg) translate(22%, 0); } }
  @keyframes fm-sway   { from { transform:translateX(-22%) rotate(-6deg); } to { transform:translateX(22%) rotate(6deg); } }
  @keyframes fm-shake  { 20%,60% { transform:translate(-10px, 4px); } 40%,80% { transform:translate(10px, -4px); } }
  @keyframes fm-wiggle { 25% { transform:rotate(-12deg); } 75% { transform:rotate(12deg); } }
  @keyframes fm-pulse  { 50% { transform:scale(1.12); } }
  @media (prefers-reduced-motion: reduce) {
    .fm-guest, .fm-creature.pop, .fm-tile.in, .fm-burp, .fm-emoji, .fm-pupil, .fm-mouth, .fm.sway .fm-body, .fm.sick .fm-look, .fm.shake .fm-area { animation:none !important; }
  }`;

  function injectCss() {
    if (document.getElementById("fm-css")) return;
    const style = document.createElement("style");
    style.id = "fm-css";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  // ---------- Baby Boss's dinner (the teacher's idea: after its milk it wants baby food) ----------
  // Baby Boss sits in a high chair with its mouth wide open (wailing). The target is on its bib; spoons of
  // baby food at the bottom hold the options. Drag the right spoon into its mouth (or tap it): NOM NOM!, it
  // cheers up for a moment, then the beat (the clock stops), the bib flips to a new target and new spoons come.
  // Wrong food: PTOO! it spits it out and wriggles and cries (a ✕); 3 of those lose. 3 spoonfuls win (BURP!).
  // Works with every list type (`bossContentTypes`), unlike Feed Me itself.
  const BTEXT = { nom: ["NOM NOM!", "YUM!", "MMM!"], ptoo: "PTOO!", burp: "BURP!", waah: "WAAAH!" };
  const FOODS = ["#ffb347", "#9be07a", "#ff8fa3", "#ffe066", "#c8a2ff"]; // carrot, peas, berry, banana, plum purées
  const BCSS = `
  .fb { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding-bottom:8px; }
  .fb-pips { flex:none; display:flex; gap:14px; align-items:center; min-height:30px; }
  .fb-row { display:flex; gap:5px; }
  .fb-pip { width:24px; height:24px; border:3px solid #111; border-radius:50%; background:#fff; display:flex; align-items:center; justify-content:center; font-size:13px; line-height:1; }
  .fb-pip.on { background:#ffd400; } .fb-pip.on::after { content:"🥄"; }
  .fb-pip.miss { background:#444; } .fb-pip.miss::after { content:"✕"; color:#fff; font-weight:900; }
  .fb-room { position:relative; flex:1; min-height:0; width:100%; max-width:560px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:linear-gradient(180deg, transparent 72%, #c98a4b 72%), repeating-linear-gradient(90deg, #ffd6e8 0 30px, #ffe6f1 30px 60px); touch-action:none; }
  .fb-chair { position:absolute; left:0; top:0; z-index:2; pointer-events:none; }
  .fb-chair .bx-boss { position:relative; }
  .fb-tray { position:absolute; left:-12%; right:-12%; top:84%; height:13%; background:#7ec8ff; border:5px solid #111; border-radius:12px; z-index:3; }
  /* The target, on Baby's bib */
  .fb-bib { position:absolute; left:50%; top:76%; transform:translate(-50%, -50%); min-width:28%; padding:2px 8px; z-index:4; background:#fff; color:#111; border:4px solid #111;
    border-radius:10px 10px 40% 40%; box-shadow:0 0 0 4px #ff9ccf; font-size:calc(var(--bz) * .15); line-height:1.15; text-align:center; white-space:nowrap; pointer-events:auto; cursor:pointer; }
  .fb-bib.next { animation:fb-next .45s cubic-bezier(.2,1.8,.4,1); }
  /* Spoons of baby food: a silver spoon, a dollop of purée, the option on a label */
  .fb-spoon { position:absolute; left:0; top:0; width:var(--sw); height:calc(var(--sw) * 1.5); margin:calc(var(--sw) * -.75) 0 0 calc(var(--sw) * -.5); z-index:5; padding:0; border:0;
    background:none; font:inherit; cursor:grab; touch-action:none; }
  .fb-spoon.in { animation:fb-in .3s cubic-bezier(.2,1.6,.4,1) both; }
  .fb-handle { position:absolute; left:42%; width:16%; top:52%; bottom:0; background:linear-gradient(90deg, #e8edf2, #aab4be); border:4px solid #111; border-radius:99px; }
  .fb-bowl { position:absolute; left:4%; right:4%; top:0; height:58%; background:linear-gradient(135deg, #f4f7fa, #b9c4ce); border:4px solid #111; border-radius:50%; }
  .fb-food { position:absolute; left:12%; right:12%; top:8%; height:42%; background:var(--fc); border:3px solid #111; border-radius:50% 50% 44% 44%;
    display:flex; align-items:center; justify-content:center; }
  .fb-lbl { padding:1px 5px; background:#fff; border:3px solid #111; border-radius:8px; color:#111; font-size:calc(var(--sw) * .3); line-height:1.1; white-space:nowrap; }
  .fb-spoon.drag { z-index:8; cursor:grabbing; }
  .fb-spoon.right .fb-bowl { box-shadow:0 0 0 5px #fff, 0 0 0 10px #00b86b; }
  .fb-spoon.dim { opacity:.4; }
  .fb-fx { position:absolute; inset:0; pointer-events:none; z-index:9; overflow:visible; }
  .fb-pop { position:absolute; line-height:1; pointer-events:none; transform:translate(-50%, -50%); }
  .fb-word { position:absolute; transform:translate(-50%, -50%) rotate(-8deg); font-size:2rem; color:#ffd400; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; pointer-events:none; animation:fb-word .9s ease-out forwards; z-index:10; }
  .fb-word.bad { color:#ff4d6d; } .fb-word.big { font-size:2.8rem; animation-duration:2s; }
  @keyframes fb-next { 0% { transform:translate(-50%, -50%) scale(.4); } 60% { transform:translate(-50%, -50%) scale(1.25); } 100% { transform:translate(-50%, -50%); } }
  @keyframes fb-in { from { translate:0 60%; opacity:0; } }
  @keyframes fb-word { from { opacity:1; transform:translate(-50%, -50%) rotate(-8deg) scale(.5); } 25% { transform:translate(-50%, -60%) rotate(-8deg) scale(1.15); }
    75% { opacity:1; } to { opacity:0; transform:translate(-50%, -100%) rotate(-8deg); } }
  @media (prefers-reduced-motion: reduce) { .fb-bib.next, .fb-spoon.in, .fb-word { animation:none !important; } }
  `;
  function startBaby(ctx) {
    if (!document.getElementById("fb-css")) {
      const s = document.createElement("style"); s.id = "fb-css"; s.textContent = BCSS; document.head.appendChild(s);
    }
    const speed = ctx.speed || 1;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { tone, sweep, noise } = ctx.sfx;
    const NEED = 3, MISSES = 3, BEAT_MS = 800;
    const N = speed >= 1.75 ? 4 : 3;
    const S = ctx.choiceSteps(NEED, N, { lowercase: true });
    let C = S[0];

    const wrap = document.createElement("div");
    wrap.className = "fb";
    const pips = document.createElement("div");
    pips.className = "fb-pips";
    pips.innerHTML = `<div class="fb-row hits">${'<span class="fb-pip"></span>'.repeat(NEED)}</div><div class="fb-row misses">${'<span class="fb-pip"></span>'.repeat(MISSES)}</div>`;
    const room = document.createElement("div");
    room.className = "fb-room";
    const chair = document.createElement("div");
    chair.className = "fb-chair";
    const baby = window.Boss.el("baby", "var(--bz)");
    const bib = document.createElement("div");
    bib.className = "fb-bib";
    bib.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); replay(); });
    chair.append(baby, bib);
    chair.insertAdjacentHTML("beforeend", '<div class="fb-tray"></div>');
    const fx = document.createElement("div");
    fx.className = "fb-fx";
    room.append(chair, fx);
    wrap.append(pips, room);
    ctx.root.appendChild(wrap);

    // ---------- Layout: Baby in the middle at the top, the spoons in a row along the bottom ----------
    let W = 0, H = 0, B = 200, sw = 70, mouth = { x: 0, y: 0 }, spoons = [];
    function layout() {
      W = room.clientWidth; H = room.clientHeight;
      sw = Math.max(58, Math.min((W - 20) / N - 14, H * 0.22, 100));
      B = Math.max(130, Math.min(H - sw * 1.5 - 24, W * 0.62, 280));
      room.style.setProperty("--bz", `${B}px`);
      room.style.setProperty("--sw", `${sw}px`);
      chair.style.transform = `translate(${W / 2 - B / 2}px, 8px)`;
      chair.style.width = chair.style.height = `${B}px`;
      mouth = { x: W / 2, y: 8 + B * 0.46 };
      spoons.forEach((s) => { if (!s.drag && !s.used) place(s, home(s.i)); });
    }
    const home = (i) => ({ x: (W / N) * (i + 0.5), y: H - sw * 0.75 - 8 });
    const place = (s, p) => { s.p = p; s.el.style.transform = `translate(${p.x}px, ${p.y}px)`; };

    // ---------- Spoons ----------
    function dealSpoons(anim) {
      spoons.forEach((s) => s.el.remove());
      spoons = ctx.shuffle(C.row.slice()).map((opt, i) => {
        const el = document.createElement("button");
        el.className = "fb-spoon" + (anim ? " in" : "");
        el.style.setProperty("--fc", FOODS[i % FOODS.length]);
        el.setAttribute("aria-label", `Feed ${opt.spoken}`);
        el.innerHTML = '<div class="fb-handle"></div><div class="fb-bowl"></div><div class="fb-food"><span class="fb-lbl"></span></div>';
        const lbl = el.querySelector(".fb-lbl");
        lbl.textContent = opt.text;
        if (opt.kind === "word") lbl.style.fontSize = `${Math.min(sw * 0.26, (sw * 0.95) / (opt.text.length * 0.6))}px`;
        room.insertBefore(el, fx);
        const s = { el, opt, i, p: { x: 0, y: 0 }, drag: null, used: false };
        place(s, home(i));
        el.addEventListener("pointerdown", (e) => {
          if (done || busy || ctx.ended || s.used) return;
          e.preventDefault();
          const r = room.getBoundingClientRect();
          s.drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: s.p.x - (e.clientX - r.left), oy: s.p.y - (e.clientY - r.top), moved: 0 };
          el.classList.add("drag");
          try { el.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointers */ }
        });
        el.addEventListener("pointermove", (e) => {
          if (!s.drag || e.pointerId !== s.drag.id) return;
          const r = room.getBoundingClientRect();
          s.drag.moved = Math.max(s.drag.moved, Math.hypot(e.clientX - s.drag.sx, e.clientY - s.drag.sy));
          place(s, { x: e.clientX - r.left + s.drag.ox, y: e.clientY - r.top + s.drag.oy });
        });
        const drop = (e) => {
          if (!s.drag || e.pointerId !== s.drag.id) return;
          const d = s.drag;
          s.drag = null;
          el.classList.remove("drag");
          // a tap (5-year-olds tap drag games), or dropped near the mouth: feed it; anywhere else: back it goes
          if (d.moved < 12 || Math.hypot(s.p.x - mouth.x, s.p.y - sw * 0.4 - mouth.y) < B * 0.42) feed(s);
          else slide(s, home(s.i), 200);
        };
        el.addEventListener("pointerup", drop);
        el.addEventListener("pointercancel", drop);
        return s;
      });
    }
    function slide(s, to, ms, then) {
      const from = s.p, t0 = performance.now();
      (function go(now) {
        const k = Math.min(1, (now - t0) / (reduceMotion ? 1 : ms)), e = 1 - (1 - k) * (1 - k);
        place(s, { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e });
        if (k < 1) ctx.raf(go); else if (then) then();
      })(t0);
    }

    // ---------- Feeding ----------
    let step = 0, misses = 0, done = false, busy = false;
    function feed(s) {
      if (done || busy || ctx.ended || s.used) return;
      busy = true; ctx.pauseTimer(6000);
      s.used = true;
      // up to the mouth (the bowl at the lips)
      slide(s, { x: mouth.x, y: mouth.y + sw * 0.4 }, 260, () => (s.opt.right ? nom(s) : ptoo(s)));
    }
    function nom(s) {
      s.el.querySelector(".fb-food").style.visibility = "hidden";
      // the empty spoon goes away again, so it doesn't cover the face (or the bib)
      ctx.later(() => s.el.animate([{ opacity: 1 }, { opacity: 0, translate: "0 60px" }], { duration: 250, fill: "forwards" }), 250);
      window.Boss.setMood(baby, "happy");
      [0, 0.15, 0.3].forEach((d) => noise(0.06, "bandpass", 900, 600, 0.3, d)); // nom nom nom
      tone(660, 0.08, "triangle", 0.1, 0.35); tone(880, 0.1, "triangle", 0.1, 0.43);
      word({ x: mouth.x, y: mouth.y - B * 0.42 }, BTEXT.nom[step % 3], false);
      if (s.opt.kind === "pic") ctx.say(s.opt.spoken);
      pips.querySelector(".hits").children[step].classList.add("on");
      step++;
      if (step >= NEED) { done = true; ctx.win(); ctx.later(burp, 450); return; }
      ctx.later(nextTarget, 600);
    }
    // The beat: the clock stops, the bib flips to a new target, the voice says it, new spoons come.
    function nextTarget() {
      if (done) return;
      ctx.pauseTimer(BEAT_MS);
      C = S[step];
      showTarget(true);
      tone(98, 0.08, "square", 0.1); tone(98, 0.08, "square", 0.1, 0.16);
      ctx.later(() => { if (!done) ctx.say(C.prompt); }, 150);
      window.Boss.setMood(baby, null); // more! waaah!
      dealSpoons(true);
      ctx.later(() => { busy = false; }, 250);
    }
    function ptoo(s) {
      // it spits the food back out: a splat flies off, the baby wriggles and cries
      const food = s.el.querySelector(".fb-food");
      food.style.visibility = "hidden";
      sweep(300, 900, 0.12, "sawtooth", 0.1); noise(0.12, "bandpass", 1200, 600, 0.3); // PTOO
      const blob = document.createElement("div");
      blob.className = "fb-pop"; blob.textContent = "🤢"; blob.style.fontSize = `${sw * 0.5}px`;
      blob.style.left = `${mouth.x}px`; blob.style.top = `${mouth.y}px`;
      fx.appendChild(blob);
      const dir = Math.random() < 0.5 ? -1 : 1;
      blob.animate([{ transform: "translate(-50%, -50%) scale(.6)" }, { transform: `translate(calc(-50% + ${dir * W * 0.35}px), calc(-50% + ${H * 0.25}px)) scale(1.3) rotate(${dir * 200}deg)`, opacity: 0 }],
        { duration: reduceMotion ? 1 : 700, easing: "ease-out", fill: "forwards" });
      ctx.later(() => blob.remove(), 720);
      window.Boss.setMood(baby, "angry"); // wriggling and crying
      word({ x: mouth.x, y: mouth.y - B * 0.42 }, BTEXT.ptoo, true);
      misses++;
      pips.querySelector(".misses").children[misses - 1].classList.add("miss");
      s.el.classList.add("dim");
      slide(s, home(s.i), 260);
      if (misses >= MISSES) { done = true; ctx.lose(); ctx.later(() => { showRight(); ctx.say(C.answer); }, 450); return; }
      ctx.later(() => { window.Boss.setMood(baby, null); busy = false; ctx.pauseTimer(0); }, 650);
    }
    function burp() {
      window.Boss.setMood(baby, "happy");
      sweep(140, 90, 0.35, "sawtooth", 0.15); // BURP
      word({ x: mouth.x, y: mouth.y - B * 0.42 }, BTEXT.burp, false, true);
      ctx.confetti(fx, mouth.x, mouth.y, { count: 90 });
      ctx.say(C.answer);
    }
    function showRight() { spoons.forEach((s) => { if (!s.used) s.el.classList.add(s.opt.right ? "right" : "dim"); }); }
    function showTarget(anim) {
      bib.textContent = C.cardText;
      bib.style.fontSize = C.cardText.length > 2 ? `${Math.min(B * 0.13, (B * 0.46) / (C.cardText.length * 0.6))}px` : "";
      if (anim) { bib.classList.remove("next"); void bib.offsetWidth; bib.classList.add("next"); }
    }
    function word(at, text, bad, big) {
      const e = document.createElement("div");
      e.className = "fb-word" + (bad ? " bad" : "") + (big ? " big" : "");
      e.textContent = text;
      e.style.left = `${Math.max(70, Math.min(W - 70, at.x))}px`; e.style.top = `${Math.max(big ? 52 : 30, at.y)}px`;
      fx.appendChild(e);
      ctx.later(() => e.remove(), big ? 2000 : 900);
    }
    function replay() { if (!done) ctx.say(C.prompt); }

    ctx.onTimeout(() => { done = true; window.Boss.setMood(baby, "angry"); word({ x: mouth.x, y: mouth.y - B * 0.42 }, BTEXT.waah, true); showRight(); ctx.say(C.answer); });
    function onKey(e) {
      const i = parseInt(e.key, 10) - 1;
      if (i >= 0 && i < N) { e.preventDefault(); const s = spoons.find((x) => x.i === i); if (s) feed(s); }
      else if (e.key === " ") { e.preventDefault(); replay(); }
    }
    document.addEventListener("keydown", onKey);

    showTarget(false);
    dealSpoons(false);
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(room);
    ctx.say(C.prompt);
    ctx.reveal(bib);
    ctx.later(() => ctx.hint(spoons.length ? spoons.map((s) => s.el) : room, { x: mouth.x, y: mouth.y }, { small: true, gap: true }), 80);

    // Tutorial (the boss battle has none, but just in case): drag the right spoon into the mouth, 3 times.
    ctx.tutorial(S.map((s) => s.target), async (f) => {
      await f.point(bib, 800);
      for (let n = 0; n < NEED && !done; n++) {
        await f.until(() => !busy && step === n, 3000);
        const s = spoons.find((x) => x.opt.right && !x.used);
        if (!s) break;
        await f.drag(s.el, { x: mouth.x, y: mouth.y + sw * 0.6 }, 700);
        await f.until(() => step > n || done, 2000);
      }
    });
    return () => { done = true; ro.disconnect(); document.removeEventListener("keydown", onKey); };
  }

  registerMicrogame({
    id: "feed-me",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["phonics", "cvc", "sounds", "vocab"], // needs a picture for every item
    bossContentTypes: ["letter", "phonics", "cvc", "hfw"], // (Baby Boss's dinner works with anything)
    duration: 16000,      // 3 guests (the bits where you can't drag don't count)
    bossDuration: 14000,  // Baby Boss's dinner: 3 spoonfuls
    input: "drag",
    tutorial: true, // has a ctx.tutorial script
    bossArt: true,  // Boss Battle: Baby Boss's dinner (startBaby above)

    start(ctx) {
      if (window.Boss && window.Boss.fighting(ctx) === "baby") return startBaby(ctx);
      injectCss();
      const speed = ctx.speed || 1;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const later = ctx.later;
      let done = false;
      let drag = null;

      const isWord = ctx.list.type !== "phonics";
      // For letters, the word must start with that letter ("X for fox" can't be found from "fox").
      const fits = (it) => it.emoji && (isWord || (it.word || "").charAt(0).toUpperCase() === it.text.toUpperCase());
      const spoken = (it) => it.say || it.text;
      // Every round is made now, so the two halves of Versus get the same ones.
      const n = Math.min(speed >= 1.5 ? 4 : 3, ctx.items.length);
      const guests = ctx.choiceSteps(ROUNDS, 2).map((s) => s.target).filter(fits);
      for (const it of [...ctx.items.filter(fits), ...ctx.items.filter((x) => x.emoji), ...ctx.items]) if (guests.length < ROUNDS && !guests.includes(it)) guests.push(it);
      const rounds = guests.map((target) => ({
        target, options: ctx.pickOptions(target, n),
        prompt: isWord ? spoken(target) : target.word || spoken(target), // just the word: "zebra"
        answer: isWord ? spoken(target) : TEXT.answer(spoken(target), target.word),
      }));
      let round = 0, misses = 0, busy = false;
      let { target, prompt, answer } = rounds[0];

      // ---------- DOM ----------
      const wrap = document.createElement("div");
      wrap.className = "fm";
      if (speed >= 1.75 && !reduceMotion) {
        wrap.classList.add("sway");
        wrap.style.setProperty("--fm-sway", `${1.8 / speed}s`);
      }
      wrap.innerHTML = `${DINER}
        <div class="fm-pips"><div>${'<span class="fm-pip"></span>'.repeat(ROUNDS)}</div><div>${'<span class="fm-pip"></span>'.repeat(MISSES)}</div></div>
        <div class="fm-area">
          <div class="fm-creature" role="button" tabindex="0">
            <div class="fm-body">
              <div class="fm-emoji"></div>
              <div class="fm-eye l"><div class="fm-look"><div class="fm-pupil"></div></div></div>
              <div class="fm-eye r"><div class="fm-look"><div class="fm-pupil"></div></div></div>
              <div class="fm-mouth"><div class="fm-teeth"></div><div class="fm-tongue"></div></div>
            </div>
          </div>
        </div>
        <div class="fm-tray${n >= 4 ? " n4" : ""}"></div>`;
      const creature = wrap.querySelector(".fm-creature");
      const body = wrap.querySelector(".fm-body");
      const tray = wrap.querySelector(".fm-tray");
      const looks = [...wrap.querySelectorAll(".fm-look")];
      const area = wrap.querySelector(".fm-area"), pips = wrap.querySelector(".fm-pips");
      function showGuest() {
        creature.querySelector(".fm-emoji").textContent = target.emoji || target.text;
        creature.setAttribute("aria-label", TEXT.creatureLabel(target.word || target.text));
      }
      showGuest();
      ctx.root.appendChild(wrap);
      // 👆 a small finger that starts in the middle just above the tiles (never on one) and slides up to the mouth.
      ctx.later(() => {
        const g = ctx.root.getBoundingClientRect(), t = tray.getBoundingClientRect();
        ctx.hint({ x: t.left + t.width / 2 - g.left, y: t.top - 34 - g.top }, wrap.querySelector(".fm-mouth"),
          { scale: 0.6, noWord: true, center: true });
      }, 80);

      const deal = (options) => options.map((item, i) => {
        const b = document.createElement("button");
        b.className = "fm-tile" + (isWord ? " word" : "");
        b.textContent = item.text;
        // (SOUNDS words are up to 6 letters: shrink to fit the square tile, never above the CVC size)
        // ("ice cream" wraps onto two lines, so its longest part counts)
        const len = Math.max(...item.text.split(" ").map((s) => s.length));
        if (isWord && len > 3) b.style.fontSize = `calc(var(--t) * ${Math.min(0.34, 0.82 / (len * 0.62)).toFixed(3)})`;
        b.style.color = TILE_COLORS[i % TILE_COLORS.length];
        b.setAttribute("aria-label", TEXT.tileLabel(spoken(item)));
        b.fmItem = item;
        b.addEventListener("pointerdown", (e) => grab(e, b));
        b.addEventListener("pointermove", move);
        b.addEventListener("pointerup", drop);
        b.addEventListener("pointercancel", cancel);
        b.addEventListener("lostpointercapture", cancel);
        // Keyboard / assistive tech: activating a tile feeds it straight in.
        b.addEventListener("click", (e) => { if (e.detail === 0) feed(b, 0, 0); });
        tray.appendChild(b);
        return b;
      });
      let tiles = deal(rounds[0].options);

      const replay = (e) => { if (e) e.preventDefault(); if (!done) ctx.say(prompt); };
      creature.addEventListener("pointerdown", replay);
      creature.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") replay(e); });
      ctx.say(prompt);

      // ---------- Geometry ----------
      // Mouth position comes from the body box (the mouth itself is always animating its scale).
      function mouthCenter() {
        const r = body.getBoundingClientRect();
        return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.71, r: r.width * 0.3 };
      }
      function center(el) {
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width };
      }
      function overMouth(tile) {
        const m = mouthCenter(), t = center(tile);
        return Math.hypot(t.x - m.x, t.y - m.y) < m.r + t.w * 0.45;
      }
      function lookAt(x, y) {
        looks.forEach((l) => {
          const c = center(l.parentElement);
          const dx = x - c.x, dy = y - c.y;
          const len = Math.hypot(dx, dy) || 1;
          const k = Math.min(1, len / 120) * 26; // percent of the eye
          l.style.transform = `translate(${(dx / len) * k}%, ${(dy / len) * k}%)`;
        });
      }
      const lookReset = () => looks.forEach((l) => { l.style.transform = ""; });

      // ---------- Dragging ----------
      function grab(e, tile) {
        e.preventDefault();
        if (done || busy || drag || ctx.ended || tile.disabled) return;
        try { tile.setPointerCapture(e.pointerId); } catch (err) { /* capture is a nicety */ }
        drag = { tile, id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, moved: false };
        tile.getAnimations().forEach((a) => a.cancel());
        tile.classList.add("lifted");
        tile.style.transform = "scale(1.12)";
        sweep(380, 760, 0.07, "square", 0.06);
      }
      function move(e) {
        if (!drag || e.pointerId !== drag.id || done) return;
        drag.dx = e.clientX - drag.x0;
        drag.dy = e.clientY - drag.y0;
        if (Math.hypot(drag.dx, drag.dy) > 10) drag.moved = true;
        drag.tile.style.transform = `translate(${drag.dx}px, ${drag.dy}px) scale(1.12) rotate(${Math.max(-12, Math.min(12, drag.dx / 12))}deg)`;
        const t = center(drag.tile);
        lookAt(t.x, t.y);
        wrap.classList.toggle("near", overMouth(drag.tile));
      }
      function drop(e) {
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag;
        drag = null;
        wrap.classList.remove("near");
        if (done) return;
        if (!d.moved) return hint(d.tile);
        if (overMouth(d.tile)) return feed(d.tile, d.dx, d.dy);
        springBack(d.tile, d.dx, d.dy);
      }
      function cancel(e) {
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag;
        drag = null;
        wrap.classList.remove("near");
        springBack(d.tile, d.dx, d.dy);
      }
      function springBack(tile, dx, dy) {
        tile.classList.remove("lifted");
        tile.style.transform = "";
        lookReset();
        if (!reduceMotion && (dx || dy)) {
          tile.animate([{ transform: `translate(${dx}px, ${dy}px) scale(1.12)` }, { transform: "none" }],
            { duration: 280, easing: "cubic-bezier(.3,1.6,.5,1)" });
        }
        sweep(620, 300, 0.1, "square", 0.05);
      }
      function hint(tile) {
        springBack(tile, 0, 0);
        restartClass(tile, "wiggle");
        restartClass(wrap, "ahh");
        sweep(220, 520, 0.18, "sine", 0.2);
      }
      function restartClass(el, cls) {
        el.classList.remove(cls);
        void el.offsetWidth;
        el.classList.add(cls);
        later(() => el.classList.remove(cls), 600);
      }

      // ---------- Eating ----------
      function feed(tile, dx, dy) {
        if (done || busy || ctx.ended || tile.disabled) return;
        busy = true;
        ctx.pauseTimer(6000); // the clock stops until you can drag again
        tiles.forEach((t) => { t.disabled = true; });
        lookReset();
        const right = tile.fmItem === target;
        const m = mouthCenter(), t = center(tile);
        const tx = dx + m.x - t.x, ty = dy + m.y - t.y;
        tile.classList.add("lifted");
        tile.style.transform = "";
        const gulp = tile.animate(
          [{ transform: `translate(${dx}px, ${dy}px) scale(1.12)` },
           { transform: `translate(${tx}px, ${ty}px) scale(.15) rotate(25deg)` }],
          { duration: reduceMotion ? 1 : 180, easing: "ease-in", fill: "forwards" });
        wrap.classList.add("chomp");
        crunchSound();
        crumbs(m, tile.style.color);

        if (right) {
          const k = round, last = k === ROUNDS - 1, pip = pips.children[0].children[k];
          pip.classList.add("on");
          pip.textContent = "😋";
          if (last) { done = true; ctx.win(); }
          later(() => { wrap.classList.add("happy", "fat"); yumSound(); ctx.say(isWord ? TEXT.yum : answer); }, 250);
          if (last) later(() => {
            const b = document.createElement("div");
            b.className = "fm-burp";
            b.textContent = "BURP!";
            wrap.appendChild(b);
            sweep(150, 80, 0.45, "sawtooth", 0.16);
            const at = mouthCenter(), box = wrap.getBoundingClientRect();
            ctx.confetti(wrap, at.x - box.left, at.y - box.top);
          }, 480);
          else later(nextGuest, isWord ? 1250 : 1500);
        } else {
          const pip = pips.children[1].children[misses++];
          pip.classList.add("miss");
          pip.textContent = "✕";
          if (misses >= MISSES) { done = true; ctx.lose(); }
          later(() => {
            wrap.classList.add("sick", "shake");
            blehSound();
            gulp.cancel();
            // Spit it out, then show which tile it wanted.
            const away = (Math.random() < 0.5 ? -1 : 1) * (window.innerWidth * 0.6);
            if (!reduceMotion) {
              tile.animate(
                [{ transform: `translate(${tx}px, ${ty}px) scale(.3)` },
                 { transform: `translate(${tx + away * 0.5}px, ${ty - 120}px) scale(1) rotate(${away > 0 ? 200 : -200}deg)`, offset: 0.4 },
                 { transform: `translate(${tx + away}px, ${ty + 400}px) scale(1) rotate(${away > 0 ? 540 : -540}deg)` }],
                { duration: 900, easing: "ease-out", fill: "forwards" });
            } else {
              tile.style.visibility = "hidden";
            }
            if (done) {
              tiles.find((x) => x.fmItem === target).classList.add("answer");
              ctx.say(`${TEXT.yuck} ${answer}!`);
              return;
            }
            // One more chance, without that plate.
            ctx.say(TEXT.yuck);
            later(() => {
              tile.classList.remove("lifted");
              tile.classList.add("spat");
              tiles.forEach((t) => { t.disabled = t === tile; });
              wrap.classList.remove("sick", "shake", "chomp");
              busy = false;
              ctx.pauseTimer(0);
              ctx.say(prompt);
            }, 950);
          }, 450);
        }
      }

      // The fed guest shuffles along to a seat at the side, and the next one pops up from under the table.
      function nextGuest() {
        if (done) return;
        const g = document.createElement("div");
        g.className = `fm-guest g${round}`;
        g.appendChild(body.cloneNode(true));
        creature.classList.add("leave");
        tiles.forEach((t) => { t.style.visibility = "hidden"; });
        later(() => {
          area.insertBefore(g, creature);
          tiles.forEach((t) => t.remove());
          round++;
          ({ target, prompt, answer } = rounds[round]);
          wrap.classList.remove("happy", "fat", "chomp");
          creature.classList.remove("leave");
          showGuest();
          restartClass(creature, "pop");
          tiles = deal(rounds[round].options);
          tiles.forEach((t, i) => { restartClass(t, "in"); t.style.animationDelay = `${i * 0.06}s`; });
          sweep(300, 700, 0.15, "square", 0.06);
          ctx.say(prompt);
          later(() => { busy = false; ctx.pauseTimer(0); }, 480);
        }, 260);
      }

      // Out of time: drop whatever is held and show the tile it wanted.
      ctx.onTimeout(() => {
        done = true;
        if (drag) {
          const d = drag;
          drag = null;
          wrap.classList.remove("near");
          springBack(d.tile, d.dx, d.dy);
        }
        tiles.forEach((t) => { t.disabled = true; });
        lookReset();
        wrap.classList.add("sick");
        tiles.find((x) => x.fmItem === target).classList.add("answer");
        ctx.say(answer);
      });

      function crumbs(at, color) {
        if (reduceMotion) return;
        const box = wrap.getBoundingClientRect();
        for (let i = 0; i < 12; i++) {
          const c = document.createElement("div");
          c.className = "fm-crumb";
          c.style.left = at.x - box.left + "px";
          c.style.top = at.y - box.top + "px";
          c.style.background = i % 2 ? color : "#fff";
          wrap.appendChild(c);
          const ang = Math.PI * (1.1 + Math.random() * 0.8); // mostly upward
          const dist = 50 + Math.random() * 70;
          c.animate(
            [{ transform: "translate(0,0) rotate(0)", opacity: 1 },
             { transform: `translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist + 90}px) rotate(${Math.random() * 720}deg)`, opacity: 0 }],
            { duration: 600 + Math.random() * 300, delay: 120, easing: "cubic-bezier(.2,.6,.5,1)", fill: "both" });
        }
      }

      // ---------- Sound effects (Web Audio; silent when there is no audio context) ----------
      const { noise, sweep } = ctx.sfx;
      const crunchSound = () => [0, 0.1, 0.2, 0.3].forEach((d) => noise(0.07, "bandpass", 2600, 700, 0.6, d));
      const yumSound = () => { sweep(330, 440, 0.18, "sine", 0.25); sweep(440, 660, 0.25, "sine", 0.25, 0.2); };
      const blehSound = () => { sweep(280, 70, 0.5, "sawtooth", 0.18); noise(0.25, "highpass", 1500, 5000, 0.4, 0.15); };

      // Tutorial: point at the hungry picture, then drag the right tile into its mouth.
      ctx.tutorial(rounds.map((q) => q.target), async (f) => {
        for (let k = 0; k < ROUNDS && !done; k++) {
          await f.until(() => !busy && round === k, 5000);
          await f.point(creature.querySelector(".fm-emoji"), k ? 600 : undefined);
          await f.drag(tiles.find((t) => t.fmItem === target), () => {
            const m = mouthCenter(), g = ctx.root.getBoundingClientRect();
            return { x: m.x - g.left, y: m.y - g.top };
          }, 1100);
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
