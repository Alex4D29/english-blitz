// 🗺️ ADVENTURE — the teacher's idea: a map of themed islands. Each island is a winding path of 7 levels and its
// boss. A level is 3 of that island's games (any content in play) for 0–3 stars; a star or more opens the next
// one. The boss level is that boss's final battle; beat it and the next island opens. Progress is the active
// player's (js/players.js: `wwe.adventure` is a per-player key): { stars: { "jungle-0": 3, … } }.
// The frame plays the levels (FrameAPI.playLevel / playBoss, mode "adventure") and calls record() with the
// stars; the results screen's MAP button comes back here, and your character hops to the next level.
(function () {
  const KEY = "wwe.adventure";
  const ISLANDS = [
    { id: "jungle", name: "JUNGLE", icon: "🌴", boss: "gorilla", bg: ["#8fe36b", "#3fae4a"], art: "img/maps/jungle.webp", deco: ["🌴", "🌿", "🦜", "🍌", "🌺", "🐒"],
      games: ["monkey-swing", "froggy-hop", "lake-leap", "bongo-bash", "tug-of-war", "balloon-pop", "chicken-choir",
        "spider-swing", "treasure-dig", "fossil-dig", "peekaboo-park", "archery",
        "jungle-run", "peel-away", "bridge-builder", "muddy-pups", "rhyme-smoothie", "hungry-frog", "sleeping-giant", "puzzle-runes", "timber", "dj-sloth", "smelly-teeth", "ant-trail"] },
    { id: "ninja", name: "NINJA CASTLE", icon: "🏯", boss: "banana", bg: ["#ffc2dc", "#e86aa6"], art: "img/maps/ninja.webp", deco: ["🏯", "🌸", "⛩️", "🎋", "🌸", "🗻"],
      games: ["samurai-slice", "shuriken-toss", "maze-run", "whack-a-mole", "shield-breaker", "egg-shuffle", "spot-imposter",
        "ninja-rooftops", "beam-knight", "sneaky-thief", "cartoon-saw", "bunny-burrow",
        "box-sneak", "dragon-quest", "letter-swap", "wrecking-ball", "sushi-train", "sumo-smash", "police-sketch", "karate-chop"] },
    { id: "funfair", name: "ROBOT FUNFAIR", icon: "🎡", boss: "robot", bg: ["#c7a8ff", "#7a4fe0"], art: "img/maps/funfair.webp", deco: ["🎡", "🎪", "🎠", "🎈", "🍿", "⚙️"],
      games: ["wire-cut", "pachinko", "dance-off", "monster-boxing", "strength-test", "claw-catch", "hoop-shot",
        "space-blitz", "laser-rescue", "robot-repair", "recycling-robot", "go-kart", "junk-jumble",
        "light-up-night", "magic-hats", "stop-spinner", "rhyme-rap", "firework-fuse", "pie-fight", "duck-shoot", "snip-string", "monster-band", "balloon-hair", "abracadabra", "robot-wakeup"] },
    { id: "nursery", name: "TOY NURSERY", icon: "🧸", boss: "baby", bg: ["#ffe0b8", "#f5a95c"], art: "img/maps/nursery.webp", deco: ["🧸", "🪀", "🧩", "🍼", "🚂", "🎈"],
      games: ["feed-me", "clean-room", "ghost-hunt", "find-my-baby", "stop-sneeze", "train-builder", "window-wiper",
        "smelly-socks", "bubblegum-blow", "cookie-cutter", "glove-hunt", "spaghetti-slurp", "bubble-wrap", "junk-jumble",
        "roll-over", "party-cake", "sack-man", "puzzle-reveal", "shadow-puppets", "school-photo", "fire-rescue", "vacuum-monster", "choo-choo-letters", "word-doctor", "musical-chairs", "balloon-hair"] },
    { id: "cottage", name: "COSY COTTAGE", icon: "🏡", boss: "kitty", bg: ["#bfe9ff", "#4aa8e8"], art: "img/maps/cottage.webp", deco: ["🏡", "🐟", "🧶", "🌻", "🐔", "🦜"],
      games: ["fishing", "mouse-trap", "yarn-chase", "polly-crackers", "tickle-tummy", "chicken-choir", "pizza-chef",
        "burger-stack", "lunch-lady", "doorbell-dash", "egg-catcher", "shopping-sweep", "bubble-wrap",
        "toilet-paper", "silly-soup", "spelling-sheep", "sausage-chop", "chicken-banana", "chicken-flap", "post-office", "pumpkin-carver", "cake-squirt", "vacuum-monster", "lower-case-lovers", "piano-cat", "mole-rescue", "carrot-tug", "jam-toast", "spell-book", "waggy-tail"] },
    // 2026-12-05: three more islands, one per new boss (8 in all)
    { id: "sea", name: "SPLASHY SEA", icon: "🌊", boss: "octopus", bg: ["#9ff0ff", "#1f9ed1"], art: "img/maps/sea.webp", deco: ["🐚", "🐠", "🦀", "🌊", "⚓", "🐬"],
      games: ["dolphin-dive", "treasure-dig", "fishing", "belly-flop", "polly-crackers", "conga-line", "window-wiper",
        "lake-leap", "bubblegum-blow", "ghost-hunt", "smelly-socks", "sling-smash",
        "dangerous-dentist", "bridge-builder", "surfs-up", "count-aboard", "rhyme-bubbles", "monster-band", "smelly-teeth", "wave-goodbye", "tattoo-shop"] },
    { id: "space", name: "SPACE STATION", icon: "🚀", boss: "alien", bg: ["#6b5bd6", "#1c1452"], art: "img/maps/space.webp", deco: ["🪐", "⭐", "🛸", "🌙", "☄️", "🛰️"],
      games: ["space-blitz", "alien-twins", "rocket-fix", "robot-repair", "laser-rescue", "spot-imposter", "beam-knight",
        "recycling-robot", "plug-it-in", "track-switch", "pachinko", "claw-catch",
        "laser-spy", "copy-me", "trace-monster", "monster-maker", "star-path", "captain-capital", "snip-string", "crop-circles"] },
    { id: "frosty", name: "FROSTY PEAKS", icon: "🏔️", boss: "snowman", bg: ["#f0fbff", "#8cc8ee"], art: "img/maps/frosty.webp", deco: ["❄️", "🌲", "🐧", "⛷️", "🧣", "☃️"],
      games: ["snowman", "penguin-slide", "ice-sculptor", "rail-grind", "glove-hunt", "skateboard-dash", "stop-sneeze",
        "flying-kites", "gem-miner", "go-kart", "monster-golf", "archery",
        "statue", "yeti-haircut", "snowball-fight", "igloo-builder", "ice-fishing", "timber"] },
    // 2026-12-09: the two islands that were waiting for bosses (10 in all)
    { id: "sands", name: "SUNNY SANDS", icon: "🏖️", boss: "crab", bg: ["#fff1b8", "#f2b84b"], art: "img/maps/sands.webp", deco: ["🏖️", "🌵", "🐚", "🦀", "🍦", "🐫"],
      games: ["snake-charmer", "treasure-dig", "sling-smash", "belly-flop", "fossil-dig", "conga-line", "snake-snack", "fishing",
        "polly-crackers", "cowboy-shoot", "dolphin-dive", "bubblegum-blow", "egg-catcher",
        "scratch-sniff", "ice-cream-tower", "seagull-snatch", "surfs-up", "splash-slides", "genie-lamp", "dino-twins", "dj-sloth"] },
    { id: "stadium", name: "SPORTS STADIUM", icon: "🏟️", boss: "walrus", bg: ["#b8f5a0", "#3fae4a"], art: "img/maps/stadium.webp", deco: ["🏟️", "⚽", "🏀", "⚾", "🥇", "📣"],
      games: ["penalty-kick", "hoop-shot", "baseball-bash", "monster-golf", "go-kart", "strength-test", "archery",
        "monster-boxing", "skateboard-dash", "tug-of-war", "dance-off", "rail-grind",
        "six-seven-seesaw", "tennis-rally", "bowling", "ketchup-splat", "sumo-smash", "karate-chop", "three-legged"] },
  ];
  const LEVELS = 8;                                    // 7 levels + the boss (the last)
  const SPEEDS = [1, 1, 1.1, 1.1, 1.2, 1.25, 1.3];     // a little faster along the path
  const SPOTS = [[18, 88], [46, 80], [78, 71], [62, 58], [30, 50], [20, 36], [52, 27], [50, 10]]; // % of the map: bottom → top
  const TEXT = {
    locked: (boss) => `🔒 Beat ${boss} to get here!`,
    stars: (n, of) => `⭐ ${n} / ${of}`,
    say: (name) => `${name.toLowerCase()}!`,
    sailing: (name) => `SAILING TO\n${name}!`,
    worldTitle: "🌍 ADVENTURE",
    worldSay: "Where shall we sail?",
    // 📖 the island's story (the teacher's idea): the boss steals the island's treasure; beat it to get it back
    tookIt: (boss, loot) => `OH NO!\n${boss.toUpperCase()} TOOK THE ${loot.toUpperCase()}!`,
    tookItSay: (boss, loot) => `Oh no! ${boss} took the ${loot}! Let's get it back!`,
    haha: "HA HA HA!",
    getBack: "LET'S GET IT BACK!",
    back: (loot) => `HOORAY!\nTHE ${loot.toUpperCase()} IS BACK!`,
    backSay: (loot) => `Hooray! You got the ${loot} back!`,
    newCrew: "NEW CREW!",
    newCrewSay: "New crew!",
    allAboard: "⛵ ALL ABOARD!",
  };
  // Each island's treasure, stolen by its boss on your first visit (shown on the boss's spot until you win it back).
  const LOOT = {
    jungle: { icon: "🍌", name: "golden banana", gold: true },
    ninja: { icon: "📜", name: "secret scroll" },
    funfair: { icon: "🍭", name: "giant lollipop" },
    nursery: { icon: "🧸", name: "teddy bear" },
    cottage: { icon: "🐟", name: "golden fish", gold: true },
    sea: { icon: "🐚", name: "magic shell" },
    space: { icon: "🪐", name: "little planet" },
    frosty: { icon: "☀️", name: "sunshine" },
    sands: { icon: "🍦", name: "giant ice cream" },
    stadium: { icon: "🏆", name: "golden trophy" },
  };
  // How each boss looks when it's lost (Kitty is never hurt: it purrs; Baby falls asleep).
  const LOSER = { gorilla: "cry", baby: "calm", kitty: "happy", octopus: "happy", alien: "cry", snowman: "hurt", crab: "cry", walrus: "cry" };

  const CSS = `
  #adventure { position:fixed; inset:0; z-index:60; display:flex; flex-direction:column; background:transparent;
    padding:max(6px, env(safe-area-inset-top)) max(6px, env(safe-area-inset-right)) max(6px, env(safe-area-inset-bottom)) max(6px, env(safe-area-inset-left)); }
  #adventure[hidden] { display:none; }
  .ad-top { flex:none; display:flex; align-items:center; gap:8px; padding-bottom:6px; }
  .ad-x { flex:none; width:46px; height:46px; border-radius:50%; border:4px solid #111; background:#fff; font:inherit; font-size:1.2rem; cursor:pointer; }
  .ad-title { flex:1; display:flex; align-items:center; justify-content:center; gap:8px; min-width:0; }
  .ad-title .nm { font-size:clamp(1.3rem, 6vw, 2.2rem); line-height:1; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .ad-arrow { flex:none; width:50px; height:50px; border-radius:50%; border:4px solid #111; background:#ffd400; box-shadow:0 4px 0 #111; font:inherit; font-size:1.4rem; cursor:pointer; touch-action:manipulation; }
  .ad-arrow:disabled { opacity:.3; }
  .ad-total { flex:none; padding:4px 12px; background:#fff; border:4px solid #111; border-radius:99px; font-size:1.05rem; white-space:nowrap; }
  .ad-map { position:relative; flex:1; min-height:0; border:5px solid #111; border-radius:24px; overflow:hidden; box-shadow:0 7px 0 #111;
    background:radial-gradient(ellipse 80% 60% at 50% 55%, var(--b1) 0 60%, var(--b2) 100%); }
  .ad-map::before { content:""; position:absolute; inset:0; background:repeating-radial-gradient(circle at 30% 20%, rgba(255,255,255,.08) 0 18px, transparent 18px 40px); }
  /* a painted map (\`art\` on the island): it fills the box and replaces the gradient and the emoji decorations */
  .ad-map.art { background:var(--art) 50% 50% / var(--artz, cover) no-repeat, #3fc1dd; }
  .ad-map.art::before { display:none; }
  .ad-deco { position:absolute; font-size:clamp(1.6rem, 6vw, 2.6rem); line-height:1; opacity:.9; pointer-events:none; transform:translate(-50%, -50%); }
  .ad-path { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
  .ad-node { position:absolute; width:var(--nz); height:var(--nz); margin:calc(var(--nz) / -2) 0 0 calc(var(--nz) / -2); border-radius:50%; border:5px solid #111; background:#fff;
    box-shadow:0 6px 0 #111; font:inherit; font-size:calc(var(--nz) * .42); line-height:1; cursor:pointer; touch-action:manipulation; z-index:2; display:flex; align-items:center; justify-content:center; }
  .ad-node.done { background:#ffe066; }
  .ad-node.next { animation:ad-pulse .8s ease-in-out infinite alternate; background:#fff; }
  .ad-node.locked { background:#bbb; color:#777; cursor:default; box-shadow:0 4px 0 #555; }
  .ad-node .st { position:absolute; left:50%; top:100%; transform:translateX(-50%); margin-top:6px; font-size:calc(var(--nz) * .26); white-space:nowrap; letter-spacing:-1px;
    color:#ffd400; -webkit-text-stroke:1px #111; paint-order:stroke fill; }
  .ad-node .st i { font-style:normal; color:rgba(0,0,0,.25); -webkit-text-stroke:0; }
  .ad-showdown .vs { position:absolute; right:-30%; top:-34%; font-size:calc(var(--nz) * .5); line-height:1; pointer-events:none; filter:drop-shadow(0 2px 0 rgba(0,0,0,.35)); }
  .ad-boss { --nz:calc(var(--bz)); width:var(--bz); height:var(--bz); margin:calc(var(--bz) / -2) 0 0 calc(var(--bz) / -2); border-radius:24px; background:rgba(255,255,255,.55); }
  .ad-boss .bx-boss { position:absolute; inset:6%; width:auto !important; height:auto !important; }
  .ad-boss.locked .bx-boss, .ad-boss.dark .bx-boss { filter:brightness(0); }
  .ad-boss .crown { position:absolute; right:-14px; top:-18px; font-size:calc(var(--bz) * .3); }
  .ad-me { position:absolute; left:0; top:0; z-index:3; pointer-events:none; }
  .ad-me .ms { margin:calc(var(--mz) * -1.05) 0 0 calc(var(--mz) * -.5); }
  .ad-lock { position:absolute; inset:0; z-index:4; display:flex; align-items:center; justify-content:center; background:rgba(0,0,0,.45); }
  .ad-lock span { padding:12px 18px; background:#fff; border:5px solid #111; border-radius:18px; font-size:clamp(1.1rem, 5vw, 1.6rem); text-align:center; }
  /* 🌍 The world map: the sea, the islands on a dotted route, your ship */
  .aw-sea { position:relative; flex:1; min-height:0; border:5px solid #111; border-radius:24px; overflow:hidden; box-shadow:0 7px 0 #111;
    background:radial-gradient(circle at 20% 30%, rgba(255,255,255,.18) 0 8%, transparent 9%) 0 0 / 120px 90px,
      radial-gradient(circle at 70% 60%, rgba(255,255,255,.12) 0 6%, transparent 7%) 0 0 / 90px 70px, linear-gradient(#5cc4ff, #1e7fd6); }
  .aw-sea.art { background:#2b90c7 center / contain no-repeat; }
  .aw-sea.art .aw-isle .land, .aw-sea.art .aw-isle .ic { display:none; }
  .aw-sea.art .aw-isle .lbl { top:88%; }
  .aw-sea.art .aw-isle .st { top:auto; bottom:18%; font-size:calc(var(--iz) * .15); }
  .aw-sea.art .aw-isle.locked::before { content:""; position:absolute; inset:-6% -22%; border-radius:50%;
    background:radial-gradient(closest-side, rgba(236,242,248,.95) 55%, rgba(236,242,248,.7) 75%, transparent); }
  .aw-sea.art .aw-isle.locked .lock { top:46%; font-size:calc(var(--iz) * .28); }
  .aw-sea.art .aw-isle.beaten .crown { right:-4%; top:-8%; }
  .aw-sea.art .aw-ship { --sz:calc(var(--iz) * .55); } /* (painted map: a smaller ship, so it fits between the islands) */
  .aw-fish { font-size:clamp(1.2rem, 4vw, 1.8rem); opacity:.7; animation:aw-swim 2.4s ease-in-out infinite alternate; }
  .aw-isle { position:absolute; width:var(--iz); height:var(--iz); margin:calc(var(--iz) / -2) 0 0 calc(var(--iz) / -2); border:0; padding:0; background:none; font:inherit;
    cursor:pointer; touch-action:manipulation; z-index:2; }
  .aw-isle .land { position:absolute; inset:14% 0 6%; border-radius:50%; border:5px solid #111; box-shadow:0 6px 0 rgba(0,0,0,.3);
    background:radial-gradient(ellipse at 50% 35%, var(--g1) 0 46%, var(--g2) 60%, #f4d28a 61% 78%, #e6bd6e 79%); }
  .aw-isle .ic { position:absolute; left:50%; top:30%; transform:translate(-50%, -50%); font-size:calc(var(--iz) * .5); line-height:1; }
  .aw-isle .lbl { position:absolute; left:50%; top:96%; transform:translateX(-50%); white-space:nowrap; font-size:clamp(.8rem, 2.8vw, 1.1rem); padding:2px 8px;
    background:#fff; color:#111; border:3px solid #111; border-radius:99px; -webkit-text-stroke:0; text-shadow:none; }
  .aw-isle .st { position:absolute; left:50%; top:70%; transform:translateX(-50%); font-size:calc(var(--iz) * .16); white-space:nowrap; color:#fff; -webkit-text-stroke:1px #111; paint-order:stroke fill; font-weight:900; }
  .aw-isle .crown { position:absolute; right:0; top:0; font-size:calc(var(--iz) * .32); }
  .aw-isle.locked .land, .aw-isle.locked .ic { filter:grayscale(1) brightness(.85); }
  .aw-isle.locked .lock { position:absolute; left:50%; top:34%; transform:translate(-50%, -50%); font-size:calc(var(--iz) * .26); white-space:nowrap; }
  .aw-isle:not(.locked):active { transform:scale(.95); }
  .aw-ship { position:absolute; left:0; top:0; z-index:3; pointer-events:none; --sz:calc(var(--iz) * .7); --mez:calc(var(--sz) * .5); width:var(--sz); height:var(--sz);
    margin:calc(var(--sz) / -1.2) 0 0 calc(var(--sz) / -2); }
  .aw-ship > * { position:absolute; }
  .aw-ship .hull { left:0; right:0; bottom:0; height:30%; background:linear-gradient(#b8743a 0 50%, #8f5526 50%); border:4px solid #111; clip-path:polygon(0 0, 100% 0, 86% 100%, 14% 100%); }
  .aw-ship .sail { left:44%; bottom:28%; width:46%; height:58%; border:4px solid #111; border-radius:4px 20px 4px 4px; background:repeating-linear-gradient(180deg, #fff 0 18%, #e8173c 18% 30%); }
  .aw-ship .me { left:0; bottom:24%; }
  .aw-ship > * { animation:aw-bob 1.1s ease-in-out infinite alternate; } /* (on the parts: the ship itself is placed with transform) */
  .aw-wake { position:absolute; width:calc(var(--iz) * .22); height:calc(var(--iz) * .1); margin:calc(var(--iz) * -.05) 0 0 calc(var(--iz) * -.11); border-radius:50%;
    border:3px solid rgba(255,255,255,.85); pointer-events:none; z-index:1; animation:aw-wake .9s ease-out forwards; }
  .aw-tap { position:absolute; width:calc(var(--iz) * .5); height:calc(var(--iz) * .25); margin:calc(var(--iz) * -.125) 0 0 calc(var(--iz) * -.25); border-radius:50%;
    border:4px solid #fff; pointer-events:none; z-index:1; animation:aw-tap .7s ease-out forwards; }
  @keyframes aw-wake { from { opacity:.9; transform:scale(.5); } to { opacity:0; transform:scale(1.6); } }
  @keyframes aw-tap { from { opacity:1; transform:scale(.3); } to { opacity:0; transform:scale(1.5); } }
  @keyframes aw-bob { from { translate:0 0; rotate:-3deg; } to { translate:0 -6%; rotate:3deg; } }
  @keyframes aw-swim { to { translate:16px -6px; } }
  /* ⛵ Sailing to an island: sky, sea, the island growing on the horizon, your ship bobbing over the waves */
  .ad-sail { --shz:min(54vw, 44vh, 320px); --mez:calc(var(--shz) * .44); position:relative; flex:1; min-height:0; overflow:hidden; border:5px solid #111; border-radius:24px;
    box-shadow:0 7px 0 #111; background:linear-gradient(#7fd4ff 0 58%, #2f8fe0 58%); cursor:pointer; }
  .ad-sail .sun { position:absolute; left:12%; top:8%; width:14%; aspect-ratio:1; border-radius:50%; background:#fff3a8; box-shadow:0 0 40px 14px rgba(255,240,150,.8); }
  .ad-sail .gull { position:absolute; left:30%; top:16%; font-size:2rem; animation:ad-gull 1.6s ease-in-out infinite alternate; }
  .ad-sail .isle { position:absolute; left:78%; top:60%; width:min(40vw, 300px); transform-origin:50% 100%; }
  .ad-sail .mound { width:100%; aspect-ratio:3; border-radius:50% 50% 0 0 / 100% 100% 0 0; background:#f4d28a; border:5px solid #111; border-bottom:0; }
  .ad-sail .ic { position:absolute; left:50%; bottom:40%; transform:translateX(-50%); font-size:min(22vw, 170px); line-height:1; }
  .ad-sail .ship { position:absolute; left:-30%; bottom:22%; width:var(--shz); height:var(--shz); animation:ad-bob 1.1s ease-in-out infinite alternate; transform-origin:50% 90%; }
  .ad-sail .hull { position:absolute; left:0; right:0; bottom:0; height:30%; background:linear-gradient(#b8743a 0 50%, #8f5526 50%); border:5px solid #111;
    clip-path:polygon(0 0, 100% 0, 86% 100%, 14% 100%); z-index:3; }
  .ad-sail .hull::after { content:""; position:absolute; left:10%; right:10%; top:22%; height:12%; background:#ffd400; }
  .ad-sail .mast { position:absolute; left:58%; bottom:26%; width:5%; height:70%; background:#6b4a1f; border:3px solid #111; z-index:1; }
  .ad-sail .sail { position:absolute; left:32%; bottom:36%; width:52%; height:52%; z-index:2; border:5px solid #111; border-radius:6px 30px 6px 6px;
    background:repeating-linear-gradient(180deg, #fff 0 18%, #e8173c 18% 30%); animation:ad-billow 1.4s ease-in-out infinite alternate; transform-origin:100% 50%; }
  .ad-sail .flag { position:absolute; left:61%; bottom:92%; width:16%; height:9%; background:#ffd400; border:3px solid #111; clip-path:polygon(0 0, 100% 50%, 0 100%); animation:ad-flap .25s ease-in-out infinite alternate; transform-origin:0 50%; }
  .ad-sail .me { position:absolute; left:6%; bottom:24%; z-index:2; }
  .ad-sail .waves { position:absolute; left:0; right:-120px; bottom:0; height:30%; z-index:4; pointer-events:none;
    background:radial-gradient(circle at 30px 0, transparent 26px, #2f8fe0 27px) 0 0 / 60px 100%; border-top:0; animation:ad-waves 1.4s linear infinite; opacity:.95; }
  .ad-sail .waves::before { content:""; position:absolute; left:0; right:0; top:0; height:10px; background:radial-gradient(circle at 30px -14px, transparent 28px, #fff 29px 34px, transparent 35px) 0 0 / 60px 20px; }
  .ad-sail .waves.b { height:14%; z-index:5; animation-duration:1s; filter:brightness(.85); }
  .ad-sail .say { position:absolute; left:50%; top:6%; transform:translateX(-50%); z-index:6; font-size:clamp(1.8rem, 8vw, 3rem); line-height:1; text-align:center; white-space:pre-line; color:#fff;
    -webkit-text-stroke:2px #111; paint-order:stroke fill; text-shadow:0 5px 0 #111; animation:ad-say .6s cubic-bezier(.2,1.8,.4,1) both; }
  @keyframes ad-bob { from { transform:translateY(0) rotate(-4deg); } to { transform:translateY(-6%) rotate(4deg); } }
  @keyframes ad-billow { to { transform:scaleX(.92); } }
  @keyframes ad-flap { to { transform:scaleY(.6); } }
  @keyframes ad-waves { to { transform:translateX(-60px); } }
  @keyframes ad-gull { to { transform:translate(30px, -10px); } }
  @keyframes ad-say { from { transform:translateX(-50%) scale(.3); opacity:0; } }
  @media (prefers-reduced-motion: reduce) { .ad-sail * { animation:none !important; } }
  @keyframes ad-pulse { from { transform:scale(1); box-shadow:0 6px 0 #111, 0 0 0 0 rgba(255,212,0,.9); } to { transform:scale(1.1); box-shadow:0 6px 0 #111, 0 0 0 12px rgba(255,212,0,.25); } }
  /* 🏪 the item shop */
  .ad-shop { position:absolute; z-index:3; width:calc(var(--nz) * 1.15); height:calc(var(--nz) * 1.15); transform:translate(-50%, -50%); border:4px solid #111; border-radius:18px;
    background:repeating-linear-gradient(90deg, #ff5a5a 0 12px, #fff 12px 24px) top / 100% 34% no-repeat, #ffe9a8; box-shadow:0 5px 0 #111; cursor:pointer; padding:0; display:flex; align-items:flex-end; justify-content:center; }
  .ad-shop .aw { font-size:calc(var(--nz) * .62); line-height:1; margin-bottom:4px; }
  .ad-shop:not(.locked) { animation:ad-shopb 1s ease-in-out infinite alternate; }
  .ad-shop.locked { filter:grayscale(1) brightness(.75); }
  @keyframes ad-shopb { to { transform:translate(-50%, -50%) scale(1.08) rotate(3deg); } }
  .ad-shopwin { position:absolute; inset:0; z-index:20; display:flex; align-items:center; justify-content:center; background:rgba(0,0,0,.55); padding:10px; }
  .ad-shopwin .box { position:relative; width:min(560px, 100%); max-height:100%; overflow:auto; background:#fff3cf; border:6px solid #111; border-radius:24px; box-shadow:0 8px 0 #111;
    display:flex; flex-direction:column; align-items:center; gap:8px; padding:0 12px 14px; animation:ad-shopin .4s cubic-bezier(.2,1.6,.4,1); }
  .ad-shopwin .awn { align-self:stretch; height:26px; margin:0 -12px; background:repeating-linear-gradient(90deg, #ff5a5a 0 26px, #fff 26px 52px); border-bottom:4px solid #111;
    border-radius:18px 18px 0 0; -webkit-mask:radial-gradient(circle at 13px 26px, transparent 0, #000 0); }
  .ad-shopwin .keeper { position:relative; width:96px; height:92px; margin-top:4px; }
  .ad-shopwin .keeper .hd { position:absolute; left:8px; top:0; width:80px; height:76px; border-radius:50% 50% 46% 46%; background:#5fd07a; border:4px solid #111; }
  .ad-shopwin .keeper .hd i { position:absolute; top:14px; width:24px; height:24px; border-radius:50%; background:#fff; border:3px solid #111; }
  .ad-shopwin .keeper .hd i::after { content:""; position:absolute; width:10px; height:10px; border-radius:50%; background:#111; left:7px; top:8px; animation:ad-look 2.4s ease-in-out infinite; }
  .ad-shopwin .keeper .hd i:first-child { left:8px; } .ad-shopwin .keeper .hd i:nth-child(2) { right:6px; width:28px; height:28px; top:10px; }
  .ad-shopwin .keeper .hd b { position:absolute; left:50%; top:42px; width:50px; height:16px; transform:translateX(-50%); border-radius:50% 50% 40% 40%; background:#6b3a12;
    -webkit-mask:radial-gradient(circle at 25% 100%, transparent 7px, #000 8px), radial-gradient(circle at 75% 100%, transparent 7px, #000 8px); -webkit-mask-composite:source-in; mask-composite:intersect; }
  .ad-shopwin .keeper .hd u { position:absolute; left:50%; top:58px; width:26px; height:10px; transform:translateX(-50%); border:3px solid #111; border-top:none; border-radius:0 0 14px 14px; background:#c0392b; }
  .ad-shopwin .keeper .apr { position:absolute; left:20px; top:68px; width:56px; height:24px; border:3px solid #111; border-radius:6px 6px 14px 14px;
    background:repeating-linear-gradient(90deg, #3d8bfd 0 8px, #fff 8px 16px); }
  .ad-shopwin .keeper.yay { animation:ad-yay .5s ease-out; } .ad-shopwin .keeper.no { animation:ad-no .4s ease-in-out; }
  .ad-shopwin .say { font-size:clamp(1.1rem, 5vw, 1.6rem); text-align:center; line-height:1.1; }
  .ad-shopwin .purse { font-size:clamp(1.4rem, 6vw, 2rem); background:#fff; border:4px solid #111; border-radius:16px; padding:2px 14px; }
  .ad-shopwin .mine { display:flex; gap:8px; }
  .ad-shopwin .mine .sl { width:44px; height:44px; border:3px solid #111; border-radius:50%; background:#fff; display:flex; align-items:center; justify-content:center; font-size:1.5rem; }
  .ad-shopwin .mine .sl.empty { border-style:dashed; background:rgba(255,255,255,.5); }
  .ad-shopwin .stock { display:grid; grid-template-columns:repeat(4, 1fr); gap:8px; width:100%; }
  .ad-shopwin .it { font:inherit; border:4px solid #111; border-radius:16px; background:#fff; box-shadow:0 4px 0 #111; padding:6px 4px; cursor:pointer; display:flex; flex-direction:column; align-items:center; gap:2px; touch-action:manipulation; }
  .ad-shopwin .it .ic { font-size:2rem; line-height:1; } .ad-shopwin .it .nm { font-size:.7rem; } .ad-shopwin .it .pr { font-size:1rem; background:#ffd400; border:2px solid #111; border-radius:10px; padding:0 6px; }
  .ad-shopwin .it.no { opacity:.5; }
  .ad-shopwin .it:active { transform:translateY(3px); box-shadow:0 1px 0 #111; }
  .ad-shopwin .bye { font:inherit; font-size:1.3rem; border:4px solid #111; border-radius:16px; background:#4dd36b; color:#fff; -webkit-text-stroke:1px #111; box-shadow:0 5px 0 #111; padding:8px 22px; cursor:pointer; }
  @keyframes ad-shopin { from { transform:scale(.4); } }
  @keyframes ad-look { 50% { transform:translateX(-4px); } }
  @keyframes ad-yay { 40% { transform:translateY(-16px) rotate(-6deg); } }
  @keyframes ad-no { 25% { transform:rotate(-8deg); } 75% { transform:rotate(8deg); } }
  /* 🧢 You're the captain: a captain's hat inside your character (so it hops with it) */
  .ad-cap { position:absolute; left:20%; top:-25%; width:60%; height:21%; z-index:6; background:#fff; border:calc(var(--mz) * .025) solid #111;
    border-radius:50% 50% 12% 12% / 80% 80% 20% 20%; box-shadow:inset 0 calc(var(--mz) * -.05) 0 #1d3a8a; display:flex; align-items:center; justify-content:center;
    font-size:calc(var(--mz) * .09); line-height:1; }
  .ms-blitz .ad-cap { top:-9%; }                 /* (Blitz's round head starts lower than a letter's perched eyes) */
  .ms-in:has(.ms-boss) .ad-cap { top:-12%; }
  .ad-cap::after { content:""; position:absolute; left:-14%; right:-14%; bottom:calc(var(--mz) * -.045); height:calc(var(--mz) * .055); background:#111; border-radius:99px; }
  /* 👥 Your crew: every character you've unlocked (up to a few), small, on deck. Kept still (one shared bob) for the iPad. */
  .ad-crew { position:absolute; display:flex; flex-wrap:wrap; align-content:flex-end; justify-content:center; pointer-events:none; }
  .ad-crew .ms { margin:0 calc(var(--cz) * -.1) calc(var(--cz) * -.45); }
  .ad-crew .ms, .ad-crew .ms * { animation:none !important; }
  .aw-ship .ad-crew { left:34%; right:-6%; bottom:22%; --cz:calc(var(--sz) * .27); z-index:1; flex-wrap:nowrap; }
  .ad-sail .ad-crew { left:36%; right:2%; bottom:27%; --cz:calc(var(--shz) * .2); z-index:2; flex-wrap:nowrap; justify-content:flex-start; }
  .ad-sail .ad-crew .ms { margin:0 calc(var(--cz) * -.12) 0 0; }
  .ad-sail .more { position:absolute; left:62%; bottom:80%; z-index:3; background:#fff; border:3px solid #111; border-radius:99px; padding:0 7px;
    font-size:calc(var(--shz) * .075); line-height:1.3; white-space:nowrap; }
  /* 📖 the stolen treasure on the boss's spot */
  .ad-boss .loot { position:absolute; left:-22%; bottom:-14%; font-size:calc(var(--bz) * .36); line-height:1; z-index:3; animation:ad-lootb 1s ease-in-out infinite alternate; }
  .gold-loot { filter:sepia(1) saturate(5) hue-rotate(-12deg) brightness(1.15) drop-shadow(0 0 8px #ffd400); }
  @keyframes ad-lootb { to { transform:translateY(-12%) rotate(8deg); } }
  /* 📖 the story: the boss steals the treasure */
  .ad-story { position:absolute; inset:0; z-index:22; display:flex; align-items:center; justify-content:center; background:rgba(0,0,0,.6); padding:10px; }
  .ad-story .box { width:min(560px, 100%); display:flex; flex-direction:column; align-items:center; gap:10px; background:#fff; border:6px solid #111; border-radius:24px;
    box-shadow:0 8px 0 #111; padding:12px 14px 16px; animation:ad-shopin .4s cubic-bezier(.2,1.6,.4,1); }
  .ad-story .stage { position:relative; width:100%; height:var(--stz); overflow:hidden; border-radius:16px; border:4px solid #111;
    background:radial-gradient(circle at 50% 70%, var(--b1), var(--b2)); }
  .ad-rays { position:absolute; left:50%; top:50%; width:max(200%, 160vh); aspect-ratio:1; translate:-50% -50%; pointer-events:none;
    background:repeating-conic-gradient(rgba(255,255,255,.32) 0 9deg, transparent 9deg 18deg); animation:ad-rays 12s linear infinite; }
  .ad-story .loot { position:absolute; left:50%; bottom:10%; transform:translateX(-50%); font-size:calc(var(--stz) * .42); line-height:1; z-index:2; }
  .ad-story .boss { position:absolute; left:56%; bottom:2%; z-index:1; }
  .ad-story .me { position:absolute; left:42%; bottom:4%; z-index:1; }
  .ad-story .think { position:absolute; left:88%; bottom:62%; padding:.18em .3em; font-size:calc(var(--stz) * .2); line-height:1; background:#fff; border:4px solid #111; border-radius:50%; animation:ad-bob 1.1s ease-in-out infinite alternate; }
  .ad-story .haha { position:absolute; left:52%; top:6%; z-index:3; padding:2px 10px; background:#fff; border:4px solid #111; border-radius:16px; font-size:clamp(1rem, 4.5vw, 1.5rem);
    animation:ad-shopin .3s cubic-bezier(.2,1.6,.4,1); }
  .ad-story .say { font-size:clamp(1.2rem, 5.4vw, 1.9rem); text-align:center; line-height:1.1; white-space:pre-line; min-height:2.2em; }
  .ad-story .go[hidden], .ad-win .go[hidden] { display:none; }
  @keyframes ad-rays { to { rotate:360deg; } }
  /* 🎉 the island won back: the treasure returns, the island parties, new crew come aboard */
  .ad-win { --wz:min(26vw, 21vh, 170px); position:relative; flex:1; min-height:0; overflow:hidden; border:5px solid #111; border-radius:24px; box-shadow:0 7px 0 #111;
    background:radial-gradient(ellipse 80% 60% at 50% 50%, var(--b1) 0 55%, var(--b2) 100%); display:flex; flex-direction:column; align-items:center;
    justify-content:space-around; padding:10px 8px 14px; }
  .ad-win .ad-rays { top:40%; }
  .ad-win .say { position:relative; z-index:2; font-size:clamp(1.5rem, 6.6vw, 2.7rem); text-align:center; line-height:1.05; white-space:pre-line; color:#fff;
    -webkit-text-stroke:2px #111; paint-order:stroke fill; text-shadow:0 5px 0 #111; animation:ad-say .6s cubic-bezier(.2,1.8,.4,1) both; }
  .ad-win .loot { position:relative; z-index:2; font-size:calc(var(--wz) * .85); line-height:1; }
  .ad-win .row { position:relative; z-index:2; display:flex; align-items:flex-end; justify-content:center; gap:calc(var(--wz) * .12); min-height:calc(var(--wz) * 1.1); }
  .ad-win .crit { position:absolute; z-index:1; font-size:clamp(1.6rem, 6vw, 2.6rem); line-height:1; animation:ad-dance .45s ease-in-out infinite alternate; }
  .ad-win .newc { display:flex; flex-direction:column; align-items:center; gap:4px; }
  .ad-win .tag { margin-bottom:calc(var(--wz) * .22); font-size:clamp(.7rem, 2.6vw, .95rem); background:#ffd400; border:3px solid #111; border-radius:99px; padding:1px 8px; white-space:nowrap; }
  .ad-win .go { position:relative; z-index:2; }
  @keyframes ad-dance { from { transform:translateY(0) rotate(-12deg); } to { transform:translateY(-30%) rotate(12deg); } }
  @media (prefers-reduced-motion: reduce) { .ad-rays, .ad-win .crit, .ad-boss .loot { animation:none !important; } }
  /* 🎁 Island finds (js/adventure-finds.js): one more thing on the map for every level cleared; tap them */
  .af { position:absolute; left:0; top:0; z-index:1; width:calc(var(--fz) * var(--fk, 1)); transform:translate(-50%, -100%); border:none; background:none; padding:0; cursor:pointer;
    touch-action:manipulation; -webkit-tap-highlight-color:transparent; }
  .af .fo-face { display:block; position:relative; }
  .af .fo-face::after { content:""; position:absolute; left:14%; right:14%; bottom:-4%; height:9%; background:rgba(0,0,0,.2); border-radius:50%; z-index:-1; pointer-events:none; }
  .af .fo-in { display:block; transform-origin:50% 100%; animation:af-bob 1.2s ease-in-out infinite alternate; animation-delay:var(--fd, 0s); }
  .af svg { display:block; width:100%; height:auto; overflow:visible; }
  .af .emo { display:block; text-align:center; font-size:calc(var(--fz) * var(--fk, 1) * .9); line-height:1.1; filter:drop-shadow(0 3px 0 rgba(0,0,0,.25)); }
  .af .fo-bub { position:absolute; left:50%; bottom:100%; z-index:5; transform:translate(-50%, -4px); white-space:nowrap; background:#fff; color:#222; border:3px solid #333; border-radius:14px;
    padding:2px 10px; font-family:"Dash A", system-ui, sans-serif; font-weight:800; letter-spacing:.03em; font-size:clamp(14px, 2.4vw, 22px); line-height:1.2; pointer-events:none;
    animation:af-bubin 1.9s ease-out forwards; }
  .af .fo-burst { position:absolute; left:50%; top:10%; font-size:min(5vw, 30px); pointer-events:none; animation:af-burst 1.3s ease-out forwards; }
  .af .new { position:absolute; left:50%; top:-14%; transform:translateX(-50%); z-index:4; padding:1px 8px; background:#ffd400; border:3px solid #111; border-radius:99px; white-space:nowrap;
    font-size:clamp(.75rem, 2.2vw, 1rem); line-height:1.2; pointer-events:none; animation:af-newtag .7s ease-in-out infinite alternate; }
  .af.appear .fo-face { animation:af-appear .9s cubic-bezier(.2,1.7,.4,1) both; }
  .af.hidden { visibility:hidden; }
  .af .spark { position:absolute; left:50%; top:50%; font-size:min(4.5vw, 26px); pointer-events:none; animation:af-spark .9s ease-out forwards; }
  .af.af-hop .fo-in { animation:af-hop .8s ease-in-out; }
  .af.af-spin .fo-in { animation:af-spin .9s ease-in-out; transform-origin:50% 55%; }
  .af.af-wiggle .fo-in { animation:af-wiggle .9s ease-in-out; }
  .af.af-swing .fo-in { animation:af-swing 1.4s ease-in-out; transform-origin:50% 0; }
  .af.af-float .fo-in { animation:af-float 1.8s ease-in-out; }
  .af.af-dive .fo-in { animation:af-dive 1.3s ease-in-out; }
  .af.af-pop .fo-in { animation:af-pop .7s cubic-bezier(.2,1.7,.4,1); }
  .af.af-shake .fo-in { animation:af-shake .7s ease-in-out; }
  .af.af-launch .fo-in { animation:af-launch 2s ease-in; }
  .af.af-bounce .fo-in { animation:af-bounce 1.3s ease-out; }
  .af.af-grow .fo-in { animation:af-grow 1.6s ease-in-out; }
  .af.af-slide .fo-in { animation:af-slide 1.6s ease-in-out; }
  .af.af-flip .fo-in { animation:af-flip .8s ease-in-out; transform-origin:50% 55%; }
  .af.af-wag .fo-in { animation:af-hop .8s ease-in-out; }
  .af .k-tail, .af .k-jack, .af .k-tongue { transform-box:fill-box; }
  .af .k-tail { transform-origin:0 100%; animation:af-tail .5s ease-in-out infinite alternate; }
  .af.af-wag .k-tail { animation-duration:.12s; }
  .af .k-tongue { transform-origin:50% 0; animation:af-tongue 1.4s steps(1) infinite; }
  .af .k-jack { transform-origin:50% 100%; transform:translateY(55%) scale(.5); }
  .af.af-jack .k-jack { animation:af-jack 1.6s cubic-bezier(.2,1.6,.4,1); }
  @keyframes af-bob { to { transform:translateY(-4%); } }
  @keyframes af-bubin { 0% { opacity:0; transform:translate(-50%, 6px) scale(.6); } 12% { opacity:1; transform:translate(-50%, -4px) scale(1); } 85% { opacity:1; } 100% { opacity:0; } }
  @keyframes af-burst { 0% { opacity:0; transform:translate(-50%, 0) scale(.4); } 20% { opacity:1; } 100% { opacity:0; transform:translate(calc(-50% + var(--dx)), -160%) scale(1.2); } }
  @keyframes af-newtag { to { transform:translateX(-50%) scale(1.12) rotate(-4deg); } }
  @keyframes af-appear { 0% { transform:scale(0) rotate(-30deg); } 100% { transform:scale(1) rotate(0); } }
  @keyframes af-spark { 0% { opacity:1; transform:translate(-50%, -50%) scale(.3); } 100% { opacity:0; transform:translate(calc(-50% + var(--sx)), calc(-50% + var(--sy))) scale(1.1); } }
  @keyframes af-hop { 0%, 100% { transform:none; } 25% { transform:translateY(-34%) scale(.95, 1.06); } 50% { transform:translateY(0) scale(1.08, .92); } 72% { transform:translateY(-16%); } }
  @keyframes af-spin { to { transform:rotate(360deg); } }
  @keyframes af-wiggle { 20% { transform:rotate(-12deg); } 40% { transform:rotate(12deg); } 60% { transform:rotate(-9deg); } 80% { transform:rotate(7deg); } }
  @keyframes af-swing { 20% { transform:rotate(22deg); } 45% { transform:rotate(-18deg); } 70% { transform:rotate(10deg); } 88% { transform:rotate(-4deg); } }
  @keyframes af-float { 40% { transform:translate(10%, -120%) rotate(8deg); } 60% { transform:translate(-8%, -110%) rotate(-8deg); } }
  @keyframes af-dive { 30% { transform:translate(10%, -70%) rotate(-30deg); } 60% { transform:translate(30%, -20%) rotate(40deg); } 80% { transform:translate(10%, 4%) rotate(10deg); } }
  @keyframes af-pop { 40% { transform:scale(1.45) rotate(-8deg); } }
  @keyframes af-shake { 15%, 45%, 75% { transform:translateX(-9%) rotate(-4deg); } 30%, 60%, 90% { transform:translateX(9%) rotate(4deg); } }
  @keyframes af-launch { 0% { transform:none; } 10% { transform:translateX(-3%); } 15% { transform:translateX(3%); } 45% { transform:translateY(-900%); opacity:1; } 46% { transform:translateY(-900%); opacity:0; }
    70% { transform:translateY(120%); opacity:0; } 71% { opacity:1; transform:translateY(120%) scale(.2); } 100% { transform:none; } }
  @keyframes af-bounce { 15% { transform:translateY(-60%); } 30% { transform:translateY(0) scale(1.1, .9); } 45% { transform:translateY(-32%); } 60% { transform:translateY(0) scale(1.05, .95); } 75% { transform:translateY(-12%); } }
  @keyframes af-grow { 35%, 65% { transform:scale(1.5, 1.7); } }
  @keyframes af-slide { 0% { transform:none; } 40% { transform:translateX(70%) rotate(6deg); } 50% { transform:translateX(70%) scaleX(-1); } 90% { transform:translateX(0) scaleX(-1); } 100% { transform:none; } }
  @keyframes af-flip { 50% { transform:translateY(-60%) rotate(180deg); } 100% { transform:rotate(360deg); } }
  @keyframes af-tail { from { transform:rotate(-12deg); } to { transform:rotate(14deg); } }
  @keyframes af-tongue { 0% { transform:scaleY(1); } 50% { transform:scaleY(0); } }
  @keyframes af-jack { 0% { transform:translateY(55%) scale(.5); } 30%, 80% { transform:translateY(-10%) scale(1.15); } 100% { transform:translateY(55%) scale(.5); } }
  @media (prefers-reduced-motion: reduce) { .af .fo-in, .af .k-tail { animation:none !important; } }
  `;
  let cssDone = false;
  function injectCss() { if (cssDone) return; cssDone = true; const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); }

  const C = () => window.Core;
  const F = () => window.FrameAPI;
  const load = () => { const p = C().storage.get(KEY, null) || {}; return { ...p, stars: p.stars || {}, at: p.at, spent: p.spent || 0, shops: p.shops || {}, story: p.story || {} }; }; // story: { jungle: true } once the boss has stolen its treasure // spent: ⭐ spent in the item shops; shops: { jungle: true } once a shop has popped up // at: the island your ship is at
  const starsOf = (p, i, j) => p.stars[`${ISLANDS[i].id}-${j}`] || 0;
  const islandOpen = () => true; // (the teacher, 2026-11-30: every island is open from the start; play them in any order)
  const levelOpen = (p, i, j) => islandOpen(p, i) && (j === 0 || starsOf(p, i, j - 1) > 0);
  // The level to play next on an island (the first not yet passed), or the boss once all are.
  const nextLevel = (p, i) => { for (let j = 0; j < LEVELS; j++) if (!starsOf(p, i, j)) return j; return LEVELS - 1; };

  let root = null, shown = 0, hop = null, quiet = false, sailTo = null;

  // 🧢 You, the captain: your character with a captain's hat (inside its bobbing part, so it hops along).
  function captain(size) {
    const m = window.Mascot.el(size);
    const hat = document.createElement("div");
    hat.className = "ad-cap"; hat.textContent = "⚓";
    (m.querySelector(".ms-in") || m).appendChild(hat);
    return m;
  }
  // 👥 Your crew (the teacher's idea): the characters you've unlocked, small, on deck. The Adventure letters
  // (V–Z) first, then the newest; `more` is how many didn't fit.
  function crew(max, cls) {
    const M = window.Mascot, me = M.current();
    const ids = (C().storage.get("wwe.chars", []) || []).filter((id) => id !== me && M.isUnlocked(id));
    const isle = new Set(M.CHARS.filter((c) => c.unlock === "island").map((c) => c.id));
    const order = [...ids.filter((id) => isle.has(id)), ...ids.filter((id) => !isle.has(id)).reverse()];
    const row = document.createElement("div");
    row.className = "ad-crew" + (cls ? ` ${cls}` : "");
    order.slice(0, max).forEach((id) => row.appendChild(M.el("var(--cz)", id)));
    return { row, more: Math.max(0, order.length - max) };
  }

  // The frame reports a level's stars (best kept). A first pass makes your character hop on next time.
  function record(adv, stars) {
    if (adv.explore) { window.Explore.record(adv, stars); return; } // 🏘️ an Explore level
    const p = load();
    const k = `${adv.island}-${adv.level}`;
    const before = p.stars[k] || 0;
    if (stars > before) p.stars[k] = stars;
    C().storage.set(KEY, p);
    if (!before && stars) hop = { island: adv.island, from: adv.level };
    // A boss beaten for the first time: next time the map opens, you sail to the next island.
    const i = ISLANDS.findIndex((x) => x.id === adv.island);
    void i; // (no auto-sail any more: the islands are open in any order)
  }

  // opts.sail: start with the ship sailing to the island (starting Adventure from the title menu).
  function open(islandId, opts = {}) {
    if (islandId && String(islandId).startsWith("town-")) { window.Explore.open(islandId); return; } // 🏘️ back to the Explore room
    injectCss();
    if (!root) { root = document.createElement("div"); root.id = "adventure"; document.body.appendChild(root); }
    root.hidden = false;
    F().hideAll();
    // (No music here: the world map plays its own tune, an island map that island's: world() / render().)
    const p = load();
    // Show the island just played, else the furthest one that's open.
    // A boss just beaten: the world map, and the ship sets off to the next island by itself.
    if (sailTo != null) { const t = sailTo; sailTo = null; world({ autoTo: t }); return; }
    // From the title menu: the world map.
    if (!islandId) { world({}); return; }
    let i = ISLANDS.findIndex((x) => x.id === (islandId || (hop && hop.island)));
    if (i < 0) i = 0;
    shown = i;
    if (opts.sail) sail(i, render); else render();
    void p;
  }

  // 🌍 THE WORLD MAP (the teacher's idea): the sea with all the islands on a dotted route, your character on
  // their ship beside the island they're at. Tap an open island: the ship sails there, then the close-up
  // SAILING TO… scene, then that island's map. Locked islands are grey under clouds with a 🔒.
  const WORLD = [[13, 86], [38, 80], [63, 87], [87, 80], [80, 52], [52, 56], [22, 50], [16, 18], [46, 22], [80, 18]]; // % positions, in route order (no picture)
  // 🖼️ The painted world map (2026-12-21, your picture, img/maps/world.webp, 1344×756): every island is drawn in it,
  // so the buttons sit on top of the drawings. Where each island's middle is, in % of the picture.
  const WORLD_ART = { src: "img/maps/world.webp", w: 1344, h: 756, at: {
    jungle: [13, 59], ninja: [85, 19], funfair: [31, 37], nursery: [50, 61], cottage: [68, 38],
    sea: [86, 60], space: [14, 19], frosty: [50, 17], sands: [70, 81], stadium: [30, 83] } };
  // 🎵 Music (2026-12-19, you asked): the world map (and the sailing scene) plays music/adventure/adventure-world.mp3
  // (the menu tune until that file exists); an island's own track starts when you arrive on its map, and the
  // same track carries on into its levels (frame.js runTrack plays island-<id> too, so it doesn't restart).
  let onWorld = false;
  function worldMusic() {
    onWorld = true;
    if (!window.Music) return;
    Music.has("adventure-world").then((ok) => { if (onWorld) Music.play(ok ? "adventure-world" : "menu"); });
  }
  function islandMusic(isl) {
    onWorld = false;
    if (!window.Music) return;
    Music.play(`island-${isl.id}`);
    Music.setRate(1); // (back to normal speed after a sped-up level)
  }
  function world(opts) {
    worldMusic();
    const p = load();
    let at = typeof p.at === "number" && islandOpen(p, p.at) ? p.at : 0;
    if (typeof p.at !== "number") { while (at + 1 < ISLANDS.length && islandOpen(p, at + 1)) at++; }
    F().setTheme(1);
    root.innerHTML = "";
    const top = document.createElement("div");
    top.className = "ad-top";
    const x = document.createElement("button"); x.className = "ad-x"; x.textContent = "✕"; x.setAttribute("aria-label", "Back");
    x.addEventListener("click", close);
    const title = document.createElement("div"); title.className = "ad-title";
    title.innerHTML = '<div class="nm shout"></div>';
    title.firstChild.textContent = TEXT.worldTitle;
    let total = 0;
    ISLANDS.forEach((_, a) => { for (let j = 0; j < LEVELS; j++) total += Math.min(3, starsOf(p, a, j)); });
    const tot = document.createElement("div"); tot.className = "ad-total shout"; tot.textContent = TEXT.stars(total, ISLANDS.length * LEVELS * 3);
    top.append(x, title, tot);
    const sea = document.createElement("div");
    sea.className = "aw-sea";
    root.append(top, sea);
    const W = sea.clientWidth, H = sea.clientHeight;
    const art = ISLANDS.every((isl) => WORLD_ART.at[isl.id]);
    // The picture fits whole (contain), centred, with its own sea colour around it, so no island is ever cut off.
    const fs = Math.min(W / WORLD_ART.w, H / WORLD_ART.h), ox = (W - WORLD_ART.w * fs) / 2, oy = (H - WORLD_ART.h * fs) / 2;
    const iz = art ? Math.max(56, WORLD_ART.w * fs * 0.15) : Math.max(64, Math.min(W * 0.17, H * 0.23, 140)); // (10 islands: a little smaller)
    sea.style.setProperty("--iz", `${iz}px`);
    if (art) { sea.classList.add("art"); sea.style.backgroundImage = `url(${WORLD_ART.src})`; }
    const pt = (k) => {
      if (!art) return { x: (WORLD[k][0] / 100) * W, y: (WORLD[k][1] / 100) * H };
      const [px, py] = WORLD_ART.at[ISLANDS[k].id];
      return { x: ox + (px / 100) * WORLD_ART.w * fs, y: oy + (py / 100) * WORLD_ART.h * fs };
    };
    // The sea route between the islands.
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "ad-path");
    let d = `M${pt(0).x} ${pt(0).y}`;
    for (let k = 1; k < ISLANDS.length; k++) { const a = pt(k - 1), b = pt(k); d += ` Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + (k % 2 ? 50 : -50)} ${b.x} ${b.y}`; }
    svg.innerHTML = ""; // (no route line: the islands are open in any order)
    sea.appendChild(svg);
    if (!art) ["🐟", "🐳", "⛵", "🐙", "🦈"].forEach((e, k) => {
      const f = document.createElement("div"); f.className = "ad-deco aw-fish"; f.textContent = e;
      f.style.left = `${[55, 90, 8, 48, 92][k]}%`; f.style.top = `${[88, 46, 38, 12, 90][k]}%`;
      f.style.animationDelay = `${-k * 0.7}s`;
      sea.appendChild(f);
    });
    ISLANDS.forEach((isl, k) => {
      const open = islandOpen(p, k);
      let s = 0;
      for (let j = 0; j < LEVELS; j++) s += Math.min(3, starsOf(p, k, j));
      const b = document.createElement("button");
      b.className = "aw-isle" + (open ? "" : " locked") + (starsOf(p, k, LEVELS - 1) ? " beaten" : "");
      b.style.setProperty("--g1", isl.bg[0]); b.style.setProperty("--g2", isl.bg[1]);
      const c = pt(k);
      b.style.left = `${c.x}px`; b.style.top = `${c.y}px`;
      b.innerHTML = `<div class="land"></div><div class="ic"></div><div class="lbl shout"></div><div class="st"></div>${open ? "" : '<div class="lock">☁️🔒☁️</div>'}` +
        (starsOf(p, k, LEVELS - 1) ? '<div class="crown">🥇</div>' : "");
      b.querySelector(".ic").textContent = isl.icon;
      b.querySelector(".lbl").textContent = isl.name;
      b.querySelector(".st").textContent = open ? `⭐ ${s}` : "";
      b.setAttribute("aria-label", open ? isl.name : `${isl.name}, locked`);
      b.addEventListener("click", () => {
        C().unlock();
        if (!open) { C().sfx.tone(200, 0.1, "square", 0.08); b.animate([{ rotate: "0deg" }, { rotate: "-6deg" }, { rotate: "6deg" }, { rotate: "0deg" }], { duration: 300 }); return; }
        go(k);
      });
      sea.appendChild(b);
    });
    // Your ship, moored beside the island you're at.
    const ship = document.createElement("div");
    ship.className = "aw-ship";
    ship.innerHTML = '<div class="sail"></div><div class="me"></div><div class="hull"></div>';
    ship.querySelector(".me").appendChild(captain("var(--mez)"));
    ship.insertBefore(crew(3).row, ship.querySelector(".me"));
    sea.appendChild(ship);
    const dock = (k) => { const c = pt(k); return { x: c.x - iz * (art ? 0.85 : 0.75), y: c.y + iz * (art ? -0.25 : 0.3) }; }; // (painted map: beside the island, clear of its name)
    let facing = 1; // (1 → right, -1 ← left: the ship turns to face where it's going)
    const place = (q) => { ship.style.transform = `translate(${q.x}px, ${q.y}px)` + (facing < 0 ? " scaleX(-1)" : ""); };
    let busy = false;
    // ⛵ Tap the sea to sail (2026-12-21, your idea): tap anywhere on the sea and the ship sails there, going
    // around the islands (each island is a no-go circle; a path is found on a grid, then straightened out).
    // It only docks when you tap an island. Tap again while sailing and it changes course.
    // An island's no-go oval: the island and its name tag below it, nudged down because the ship is drawn above
    // the point it sails on (the dock sits just outside it).
    const RX = iz * 0.62, RY = iz * 0.72; // (top edge at the top of the drawing; bottom edge a ship's height below the name)
    const rocks = ISLANDS.map((_, k) => { const c = pt(k); return { x: c.x, y: c.y + iz * 0.22 }; });
    const ov = (q, c) => Math.hypot((q.x - c.x) / RX, (q.y - c.y) / RY);
    const wet = (q, r = 1) => q.x > 4 && q.y > 4 && q.x < W - 4 && q.y < H - 4 && rocks.every((c) => ov(q, c) >= r);
    const clear = (a, b, r = 1) => { // does the straight line a→b keep out of every island?
      const n = Math.max(2, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 6));
      for (let i = 1; i < n; i++) if (!wet({ x: a.x + (b.x - a.x) * i / n, y: a.y + (b.y - a.y) * i / n }, r * 0.97)) return false;
      return true;
    };
    // The nearest clear water to a point (the islands are packed close, so a dock or a tap can land in a
    // neighbour's oval).
    function nearestWet(q) {
      if (wet(q)) return q;
      for (let d = 6; d < Math.max(W, H); d += 6) {
        for (let k = 0; k < 24; k++) {
          const a = (k / 24) * Math.PI * 2, t = { x: q.x + Math.cos(a) * d, y: q.y + Math.sin(a) * d };
          if (wet(t, 1.02)) return t;
        }
      }
      return q;
    }
    // Each island's berth: the clear water nearest its dock where the ship doesn't cover any island's name.
    place({ x: 0, y: 0 });
    const sb = sea.getBoundingClientRect(), s0 = ship.getBoundingClientRect();
    const names = [...sea.querySelectorAll(".aw-isle .lbl")].map((n) => n.getBoundingClientRect());
    const hidesName = (q) => names.some((n) => s0.left + q.x < n.right + 3 && s0.right + q.x > n.left - 3 && s0.top + q.y < n.bottom + 3 && s0.bottom + q.y > n.top - 3);
    const inside = (q) => s0.left + q.x > sb.left && s0.right + q.x < sb.right && s0.top + q.y > sb.top && s0.bottom + q.y < sb.bottom;
    const berth = ISLANDS.map((_, k) => {
      const q = dock(k);
      for (const r of [1, 0.85, 0.7]) for (let d = 0; d < iz * 1.1; d += 6) for (let j = 0; j < (d ? 24 : 1); j++) {
        const a = (j / 24) * Math.PI * 2, t = { x: q.x + Math.cos(a) * d, y: q.y + Math.sin(a) * d };
        if (wet(t, r) && inside(t) && !hidesName(t)) return t;
      }
      return nearestWet(q);
    });
    let pos = berth[at];
    place(pos);
    // A path round the islands. Where they're packed too close to squeeze between, it tries again with
    // smaller ovals before giving up and going straight.
    function route(a, b) {
      for (const r of [1, 0.85, 0.7, 0.55]) { const p = findPath(a, b, r); if (p) return p; }
      return [b];
    }
    function findPath(a, b, r) {
      if (clear(a, b, r)) return [b];
      const G = Math.max(10, iz * 0.12), cols = Math.ceil(W / G), rows = Math.ceil(H / G);
      const cell = (q) => Math.min(cols - 1, Math.max(0, Math.floor(q.x / G))) + Math.min(rows - 1, Math.max(0, Math.floor(q.y / G))) * cols;
      const mid = (i) => ({ x: (i % cols + 0.5) * G, y: (Math.floor(i / cols) + 0.5) * G });
      const s0 = cell(a), g0 = cell(b);
      const h = (i) => { const m = mid(i), e = mid(g0); return Math.hypot(m.x - e.x, m.y - e.y); };
      const dist = new Map([[s0, 0]]), from = new Map(), open = [s0], done = new Set();
      while (open.length) {
        let bi = 0;
        for (let j = 1; j < open.length; j++) if (dist.get(open[j]) + h(open[j]) < dist.get(open[bi]) + h(open[bi])) bi = j;
        const c = open.splice(bi, 1)[0];
        if (c === g0) break;
        if (done.has(c)) continue;
        done.add(c);
        const cx = c % cols, cy = Math.floor(c / cols);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = cx + dx, ny = cy + dy;
          if ((!dx && !dy) || nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
          const n = nx + ny * cols;
          if (done.has(n) || (n !== g0 && !wet(mid(n), r))) continue;
          if (dx && dy && (!wet(mid(cx + dx + cy * cols), r) || !wet(mid(cx + (cy + dy) * cols), r))) continue; // (no cutting corners)
          const nd = dist.get(c) + (dx && dy ? 1.414 : 1) * G;
          if (!dist.has(n) || nd < dist.get(n)) { dist.set(n, nd); from.set(n, c); open.push(n); }
        }
      }
      if (!from.has(g0)) return null;
      const cells = [];
      for (let c = g0; c !== s0; c = from.get(c)) cells.unshift(mid(c));
      cells[cells.length - 1] = b;
      // Straighten it out: from each point, jump to the furthest point still in a clear line.
      const out = [];
      let cur = a, i = 0;
      while (i < cells.length) {
        let j = cells.length - 1;
        while (j > i && !clear(cur, cells[j], r)) j--;
        out.push(cells[j]); cur = cells[j]; i = j + 1;
      }
      return out;
    }
    let path = [], then = null, sailing = false, lastT = 0, wakeT = 0;
    const speed = Math.max(140, iz * 2.4); // px a second
    function steer(ts) {
      if (!root.contains(ship)) { sailing = false; return; }
      const dt = lastT ? Math.min(0.05, (ts - lastT) / 1000) : 0;
      lastT = ts;
      let step = speed * dt;
      while (step > 0 && path.length) {
        const t = path[0], dx = t.x - pos.x, dy = t.y - pos.y, d = Math.hypot(dx, dy);
        if (Math.abs(dx) > 2) facing = dx < 0 ? -1 : 1;
        if (d <= step) { pos = { ...t }; path.shift(); step -= d; } else { pos = { x: pos.x + dx / d * step, y: pos.y + dy / d * step }; step = 0; }
      }
      place(pos);
      if ((wakeT += dt) > 0.12 && path.length) { wakeT = 0; wake(pos); }
      if (path.length) { requestAnimationFrame(steer); return; }
      sailing = false; lastT = 0;
      ship.classList.remove("go");
      const f = then; then = null;
      if (f) f();
    }
    function sailTo(b, onArrive) {
      path = reduce() ? [b] : route(pos, b);
      then = onArrive || null;
      ship.classList.add("go");
      if (!sailing) { sailing = true; lastT = 0; requestAnimationFrame(steer); }
    }
    function wake(q) {
      const w = document.createElement("div");
      w.className = "aw-wake";
      w.style.left = `${q.x}px`; w.style.top = `${q.y}px`;
      sea.appendChild(w);
      setTimeout(() => w.remove(), 900);
    }
    sea.addEventListener("pointerdown", (e) => {
      if (busy || e.target.closest(".aw-isle")) return;
      C().unlock();
      const r = sea.getBoundingClientRect();
      let q = { x: e.clientX - r.left, y: e.clientY - r.top };
      // A tap on land: the nearest bit of sea beside it.
      const c = rocks.find((k) => ov(q, k) < 1);
      if (c) { const d = ov(q, c) || 0.01; q = { x: c.x + (q.x - c.x) / d * 1.05, y: c.y + (q.y - c.y) / d * 1.05 }; }
      q = nearestWet({ x: Math.min(W - 8, Math.max(8, q.x)), y: Math.min(H - 8, Math.max(8, q.y)) });
      const m = document.createElement("div");
      m.className = "aw-tap";
      m.style.left = `${q.x}px`; m.style.top = `${q.y}px`;
      sea.appendChild(m);
      setTimeout(() => m.remove(), 700);
      C().sfx.noise(0.25, "lowpass", 900, 300, 0.15); // splash
      sailTo(q);
    });
    function go(k) {
      if (busy) return;
      busy = true;
      const q = load();
      q.at = k;
      C().storage.set(KEY, { ...q, at: k });
      const b = berth[k];
      const there = Math.hypot(pos.x - b.x, pos.y - b.y) < 4;
      if (k === at && there && !sailing) { shown = k; render(); return; } // already docked there: straight to the island (no sailing again)
      C().sfx.tone(196, 0.3, "square", 0.08); C().sfx.tone(196, 0.3, "square", 0.08, 0.35); // toot toot
      for (let n = 0; n < 2; n++) C().sfx.noise(0.8, "lowpass", 600, 300, 0.22, n * 0.8);
      const back = k === at; // (back to the island you're at: no SAILING TO… scene)
      sailTo(b, () => { at = k; setTimeout(() => { if (back) { shown = k; render(); } else sail(k, () => { shown = k; render(); }); }, reduce() ? 20 : 250); });
    }
    if (opts.autoTo != null) setTimeout(() => { if (root.contains(ship)) go(opts.autoTo); }, 900);
    C().say(TEXT.worldSay);
  }

  // ⛵ Your character on a little sailing ship, bobbing over the waves towards the island as it grows on the
  // horizon (the teacher's idea); then the map. A tap skips it.
  function sail(i, then) {
    const isl = ISLANDS[i];
    F().setTheme(1);
    root.innerHTML = "";
    const sc = document.createElement("div");
    sc.className = "ad-sail";
    sc.innerHTML = `<div class="sun"></div><div class="gull">🐦</div><div class="isle"><div class="mound"></div><div class="ic"></div></div>` +
      `<div class="ship"><div class="mast"></div><div class="sail"></div><div class="flag"></div><div class="me"></div><div class="hull"></div></div>` +
      `<div class="waves"></div><div class="waves b"></div><div class="say shout"></div>`;
    sc.querySelector(".ic").textContent = isl.icon;
    sc.querySelector(".say").textContent = TEXT.sailing(isl.name);
    const me = captain("var(--mez)");
    window.Mascot.mood(me, "cheer");
    sc.querySelector(".me").appendChild(me);
    // The crew along the rail (up to 4), and a flag with how many more are below deck.
    const cr = crew(4), shipEl = sc.querySelector(".ship");
    shipEl.insertBefore(cr.row, sc.querySelector(".hull"));
    if (cr.more) { const f = document.createElement("div"); f.className = "more shout"; f.textContent = `+${cr.more}`; shipEl.appendChild(f); }
    root.appendChild(sc);
    const isle = sc.querySelector(".isle"), ship = sc.querySelector(".ship");
    const ms = reduce() ? 1 : 3600;
    isle.animate([{ transform: "translate(-50%, -100%) scale(.25)" }, { transform: "translate(-50%, -100%) scale(1)" }], { duration: ms, easing: "ease-in", fill: "forwards" });
    ship.animate([{ left: "-30%" }, { left: "32%" }], { duration: ms, easing: "ease-out", fill: "forwards" });
    const { tone, noise, sweep } = C().sfx;
    [0, 0.35].forEach((t) => tone(196, 0.3, "square", 0.08, t)); // toot toot!
    for (let k = 0; k < 4; k++) noise(0.8, "lowpass", 600, 300, 0.25, k * 0.9); // whoosh of the waves
    sweep(1800, 2400, 0.15, "sine", 0.05, 1.2); sweep(2200, 1700, 0.15, "sine", 0.05, 1.4); // a gull
    C().say(TEXT.sailing(isl.name).replace("\n", " ").toLowerCase());
    let left = false;
    const go = () => { if (left) return; left = true; clearTimeout(t); sc.removeEventListener("pointerdown", go); tone(523, 0.1, "triangle", 0.1); tone(784, 0.14, "triangle", 0.1, 0.1); then(); };
    const t = setTimeout(go, ms + 700);
    sc.addEventListener("pointerdown", go);
  }
  const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function close() {
    onWorld = false;
    if (root) { root.hidden = true; root.innerHTML = ""; }
    F().goTitle();
  }

  function render() {
    const p = load(), i = shown, isl = ISLANDS[i];
    const B = window.Boss.BOSSES[isl.boss];
    islandMusic(isl);
    root.innerHTML = "";
    F().setTheme(i + 1);
    // Top bar: ✕, ◀ island ▶, total stars.
    const top = document.createElement("div");
    top.className = "ad-top";
    const x = document.createElement("button"); x.className = "ad-x"; x.textContent = "✕"; x.setAttribute("aria-label", "Back");
    x.addEventListener("click", () => { C().unlock(); world({}); }); // (back to the world map)
    const title = document.createElement("div"); title.className = "ad-title";
    const prev = document.createElement("button"); prev.className = "ad-arrow"; prev.textContent = "◀"; prev.disabled = i === 0;
    const next = document.createElement("button"); next.className = "ad-arrow"; next.textContent = "▶"; next.disabled = i === ISLANDS.length - 1;
    prev.addEventListener("click", () => { C().unlock(); shown = Math.max(0, i - 1); hop = null; render(); });
    next.addEventListener("click", () => { C().unlock(); shown = Math.min(ISLANDS.length - 1, i + 1); hop = null; render(); });
    const nm = document.createElement("div"); nm.className = "nm shout"; nm.textContent = `${isl.icon} ${isl.name}`;
    title.append(nm); // (islands are chosen on the world map now)
    void prev; void next;
    let total = 0;
    ISLANDS.forEach((_, a) => { for (let j = 0; j < LEVELS; j++) total += Math.min(3, starsOf(p, a, j)); });
    const tot = document.createElement("div"); tot.className = "ad-total shout"; tot.textContent = TEXT.stars(total, ISLANDS.length * LEVELS * 3);
    top.append(x, title, tot);

    // The map: decorations, the dotted path, the level buttons, the boss, and you.
    const map = document.createElement("div");
    map.className = "ad-map";
    map.style.setProperty("--b1", isl.bg[0]); map.style.setProperty("--b2", isl.bg[1]);
    root.append(top, map);
    const W = map.clientWidth, H = map.clientHeight;
    const nz = Math.max(48, Math.min(W * 0.14, H * 0.1, 76));
    map.style.setProperty("--nz", `${nz}px`);
    map.style.setProperty("--bz", `${nz * 1.7}px`);
    if (isl.art) { map.classList.add("art"); map.style.setProperty("--art", `url("${isl.art}")`); }
    if (!isl.art) [[8, 12], [88, 22], [10, 62], [86, 46], [70, 90], [36, 18], [90, 84], [8, 96]].forEach(([dx, dy], k) => {
      const d = document.createElement("div"); d.className = "ad-deco"; d.textContent = isl.deco[k % isl.deco.length];
      d.style.left = `${dx}%`; d.style.top = `${dy}%`;
      map.appendChild(d);
    });
    const pt = (j) => ({ x: (SPOTS[j][0] / 100) * W, y: (SPOTS[j][1] / 100) * H });
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "ad-path");
    let d = `M${pt(0).x} ${pt(0).y}`;
    for (let j = 1; j < LEVELS; j++) { const a = pt(j - 1), b = pt(j); d += ` Q${(a.x + b.x) / 2 + (j % 2 ? 40 : -40)} ${(a.y + b.y) / 2} ${b.x} ${b.y}`; }
    svg.innerHTML = `<path d="${d}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="16" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff8d6" stroke-width="9" stroke-dasharray="2 18" stroke-linecap="round"/>`;
    map.appendChild(svg);
    const nextJ = nextLevel(p, i);
    for (let j = 0; j < LEVELS; j++) {
      const isBoss = j === LEVELS - 1;
      const open = levelOpen(p, i, j), s = starsOf(p, i, j);
      const n = document.createElement("button");
      n.className = "ad-node" + (isBoss ? " ad-boss" : "") + (!open ? " locked" : s ? " done" : j === nextJ ? " next" : "");
      const at = pt(j);
      n.style.left = `${at.x}px`; n.style.top = `${at.y}px`;
      if (isBoss) {
        n.appendChild(window.Boss.el(isl.boss, nz * 1.5));
        if (!open) n.classList.add("dark");
        if (s) n.insertAdjacentHTML("beforeend", '<span class="crown">🥇</span>');
        // 📖 the treasure it stole, until you win it back
        else if (p.story[isl.id] && LOOT[isl.id]) n.insertAdjacentHTML("beforeend", `<span class="loot${LOOT[isl.id].gold ? " gold-loot" : ""}">${LOOT[isl.id].icon}</span>`);
        n.setAttribute("aria-label", open ? B.name : "Locked boss");
      } else {
        n.textContent = open ? j + 1 : "🔒";
        if (j === LEVELS - 2) { n.classList.add("ad-showdown"); n.insertAdjacentHTML("beforeend", '<span class="vs">⚔️</span>'); } // the showdown
        if (open) n.insertAdjacentHTML("beforeend", `<span class="st">${"★".repeat(s)}<i>${"★".repeat(3 - s)}</i></span>`);
        n.setAttribute("aria-label", `Level ${j + 1}${open ? `, ${s} stars` : ", locked"}`);
      }
      n.addEventListener("click", () => {
        C().unlock();
        if (!open || !islandOpen(p, i)) { C().sfx.tone(200, 0.1, "square", 0.08); return; }
        hop = null;
        root.hidden = true;
        play(advFor(i, j));
      });
      map.appendChild(n);
    }
    // 🎁 The island's finds: one for every level cleared (the one just cleared pops in after you hop on).
    const fresh = hop && hop.island === isl.id && hop.from < LEVELS - 1 ? hop.from : -1;
    finds(map, i, p, W, H, nz, fresh);
    // You: on the next level (hopping there from the one just passed).
    const me = document.createElement("div");
    me.className = "ad-me";
    const mz = nz * 1.1;
    me.style.setProperty("--mz", `${mz}px`);
    const fig = captain(mz);
    me.appendChild(fig);
    map.appendChild(me);
    const place = (j) => { const a = pt(j); me.style.transform = `translate(${a.x}px, ${a.y - nz * 0.35}px)`; };
    if (hop && hop.island === isl.id && hop.from < LEVELS - 1 && islandOpen(p, i)) {
      const from = hop.from, to = Math.min(from + 1, LEVELS - 1);
      place(from);
      hop = null;
      window.Mascot.mood(fig, "cheer");
      const a = pt(from), b = pt(to);
      setTimeout(() => {
        me.animate([{ transform: `translate(${a.x}px, ${a.y - nz * 0.35}px)` }, { transform: `translate(${(a.x + b.x) / 2}px, ${Math.min(a.y, b.y) - nz * 1.4}px)`, offset: 0.5 },
          { transform: `translate(${b.x}px, ${b.y - nz * 0.35}px)` }], { duration: 650, easing: "ease-in-out", fill: "forwards" });
        C().sfx.sweep(300, 900, 0.3, "triangle", 0.1);
        setTimeout(() => { place(to); window.Mascot.mood(fig, null); C().sfx.tone(880, 0.1, "triangle", 0.1); }, 660);
      }, 500);
    } else place(islandOpen(p, i) ? nextJ : 0);
    // A locked island: which boss to beat first.
    if (!islandOpen(p, i)) {
      const lock = document.createElement("div");
      lock.className = "ad-lock";
      lock.innerHTML = "<span></span>";
      lock.firstChild.textContent = TEXT.locked(window.Boss.BOSSES[ISLANDS[i - 1].boss].name);
      map.appendChild(lock);
    }
    // 🏪 THE ITEM SHOP (the teacher's idea), halfway along the path (between levels 4 and 5): it opens once
    // level 4 is passed, pops up by itself the first time, and can be tapped any time after that.
    const shopOpen = starsOf(p, i, SHOP_AFTER) > 0 && islandOpen(p, i);
    const sh = document.createElement("button");
    sh.className = "ad-shop" + (shopOpen ? "" : " locked");
    sh.style.left = `${(SHOP_AT[0] / 100) * W}px`; sh.style.top = `${(SHOP_AT[1] / 100) * H}px`;
    sh.innerHTML = '<span class="aw">🏪</span>';
    sh.setAttribute("aria-label", shopOpen ? "Item shop" : "Item shop, locked");
    sh.addEventListener("click", () => { C().unlock(); if (!shopOpen) { C().sfx.tone(200, 0.1, "square", 0.08); return; } shop(isl); });
    map.appendChild(sh);
    if (shopOpen && !p.shops[isl.id] && window.Items && window.Items.on()) {
      const q = load(); q.shops[isl.id] = true; C().storage.set(KEY, q);
      setTimeout(() => { if (root && !root.hidden && shown === i) shop(isl, true); }, hop ? 1500 : 500);
    }
    // 📖 The first visit: the boss steals the island's treasure (not if it's already beaten, from before stories).
    if (islandOpen(p, i) && !p.story[isl.id] && LOOT[isl.id]) {
      if (starsOf(p, i, LEVELS - 1)) { const q = load(); q.story[isl.id] = true; C().storage.set(KEY, q); }
      else { story(map, i); return; }
    }
    if (!quiet) C().say(TEXT.say(isl.name));
  }

  // 🎁 ISLAND FINDS (your idea, 2026-12-09; js/adventure-finds.js): every level cleared adds a themed character or
  // toy to the island's map. Tap one: it says its word (then a fun line), shows a bubble, bursts an emoji and does
  // its move. `fresh` is the level just cleared for the first time: its find pops in with sparkles and a NEW! tag.
  const FIND_SFX = {
    boing: (s) => s.sweep(220, 700, 0.25, "triangle", 0.1),
    pop: (s) => { s.tone(900, 0.05, "square", 0.08); s.noise(0.08, "highpass", 2000, 2000, 0.15); },
    squeak: (s) => { s.sweep(1200, 1800, 0.08, "sine", 0.08); s.sweep(1300, 2000, 0.08, "sine", 0.08, 0.12); },
    whoosh: (s) => s.noise(0.5, "bandpass", 400, 2400, 0.2),
    ding: (s) => [784, 1047, 1319].forEach((f, k) => s.tone(f, 0.12, "triangle", 0.08, k * 0.08)),
    drum: (s) => [0, 0.15, 0.3].forEach((t) => s.tone(110, 0.12, "sine", 0.18, t)),
    moo: (s) => s.sweep(180, 130, 0.7, "sawtooth", 0.06),
    roar: (s) => { s.sweep(160, 90, 0.6, "sawtooth", 0.08); s.noise(0.5, "lowpass", 600, 300, 0.15); },
    hiss: (s) => s.noise(0.6, "highpass", 4000, 4000, 0.12),
    beep: (s) => [880, 660, 990].forEach((f, k) => s.tone(f, 0.08, "square", 0.05, k * 0.1)),
    vroom: (s) => s.sweep(90, 260, 0.7, "sawtooth", 0.06),
    toot: (s) => [0, 0.35].forEach((t) => s.tone(392, 0.3, "square", 0.07, t)),
    splash: (s) => s.noise(0.6, "lowpass", 2500, 500, 0.22),
    cluck: (s) => [0, 0.12, 0.24].forEach((t) => s.sweep(600, 900, 0.06, "square", 0.05, t)),
    woof: (s) => [0, 0.28].forEach((t) => s.sweep(400, 200, 0.12, "sawtooth", 0.08, t)),
  };
  function finds(map, i, p, W, H, nz, fresh) {
    const AF = window.AdventureFinds, list = AF && AF.FINDS[ISLANDS[i].id];
    if (!list) return;
    map.style.setProperty("--fz", `${Math.round(nz * 1.15)}px`);
    for (let j = 0; j < Math.min(list.length, LEVELS - 1); j++) {
      if (!starsOf(p, i, j)) continue;
      const d = list[j], [sx, sy] = AF.SPOTS[j];
      const el = document.createElement("button");
      el.className = "af cr";
      el.setAttribute("aria-label", d.words[0]);
      if (d.k) el.style.setProperty("--fk", d.k);
      el.style.setProperty("--fd", `${-(j * 0.37) % 1.2}s`);
      el.style.left = `${(sx / 100) * W}px`; el.style.top = `${(sy / 100) * H}px`;
      el.innerHTML = `<span class="fo-face"><span class="fo-in">${d.art()}</span></span>`;
      let n = 0;
      el.addEventListener("click", (e) => { e.stopPropagation(); C().unlock(); findTap(el, d, n++); });
      map.appendChild(el);
      if (j === fresh) {
        el.classList.add("hidden");
        setTimeout(() => { if (el.isConnected) findAppear(el, d); }, 1300);
      }
    }
  }
  function findAppear(el, d) {
    el.classList.remove("hidden"); el.classList.add("appear");
    const tag = document.createElement("span"); tag.className = "new shout"; tag.textContent = "NEW!";
    el.appendChild(tag);
    ["✨", "⭐", "✨", "🌟", "✨", "⭐"].forEach((e, k) => {
      const s = document.createElement("span"); s.className = "spark"; s.textContent = e;
      const a = (k / 6) * Math.PI * 2;
      s.style.setProperty("--sx", `${Math.cos(a) * 90}%`); s.style.setProperty("--sy", `${Math.sin(a) * 90}%`);
      el.appendChild(s); setTimeout(() => s.remove(), 1000);
    });
    const s = C().sfx;
    [523, 659, 784, 1047].forEach((f, k) => s.tone(f, 0.14, "triangle", 0.1, k * 0.09));
    setTimeout(() => { if (el.isConnected) findTap(el, d, 0, true); }, 700);
    el.addEventListener("click", () => tag.remove(), { once: true });
  }
  function findTap(el, d, k, quietSfx) {
    const line = k % d.words.length;
    C().say(d.words[line]);
    el.querySelectorAll(":scope > .fo-bub").forEach((b) => b.remove());
    const b = document.createElement("span"); b.className = "fo-bub"; b.textContent = (d.bub && d.bub[line]) || `${d.words[line].toUpperCase()}!`;
    el.appendChild(b); setTimeout(() => b.remove(), 1900);
    const mp = el.closest(".ad-map");
    if (mp) { // keep the bubble inside the map (finds near an edge)
      const e = el.getBoundingClientRect(), m = mp.getBoundingClientRect(), cx = e.left + e.width / 2, half = b.offsetWidth / 2; // (offsetWidth: unscaled by its pop-in)
      const dx = Math.max(0, cx + half - (m.right - 6)) - Math.max(0, (m.left + 6) - (cx - half));
      if (dx) b.style.marginLeft = `${-dx}px`;
    }
    if (d.burst) for (let q = 0; q < 3; q++) {
      const s = document.createElement("span"); s.className = "fo-burst"; s.textContent = d.burst;
      s.style.setProperty("--dx", `${(q - 1) * 60}%`); s.style.animationDelay = `${q * 0.08}s`;
      el.appendChild(s); setTimeout(() => s.remove(), 1500);
    }
    if (!quietSfx) (FIND_SFX[d.sfx] || FIND_SFX.ding)(C().sfx);
    const mv = d.move || "af-hop";
    el.classList.remove(mv); void el.offsetWidth; el.classList.add(mv);
    clearTimeout(el._mvT); el._mvT = setTimeout(() => el.classList.remove(mv), 2100);
  }

  // 📖 THE STORY (the teacher's idea): on your first visit the boss drops in, grabs the island's treasure, laughs
  // and runs off to its spot at the end of the path. LET'S GET IT BACK! closes it (once it's all played out).
  function story(map, i) {
    const isl = ISLANDS[i], L = LOOT[isl.id], B = window.Boss.BOSSES[isl.boss];
    const q = load(); q.story[isl.id] = true; C().storage.set(KEY, q);
    const ov = document.createElement("div");
    ov.className = "ad-story";
    const stz = Math.round(Math.max(150, Math.min(root.clientHeight * 0.4, 280)));
    ov.innerHTML = `<div class="box"><div class="stage"><div class="ad-rays"></div><div class="loot${L.gold ? " gold-loot" : ""}"></div><div class="boss"></div></div>` +
      `<div class="say shout"></div><button class="chunky hot go" hidden></button></div>`;
    const stage = ov.querySelector(".stage");
    stage.style.setProperty("--stz", `${stz}px`);
    stage.style.setProperty("--b1", isl.bg[0]); stage.style.setProperty("--b2", isl.bg[1]);
    const loot = ov.querySelector(".loot"), bossBox = ov.querySelector(".boss"), say = ov.querySelector(".say"), go = ov.querySelector(".go");
    loot.textContent = L.icon;
    go.textContent = TEXT.getBack;
    const bz = stz * 0.78;
    const boss = window.Boss.el(isl.boss, bz);
    bossBox.appendChild(boss);
    bossBox.style.visibility = "hidden";
    map.appendChild(ov);
    const alive = () => root.contains(ov);
    const { tone, sweep, noise } = C().sfx;
    const fast = reduce() ? 0.05 : 1;
    [784, 988, 1319].forEach((f, k) => tone(f, 0.18, "triangle", 0.08, k * 0.12)); // the treasure twinkles
    setTimeout(() => { // the boss drops in
      if (!alive()) return;
      bossBox.style.visibility = "";
      bossBox.animate([{ transform: "translateY(-140%)" }, { transform: "translateY(0)", offset: 0.75 }, { transform: "translateY(-6%)" }, { transform: "translateY(0)" }],
        { duration: 600 * fast, easing: "ease-in" });
      sweep(900, 200, 0.5, "square", 0.06); setTimeout(() => noise(0.3, "lowpass", 300, 200, 0.4), 450 * fast); // whistle… THUD
    }, 900 * fast);
    setTimeout(() => { // it grabs the treasure and laughs
      if (!alive()) return;
      const sw = stage.clientWidth, lx = sw / 2, bx = sw * 0.56 + bz / 2;
      loot.animate([{ transform: "translateX(-50%)" }, { transform: `translate(calc(-50% + ${bx - lx}px), ${-bz * 0.3}px) scale(.75)` }],
        { duration: 350 * fast, easing: "ease-out", fill: "forwards" });
      window.Boss.setMood(boss, "laugh");
      const h = document.createElement("div"); h.className = "haha shout"; h.textContent = TEXT.haha; stage.appendChild(h);
      [0, 0.18, 0.36].forEach((t) => tone(330, 0.12, "square", 0.07, t)); // ha ha ha
      say.textContent = TEXT.tookIt(B.name, L.name);
      C().say(TEXT.tookItSay(B.name, L.name));
    }, 1900 * fast);
    setTimeout(() => { // off it runs, with the treasure
      if (!alive()) return;
      const sw = stage.clientWidth, lx = sw / 2, bx = sw * 0.56 + bz / 2;
      bossBox.animate([{ transform: "translateX(0)" }, { transform: `translateX(${sw}px)` }], { duration: 700 * fast, easing: "ease-in", fill: "forwards" });
      loot.animate([{ transform: `translate(calc(-50% + ${bx - lx}px), ${-bz * 0.3}px) scale(.75)` }, { transform: `translate(calc(-50% + ${bx - lx + sw}px), ${-bz * 0.3}px) scale(.75)` }],
        { duration: 700 * fast, easing: "ease-in", fill: "forwards" });
      sweep(600, 1200, 0.5, "triangle", 0.06);
      const h = stage.querySelector(".haha"); if (h) h.remove();
      go.hidden = false;
      // The empty stage: in you run, thinking about the treasure.
      const me = document.createElement("div"); me.className = "me";
      const m = captain(Math.round(stz * 0.6)); window.Mascot.mood(m, "cheer");
      const th = document.createElement("div"); th.className = "think"; th.textContent = L.icon;
      me.append(m, th); stage.appendChild(me);
      me.animate([{ transform: "translateX(-160%)" }, { transform: "translateX(-50%)" }], { duration: 500 * fast, easing: "cubic-bezier(.2,1.3,.5,1)", fill: "both" });
      [523, 659, 784].forEach((f, k) => tone(f, 0.12, "triangle", 0.08, 0.1 + k * 0.09));
    }, 3400 * fast);
    go.addEventListener("click", () => {
      C().unlock();
      tone(523, 0.1, "triangle", 0.1); tone(784, 0.14, "triangle", 0.1, 0.1);
      ov.remove();
      render(); // (the map again, with the treasure now on the boss's spot)
    });
  }

  // 🎉 AN ISLAND WON BACK (the teacher's idea; instead of the plain results screen after an island's boss): the
  // treasure flies back, the island's critters dance, the boss sulks, and any new characters hop in as NEW CREW!
  // ALL ABOARD! goes back to the map (and on to the next island the first time: `sailTo`, from record()).
  function victory(adv, fresh) {
    injectCss();
    if (!root) { root = document.createElement("div"); root.id = "adventure"; document.body.appendChild(root); }
    root.hidden = false;
    F().hideAll();
    if (window.Music) Music.play("menu");
    const i = Math.max(0, ISLANDS.findIndex((x) => x.id === adv.island)), isl = ISLANDS[i], L = LOOT[isl.id] || { icon: "⭐", name: "treasure" };
    F().setTheme(i + 1);
    root.innerHTML = "";
    const sc = document.createElement("div");
    sc.className = "ad-win";
    sc.style.setProperty("--b1", isl.bg[0]); sc.style.setProperty("--b2", isl.bg[1]);
    sc.innerHTML = `<div class="ad-rays"></div><div class="say shout"></div><div class="loot${L.gold ? " gold-loot" : ""}"></div><div class="row"></div>` +
      `<button class="chunky hot go" hidden></button>`;
    sc.querySelector(".say").textContent = TEXT.back(L.name);
    sc.querySelector(".go").textContent = TEXT.allAboard;
    const loot = sc.querySelector(".loot"), row = sc.querySelector(".row"), go = sc.querySelector(".go");
    loot.textContent = L.icon;
    [[6, 30], [92, 26], [4, 66], [94, 62], [18, 90], [82, 90]].forEach(([x, y], k) => {
      const c = document.createElement("div"); c.className = "crit"; c.textContent = isl.deco[k % isl.deco.length];
      c.style.left = `${x}%`; c.style.top = `${y}%`; c.style.transform = "translate(-50%, -50%)"; c.style.animationDelay = `${-k * 0.15}s`;
      sc.appendChild(c);
    });
    root.appendChild(sc);
    const wz = Math.min(innerWidth * 0.26, innerHeight * 0.21, 170);
    const boss = window.Boss.el(isl.boss, wz * 0.85);
    window.Boss.setMood(boss, LOSER[isl.boss] || "hurt");
    const me = captain(wz);
    window.Mascot.mood(me, "cheer");
    row.append(boss, me);
    const alive = () => root.contains(sc);
    C().sfx.fanfare();
    C().say(TEXT.backSay(L.name));
    loot.animate([{ transform: `translate(${-wz}px, ${wz}px) scale(.3) rotate(-30deg)` }, { transform: "translate(0, -20%) scale(1.15) rotate(8deg)", offset: 0.7 }, { transform: "none" }],
      { duration: reduce() ? 1 : 900, easing: "ease-out" });
    setTimeout(() => { if (alive() && C().confetti) C().confetti(sc, sc.clientWidth / 2, sc.clientHeight * 0.35, { count: 120 }); }, 500);
    // New characters from this win come aboard, one after another.
    const list = (fresh || []).slice(0, 3);
    list.forEach((c, k) => setTimeout(() => {
      if (!alive()) return;
      const box = document.createElement("div"); box.className = "newc";
      const m = window.Mascot.el(wz * 0.75, c.id);
      window.Mascot.mood(m, "cheer");
      box.innerHTML = `<span class="tag shout"></span>`;
      box.firstChild.textContent = TEXT.newCrew;
      box.appendChild(m);
      row.appendChild(box);
      box.animate([{ transform: `translateX(${innerWidth}px)` }, { transform: "translateX(-8%)", offset: 0.8 }, { transform: "none" }], { duration: reduce() ? 1 : 700, easing: "ease-out" });
      [523, 659, 784, 1047].forEach((f, n) => C().sfx.tone(f, 0.12, "triangle", 0.09, n * 0.07));
      C().say(`${TEXT.newCrewSay} ${window.Mascot.lineOf(c)}`);
    }, 2800 + k * 2400));
    setTimeout(() => { if (alive()) go.hidden = false; }, list.length ? 2800 + list.length * 2400 - 600 : 1800);
    go.addEventListener("click", () => {
      C().unlock();
      C().sfx.tone(196, 0.3, "square", 0.08); C().sfx.tone(196, 0.3, "square", 0.08, 0.35); // toot toot
      open(isl.id); // (the world map, sailing on, the first time: record() set sailTo)
    });
  }

  // 🏪 The shop: a silly shopkeeper (an original: a round green monster in a striped apron with a curly moustache
  // and googly eyes) behind a counter of items with ⭐ prices. Stars come from every star earned in Adventure,
  // less what's been spent (`spent`); an item goes into your bag (3 at most, js/items.js); each game you
  // play next in Adventure uses one up by itself.
  const SHOP_AFTER = 3;                  // the shop opens once level 4 (index 3) is passed
  const SHOP_AT = [40, 63];              // where it stands on the map (%), beside the path between levels 4 and 5
  const STOCK = [["time", 2], ["pick", 2], ["fifty", 3], ["glow", 4]];
  const wallet = (p) => {
    let n = 0;
    ISLANDS.forEach((_, a) => { for (let j = 0; j < LEVELS; j++) n += Math.min(3, starsOf(p, a, j)); });
    return Math.max(0, n - (p.spent || 0));
  };
  function shop(isl, first) {
    const I = window.Items;
    if (!I) return;
    const w = document.createElement("div");
    w.className = "ad-shopwin";
    w.innerHTML = `<div class="box"><div class="awn"></div><div class="keeper"><div class="hd"><i></i><i></i><b></b><u></u></div><div class="apr"></div></div>
      <div class="say shout"></div><div class="purse shout"></div><div class="mine"></div><div class="stock"></div><button class="bye">BYE BYE! 👋</button></div>`;
    root.appendChild(w);
    const say = w.querySelector(".say"), purse = w.querySelector(".purse"), mine = w.querySelector(".mine"), stock = w.querySelector(".stock");
    const keeper = w.querySelector(".keeper");
    const line = (t, spoken) => { say.textContent = t; if (spoken) C().say(spoken); };
    const draw = () => {
      const p = load(), money = wallet(p), slots = I.slots();
      purse.textContent = `⭐ ${money}`;
      mine.innerHTML = "";
      for (let k = 0; k < I.SLOTS; k++) {
        const d = I.ITEMS[slots[k]], s = document.createElement("span");
        s.className = "sl" + (d ? "" : " empty"); s.textContent = d ? d.icon : "";
        mine.appendChild(s);
      }
      stock.innerHTML = "";
      STOCK.forEach(([id, price]) => {
        const d = I.ITEMS[id], b = document.createElement("button");
        const can = money >= price && !I.full();
        b.className = "it" + (can ? "" : " no");
        b.innerHTML = `<span class="ic">${d.icon}</span><span class="nm">${d.name}</span><span class="pr">⭐ ${price}</span>`;
        b.addEventListener("click", () => {
          C().unlock();
          if (I.full()) { line("Your bag is full!", "Your bag is full!"); C().sfx.tone(200, 0.1, "square", 0.08); keeper.classList.remove("no"); void keeper.offsetWidth; keeper.classList.add("no"); return; }
          if (price > wallet(load())) { line("Not enough stars!", "Not enough stars!"); C().sfx.tone(200, 0.1, "square", 0.08); keeper.classList.remove("no"); void keeper.offsetWidth; keeper.classList.add("no"); return; }
          const q = load(); q.spent = (q.spent || 0) + price; C().storage.set(KEY, q);
          I.give(id);
          line("FOR YOUR NEXT GAME!");
          if (id === "pick") C().say(d.say); else I.show(id); // (what it does)
          [523, 659, 784, 1047].forEach((f, k) => C().sfx.tone(f, 0.09, "triangle", 0.09, k * 0.06));
          C().sfx.noise(0.15, "highpass", 3000, 2000, 0.25); // ka-ching
          keeper.classList.remove("yay"); void keeper.offsetWidth; keeper.classList.add("yay");
          draw();
        });
        stock.appendChild(b);
      });
    };
    draw();
    line(first ? "WELCOME TO MY SHOP!" : "HELLO AGAIN!", first ? "Welcome to my shop! Spend your stars!" : "Hello again!");
    C().sfx.tone(988, 0.12, "triangle", 0.09); C().sfx.tone(1319, 0.2, "triangle", 0.09, 0.12); // ding-dong
    w.querySelector(".bye").addEventListener("click", () => { C().unlock(); C().say("Bye bye!"); w.remove(); });
    void isl;
  }

  // Turning the iPad redraws the map.
  window.addEventListener("resize", () => { if (root && !root.hidden && root.querySelector(".ad-map")) { /* (not mid-sail) */ const h = hop; hop = null; quiet = true; render(); quiet = false; hop = h; } });
  // A level to play (the boss level is the last), and playing it.
  function advFor(i, j) {
    const isl = ISLANDS[i], isBoss = j === LEVELS - 1;
    // Level 7 (the one before the boss) is a SHOWDOWN: best of 3 games with the island's boss racing you.
    return { island: isl.id, level: j, games: isl.games, speed: SPEEDS[Math.min(j, SPEEDS.length - 1)], boss: isBoss ? isl.boss : null, showdown: j === LEVELS - 2 ? isl.boss : null };
  }
  function play(adv) { if (adv.boss) F().playBoss(adv); else if (adv.showdown) F().playShowdown(adv); else F().playLevel(adv); }
  // ▶ NEXT on the results screen (the teacher asked for it): the level after `adv` if it's open now, else null.
  // Not straight past level 4 the first time, so the item shop still gets to pop up on the map.
  function nextOf(adv) {
    if (!adv) return null;
    if (adv.explore) return window.Explore.nextOf(adv); // 🏘️ an Explore challenge: its next door
    const p = load(), i = ISLANDS.findIndex((x) => x.id === adv.island), j = adv.level + 1;
    if (i < 0 || j >= LEVELS || !levelOpen(p, i, j)) return null;
    if (adv.level === SHOP_AFTER && !p.shops[adv.island] && window.Items && window.Items.on()) return null;
    return advFor(i, j);
  }
  function playNext(adv) { const n = nextOf(adv); if (!n) return false; if (n.explore) { F().playLevel(n); return true; } hop = null; play(n); return true; }
  // Islands whose boss the active player has beaten (the V–Z characters: js/mascot.js).
  function beaten() { const p = load(); return ISLANDS.filter((_, i) => starsOf(p, i, LEVELS - 1) > 0).map((x) => x.id); }
  window.Adventure = { open, close, record, beaten, nextOf, playNext, victory, ISLANDS };
})();
