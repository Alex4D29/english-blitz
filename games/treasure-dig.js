// TREASURE DIG — a listening game. A treasure map at the top has a 🔊 button; the voice says the
// target ("B for ball", "cat"; phonics: just "B"), and the target is never shown. On a sandy beach
// there are three red X marks, each with a sign: a letter (ABC), a picture (phonics: the one that
// starts with the letter), or a word (CVC, HFW). Tap an X over and over to dig (about 10 quick taps,
// a couple of seconds of frantic tapping): sand flies, the hole gets deeper and the dig sound rises.
// Dig the right X all the way: a shiny treasure chest pops up, the lid flies open and dozens of
// bananas burst out. Dig a wrong X all the way: a bomb comes up, its fuse fizzes, it shakes… BOOM
// (flash, shake), and the right X glows. Each X keeps its own depth, so switching is allowed, but the
// first X dug all the way decides. 3 treasures win (2026-12-29), a new target each; the 2nd bomb loses. Faster speeds: more taps to dig, and 4 X marks from 2×.
(function () {
  const GOAL = 3, MISSES = 2;
  const TEXT = {
    name: { en: "Treasure Dig" },
    icon: "🏴‍☠️",
    howTo: (list) => {
      const what = list.type === "phonics" ? "a picture that starts with that letter"
        : list.type === "letter" ? "that letter" : "that word";
      return { en: {
        steps: [
          ["👂", list.type === "phonics" ? "Listen to the letter, like \"B\"." : list.type === "letter" ? "Listen to the letter, like \"B for ball\"." : "Listen to the word, like \"cat\"."],
          ["❌", `Find the X with ${what}.`],
          ["👆", "Tap it again and again to dig. Faster, faster!"],
          ["💰", "Treasure! Full of bananas! Dig up 3 to win."],
        ],
        tips: [
          "Tap the map to hear it again.",
          "Dig the wrong X and you find a bomb… BOOM! Two of those and you lose.",
          "When the game speeds up, digging takes more taps.",
        ],
      } };
    },
    instruction: { en: "DIG FOR\nTREASURE!" },
    mapLabel: "Hear it again",
    spotLabel: (t) => `Dig at ${t}`,
    answer: (spoken, word) => (word ? `${spoken} for ${word}` : spoken),
    boom: "BOOM!",
    arr: "ARRR!",
    pirateLabel: "Hear it again",
    // Crabby Boss's stage 1 (Boss Battle, bossArt): he buried the giant ice cream here
    crabHey: "HEY! STOP!",
    crabMine: "MY ICE CREAM!",
    crabHaha: "HA HA HA!",
    crabSlow: "TOO SLOW!",
    snap: "SNAP!",
  };

  // A pirate ship out at sea, palm trees and a crab (2026-12-28)
  const SHORE = '<svg class="td-ship" viewBox="0 0 200 150" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M96 104 V8 M96 14 l26 8 -26 9 Z" fill="#111"/><path d="M60 34 Q112 26 140 38 Q150 66 138 92 Q104 82 58 92 Q70 62 60 34 Z" fill="#fff"/><circle cx="100" cy="56" r="13" fill="#111"/><path d="M88 76 l24 8 M112 76 l-24 8" stroke-width="5"/><path d="M12 98 H186 Q180 140 146 142 H56 Q22 140 12 98 Z" fill="#a5672f"/><circle cx="66" cy="120" r="7" fill="#ffd400"/><circle cx="100" cy="120" r="7" fill="#ffd400"/><circle cx="134" cy="120" r="7" fill="#ffd400"/></g></svg><svg class="td-palms" viewBox="0 0 260 200" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><g transform="translate(70 196) scale(0.72)"><path d="M-9 0 Q-2 -70 14 -128 L28 -122 Q16 -60 13 0 Z" fill="#b07a43"/><path d="M-4 -30 l16 4 M1 -62 l15 4 M8 -94 l14 4" fill="none" stroke-width="3"/><path d="M20 -126 Q-30 -160 -58 -112 Q-18 -128 20 -126 Z M20 -126 Q70 -160 98 -108 Q60 -126 20 -126 Z" fill="#3fae49"/><path d="M20 -126 Q-10 -188 -46 -160 Q-8 -152 20 -126 Z M20 -126 Q48 -188 88 -162 Q50 -152 20 -126 Z" fill="#57c75a"/><circle cx="14" cy="-116" r="9" fill="#8a5a33"/><circle cx="31" cy="-116" r="9" fill="#8a5a33"/></g><g transform="translate(168 196) scale(1)"><path d="M-9 0 Q-2 -70 14 -128 L28 -122 Q16 -60 13 0 Z" fill="#b07a43"/><path d="M-4 -30 l16 4 M1 -62 l15 4 M8 -94 l14 4" fill="none" stroke-width="3"/><path d="M20 -126 Q-30 -160 -58 -112 Q-18 -128 20 -126 Z M20 -126 Q70 -160 98 -108 Q60 -126 20 -126 Z" fill="#3fae49"/><path d="M20 -126 Q-10 -188 -46 -160 Q-8 -152 20 -126 Z M20 -126 Q48 -188 88 -162 Q50 -152 20 -126 Z" fill="#57c75a"/><circle cx="14" cy="-116" r="9" fill="#8a5a33"/><circle cx="31" cy="-116" r="9" fill="#8a5a33"/></g></g></svg><svg class="td-pal" viewBox="0 0 140 90" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M34 62 l-20 14 M40 70 l-14 16 M106 62 l20 14 M100 70 l14 16 M32 48 L16 34 M108 48 L124 34" fill="none"/><path d="M16 36 Q-2 26 8 8 L16 20 L26 8 Q34 28 16 36 Z M124 36 Q142 26 132 8 L124 20 L114 8 Q106 28 124 36 Z" fill="#ff5a3c"/><ellipse cx="70" cy="58" rx="40" ry="26" fill="#ff5a3c"/><circle cx="60" cy="30" r="11" fill="#fff"/><circle cx="82" cy="31" r="9.0" fill="#fff"/><circle cx="62.2" cy="31" r="4.6" stroke="none"/><circle cx="83.1" cy="32" r="4.0" stroke="none"/><path d="M54 62 Q70 78 88 62 Z" fill="#5a0f1e"/></g></svg>';

  const CSS = `
  .td-ship, .td-palms, .td-pal { position:absolute; pointer-events:none; overflow:visible; }
  .td-ship { left:44%; top:calc(var(--sea) * .12); height:calc(var(--sea) * .78); animation:td-sail 2.4s ease-in-out infinite alternate; transform-origin:50% 100%; } @keyframes td-sail { from { transform:rotate(-3deg); } to { transform:translateX(14px) rotate(3deg); } }
  .td-palms { right:1%; top:calc(var(--sea) * .45); height:calc(var(--signs) - var(--sea) * .45 - 8px); }
  .td-pal { left:31%; bottom:1.5%; height:max(30px, 8%); animation:td-pace 1.6s steps(4) infinite alternate; } @keyframes td-pace { to { transform:translateX(30px); } }
  @media (prefers-reduced-motion: reduce) { .td-ship, .td-pal { animation:none; } }
  .td { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:8px; padding-bottom:8px; }
  /* The treasure map: parchment, a dotted path to a red X, and a big 🔊 */
  /* The pirate: a silly teal monster beside the map. One big googly eye and an eye patch, a black tricorn
     with a skull, a curly moustache, and a grin with a gold tooth. */
  .td-top { flex:none; display:flex; align-items:flex-end; justify-content:center; gap:10px; width:100%; }
  .td-pirate { position:relative; flex:none; width:96px; height:110px; transform-origin:50% 100%; }
  /* …standing on the beach, up at the top left above the X marks (the teacher asked for it; it used to stand beside the map) */
  .td-pspot { position:absolute; left:0; top:0; width:96px; height:110px; z-index:3; transform-origin:50% 100%; }
  .td-pbody { position:absolute; left:4%; right:4%; top:30%; bottom:0; background:#2bb5a0; border:4px solid #111; border-radius:46% 46% 34% 34%; }
  .td-phat { position:absolute; left:-6%; right:-6%; top:6%; height:34%; background:#222; border:4px solid #111; border-radius:50% 50% 12% 12% / 70% 70% 12% 12%; z-index:2;
    transform-origin:50% 100%; transition:transform .4s cubic-bezier(.3,1.5,.5,1); }
  .td-phat::after { content:""; position:absolute; left:50%; top:22%; width:22%; aspect-ratio:1; margin-left:-11%; background:#fff; border:2px solid #111; border-radius:50% 50% 40% 40%; }
  .td-peye { position:absolute; left:14%; top:42%; width:36%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; z-index:1; }
  .td-peye i { position:absolute; left:28%; top:30%; width:46%; aspect-ratio:1; background:#111; border-radius:50%; animation:td-goggle 1.1s ease-in-out infinite; }
  .td-ppatch { position:absolute; right:14%; top:46%; width:28%; height:22%; background:#111; border-radius:40% 40% 50% 50%; z-index:1; }
  .td-ppatch::before { content:""; position:absolute; left:-140%; right:-30%; top:-36%; height:14%; background:#111; transform:rotate(-14deg); }   /* the strap */
  .td-pstache { position:absolute; left:22%; right:22%; top:68%; height:10%; z-index:2; border:4px solid #111; border-top:0; border-radius:0 0 50% 50%; background:#7a4a1c; }
  .td-pmouth { position:absolute; left:28%; right:28%; top:76%; height:14%; background:#6b1020; border:3px solid #111; border-radius:4px 4px 999px 999px; overflow:hidden; z-index:1; }
  .td-pmouth::after { content:""; position:absolute; left:30%; top:0; width:22%; height:46%; background:#ffd400; border:1px solid #111; }   /* a gold tooth */
  .td-pirate.dig { animation:td-bob .14s ease-out; }
  .td-pirate.yay { animation:td-hop .4s cubic-bezier(.2,1.6,.4,1) 3; }
  .td-pirate.sooty .td-pbody, .td-pirate.sooty .td-peye { filter:brightness(.25); }
  .td-pirate.sooty .td-peye i { animation:td-dizzy .45s linear infinite; }
  .td-pirate.sooty .td-phat { transform:translate(30%, -90%) rotate(40deg); }   /* blown off */
  .td-pirate.sad .td-pmouth { border-radius:999px 999px 4px 4px; height:9%; top:80%; }
  .td-say { position:absolute; left:70%; top:-14px; z-index:5; padding:2px 8px; background:#fff; border:3px solid #111; border-radius:12px; font-size:1.1rem; white-space:nowrap;
    animation:td-saypop .3s cubic-bezier(.2,1.8,.4,1) both; }
  @keyframes td-goggle { 0%, 100% { transform:translate(-16%, 0); } 50% { transform:translate(16%, -12%); } }
  @keyframes td-dizzy { from { transform:rotate(0) translate(30%); } to { transform:rotate(360deg) translate(30%); } }
  @keyframes td-bob { 50% { transform:translateY(3px) scaleY(.94); } }
  @keyframes td-hop { 50% { transform:translateY(-22%); } }
  @keyframes td-saypop { from { transform:scale(.2); } }
  .td-pips { align-self:center; display:flex; flex-direction:column; gap:4px; } .td-pips div { display:flex; gap:4px; }
  .td-pip { width:26px; height:26px; border:3px solid #111; border-radius:50%; background:#fff; display:flex; align-items:center; justify-content:center; font-size:15px; line-height:1; box-sizing:border-box; }
  .td-pip.on { background:#ffe95c; } .td-pip.on::after { content:"💰"; } .td-pip.x.on { background:#ff8fa3; } .td-pip.x.on::after { content:"💣"; }
  .td-map { flex:none; position:relative; width:min(62%, 240px); height:78px; padding:0; border:5px solid #111; border-radius:12px; cursor:pointer; touch-action:manipulation;
    background:#f3d9a4; background-image:radial-gradient(circle at 20% 30%, rgba(160,110,50,.25) 0 10%, transparent 11%), radial-gradient(circle at 80% 70%, rgba(160,110,50,.2) 0 12%, transparent 13%);
    box-shadow:0 6px 0 #111; transform:rotate(-2deg); font:inherit; }
  .td-map svg { position:absolute; inset:6px; width:calc(100% - 12px); height:calc(100% - 12px); }
  .td-map .spk { position:absolute; left:50%; top:50%; transform:translate(-50%, -50%); width:56px; height:56px; border-radius:50%; background:#fff; border:4px solid #111;
    display:flex; align-items:center; justify-content:center; font-size:1.7rem; box-shadow:0 3px 0 #111; }
  .td-beach { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:#f7d488; background-image:radial-gradient(circle, #e9bf6a 2px, transparent 3px), radial-gradient(circle, #fbe3a8 2px, transparent 3px);
    background-size:26px 26px, 34px 34px; background-position:0 0, 13px 17px; touch-action:manipulation; }
  .td-beach::before { content:""; position:absolute; left:-5%; right:-5%; top:-30px; height:calc(var(--sea, 32px) + 30px); background:#3fb6e8; border-bottom:5px solid #fff;
    border-radius:0 0 50% 50% / 0 0 40% 40%; }   /* a strip of sea at the top */
  .td-fx { position:absolute; inset:0; pointer-events:none; overflow:visible; z-index:8; }
  /* Boss Battle showdown: the boss digs its own hole, up the beach behind the X marks */
  .td-rival { position:absolute; left:0; top:0; z-index:2; pointer-events:none; }
  .td-rival .bx-boss { margin:calc(var(--bbs) * -1) 0 0 calc(var(--bbs) * -.75); }
  .td-bhole { position:absolute; left:calc(var(--bbs) * .1); top:calc(var(--bbs) * -.16); width:calc(var(--bbs) * .8); height:calc(var(--bbs) * .3); border-radius:50%;
    background:radial-gradient(ellipse at 50% 60%, #3a2410 0 35%, #6b4520 60%, #a87a3c 100%); border:3px solid #111; transform:scale(var(--d, .15)); transition:transform .1s; }
  .td-bspade { position:absolute; left:calc(var(--bbs) * .25); top:calc(var(--bbs) * -.75); font-size:calc(var(--bbs) * .42); line-height:1; transform-origin:30% 90%; }
  .td-bspade.dig { animation:td-bdig .25s ease-in-out 2; }
  .td-bloot { position:absolute; left:calc(var(--bbs) * .2); top:calc(var(--bbs) * -.6); font-size:calc(var(--bbs) * .5); line-height:1; animation:td-bloot .5s cubic-bezier(.2,1.8,.4,1) both; }
  @keyframes td-bdig { 50% { transform:rotate(40deg) translateY(10%); } }
  @keyframes td-bloot { from { transform:translateY(60%) scale(.3); } }

  /* An X spot: its sign on a stake, the painted X, the hole, a pile of sand */
  .td-spot { position:absolute; width:var(--sp); height:calc(var(--sp) * 1.5); transform:translate(-50%, -100%); padding:0; border:0; background:none; font:inherit;
    cursor:pointer; touch-action:manipulation; }
  .td-sign { position:absolute; left:50%; top:0; transform:translateX(-50%) rotate(var(--tilt, -3deg)); min-width:80%; height:44%; padding:0 6px; background:#fff;
    border:4px solid #111; border-radius:10px; box-shadow:0 4px 0 #111; color:#111; display:flex; align-items:center; justify-content:center; white-space:nowrap;
    font-size:calc(var(--sp) * .36); line-height:1; z-index:3; }
  .td-sign.pic { font-size:calc(var(--sp) * .34); }
  .td-sign::after { content:""; position:absolute; left:50%; top:100%; width:7px; height:calc(var(--sp) * .2); margin-left:-3.5px; background:#8b5a2b; border:2px solid #111; z-index:-1; }
  .td-ground { position:absolute; left:0; right:0; bottom:0; height:42%; }
  .td-x { position:absolute; inset:8% 14%; transition:opacity .2s, transform .2s; }
  .td-x::before, .td-x::after { content:""; position:absolute; left:50%; top:50%; width:110%; height:22%; background:#e8173c; border:3px solid #111; border-radius:8px; }
  .td-x::before { transform:translate(-50%, -50%) rotate(28deg); } .td-x::after { transform:translate(-50%, -50%) rotate(-28deg); }
  .td-hole { position:absolute; left:50%; top:52%; width:96%; height:70%; transform:translate(-50%, -50%) scale(var(--d, 0)); border-radius:50%;
    background:radial-gradient(ellipse at 50% 60%, #3a2410 0 35%, #6b4520 60%, #a87a3c 100%); border:4px solid #111; transition:transform .08s ease-out; }
  .td-pile { position:absolute; right:-24%; bottom:4%; width:46%; height:calc(60% * var(--d, 0)); background:#e3b660; border:3px solid #111; border-bottom:0;
    border-radius:50% 50% 0 0; transition:height .08s; }
  .td-spot:not(.digging) .td-pile { display:none; }
  .td-spot.live:not(.digging) .td-x { animation:td-pulse 1.4s ease-in-out infinite; }
  .td-spot.thud .td-ground { animation:td-thud .12s ease-out; }
  .td-spot.dim { opacity:.45; }
  .td-spot.right .td-sign { background:#b8ffcf; box-shadow:0 0 0 5px #fff, 0 0 0 10px #00b86b; animation:td-wiggle .4s ease-in-out 3; }
  .td-shovel { position:absolute; font-size:calc(var(--sp) * .5); line-height:1; transform:translate(-30%, -80%) rotate(-30deg); pointer-events:none; z-index:6; }
  .td-spot .wk-tap { top:48%; } .td-spot.tip .td-shovel { visibility:hidden; }
  .td-shovel.dig { animation:td-dig .16s ease-in-out; }
  .td-grain { position:absolute; width:9px; height:9px; margin:-4.5px 0 0 -4.5px; background:#d9a84f; border:2px solid #111; border-radius:50%; pointer-events:none; }

  /* The treasure chest (CSS): a brown box with gold bands; the lid flips open */
  .td-chest { position:absolute; left:50%; bottom:30%; width:calc(var(--sp) * 1.05); height:calc(var(--sp) * .78); transform:translateX(-50%); z-index:5; pointer-events:none; }
  .td-cbox { position:absolute; left:0; right:0; bottom:0; height:60%; background:#a0612a; border:4px solid #111; border-radius:4px 4px 8px 8px;
    background-image:linear-gradient(90deg, transparent 0 14%, #f5c518 14% 22%, transparent 22% 78%, #f5c518 78% 86%, transparent 86%); }
  .td-cbox::after { content:""; position:absolute; left:50%; top:-14%; width:18%; height:40%; margin-left:-9%; background:#f5c518; border:3px solid #111; border-radius:4px; }
  .td-clid { position:absolute; left:-2%; right:-2%; bottom:56%; height:46%; background:#b8733a; border:4px solid #111; border-radius:50% 50% 4px 4px / 80% 80% 4px 4px;
    background-image:linear-gradient(90deg, transparent 0 14%, #f5c518 14% 22%, transparent 22% 78%, #f5c518 78% 86%, transparent 86%);
    transform-origin:50% 100%; transition:transform .3s cubic-bezier(.3,1.6,.5,1); }
  .td-chest.open .td-clid { transform:translateY(-30%) rotate(-28deg) translateX(-30%); }
  .td-glow { position:absolute; left:50%; bottom:40%; width:180%; height:180%; transform:translate(-50%, 50%) scale(0); border-radius:50%;
    background:radial-gradient(circle, rgba(255,240,140,.95) 0 30%, rgba(255,220,60,0) 70%); transition:transform .3s; }
  .td-chest.open .td-glow { transform:translate(-50%, 50%) scale(1); }
  .td-chest.rise { animation:td-rise .35s cubic-bezier(.2,1.6,.4,1) both; }
  .td-sparkle { position:absolute; font-size:1.3rem; pointer-events:none; animation:td-spark .8s ease-out forwards; }
  .td-banana { position:absolute; left:0; top:0; font-size:calc(var(--sp) * .42); line-height:1; pointer-events:none; }

  /* The bomb (CSS): a black ball with a shine, a fuse and a fizzing spark */
  .td-bomb { position:absolute; left:50%; bottom:30%; width:calc(var(--sp) * .78); height:calc(var(--sp) * .78); transform:translateX(-50%); z-index:5; pointer-events:none; }
  .td-bomb .ball { position:absolute; inset:16% 0 0; background:radial-gradient(circle at 35% 35%, #666 0 12%, #222 30%, #000 70%); border:4px solid #111; border-radius:50%; }
  .td-bomb .cap { position:absolute; left:50%; top:6%; width:28%; height:16%; margin-left:-14%; background:#444; border:3px solid #111; border-radius:4px; }
  .td-bomb .fuse { position:absolute; left:58%; top:-10%; width:24%; height:22%; border:4px solid #8b5a2b; border-color:#8b5a2b transparent transparent #8b5a2b; border-radius:50% 0 0 0; }
  .td-bomb .spark { position:absolute; left:82%; top:-18%; width:26%; height:26%; background:radial-gradient(circle, #fff 0 20%, #ffd400 40%, #ff6a00 70%, transparent 72%);
    border-radius:50%; animation:td-fizz .12s steps(2) infinite; }
  .td-bomb.rise { animation:td-rise .35s cubic-bezier(.2,1.6,.4,1) both; }
  .td-bomb.shake { animation:td-shake .08s linear infinite; }
  .td-boom { position:absolute; width:calc(var(--sp) * 3); height:calc(var(--sp) * 3); transform:translate(-50%, -50%) scale(.2); z-index:9; pointer-events:none;
    background:radial-gradient(circle, #fff 0 18%, #ffd400 32%, #ff6a00 55%, #e8173c 70%, transparent 71%);
    clip-path:polygon(50% 0, 61% 30%, 95% 15%, 72% 45%, 100% 55%, 70% 64%, 85% 95%, 55% 75%, 40% 100%, 36% 72%, 5% 88%, 26% 58%, 0 40%, 30% 35%, 15% 8%, 42% 26%);
    animation:td-boom .5s ease-out forwards; }
  .td-boomtxt { position:absolute; transform:translate(-50%, -50%) rotate(-8deg); z-index:10; pointer-events:none; font-size:calc(var(--sp) * .6); color:#ffd400;
    -webkit-text-stroke:3px #111; paint-order:stroke fill; text-shadow:0 5px 0 #111; animation:td-pop .3s cubic-bezier(.2,1.8,.4,1) both; }
  .td-beach.flash::after { content:""; position:absolute; inset:0; background:#fff; z-index:11; animation:td-flash .35s ease-out forwards; pointer-events:none; }
  .td.shake { animation:td-shake .07s linear 6; }
  .td-spot.sooty .td-sign { filter:brightness(.35); }

  /* Crabby Boss (his stage 1): he stands where the pirate stands, scuttling side to side, guarding the ice cream he
     buried. A wrong X: a giant claw comes up out of the hole and SNAPs. */
  .td-crab { position:absolute; left:0; bottom:0; animation:td-scuttle .5s ease-in-out infinite alternate; }
  .td-crab.fast { animation-duration:.18s; }
  .td-claw { position:absolute; left:50%; bottom:26%; width:calc(var(--sp) * .95); height:calc(var(--sp) * .95); transform:translateX(-50%); z-index:5; pointer-events:none; }
  .td-claw i { position:absolute; background:radial-gradient(circle at 40% 30%, #ff9a7a, #e8452a 70%); border:4px solid #111; }
  .td-claw i.c { left:38%; top:58%; width:26%; height:60%; border-radius:40% 40% 10% 10%; }
  .td-claw i.b { left:16%; top:44%; width:62%; height:30%; border-radius:50% 40% 50% 60%; }
  .td-claw i.a { left:10%; top:6%; width:80%; height:46%; border-radius:60% 60% 30% 70% / 70% 70% 30% 50%; transform-origin:85% 95%; transform:rotate(-34deg); transition:transform .08s ease-in; }
  .td-claw.rise { animation:td-rise .35s cubic-bezier(.2,1.6,.4,1) both; }
  .td-claw.open i.a { animation:td-clack .16s ease-in-out infinite alternate; }
  .td-claw.snap i.a { animation:none; transform:rotate(6deg); }
  .td-claw.snap { animation:td-shake .07s linear 5; }
  @keyframes td-scuttle { from { translate:-14px 0; } to { translate:14px 0; } }
  @keyframes td-clack { from { transform:rotate(-34deg); } to { transform:rotate(-14deg); } }

  @keyframes td-pulse { 50% { transform:scale(1.08); } }
  @keyframes td-thud { 50% { transform:translateY(3px) scaleY(.94); } }
  @keyframes td-dig { 0% { transform:translate(-30%, -80%) rotate(-30deg); } 50% { transform:translate(-20%, -40%) rotate(10deg); } 100% { transform:translate(-30%, -80%) rotate(-30deg); } }
  @keyframes td-wiggle { 25% { rotate:-6deg; } 75% { rotate:6deg; } }
  @keyframes td-rise { from { transform:translateX(-50%) translateY(60%) scale(.3); } }
  @keyframes td-spark { from { opacity:1; transform:scale(.4); } to { opacity:0; transform:scale(1.6) translateY(-30px); } }
  @keyframes td-fizz { 50% { transform:scale(1.4) rotate(40deg); } }
  @keyframes td-shake { 25% { translate:-4px 1px; } 75% { translate:4px -1px; } }
  @keyframes td-boom { 60% { transform:translate(-50%, -50%) scale(1.1); opacity:1; } to { transform:translate(-50%, -50%) scale(1.3); opacity:0; } }
  @keyframes td-pop { from { transform:translate(-50%, -50%) scale(.2) rotate(-8deg); } }
  @keyframes td-flash { from { opacity:.9; } to { opacity:0; } }
  @media (prefers-reduced-motion: reduce) {
    .td-spot.live .td-x, .td-spot.right .td-sign, .td-bomb .spark, .td-bomb.shake, .td.shake, .td-shovel.dig, .td-chest.rise, .td-bomb.rise { animation:none !important; }
  }`;

  function injectCss() {
    if (document.getElementById("td-css")) return;
    const style = document.createElement("style");
    style.id = "td-css";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  registerMicrogame({
    id: "treasure-dig",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 26000, // 3 treasures (the clock stops from each find until the next X marks are up)
    hardBonusMs: 5000,
    input: "tap",
    tutorial: true, // has a ctx.tutorial script
    listening: true, // the target is only ever spoken: left out when listening games are off (Settings)
    bossRival: true, // Boss Battle showdown: the boss digs its own hole
    bossArt: ["crab"], // Boss Battle: Crabby Boss's stage 1 (he buried the giant ice cream; a wrong X and his claw SNAPs)

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      const type = ctx.list.type;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { tone, sweep, noise } = ctx.sfx;
      const n = speed >= 2 ? 4 : 3;
      const TAPS = speed >= 2 ? 13 : speed >= 1.5 ? 12 : 10;  // taps to dig all the way (a couple of seconds)
      const letterName = (it) => it.say || it.text.toUpperCase();
      const crab = !!(window.Boss && window.Boss.fighting(ctx) === "crab");

      // ---------- Content: spots = [{ text, kind: "letter" | "pic" | "word", right }]; a new target each round, all made now (Versus) ----------
      function makeRound(target) {
        let prompt, answer, spots;
        if (type === "phonics") {
          target = ctx.phonics.pics(target).length ? target : ctx.items.find((it) => ctx.phonics.pics(it).length) || target;
          const set = ctx.phonics.set(target, 1, n - 1), right = set.right[0];
          prompt = letterName(target);
          answer = TEXT.answer(letterName(target), right.word);
          spots = [right, ...set.wrong].map((p) => ({ text: p.emoji, kind: "pic", right: p === right }));
        } else if (type === "letter") {
          prompt = answer = TEXT.answer(letterName(target), target.word);
          spots = ctx.pickOptions(target, n).map((o) => ({ text: o.text.toUpperCase(), kind: "letter", right: o === target }));
        } else {
          const ok = (it) => it.text.length <= 6;
          if (!ok(target)) target = ctx.items.find(ok) || target;
          prompt = answer = target.say || target.text;
          spots = ctx.pickOptions(target, n + 2).filter((o) => o === target || ok(o)).slice(0, n)
            .map((o) => ({ text: o.text, kind: "word", right: o === target }));
          if (!spots.some((s) => s.right)) spots[0] = { text: target.text, kind: "word", right: true };
        }
        return { target, prompt, answer, spots: ctx.shuffle(spots) };
      }
      const rounds = ctx.choiceSteps(GOAL, 2).map((s) => makeRound(s.target));
      let hits = 0, misses = 0, busy = false, { prompt, answer, spots } = rounds[0]; // busy: a chest or a bomb is coming up

      // ---------- DOM ----------
      const wrap = document.createElement("div");
      wrap.className = "td";
      const map = document.createElement("button");
      map.className = "td-map";
      map.setAttribute("aria-label", TEXT.mapLabel);
      map.innerHTML = '<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">' +
        '<path d="M10 48 C40 10 70 55 100 30 S150 8 170 22" fill="none" stroke="#7a4a1c" stroke-width="3" stroke-dasharray="6 6"/>' +
        '<path d="M176 14 l14 14 M190 14 l-14 14" stroke="#e8173c" stroke-width="5" stroke-linecap="round"/></svg>' +
        '<span class="spk">🔊</span>';
      map.addEventListener("pointerdown", (e) => { e.preventDefault(); replay(); });
      const beach = document.createElement("div");
      beach.className = "td-beach";
      const fx = document.createElement("div");
      fx.className = "td-fx";
      beach.innerHTML = SHORE;
      beach.appendChild(fx);
      // The pirate stands on the beach (tap it to hear the target again, too); the map has the top to itself.
      const top = document.createElement("div");
      top.className = "td-top";
      const pirate = document.createElement("button");
      pirate.className = "td-pirate";
      pirate.style.cssText = "padding:0;border:0;background:none;font:inherit;cursor:pointer;touch-action:manipulation;";
      pirate.setAttribute("aria-label", TEXT.pirateLabel);
      pirate.innerHTML = '<div class="td-pbody"></div><div class="td-phat"></div><div class="td-peye"><i></i></div><div class="td-ppatch"></div>' +
        '<div class="td-pstache"></div><div class="td-pmouth"></div>';
      pirate.addEventListener("pointerdown", (e) => { e.preventDefault(); replay(); });
      // Crabby Boss stands in for the pirate (same spot, same tap-to-hear).
      let cb = null;
      if (crab) {
        pirate.innerHTML = "";
        cb = window.Boss.el("crab", 140);
        cb.classList.add("td-crab");
        pirate.appendChild(cb);
      }
      const crabMood = (m) => { if (cb) window.Boss.setMood(cb, m); };
      const pips = document.createElement("div");
      pips.className = "td-pips";
      pips.innerHTML = `<div>${'<span class="td-pip"></span>'.repeat(GOAL)}</div><div>${'<span class="td-pip x"></span>'.repeat(MISSES)}</div>`;
      top.append(map, pips);
      const pspot = document.createElement("div");
      pspot.className = "td-pspot";
      pspot.appendChild(pirate);
      beach.appendChild(pspot);
      wrap.append(top, beach);
      function pirateSays(text) {
        pirate.querySelector(".td-say")?.remove();
        const s = document.createElement("div");
        s.className = "td-say";
        s.textContent = text;
        pirate.appendChild(s);
      }
      ctx.root.appendChild(wrap);

      const tilts = ["-4deg", "3deg", "-2deg", "4deg"];
      let holes = [];
      const makeHoles = () => spots.map((s, i) => {
        const el = document.createElement("button");
        el.className = "td-spot live";
        el.setAttribute("aria-label", TEXT.spotLabel(s.text));
        el.style.setProperty("--tilt", tilts[i % tilts.length]);
        el.innerHTML = '<div class="td-sign"></div><div class="td-ground"><div class="td-pile"></div><div class="td-hole"></div><div class="td-x"></div></div>';
        const sign = el.querySelector(".td-sign");
        sign.textContent = s.text;
        if (s.kind === "pic") sign.classList.add("pic");
        el.addEventListener("pointerdown", (e) => { e.preventDefault(); dig(h); });
        el.addEventListener("click", (e) => { if (e.detail === 0) dig(h); }); // keyboard
        beach.appendChild(el);
        const h = { el, sign, s, depth: 0, x: 0, y: 0, ground: el.querySelector(".td-ground") };
        return h;
      });
      holes = makeHoles();

      // ---------- Layout ----------
      let W = 0, H = 0, sp = 90;
      function layout() {
        W = beach.clientWidth; H = beach.clientHeight;
        sp = Math.max(64, Math.min((W - 24) / n - 14, H * 0.46, 150));
        beach.style.setProperty("--sp", `${sp}px`);
        holes.forEach((h, i) => {
          h.x = (W / n) * (i + 0.5);
          h.y = H * (n === 4 ? (i % 2 ? 0.86 : 0.74) : 0.8) + (i === 1 && n === 3 ? H * 0.06 : 0);
          h.el.style.left = `${h.x}px`;
          h.el.style.top = `${Math.min(H - 6, h.y)}px`;
          h.sign.style.fontSize = h.s.kind === "word" ? `${Math.min(sp * 0.34, (sp * 1.1) / (h.s.text.length * 0.6))}px` : "";
        });
        // The pirate: on the sand at the top left, feet just above the highest sign, scaled to fit under the sea.
        const signTop = Math.min(...holes.map((h) => Math.min(H - 6, h.y) - sp * 1.5));
        const k = Math.max(0.55, Math.min(1.1, (signTop - 36) / 110));
        beach.style.setProperty("--sea", `${Math.max(32, Math.min(signTop - 150, H * 0.2))}px`); // (deeper when there's room above the pirate)
        beach.style.setProperty("--signs", `${Math.max(60, signTop)}px`);
        pspot.style.transform = `translate(${Math.max(6, W * 0.05) + 48 * (k - 1)}px, ${signTop - 4 - 110}px) scale(${k.toFixed(3)})`;
      }
      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(beach);

      // Boss Battle showdown: the boss digs its own hole up the beach, behind the X marks. Dig, dig… nothing
      // (a few times); and at time up, it digs up a treasure of its own.
      const rv = window.Boss && Boss.rival(ctx);
      let rival = null, bdepth = 0.15;
      if (rv) {
        rival = document.createElement("div");
        rival.className = "td-rival";
        rival.innerHTML = '<div class="td-bhole"></div>';
        rival.appendChild(rv.el("var(--bbs)"));
        rival.insertAdjacentHTML("beforeend", '<div class="td-bspade">🪏</div>');
        beach.appendChild(rival);
        const placeRival = () => {
          const bs = Math.max(50, Math.min(H * 0.24, 90));
          beach.style.setProperty("--bbs", `${bs}px`);
          const top = Math.min(...holes.map((h) => Math.min(H - 6, h.y) - sp * 1.5)); // the top of the highest sign
          rival.style.transform = `translate(${W * 0.5}px, ${Math.max(bs + 34, Math.min(top - 6, H * 0.5))}px)`;
        };
        placeRival();
        new ResizeObserver(placeRival).observe(beach);
        const spade = rival.querySelector(".td-bspade"), bhole = rival.querySelector(".td-bhole");
        const bossDig = () => {
          spade.classList.remove("dig"); void spade.offsetWidth; spade.classList.add("dig");
          [0, 0.25].forEach((d) => noise(0.06, "bandpass", 1400, 900, 0.18, d));
          bdepth = Math.min(1, bdepth + 0.22);
          bhole.style.setProperty("--d", bdepth.toFixed(2));
        };
        rv.tries(3, () => { if (done) return; bossDig(); ctx.later(() => { if (!done) rv.bubble(ctx.pick(window.Boss.TEXT.miss)); }, 450); });
        rv.onTimeUp(() => {
          bossDig();
          ctx.later(() => {
            rival.insertAdjacentHTML("beforeend", '<div class="td-bloot">💰</div>');
            [784, 988, 1175].forEach((f, n) => tone(f, 0.1, "triangle", 0.08, n * 0.07));
            rv.bubble(window.Boss.TEXT.done, 1500);
          }, 450);
        });
      }

      // ---------- Digging ----------
      let done = false;
      const centerOf = (el) => { const r = el.getBoundingClientRect(), b = beach.getBoundingClientRect(); return { x: r.left + r.width / 2 - b.left, y: r.top + r.height / 2 - b.top }; };
      // Stopped digging half-way? A finger taps away on that X, TAP TAP TAP!, until the next tap (your idea, 2026-12-26).
      let tip = null, lastDig = 0;
      const noTip = () => { if (tip) { tip.parentNode.classList.remove("tip"); tip.remove(); } tip = null; };
      function dig(h) {
        if (done || busy || h.out || ctx.ended) return;
        noTip(); const id = ++lastDig;
        if (!ctx.demo) ctx.later(() => { if (id === lastDig && !done && !ctx.ended) { tip = window.WordKit.tapHint(ctx, h.el, sp); h.el.classList.add("tip"); } }, 900);
        h.depth = Math.min(TAPS, h.depth + 1);
        const d = h.depth / TAPS;
        h.el.classList.add("digging");
        h.el.style.setProperty("--d", (0.25 + d * 0.75).toFixed(3));
        h.el.querySelector(".td-x").style.opacity = String(Math.max(0, 1 - d * 1.6));
        h.el.classList.remove("thud"); void h.el.offsetWidth; h.el.classList.add("thud");
        // The dig sound rises as the hole gets deeper.
        noise(0.05, "bandpass", 500 + d * 900, 800, 0.35);
        tone(200 + d * 500, 0.05, "square", 0.05);
        shovel(h);
        pirate.classList.remove("dig"); void pirate.offsetWidth; pirate.classList.add("dig"); // it bobs along with the digging
        // Crabby panics once you're half way down to his ice cream.
        if (cb && h.s.right && d >= 0.5 && !cb.warned) { cb.warned = true; cb.classList.add("fast"); crabMood("angry"); pirateSays(TEXT.crabHey); sweep(700, 300, 0.2, "square", 0.06); }
        if (!reduceMotion) sand(h, 4);
        if (h.depth >= TAPS) found(h);
      }
      function shovel(h) {
        let s = h.el.querySelector(".td-shovel");
        if (!s) {
          s = document.createElement("div");
          s.className = "td-shovel";
          s.textContent = "🪏";
          s.style.left = "62%"; s.style.top = "62%";
          h.el.appendChild(s);
        }
        s.classList.remove("dig"); void s.offsetWidth; s.classList.add("dig");
      }
      function sand(h, count) {
        const c = centerOf(h.ground);
        for (let k = 0; k < count; k++) {
          const g = document.createElement("div");
          g.className = "td-grain";
          g.style.left = `${c.x}px`; g.style.top = `${c.y}px`;
          fx.appendChild(g);
          const dx = (Math.random() - 0.5) * sp * 1.4, up = sp * (0.4 + Math.random() * 0.5);
          g.animate([{ transform: "translate(0,0)" }, { transform: `translate(${dx / 2}px, ${-up}px)`, offset: 0.45 }, { transform: `translate(${dx}px, ${sp * 0.2}px)`, opacity: 0 }],
            { duration: 420 + Math.random() * 200, easing: "ease-out", fill: "forwards" });
          ctx.later(() => g.remove(), 700);
        }
      }

      function found(h) {
        busy = true; lastDig++; ctx.pauseTimer(8000);
        if (h.s.right) hits++; else misses++;
        pips.children[h.s.right ? 0 : 1].children[(h.s.right ? hits : misses) - 1].classList.add("on");
        done = hits >= GOAL || misses >= MISSES;
        holes.forEach((x) => { x.el.classList.remove("live"); x.el.disabled = true; x.el.querySelector(".td-shovel")?.remove(); });
        if (h.s.right) treasure(h); else bomb(h);
        if (!done) ctx.later(() => (h.s.right ? next() : goOn(h)), h.s.right ? 2000 : 2100);
      }
      function calm() {
        pirate.querySelector(".td-say")?.remove();
        pirate.classList.remove("yay", "sooty", "dig"); wrap.classList.remove("shake"); beach.classList.remove("flash");
        if (cb) { cb.warned = false; cb.classList.remove("fast"); crabMood(null); }
        busy = false; ctx.pauseTimer(0); ctx.say(prompt);
      }
      // The next treasure: a new target, fresh X marks.
      function next() {
        if (done || ctx.ended) return;
        ({ prompt, answer, spots } = rounds[hits]);
        holes.forEach((x) => x.el.remove());
        holes = makeHoles(); layout();
        if (!reduceMotion) holes.forEach((x, i) => x.sign.animate([{ scale: 0 }, { scale: 1.12, offset: 0.7 }, { scale: 1 }], { duration: 320, delay: i * 60, fill: "backwards" }));
        calm();
      }
      // After the first bomb: that X is finished with, the others keep the holes they had.
      function goOn(h) {
        if (done || ctx.ended) return;
        fx.querySelectorAll(".td-boom, .td-boomtxt").forEach((x) => x.remove());
        h.el.querySelector(".td-claw")?.remove();
        h.out = true; h.el.classList.add("dim");
        holes.forEach((x) => { x.el.disabled = !!x.out; x.el.classList.toggle("live", !x.out); });
        calm();
      }

      function treasure(h) {
        if (cb) { cb.classList.remove("fast"); crabMood("hurt"); pirateSays(TEXT.crabMine); ctx.later(() => crabMood("cry"), 800); }
        else pirate.classList.add("yay");
        if (!cb) pirateSays(TEXT.arr);
        if (done) ctx.win();
        const chest = document.createElement("div");
        chest.className = "td-chest rise";
        chest.innerHTML = '<div class="td-glow"></div><div class="td-cbox"></div><div class="td-clid"></div>';
        h.el.appendChild(chest);
        tone(523, 0.1, "triangle", 0.12); tone(784, 0.14, "triangle", 0.12, 0.08);
        ctx.later(() => {
          chest.classList.add("open");
          [0, 0.07, 0.14, 0.21].forEach((t, i) => tone(784 + i * 196, 0.12, "triangle", 0.1, t)); // ta-da-da-da
          noise(0.4, "highpass", 3000, 6000, 0.15); // shimmer
          bananas(h, reduceMotion ? 8 : done ? 36 : 18, cb ? "🍦" : "🍌");
          sparkles(h);
          ctx.confetti(fx, h.x, h.y - sp * 0.6, { count: done ? 70 : 35 });
        }, reduceMotion ? 10 : 380);
        ctx.say(answer);
      }
      function bananas(h, count, emoji) {
        const c = centerOf(h.el.querySelector(".td-chest"));
        for (let k = 0; k < count; k++) {
          const b = document.createElement("div");
          b.className = "td-banana";
          b.textContent = emoji;
          fx.appendChild(b);
          const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
          const v = sp * (1.4 + Math.random() * 1.6);
          const dx = Math.cos(ang) * v, up = -Math.sin(ang) * v;
          const spin = (Math.random() - 0.5) * 900;
          const at = (x, y, r) => `translate(${(c.x + x).toFixed(1)}px, ${(c.y + y).toFixed(1)}px) translate(-50%, -50%) rotate(${r}deg)`;
          b.animate([
            { transform: at(0, 0, 0) },
            { transform: at(dx * 0.55, -up, spin * 0.5), offset: 0.45 },
            { transform: at(dx, H, spin) },
          ], { duration: 1100 + Math.random() * 600, delay: k * 18, easing: "cubic-bezier(.25,.6,.5,1)", fill: "both" });
          ctx.later(() => b.remove(), 2400);
        }
      }
      function sparkles(h) {
        const c = centerOf(h.el.querySelector(".td-chest"));
        for (let k = 0; k < 6; k++) {
          const s = document.createElement("div");
          s.className = "td-sparkle";
          s.textContent = "✨";
          s.style.left = `${c.x + (Math.random() - 0.5) * sp * 1.4}px`;
          s.style.top = `${c.y + (Math.random() - 0.7) * sp}px`;
          s.style.animationDelay = `${k * 60}ms`;
          fx.appendChild(s);
          ctx.later(() => s.remove(), 1200);
        }
      }

      function bomb(h) {
        if (cb) { snap(h); return; }
        if (done) ctx.lose();
        const b = document.createElement("div");
        b.className = "td-bomb rise";
        b.innerHTML = '<div class="ball"></div><div class="cap"></div><div class="fuse"></div><div class="spark"></div>';
        h.el.appendChild(b);
        noise(0.6, "highpass", 4000, 2500, 0.12); // fizz
        ctx.later(() => { b.classList.remove("rise"); b.classList.add("shake"); sweep(400, 1200, 0.4, "square", 0.05); }, reduceMotion ? 10 : 350);
        ctx.later(() => explode(h, b), reduceMotion ? 20 : 800);
        if (done) ctx.later(() => { showRight(); ctx.say(answer); }, reduceMotion ? 30 : 1050);
      }
      function explode(h, b) {
        const c = centerOf(b);
        b.remove();
        const boom = document.createElement("div");
        boom.className = "td-boom";
        boom.style.left = `${c.x}px`; boom.style.top = `${c.y}px`;
        fx.appendChild(boom);
        const t = document.createElement("div");
        t.className = "td-boomtxt";
        t.textContent = TEXT.boom;
        t.style.left = `${Math.max(sp * 1.1, Math.min(W - sp * 1.1, c.x))}px`; // kept on screen
        t.style.top = `${Math.max(sp * 0.5, c.y - sp * 0.6)}px`;
        fx.appendChild(t);
        if (!reduceMotion) { beach.classList.add("flash"); wrap.classList.add("shake"); sand(h, 14); }
        h.el.classList.add("sooty");
        pirate.classList.add("sooty"); // blackened, dizzy, hat blown off
        noise(0.9, "lowpass", 1500, 60, 0.9); sweep(120, 35, 0.7, "sine", 0.6); // BOOM
      }
      // Crabby's version of a wrong X: his giant claw comes up out of the hole, clacks… and SNAPs; he laughs.
      function snap(h) {
        if (done) ctx.lose();
        const c = document.createElement("div");
        c.className = "td-claw rise open";
        c.innerHTML = '<i class="c"></i><i class="b"></i><i class="a"></i>';
        h.el.appendChild(c);
        for (let k = 0; k < 4; k++) tone(900, 0.03, "square", 0.05, k * 0.16); // clack clack
        ctx.later(() => {
          c.classList.remove("open"); c.classList.add("snap");
          noise(0.15, "highpass", 2500, 4000, 0.5); tone(140, 0.15, "square", 0.12); // SNAP
          const t = document.createElement("div");
          t.className = "td-boomtxt";
          t.textContent = TEXT.snap;
          const p = centerOf(c);
          t.style.left = `${Math.max(sp * 1.1, Math.min(W - sp * 1.1, p.x))}px`;
          t.style.top = `${Math.max(sp * 0.5, p.y - sp * 0.6)}px`;
          fx.appendChild(t);
          if (!reduceMotion) wrap.classList.add("shake");
          cb.classList.remove("fast"); crabMood("laugh"); pirateSays(TEXT.crabHaha);
          [0, 0.15, 0.3].forEach((d) => tone(330, 0.1, "square", 0.08, d));
        }, reduceMotion ? 10 : 650);
        if (done) ctx.later(() => { showRight(); ctx.say(answer); }, reduceMotion ? 30 : 1050);
      }
      function showRight() {
        holes.forEach((x) => x.el.classList.add(x.s.right ? "right" : "dim"));
      }
      function replay() { if (!done && !busy) ctx.say(prompt); }

      ctx.onTimeout(() => { done = true; noTip(); if (cb) { cb.classList.remove("fast"); crabMood("laugh"); pirateSays(TEXT.crabSlow); } else pirate.classList.add("sad"); holes.forEach((x) => { x.el.classList.remove("live"); x.el.disabled = true; }); showRight(); ctx.say(answer); });
      function onKey(e) {
        const i = parseInt(e.key, 10) - 1;
        if (i >= 0 && i < holes.length) { e.preventDefault(); dig(holes[i]); }
        else if (e.key === " ") { e.preventDefault(); replay(); }
      }
      document.addEventListener("keydown", onKey);

      ctx.say(prompt);

      // Tutorial: point at the map (listen!), then at the right X, then dig it with quick taps.
      ctx.tutorial(rounds.map((q) => q.target), async (f) => {
        for (let r = 0; r < GOAL && !done; r++) {
          await f.until(() => !busy && hits === r, 6000);
          const h = holes.find((x) => x.s.right);
          await f.point(map, r ? 600 : 1000);
          await f.point(h.sign, r ? 500 : 900);
          await f.move(h.ground, 450);
          for (let k = 0; k < TAPS + 2 && !done && hits === r; k++) {
            await f.tapNow(h.ground);
            await f.wait(90);
          }
          await f.until(() => done || hits > r, 1000);
          await f.step();
        }
      });

      return () => { done = true; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
