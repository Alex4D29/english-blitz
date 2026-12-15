// 🚜 PHONICS FARM PALS (2026-12-15): a character for every Phonics Farm building, like the ABC Town and Sound
// Sands pals. The body is the lowercase letter (drawn like the ABC Town pals), dressed as a farm-and-country word
// that starts with that letter's SOUND (X: the x is at the end, six). They're never the building's own animal, an
// A–Z character or an ABC Town pal. Won by beating the building's CHALLENGE (all 5 doors); each stands by its door.
// Loaded before js/mascot.js, which adds `chars` to its list, `css` to its styles and draws `deco` (behind the
// letter) and `over` (over the face). Every part must touch the letter.
(function () {
  // [letter, id, word, colour, jokes]
  const ROWS = [
    ["a", "f-alpaca", "alpaca", "#f3e5c8", ["A for alpaca! I'm so fluffy!", "Hum hum hum! Alpacas hum!"]],
    ["b", "f-bunny", "bunny", "#f8bbd0", ["B for bunny! Hop hop hop!", "Carrots, please! Munch munch!"]],
    ["c", "f-carrot", "carrot", "#ff8f1f", ["C for carrot! Crunch crunch!", "I grow under the ground!"]],
    ["d", "f-donkey", "donkey", "#9e9e9e", ["D for donkey! Hee-haw!", "Hee-haw! I love my ears!"]],
    ["e", "f-egg", "egg", "#fff8e1", ["E for egg! Crack crack!", "Who's inside? A chick! Peep peep!"]],
    ["f", "f-farmer", "farmer", "#1e88e5", ["F for farmer! Good morning!", "Feed the animals! Moo! Baa! Oink!"]],
    ["g", "f-goose", "goose", "#fafafa", ["G for goose! Honk honk!", "Honk! I'm a silly goose!"]],
    ["h", "f-hen", "hen", "#c62828", ["H for hen! Cluck cluck!", "I laid an egg! Look!"]],
    ["i", "f-insect", "insect", "#7cb342", ["I for insect! Buzz buzz!", "I have six legs! Tickle tickle!"]],
    ["j", "f-jam", "jam", "#ad1457", ["J for jam! Yummy!", "Jam on toast! Sticky sticky!"]],
    ["k", "f-kitten", "kitten", "#ffb74d", ["K for kitten! Meow!", "Purr purr purr! Pat me!"]],
    ["l", "f-lamb", "lamb", "#fafafa", ["L for lamb! Baa baa!", "I'm a little lamb! Baa!"]],
    ["m", "f-mole", "mole", "#5d4037", ["M for mole! Dig dig dig!", "I live under the ground!"]],
    ["n", "f-nest", "nest", "#a1683a", ["N for nest! Tweet tweet!", "Shh! The eggs are sleeping!"]],
    ["o", "f-ox", "ox", "#8d5524", ["O for ox! I'm super strong!", "Moo! I pull the cart!"]],
    ["p", "f-pig", "pig", "#f48fb1", ["P for pig! Oink oink!", "I love mud! Splish splosh!"]],
    ["q", "f-quail", "quail", "#a1887f", ["Q for quail! Quick quick!", "Look at my feather! Bob bob!"]],
    ["r", "f-radish", "radish", "#e53950", ["R for radish! Red red red!", "Pull me up! Pop!"]],
    ["s", "f-scarecrow", "scarecrow", "#d7a64a", ["S for scarecrow! Boo, birds!", "Go away, crows! Shoo shoo!"]],
    ["t", "f-tractor", "tractor", "#43a047", ["T for tractor! Brrm brrm!", "Chug chug chug! Bumpy road!"]],
    ["u", "f-up", "up", "#29b6f6", ["U for up! Up, up, up!", "Balloons! Up I go! Wheee!"]],
    ["v", "f-vet", "vet", "#ffffff", ["V for vet! I help the animals!", "Say ahh! Good boy!"]],
    ["w", "f-windmill", "windmill", "#ffcc80", ["W for windmill! Whoosh whoosh!", "Round and round! I'm windy!"]],
    ["x", "f-six", "six", "#ffd54f", ["X is in six! One, two, three, four, five, six!", "Six! Six! X X X!"]],
    ["y", "f-yak", "yak", "#6d4c41", ["Y for yak! I'm hairy!", "Yak yak yak! I like to talk!"]],
    ["z", "f-zucchini", "zucchini", "#558b2f", ["Z for zucchini! Zoom zoom!", "I'm a long green vegetable!"]],
  ];
  const chars = ROWS.map(([l, id, word, color, jokes]) => ({
    id, name: word[0].toUpperCase() + word.slice(1), letter: l.toUpperCase(), lower: true, word, color, jokes,
    line: jokes[0], bld: `farm-${l}`, unlock: "farm", hint: `Beat the ${l} building in Phonics Farm!`,
  }));

  const D = (cls, inner = "") => `<div class="ms-d ${cls}">${inner}</div>`;
  const deco = {
    "f-alpaca": D("ear l") + D("ear r") + D("tuft"),
    "f-bunny": D("ear l") + D("ear r") + D("puff"),
    "f-carrot": D("leaf a") + D("leaf b") + D("leaf c"),
    "f-donkey": D("ear l") + D("ear r") + D("tail"),
    "f-egg": D("shell") + D("chick", "🐥"),
    "f-farmer": D("hat"),
    "f-goose": D("wing"),
    "f-hen": D("comb") + D("tail") + D("egg"),
    "f-insect": D("ant l") + D("ant r") + D("wing l") + D("wing r"),
    "f-jam": D("lid") + D("berry", "🍓"),
    "f-kitten": D("ear l") + D("ear r") + D("tail"),
    "f-lamb": D("ear l") + D("ear r"),
    "f-mole": D("dirt") + D("claw l") + D("claw r"),
    "f-nest": D("egg a") + D("egg b") + D("bird", "🐣"),
    "f-ox": D("horn l") + D("horn r"),
    "f-pig": D("ear l") + D("ear r") + D("tail"),
    "f-quail": D("plume"),
    "f-radish": D("leaf a") + D("leaf b"),
    "f-scarecrow": D("hat") + D("straw l") + D("straw r") + D("crow", "🐦‍⬛"),
    "f-tractor": D("pipe") + D("puff a", "💨") + D("puff b", "💨"),
    "f-up": D("str a") + D("str b") + D("str c") + D("bal a") + D("bal b") + D("bal c"),
    "f-vet": D("mirror") + D("cross"),
    "f-windmill": D("sails") + D("roof"),
    "f-six": D("chick a", "🐤") + D("chick b", "🐤"),
    "f-yak": D("horn l") + D("horn r") + D("fringe"),
    "f-zucchini": D("stalk") + D("bloom", "🌼"),
  };
  const over = {
    "f-alpaca": D("teeth"),
    "f-carrot": "",
    "f-donkey": D("muzzle"),
    "f-goose": D("beak"),
    "f-hen": D("beak") + D("wattle"),
    "f-kitten": D("whisk") + D("nose"),
        "f-mole": D("nose"),
    "f-ox": D("ring"),
    "f-pig": D("snout"),
    "f-quail": D("beak"),
    "f-scarecrow": D("patch"),
    "f-vet": D("steth"),
    "f-six": D("badge", "6"),
    "f-yak": D("muzzle"),
  };
  const pat = ["f-ox", "f-alpaca", "f-carrot", "f-egg", "f-farmer", "f-jam", "f-kitten", "f-lamb", "f-nest", "f-pig", "f-quail", "f-radish", "f-scarecrow", "f-tractor", "f-windmill", "f-six", "f-yak", "f-zucchini", "f-insect", "f-mole", "f-up"];

  const B = "calc(var(--mz) * .025) solid #111";
  const ear = (sel, w, h, bg, l, r, top, rot, extra = "") => `
  ${sel} .ms-d.ear { top:${top}%; width:${w}%; height:${h}%; background:${bg}; border:${B}; border-radius:50% 50% 50% 50% / 70% 70% 30% 30%; ${extra} }
  ${sel} .ms-d.ear.l { left:${l}%; transform:rotate(${-rot}deg); } ${sel} .ms-d.ear.r { right:${r}%; transform:rotate(${rot}deg); }`;
  const css = `
  /* ---- 🚜 Phonics Farm pals (lowercase letters, like the ABC Town pals) ---- */
  /* a alpaca: woolly cream, tall ears, a fluffy top tuft, buck teeth */
  .ms-f-alpaca .ms-glyph { background:radial-gradient(circle, #fff8e7 0 34%, transparent 38%) 0 0 / 16% 12%, #f3e5c8; }
  ${ear(".ms-f-alpaca", 13, 22, "#f3e5c8", 26, 30, 14, 14)}
  .ms-f-alpaca .ms-d.tuft { left:36%; top:20%; width:26%; height:14%; border-radius:50%; border:${B}; z-index:2;
    background:radial-gradient(circle at 25% 60%, #fff 0 26%, transparent 28%), radial-gradient(circle at 70% 50%, #fff 0 30%, transparent 32%), #fff8e7; }
  .ms-f-alpaca .ms-d.teeth { left:45%; top:66%; width:10%; height:7%; background:#fff; border:calc(var(--mz) * .015) solid #111; border-top:none; z-index:4; }
  /* b bunny: pink, long ears off the top of the stem, a white cotton tail */
  ${ear(".ms-f-bunny", 12, 34, "#f8bbd0", 20, 62, -26, 10, "box-shadow:inset 0 0 0 calc(var(--mz) * .03) #fff;")}
  .ms-f-bunny .ms-d.puff { left:12%; top:64%; width:18%; aspect-ratio:1; border-radius:50%; background:#fff; border:${B}; }
  /* c carrot: orange with ridges, a bunch of leaves on top */
  .ms-f-carrot .ms-glyph { background:repeating-linear-gradient(180deg, #ff8f1f 0 9%, #e67300 9% 11%); }
  .ms-f-carrot .ms-d.leaf { top:18%; width:12%; height:24%; background:#43a047; border:${B}; border-radius:50% 50% 10% 10%; transform-origin:50% 100%; }
  .ms-f-carrot .ms-d.leaf.a { left:34%; transform:rotate(-24deg); } .ms-f-carrot .ms-d.leaf.b { left:44%; top:14%; } .ms-f-carrot .ms-d.leaf.c { left:54%; transform:rotate(24deg); }
  /* d donkey: grey, long floppy ears on the stem, a pale muzzle, a tufty tail */
  ${ear(".ms-f-donkey", 12, 30, "#9e9e9e", 60, 8, -18, 18)}
  .ms-f-donkey .ms-d.muzzle { left:24%; top:56%; width:30%; height:18%; background:#e0e0e0; border:${B}; border-radius:50%; z-index:4; }
  .ms-f-donkey .ms-d.muzzle::before, .ms-f-donkey .ms-d.muzzle::after { content:""; position:absolute; top:30%; width:14%; height:28%; border-radius:50%; background:#111; }
  .ms-f-donkey .ms-d.muzzle::before { left:26%; } .ms-f-donkey .ms-d.muzzle::after { right:26%; }
  .ms-f-donkey.ms .ms-mouth { display:none; }
  .ms-f-donkey .ms-d.tail { left:4%; top:56%; width:16%; height:6%; background:#9e9e9e; border:${B}; border-radius:99px; transform-origin:100% 50%; animation:ms-wag .6s ease-in-out infinite alternate; }
  /* e egg: speckled, a bit of cracked shell on top like a hat, a chick peeking out */
  .ms-f-egg .ms-glyph { background:radial-gradient(circle, #d7b98e 0 22%, transparent 26%) 0 0 / 18% 16%, #fff8e1; }
  .ms-f-egg .ms-d.shell { left:22%; top:20%; width:56%; height:14%; z-index:2; background:#fff8e1; border:${B}; border-bottom:none;
    clip-path:polygon(0 100%, 6% 20%, 50% 0, 94% 20%, 100% 100%, 86% 60%, 72% 100%, 58% 60%, 44% 100%, 30% 60%, 16% 100%); }
  .ms-f-egg .ms-d.chick { left:66%; top:22%; z-index:3; font-size:calc(var(--mz) * .22); }
  /* f farmer: blue overalls with a yellow patch, a straw hat on the hook, a piece of straw */
  .ms-f-farmer .ms-glyph { background:linear-gradient(180deg, #e53935 0 34%, #1e88e5 34%); }
  .ms-f-farmer .ms-d.hat { left:14%; top:-11%; width:72%; height:16%; z-index:2; background:#f2d16b; border:${B}; border-radius:50% 50% 12% 12% / 90% 90% 12% 12%;
    box-shadow:inset 0 calc(var(--mz) * -.03) 0 #e53935; }
  .ms-f-farmer .ms-d.straw { left:12%; top:56%; font-size:calc(var(--mz) * .16); transform:rotate(-30deg); z-index:4; }
  /* g goose: white, an orange beak and feet, a wing */
  .ms-f-goose .ms-d.beak { left:58%; top:48%; width:26%; height:12%; z-index:4; background:#ff9800; border:${B}; border-radius:20% 90% 70% 20% / 50%; }
  .ms-f-goose.ms .ms-mouth { display:none; }
  .ms-f-goose .ms-leg { background:#ff9800; }
  .ms-f-goose .ms-d.wing { left:2%; top:44%; width:26%; height:22%; background:#eeeeee; border:${B}; border-radius:80% 20% 70% 30%; transform-origin:100% 30%; animation:ms-wag .35s ease-in-out infinite alternate; }
  /* h hen: red-brown, a red comb on the stem top, a beak and wattle, a feathery tail */
  .ms-f-hen .ms-d.comb { left:8%; top:-14%; width:24%; height:16%; background:#e53935; border:${B}; border-bottom:none; border-radius:60% 60% 0 0;
    clip-path:polygon(0 100%, 0 40%, 18% 0, 34% 40%, 50% 0, 66% 40%, 82% 0, 100% 40%, 100% 100%); }
  .ms-f-hen .ms-d.beak { left:44%; top:48%; width:14%; height:10%; z-index:4; background:#ffb300; border:${B}; clip-path:polygon(0 0, 100% 50%, 0 100%); }
  .ms-f-hen .ms-d.wattle { left:46%; top:57%; width:8%; height:10%; z-index:4; background:#e53935; border:calc(var(--mz) * .015) solid #111; border-radius:50% 50% 60% 60%; }
  .ms-f-hen.ms .ms-mouth { display:none; }
  .ms-f-hen .ms-d.tail { left:72%; top:30%; width:22%; height:30%; background:#5d4037; border:${B}; border-radius:10% 90% 20% 80%; transform-origin:0 100%; animation:ms-wag .7s ease-in-out infinite alternate; }
  .ms-f-hen .ms-d.egg { left:76%; top:80%; width:13%; height:15%; background:#fff8e1; border:${B}; border-radius:50% 50% 50% 50% / 60% 60% 40% 40%; }
  .ms-f-hen .ms-leg { background:#ffb300; }
  /* i insect: green with spots, the dot is its head with antennae, see-through wings */
  .ms-f-insect .ms-glyph { background:radial-gradient(circle, #33691e 0 22%, transparent 26%) 0 0 / 28% 18%, #7cb342; }
  .ms-f-insect .ms-d.ant { top:-14%; width:3%; height:18%; background:#111; transform-origin:50% 100%; }
  .ms-f-insect .ms-d.ant::after { content:""; position:absolute; top:-30%; left:-120%; width:340%; aspect-ratio:1; border-radius:50%; background:#111; }
  .ms-f-insect .ms-d.ant.l { left:44%; transform:rotate(-24deg); } .ms-f-insect .ms-d.ant.r { left:54%; transform:rotate(24deg); }
  .ms-f-insect .ms-d.wing { top:36%; width:24%; height:30%; background:rgba(220,245,255,.9); border:calc(var(--mz) * .02) solid #111; border-radius:50%; transform-origin:50% 100%; animation:ms-buzz .1s linear infinite alternate; }
  .ms-f-insect .ms-d.wing.l { left:20%; --r:-30deg; } .ms-f-insect .ms-d.wing.r { right:20%; --r:30deg; }
  /* j jam: a strawberry-red jar (shiny), a red-and-white checked lid on top, a strawberry */
  .ms-f-jam .ms-glyph { background:radial-gradient(circle at 30% 30%, #ff80ab 0 8%, transparent 10%), linear-gradient(180deg, #ad1457, #e91e63); }
  .ms-f-jam .ms-d.lid { left:36%; top:24%; width:36%; height:11%; z-index:2; border:${B}; border-radius:40% 40% 20% 20%;
    background:conic-gradient(#e53935 0 25%, #fff 0 50%, #e53935 0 75%, #fff 0) 0 0 / 30% 50%; }
  .ms-f-jam .ms-d.berry { left:10%; top:74%; font-size:calc(var(--mz) * .2); }
  /* k kitten: orange tabby stripes, pointy ears, whiskers, a curly tail */
  .ms-f-kitten .ms-glyph { background:repeating-linear-gradient(170deg, #ffb74d 0 10%, #ef6c00 10% 14%); }
  .ms-f-kitten .ms-d.ear { top:-8%; width:14%; height:16%; background:#ffb74d; border:${B}; clip-path:polygon(50% 0, 100% 100%, 0 100%); }
  .ms-f-kitten .ms-d.ear.l { left:14%; transform:rotate(-12deg); } .ms-f-kitten .ms-d.ear.r { left:28%; transform:rotate(14deg); }
  .ms-f-kitten .ms-d.whisk { left:8%; right:8%; top:56%; height:8%; z-index:4;
    background:linear-gradient(170deg, transparent 46%, #111 46% 54%, transparent 54%) left / 30% 100% no-repeat, linear-gradient(10deg, transparent 46%, #111 46% 54%, transparent 54%) right / 30% 100% no-repeat; }
  .ms-f-kitten .ms-d.nose { left:46%; top:52%; width:8%; height:6%; background:#f06292; border:calc(var(--mz) * .012) solid #111; border-radius:50% 50% 60% 60%; z-index:4; }
  .ms-f-kitten .ms-d.tail { left:70%; top:62%; width:20%; height:26%; border:calc(var(--mz) * .045) solid #ef6c00; border-left-color:transparent; border-bottom-color:transparent; border-radius:50%; transform-origin:0 100%; animation:ms-wag .7s ease-in-out infinite alternate; }
  /* l lamb: a tall fluffy woolly l, a black face patch, black ears */
  .ms-f-lamb .ms-glyph { background:radial-gradient(circle, #fff 0 42%, #b0bec5 47% 55%, transparent 58%) 0 0 / 40% 12%, #eceff1; }
  .ms-f-lamb .ms-d.face { left:36%; right:36%; top:44%; height:26%; background:#37474f; border:${B}; border-radius:40% 40% 50% 50%; z-index:2; }
  ${ear(".ms-f-lamb", 16, 9, "#37474f", 28, 28, 30, -20)}
  /* m mole: dark velvet, a big pink nose, little shovel claws, a pile of dirt at its feet */
  .ms-f-mole .ms-glyph { background:radial-gradient(circle, #6d4c41 0 30%, transparent 34%) 0 0 / 12% 10%, #4e342e; }
  .ms-f-mole .ms-d.nose { left:42%; top:50%; width:16%; height:12%; background:#f48fb1; border:${B}; border-radius:50%; z-index:4; }
  .ms-f-mole .ms-d.claw { top:52%; width:14%; height:12%; background:#f8bbd0; border:${B}; border-radius:30% 30% 50% 50%; z-index:2;
    clip-path:polygon(0 0, 100% 0, 100% 70%, 84% 100%, 68% 70%, 50% 100%, 32% 70%, 16% 100%, 0 70%); }
  .ms-f-mole .ms-d.claw.l { left:0; } .ms-f-mole .ms-d.claw.r { right:0; }
  .ms-f-mole .ms-d.dirt { left:-6%; right:-6%; bottom:-2%; height:12%; background:#6d4c41; border:${B}; border-radius:50% 50% 10% 10%; z-index:3; }
  .ms-f-mole.ms .ms-mouth { top:64%; }
  /* n nest: woven twigs, two blue eggs and a chick on top */
  .ms-f-nest .ms-glyph { background:repeating-linear-gradient(30deg, #a1683a 0 6%, #6d4c41 6% 9%), #a1683a; }
  .ms-f-nest .ms-d.egg { top:26%; width:14%; height:16%; background:#81d4fa; border:${B}; border-radius:50% 50% 50% 50% / 60% 60% 40% 40%; }
  .ms-f-nest .ms-d.egg.a { left:56%; transform:rotate(-14deg); } .ms-f-nest .ms-d.egg.b { left:70%; transform:rotate(12deg); }
  .ms-f-nest .ms-d.bird { left:12%; top:18%; font-size:calc(var(--mz) * .22); }
  /* o ox: brown, big curved horns, a gold nose ring */
  .ms-f-ox .ms-d.horn { top:18%; width:24%; height:22%; border:calc(var(--mz) * .05) solid #f5e6c4; border-bottom-color:transparent; border-left-color:transparent; border-radius:50%; z-index:0;
    filter:drop-shadow(0 0 calc(var(--mz) * .008) #111); }
  .ms-f-ox .ms-d.horn.l { left:8%; top:26%; transform:rotate(-80deg); } .ms-f-ox .ms-d.horn.r { right:8%; top:26%; transform:rotate(-10deg); }
  .ms-f-ox .ms-d.ring { left:43%; top:66%; width:14%; height:12%; border:calc(var(--mz) * .03) solid #ffc107; border-radius:50%; z-index:4; filter:drop-shadow(0 0 calc(var(--mz) * .006) #111); }
  .ms-f-ox .ms-glyph { background:radial-gradient(ellipse at 50% 80%, #c08a5a 0 26%, transparent 28%), #8d5524; }
  /* p pig: pink with a few mud spots, a big snout, floppy ears, a curly tail */
  .ms-f-pig .ms-glyph { background:radial-gradient(circle at 70% 70%, #8d6e63 0 8%, transparent 9%) 0 0 / 40% 30%, #f48fb1; }
  .ms-f-pig .ms-d.snout { left:58%; top:34%; width:22%; height:16%; background:#f8bbd0; border:${B}; border-radius:50%; z-index:4; }
  .ms-f-pig .ms-d.snout::before, .ms-f-pig .ms-d.snout::after { content:""; position:absolute; top:32%; width:16%; height:36%; border-radius:50%; background:#ad1457; }
  .ms-f-pig .ms-d.snout::before { left:24%; } .ms-f-pig .ms-d.snout::after { right:24%; }
  ${ear(".ms-f-pig", 14, 14, "#f06292", 46, 10, 30, 30)}
  .ms-f-pig .ms-d.tail { left:12%; top:44%; width:14%; height:14%; border:calc(var(--mz) * .035) solid #f06292; border-right-color:transparent; border-radius:50%; animation:ms-spin2 1s linear infinite; }
  /* q quail: speckled brown, a bobbing feather on top, a beak */
  .ms-f-quail .ms-glyph { background:radial-gradient(circle, #fff 0 14%, transparent 18%) 0 0 / 16% 14%, #a1887f; }
  .ms-f-quail .ms-d.plume { left:70%; top:12%; width:12%; height:24%; background:#4e342e; border:${B}; border-radius:50% 50% 10% 90%; transform-origin:50% 100%; animation:ms-wag .5s ease-in-out infinite alternate; }
  .ms-f-quail .ms-d.beak { left:12%; top:50%; width:14%; height:10%; z-index:4; background:#5d4037; border:${B}; clip-path:polygon(100% 0, 0 50%, 100% 100%); }
  /* r radish: red, white at the bottom, leaves on top, a root tail */
  .ms-f-radish .ms-glyph { background:linear-gradient(180deg, #e53950 0 70%, #fff 70%); }
  .ms-f-radish .ms-d.leaf { top:22%; width:16%; height:24%; background:#43a047; border:${B}; border-radius:50% 50% 50% 50% / 70% 70% 30% 30%; transform-origin:50% 100%; }
  .ms-f-radish .ms-d.leaf.a { left:26%; transform:rotate(-20deg); } .ms-f-radish .ms-d.leaf.b { left:40%; transform:rotate(18deg); }
  .ms-f-radish .ms-d.root { left:10%; top:86%; width:4%; height:12%; background:#fff; border:calc(var(--mz) * .012) solid #111; border-radius:0 0 99px 99px; transform:rotate(20deg); }
  /* s scarecrow: a straw-coloured check shirt, a pointy hat, straw sticking out, a crow on top */
  .ms-f-scarecrow .ms-glyph { background:conic-gradient(#d7a64a 0 25%, #b5832a 0 50%, #d7a64a 0 75%, #b5832a 0) 0 0 / 16% 14%; }
  .ms-f-scarecrow .ms-d.hat { left:30%; top:4%; width:40%; height:24%; z-index:4; background:#6d4c41; border:${B}; clip-path:polygon(50% 0, 64% 70%, 100% 76%, 100% 100%, 0 100%, 0 76%, 36% 70%); }
  .ms-f-scarecrow .ms-d.straw { top:46%; width:14%; height:10%; background:repeating-linear-gradient(90deg, #ffe082 0 25%, #f9a825 25% 40%); border:calc(var(--mz) * .012) solid #111; z-index:0; }
  .ms-f-scarecrow .ms-d.straw.l { left:0; transform:rotate(-20deg); } .ms-f-scarecrow .ms-d.straw.r { right:0; transform:rotate(20deg); }
  .ms-f-scarecrow .ms-d.crow { left:62%; top:-6%; font-size:calc(var(--mz) * .2); z-index:5; }
  .ms-f-scarecrow .ms-d.patch { left:26%; top:72%; width:14%; height:12%; background:#e53935; border:calc(var(--mz) * .015) dashed #fff; outline:calc(var(--mz) * .01) solid #111; z-index:4; }
  /* t tractor: green with a yellow stripe, big back wheel and a small front wheel for legs, an exhaust pipe puffing */
  .ms-f-tractor .ms-glyph { background:linear-gradient(180deg, #43a047 0 56%, #fdd835 56% 64%, #43a047 64%); }
  .ms-f-tractor .ms-leg { height:28%; border-radius:50%; background:radial-gradient(circle, #fdd835 0 24%, #212121 26%); animation:ms-spin2 .8s linear infinite; }
  .ms-f-tractor .ms-leg.l { left:16%; width:30%; height:30%; } .ms-f-tractor .ms-leg.r { right:22%; width:20%; height:20%; }
  .ms-f-tractor .ms-d.pipe { left:70%; top:18%; width:6%; height:24%; background:#616161; border:${B}; }
  .ms-f-tractor .ms-d.puff { font-size:calc(var(--mz) * .14); animation:ms-smoke 1.2s ease-out infinite; }
  .ms-f-tractor .ms-d.puff.a { left:68%; top:2%; } .ms-f-tractor .ms-d.puff.b { left:78%; top:-8%; animation-delay:-.6s; }
  /* u up: sky blue with clouds, holding three balloons on strings */
  .ms-f-up .ms-glyph { background:radial-gradient(ellipse, #fff 0 30%, transparent 34%) 0 0 / 30% 18%, #29b6f6; }
  .ms-f-up .ms-d.str { bottom:62%; width:calc(var(--mz) * .012); background:#111; transform-origin:50% 100%; }
  .ms-f-up .ms-d.str.a { left:20%; height:30%; transform:rotate(-14deg); } .ms-f-up .ms-d.str.b { left:24%; height:38%; } .ms-f-up .ms-d.str.c { left:28%; height:30%; transform:rotate(14deg); }
  .ms-f-up .ms-d.bal { width:18%; height:20%; border:${B}; border-radius:50% 50% 50% 50% / 55% 55% 45% 45%; animation:ms-float 1.6s ease-in-out infinite alternate; }
  .ms-f-up .ms-d.bal.a { left:4%; top:2%; background:#e53935; } .ms-f-up .ms-d.bal.b { left:16%; top:-12%; background:#fdd835; animation-delay:-.5s; } .ms-f-up .ms-d.bal.c { left:28%; top:2%; background:#43a047; animation-delay:-1s; }
  /* v vet: a white coat with a green cross, a head mirror, a stethoscope */
  .ms-f-vet .ms-glyph { background:linear-gradient(90deg, #fff 0 46%, #e0f2f1 46% 54%, #fff 54%); }
  .ms-f-vet .ms-d.mirror { left:40%; top:10%; width:20%; height:14%; border-radius:50%; background:radial-gradient(circle, #fff 0 30%, #b0bec5 34%); border:${B}; z-index:4; }
  .ms-f-vet .ms-d.cross { left:66%; top:44%; width:14%; aspect-ratio:1; background:linear-gradient(#43a047, #43a047) center / 34% 100% no-repeat, linear-gradient(#43a047, #43a047) center / 100% 34% no-repeat; z-index:4; }
  .ms-f-vet .ms-d.steth { left:22%; top:58%; width:30%; height:24%; border:calc(var(--mz) * .022) solid #455a64; border-top:none; border-radius:0 0 50% 50%; z-index:4; }
  .ms-f-vet .ms-d.steth::after { content:""; position:absolute; left:40%; bottom:-30%; width:30%; aspect-ratio:1; border-radius:50%; background:#90a4ae; border:calc(var(--mz) * .015) solid #111; }
  /* w windmill: a brick-orange tower, a roof, four sails spinning on the middle point */
  .ms-f-windmill .ms-glyph { background:repeating-linear-gradient(180deg, #ffcc80 0 8%, #ffb74d 8% 9%); }
  .ms-f-windmill .ms-d.roof { left:40%; top:22%; width:20%; height:12%; background:#c62828; border:${B}; clip-path:polygon(50% 0, 100% 100%, 0 100%); z-index:2; }
  .ms-f-windmill .ms-d.sails { left:30%; top:2%; width:40%; aspect-ratio:1; z-index:3; animation:ms-spin2 3s linear infinite;
    background:linear-gradient(90deg, transparent 42%, #fff8e1 42% 58%, transparent 58%), linear-gradient(0deg, transparent 42%, #fff8e1 42% 58%, transparent 58%);
    filter:drop-shadow(0 0 calc(var(--mz) * .01) #111); border-radius:50%; }
  /* x six: sunny yellow, a big 6 badge, two little chicks (six of them would not fit!) */
  .ms-f-six .ms-glyph { background:radial-gradient(circle, #fff59d 0 20%, transparent 24%) 0 0 / 22% 18%, #ffd54f; }
  .ms-f-six .ms-d.badge { left:62%; top:60%; width:22%; aspect-ratio:1; border-radius:50%; background:#e53935; color:#fff; border:${B}; z-index:4;
    font-family:"Dash A", "Arial Black", sans-serif; font-weight:900; font-size:calc(var(--mz) * .16); display:flex; align-items:center; justify-content:center; }
  .ms-f-six .ms-d.chick { font-size:calc(var(--mz) * .18); }
  .ms-f-six .ms-d.chick.a { left:-4%; top:76%; } .ms-f-six .ms-d.chick.b { left:84%; top:76%; transform:scaleX(-1); }
  /* y yak: shaggy brown, a fringe, horns, a pale muzzle */
  .ms-f-yak .ms-glyph { background:repeating-linear-gradient(95deg, #6d4c41 0 5%, #4e342e 5% 8%); }
  .ms-f-yak .ms-d.horn { top:14%; width:18%; height:18%; border:calc(var(--mz) * .04) solid #eeeeee; border-bottom-color:transparent; border-right-color:transparent; border-radius:50%; filter:drop-shadow(0 0 calc(var(--mz) * .008) #111); }
  .ms-f-yak .ms-d.horn.l { left:14%; top:20%; transform:rotate(-30deg); } .ms-f-yak .ms-d.horn.r { right:14%; top:20%; transform:rotate(120deg); }
  .ms-f-yak .ms-d.fringe { left:24%; right:24%; top:22%; height:12%; background:#3e2723; border:${B}; border-top:none; z-index:2;
    clip-path:polygon(0 0, 100% 0, 100% 60%, 88% 100%, 76% 50%, 64% 100%, 52% 50%, 40% 100%, 28% 50%, 16% 100%, 0 60%); }
  .ms-f-yak .ms-d.muzzle { left:36%; top:52%; width:28%; height:14%; background:#bcaaa4; border:${B}; border-radius:50%; z-index:2; }
  .ms-f-yak.ms .ms-mouth { top:60%; }
  /* z zucchini: dark green stripes, a stalk and a yellow flower */
  .ms-f-zucchini .ms-glyph { background:repeating-linear-gradient(90deg, #558b2f 0 7%, #8bc34a 7% 10%); }
  .ms-f-zucchini .ms-d.stalk { left:12%; top:22%; width:10%; height:12%; background:#827717; border:${B}; border-radius:30%; }
  .ms-f-zucchini .ms-d.bloom { left:70%; top:62%; font-size:calc(var(--mz) * .2); }
  @keyframes ms-float { to { translate:0 -8%; } }
  `;
  window.FARM_PALS = { chars, css, deco, over, pat };
})();
