// COWBOY SHOOT — a saloon shootout (2026-12-21, your idea; it used to be a crate lobbing balls).
// The target letter (or word) sits in a card at the top, and the voice says it. Targets (round
// target boards) show up all over the saloon: they pop out of the upstairs windows (the shutters
// swing open), slide past along the porch, get carried across the sky by a googly-eyed eagle, and
// peek up from behind a barrel. Tap one and the cowboy on the left fires a homing bullet at it
// (no need to lead the target). Shoot 3 right targets to win.
//
// Right ball: BANG, it bursts and the halves fall away.
// Wrong ball: the bullet pings off, the ball turns red and drops. Three wrong
// hits and the cowboy is knocked out: you lose. Tapping empty sky is a free miss.
// Balls that land before you shoot them cost nothing.
// Phonics list: the card shows a letter (B), and the balls carry pictures. Shoot 3 that start
// with B. Each hit says the picture's word.
// Bullets are faster than Shuriken Toss's stars (150 ms vs 210 ms).
// Faster speeds: targets move faster and show up more often, 4 at once from 1.5x,
// and from 1.75x a target is lobbed at least every other shot.
(function () {
  const TEXT = {
    name: { en: "Cowboy Shoot" },
    icon: "🤠",
    // Practice mode's "How to play" card: steps (icon + sentence) and tips.
    howTo: (list) => {
      const thing = list.type === "letter" ? "letter" : "word";
      if (list.type === "phonics") return { en: {
        steps: [
          ["👂", "Look at the letter on the card at the top and listen, like \"B\"."],
          ["🤠", "Pictures pop out all over the saloon: windows, the porch, the sky!"],
          ["👆", "Tap a picture that starts with B (ball, bee, bear…) and the cowboy shoots it. Hit 3 to win! ⭐⭐⭐"],
        ],
        tips: [
          "Only hit pictures that start with the letter! Three wrong hits and the cowboy gets knocked out.",
          "Missing is OK. Tapping the empty sky costs nothing.",
          "Tap the card at the top to hear the letter again.",
          "When the game speeds up, they move faster and come out more often.",
        ],
      } };
      return { en: {
        steps: [
          ["👂", `Look at the card at the top and listen. That's your ${thing}.`],
          ["🤠", `${thing === "letter" ? "Letters" : "Words"} pop out all over the saloon: windows, the porch, the sky!`],
          ["👆", `Tap your ${thing} and the cowboy shoots it. Hit 3 to win! ⭐⭐⭐`],
        ],
        tips: [
          `Only hit your ${thing}! Three wrong hits and the cowboy gets knocked out.`,
          "Missing is OK. Tapping the empty sky costs nothing.",
          "Tap the card at the top to hear it again.",
          "When the game speeds up, they move faster and come out more often.",
        ],
      } };
    },
    instruction: (list) => ({ en: list.type === "letter" ? "SHOOT THE\nLETTER!" : list.type === "phonics" ? "SHOOT THE\nPICTURES!" : "SHOOT THE\nWORD!" }),
    prompt: (spoken, word) => (word ? `${spoken} for ${word}` : spoken),
    targetLabel: (spoken) => `Target: ${spoken}. Hear it again`,
    fieldLabel: "Saloon. Tap a target to shoot it.",
    saloon: "SALOON",
    cowboy: "🤠",
    cowboyKo: "😵",
    goodIcon: "⭐",
    badIcon: "💥",
    goodMark: "✓",
    badMark: "✕",
  };

  const NEED = 3;        // target hits to win
  const STRIKES = 3;     // wrong hits to lose
  const STAR_MS = 150;   // bullet flight time (Shuriken Toss: 210)
  const SLOP = 22;       // px of forgiveness around a ball when tapping
  // Where things are in the saloon, as fractions of the field (the CSS uses the same numbers).
  const SAL = { wins: [0.39, 0.61, 0.83], winY: 0.47, porchY: 0.8, barrelX: 0.9, barrelTop: 0.75, left: 0.26, right: 0.98 };
  const ACTS = ["window", "slide", "eagle", "barrel"];
  const RINGS = ["#ff2e88", "#1e6bff", "#1fd65f", "#ff8a00", "#b04dff", "#00b5d8"];
  const STAR_SVG =
    '<svg viewBox="-30 -30 100 60" aria-hidden="true">' +
    '<path d="M-28,0 L-4,-6 L-4,6 Z" fill="#ffb02e" stroke="#111" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M-4,-9 L28,-9 Q56,-9 56,0 Q56,9 28,9 L-4,9 Z" fill="#ffd34d" stroke="#111" stroke-width="6" stroke-linejoin="round"/>' +
    '<path d="M2,-4 L30,-4" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>';

  const CSS = `
  .cb { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:8px; }

  /* ---- top bar: hits | target | strikes ---- */
  .cb-top { flex:none; width:100%; display:flex; align-items:center; justify-content:space-between; gap:6px; }
  .cb-side { flex:none; display:flex; flex-direction:column; align-items:center; gap:2px; width:84px; }
  .cb-icon { font-size:1.6rem; line-height:1; transition:transform .15s; }
  .cb-pips { display:flex; gap:4px; }
  .cb-pip { width:24px; height:24px; border-radius:50%; background:#fff; border:4px solid #111; box-shadow:0 3px 0 #111;
    display:flex; align-items:center; justify-content:center; color:#fff; font-size:.85rem; line-height:1; }
  .cb-pip.on { animation:cb-pip .3s cubic-bezier(.2,1.8,.4,1); }
  .cb-good .cb-pip.on { background:#22c55e; }
  .cb-bad .cb-pip.on { background:#e8173c; }
  .cb-bad[data-s="1"] .cb-icon { transform:scale(1.15); }
  .cb-bad[data-s="2"] .cb-icon { transform:scale(1.35); animation:cb-tremble .1s linear infinite alternate; }
  .cb-target { flex:0 1 auto; min-width:0; min-height:64px; padding:2px 14px; display:flex; align-items:center; justify-content:center; gap:8px;
    background:#fff; border:5px solid #111; border-radius:18px; box-shadow:0 6px 0 #111; font:inherit; color:#111;
    touch-action:manipulation; animation:cb-in .35s cubic-bezier(.2,1.8,.4,1) both; }
  .cb-target:active { transform:translateY(4px); box-shadow:0 2px 0 #111; }
  .cb-tt { font-size:3rem; line-height:1; white-space:nowrap; }
  .cb-target.word .cb-tt { font-size:2.2rem; }
  .cb-spk { font-size:1.3rem; line-height:1; }
  .cb-target.bump { animation:cb-bump .25s ease-out; }

  /* ---- the saloon (positions are % of the field: SAL in the code uses the same numbers) ---- */
  .cb-field { position:relative; flex:1; min-height:0; width:100%; overflow:hidden; touch-action:none; cursor:crosshair;
    background:linear-gradient(#4fc3ff, #bfe9ff 34%, #ffe29a 80%);
    border:5px solid #111; border-radius:24px; box-shadow:0 6px 0 #111; }
  .cb-sun { position:absolute; left:4%; top:5%; width:11%; max-width:70px; aspect-ratio:1; border-radius:50%;
    background:#ffd400; border:4px solid #111; box-shadow:0 0 30px 8px rgba(255,212,0,.4); }
  .cb-ground { position:absolute; left:0; right:0; bottom:0; height:12%; background:#e0a458; border-top:5px solid #111;
    background-image:repeating-linear-gradient(90deg, transparent 0 46px, rgba(0,0,0,.12) 46px 52px); }
  .cb-sal { position:absolute; left:24%; right:2%; top:30%; bottom:11%; background:#c98a4b; border:5px solid #111; border-bottom:0; pointer-events:none;
    background-image:repeating-linear-gradient(0deg, transparent 0 20px, rgba(0,0,0,.16) 20px 23px); }
  .cb-salsign { position:absolute; left:20%; right:20%; top:-9%; height:15%; background:#7a3e14; border:5px solid #111; border-radius:10px;
    display:flex; align-items:center; justify-content:center; color:#ffd34d; font-size:calc(var(--d) * .4); letter-spacing:.12em;
    -webkit-text-stroke:2px #111; paint-order:stroke fill; box-shadow:0 4px 0 rgba(0,0,0,.3); }
  .cb-salroof { position:absolute; left:-3%; right:-3%; top:49%; height:7%; background:#8a4a1c; border:5px solid #111; border-radius:4px;
    background-image:repeating-linear-gradient(90deg, transparent 0 18px, rgba(0,0,0,.25) 18px 21px); }
  .cb-salpost { position:absolute; top:56%; bottom:0; width:3%; background:#8a4a1c; border:4px solid #111; border-bottom:0; }
  /* Upstairs windows: dark inside, two shutters that swing open */
  .cb-salwin { position:absolute; width:14%; height:19%; transform:translate(-50%, -50%); pointer-events:none; }
  .cb-salwin .in { position:absolute; inset:0; background:#2a1a10; border:5px solid #111; border-radius:6px 6px 2px 2px; box-shadow:inset 0 -10px 0 rgba(255,200,80,.25); }
  .cb-salwin .sh { position:absolute; top:0; bottom:0; width:50%; background:#2f9a6a; border:4px solid #111; transition:transform .18s ease-out;
    background-image:repeating-linear-gradient(0deg, transparent 0 7px, rgba(0,0,0,.3) 7px 9px); }
  .cb-salwin .sh.l { left:0; transform-origin:0 50%; } .cb-salwin .sh.r { right:0; transform-origin:100% 50%; }
  .cb-salwin.open .sh.l { transform:perspective(200px) rotateY(75deg); }
  .cb-salwin.open .sh.r { transform:perspective(200px) rotateY(-75deg); }
  .cb-salwin .sill { position:absolute; left:-8%; right:-8%; bottom:-10%; height:12%; background:#8a4a1c; border:4px solid #111; border-radius:3px; }
  /* Swing doors */
  .cb-saldoor { position:absolute; left:61%; top:72%; width:15%; height:17%; margin-left:-7.5%; pointer-events:none; }
  .cb-saldoor::before { content:""; position:absolute; left:-6%; right:-6%; top:-45%; bottom:-6%; background:#2a1a10; border:5px solid #111; border-bottom:0; }
  .cb-saldoor i { position:absolute; top:0; bottom:20%; width:50%; background:#e0a458; border:4px solid #111;
    background-image:repeating-linear-gradient(90deg, transparent 0 6px, rgba(0,0,0,.28) 6px 8px); animation:cbs-swing 2.2s ease-in-out infinite alternate; }
  .cb-saldoor i.l { left:0; transform-origin:0 50%; } .cb-saldoor i.r { right:0; transform-origin:100% 50%; animation-delay:-1.1s; }
  /* The barrel, bottom right: targets peek up from behind it */
  .cb-salbarrel { position:absolute; left:90%; top:75%; width:11%; height:15%; margin-left:-5.5%; z-index:3; pointer-events:none; border:5px solid #111; border-radius:22% / 12%;
    background:linear-gradient(90deg, rgba(0,0,0,.25), transparent 30% 70%, rgba(0,0,0,.25)), #b0702e;
    box-shadow:inset 0 calc(var(--d) * .22) 0 -2px #555, inset 0 calc(var(--d) * -.22) 0 -2px #555; }
  /* The eagle: carries a target across the sky, hanging from its feet */
  .cb-eagle { position:absolute; left:0; top:0; width:calc(var(--d) * 1.7); height:calc(var(--d) * 1.05); pointer-events:none; z-index:2; }
  .cb-eagle .in { position:absolute; inset:0; }
  .cb-eagle.left .in { transform:scaleX(-1); }
  .cb-eagle .in > * { position:absolute; border:4px solid #111; }
  .cb-eagle .lg { left:40%; top:62%; width:7%; height:44%; background:#ffc21a; border-width:3px; border-radius:3px; }
  .cb-eagle .lg.b { left:52%; }
  .cb-eagle .tl { left:4%; top:38%; width:28%; height:24%; background:#5a2e10; border-radius:40% 10% 10% 40%; }
  .cb-eagle .bd { left:22%; top:28%; width:50%; height:44%; background:#6b3a14; border-radius:50%; }
  .cb-eagle .wg { left:14%; top:-38%; width:52%; height:78%; background:#8a4a1c; border-radius:80% 60% 14% 14%; transform-origin:60% 100%; animation:cbs-flap .26s ease-in-out infinite alternate;
    background-image:repeating-linear-gradient(100deg, transparent 0 9px, rgba(0,0,0,.22) 9px 11px); }
  .cb-eagle .hd { left:60%; top:8%; width:34%; height:52%; background:#fff; border-radius:50%; }
  .cb-eagle .bk { left:90%; top:32%; width:16%; height:18%; background:#ffc21a; border-width:3px; border-radius:0 70% 70% 0; }
  .cb-eagle .ey { top:22%; width:15%; aspect-ratio:1; background:#fff; border-width:3px; border-radius:50%; overflow:hidden; z-index:1; }
  .cb-eagle .ey.a { left:66%; } .cb-eagle .ey.b { left:79%; top:26%; width:12%; }
  .cb-eagle .ey i { position:absolute; left:20%; top:20%; width:55%; aspect-ratio:1; background:#111; border-radius:50%; animation:cb-goggle .8s ease-in-out infinite; }
  @keyframes cbs-flap { from { transform:rotate(-12deg) scaleY(1); } to { transform:rotate(8deg) scaleY(.35); } }
  @keyframes cbs-swing { from { transform:perspective(200px) rotateY(-14deg); } to { transform:perspective(200px) rotateY(14deg); } }

  /* ---- the cowboy ---- */
  /* The cowboy, drawn in CSS so it can have silly googly eyes: a big tan hat, a round face,
     two huge mismatched rolling eyes, a bushy moustache, a red bandana and a revolver. */
  .cb-ninja { position:absolute; left:3%; bottom:5%; width:calc(var(--d) * 1.45); height:calc(var(--d) * 1.6); transform-origin:50% 100%;
    pointer-events:none; filter:drop-shadow(0 4px 0 rgba(0,0,0,.35)); }
  .cb-nbody { position:absolute; left:8%; right:8%; top:50%; bottom:0; background:#2f6fe0; border:4px solid #111; border-radius:30% 30% 12% 12%; }
  .cb-nface { position:absolute; left:6%; right:6%; top:20%; height:52%; background:#ffcf9e; border:4px solid #111; border-radius:46%; }
  .cb-neye { position:absolute; top:34%; width:40%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; z-index:1; }
  .cb-neye.l { left:8%; } .cb-neye.r { right:12%; width:32%; top:38%; }
  .cb-neye i { position:absolute; left:28%; top:30%; width:46%; aspect-ratio:1; background:#111; border-radius:50%; animation:cb-goggle 1.1s ease-in-out infinite; }
  .cb-neye.r i { animation-delay:-.45s; }
  .cb-nstache { position:absolute; left:14%; right:14%; top:60%; height:11%; background:#5a3510; border:3px solid #111; border-radius:50% 50% 60% 60%; z-index:2; }
  .cb-nbandana { position:absolute; left:14%; right:14%; top:68%; height:13%; background:#e8173c; border:3px solid #111; border-radius:6px 6px 50% 50%; z-index:2; }
  .cb-nhat { position:absolute; left:-12%; right:-12%; top:12%; height:12%; background:#c98a3e; border:4px solid #111; border-radius:50%; z-index:3; }
  .cb-nhat::before { content:""; position:absolute; left:20%; right:20%; bottom:40%; height:290%; background:#c98a3e; border:4px solid #111; border-radius:40% 40% 8px 8px; }
  .cb-nhat::after { content:""; position:absolute; left:20%; right:20%; bottom:40%; height:70%; background:#7a4a1c; border-top:3px solid #111; border-bottom:3px solid #111; }
  .cb-ngun { position:absolute; right:-28%; top:60%; width:46%; height:16%; background:#555a66; border:4px solid #111; border-radius:4px 10px 10px 4px; z-index:4; }
  .cb-ngun::before { content:""; position:absolute; left:2%; top:80%; width:34%; height:150%; background:#7a4a1c; border:3px solid #111; border-radius:4px; transform:rotate(-18deg); }
  .cb-ninja.dazed .cb-neye i { display:none; }
  .cb-ninja.dazed .cb-neye::before, .cb-ninja.dazed .cb-neye::after { content:""; position:absolute; left:14%; right:14%; top:42%; height:16%; background:#111; border-radius:9px; }
  .cb-ninja.dazed .cb-neye::before { transform:rotate(45deg); } .cb-ninja.dazed .cb-neye::after { transform:rotate(-45deg); }
  @keyframes cb-goggle { 0%, 100% { transform:translate(-16%, 0); } 50% { transform:translate(16%, -12%); } }
  .cb-ninja.throw { animation:cb-throw .2s ease-out; }
  .cb-ninja.cheer { animation:cb-cheer .45s cubic-bezier(.2,1.8,.4,1) 3; }
  .cb-ninja.ko { animation:cb-ko .6s ease-out forwards; }

  /* ---- letter balls ---- */
  .cb-fly { position:absolute; left:0; top:0; display:flex; align-items:center; justify-content:center;
    width:var(--d); height:var(--d); border-radius:50%; background:#fff; color:#111;
    border:5px solid #111; box-shadow:inset 0 0 0 5px var(--ring), 0 5px 0 rgba(0,0,0,.35);
    font-size:calc(var(--d) * .56); line-height:1; pointer-events:none; will-change:transform; }
  .cb-fly.word { width:auto; height:calc(var(--d) * .8); padding:0 .45em; border-radius:999px; font-size:calc(var(--d) * .44); white-space:nowrap; }
  .cb-fly.pic { font-size:calc(var(--d) * .6); }
  .cb-fly.pic.wrong { -webkit-text-stroke:0; }
  .cb-fly.pic .pic-img { width:1.3em; height:1.3em; } /* (your pictures fill more of the target) */
  .cb-fly.wrong { background:#ff5a6e; color:#fff; -webkit-text-stroke:2px #111; paint-order:stroke fill; }
  .cb-fly.glow { box-shadow:inset 0 0 0 5px var(--ring), 0 0 0 6px #ffd400, 0 0 26px 12px #ffd400; }
  /* Boss Battle: the ball's face moves to ::before, so the boss (z -2) can sit behind it and above the ball's own box */
  .cb-fly.bossy { background:none; border-color:transparent; box-shadow:none; }
  .cb-fly.bossy::before { content:""; position:absolute; inset:-5px; z-index:-1; border-radius:inherit; background:#fff; border:5px solid #111; box-shadow:inset 0 0 0 5px var(--ring), 0 5px 0 rgba(0,0,0,.35); }
  .cb-fly.bossy .bx-carrier { z-index:-2; transform:translate(-50%, -62%); }
  .cb-fly.bossy.wrong::before { background:#ff5a6e; }
  .cb-fly.bossy.glow::before { box-shadow:inset 0 0 0 5px var(--ring), 0 0 0 6px #ffd400, 0 0 26px 12px #ffd400; }

  /* ---- bullets and effects ---- */
  /* Boss Battle showdown: the boss stands on the left too, throwing bullets (and missing) */
  .cb-rival { position:absolute; left:calc(2% + var(--d) * 1.75); bottom:7%; z-index:2; pointer-events:none; }
  .cb-rival.throw .bx-boss { animation:cb-throw .2s ease-out; }
  .cb-star { position:absolute; left:0; top:0; width:calc(var(--d) * .6); height:calc(var(--d) * .36); pointer-events:none; z-index:3; }
  .cb-star svg { width:100%; height:100%; display:block; }
  .cb-pow { position:absolute; width:var(--s); height:var(--s); margin:calc(var(--s) / -2) 0 0 calc(var(--s) / -2);
    background:#ffd400; pointer-events:none; z-index:1;
    clip-path:polygon(50% 0,61% 33%,96% 20%,72% 50%,98% 78%,62% 68%,50% 100%,38% 68%,2% 78%,28% 50%,4% 20%,39% 33%);
    animation:cb-pow .35s ease-out forwards; }
  .cb-x { position:absolute; font-size:var(--s); line-height:1; color:#e8173c; -webkit-text-stroke:4px #111; paint-order:stroke fill;
    transform:translate(-50%, -50%); pointer-events:none; z-index:4; animation:cb-x .55s ease-out forwards; }
  .cb.shake { animation:cb-shake .45s linear; }

  @keyframes cb-in      { from { transform:scale(.6); opacity:0; } }
  @keyframes cb-bump    { 50% { transform:scale(1.12); } }
  @keyframes cb-pip     { from { transform:scale(.3); } }
  @keyframes cb-tremble { from { rotate:-8deg; } to { rotate:8deg; } }
  @keyframes cb-recoil  { 30% { transform:translateY(8%) scaleY(.92); } }
  @keyframes cb-throw   { 30% { transform:rotate(-7deg) scale(1.08) translateX(-4%); } }
  @keyframes cb-cheer   { 50% { transform:translateY(-30%) rotate(10deg); } }
  @keyframes cb-ko      { 30% { transform:rotate(20deg); } 100% { transform:rotate(-85deg) translateY(12%); } }
  @keyframes cb-pow     { 0% { transform:scale(.2) rotate(0); opacity:1; } 100% { transform:scale(1.3) rotate(25deg); opacity:0; } }
  @keyframes cb-x       { 0% { transform:translate(-50%,-50%) scale(.3); opacity:1; } 30% { transform:translate(-50%,-50%) scale(1.15); } 100% { transform:translate(-50%,-50%) scale(1); opacity:0; } }
  @keyframes cb-shake   { 0%,100% { transform:none; } 15% { transform:translate(-10px,6px); } 30% { transform:translate(9px,-8px); }
    45% { transform:translate(-7px,-5px); } 60% { transform:translate(6px,7px); } 80% { transform:translate(-3px,2px); } }
  @media (prefers-reduced-motion: reduce) {
    .cb-target, .cb-pip.on, .cb-bad .cb-icon, .cb-ninja.throw, .cb-ninja.cheer, .cb-neye i,
    .cb.shake, .cb-eagle .wg, .cb-saldoor i { animation:none; }
  }`;

  function injectCss() {
    if (document.getElementById("cb-css")) return;
    const style = document.createElement("style");
    style.id = "cb-css";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  registerMicrogame({
    id: "cowboy-shoot",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 13000, // needs 3 hits, and targets have to be fired first
    input: "tap",
    tutorial: true,
    bossArt: true, // Boss Battle: draws the boss itself when it's fought (ctx.boss, Boss.fighting) // has a ctx.tutorial script
    bossRival: true, // Boss Battle showdown: the boss throws bullets too, from the left

    start(ctx) {
      const bossId = window.Boss ? window.Boss.fighting(ctx) : null; // Boss Battle: the balls are carried by boss clones
      injectCss();
      const isLetter = ctx.list.type === "letter";
      const isPhonics = ctx.list.type === "phonics";
      const round = isLetter || isPhonics; // a letter or a picture fits a round ball
      const speed = ctx.speed || 1;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const spoken = (it) => it.say || it.text;
      // `target` is what the card shows. Balls carry `rights` (hit these) and `distractors`.
      // Phonics: the card is a letter (B), rights are all its pictures (⚽ 🐝 🍌 🐻, taking turns),
      // distractors are pictures that start with other letters. Pictures are { text: emoji, say: word }.
      let target, rights, distractors, prompt;
      if (isPhonics) {
        target = ctx.items.find((it) => ctx.phonics.pics(it).length >= 2) || ctx.items[0];
        const set = ctx.phonics.set(target, 4, 6);
        const asItem = (p) => ({ text: p.emoji, say: p.word });
        rights = set.right.map(asItem);
        distractors = set.wrong.map(asItem);
        prompt = spoken(target);
      } else {
        target = ctx.items[0];
        rights = [target];
        distractors = ctx.pickOptions(target, Math.min(7, ctx.items.length)).filter((it) => it !== target);
        prompt = isLetter ? TEXT.prompt(spoken(target), target.word) : spoken(target);
      }
      const isTarget = (it) => rights.includes(it);
      let rightTurn = 0;
      const nextRight = () => rights[rightTurn++ % rights.length];
      const { tone, sweep, noise } = ctx.sfx;

      // Pace: slow, lazy arcs at 1×, quicker at higher speeds.
      const pace = 0.6 + 0.4 * speed;              // 1 at 1×, 1.6 at 2.5×
      const flightMs = 4200 / pace;
      const gapMs = 1000 / pace;
      const maxAir = speed >= 1.5 ? 4 : 3;
      const forceAfter = speed >= 1.75 ? 1 : 2;    // non-targets in a row before a target is forced

      let done = false, hits = 0, strikes = 0, sinceTarget = 0, lastItem = null;
      const flyers = [];   // letter balls
      const stars = [];    // bullets in flight

      // ---------- DOM ----------
      const wrap = document.createElement("div");
      wrap.className = "cb";

      const top = document.createElement("div");
      top.className = "cb-top";
      const side = (cls, icon) => {
        const el = document.createElement("div");
        el.className = "cb-side " + cls;
        el.innerHTML = `<div class="cb-icon" aria-hidden="true"></div><div class="cb-pips"></div>`;
        el.querySelector(".cb-icon").textContent = icon;
        const pips = [];
        for (let i = 0; i < 3; i++) {
          const p = document.createElement("div");
          p.className = "cb-pip";
          el.querySelector(".cb-pips").appendChild(p);
          pips.push(p);
        }
        return { el, pips };
      };
      const good = side("cb-good", TEXT.goodIcon);
      const bad = side("cb-bad", TEXT.badIcon);

      const card = document.createElement("button");
      card.className = "cb-target" + (round ? "" : " word");
      card.setAttribute("aria-label", TEXT.targetLabel(spoken(target)));
      const tt = document.createElement("span");
      tt.className = "cb-tt";
      tt.textContent = target.text;
      card.appendChild(tt);
      const spk = document.createElement("span");
      spk.className = "cb-spk";
      spk.setAttribute("aria-hidden", "true");
      spk.textContent = ctx.canSpeak ? "🔊" : (!isPhonics && target.emoji) || "";
      if (spk.textContent) card.appendChild(spk);
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); replay(); });
      card.addEventListener("click", (e) => { if (e.detail === 0) replay(); });
      top.append(good.el, card, bad.el);

      const field = document.createElement("div");
      field.className = "cb-field";
      field.setAttribute("aria-label", TEXT.fieldLabel);
      const win = (x) => `<div class="cb-salwin" style="left:${x * 100}%;top:${SAL.winY * 100}%"><div class="in"></div><div class="sh l"></div><div class="sh r"></div><div class="sill"></div></div>`;
      field.innerHTML =
        '<div class="cb-sun"></div><div class="cb-ground"></div>' +
        '<div class="cb-sal"><div class="cb-salsign"></div><div class="cb-salroof"></div><div class="cb-salpost" style="left:3%"></div><div class="cb-salpost" style="right:3%"></div></div>' +
        SAL.wins.map(win).join("") +
        '<div class="cb-saldoor"><i class="l"></i><i class="r"></i></div><div class="cb-salbarrel"></div>' +
        '<div class="cb-ninja" aria-hidden="true"><div class="cb-nbody"></div><div class="cb-nface"></div>' +
        '<div class="cb-neye l"><i></i></div><div class="cb-neye r"><i></i></div><div class="cb-nstache"></div><div class="cb-nbandana"></div>' +
        '<div class="cb-nhat"></div><div class="cb-ngun"></div></div>';
      field.querySelector(".cb-salsign").textContent = TEXT.saloon;
      const winEls = [...field.querySelectorAll(".cb-salwin")];
      const barrel = field.querySelector(".cb-salbarrel");
      const cowboy = field.querySelector(".cb-ninja");


      wrap.append(top, field);
      ctx.root.appendChild(wrap);
      // ---------- Sizing ----------
      let fw = 0, fh = 0, d = 70;
      function measure() {
        const r = field.getBoundingClientRect();
        fw = r.width; fh = r.height;
        d = Math.max(54, Math.min(92, fw * 0.19, fh * 0.16));
        field.style.setProperty("--d", `${d}px`);
      }
      measure();
      const ro = new ResizeObserver(measure);
      ro.observe(field);

      // Centre of an element, in field coordinates.
      function centre(el) {
        const f = field.getBoundingClientRect(), r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2 - f.left, y: r.top + r.height / 2 - f.top };
      }
      const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

      // ---------- What comes out next ----------
      function chooseItem() {
        const pool = distractors.filter((it) => it !== lastItem);
        const want = !pool.length || lastItem === null || sinceTarget >= forceAfter || Math.random() < 0.5;
        const it = want ? nextRight() : ctx.pick(pool);
        sinceTarget = want ? 0 : sinceTarget + 1;
        lastItem = it;
        return it;
      }

      function fire() {
        if (done || ctx.ended) return;
        if (flyers.filter((f) => !f.gone).length < maxAir) launch(chooseItem());
        ctx.later(fire, gapMs * (0.8 + Math.random() * 0.4));
      }

      // Each target turns up in one of the saloon's ACTS: a window pops open, it slides past along the porch,
      // an eagle carries it across the sky, or it peeks up from behind the barrel. A window or the barrel
      // only holds one at a time, and the same act doesn't come twice in a row.
      const busyWin = new Set();
      let barrelBusy = false, lastAct = null;
      const birds = [];
      function pickAct() {
        const ok = ACTS.filter((a) => a !== lastAct && !(a === "window" && busyWin.size >= SAL.wins.length) && !(a === "barrel" && barrelBusy) && !(a === "eagle" && bossId));
        return ctx.pick(ok.length ? ok : ["slide"]);
      }
      function launch(item) {
        const act = lastAct = pickAct();
        const el = document.createElement("div");
        el.className = "cb-fly" + (isPhonics ? " pic" : isLetter ? "" : " word");
        el.textContent = item.text;
        el.style.setProperty("--ring", ctx.pick(RINGS));
        // Boss Battle: each target is held up by a flying clone of the boss (the shot bursts both).
        let boss = null;
        if (bossId) { el.classList.add("bossy"); boss = window.Boss.carrier(bossId, "calc(var(--d) * 1.25)"); el.prepend(boss); }
        const f = { el, item, boss, act, t0: performance.now(), x: 0, y: 0, base: "", claimed: false, gone: false, released: false, wobble: (Math.random() - 0.5) * 14 };
        if (act === "window") {
          const free = SAL.wins.map((_, k) => k).filter((k) => !busyWin.has(k));
          f.win = ctx.pick(free);
          busyWin.add(f.win);
          winEls[f.win].classList.add("open");
          f.dur = 2700 / pace;
          creakSound();
          field.appendChild(el);
        } else if (act === "slide") {
          f.dir = Math.random() < 0.5 ? 1 : -1;
          f.dur = 3800 / pace;
          whooshSound();
          field.appendChild(el);
        } else if (act === "eagle") {
          f.dir = Math.random() < 0.5 ? 1 : -1;
          f.dur = 4400 / pace;
          f.ey = Math.random() * 0.025;
          const b = document.createElement("div");
          b.className = "cb-eagle" + (f.dir < 0 ? " left" : "");
          b.innerHTML = '<div class="in"><div class="lg"></div><div class="lg b"></div><div class="tl"></div><div class="bd"></div><div class="wg"></div><div class="hd"></div><div class="ey a"><i></i></div><div class="ey b"><i></i></div><div class="bk"></div></div>';
          field.appendChild(b);
          f.bird = { el: b, t0: f.t0, dur: f.dur, dir: f.dir, ey: f.ey };
          birds.push(f.bird);
          screechSound();
          field.appendChild(el);
        } else {
          barrelBusy = true;
          f.dur = 2500 / pace;
          bonkSound();
          field.insertBefore(el, barrel); // (behind the barrel)
        }
        flyers.push(f);
        place(f, f.t0);
      }

      // Where a target is at time `now`. Fractions of the field, so a resize doesn't throw things around.
      const ease = (t) => 1 - Math.pow(1 - t, 3);
      const popIn = (t) => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }; // (overshoots a little)
      function birdAt(b, t) {
        const x = b.dir > 0 ? -0.15 + 1.3 * t : 1.15 - 1.3 * t;
        return { x: x * fw, y: b.ey * fh + Math.sin(t * Math.PI * 4) * d * 0.12 };
      }
      function place(f, now) {
        const t = (now - f.t0) / f.dur;
        if (t >= 1) { f.gone = true; f.el.remove(); return; }
        let x, y, sc = 1;
        if (f.act === "window") {
          x = SAL.wins[f.win] * fw; y = SAL.winY * fh;
          sc = t < 0.16 ? Math.max(0, popIn(t / 0.16)) : t > 0.86 ? Math.max(0, (1 - t) / 0.14) : 1;
          y += Math.sin(t * Math.PI * 3) * d * 0.05;
        } else if (f.act === "slide") {
          const u = f.dir > 0 ? SAL.left + (SAL.right - SAL.left) * t : SAL.right - (SAL.right - SAL.left) * t;
          x = u * fw; y = SAL.porchY * fh - Math.abs(Math.sin(t * Math.PI * 6)) * d * 0.12; // (a little hop as it goes)
          sc = Math.min(1, t * 12, (1 - t) * 12);
        } else if (f.act === "eagle") {
          const b = birdAt(f.bird, t);
          x = b.x + d * 0.85; y = b.y + d * 1.56; // (hanging from its feet)
        } else {
          const up = t < 0.2 ? ease(t / 0.2) : t > 0.8 ? ease((1 - t) / 0.2) : 1;
          x = SAL.barrelX * fw; y = (SAL.barrelTop + 0.12) * fh - up * (d * 0.95 + 0.06 * fh);
          sc = Math.min(1, up * 4); // (hidden while it is down behind the barrel)
        }
        f.x = x; f.y = y;
        f.base = `translate(${f.x}px,${f.y}px) translate(-50%,-50%) rotate(${f.wobble * Math.sin(t * Math.PI * 2)}deg)`;
        f.el.style.transform = `${f.base} scale(${sc.toFixed(3)})`;
      }
      // Free the window / barrel once a target is gone (shot, dropped or back inside).
      function release(f) {
        if (f.released) return;
        f.released = true;
        if (f.act === "window") { busyWin.delete(f.win); winEls[f.win].classList.remove("open"); }
        if (f.act === "barrel") barrelBusy = false;
      }

      // ---------- Throwing ----------
      function replay() {
        if (done) return;
        ctx.say(prompt);
        restart(card, "bump");
      }

      // The ball under (or near) the tap, if any. Balls already being aimed at are skipped.
      function nearest(p) {
        let best = null, bd = Infinity;
        flyers.forEach((f) => {
          if (f.gone || f.claimed) return;
          const r = f.el.getBoundingClientRect();
          const dx = Math.abs(p.x - f.x), dy = Math.abs(p.y - f.y);
          if (dx <= r.width / 2 + SLOP && dy <= r.height / 2 + SLOP) {
            const dd = dx * dx + dy * dy;
            if (dd < bd) { bd = dd; best = f; }
          }
        });
        return best;
      }

      // Throw at ball `f` (homing), or at point `p` when there's no ball (a free miss).
      function throwAt(f, p) {
        if (done || ctx.ended) return;
        const o = centre(cowboy);
        o.x += d * 0.7; o.y += d * 0.12; // the gun
        restart(cowboy, "throw");
        shotSound();
        const el = document.createElement("div");
        el.className = "cb-star";
        el.innerHTML = STAR_SVG;
        field.appendChild(el);
        const s = { el, ox: o.x, oy: o.y, t0: performance.now(), f, px: p ? p.x : o.x, py: p ? p.y : o.y, done: false };
        if (f) f.claimed = true;
        stars.push(s);
        stepStar(s, s.t0);
      }

      function stepStar(s, now) {
        if (s.done) return;
        const t = Math.min(1, (now - s.t0) / STAR_MS);
        if (s.f && !s.f.gone) { s.px = s.f.x; s.py = s.f.y; } // home in on the ball
        const e = 1 - (1 - t) * (1 - t);
        s.x = s.ox + (s.px - s.ox) * e;
        s.y = s.oy + (s.py - s.oy) * e;
        s.el.style.transform = `translate(${s.x}px,${s.y}px) translate(-50%,-50%) rotate(${Math.atan2(s.py - s.oy, s.px - s.ox)}rad)`;
        if (t >= 1) { s.done = true; arrive(s); }
      }

      function arrive(s) {
        const f = s.f;
        if (!f || f.gone || done || ctx.ended) {
          thunkSound();
          s.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
          ctx.later(() => s.el.remove(), 320);
          return;
        }
        if (isTarget(f.item)) {
          if (isPhonics) ctx.say(spoken(f.item)); // "bee!"
          hits++;
          fill(good.pips[hits - 1], TEXT.goodMark);
          s.el.remove();
          slice(f);
          bangSound();
          if (hits >= NEED) {
            done = true;
            ctx.win();
            ctx.confetti(field, f.x, f.y);
            restart(cowboy, "cheer");
            flyers.forEach((x) => { if (!x.gone) drop(x); });
          }
        } else {
          strikes++;
          if (isPhonics) ctx.say(spoken(f.item)); // "duck" — not a B word
          fill(bad.pips[strikes - 1], TEXT.badMark);
          bad.el.dataset.s = String(strikes);
          f.el.classList.add("wrong");
          if (f.boss) window.Boss.setMood(f.boss, "laugh"); // the wrong boss laughs as it falls
          redX(f);
          bounceOff(s);
          drop(f);
          if (strikes >= STRIKES) {
            done = true;
            ctx.lose();
            knockOut();
          } else {
            clinkSound();
          }
        }
      }

      function fill(pip, mark) {
        pip.textContent = mark;
        pip.classList.add("on");
      }

      // Burst in two; the halves fly apart and fall.
      function slice(f) {
        f.gone = true;
        const at = { x: f.x, y: f.y };
        if (!reduceMotion) {
          [-1, 1].forEach((side) => {
            const half = f.el.cloneNode(true);
            half.style.clipPath = side < 0 ? "polygon(0 0,100% 0,0 100%)" : "polygon(100% 0,100% 100%,0 100%)";
            field.insertBefore(half, f.el);
            half.animate(
              [{ transform: f.el.style.transform, opacity: 1 },
               { transform: `${f.base} translate(${side * d * 0.9}px,${fh * 0.5}px) rotate(${side * 60}deg)`, opacity: 0 }],
              { duration: 750, easing: "cubic-bezier(.4,0,.8,.6)", fill: "forwards" });
            ctx.later(() => half.remove(), 800);
          });
          const p = document.createElement("div");
          p.className = "cb-pow";
          p.style.cssText = `left:${at.x}px;top:${at.y}px;--s:${d * 1.3}px;`;
          field.insertBefore(p, f.el);
          ctx.later(() => p.remove(), 400);
          ctx.confetti(field, at.x, at.y, { count: 16 });
        }
        f.el.remove();
      }

      // Stop flying and tumble off the bottom.
      function drop(f) {
        f.gone = true;
        f.el.animate(
          [{ transform: f.el.style.transform },
           { transform: `${f.base} translate(0,${fh}px) rotate(140deg)` }],
          { duration: 900, easing: "cubic-bezier(.5,0,.9,.5)", fill: "forwards" });
        ctx.later(() => f.el.remove(), 950);
      }

      function bounceOff(s) {
        const away = s.x < s.ox ? -1 : 1;
        s.el.animate(
          [{ transform: s.el.style.transform, opacity: 1 },
           { transform: `translate(${s.x + away * d}px,${s.y + d * 1.5}px) translate(-50%,-50%) rotate(200deg)`, opacity: 0 }],
          { duration: 450, easing: "ease-in", fill: "forwards" });
        ctx.later(() => s.el.remove(), 480);
      }

      function redX(f) {
        const x = document.createElement("div");
        x.className = "cb-x";
        x.textContent = "✕";
        x.style.cssText = `left:${f.x}px;top:${f.y}px;--s:${d * 0.9}px;`;
        field.appendChild(x);
        ctx.later(() => x.remove(), 600);
      }

      // Third wrong hit: POW, the cowboy is knocked flat and everything falls.
      function knockOut() {
        koSound();
        const at = centre(cowboy);
        const p = document.createElement("div");
        p.className = "cb-pow";
        p.style.cssText = `left:${at.x}px;top:${at.y}px;--s:${d * 2}px;`;
        field.insertBefore(p, cowboy);
        ctx.later(() => p.remove(), 400);
        cowboy.classList.add("dazed"); // X eyes
        cowboy.classList.add("ko");
        if (!reduceMotion) wrap.classList.add("shake");
        flyers.forEach((x) => { if (!x.gone) drop(x); });
      }

      ctx.onTimeout(() => {
        done = true;
        flyers.forEach((f) => { if (!f.gone && isTarget(f.item)) f.el.classList.add("glow"); });
      });

      // Boss Battle showdown: the boss stands on the left beside the cowboy, shooting at the targets too.
      // They whizz just behind every ball (a miss); at time up it slices one of yours.
      const rv = window.Boss && Boss.rival(ctx);
      let rival = null;
      if (rv) {
        rival = document.createElement("div");
        rival.className = "cb-rival";
        rival.appendChild(rv.el("calc(var(--d) * 1.15)"));
        field.insertBefore(rival, cowboy);
      }
      function bossThrow(f, hit) {
        const o = centre(rival);
        restart(rival, "throw");
        shotSound();
        const el = document.createElement("div");
        el.className = "cb-star";
        el.innerHTML = STAR_SVG;
        field.appendChild(el);
        const aim = f ? { x: f.x + d * 1.2, y: f.y - d * 0.7 } : { x: fw * 0.6, y: fh * 0.2 }; // just behind it
        const t0 = performance.now(), ms = STAR_MS * 1.4;
        (function fly(now) {
          const t = Math.min(1, (now - t0) / ms), e = 1 - (1 - t) * (1 - t);
          const to = hit && f && !f.gone ? { x: f.x, y: f.y } : aim;
          const x = o.x + (to.x - o.x) * e * (hit ? 1 : 1.6), y = o.y + (to.y - o.y) * e * (hit ? 1 : 1.6); // a miss carries on past
          el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
          if (t < 1) { ctx.raf(fly); return; }
          if (hit && f && !f.gone) { el.remove(); slice(f); bangSound(); rv.bubble(window.Boss.TEXT.done, 1500); return; }
          el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: "forwards" });
          ctx.later(() => el.remove(), 260);
          if (!hit) rv.bubble(ctx.pick(window.Boss.TEXT.miss));
        })(t0);
      }
      if (rv) {
        rv.tries(4, () => {
          if (done) return;
          const live = flyers.filter((f) => !f.gone && !f.claimed && f.x > fw * 0.3);
          bossThrow(live.length ? ctx.pick(live) : null, false);
        });
        rv.onTimeUp(() => {
          const live = flyers.filter((f) => !f.gone);
          bossThrow(live.find((f) => isTarget(f.item)) || live[0] || null, true);
        });
      }

      // ---------- Input ----------
      field.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        if (done || ctx.ended) return;
        const r = field.getBoundingClientRect();
        const p = { x: e.clientX - r.left, y: e.clientY - r.top };
        throwAt(nearest(p), p);
      });

      // Desktop keyboard: type a letter to throw at a ball with it, space to replay.
      function onKey(e) {
        if (done) return;
        if (e.key === " ") { e.preventDefault(); replay(); return; }
        if (!isLetter || e.key.length !== 1) return;
        const f = flyers.find((x) => !x.gone && !x.claimed && x.item.text.toUpperCase() === e.key.toUpperCase());
        if (f) throwAt(f, null);
      }
      document.addEventListener("keydown", onKey);

      // ---------- Loop ----------
      function frame() {
        const now = performance.now();
        flyers.forEach((f) => { if (!f.gone) place(f, now); });
        stars.forEach((s) => stepStar(s, now));
        // Eagles fly on across the sky whatever happens to their target.
        for (let i = birds.length - 1; i >= 0; i--) {
          const b = birds[i], t = (now - b.t0) / b.dur;
          if (t >= 1) { b.el.remove(); birds.splice(i, 1); continue; }
          const p = birdAt(b, t);
          b.el.style.transform = `translate(${p.x}px,${p.y}px)`;
        }
        for (let i = flyers.length - 1; i >= 0; i--) if (flyers[i].gone) { release(flyers[i]); flyers.splice(i, 1); }
        for (let i = stars.length - 1; i >= 0; i--) if (stars[i].done) stars.splice(i, 1);
        ctx.raf(frame);
      }

      // ---------- Sound effects ----------
      const creakSound = () => { sweep(320, 520, 0.22, "sawtooth", 0.05); sweep(520, 300, 0.18, "sawtooth", 0.04, 0.2); };   // shutters
      const whooshSound = () => noise(0.35, "bandpass", 600, 2200, 0.18);
      const screechSound = () => { sweep(1500, 2300, 0.12, "sawtooth", 0.05); sweep(2300, 1400, 0.3, "sawtooth", 0.05, 0.12); }; // KREEE
      const bonkSound = () => { tone(220, 0.08, "square", 0.08); sweep(300, 600, 0.12, "sine", 0.15, 0.05); };
      const shotSound = () => noise(0.12, "bandpass", 1800, 5000, 0.2);
      const bangSound = () => {
        noise(0.08, "highpass", 3000, 8000, 0.35);
        tone(1318, 0.08, "square", 0.07, 0.03);
        tone(1760, 0.14, "square", 0.07, 0.09);
      };
      const clinkSound = () => {
        tone(2400, 0.06, "square", 0.08);
        tone(3100, 0.12, "triangle", 0.08, 0.03);
        sweep(420, 160, 0.25, "sawtooth", 0.1, 0.06);
      };
      const thunkSound = () => noise(0.06, "lowpass", 800, 200, 0.3);
      const koSound = () => {
        tone(2400, 0.06, "square", 0.08);
        noise(0.3, "lowpass", 900, 100, 0.5, 0.04);
        sweep(600, 90, 0.6, "square", 0.1, 0.08);
      };

      ctx.say(prompt);
      // Show the target big in the middle for a moment before play starts (ctx.reveal).
      ctx.later(fire, 500 + ctx.reveal(card)); // the first shot waits for it
      ctx.raf(frame);


      // Tutorial: point at the card, then tap 3 target balls in flight (early enough to catch them).
      ctx.tutorial(target, async (f) => {
        await f.point(card);
        await f.move(field, 400);
        const live = () => flyers.find((b) => !b.gone && !b.claimed && rights.includes(b.item) && b.x > fw * 0.35 && b.x < fw * 0.8);
        for (let n = 0; n < 8 && hits < 3 && !done; n++) {
          if (!(await f.until(live, 7000))) break;
          const b = live(), before = hits;
          await f.tap(() => (b.gone ? null : b.el));
          await f.until(() => hits > before || b.gone, 2000); // let the bullet land
          if (hits > before) await f.step();
        }
      });

      return function cleanup() {
        done = true;
        ro.disconnect();
        document.removeEventListener("keydown", onKey);
      };
    },
  });
})();
