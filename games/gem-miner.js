// GEM MINER — a carve-it-out game (the teacher's idea: "more uses of tracing"; the shared engine is js/carve.js). A
// rocky cave wall with gems stuck in it, each with a letter, picture or word. Drill round the gem that matches the
// card: it pops out, sparkles and drops into the minecart (SHINY!). A wrong one is just a rock: it crumbles into a
// cloud of dust (COUGH COUGH!).
(function () {
  const TEXT = {
    name: { en: "Gem Miner" },
    icon: "💎",
    howTo: { en: {
      steps: [
        ["👀", "Look at the card."],
        ["⛏️", "Drag the drill all the way round the gem with the same thing."],
        ["💎", "It pops out into your minecart! Dig out 3 gems to win."],
      ],
      tips: ["Drill round the dotted circle: the dashes light up as you go.", "A wrong one is just an old rock. COUGH COUGH! Two of those and it's over.", "Tap the card to hear it again."],
    } },
    instruction: { en: "DIG IT\nOUT!" },
    cut: ["SHINY!", "BLING!", "TREASURE!"],
    nope: "COUGH COUGH!",
    win: "RICH!",
  };
  // Each room of the mine a different rock (you walk through the hole into the next one)
  const ROOMS = [
    "radial-gradient(circle at 20% 30%, #8a7766 0 8%, transparent 9%), radial-gradient(circle at 70% 60%, #7a6858 0 10%, transparent 11%), radial-gradient(circle at 45% 85%, #8a7766 0 7%, transparent 8%), linear-gradient(180deg, #5a4a3e, #6e5c4e)",
    "radial-gradient(circle at 30% 20%, #6a7a8e 0 9%, transparent 10%), radial-gradient(circle at 75% 70%, #5a6a7e 0 11%, transparent 12%), radial-gradient(circle at 15% 80%, #6a7a8e 0 6%, transparent 7%), linear-gradient(180deg, #3e4a5e, #52607a)",
    "radial-gradient(circle at 25% 65%, #8e6a7a 0 8%, transparent 9%), radial-gradient(circle at 80% 25%, #7e5a6a 0 10%, transparent 11%), radial-gradient(circle at 55% 40%, #8e6a7a 0 6%, transparent 7%), linear-gradient(180deg, #5e3e4e, #7a5262)",
    "radial-gradient(circle at 60% 20%, #7a8e6a 0 9%, transparent 10%), radial-gradient(circle at 20% 50%, #6a7e5a 0 10%, transparent 11%), radial-gradient(circle at 85% 80%, #7a8e6a 0 7%, transparent 8%), linear-gradient(180deg, #3e5a3e, #527a52)",
  ];
  const GEMS = ["#ff4f6d", "#4dd3ff", "#4dd36b", "#c38bff", "#ffd400", "#ff8a1f"];

  // (drawn: the ⛏️ emoji is the word "dig", so js/pics.js turns it into the digging boy)
  const PICK = '<svg viewBox="0 0 40 40" style="display:block;width:1.15em;height:1.15em;overflow:visible"><path d="M31 35L13 13" stroke="#111" stroke-width="9" stroke-linecap="round"/><path d="M31 35L13 13" stroke="#b5763a" stroke-width="4.5" stroke-linecap="round"/><path d="M3 32Q1 13 12 8Q20 1 34 5Q22 8 16 15Q8 20 3 32Z" fill="#b9c2d0" stroke="#111" stroke-width="2.5" stroke-linejoin="round"/></svg>';
  // The mine: wooden props, hanging lamps, crystals, a cobweb, and rails along the bottom for the cart
  const MINE = `<svg class="gem-mine" viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><g fill="#a06a3a"><path d="M-20 40 H1020 V8 H-20 Z"/><path d="M36 40 H76 V620 H36 Z M924 40 H964 V620 H924 Z"/><path d="M76 96 L130 40 H164 L76 130 Z M924 96 L870 40 H836 L924 130 Z"/></g><g stroke="#6e4522" fill="none"><path d="M200 18 h90 M420 30 h120 M680 18 h80 M50 120 v90 M944 180 v110"/></g>
<path d="M340 40 V74 M660 40 V74"/><g fill="#ffe27a"><path d="M322 82 h36 l6 34 h-48 Z M642 82 h36 l6 34 h-48 Z"/></g><path d="M326 82 q14 -18 28 0 M646 82 q14 -18 28 0" fill="#555"/>
<g stroke="#e8e8f0" stroke-width="2.5" fill="none" opacity=".7"><path d="M836 44 Q850 90 920 116 M868 44 Q874 74 920 84 M924 44 L842 104 M924 44 L880 118"/></g>
<g fill="#7de3ff"><path d="M880 560 l-14 -60 20 -26 18 26 -6 60 Z M850 562 l-16 -34 14 -18 18 18 Z"/></g><g fill="#ff9be0"><path d="M100 300 l28 -14 26 14 -26 18 Z"/></g></g></svg><svg class="gem-rails" viewBox="0 0 1200 44" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><g fill="#8a5a2b"><rect x="-10" y="16" width="34" height="24"/><rect x="60" y="16" width="34" height="24"/><rect x="130" y="16" width="34" height="24"/><rect x="200" y="16" width="34" height="24"/><rect x="270" y="16" width="34" height="24"/><rect x="340" y="16" width="34" height="24"/><rect x="410" y="16" width="34" height="24"/><rect x="480" y="16" width="34" height="24"/><rect x="550" y="16" width="34" height="24"/><rect x="620" y="16" width="34" height="24"/><rect x="690" y="16" width="34" height="24"/><rect x="760" y="16" width="34" height="24"/><rect x="830" y="16" width="34" height="24"/><rect x="900" y="16" width="34" height="24"/><rect x="970" y="16" width="34" height="24"/><rect x="1040" y="16" width="34" height="24"/><rect x="1110" y="16" width="34" height="24"/><rect x="1180" y="16" width="34" height="24"/></g><path d="M-10 14 H1210 M-10 34 H1210" stroke="#111" stroke-width="12"/><path d="M-10 14 H1210 M-10 34 H1210" stroke="#b9c2d0" stroke-width="6"/></g></svg>`;

  // The minecart, full of gems
  const CART = `<svg class="" viewBox="0 0 170 120" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><g fill="#4dd3ff"><path d="M46 50 l16 -30 22 6 6 26 Z"/></g><path d="M80 48 l10 -26 24 4 6 24 Z" fill="#ff4f6d"/><path d="M62 50 l14 -16 18 16 Z" fill="#ffd400"/><path d="M8 44 H162 L146 98 H24 Z" fill="#6b7484"/><path d="M14 60 H156" stroke="#aab3c2"/><circle cx="50" cy="102" r="15" fill="#444"/><circle cx="120" cy="102" r="15" fill="#444"/><circle cx="50" cy="102" r="4" fill="#ddd"/><circle cx="120" cy="102" r="4" fill="#ddd"/></g></svg>`;

  // A cut gem (its colour is --g), big enough to show all round its card
  const GEM = `<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#111" stroke-width="3.5" stroke-linejoin="round"><path d="M26 6 H74 L97 38 L50 97 L3 38 Z" fill="var(--g)"/><path d="M26 6 L34 38 L50 97 L66 38 L74 6 M3 38 H97 M34 38 L50 6 L66 38" fill="none" stroke-width="2" opacity=".55"/><path d="M26 6 H50 L34 38 H3 Z" fill="#fff" opacity=".45" stroke="none"/></g></svg>`;

  const CSS = `
  .gem-mine { position:absolute; pointer-events:none; overflow:hidden; inset:0; width:100%; height:100%; }
  .gem-rails { position:absolute; pointer-events:none; overflow:hidden; left:0; bottom:0; width:100%; height:34px; z-index:1; }
  .gem-stage { background:radial-gradient(circle at 20% 30%, #8a7766 0 8%, transparent 9%), radial-gradient(circle at 70% 60%, #7a6858 0 10%, transparent 11%),
    radial-gradient(circle at 45% 85%, #8a7766 0 7%, transparent 8%), linear-gradient(180deg, #5a4a3e, #6e5c4e); }
  .gem-rock { position:absolute; inset:0; border-radius:46% 54% 50% 50%; background:#7a6858; border:4px solid #3e3128; box-shadow:inset -8px -8px 0 rgba(0,0,0,.2); }
  .gem-gem { position:absolute; inset:-2%; }
  .gem-gem svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
  .gem-piece .co-lbl { scale:.82; top:42%; }
  .gem-piece.free { animation:gem-fly .9s cubic-bezier(.4,-.4,.6,1) forwards; }
  .gem-piece.free .gem-rock { opacity:0; transition:opacity .2s; }
  .gem-piece.dud .gem-gem { --g:#7a6858 !important; }
  .gem-cart { position:absolute; left:50%; bottom:12px; width:calc(var(--bz) * 1.25); height:calc(var(--bz) * .88); margin-left:calc(var(--bz) * -.62); z-index:1; }
  .gem-cart svg { width:100%; height:100%; }
  .gem-cart.got { animation:gem-bump .3s ease-in-out 2 alternate; }
  /* The miner (--bz; the teacher asked for a blocky monster with a pickaxe): our own cube monster built from squares,
     an orange block head with googly eyes (square pupils) and a yellow hard hat with a lamp, a block body, and a
     pixel-stepped pickaxe in a square fist; it chops while you drill, cheers at a gem and coughs at dust */
  .gem-miner { position:absolute; left:2%; bottom:2%; width:var(--bz); height:calc(var(--bz) * 1.3); z-index:3; pointer-events:none; }
  .gem-miner > * { position:absolute; box-sizing:border-box; border:4px solid #111; }
  .gem-mhead { left:14%; right:14%; top:12%; height:42%; background:#ff8a1f; z-index:2; box-shadow:inset -6px -6px 0 rgba(0,0,0,.15); }
  .gem-mhat { left:8%; right:8%; top:0; height:18%; background:#ffd400; z-index:3; border-radius:40% 40% 0 0 / 80% 80% 0 0; }
  .gem-mhat::after { content:""; position:absolute; left:40%; top:10%; width:20%; height:60%; background:#fff6b0; border:3px solid #111; box-shadow:0 0 12px 4px rgba(255,246,176,.8); }
  .gem-meye { top:24%; width:20%; aspect-ratio:1; background:#fff; z-index:3; overflow:hidden; }
  .gem-meye.l { left:24%; } .gem-meye.r { right:24%; width:17%; top:26%; }
  .gem-meye i { position:absolute; left:30%; top:30%; width:40%; height:40%; background:#111; animation:gem-look 1.3s steps(3) infinite alternate; }
  .gem-mmouth { left:34%; right:34%; top:40%; height:9%; background:#5a0f1e; z-index:3; border-width:3px; }
  .gem-mbody { left:22%; right:22%; top:52%; height:32%; background:#3d8bfd; z-index:1; box-shadow:inset -6px -6px 0 rgba(0,0,0,.15); }
  .gem-mleg { top:82%; bottom:0; width:18%; background:#555; } .gem-mleg.l { left:28%; } .gem-mleg.r { right:28%; }
  .gem-marm { left:60%; top:58%; width:26%; height:13%; background:#ff8a1f; z-index:4; transform-origin:8% 50%; border:0; }
  .gem-marm::before { content:""; position:absolute; inset:0; background:#ff8a1f; border:4px solid #111; }   /* the square fist */
  .gem-pick { position:absolute; box-sizing:border-box; right:-2%; bottom:20%; width:calc(var(--bz) * .1); height:calc(var(--bz) * .62); background:#9a6a3a; border:3px solid #111; }   /* the handle, up out of the fist */
  .gem-pick::after { content:""; position:absolute; left:calc(50% - var(--bz) * .27); top:calc(var(--bz) * -.06); width:calc(var(--bz) * .54); height:calc(var(--bz) * .16); background:#9aa3b5; border:3px solid #111;
    clip-path:polygon(0 100%, 0 50%, 16% 50%, 16% 0, 84% 0, 84% 50%, 100% 50%, 100% 100%, 76% 100%, 76% 50%, 24% 50%, 24% 100%); }   /* a blocky head */
  .gem-marm { rotate:12deg; transition:rotate .1s; }
  .gem-miner.chop .gem-marm { rotate:55deg; }
  .gem-miner.yay { animation:gem-hop .2s ease-in-out 4 alternate; } .gem-miner.yay .gem-marm { rotate:-25deg; }
  .gem-miner.cough .gem-mhead { background:#c9b9a0; } .gem-miner.cough { animation:gem-shake .08s linear 8 alternate; }
  .gem-miner.cough .gem-mmouth { left:40%; right:40%; border-radius:50%; }
  /* The hole a gem leaves (a tunnel to the next room), the walk, and the whoosh to dark between rooms */
  .gem-hole { position:absolute; width:calc(var(--hr) * 2); height:calc(var(--hr) * 2); margin:calc(var(--hr) * -1) 0 0 calc(var(--hr) * -1); z-index:1; pointer-events:none; border-radius:46% 54% 50% 50%;
    background:radial-gradient(circle at 50% 55%, #000 0 55%, #1a120c 75%); border:5px solid #3e3128; box-shadow:inset 0 10px 0 rgba(0,0,0,.5); animation:gem-open .35s cubic-bezier(.2,1.6,.4,1) .2s both; }
  .gem-miner.walk .gem-mleg.l { animation:gem-step .14s ease-in-out infinite alternate; } .gem-miner.walk .gem-mleg.r { animation:gem-step .14s ease-in-out infinite alternate-reverse; }
  .gem-dark { position:absolute; inset:0; z-index:7; pointer-events:none; background:#000; opacity:0; transition:opacity .2s; }
  .gem-dark.on { opacity:1; }
  @keyframes gem-open { from { scale:0; } }
  @keyframes gem-step { to { translate:0 -25%; } }
  @keyframes gem-look { from { transform:translate(-30%, 0); } to { transform:translate(40%, 10%); } }
  @keyframes gem-hop { to { translate:0 -10%; } }
  @keyframes gem-shake { from { translate:-3px 0; } to { translate:3px 0; } }
  @keyframes gem-fly { 40% { translate:0 -30%; scale:1.1; } 100% { translate:var(--tx) var(--ty); scale:.2; opacity:0; } }
  @keyframes gem-bump { to { translate:0 -10%; } }
  `;
  function injectCss() { if (document.getElementById("gem-css")) return; const s = document.createElement("style"); s.id = "gem-css"; s.textContent = CSS; document.head.appendChild(s); }

  registerMicrogame({
    id: "gem-miner",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 26000,
    input: "drag",
    tutorial: true,

    start(ctx) {
      injectCss();
      const { tone, noise, sweep } = ctx.sfx;
      let cart = null, miner = null, lastChop = 0, dark = null, walk = null, nextRoom = false, room = 0, found = 0;
      const holes = [];
      const last = () => ++found >= 3;   // (the carve engine's GOAL)
      const mood = (m, ms) => { miner.classList.remove("yay", "cough"); void miner.offsetWidth; miner.classList.add(m); ctx.later(() => miner.classList.remove(m), ms); };
      const api = window.CarveOut.start(ctx, {
        cls: "gem", maxR: 135, tool: PICK, sound: "drill", text: TEXT,
        scene: (stage) => {
          cart = document.createElement("div"); cart.className = "gem-cart"; cart.innerHTML = CART; stage.insertAdjacentHTML("beforeend", MINE); stage.appendChild(cart);
          miner = document.createElement("div"); miner.className = "gem-miner";
          miner.innerHTML = '<div class="gem-mleg l"></div><div class="gem-mleg r"></div><div class="gem-mbody"></div><div class="gem-mhead"></div><div class="gem-mhat"></div>' +
            '<div class="gem-meye l"><i></i></div><div class="gem-meye r"><i></i></div><div class="gem-mmouth"></div><div class="gem-marm"><div class="gem-pick"></div></div>';
          stage.appendChild(miner);
          dark = document.createElement("div"); dark.className = "gem-dark"; stage.appendChild(dark);
          const size = () => stage.style.setProperty("--bz", `${Math.round(Math.max(54, Math.min(stage.clientHeight * 0.26, stage.clientWidth * 0.16, 150)))}px`);
          size(); new ResizeObserver(size).observe(stage);
        },
        onCut: () => {   // chop chop while you drill
          const now = performance.now();
          if (now - lastChop < 260) return;
          lastChop = now;
          miner.classList.add("chop"); ctx.later(() => miner.classList.remove("chop"), 120);
        },
        spots: (n, W, H) => (n <= 3 ? [...Array(n)].map((_, i) => ({ x: W * (i + 0.5) / n, y: H * (i % 2 ? 0.52 : 0.4) }))
          : [...Array(n)].map((_, i) => ({ x: W * (i + 0.5) / n, y: H * (i % 2 ? 0.62 : 0.28) }))),   // 4: up, down, up, down, so no rings overlap (2 x 2 did)
        piece: (i) => `<div class="gem-rock"></div><div class="gem-gem" style="--g:${GEMS[i % GEMS.length]}">${GEM}</div>`,
        onRight: (p, api) => {
          p.el.style.setProperty("--tx", `${api.W / 2 - p.x}px`); p.el.style.setProperty("--ty", `${api.H - 30 - p.y}px`);
          [1568, 2093].forEach((f, k) => tone(f, 0.1, "sine", 0.07, k * 0.08));   // bling
          api.pop("✨", p.x, p.y, 30, 0, -60);
          ctx.later(() => { cart.classList.remove("got"); void cart.offsetWidth; cart.classList.add("got"); noise(0.08, "lowpass", 600, 300, 0.3); }, 850);
          // The gem leaves a hole in the wall (the teacher: like Bunny Burrow): the miner walks over and squeezes through
          // into the next room (a whoosh to dark; the next room comes in with the next pieces, in onStep).
          const hole = document.createElement("div");
          hole.className = "gem-hole";
          hole.style.left = `${p.x}px`; hole.style.top = `${p.y}px`; hole.style.setProperty("--hr", `${api.R * 0.9}px`);
          api.stage.insertBefore(hole, api.stage.firstChild.nextSibling);
          holes.push(hole);
          ctx.later(() => {
            const sr = api.stage.getBoundingClientRect(), mr = miner.getBoundingClientRect();
            const dx = p.x - (mr.left - sr.left + mr.width / 2), dy = p.y + api.R * 0.45 - (mr.bottom - sr.top);
            miner.classList.add("walk");
            walk = miner.animate([{ translate: "0 0", scale: "1", opacity: 1 }, { translate: `${dx}px ${dy}px`, scale: "1", opacity: 1, offset: 0.7 }, { translate: `${dx}px ${dy - 6}px`, scale: ".25", opacity: 0 }],
              { duration: 850, easing: "ease-in-out", fill: "forwards" });
          }, 300);
          if (last()) return;   // (the last gem: the game's won, no next room)
          ctx.later(() => { dark.classList.add("on"); sweep(800, 200, 0.4, "sine", 0.06); }, 1080);   // whoosh
          nextRoom = true;
        },
        onStep: (api) => {
          if (!nextRoom) return;
          nextRoom = false;
          room++;
          api.stage.style.background = ROOMS[room % ROOMS.length];
          holes.forEach((h) => h.remove()); holes.length = 0;
          if (walk) { walk.cancel(); walk = null; }
          miner.classList.remove("walk");
          miner.animate([{ translate: "-120% 0" }, { translate: "0 0" }], { duration: 450, easing: "ease-out" });   // in he comes
          ctx.later(() => dark.classList.remove("on"), 60);
        },
        onWrong: (p, api) => {
          noise(0.5, "lowpass", 400, 200, 0.4);   // crumble
          mood("cough", 900);
          for (let k = 0; k < 5; k++) api.pop("💨", p.x + (k - 2) * 16, p.y, 30, (k - 2) * 20, -40, 900);
        },
        onWin: (api) => { for (let k = 0; k < 6; k++) ctx.later(() => api.pop("💎", api.W / 2 + (Math.random() - 0.5) * 80, api.H - 40, 26, 0, -80, 800), k * 120); },
      });
      return () => api.cleanup();
    },
  });
})();
