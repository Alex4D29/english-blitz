// 🏙️🏡 SIGHT CITY + VOCABULARY VILLAGE PALS (your idea, 2026-12-02): a character for every building, won by beating its
// house's CHALLENGE (all 5 doors), like the ABC Town and Sound Sands pals (js/explore.js `palOf` finds them by `bld`).
//  • Sight City (8): the BODY is a sight word, lowercase, in its colours (red is a rainbow), with silly extras.
//  • Vocabulary Village (11): the body is a PICTURE of a word from the topic (a fish, a cow, a giraffe…), drawn as
//    an SVG with googly eyes put on by the usual face (`face`: left eye x, right eye x from the right, eye y, eye
//    width, mouth left, mouth right, mouth y, mouth height, all in % of the box; the art fills 0–100 of the box
//    and stays above y≈86 so the legs show).
//  • Chickanana: the Vocabulary Village Super Star prize (the golden Chicken + Banana fusion from js/explore-cast.js).
// Loaded before js/mascot.js, which adds `chars`, `css`, and draws them in its soundPal() (`set: "words"`).
(function () {
  const S = (inner) => `<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#111" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;

  // ---------- 🏙️ Sight City: [id, word, house, colour, layout ("x" short letters, "t" has tall ones), extras, jokes] ----------
  const E = (e, l, t, s, cls = "") => `<div class="ms-d emo ${cls}" style="left:${l}%;top:${t}%;font-size:calc(var(--mz) * ${s})">${e}</div>`;
  const WORDS = [
    ["w-one", "one", "vv-numbers", "#e53935", "x", E("🎲", 66, -6, 0.26, "bob") + E("1️⃣", -4, 8, 0.2), ["One! I'm number one!", "One, two, three… wait, I'm only one!"]],
    ["w-red", "red", "vv-colours", "#e53935", "t", E("🖌️", 70, 4, 0.26) + E("🎨", -4, 56, 0.24), ["Red! I'm the colour red!", "Red, blue, yellow… I'm every colour!"]],
    ["w-run", "run", "vv-actions", "#1e88e5", "x", E("💨", -8, 50, 0.24, "puff") + E("⚡", 76, 8, 0.2), ["Run! Run! Run!", "Ready, set, go! Zoom zoom!"]],
    ["w-bag", "bag", "vv-things", "#fb8c00", "t", '<div class="ms-d handle"></div>' + E("✏️", 74, 6, 0.2), ["Bag! Pack me with pencils!", "What's in my bag? Snacks!"]],
    ["w-me", "me", "vv-people", "#ec407a", "x", E("👋", 70, 4, 0.26, "wave") + E("💖", -2, 4, 0.2), ["Me! It's me! Hello!", "Me and you! We're friends!"]],
    ["w-big", "big", "vv-describe", "#00897b", "t", E("🔍", 68, -2, 0.32), ["Big! I'm so big!", "Big and small! I'm both!"]],
    ["w-why", "why", "vv-questions", "#7e57c2", "t", E("❓", 70, -6, 0.26, "bob") + E("❓", -4, 4, 0.2) + E("🤔", 76, 56, 0.2), ["Why? Why? Why?", "Who? What? Where? Why!"]],
    ["w-up", "up", "vv-where", "#8d6e3f", "x", E("🎈", 56, -10, 0.3, "bob") + E("🎈", 12, -8, 0.26, "bob"), ["Up, up, up I go!", "Up and down! Up and down!"]],
  ];
  const HOUSE = { "vv-numbers": "NUMBER", "vv-colours": "COLOUR", "vv-actions": "ACTION", "vv-things": "THINGS", "vv-people": "ME AND YOU",
    "vv-describe": "BIG AND SMALL", "vv-questions": "QUESTION", "vv-where": "UP AND DOWN" };
  const wordChars = WORDS.map(([id, word, bld, color, lay, , jokes]) => ({
    id, name: word[0].toUpperCase() + word.slice(1), glyph: word, bld, word, color, lay, jokes, line: jokes[0], unlock: "city", set: "words", wd: true,
    hint: `Beat ${HOUSE[bld]} HOUSE in Sight City!`,
  }));

  // ---------- 🏡 Vocabulary Village: pictures ----------
  const rays = (() => { let s = ""; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, b = a + Math.PI / 12, c = a - Math.PI / 12;
    const p = (r, t) => `${(50 + r * Math.cos(t)).toFixed(1)},${(44 + r * Math.sin(t)).toFixed(1)}`; s += `<polygon points="${p(24, c)} ${p(41, a)} ${p(24, b)}" fill="#ffb300"/>`; } return s; })();
  const ART = {
    fish: S(`<polygon points="72,46 96,24 96,68" fill="#fb8c00"/><path d="M30 22Q44 4 60 22Z" fill="#fb8c00"/><ellipse cx="44" cy="46" rx="34" ry="26" fill="#ff9800"/>
      <path d="M58 22Q64 46 58 70" fill="none" stroke="#fff" stroke-width="5"/><path d="M70 30Q74 46 70 62" fill="none" stroke="#fff" stroke-width="4"/><path d="M40 74Q50 86 62 74Z" fill="#fb8c00"/>`),
    cow: S(`<path d="M20 24L14 4L34 18Z" fill="#f5deb3"/><path d="M80 24L86 4L66 18Z" fill="#f5deb3"/><ellipse cx="12" cy="38" rx="12" ry="7" fill="#fff"/><ellipse cx="88" cy="38" rx="12" ry="7" fill="#fff"/>
      <ellipse cx="50" cy="44" rx="32" ry="30" fill="#fff"/><path d="M62 18Q84 20 78 42Q64 46 58 34Z" fill="#333" stroke="none"/><ellipse cx="50" cy="70" rx="21" ry="14" fill="#f8bbd0"/>
      <ellipse cx="42" cy="66" rx="3" ry="4" fill="#ad1457" stroke="none"/><ellipse cx="58" cy="66" rx="3" ry="4" fill="#ad1457" stroke="none"/>`),
    giraffe: S(`<rect x="38" y="34" width="24" height="52" fill="#ffca28"/><circle cx="46" cy="52" r="4" fill="#a1672a" stroke="none"/><circle cx="56" cy="68" r="5" fill="#a1672a" stroke="none"/><circle cx="45" cy="80" r="4" fill="#a1672a" stroke="none"/>
      <path d="M42 10V0M58 10V0" /><circle cx="42" cy="0" r="4" fill="#a1672a"/><circle cx="58" cy="0" r="4" fill="#a1672a"/><ellipse cx="26" cy="18" rx="9" ry="5" fill="#ffca28"/><ellipse cx="74" cy="18" rx="9" ry="5" fill="#ffca28"/>
      <ellipse cx="50" cy="22" rx="22" ry="17" fill="#ffca28"/><ellipse cx="50" cy="32" rx="15" ry="9" fill="#ffe082"/><circle cx="45" cy="32" r="1.8" fill="#6d4c41" stroke="none"/><circle cx="55" cy="32" r="1.8" fill="#6d4c41" stroke="none"/>`),
    book: S(`<rect x="16" y="6" width="68" height="80" rx="6" fill="#e53935"/><rect x="16" y="6" width="12" height="80" rx="4" fill="#b71c1c"/><path d="M80 12V80" fill="none" stroke="#fff" stroke-width="5"/>
      <rect x="34" y="58" width="40" height="16" rx="4" fill="#fdd835"/><path d="M40 66H68" stroke="#e65100" stroke-width="2.5"/>`),
    cup: S(`<path d="M68 34Q94 34 90 54Q86 72 66 68" fill="none" stroke="#111" stroke-width="11"/><path d="M68 34Q94 34 90 54Q86 72 66 68" fill="none" stroke="#4fc3f7" stroke-width="5"/>
      <path d="M18 24H70V66Q70 86 44 86Q18 86 18 66Z" fill="#4fc3f7"/><ellipse cx="44" cy="24" rx="26" ry="6" fill="#6d4c41"/>
      <path d="M32 16Q26 10 32 4M46 16Q40 10 46 2M58 16Q52 10 58 4" fill="none" stroke="#b0bec5" stroke-width="2.5"/>`),
    pizza: S(`<polygon points="8,14 92,14 50,86" fill="#ffc107"/><rect x="6" y="6" width="88" height="14" rx="7" fill="#d2873a"/><circle cx="20" cy="28" r="4" fill="#e53935"/><circle cx="80" cy="28" r="4" fill="#e53935"/>
      <circle cx="50" cy="66" r="6" fill="#e53935"/><circle cx="62" cy="48" r="5" fill="#e53935"/><circle cx="38" cy="50" r="5" fill="#e53935"/><path d="M26 14q2 6 4 0M70 14q2 6 4 0" fill="none" stroke="#a1672a" stroke-width="2"/>`),
    grandma: S(`<circle cx="50" cy="8" r="9" fill="#cfd8dc"/><circle cx="50" cy="48" r="32" fill="#ffcc80"/><path d="M18 46Q18 12 50 14Q82 12 82 46Q70 30 50 32Q30 30 18 46Z" fill="#cfd8dc"/>
      <circle cx="36" cy="46" r="11" fill="#fff" fill-opacity=".7"/><circle cx="64" cy="46" r="11" fill="#fff" fill-opacity=".7"/><path d="M47 46H53" fill="none"/>
      <path d="M16 78Q50 96 84 78L86 88Q50 102 14 88Z" fill="#ec407a"/>`),
    sock: S(`<path d="M32 6H62V56L90 64Q98 86 78 88H44Q32 88 32 74Z" fill="#ef5350"/><rect x="30" y="6" width="34" height="14" rx="3" fill="#fff"/>
      <path d="M32 30H62M32 40H62" fill="none" stroke="#fff" stroke-width="4"/><path d="M80 66Q96 74 90 84Q84 90 78 88Q86 78 80 66Z" fill="#fdd835"/><path d="M32 70Q32 88 46 88L40 74Z" fill="#fdd835"/>`),
    tooth: S(`<path d="M20 14Q50 -2 80 14Q94 34 76 56Q74 86 62 86Q52 86 50 66Q48 86 38 86Q26 86 24 56Q6 34 20 14Z" fill="#fafafa"/><path d="M28 18Q38 12 44 14" fill="none" stroke="#b3e5fc" stroke-width="4"/>`),
    boat: S(`<path d="M50 4V62" fill="none"/><polygon points="48,8 48,60 12,60" fill="#fff"/><polygon points="54,16 54,60 84,60" fill="#ef5350"/><path d="M6 62H94L82 86H18Z" fill="#1e88e5"/>
      <path d="M20 72H80" stroke="#fff" stroke-width="3" fill="none"/><polygon points="50,4 62,10 50,16" fill="#fdd835"/>`),
    sun: S(`${rays}<circle cx="50" cy="44" r="26" fill="#ffd54f"/><circle cx="34" cy="52" r="5" fill="#ff8a80" stroke="none" opacity=".6"/><circle cx="66" cy="52" r="5" fill="#ff8a80" stroke="none" opacity=".6"/>`),
  };
  // [id, name, house, colour, art, face [lx, rx, ey, ew, ml, mr, my, mh], jokes]
  const PICS = [
    ["p-fish", "Fish", "vb-pets", "#ff9800", "fish", [15, 43, 27, 22, 12, 62, 54, 11], ["Blub blub! I'm a fish!", "Swish swish! Look at my tail!"]],
    ["p-cow", "Cow", "vb-farm", "#ffffff", "cow", [26, 26, 26, 20, 40, 40, 72, 9], ["Moooo! I'm a cow!", "I give milk! Moo moo moo!"]],
    ["p-giraffe", "Giraffe", "vb-wild", "#ffca28", "giraffe", [31, 31, 12, 16, 42, 42, 31, 7], ["I'm a tall giraffe! Hi up here!", "I can see everything!"]],
    ["p-book", "Book", "vb-class", "#e53935", "book", [29, 25, 15, 22, 38, 36, 44, 12], ["I'm a book! Open me up!", "Read me! Flip flip flip!"]],
    ["p-cup", "Cup", "vb-home", "#4fc3f7", "cup", [22, 34, 36, 20, 30, 46, 62, 11], ["I'm a cup! Fill me up!", "Glug glug! Water please!"]],
    ["p-pizza", "Pizza", "vb-food", "#ffc107", "pizza", [26, 30, 20, 20, 42, 42, 40, 8], ["I'm a pizza! Yummy yummy!", "Don't eat me! Ha ha!"]],
    ["p-grandma", "Grandma", "vb-family", "#ffcc80", "grandma", [28, 28, 38, 16, 40, 40, 66, 9], ["Hello, dear! I'm Grandma!", "Come here for a big hug!"]],
    ["p-sock", "Sock", "vb-clothes", "#ef5350", "sock", [33, 39, 25, 14, 40, 44, 44, 8], ["I'm a sock! Where's my pair?", "Smelly socks! Pee-yew!"]],
    ["p-tooth", "Tooth", "vb-body", "#fafafa", "tooth", [26, 26, 22, 20, 40, 40, 50, 11], ["I'm a tooth! Brush me!", "Sparkly clean! Ting!"]],
    ["p-boat", "Boat", "vb-transport", "#1e88e5", "boat", [23, 23, 34, 18, 40, 40, 68, 9], ["I'm a boat! Toot toot!", "Row, row, row your boat!"]],
    ["p-sun", "Sun", "vb-weather", "#ffd54f", "sun", [32, 32, 30, 16, 40, 40, 52, 10], ["I'm the sun! Shine shine!", "Nice and sunny today!"]],
  ];
  const HOUSEV = { "vb-pets": "PETS", "vb-farm": "FARM", "vb-wild": "WILD ANIMALS", "vb-class": "CLASSROOM", "vb-home": "HOME", "vb-food": "FOOD",
    "vb-family": "FAMILY", "vb-clothes": "CLOTHES", "vb-body": "BODY", "vb-transport": "TRANSPORT", "vb-weather": "WEATHER" };
  const picChars = PICS.map(([id, name, bld, color, art, face, jokes]) => ({
    id, name, bld, word: name.toLowerCase(), color, pic: art, face, jokes, line: jokes[0], unlock: "vocab", set: "words",
    hint: `Beat ${HOUSEV[bld]} HOUSE in Vocabulary Village!`,
  }));
  // 🍗🍌 the Vocabulary Village Super Star prize: the golden Chickanana from Explore (drawn by js/explore-cast.js)
  const chickanana = { id: "chickanana", name: "Chickanana", color: "#ffd54f", unlock: "superstar", set: "words", pic: "chickanana", nofig: true,
    line: "CHICK-EN-BA-NANA! I'm the Chickanana!", jokes: ["BAWK! Peel, peel!", "Fuuusion! I'm half chicken, half banana!"],
    hint: "Find 6 Super Stars in Vocabulary Village!" };

  const chars = [...wordChars, ...picChars, chickanana];
  const deco = {}, over = {}, picArt = ART;
  WORDS.forEach(([id, , , , , ex]) => { deco[id] = ex; });
  const pat = ["w-red", "w-one"];

  const css = `
  /* ---- 🏙️ Sight City pals: a lowercase word for a body (3 letters: smaller, squashed), extras around it ---- */
  .ms-wd .ms-glyph { letter-spacing:-.05em; font-size:calc(var(--mz) * .5); top:20%; transform:scaleX(.82); }
  .ms-wd.ms-wd-2 .ms-glyph { font-size:calc(var(--mz) * .66); top:14%; transform:scaleX(.82); }
  .ms.ms-wd .ms-eye.l { left:24%; top:20%; width:22%; } .ms.ms-wd .ms-eye.r { right:24%; top:21%; width:19%; }
  .ms.ms-wd-x .ms-eye.l, .ms.ms-wd-x .ms-eye.r { top:27%; }
  .ms.ms-wd-2 .ms-eye.l, .ms.ms-wd-2 .ms-eye.r { top:25%; }
  .ms.ms-wd .ms-mouth { left:39%; right:39%; top:75%; height:8%; }
  .ms-wd .ms-arm { top:52%; }
  .ms-wd .ms-d.emo { z-index:4; }
  .ms-wd .ms-d.bob { animation:wd-bob 1s ease-in-out infinite alternate; }
  @keyframes wd-bob { to { transform:translateY(-12%); } }
  .ms-wd .ms-d.wave { transform-origin:50% 90%; animation:ms-wag .5s ease-in-out infinite alternate; }
  .ms-wd .ms-d.puff { animation:ms-smoke 1.2s ease-in infinite; }
  .ms-w-red .ms-glyph { background:linear-gradient(90deg, #e53935 0 20%, #fb8c00 20% 40%, #fdd835 40% 55%, #43a047 55% 72%, #1e88e5 72% 88%, #8e24aa 88%); }
  .ms-w-bag .ms-d.handle { left:26%; right:26%; top:14%; height:14%; border:calc(var(--mz) * .045) solid #111; border-bottom:none; border-radius:99px 99px 0 0; background:transparent; z-index:1;
    box-shadow:inset 0 calc(var(--mz) * .03) 0 #e65100; }
  .ms-w-one .ms-glyph { background:repeating-linear-gradient(90deg, #e53935 0 14%, #ef9a9a 14% 20%); }
  .ms-w-one, .ms-w-run, .ms-w-bag, .ms-w-me, .ms-w-big, .ms-w-why, .ms-w-up { }
  .ms-w-big .ms-glyph { font-size:calc(var(--mz) * .52); }
  .ms-w-run .ms-glyph { transform:scaleX(.8) skewX(-8deg); }
  
  /* ---- 🏡 Vocabulary Village pals: a picture for a body, the usual googly eyes on top ---- */
  .ms-pic { position:absolute; inset:0; z-index:2; display:flex; }
  .ms-pic svg { width:100%; height:100%; overflow:visible; filter:drop-shadow(0 calc(var(--mz) * .03) 0 rgba(0,0,0,.2)); }
  .ms-pc .ms-eye.l { left:var(--lx); top:var(--ey); width:var(--ew); }
  .ms-pc .ms-eye.r { right:var(--rx); top:var(--ey); width:var(--ew); }
  .ms-pc .ms-mouth { left:var(--ml); right:var(--mr); top:var(--my); height:var(--mh); }
  .ms-pc .ms-leg { z-index:1; } .ms-pc .ms-arm { top:48%; z-index:1; }
  .ms-pc .ms-tear { top:calc(var(--ey) + 14%); }
  .ms-nofig .ms-face, .ms-nofig .ms-leg, .ms-nofig .ms-arm { display:none; }
  .ms-chickanana .ms-pic svg { filter:drop-shadow(0 0 calc(var(--mz) * .06) #fff59d); }
  `;
  window.WORD_PALS = { chars, css, deco, over, pat, art: picArt };
})();
