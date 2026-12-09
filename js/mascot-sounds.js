// 🏜️ SOUND SANDS PALS (your idea, 2026-12-01): a character for every house in Sound Sands. The body is the
// special sound itself, in lowercase ("sh", "ee"; magic e is a‿e), dressed as a word with that sound. They're
// never the house's own letter-monster words (no Bee, King, Snake, Star…: those are A–Z characters or pals
// already). Won by beating the house's CHALLENGE (all 5 doors), like the ABC Town pals; each stands by its door.
// Loaded before js/mascot.js, which adds `chars` to its list, `css` to its styles and draws `deco` (behind the
// letters) and `over` (over the face) for them (Mascot's soundPal()). Every part must touch the letters.
(function () {
  // [id, glyph, house, word, colour, layout ("t" a tall letter in it, "x" x-height letters only, "m" magic e), jokes]
  const ROWS = [
    ["s-shark", "sh", "sd-sh", "shark", "#90a4ae", "t", ["S H, like shark! Chomp chomp!", "Shh! I'm a shy shark!"]],
    ["s-cheese", "ch", "sd-ch", "cheese", "#ffd54f", "t", ["C H, like cheese! Say cheese!", "I'm full of holes! Ha ha!"]],
    ["s-bath", "th", "sd-th", "bath", "#81d4fa", "t", ["T H, like bath! Splish splash!", "Bubbles! Scrub a dub dub!"]],
    ["s-ring", "ng", "sd-ng", "ring", "#ffca28", "g", ["N G, like ring! Bling bling!", "Ring ring! Hello? Ha ha!"]],
    ["s-skunk", "nk", "sd-nk", "skunk", "#37474f", "t", ["N K, like skunk! Pee-yew!", "Sorry! That smell was me!"]],
    ["s-feet", "ee", "sd-ee", "feet", "#ffcc80", "x", ["E E, like feet! Stomp stomp!", "Smell my feet! Ha ha ha!"]],
    ["s-moon", "oo", "sd-oo", "moon", "#fff59d", "x", ["O O, like moon! Goodnight!", "Ooo! I'm up in the sky!"]],
    ["s-snail", "ai", "sd-ai", "snail", "#ffb74d", "x", ["A I, like snail! Slow… and… slimy…", "I carry my house! Wait for me!"]],
    ["s-goat", "oa", "sd-oa", "goat", "#f5f5f5", "x", ["O A, like goat! Maa-aa!", "I eat everything! Even socks!"]],
    ["s-clown", "ow", "sd-ow", "clown", "#ffffff", "x", ["O W, like clown! Honk honk!", "Ow! I fell over! Ha ha!"]],
    ["s-car", "ar", "sd-ar", "car", "#e53935", "x", ["A R, like car! Beep beep!", "Vroom vroom! I'm fast!"]],
    ["s-horse", "or", "sd-or", "horse", "#a1887f", "x", ["O R, like horse! Neigh!", "Giddy up! Gallop gallop!"]],
    ["s-cake", "a_e", "sd-a_e", "cake", "#f8bbd0", "m", ["A, magic E, like cake! Happy birthday!", "Make a wish! Blow out my candle!"]],
    ["s-kite", "i_e", "sd-i_e", "kite", "#ba68c8", "m", ["I, magic E, like kite! Whoosh!", "Up, up, up I go!"]],
    ["s-nose", "o_e", "sd-o_e", "nose", "#ffab91", "m", ["O, magic E, like nose! Sniff sniff!", "Ah… ah… ACHOO!"]],
  ];
  const HOUSE = { sh: "SHELL", ch: "CHEESE", th: "BATH", ng: "KING", nk: "SKUNK", ee: "BEE", oo: "TOOTH", ai: "SNAIL", oa: "BOAT",
    ow: "OWL", ar: "STAR", or: "CORN", a_e: "CAKE", i_e: "ICE CREAM", o_e: "BONE" };
  const chars = ROWS.map(([id, glyph, bld, word, color, lay, jokes]) => ({
    id, name: word[0].toUpperCase() + word.slice(1), glyph, bld, word, color, lay, jokes, line: jokes[0], unlock: "sands",
    hint: `Beat ${HOUSE[glyph]} HOUSE in Sound Sands!`,
  }));

  const D = (cls, inner = "") => `<div class="ms-d ${cls}">${inner}</div>`;
  const deco = {
    "s-shark": D("tailfin") + D("fin"),
        "s-bath": D("foam") + D("duck", "🦆") + D("bub a") + D("bub b") + D("bub c"),
    "s-ring": D("gem", "💎") + D("tw a", "✨") + D("tw b", "✨"),
    "s-skunk": D("tail") + D("stink a", "💨") + D("stink b", "💨"),
    "s-feet": D("stink a") + D("stink b"),
    "s-moon": D("cap") + D("zz a", "z") + D("zz b", "Z"),
    "s-snail": D("shell") + D("stalk l") + D("stalk r") + D("slime"),
    "s-goat": D("horn l") + D("horn r") + D("ear l") + D("ear r"),
    "s-clown": D("hair l") + D("hair r") + D("hat"),
    "s-car": D("puff a", "💨") + D("puff b", "💨"),
    "s-horse": D("ear") + D("mane") + D("tail"),
    "s-cake": D("candle") + D("flame"),
    "s-kite": D("tail") + D("bow a") + D("bow b") + D("bow c"),
    "s-nose": D("drip"),
  };
  const over = {
    "s-shark": D("teeth"),
    "s-goat": D("beard"),
    "s-clown": D("nose"),
    "s-car": D("light"),
    "s-nose": D("nose"),
  };
  const pat = ["s-shark", "s-cheese", "s-skunk", "s-moon", "s-clown", "s-cake", "s-kite", "s-bath"];

  const B = "calc(var(--mz) * .025) solid #111";
  const css = `
  /* ---- 🏜️ Sound Sands pals: two lowercase letters side by side (three for magic e, with a tie under the gap).
     Where the ink is (in % of the box): "t" (a tall letter: sh ch th nk) about 20–80% down, the short letter from
     about 34%; "x" (x-height only: ee oo ai oa ow ar or) about 33–80%; "m" (a‿e i‿e o‿e) about 40–80%. ---- */
  .ms-snd .ms-glyph { letter-spacing:-.04em; }
  .ms-snd-t .ms-glyph { font-size:calc(var(--mz) * .74); top:7%; }
  .ms-snd-g .ms-glyph { font-size:calc(var(--mz) * .74); top:-6%; }
  .ms-snd-x .ms-glyph { font-size:calc(var(--mz) * .86); top:5%; transform:scaleX(.82); }
  .ms-snd-m .ms-glyph { font-size:calc(var(--mz) * .7); top:9%; transform:scaleX(.8); }
  .ms-snd .ms-glyph .tie { display:inline-block; width:.42em; height:.13em; margin:0 -.08em; align-self:flex-end; margin-bottom:.12em; position:relative; z-index:-1;
    border:calc(var(--mz) * .035) solid #111; border-top:none; border-radius:0 0 99px 99px; background:transparent; }
  .ms.ms-snd .ms-eye.l { left:20%; top:13%; width:24%; } .ms.ms-snd .ms-eye.r { right:20%; top:15%; width:20%; }
  .ms.ms-snd-t .ms-eye.l { left:16%; top:18%; } .ms.ms-snd-t .ms-eye.r { right:16%; top:2%; }
  .ms.ms-snd-g .ms-eye.l { left:16%; top:9%; } .ms.ms-snd-g .ms-eye.r { right:18%; top:9%; }
  .ms.ms-snd-m .ms-eye.l { left:20%; top:22%; } .ms.ms-snd-m .ms-eye.r { right:20%; top:24%; }
  .ms.ms-snd .ms-mouth { left:39%; right:39%; top:58%; height:13%; }
  .ms.ms-snd-m .ms-mouth { top:52%; height:12%; }
  .ms-snd .ms-arm { top:52%; }

  /* sh shark: grey with a white belly, a fin on the s, a tail fin, a row of pointy teeth */
  .ms-s-shark .ms-glyph { background:linear-gradient(180deg, #90a4ae 0 62%, #f5f5f5 62%); }
  .ms-s-shark .ms-d.fin { left:22%; top:22%; width:20%; height:20%; background:#78909c; border:${B}; clip-path:polygon(70% 0, 100% 100%, 0 100%); transform:rotate(-10deg); }
  .ms-s-shark .ms-d.fin::after { content:""; position:absolute; inset:0; border-left:${B}; }
  .ms-s-shark .ms-d.tailfin { left:-6%; top:48%; width:22%; height:28%; background:#78909c; border:${B}; clip-path:polygon(100% 50%, 0 0, 30% 50%, 0 100%); transform-origin:100% 50%; animation:ms-wag .5s ease-in-out infinite alternate; }
  .ms.ms-s-shark .ms-eye.l { left:44%; top:0%; } .ms.ms-s-shark .ms-eye.r { right:6%; top:20%; }
  .ms.ms-s-shark .ms-mouth { left:30%; right:30%; }
  .ms-s-shark .ms-d.teeth { left:32%; right:32%; top:58%; height:5%; z-index:4; background:#fff; clip-path:polygon(0 0,100% 0,100% 20%,90% 100%,80% 20%,70% 100%,60% 20%,50% 100%,40% 20%,30% 100%,20% 20%,10% 100%,0 20%); }
  /* ch cheese: holes all over, crumbs */
  .ms-s-cheese .ms-glyph { background:radial-gradient(circle at 30% 30%, #f9a825 0 9%, transparent 10%) 0 0 / 22% 20%,
    radial-gradient(circle at 70% 70%, #f9a825 0 6%, transparent 7%) 0 0 / 22% 20%, #ffd54f; }
  /* th bath: a pile of bubble foam on top with a rubber duck, bubbles floating up */
  .ms-s-bath .ms-glyph { background:linear-gradient(180deg, #81d4fa 0 70%, #4fc3f7 70%); }
  .ms-s-bath .ms-d.foam { left:8%; right:8%; top:10%; height:22%; z-index:3;
    background:radial-gradient(circle at 12% 60%, #fff 0 14%, transparent 15%), radial-gradient(circle at 30% 40%, #fff 0 18%, transparent 19%),
      radial-gradient(circle at 52% 55%, #fff 0 16%, transparent 17%), radial-gradient(circle at 72% 35%, #fff 0 19%, transparent 20%), radial-gradient(circle at 90% 60%, #fff 0 14%, transparent 15%);
    filter:drop-shadow(0 0 calc(var(--mz) * .012) #111) drop-shadow(0 0 calc(var(--mz) * .004) #111); }
  .ms-s-bath .ms-d.duck { left:60%; top:-8%; font-size:calc(var(--mz) * .26); z-index:2; }
  .ms-s-bath .ms-d.bub { width:9%; aspect-ratio:1; border-radius:50%; border:calc(var(--mz) * .015) solid #4fc3f7; background:rgba(255,255,255,.6); animation:ms-smoke 1.6s ease-in infinite; }
  .ms-s-bath .ms-d.bub.a { left:6%; top:6%; } .ms-s-bath .ms-d.bub.b { left:44%; top:-4%; animation-delay:-.6s; } .ms-s-bath .ms-d.bub.c { left:84%; top:4%; animation-delay:-1.1s; }
  .ms.ms-s-bath .ms-eye.l { left:20%; top:6%; } .ms.ms-s-bath .ms-eye.r { right:40%; top:4%; }
  /* ng ring: shiny gold, a big diamond on top, twinkles */
  .ms-s-ring .ms-glyph { text-shadow:inset 0 0 0 #fff; background:none; }
  .ms-s-ring .ms-d.gem { left:50%; top:-3%; transform:translateX(-50%); font-size:calc(var(--mz) * .26); z-index:1; filter:drop-shadow(0 0 calc(var(--mz) * .01) #111); }
  .ms-s-ring .ms-d.tw { font-size:calc(var(--mz) * .14); animation:ms-twinkle .5s ease-in-out infinite alternate; }
  .ms-s-ring .ms-d.tw.a { left:8%; top:28%; } .ms-s-ring .ms-d.tw.b { left:80%; top:22%; animation-delay:-.25s; }
  .ms.ms-s-ring .ms-eye.l { left:14%; top:10%; } .ms.ms-s-ring .ms-eye.r { right:14%; top:10%; }
  /* nk skunk: black with a white stripe over the top, a big fluffy striped tail, stink */
  .ms-s-skunk .ms-glyph { background:linear-gradient(180deg, #f5f5f5 0 34%, #37474f 34%); }
  .ms-s-skunk .ms-d.tail { left:74%; top:6%; width:30%; height:62%; background:linear-gradient(90deg, #37474f 0 30%, #f5f5f5 30% 60%, #37474f 60%); border:${B};
    border-radius:80% 80% 30% 60%; transform-origin:30% 100%; animation:ms-wag .7s ease-in-out infinite alternate; }
  .ms-s-skunk .ms-d.stink { font-size:calc(var(--mz) * .16); animation:ms-smoke 1.4s ease-out infinite; }
  .ms-s-skunk .ms-d.stink.a { left:92%; top:-8%; } .ms-s-skunk .ms-d.stink.b { left:78%; top:-16%; animation-delay:-.7s; }
  .ms.ms-s-skunk .ms-eye.l { left:14%; top:16%; } .ms.ms-s-skunk .ms-eye.r { right:30%; top:2%; }
  /* ee feet: GIANT feet with toes, stink lines */
  .ms-s-feet .ms-leg { width:26%; height:16%; bottom:0; border-radius:40% 70% 30% 30%; }
  .ms-s-feet .ms-leg.l { left:16%; transform:scaleX(-1); } .ms-s-feet .ms-leg.r { right:16%; }
  .ms-s-feet .ms-leg::after { content:""; position:absolute; right:-6%; top:-24%; width:60%; height:40%;
    background:radial-gradient(circle at 15% 60%, #ffcc80 0 16%, #111 17% 24%, transparent 25%), radial-gradient(circle at 45% 60%, #ffcc80 0 16%, #111 17% 24%, transparent 25%), radial-gradient(circle at 78% 55%, #ffcc80 0 20%, #111 21% 28%, transparent 29%); }
  .ms-s-feet .ms-d.stink { width:4%; height:16%; border:calc(var(--mz) * .02) solid #7cb342; border-top:none; border-bottom:none; border-radius:40%; animation:ms-smoke 1.2s ease-out infinite; }
  .ms-s-feet .ms-d.stink.a { left:8%; top:68%; } .ms-s-feet .ms-d.stink.b { left:88%; top:68%; animation-delay:-.6s; }
  /* oo moon: craters, a sleepy nightcap, Zzz */
  .ms-s-moon .ms-glyph { background:radial-gradient(circle at 40% 40%, #fbc02d 0 10%, transparent 11%) 0 0 / 30% 28%, radial-gradient(circle at 75% 80%, #fbc02d 0 7%, transparent 8%) 0 0 / 30% 28%, #fff59d; }
  .ms-s-moon .ms-d.cap { left:52%; top:6%; width:40%; height:28%; background:#3949ab; border:${B}; clip-path:polygon(0 100%, 100% 100%, 100% 10%); z-index:4; }
  .ms-s-moon .ms-d.cap::after { content:""; position:absolute; right:-2%; top:0; width:28%; aspect-ratio:1; border-radius:50%; background:#fff; }
  .ms-s-moon .ms-d.zz { font-family:"Dash A", "Arial Black", sans-serif; font-weight:900; color:#5c6bc0; font-size:calc(var(--mz) * .14); animation:ms-zz 2s ease-out infinite; }
  .ms-s-moon .ms-d.zz.a { left:90%; top:6%; } .ms-s-moon .ms-d.zz.b { left:96%; top:-6%; animation-delay:-1s; }
  .ms.ms-s-moon .ms-eye.r { right:22%; top:20%; z-index:5; }
  /* ai snail: a swirly shell on the a, eyes on stalks off the i, a slime trail */
  .ms.ms-s-snail .ms-eye.l { left:58%; top:-10%; width:18%; } .ms.ms-s-snail .ms-eye.r { right:2%; top:-6%; width:16%; }
  .ms-s-snail .ms-d.stalk { width:3%; height:22%; background:#ffb74d; border:calc(var(--mz) * .012) solid #111; transform-origin:50% 100%; }
  .ms-s-snail .ms-d.stalk.l { left:65%; top:4%; transform:rotate(-12deg); } .ms-s-snail .ms-d.stalk.r { left:80%; top:6%; transform:rotate(22deg); }
  .ms-s-snail .ms-d.shell { left:-4%; top:20%; width:44%; aspect-ratio:1; border-radius:50%; border:calc(var(--mz) * .03) solid #111; z-index:1;
    background:repeating-radial-gradient(circle at 56% 54%, #8d6e63 0 7%, #d7a86e 7% 14%); }
  .ms-s-snail .ms-d.slime { left:2%; right:2%; bottom:0; height:4%; border-radius:99px; background:rgba(129,212,250,.8); }
  .ms.ms-s-snail .ms-mouth { left:56%; right:22%; }
  /* oa goat: curly horns, floppy ears, a beard */
  .ms-s-goat .ms-d.horn { top:6%; width:22%; height:24%; border:calc(var(--mz) * .045) solid #8d6e63; border-bottom-color:transparent; border-radius:50%; z-index:1; }
  .ms-s-goat .ms-d.horn.l { left:12%; transform:rotate(-30deg); } .ms-s-goat .ms-d.horn.r { right:12%; transform:rotate(30deg); }
  .ms-s-goat .ms-d.ear { top:36%; width:18%; height:9%; background:#e0e0e0; border:${B}; border-radius:50%; }
  .ms-s-goat .ms-d.ear.l { left:2%; transform:rotate(25deg); } .ms-s-goat .ms-d.ear.r { right:2%; transform:rotate(-25deg); }
  .ms-s-goat .ms-d.beard { left:44%; top:68%; width:12%; height:16%; background:#bdbdbd; border:${B}; clip-path:polygon(0 0, 100% 0, 50% 100%); z-index:4; }
  /* ow clown: polka dots, a red ball nose, rainbow puffs of hair, a little hat */
  .ms-s-clown .ms-glyph { background:radial-gradient(circle, #e53935 0 18%, transparent 19%) 0 0 / 24% 22%, radial-gradient(circle, #1e88e5 0 18%, transparent 19%) 12% 11% / 24% 22%, #fff; }
  .ms-s-clown .ms-glyph { transform:scaleX(.72); }
  .ms-s-clown .ms-d.nose { left:43%; top:44%; width:14%; aspect-ratio:1; border-radius:50%; background:radial-gradient(circle at 35% 35%, #ff8a80, #e53935 60%); border:${B}; z-index:4; }
  .ms-s-clown .ms-d.hair { top:22%; width:22%; height:26%; border-radius:50%; border:${B};
    background:radial-gradient(circle at 30% 30%, #ff7043 0 30%, transparent 31%), radial-gradient(circle at 70% 60%, #ab47bc 0 30%, transparent 31%), #66bb6a; }
  .ms-s-clown .ms-d.hair.l { left:2%; } .ms-s-clown .ms-d.hair.r { right:2%; }
  .ms-s-clown .ms-d.hat { left:42%; top:8%; width:16%; height:24%; background:repeating-linear-gradient(135deg, #fdd835 0 20%, #e53935 20% 40%); border:${B}; clip-path:polygon(50% 0, 100% 100%, 0 100%); }
  .ms.ms-s-clown .ms-eye.l { left:14%; } .ms.ms-s-clown .ms-eye.r { right:16%; }
  /* ar car: wheels for legs, a headlight, exhaust puffs */
  .ms-s-car .ms-leg { width:22%; height:22%; border-radius:50%; background:radial-gradient(circle, #bdbdbd 0 30%, #212121 32%); animation:ms-spin2 .6s linear infinite; }
  .ms-s-car .ms-leg.l { left:14%; } .ms-s-car .ms-leg.r { right:14%; }
  .ms-s-car .ms-d.light { left:82%; top:48%; width:10%; height:12%; border-radius:50%; background:#fff59d; border:${B}; box-shadow:0 0 calc(var(--mz) * .06) #fff59d; z-index:4; }
  .ms-s-car .ms-d.puff { font-size:calc(var(--mz) * .14); animation:ms-puff 1s ease-out infinite; }
  .ms-s-car .ms-d.puff.a { left:-6%; top:64%; } .ms-s-car .ms-d.puff.b { left:-14%; top:56%; animation-delay:-.5s; }
  /* or horse: a mane over the top, ears, a swishing tail, hooves */
  .ms-s-horse .ms-d.mane { left:14%; right:36%; top:24%; height:14%; background:#4e342e; border:${B}; border-radius:60% 60% 20% 20%; z-index:3;
    clip-path:polygon(0 100%, 0 30%, 10% 0, 20% 40%, 30% 0, 40% 40%, 50% 0, 60% 40%, 70% 0, 80% 40%, 90% 0, 100% 30%, 100% 100%); }
  .ms-s-horse .ms-d.ear { left:62%; top:18%; width:12%; height:18%; background:#a1887f; border:${B}; clip-path:polygon(50% 0, 100% 100%, 0 100%); }
  .ms-s-horse .ms-d.tail { left:-6%; top:42%; width:16%; height:34%; background:#4e342e; border:${B}; border-radius:80% 0 60% 40%; transform-origin:100% 0; animation:ms-wag .5s ease-in-out infinite alternate; }
  .ms-s-horse .ms-leg { box-shadow:inset 0 calc(var(--mz) * -.05) 0 #4e342e; }
  .ms.ms-s-horse .ms-eye.l { left:22%; top:12%; z-index:4; } .ms.ms-s-horse .ms-eye.r { right:16%; top:14%; }
  /* a‿e cake: white icing on top with sprinkles, a candle with a flickering flame */
  .ms-s-cake .ms-glyph { background:radial-gradient(circle, #e53935 0 12%, transparent 13%) 0 0 / 14% 12%, radial-gradient(circle, #1e88e5 0 12%, transparent 13%) 7% 6% / 14% 12%, linear-gradient(180deg, #fff 0 48%, #f8bbd0 48%); }
  .ms-s-cake .ms-d.candle { left:46%; top:22%; width:8%; height:22%; background:repeating-linear-gradient(135deg, #fff 0 25%, #42a5f5 25% 50%); border:${B}; }
  .ms-s-cake .ms-d.flame { left:46%; top:10%; width:8%; height:13%; background:radial-gradient(circle at 50% 70%, #fff59d, #ff9800 70%); border-radius:50% 50% 50% 50% / 70% 70% 30% 30%; transform-origin:50% 100%; animation:ms-jelly .2s ease-in-out infinite alternate; }
  /* i‿e kite: a diamond pattern, a tail of bows off the e */
  .ms-s-kite .ms-glyph { background:conic-gradient(from 45deg, #ba68c8 0 25%, #fdd835 0 50%, #ba68c8 0 75%, #fdd835 0) 0 0 / 18% 18%; }
  .ms-s-kite .ms-d.tail { left:80%; top:68%; width:20%; height:28%; border-left:calc(var(--mz) * .02) solid #111; border-radius:50% 0 0 50%; transform-origin:0 0; animation:ms-wag .6s ease-in-out infinite alternate; }
  .ms-s-kite .ms-d.bow { width:9%; height:6%; background:#e53935; border:calc(var(--mz) * .015) solid #111; clip-path:polygon(0 0, 50% 50%, 0 100%, 100% 0, 50% 50%, 100% 100%); }
  .ms-s-kite .ms-d.bow { clip-path:polygon(0 0, 50% 40%, 100% 0, 100% 100%, 50% 60%, 0 100%); }
  .ms-s-kite .ms-d.bow.a { left:84%; top:74%; } .ms-s-kite .ms-d.bow.b { left:89%; top:84%; background:#43a047; } .ms-s-kite .ms-d.bow.c { left:86%; top:94%; background:#1e88e5; }
  .ms-s-kite .ms-glyph .tie { border-color:#111; }
  /* o‿e nose: a GIANT nose over the tie, nostrils, a drip */
  .ms-s-nose .ms-d.nose { left:34%; top:36%; width:32%; height:28%; background:radial-gradient(circle at 34% 78%, #6d2b20 0 9%, transparent 10%), radial-gradient(circle at 66% 78%, #6d2b20 0 9%, transparent 10%),
    radial-gradient(circle at 40% 30%, #ffccbc 0 12%, transparent 30%), #ff8a65; border:${B}; border-radius:45% 45% 50% 50% / 40% 40% 60% 60%; z-index:4; animation:ms-jelly .9s ease-in-out infinite alternate; }
  .ms-s-nose .ms-d.drip { left:54%; top:58%; width:5%; height:10%; background:#a5d6a7; border:calc(var(--mz) * .012) solid #111; border-radius:30% 30% 99px 99px; z-index:4; animation:ms-lick 2.4s ease-in-out infinite; transform-origin:50% 0; }
  .ms.ms-s-nose .ms-mouth { top:66%; }
  `;
  window.SOUND_PALS = { chars, css, deco, over, pat };
})();
