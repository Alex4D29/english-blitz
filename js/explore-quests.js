// 🎒 Quests, the backpack and the talk (2026-12-20; rebuilt 2026-12-31, all of it agreed in EXPLORE-PLAN.md).
// ONE quest giver a screen, ONE star a quest (places with `questStars`: ABC Town and 3 Letter Lake so far). They want 1, 2
// or 3 DIFFERENT things of a kind (hungry: ham, corn, stew…), from any place. Tap them and the TALK opens (talk()): your
// character and theirs, big, in speech bubbles; hand something over from the backpack and they change, for good. After
// that a tap is a quick joke. Nothing right yet? They say where to look and that area flashes on the little map.
// The BACKPACK (🎒 in the HUD) has a tab for each place and opens at the one you're in; giving something doesn't use it up.
// Rule: an emoji on the ground is something to pick up (it glows and bounces); scenery and people are drawn.
// Saved per player: wwe.explore.pack = [[word, emoji, place]…]; wwe.explore.quests = { id: "ask" | "done" };
// wwe.explore.gifts = { id: [[word, emoji]…] } (what each has been given: how they look).
(function () {
  "use strict";
  const X = window.Explore;
  if (!X || !X.hooks) return;
  const C = () => window.Core;
  const KEY = "wwe.explore.quests", PACK = "wwe.explore.pack", GIFTS = "wwe.explore.gifts";
  const TF = window.TownFolk;
  const eye = TF.eye;
  const S = (inner) => `<svg viewBox="0 -6 100 106" aria-hidden="true"><g stroke="#222" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;

  // ---------- New lake folk (drawn like js/town-folk.js) ----------
  // 🍖 the thin man: long legs, a stick of a body with a belly that grows (.bp-belly), a big hungry open mouth
  TF.FOLK.thinman = { art: () => S(`<rect x="42" y="74" width="6" height="23" rx="3" fill="#3949ab"/><rect x="52" y="74" width="6" height="23" rx="3" fill="#3949ab"/>
      <ellipse cx="44" cy="97" rx="7" ry="3.5" fill="#111"/><ellipse cx="57" cy="97" rx="7" ry="3.5" fill="#111"/>
      <path d="M43 50L30 66M57 50L70 66" stroke-width="4"/>
      <ellipse class="bp-belly" cx="50" cy="62" rx="9" ry="16" fill="#ffb300"/><path class="bp-belly" d="M41 58H59M41 66H59" stroke="#e65100" stroke-width="2.5"/>
      <rect x="47" y="40" width="6" height="8" fill="#ffcc99"/>
      <ellipse cx="50" cy="26" rx="14" ry="17" fill="#ffcc99"/><path d="M38 14Q42 2 50 10Q56 0 62 14" fill="#5d4037"/>
      ${eye(44, 22, 6)}${eye(57, 21, 7.5)}<circle cx="51" cy="30" r="3.5" fill="#ff8a65"/>
      <ellipse class="bp-mouth" cx="50" cy="37" rx="6" ry="4.5" fill="#7a1a2a"/><ellipse cx="50" cy="39" rx="3.5" ry="2" fill="#ff6f91" stroke="none"/>`),
    lines: ["I'm so hungry!"], bub: ["HUNGRY!"], burst: "💭" };
  // 🎩 the cold man: bald and blue, a red nose, chattering teeth, a long coat; hats pile up on his head (.bp-hats)
  TF.FOLK.coldman = { art: () => S(`<rect x="36" y="80" width="11" height="17" rx="5" fill="#4e342e"/><rect x="53" y="80" width="11" height="17" rx="5" fill="#4e342e"/>
      <ellipse cx="41" cy="97" rx="8" ry="4" fill="#111"/><ellipse cx="59" cy="97" rx="8" ry="4" fill="#111"/>
      <path d="M30 50Q50 42 70 50L74 84H26Z" fill="#6d4c41"/><path d="M50 48V84" stroke="#3e2723"/><circle cx="54" cy="60" r="2" fill="#ffd23f"/><circle cx="54" cy="72" r="2" fill="#ffd23f"/>
      <path d="M30 52L20 70M70 52L80 70" stroke="#6d4c41" stroke-width="7"/><path d="M30 52L20 70M70 52L80 70" stroke="#222" stroke-width="2.5" fill="none" opacity=".0"/>
      <circle class="bp-skin" cx="50" cy="30" r="18" fill="#b3e5fc"/><circle class="bp-skin" cx="32" cy="32" r="4" fill="#b3e5fc"/><circle class="bp-skin" cx="68" cy="32" r="4" fill="#b3e5fc"/>
      ${eye(43, 26, 6.5)}${eye(57, 25, 5.5)}<circle cx="50" cy="33" r="4.5" fill="#e53935"/>
      <rect x="42" y="38" width="16" height="7" rx="2" fill="#fff"/><path d="M46 38V45M50 38V45M54 38V45M42 41.5H58" stroke-width="1.5"/>`),
    lines: ["Brrr! My head is cold!"], bub: ["BRRR!"], burst: "❄️" };
  // 🌼 the droopy flower: a googly-eyed flower in a pot; the top (.bp-top) droops over and stands up as it drinks
  TF.FOLK.flower = { art: () => S(`<g class="bp-top"><path d="M50 78Q46 60 50 42" fill="none" stroke="#2e7d32" stroke-width="5"/>
      <path d="M49 64Q36 56 32 62Q40 70 49 66Z" fill="#66bb6a"/><path d="M51 58Q64 50 68 56Q60 64 51 60Z" fill="#66bb6a"/>
      <g class="bp-head">${[0, 60, 120, 180, 240, 300].map((r) => `<ellipse cx="50" cy="16" rx="8" ry="12" fill="#f06292" transform="rotate(${r} 50 30)"/>`).join("")}
      <circle cx="50" cy="30" r="13" fill="#ffd54f"/>${eye(45, 27, 4.5)}${eye(56, 27, 5)}<path class="bp-sad" d="M44 37Q50 33 56 37" fill="none" stroke-width="2.5"/><path class="bp-glad" d="M43 34Q50 42 57 34Z" fill="#7a1a2a"/></g></g>
      <path d="M32 76H68L63 97H37Z" fill="#d1663d"/><rect x="29" y="72" width="42" height="8" rx="3" fill="#e57d4f"/>`),
    lines: ["I'm so thirsty!"], bub: ["THIRSTY!"], burst: "💧" };

  // ---------- Kinds of things (any of the right kind works, from any place's machines) ----------
  const KINDS = {
    food: ["ham", "cob", "pot", "can", "fish", "chip", "egg", "cake", "apple", "pizza", "jam", "nut", "pear", "watermelon", "pumpkin", "banana", "sandwich", "honey"],
    drink: ["cup", "mug", "sip", "milk"],
    hat: ["hat", "cap"],
    ride: ["car", "bus", "boat", "bike", "taxi", "ship", "train", "plane", "truck", "rocket", "jet", "van"],
    pet: ["dog", "cat", "pup", "pig", "hen", "cow", "fish", "frog", "duck", "bird", "horse", "cub", "rat", "ram", "chick", "goat", "hog"],
    big: ["bus", "ship", "train", "plane", "truck", "rocket", "jet", "van", "boat", "car", "cow", "horse", "elephant", "huge", "lion", "bear", "zebra", "hog", "ox", "hut"],
    little: ["ant", "bee", "nut", "pin", "rat", "egg", "key", "chick", "pup", "insect", "worm", "frog", "fish", "bird", "cub", "fig", "zip", "web", "nest", "sock"],
    wear: ["hat", "cap", "coat", "sock", "socks", "shoes", "cape", "watch"],
  };
  // ABC Town: anything that starts with the letter's own sound (not ch / sh / th / ph words: chip is not a C thing)
  const startsWith = (L) => (w) => w[0] === L && !/^(ch|sh|th|ph|wh)/.test(w);

  // 🐦 the seagull (Sound Sands): white, grey wings, a big yellow beak; a lump goes down its neck at each gulp
  TF.FOLK.seagull = { art: () => S(`<path d="M44 80V95M56 80V95" stroke="#ff9800" stroke-width="4"/><path d="M37 96H51M49 96H63" stroke="#ff9800" stroke-width="4"/>
      <path d="M72 62L92 54L86 72Z" fill="#b0bec5"/><ellipse class="bp-gbelly" cx="52" cy="64" rx="25" ry="19" fill="#fff"/>
      <path class="bp-wing" d="M34 56Q16 62 28 78Q44 76 48 62Z" fill="#b0bec5"/>
      <path d="M44 50Q42 40 46 34" fill="none" stroke="#fff" stroke-width="12"/><path d="M38 52Q36 40 40 32M52 50Q50 40 54 34" fill="none" stroke-width="2.5"/>
      <circle cx="48" cy="28" r="15" fill="#fff"/>
      ${eye(43, 24, 6)}${eye(55, 23, 7)}<path d="M58 30L84 34L58 40Z" fill="#ffc107"/><circle cx="78" cy="35" r="2.5" fill="#e53935" stroke="none"/>`),
    lines: ["Mine! Mine!"], bub: ["MINE!"], burst: "🪶" };
  // 🛹 the kid who wants a ride (Sound Sands): a red helmet, a striped top; each ride zooms off and comes back
  TF.FOLK.rider = { art: () => S(`<rect x="37" y="76" width="10" height="20" rx="4" fill="#1565c0"/><rect x="53" y="76" width="10" height="20" rx="4" fill="#1565c0"/>
      <ellipse cx="42" cy="97" rx="8" ry="3.5" fill="#e53935"/><ellipse cx="58" cy="97" rx="8" ry="3.5" fill="#e53935"/>
      <path d="M32 54L22 44M68 54L78 44" stroke="#ffcc99" stroke-width="6"/>
      <rect x="32" y="48" width="36" height="32" rx="10" fill="#fff"/><path d="M32 58H68M32 68H68" stroke="#43a047" stroke-width="5"/><rect x="32" y="48" width="36" height="32" rx="10" fill="none"/>
      <circle cx="50" cy="32" r="16" fill="#ffcc99"/><path d="M33 30Q33 12 50 12Q67 12 67 30Z" fill="#e53935"/><path d="M33 30H72" stroke-width="3"/><circle cx="50" cy="16" r="2" fill="#fff" stroke="none"/>
      ${eye(44, 34, 5.5)}${eye(56, 33, 6.5)}<path d="M44 42Q50 47 56 42" fill="none"/>`),
    lines: ["I want to go for a ride!"], bub: ["VROOM?"], burst: "💨" };
  // 🐶 the lonely kid (Vocabulary Village): pigtails, a sad little face until pets come along beside her
  TF.FOLK.petkid = { art: () => S(`<rect x="38" y="78" width="10" height="18" rx="4" fill="#ffcc99"/><rect x="52" y="78" width="10" height="18" rx="4" fill="#ffcc99"/>
      <ellipse cx="43" cy="97" rx="8" ry="3.5" fill="#6a1b9a"/><ellipse cx="57" cy="97" rx="8" ry="3.5" fill="#6a1b9a"/>
      <path d="M50 46L28 82H72Z" fill="#ab47bc"/><path d="M34 56L24 70M66 56L76 70" stroke="#ffcc99" stroke-width="6"/>
      <circle cx="24" cy="26" r="8" fill="#6d4c41"/><circle cx="76" cy="26" r="8" fill="#6d4c41"/>
      <circle cx="50" cy="30" r="17" fill="#ffcc99"/><path d="M33 28Q34 10 50 11Q66 10 67 28Q58 18 50 22Q42 18 33 28Z" fill="#6d4c41"/>
      ${eye(43, 30, 6)}${eye(57, 29, 5)}<path class="bp-sad" d="M44 42Q50 38 56 42" fill="none"/><path class="bp-glad" d="M42 39Q50 48 58 39Z" fill="#7a1a2a"/>`),
    lines: ["I'm lonely!"], bub: ["LONELY!"], burst: "💔" };
  // 👶 the crying baby (Vocabulary Village): a big head, one curl, a huge crying mouth, tears; a drink and it falls asleep
  TF.FOLK.baby = { art: () => S(`<ellipse cx="50" cy="82" rx="24" ry="15" fill="#fff"/><path d="M28 80Q50 92 72 80" fill="none" stroke="#90caf9" stroke-width="3"/>
      <path d="M30 70L20 62M70 70L80 62" stroke="#ffcc99" stroke-width="7"/><ellipse cx="50" cy="66" rx="20" ry="14" fill="#81d4fa"/>
      <circle cx="50" cy="36" r="24" fill="#ffcc99"/><path d="M48 12Q42 2 52 4Q58 6 52 12" fill="none" stroke="#6d4c41" stroke-width="3"/>
      <g class="bp-cry"><path d="M36 30L44 34L36 37M64 30L56 34L64 37" fill="none" stroke-width="3"/><ellipse cx="50" cy="48" rx="10" ry="8" fill="#7a1a2a"/>
        <path class="bp-tear" d="M38 38Q34 54 36 66" fill="none" stroke="#4fc3f7" stroke-width="4"/><path class="bp-tear" d="M62 38Q66 54 64 66" fill="none" stroke="#4fc3f7" stroke-width="4"/></g>
      <g class="bp-zz" style="display:none"><path d="M36 34Q40 38 44 34M56 34Q60 38 64 34" fill="none" stroke-width="3"/><path d="M45 47Q50 51 55 47" fill="none"/><circle cx="38" cy="42" r="3.5" fill="#ff8a80" stroke="none"/><circle cx="62" cy="42" r="3.5" fill="#ff8a80" stroke="none"/></g>`),
    lines: ["Waaah!"], bub: ["WAAAH!"], burst: "💧" };

  // 🅱️ the B monster (ABC Town): a round blue monster with a big B on its belly; it bounces higher with every B thing
  const letterMon = (L, body, belly, extra = "") => S(`<ellipse cx="38" cy="96" rx="10" ry="4" fill="#222"/><ellipse cx="62" cy="96" rx="10" ry="4" fill="#222"/>
      <rect x="32" y="80" width="11" height="15" rx="5" fill="${body}"/><rect x="57" y="80" width="11" height="15" rx="5" fill="${body}"/>
      <path d="M20 56L8 46M80 56L92 46" stroke="${body}" stroke-width="8"/><path d="M20 56L8 46M80 56L92 46" fill="none" stroke-width="2.5" opacity=".0"/>
      <ellipse class="bp-mbody" cx="50" cy="54" rx="32" ry="30" fill="${body}"/>
      <ellipse cx="50" cy="66" rx="17" ry="15" fill="${belly}"/><text x="50" y="76" font-size="26" font-weight="900" text-anchor="middle" fill="#333" stroke="none" font-family="'Dash A',Arial Black,sans-serif">${L}</text>
      ${eye(38, 30, 9)}${eye(62, 28, 11)}<path d="M36 44Q50 56 64 44Z" fill="#7a1a2a"/><path d="M42 45L45 50L48 45M52 45L55 50L58 45" fill="#fff" stroke-width="1.5"/>${extra}`);
  TF.FOLK.bmon = { art: () => letterMon("B", "#42a5f5", "#bbdefb"), lines: ["B! B! B!"], bub: ["B?"], burst: "🅱️" };
  TF.FOLK.pmon = { art: () => letterMon("P", "#ec407a", "#f8bbd0"), lines: ["P! P! P!"], bub: ["P?"], burst: "🎈" };
  // (2026-12-30: one letter monster in every ABC Town area. H: wild hair, gets the giggles; K: a crown, takes off; S: a scarf, spins; W: little wings, wobbles)
  TF.FOLK.hmon = { art: () => letterMon("H", "#66bb6a", "#c8e6c9", `<path d="M36 22L28 4L42 14L46 -4L54 13L66 -2L64 17Z" fill="#ff7043"/>`), lines: ["H! H! H!"], bub: ["H?"], burst: "😂" };
  TF.FOLK.kmon = { art: () => letterMon("K", "#ab47bc", "#e1bee7", `<path d="M34 19L30 -3L42 8L50 -5L58 8L70 -3L66 17Q50 12 34 19Z" fill="#ffd54f"/><circle cx="50" cy="9" r="3" fill="#e53935"/>`), lines: ["K! K! K!"], bub: ["K?"], burst: "👑" };
  TF.FOLK.smon = { art: () => letterMon("S", "#ffa726", "#ffe0b2", `<path d="M24 74Q50 96 76 74L73 82Q50 102 27 82Z" fill="#e53935"/><path d="M66 82L78 98L68 100L60 87Z" fill="#e53935"/><path d="M38 84L36 91M50 87V94M61 85L63 91" stroke="#fff" stroke-width="3"/>`), lines: ["S! S! S!"], bub: ["S?"], burst: "🌀" };
  TF.FOLK.wmon = { art: () => letterMon("W", "#26c6da", "#b2ebf2", `<path d="M34 20Q20 4 30 -2Q40 2 42 17ZM66 17Q62 0 72 -3Q82 4 72 20Z" fill="#fff59d"/>`), lines: ["W! W! W!"], bub: ["W?"], burst: "👋" };
  // 💪 the giant (Sight City): a huge purple giant with one tooth; he lifts BIG things over his head
  TF.FOLK.giant = { art: () => S(`<rect x="33" y="74" width="14" height="22" rx="5" fill="#5d4037"/><rect x="53" y="74" width="14" height="22" rx="5" fill="#5d4037"/>
      <ellipse cx="40" cy="97" rx="10" ry="4" fill="#222"/><ellipse cx="60" cy="97" rx="10" ry="4" fill="#222"/>
      <path class="bp-arms" d="M24 48L8 30M76 48L92 30" stroke="#8e24aa" stroke-width="10"/><path class="bp-armsup" d="M24 48L14 6M76 48L86 6" stroke="#8e24aa" stroke-width="10"/>
      <rect x="24" y="40" width="52" height="40" rx="14" fill="#8e24aa"/><path d="M30 52Q40 58 50 52Q60 58 70 52" fill="none" stroke="#6a1b9a" stroke-width="3"/>
      <rect x="40" y="70" width="20" height="10" fill="#ffd54f"/>
      <circle cx="50" cy="24" r="17" fill="#ab47bc"/>${eye(44, 20, 6)}${eye(57, 19, 7)}
      <path d="M40 31Q50 38 60 31" fill="none" stroke-width="3"/><rect x="47" y="31" width="6" height="6" fill="#fff" stroke-width="1.5"/>`),
    lines: ["I'm a big giant!"], bub: ["BIG?"], burst: "💪" };
  // 🧚 the tiny fairy (Sight City): wings, a wand, a little basket; LITTLE things go in and she flies higher
  TF.FOLK.fairy = { art: () => S(`<g class="bp-wings"><ellipse cx="30" cy="44" rx="16" ry="22" fill="#b3e5fc" opacity=".85" transform="rotate(-25 30 44)"/><ellipse cx="70" cy="44" rx="16" ry="22" fill="#b3e5fc" opacity=".85" transform="rotate(25 70 44)"/></g>
      <path d="M50 46L36 80H64Z" fill="#f48fb1"/><path d="M44 80V94M56 80V94" stroke="#ffcc99" stroke-width="4"/>
      <path d="M62 56L80 40" stroke="#ffcc99" stroke-width="4"/><path d="M80 40L90 22" stroke-width="2"/><path d="M90 14L92 20L98 21L93 25L95 31L90 27L85 31L87 25L82 21L88 20Z" fill="#ffeb3b" stroke-width="1.5"/>
      <path d="M38 58L28 66" stroke="#ffcc99" stroke-width="4"/>
      <circle cx="50" cy="32" r="14" fill="#ffcc99"/><path d="M36 30Q38 14 50 16Q62 14 64 30Q58 22 50 24Q42 22 36 30Z" fill="#ffd54f"/>
      ${eye(45, 32, 4.5)}${eye(55, 31, 5)}<path d="M46 39Q50 42 54 39" fill="none" stroke-width="2"/>`),
    lines: ["I'm a little fairy!"], bub: ["LITTLE?"], burst: "✨" };
  // 🐖 the pig (Phonics Farm): pink and round; mud spots appear with every bite, then it rolls in the mud
  TF.FOLK.piggy = { art: () => S(`<rect x="28" y="72" width="10" height="20" rx="4" fill="#f48fb1"/><rect x="62" y="72" width="10" height="20" rx="4" fill="#f48fb1"/>
      <rect x="38" y="74" width="10" height="20" rx="4" fill="#f06292"/><rect x="52" y="74" width="10" height="20" rx="4" fill="#f06292"/>
      <path d="M84 56Q96 52 90 62Q86 68 94 66" fill="none" stroke="#f06292" stroke-width="3"/>
      <ellipse cx="54" cy="60" rx="32" ry="22" fill="#f8bbd0"/>
      <g class="bp-mud"><circle class="m1" cx="66" cy="54" r="7" fill="#795548" stroke="none"/><circle class="m2" cx="48" cy="72" r="6" fill="#795548" stroke="none"/><circle class="m3" cx="76" cy="68" r="5" fill="#795548" stroke="none"/></g>
      <circle cx="30" cy="46" r="20" fill="#f8bbd0"/><path d="M16 30L14 18L26 28M38 28L46 18L44 32" fill="#f48fb1"/>
      ${eye(24, 40, 6)}${eye(36, 39, 5)}<ellipse cx="20" cy="54" rx="9" ry="7" fill="#f48fb1"/><circle cx="17" cy="54" r="2" fill="#222" stroke="none"/><circle cx="23" cy="54" r="2" fill="#222" stroke="none"/>
      <path d="M32 58Q38 62 42 56" fill="none"/>`),
    lines: ["Oink! Oink!"], bub: ["OINK?"], burst: "🐽" };
  // 🧑‍🌾 the scarecrow (Phonics Farm): a sack head on a pole, straw hands; crows sit on his arms until he's dressed
  TF.FOLK.scarecrow = { art: () => S(`<path d="M50 50V98" stroke="#8d6e63" stroke-width="6"/><path d="M14 54H86" stroke="#8d6e63" stroke-width="6"/>
      <path d="M14 54l-8 -6M14 54l-8 6M14 54l-9 0M86 54l8 -6M86 54l8 6M86 54l9 0" stroke="#fbc02d" stroke-width="3"/>
      <path d="M34 50H66L62 82H38Z" fill="#a1887f"/><path d="M42 58L46 64M56 62L60 70M44 72L48 76" stroke="#6d4c41" stroke-width="2"/>
      <path d="M38 82l-3 8M44 82l-1 9M56 82l1 9M62 82l3 8" stroke="#fbc02d" stroke-width="3"/>
      <circle cx="50" cy="30" r="17" fill="#d7b98a"/><path d="M34 34Q50 40 66 34" fill="none" stroke="#8d6e63" stroke-width="2" stroke-dasharray="3 3"/>
      ${eye(43, 27, 5.5)}${eye(57, 26, 6.5)}<path d="M42 38Q50 44 58 38" fill="none" stroke-width="2.5"/><path d="M45 38v3M50 39v4M55 38v3" stroke-width="1.5"/>`),
    lines: ["The crows aren't scared of me!"], bub: ["BRR!"], burst: "🌾" };

  // 🏔️ the Yeti (3 Letter Lake): his hair hangs right over his face; a hat holds it up (.yt-hair), and there he is
  TF.FOLK.lakeyeti = { art: () => S(`<ellipse cx="34" cy="96" rx="14" ry="5" fill="#90caf9"/><ellipse cx="66" cy="96" rx="14" ry="5" fill="#90caf9"/>
      <path d="M18 64Q4 72 8 88M82 64Q96 72 92 88" stroke="#222" stroke-width="16"/><path d="M18 64Q4 72 8 88M82 64Q96 72 92 88" stroke="#e3f2fd" stroke-width="11"/>
      <path d="M18 92L22 84L14 78L20 68L14 56Q12 14 50 10Q88 14 86 56L80 68L86 78L78 84L82 92L70 88L62 95L50 89L38 95L30 88Z" fill="#e3f2fd"/>
      <ellipse cx="50" cy="48" rx="25" ry="20" fill="#90caf9"/>${eye(39, 42, 10)}${eye(62, 42, 11.5)}<path d="M38 57Q50 68 62 57Z" fill="#7a1a2a"/><path d="M42 57L45 62L48 57M52 57L55 62L58 57" fill="#fff" stroke-width="1.5"/>
      <g class="yt-hair"><path d="M16 60Q10 12 50 6Q90 12 84 60L76 74L70 64L62 78L54 66L46 80L38 66L30 77L24 64Z" fill="#fff"/><path d="M34 24Q28 42 30 62M50 18Q46 42 50 64M66 24Q72 42 68 60" fill="none" stroke="#90caf9"/></g>`),
    lines: ["I can't see!"], bub: ["HELLO?"], burst: "❄️" };
  // 🛁 the muddy pup (3 Letter Lake, from Muddy Pups): filthy until someone brings a tub (.mp-tub), then he's in the bath
  TF.FOLK.muddypup = { art: () => S(`<path d="M80 74Q98 66 92 50" fill="none" stroke="#222" stroke-width="9"/><path d="M80 74Q98 66 92 50" fill="none" stroke="#fff3e0" stroke-width="5"/>
      <ellipse cx="52" cy="76" rx="30" ry="20" fill="#fff3e0"/><rect x="30" y="82" width="12" height="15" rx="5" fill="#fff3e0"/><rect x="62" y="82" width="12" height="15" rx="5" fill="#fff3e0"/>
      <circle cx="46" cy="40" r="26" fill="#fff3e0"/><path d="M24 22Q6 26 10 52Q20 58 27 42ZM68 22Q86 26 82 52Q72 58 65 42Z" fill="#bf8a5a"/>
      ${eye(37, 35, 7.5)}${eye(57, 35, 8.5)}<ellipse cx="46" cy="47" rx="6" ry="4.5" fill="#222"/><path d="M36 52Q46 62 56 52" fill="none"/><path d="M42 57Q46 68 51 57Z" fill="#ff6f91"/>
      <g class="mp-mud" fill="#795548" stroke="#4e342e" stroke-width="2"><path d="M26 22Q34 10 48 16Q50 26 40 27Q32 32 26 22Z"/><path d="M60 50Q70 44 70 56Q66 64 58 59Z"/><path d="M32 70Q46 62 54 72Q58 84 44 84Q30 84 32 70Z"/><path d="M66 70Q78 66 80 76Q74 86 66 80Z"/><circle cx="26" cy="50" r="5"/><circle cx="36" cy="93" r="5"/></g>
      <g class="mp-tub"><g fill="#fff" stroke="#90caf9" stroke-width="2"><circle cx="18" cy="66" r="10"/><circle cx="34" cy="62" r="11"/><circle cx="52" cy="65" r="11"/><circle cx="70" cy="62" r="11"/><circle cx="86" cy="66" r="9"/></g><path d="M4 68H98Q98 94 78 94H24Q4 94 4 68Z" fill="#4fc3f7"/><path d="M2 68H100" stroke-width="5"/><path d="M24 94V99M78 94V99" stroke-width="5"/></g>`),
    lines: ["Woof! I'm so muddy!"], bub: ["WOOF!"], burst: "🟤" };

  // ---------- Who wants what ----------
  // One quest giver a screen (EXPLORE-PLAN.md has them all). s: the screen; at: where they stand; takes: the words that
  // are the right kind (a list or a test); pics: the thought cloud; max: how many DIFFERENT things they want;
  // where: [word, picture, screen, machine id, "some ham"]: where to look, in order (they tell you when you have nothing right);
  // no: the wrong thing; yum: what they say to each gift (the last one at the end); joke: once they're done, a quick
  // talk each time: [who, line, { fx }], who = "me" (the child's character) or "you" (them); pitch: their voice.
  const JOKES = { // (the ABC Town and Lake quests have theirs in QUESTS)
    "gull-food": [["me", "Can I have a chip?"], ["you", "No! MINE!", { fx: "shake" }]],
    "ride-kid": [["me", "Where are you going?"], ["you", "I don't know! Wheee!", { fx: "zoom" }]],
    "pet-kid": [["me", "How many pets?"], ["you", "Too many! Help!", { fx: "shake" }]],
    "baby-drink": [["me", "Shh! The baby is sleeping!"], ["you", "ZZZZZ! SNORE!", { fx: "blow" }]],
    "cold-hat": [["me", "Are you cold?"], ["you", "No! I'm HOT!", { fx: "shake" }]],
    "giant-big": [["me", "Are you strong?"], ["you", "Yes! ...OW! My foot!", { fx: "shake" }]],
    "fairy-little": [["me", "Where are you?"], ["you", "Under your foot!", { fx: "jump" }]],
    "pig-food": [["me", "You're so dirty!"], ["you", "Thank you!", { fx: "spin" }]],
    "scarecrow-wear": [["me", "Are you scary?"], ["you", "BOO!", { fx: "jump" }]],
  };
  const QUESTS = [
    // 🏞️ 3 Letter Lake
    {
      id: "yeti-hat", place: "lake", folk: "lakeyeti", name: "Yeti", at: { s: 0, x: 63, y: 41, z: 1.5 }, takes: KINDS.hat, pics: ["🎩", "🧢"], max: 1, pitch: 0.7,
      where: [["hat", "🎩", 0, "a"], ["cap", "🧢", 0, "a"]],
      ask: "I can't see! I want a hat!", wait: "Do you have a hat?", no: "No! I want a hat!",
      yum: ["Wow! I can see! Hello!"], bub: ["WOW!"],
      joke: [["me", "Are you ready?"], ["you", "Not YETI!", { fx: "hatdrop" }]],
    },
    {
      id: "thin-food", place: "lake", folk: "thinman", name: "thin man", at: { s: 1, x: 54, y: 44, z: 1.35 }, takes: KINDS.food, pics: ["🍖", "🌽", "🍲", "🥫"], max: 3,
      where: [["ham", "🍖", 0, "a", "some ham"], ["can", "🥫", 0, "a"], ["cob", "🌽", 3, "o"], ["pot", "🍲", 3, "o"]],
      ask: "I'm so hungry! I want food!", wait: "I'm still hungry! Food, please!", no: "No! I can't eat that!",
      yum: ["Yum yum! More, please!", "Mmm! More, more!", "I'm full! Burp!"], bub: ["YUM!", "MORE!", "BURP!"],
      joke: [["me", "Are you hungry?"], ["you", "No! ...Yes! BURP!", { fx: "burp" }]],
    },
    {
      id: "flower-drink", place: "lake", folk: "flower", name: "flower", at: { s: 2, x: 85, y: 57, z: 1.4 }, takes: KINDS.drink, pics: ["☕", "🍵", "🧃"], max: 2, pitch: 1.4,
      where: [["sip", "🧃", 2, "i"], ["mug", "☕", 4, "u"], ["cup", "🍵", 4, "u"]],
      ask: "I'm so thirsty! I want a drink!", wait: "A drink, please!", no: "No! I can't drink that!",
      yum: ["Slurp! One more, please!", "Ahh! Look at me!"], bub: ["SLURP!", "TA-DA!"],
      joke: [["me", "How are you?"], ["you", "I'm wet! Ha ha!", { fx: "squirt" }]],
    },
    {
      id: "pirate-map", place: "lake", folk: "pirate", name: "pirate", s: 3, takes: ["map"], pics: ["🗺️"], max: 1, pitch: 0.7,
      where: [["map", "🗺️", 0, "a"]],
      ask: "Arrr! I want my treasure! I need a map!", wait: "Arrr! Do you have a map?", no: "Arrr! I want a map!",
      yum: ["Arrr! Look! My treasure!"], bub: ["TREASURE!"],
      joke: [["me", "What's your favourite letter?"], ["you", "ARRRRR!", { fx: "shake" }]],
      chest: { s: 3, x: 74, y: 40 },
    },
    {
      id: "pup-tub", place: "lake", folk: "muddypup", name: "muddy pup", at: { s: 4, x: 64, y: 50, z: 1.5 }, takes: ["tub"], pics: ["🛁"], max: 1, pitch: 1.5,
      where: [["tub", "🛁", 4, "u"]],
      ask: "Woof! I'm so muddy! I want a tub!", wait: "Woof! Do you have a tub?", no: "Woof! I want a tub!",
      yum: ["Splish splash! Rub a dub dub!"], bub: ["SPLASH!"],
      joke: [["me", "Are you clean?"], ["you", "Yes! ...No!", { fx: "mud" }]],
    },
    // 🏘️ ABC Town: anything that starts with their letter; the two they ask for lie about in OTHER areas (THINGS)
    {
      id: "b-monster", place: "abc", folk: "bmon", name: "B monster", at: { s: 0, x: 85, y: 84, z: 1.3 }, takes: startsWith("b"), things: ["ball", "banana"], pics: ["⚽", "🍌"], max: 2,
      ask: "B! B! I want B things!", wait: "B! B! A B thing, please!", no: "That's not a B thing!",
      yum: ["B! One more, please!", "B! B! Boing boing!"], bub: ["BOING!", "BOING!!!"],
      joke: [["me", "What are you doing?"], ["you", "I'm a B! Bzzz! I'm a BEE!", { fx: "buzz" }]],
    },
    {
      id: "h-monster", place: "abc", folk: "hmon", name: "H monster", at: { s: 1, x: 50, y: 86, z: 1.3 }, takes: startsWith("h"), things: ["hat", "honey"], pics: ["🎩", "🍯"], max: 2,
      ask: "H! H! I want H things!", wait: "H! H! An H thing, please!", no: "That's not an H thing!",
      yum: ["Ha ha! One more, please!", "Ha ha! It's so sticky!"], bub: ["HA HA!", "HA HA HA!!!"],
      joke: [["me", "Nice hat!"], ["you", "Help! It's stuck! Ha ha!", { fx: "shake" }]],
    },
    {
      id: "k-monster", place: "abc", folk: "kmon", name: "K monster", at: { s: 2, x: 85, y: 81, z: 1.3 }, takes: startsWith("k"), things: ["kite", "key"], pics: ["🪁", "🔑"], max: 2,
      ask: "K! K! I want K things!", wait: "K! K! A K thing, please!", no: "That's not a K thing!",
      yum: ["K! One more, please!", "Wheee! I'm the K king!"], bub: ["KICK!", "WHEEE!!!"],
      joke: [["you", "Which key can't open a door?"], ["me", "I don't know!"], ["you", "A mon-KEY!", { fx: "monkey" }]],
    },
    {
      id: "p-monster", place: "abc", folk: "pmon", name: "P monster", at: { s: 3, x: 50, y: 74, z: 1.3 }, takes: startsWith("p"), things: ["pumpkin", "pear"], pics: ["🎃", "🍐"], max: 2,
      ask: "P! P! I want P things!", wait: "P! P! A P thing, please!", no: "That's not a P thing!",
      yum: ["Puff! One more, please!", "Puff puff! POP!"], bub: ["PUFF!", "POP!!!"],
      joke: [["me", "Are you OK?"], ["you", "P! P! I need a PEE!", { fx: "run" }]],
    },
    {
      id: "s-monster", place: "abc", folk: "smon", name: "S monster", at: { s: 4, x: 50, y: 86, z: 1.3 }, takes: startsWith("s"), things: ["sock", "sandwich"], pics: ["🧦", "🥪"], max: 2,
      ask: "S! S! I want S things!", wait: "S! S! An S thing, please!", no: "That's not an S thing!",
      yum: ["S! One more, please!", "S! S! Spin spin spin!"], bub: ["SPIN!", "SPIN!!!"],
      joke: [["me", "What's that?"], ["you", "A sock sandwich! Yum!", { fx: "chomp" }]],
    },
    {
      id: "w-monster", place: "abc", folk: "wmon", name: "W monster", at: { s: 5, x: 84, y: 81, z: 1.3 }, takes: startsWith("w"), things: ["worm", "watch"], pics: ["🪱", "⌚"], max: 2,
      ask: "W! W! I want W things!", wait: "W! W! A W thing, please!", no: "That's not a W thing!",
      yum: ["W! One more, please!", "W! W! Wobble wobble!"], bub: ["WOBBLE!", "WOBBLE!!!"],
      joke: [["me", "What time is it?"], ["you", "It's WORM o'clock!", { fx: "wobble" }]],
    },
    // The other four places (their new characters, stars and clean-up are still to come: EXPLORE-PLAN.md)
    {
      id: "gull-food", place: "sands", folk: "seagull", at: { s: 1, x: 33, y: 40, z: 1.3 }, takes: KINDS.food, pics: ["🐟", "🍟", "🍕"], max: 2,
      ask: "Squawk! I'm hungry! Give me food! Mine! Mine!",
      wait: "Squawk! Food! Mine! Mine!",
      no: "Squawk! That's not food!",
      yum: ["Gulp! Mine!", "Gulp! Mine! Mine!", "Gulp! Wheee! Look at me fly!"],
      bub: ["GULP!", "MINE!", "WHEEE!"],
      after: ["Squawk! I'm full!", "Mine! Mine! Thank you!"],
    },    {
      id: "ride-kid", place: "sands", folk: "rider", at: { s: 0, x: 34, y: 30, z: 1.3 }, takes: KINDS.ride, pics: ["🚢", "🚗", "🚀", "🚌"], max: 1,
      ask: "I want to go for a ride! Can I have a car, or a boat, or a rocket?",
      wait: "I want to go for a ride!",
      no: "I can't ride that!",
      yum: ["Wheee! Vroom vroom!", "Zoom! Here I go!", "Whoosh! That was fun!"],
      bub: ["WHEEE!", "ZOOM!", "WHOOSH!"],
      after: ["That was so fun! Thank you!", "Vroom vroom!"],
    },    {
      id: "pet-kid", place: "vocab", folk: "petkid", at: { s: 0, x: 50, y: 32, z: 1.3 }, takes: KINDS.pet, pics: ["🐶", "🐱", "🐸", "🐴"], max: 3,
      ask: "I'm so lonely! Can I have a pet?",
      wait: "I'm still lonely! A pet, please!",
      no: "That's not a pet!",
      yum: ["A pet! Hello, friend!", "Another pet! Yay!", "Three pets! I'm not lonely now!"],
      bub: ["HELLO!", "YAY!", "HOORAY!"],
      after: ["I love my pets! Thank you!", "Look at my pets!"],
    },    {
      id: "baby-drink", place: "vocab", folk: "baby", at: { s: 2, x: 50, y: 34, z: 1.6 }, takes: KINDS.drink, pics: ["🥛", "🥤", "🧃"], max: 1,
      ask: "Waaah! Waaah! The baby is thirsty! Give the baby a drink!",
      wait: "Waaah! A drink, please!",
      no: "Waaah! Waaah! That's not a drink!",
      yum: ["Glug glug glug... burp! Zzz... zzz..."],
      bub: ["BURP!"],
      after: ["Shh! The baby is sleeping!", "Zzz... zzz..."],
    },    {
      id: "giant-big", place: "city", folk: "giant", at: { s: 1, x: 50, y: 40, z: 1.5 }, takes: KINDS.big, pics: ["🚌", "🐘", "🚢", "🐄"], max: 2,
      ask: "I'm a big giant! I want something BIG!",
      wait: "Something BIG, please!",
      no: "That's not big! I want something BIG!",
      yum: ["Big! Look! I can lift it!", "Big! Up, up, up!", "Big, big, big! I can juggle!"],
      bub: ["BIG!", "BIG!", "BIG BIG BIG!"],
      after: ["Thank you! I'm a strong giant!", "Big! Big! Big!"],
    },    {
      id: "fairy-little", place: "city", folk: "fairy", at: { s: 3, x: 38, y: 88, z: 1.25 }, takes: KINDS.little, pics: ["🐜", "🐝", "🥚", "🔑"], max: 2,
      ask: "I'm a little fairy! I want something LITTLE!",
      wait: "Something LITTLE, please!",
      no: "That's too big! I want something LITTLE!",
      yum: ["Little! In my basket!", "Little! Look, I can fly!", "Little, little, little! Wheee!"],
      bub: ["LITTLE!", "FLY!", "WHEEE!"],
      after: ["Thank you for the little things!", "Little! Little!"],
    },    {
      id: "pig-food", place: "farm", folk: "piggy", at: { s: 2, x: 50, y: 74, z: 1.6 }, takes: KINDS.food, pics: ["🍎", "🍐", "🥚", "🍉"], max: 2,
      ask: "Oink oink! I'm hungry! Give me some food!",
      wait: "Oink! Food, please!",
      no: "Oink! I can't eat that!",
      yum: ["Oink! Yum! Messy!", "Oink oink! Yum yum! So messy!", "Oink! Yum! Mud time! SPLOSH!"],
      bub: ["YUM!", "YUM YUM!", "SPLOSH!"],
      after: ["Oink! Thank you!", "Oink oink! I love mud!"],
    },    {
      id: "scarecrow-wear", place: "farm", folk: "scarecrow", at: { s: 0, x: 50, y: 74, z: 1.8 }, takes: KINDS.wear, pics: ["🎩", "🧥", "🧦", "👟"], max: 3,
      ask: "The crows aren't scared of me! I need something to wear!",
      wait: "Something to wear, please!",
      no: "I can't wear that!",
      yum: ["Ooh! I look scary!", "Ooh! I look very scary!", "Boo! Go away, crows!"],
      bub: ["OOH!", "SCARY!", "BOO!"],
      after: ["Boo! Thank you!", "The crows are scared of me now!"],
    },    {
      id: "cold-hat", place: "vocab", folk: "coldman", at: { s: 3, x: 50, y: 88, z: 1.5 }, takes: KINDS.wear, pics: ["🎩", "🧥", "🧦", "👟"], max: 3,
      ask: "Brrr! I'm so cold! I want something to wear!",
      wait: "Brrr! Something to wear, please!",
      no: "No! I can't wear that!",
      yum: ["Ooh! One more, please!", "Ooh! Still cold! One more!", "Ahh! Nice and warm!"],
      bub: ["OOH!", "HA HA!", "WARM!"],
      after: ["My head is so warm! Thank you!", "Look at all my hats!"],
    },  ];
  // 🔎 Things lying about in ABC Town (2026-12-30, your idea): two in every area; tap one and it goes in your backpack.
  // Each is wanted by a letter monster in ANOTHER area (`things` above), so you explore the town. [word, picture, x, y, size]
  const AREAS = ["park", "market", "playground", "funfair", "town square", "woods"];
  const THINGS = [
    [["sandwich", "🥪", 67, 38, 1], ["worm", "🪱", 95, 47, 0.9]],
    [["pumpkin", "🎃", 34.5, 37, 1.25], ["banana", "🍌", 11, 82, 1]],
    [["ball", "⚽", 48, 36, 1], ["sock", "🧦", 10, 81, 1]],
    [["hat", "🎩", 43, 37, 1.05], ["kite", "🪁", 58, 41, 1.2]],
    [["key", "🔑", 39, 50, 0.95], ["watch", "⌚", 60, 47, 0.95]],
    [["honey", "🍯", 39, 47, 1], ["pear", "🍐", 60, 47, 1]],
  ];
  const areaOf = (w) => THINGS.findIndex((a) => a.some((t) => t[0] === w));
  const BLANKS = 1; // empty sticker spaces after the real ones: more friends to help one day
  QUESTS.forEach((q) => { if (q.s == null) q.s = q.at.s; q.name = q.name || q.folk; q.joke = q.joke || JOKES[q.id] || [["you", q.after ? q.after[0] : "Thank you!"]]; });

  const load = () => { const v = C().storage.get(KEY, {}); return v && typeof v === "object" ? v : {}; };
  const state = (q) => load()[q.id];
  const setState = (q, st) => { const v = load(); v[q.id] = st; C().storage.set(KEY, v); };
  const done = (q) => state(q) === "done"; // (for good: they stay changed)
  const art = (id) => (TF.FOLK[id] ? TF.FOLK[id].art() : "");
  const red = (w) => { const u = String(w).toUpperCase(); return /^[A-Z][AEIOU][A-Z]$/.test(u) ? `${u[0]}<b class="vw">${u[1]}</b>${u[2]}` : u; };
  const UP = (w) => String(w).toUpperCase();
  let api = null; // the town's helpers (bubble, burst, hud…), from the last place built
  // What each has been given, for good: wwe.explore.gifts = { id: [[word, picture]…] }.
  // (Someone helped before this was saved: they get the things in their thought cloud.)
  function gifts(q) {
    const all = C().storage.get(GIFTS, {}), g = all && Array.isArray(all[q.id]) ? all[q.id] : [];
    if (g.length || !done(q)) return g;
    return q.pics.slice(0, q.max).map((p, k) => [q.things ? q.things[k] : q.where ? (q.where.find((x) => x[1] === p) || [""])[0] : "", p]);
  }
  function addGift(q, w, pic) { const all = C().storage.get(GIFTS, {}) || {}; all[q.id] = [...gifts(q), [w, pic]]; C().storage.set(GIFTS, all); }
  const given = (q, w) => gifts(q).some((g) => g[0] === w);
  // The pictures in the thought cloud: in ABC Town, only the things they haven't had yet
  const wants = (q) => { const p = q.things ? q.pics.filter((_, k) => !given(q, q.things[k])) : q.pics; return p.length ? p : q.pics; };
  const ok = (q, w) => (typeof q.takes === "function" ? q.takes(w) : q.takes.includes(w));

  // ---------- 🎒 The backpack ----------
  // Nothing is ever used up. Each thing remembers the place it's from ([word, picture, place id]), and each place has
  // its own tab; the same word can be in two (the hat from ABC Town and the one made at the Lake).
  const raw = () => { const v = C().storage.get(PACK, []); return Array.isArray(v) ? v.filter((x) => Array.isArray(x) && x[0]) : []; };
  const savePack = (v) => C().storage.set(PACK, v);
  // Where a thing from an old save (no place) came from: the first place that has it
  function homeOf(w) {
    if (areaOf(w) >= 0) return "abc";
    const WM = window.WordMachines;
    if (WM && WM.MACHINES.some((m) => [...w].length === 3 && m.dials.every((d, k) => d.includes(w[k])))) return "lake";
    if (((window.WORD_LISTS || []).find((l) => l.id === "vocab") || { items: [] }).items.some((i) => i.text === w)) return "vocab";
    if (window.BlockMachines && window.BlockMachines.MACHINES.some((m) => w in m.pics)) return "sands";
    return /^(cape|cane|mane|kite|pine|twine|hope|note|cube|tube|cute|huge|kit|twin|not)$/.test(w) ? "sands" : "farm";
  }
  const pack = () => raw().map(([w, p, pl]) => [w, p, X.PLACES[pl] ? pl : homeOf(w)]);
  const has = (w, pl) => pack().some((x) => x[0] === w && (!pl || x[2] === pl));
  function add(w, pic, pl) { if (has(w, pl)) return false; const v = pack(); v.push([w, pic, pl]); savePack(v); return true; }
  const fits = (q) => pack().filter((x) => ok(q, x[0]) && !given(q, x[0])); // things in it that they'd take
  // An old save carrying the pirate's map from before the backpack: it goes in the backpack.
  (function migrate() { try { const v = load(); if (v["pirate-map"] === "got") { v["pirate-map"] = "ask"; C().storage.set(KEY, v); add("map", "🗺️", "lake"); } } catch (e) { /* storage not ready */ } })();

  function bagBtn() { return api && api.root ? api.root.querySelector(".bp-btn") : null; }
  function bump(sel = ".bp-btn") { const b = api && api.root.querySelector(sel); if (b) { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); } }

  // Something flies between two elements
  function fly(pic, from, to, done2) {
    const a = api, s = from.getBoundingClientRect(), t = to.getBoundingClientRect();
    const f = document.createElement("span"); f.className = "ex-fly"; f.style.zIndex = 996; f.textContent = pic;
    f.style.left = `${s.left + s.width / 2}px`; f.style.top = `${s.top + s.height / 2}px`;
    a.root.appendChild(f);
    const dx = t.left + t.width / 2 - (s.left + s.width / 2), dy = t.top + t.height * 0.45 - (s.top + s.height / 2);
    f.animate([{ transform: "translate(-50%,-50%) scale(1)" }, { transform: `translate(calc(-50% + ${dx / 2}px), calc(-50% + ${dy / 2 - 110}px)) scale(2.2)`, offset: 0.5 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.9)` }], { duration: 800, easing: "ease-in-out", fill: "forwards" }).onfinish = () => { f.remove(); if (done2) done2(); };
  }

  let placeId = "";
  const inTown = () => placeId === "abc";
  // Open the backpack, at the tab of the place you're in. With `q`: they want something, so tapping a thing hands it over:
  // pick(word, picture), or pick(null) if it's closed.
  function openPack(q, pick) {
    const root = document.getElementById("explore");
    if (!root || root.querySelector(".bp")) return;
    const items = pack(), good = q ? fits(q) : [];
    let tab = X.PLACES[placeId] ? placeId : "abc";
    const box = document.createElement("div"); box.className = "bp" + (q ? " give" : "");
    box.innerHTML = `<div class="bp-wrap"><div class="bp-tabs">${Object.values(X.PLACES).map((pl) => { const n = items.filter((x) => x[2] === pl.id).length;
      return `<button class="bp-tab${n ? "" : " none"}" data-p="${pl.id}" aria-label="${pl.name}">${X.svg(pl.map.show[0])}${n ? `<b>${n}</b>` : ""}</button>`; }).join("")}</div>
      <div class="bp-page">
      ${q ? `<div class="bp-who"><span class="bp-face">${art(q.folk)}</span><span class="bp-wants">${wants(q).map((p) => `<i>${p}</i>`).join("")}<b>?</b></span></div>` : ""}
      <div class="bp-head"></div><div class="bp-body"></div>
      <button class="qx-x" aria-label="close">✕</button></div></div>`;
    const shut = (...a) => { box.remove(); if (pick) pick(...a); };
    function show(id) {
      tab = id;
      const list = items.filter((x) => x[2] === id);
      box.querySelectorAll(".bp-tab").forEach((t) => {
        t.classList.toggle("on", t.dataset.p === id);
        // nothing right on this page, but there is on that one: its tab waves
        t.classList.toggle("wave", !!q && !good.some((x) => x[2] === id) && good.some((x) => x[2] === t.dataset.p));
      });
      box.querySelector(".bp-head").textContent = X.PLACES[id].name;
      box.querySelector(".bp-body").innerHTML = list.length ? `<div class="bp-grid">${list.map(([w, p]) => `<button class="bp-it${q && given(q, w) ? " had" : ""}" data-w="${w}"><span class="bp-pic">${p}</span><span class="bp-word"${w.length > 5 ? ` style="font-size:calc(min(4vw,4.6vh,30px) * ${(5 / w.length).toFixed(2)});letter-spacing:0"` : ""}>${red(w)}</span></button>`).join("")}</div>` :
        `<div class="bp-empty"><span>🎒</span></div>`;
      box.querySelectorAll(".bp-it").forEach((b) => b.addEventListener("click", () => {
        const w = b.dataset.w, p = list.find((x) => x[0] === w)[1];
        const hop = () => { b.classList.remove("hop"); void b.offsetWidth; b.classList.add("hop"); };
        if (!q) { C().say(w); return hop(); }
        if (given(q, w)) { C().say(`I already have ${an(w)}!`, { pitch: q.pitch || 0.9 }); return hop(); }
        shut(w, p);
      }));
    }
    box.addEventListener("click", (e) => {
      e.stopPropagation();
      const t = e.target.closest(".bp-tab");
      if (t) { show(t.dataset.p); C().sfx.tone(620, 0.06, "triangle", 0.07); C().say(X.PLACES[t.dataset.p].name.toLowerCase()); return; }
      if (e.target === box || e.target.closest(".qx-x")) shut(null);
    });
    show(tab);
    root.appendChild(box);
    if (!items.length) C().say(inTown() ? "Your backpack is empty! Look around the town for things!" : "Your backpack is empty! Make things in the word machines!");
    else if (!q) C().say("My backpack!");
  }
  const an = (w) => (/s$/.test(w) && !/^(bus|dress)$/.test(w) ? w : /^(ham|jam|honey|corn|milk|hair|red|wet|hot|ran|up)$/.test(w) ? w : `${/^[aeio]|^umb|^up/.test(w) ? "an" : "a"} ${w}`);

  // ---------- In town ----------
  function think(el, q) {
    el.querySelectorAll(":scope > .qx-think").forEach((t) => t.remove());
    clearInterval(el._qcyc);
    if (done(q)) return;
    const pics = wants(q), star = X.PLACES[q.place].questStars && api && !api.hasStar(q.s);
    const t = document.createElement("span"); t.className = `qx-think${q.at && q.at.x > 78 ? " toleft" : ""}`; // (by the right edge: the cloud goes to the left, clear of the arrow)
    t.innerHTML = `<i class="d1"></i><i class="d2"></i><span class="qx-pic">${pics[0]}</span><b>?</b>${star ? `<u>🌟</u>` : ""}`;
    el.appendChild(t);
    if (pics.length > 1) { // show every kind of thing they'd take, one after another
      let k = 0;
      el._qcyc = setInterval(() => { if (!t.isConnected) return clearInterval(el._qcyc); t.querySelector(".qx-pic").textContent = pics[++k % pics.length]; }, 1300);
    }
  }
  // Where to look next: the first thing on their list you haven't got and they haven't had
  function hintOf(q) {
    if (q.things) {
      const w = q.things.find((t) => !given(q, t)), i = areaOf(w);
      return { w, pic: q.pics[q.things.indexOf(w)], s: i, line: `Look in the ${AREAS[i]}!` };
    }
    const h = (q.where || []).find(([w]) => !given(q, w) && !has(w));
    return h ? { w: h[0], pic: h[1], s: h[2], mid: h[3], line: `Make ${h[4] || an(h[0])}!` } : null;
  }
  // The words people have asked for that you haven't got yet, one each (the word machine that makes it gets a flag)
  const wanted = (mid) => QUESTS.filter((q) => q.where && state(q) === "ask" && !fits(q).length).map((q) => [q, hintOf(q)]).filter(([, h]) => h && h.mid === mid)
    .map(([q, h]) => ({ word: h.w, a: h.line.replace(/^Make |!$/g, ""), flag: h.pic, folk: q.name }));
  function flagMachines(world) {
    world.querySelectorAll(".qx-flag").forEach((f) => f.remove());
    ((window.WordMachines || {}).MACHINES || []).forEach((m) => {
      const w = wanted(m.id)[0], el = world.querySelector(`.dm-${m.id}`);
      if (w && el) { const f = document.createElement("span"); f.className = "qx-flag"; f.textContent = w.flag; el.appendChild(f); }
    });
  }
  // That area flashes on the little map
  function flash(i) {
    const b = api.root.querySelectorAll(".ex-map button")[i];
    if (b) { b.classList.remove("bp-look"); void b.offsetWidth; b.classList.add("bp-look"); }
  }
  const CASTLE = `<svg viewBox="0 0 100 100"><g stroke="#333" stroke-width="3" stroke-linejoin="round"><path d="M10 96V34H20V42H30V34H40V42H60V34H70V42H80V34H90V96Z" fill="#cfd8dc"/><path d="M40 96V72Q50 58 60 72V96Z" fill="#6d4c41"/><path d="M50 34V8" /><path d="M50 8L72 15L50 22Z" fill="#ab47bc"/></g></svg>`;
  const HONEY = `<svg viewBox="0 0 100 60"><path d="M6 6H94V24Q90 44 82 24Q74 20 70 36Q64 58 56 34Q48 20 42 30Q36 48 28 26Q18 20 14 30Q6 40 6 20Z" fill="#ffb300" stroke="#e65100" stroke-width="3" opacity=".92"/></svg>`;
  // How each helper looks with what they've been given (in town, and big in the talk). data-st: 0, 1, 2; 3 = done.
  function look(el, q) {
    const g = gifts(q), n = g.length, end = done(q) || n >= q.max, got = g.map((x) => x[1]);
    el.dataset.st = end ? 3 : n;
    const box = (cls, inner) => { let b = el.querySelector(`.${cls}`); if (!b) { b = document.createElement("span"); b.className = cls; el.querySelector(inner ? ".fo-in" : ".fo-face").appendChild(b); } return b; };
    // things on their head and in their hand: the one asked for goes in its own place, anything else where there's room
    const on = (cls, w) => { const x = g.find((y) => y[0] === w) || g.find((y) => !(q.things || []).includes(y[0])); box(cls).innerHTML = x ? `<i>${x[1]}</i>` : ""; };
    if (q.folk === "coldman") box("bp-hats").innerHTML = got.map((p, k) => `<i style="--k:${k}">${p}</i>`).join("");
    if (q.folk === "lakeyeti") box("on-head").innerHTML = got.map((p) => `<i>${p}</i>`).join("");
    if (q.folk === "bmon") { on("on-head", "banana"); on("on-under", "ball"); }
    if (q.folk === "hmon") { on("on-head", "hat"); box("on-honey").innerHTML = end ? HONEY : ""; }
    if (q.folk === "kmon") { on("on-kite", "kite"); on("on-hand", "key"); box("on-castle").innerHTML = end ? CASTLE : ""; }
    if (q.folk === "pmon") { on("on-head", "pumpkin"); on("on-hand", "pear"); }
    if (q.folk === "smon") { on("on-hand", "sock"); on("on-snack", "sandwich"); }
    if (q.folk === "wmon") { on("on-head", "worm"); on("on-watch", "watch"); }
    if (q.folk === "pirate") box("qx-hold").textContent = got[0] || "";
    if (q.folk === "petkid") box("bp-pets").innerHTML = got.map((p, k) => `<i style="--k:${k}">${p}</i>`).join("");
    if (q.folk === "rider") box("bp-ride").innerHTML = got.length ? `<i>${got[got.length - 1]}</i>` : "";
    if (q.folk === "giant") box("bp-lift").innerHTML = got.map((p, k) => `<i style="--k:${k};--n:${got.length}">${p}</i>`).join("");
    if (q.folk === "fairy") box("bp-basket", true).innerHTML = `<b></b>${got.map((p) => `<i>${p}</i>`).join("")}`;
    if (q.folk === "scarecrow") {
      const head = got.filter((p) => ["🎩", "🧢"].includes(p.replace(/\uFE0F/g, "")));
      box("bp-whead").innerHTML = head.map((p, k) => `<i style="--k:${k}">${p}</i>`).join("");
      box("bp-wbody").innerHTML = got.filter((p) => !head.includes(p)).map((p, k) => `<i style="--k:${k}">${p}</i>`).join("");
      box("bp-crows").innerHTML = end ? "" : "<i>🐦‍⬛</i><i>🐦‍⬛</i>";
    }
    if (q.folk === "baby") { el.querySelector(".bp-cry").style.display = end ? "none" : ""; el.querySelector(".bp-zz").style.display = end ? "" : "none"; box("bp-zzz").textContent = end ? "💤" : ""; }
  }
  const CHEST = (open) => `<svg viewBox="0 -24 100 114" aria-hidden="true" style="overflow:visible"><g stroke="#333" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    ${open ? `<g stroke="none"><circle cx="34" cy="40" r="8" fill="#ffd23f"/><circle cx="50" cy="35" r="9" fill="#ffc400"/><circle cx="66" cy="40" r="8" fill="#ffd23f"/><path d="M44 30l6-12 6 12z" fill="#e91e63"/></g>
      <g transform="rotate(-38 12 46)"><path d="M12 46Q12 16 50 16Q88 16 88 46Z" fill="#a0522d"/><path d="M12 46Q12 16 50 16Q88 16 88 46" fill="none" stroke="#ffc400" stroke-width="5"/></g>` :
      `<path d="M12 46Q12 16 50 16Q88 16 88 46Z" fill="#a0522d"/><path d="M12 46Q12 16 50 16Q88 16 88 46" fill="none" stroke="#ffc400" stroke-width="5"/>`}
    <rect x="12" y="44" width="76" height="40" rx="6" fill="#8b4513"/><path d="M12 56H88" stroke="#ffc400" stroke-width="5"/>
    <rect x="43" y="50" width="14" height="16" rx="3" fill="#ffc400"/><circle cx="50" cy="57" r="2.5" fill="#333" stroke="none"/>
    ${X.H.eyes(30, 72, 6, 70, 71, 7)}</g></svg>`;
  function chest(q) {
    const c = q.chest, el = document.createElement("button");
    el.className = "fo cr still qx-chest"; el.setAttribute("aria-label", "treasure");
    el.style.setProperty("--fk", 1.25);
    el.innerHTML = `<span class="fo-face"><span class="fo-in">${CHEST(false)}</span></span>`;
    let n = 0;
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = !el.classList.contains("open");
      el.classList.toggle("open", open);
      el.querySelector(".fo-in").innerHTML = CHEST(open);
      if (open) {
        const a = api;
        C().say(["Treasure!", "Gold!", "Treasure! Yo ho ho!"][n++ % 3]);
        a.bubble(el, "TREASURE!"); a.burst(el, "🪙", 5); a.act(el, 700);
        [523, 659, 784, 1047].forEach((f, j) => C().sfx.tone(f, 0.1, "triangle", 0.09, j * 0.08));
      } else C().sfx.tone(180, 0.1, "square", 0.05);
    });
    api.place(el, c.s, c.x, c.y);
    return el;
  }
  // The new folk stand in their places (the pirate is already in PLACES.lake.folks)
  QUESTS.forEach((q) => { const P = X.PLACES[q.place]; if (q.at && P && !(P.folks || []).some((f) => f.id === q.folk)) (P.folks = P.folks || []).push({ id: q.folk, ...q.at }); });

  X.hooks.town.push((P, world, a) => {
    api = a; placeId = P.id;
    QUESTS.filter((q) => q.place === P.id).forEach((q) => {
      if (P.questStars && done(q)) a.giveStar(q.s); // (helped before stars came from quests)
      const el = world.querySelector(`.fo-${q.folk}`);
      if (!el) return;
      el.classList.add("bp-folk");
      look(el, q); think(el, q);
      if (q.chest && done(q)) chest(q);
    });
    flagMachines(world);
    if (P.id === "abc") THINGS.forEach((list, i) => list.forEach((t) => lay(i, t)));
  });
  // 🌟 on the little map: there's still a star to win there
  X.hooks.map.push((P, m, a) => {
    if (!P.questStars) return;
    const cells = m.querySelectorAll("button");
    P.screens.forEach((s, i) => { if (!a.hasStar(i) && cells[i]) cells[i].insertAdjacentHTML("beforeend", `<i class="qx-todo">🌟</i>`); });
  });

  // 🔎 One thing lying in town, till it's in your backpack
  function lay(i, [w, pic, x, y, k]) {
    if (has(w, "abc")) return;
    const a = api, el = document.createElement("button");
    el.className = "ex-spot ready bp-thing"; el.dataset.w = w; el.setAttribute("aria-label", w); el.style.setProperty("--k", k);
    el.innerHTML = `<span class="sp">${pic}</span>`;
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      if (el.disabled) return;
      el.disabled = true;
      add(w, pic, "abc");
      a.bubble(el, `${UP(w)}!`);
      C().say(`${w}! ${w[0].toUpperCase()} for ${w}!`);
      [660, 880, 1320].forEach((f, j) => C().sfx.tone(f, 0.08, "triangle", 0.08, j * 0.08));
      el.classList.remove("ready"); el.classList.add("got");
      a.flyTo(el, pic, ".bp-btn");
      setTimeout(() => { a.hud(); bump(); }, 800);
      setTimeout(() => el.remove(), 1500);
    });
    a.place(el, i, x, y);
  }

  // 🎒 The backpack button and the sticker book, in the HUD
  X.hooks.hud.push((P, h, a) => {
    api = a;
    const b = document.createElement("button"); b.className = "bp-btn"; b.setAttribute("aria-label", "backpack");
    const n = pack().length;
    b.innerHTML = `🎒${n ? `<b>${n}</b>` : ""}`;
    b.addEventListener("click", (e) => { e.stopPropagation(); openPack(); });
    h.appendChild(b);
    if (QUESTS.some(done)) {
      const k = document.createElement("button"); k.className = "qx-book"; k.setAttribute("aria-label", "Friends I helped"); k.textContent = "📒";
      k.addEventListener("click", (e) => { e.stopPropagation(); book(); });
      h.appendChild(k);
    }
  });

  X.hooks.folkTap.push((P, id, el, a) => {
    api = a;
    const q = QUESTS.find((x) => x.place === P.id && x.folk === id);
    if (!q) return false;
    talk(q, el);
    return true;
  });

  // ---------- 💬 The talk (2026-12-31, your idea: like an RPG) ----------
  // Only quest givers get it: the town dims, your character slides in big on the left, they slide in on the right, and
  // they take turns in big speech bubbles. A big ▶ (or a tap anywhere) goes on when the child is ready; tapping a bubble
  // says it again. Your character's lines are always the same few, so children learn them. What they're given changes
  // them right here, big. Once they're helped, a tap is a quick joke. Everything is saved as it happens, so ✕ is always safe.
  function talk(q, el) {
    const a = api, root = document.getElementById("explore");
    if (!root || root.querySelector(".qt") || root.querySelector(".bp")) return;
    const box = document.createElement("div"); box.className = "qt";
    box.innerHTML = `<div class="qt-bub me"><span class="qt-t"></span></div><div class="qt-bub you"><span class="qt-p"></span><span class="qt-t"></span></div>
      <div class="qt-me"></div><div class="qt-you"><div class="fo bp-folk fo-${q.folk}"><span class="fo-face"><span class="fo-in">${art(q.folk)}</span></span></div></div>
      <button class="qt-go" aria-label="next">▶</button><button class="qx-x" aria-label="close">✕</button>`;
    const $ = (s) => box.querySelector(s), meBox = $(".qt-me"), youBox = $(".qt-you"), big = $(".qt-you .fo"), go = $(".qt-go");
    const me = window.Mascot ? window.Mascot.el("min(34vw,46vh)") : document.createElement("span");
    meBox.appendChild(me);
    const mood = (m, ms = 1400) => { if (!window.Mascot) return; window.Mascot.mood(me, m); later(() => window.Mascot.mood(me, null), ms); };
    look(big, q);
    let gone = false, next = null, won = false;
    const later = (f, ms) => setTimeout(() => { if (!gone && box.isConnected) f(); }, ms);
    const pause = (ms) => new Promise((r) => later(r, ms));
    function close(after) {
      if (gone) return;
      gone = true; box.remove();
      if (!el.isConnected) return;
      look(el, q); think(el, q); flagMachines(el.parentElement); a.hud();
      if (won) {
        if (q.chest) { a.burst(el, "💥", 3); C().sfx.sweep(200, 700, 0.4, "square", 0.05); chest(q).classList.add("qx-up"); }
        if (X.PLACES[q.place].questStars) a.awardStar(q.s, el);
        setTimeout(() => bump(".qx-book"), 1700);
      }
      if (after) after();
    }
    // One line in a bubble; the promise ends when the child goes on (or after `auto` ms)
    function line(who, text, o = {}) {
      return new Promise((res) => {
        const mine = who === "me", b = $(mine ? ".qt-bub.me" : ".qt-bub.you"), other = $(mine ? ".qt-bub.you" : ".qt-bub.me"), ch = mine ? meBox : youBox;
        b.querySelector(".qt-t").textContent = text;
        if (!mine) b.querySelector(".qt-p").innerHTML = (o.pics || []).slice(0, 4).map((p) => `<i>${p}</i>`).join("");
        const speak = () => C().say(text.replace(/\.\.\./g, ", "), { pitch: mine ? 1.3 : q.pitch || 0.9 });
        b.onclick = (e) => { e.stopPropagation(); speak(); };
        b.classList.remove("on", "pop"); void b.offsetWidth; b.classList.add("on", "pop"); b.classList.remove("dim"); other.classList.add("dim");
        ch.classList.add("in"); ch.classList.remove("talk"); void ch.offsetWidth; ch.classList.add("talk");
        C().sfx.tone(mine ? 620 : 420, 0.06, "triangle", 0.07);
        speak();
        if (o.fx) later(() => FX[o.fx](big, me, box, q, a), 500);
        go.classList.remove("on");
        const end = () => { next = null; go.classList.remove("on"); res(); };
        if (o.auto) return later(end, o.auto);
        later(() => { next = end; go.classList.add("on"); }, o.wait || 700);
      });
    }
    box.addEventListener("click", (e) => { e.stopPropagation(); if (e.target.closest(".qx-x")) return close(); if (next) next(); });
    const choose = () => new Promise((r) => openPack(q, (w, p) => r(w && [w, p])));

    async function run() {
      if (done(q)) { // 😄 already helped: a quick joke
        youBox.classList.add("in");
        for (const [who, text, o] of q.joke) await line(who, text, { ...o, wait: o && o.fx ? 1900 : 700 });
        return close();
      }
      if (state(q) !== "ask") {
        await line("me", "Hello! What's wrong?");
        setState(q, "ask");
        await line("you", q.ask, { pics: wants(q) });
      } else await line("you", q.wait, { pics: wants(q) });
      while (!done(q)) {
        if (!fits(q).length) { // nothing right in the backpack: where to look
          const h = hintOf(q);
          if (h) await line("you", h.line, { pics: [h.pic] });
          await line("me", "OK!", { auto: 1000 });
          return close(() => { if (h) flash(h.s); });
        }
        const it = await choose();
        if (!it) return close();
        const [w, pic] = it;
        await line("me", "Here you are!", { auto: 1000 });
        await new Promise((r) => fly(pic, meBox, big, r));
        if (gone) return;
        if (!ok(q, w)) {
          big.classList.remove("bp-cry"); void big.offsetWidth; big.classList.add("bp-cry");
          a.burst(big, "💧", 3);
          [400, 330, 260].forEach((f, j) => C().sfx.tone(f, 0.16, "sawtooth", 0.05, j * 0.18));
          fly(pic, big, meBox);
          await line("you", q.no, { pics: wants(q) });
          continue;
        }
        addGift(q, w, pic);
        const n = gifts(q).length, last = n >= q.max;
        if (last) { setState(q, "done"); won = true; }
        look(big, q); react(q, big, last ? 3 : n, a);
        big.classList.remove("bp-yum"); void big.offsetWidth; big.classList.add("bp-yum");
        await line("you", last ? q.yum[q.yum.length - 1] : q.yum[n - 1], { wait: 1500 });
      }
      C().sfx.fanfare(); a.burst(big, "❤️", 4);
      await line("you", "Thank you!");
      mood("cheer", 2600);
      await line("me", "You're welcome!");
      if (X.PLACES[q.place].questStars && !a.hasStar(q.s)) {
        const st = document.createElement("div"); st.className = "qt-star"; st.textContent = "🌟"; box.appendChild(st);
        [784, 988, 1175, 1568].forEach((f, j) => C().sfx.tone(f, 0.12, "triangle", 0.1, j * 0.09));
        await pause(1200);
      }
      close();
    }
    root.appendChild(box);
    void box.offsetWidth; meBox.classList.add("in");
    run().catch((e) => { console.error("talk:", e); close(); });
  }

  // What the jokes do (big: them, me: your character)
  const kick = (el, cls, ms) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms); };
  const sad = (me, ms = 1300) => { if (window.Mascot) { window.Mascot.mood(me, "sad"); setTimeout(() => window.Mascot.mood(me, null), ms); } };
  const FX = {
    shake: (big) => { kick(big, "fx-shake", 900); [180, 220, 180, 220].forEach((f, j) => C().sfx.tone(f, 0.09, "square", 0.05, j * 0.1)); },
    jump: (big) => { kick(big, "fx-jump", 900); C().sfx.sweep(300, 900, 0.3, "square", 0.05); },
    spin: (big) => { kick(big, "fx-spin", 1000); C().sfx.sweep(300, 900, 0.8, "sine", 0.07); },
    zoom: (big) => { kick(big, "bp-zoom", 2200); C().sfx.sweep(150, 900, 0.9, "sawtooth", 0.05); },
    wobble: (big, me, box, q, a) => { kick(big, "bp-wob", 2000); a.burst(big, "⌚", 3); [300, 360, 300, 360].forEach((f, j) => C().sfx.sweep(f, f * 1.3, 0.15, "sine", 0.07, j * 0.18)); },
    buzz: (big, me, box, q, a) => { kick(big, "fx-buzz", 2400); [0, 1, 2, 3, 4, 5].forEach((j) => C().sfx.tone(j % 2 ? 190 : 210, 0.3, "sawtooth", 0.05, j * 0.28)); a.burst(big, "🐝", 3); },
    chomp: (big, me, box, q, a) => { kick(big, "bp-chew", 1500); a.burst(big, "🧦", 3); [240, 180, 240, 180].forEach((f, j) => C().sfx.tone(f, 0.08, "square", 0.06, j * 0.2)); },
    burp: (big, me, box, q, a) => { kick(big, "fx-shake", 900); a.burst(big, "💨", 4); C().sfx.sweep(160, 60, 0.7, "sawtooth", 0.12); sad(me); },
    squirt: (big, me, box, q, a) => { [0, 1, 2, 3, 4].forEach((j) => setTimeout(() => { if (box.isConnected) fly("💦", big, me); }, j * 130)); C().sfx.sweep(900, 300, 0.7, "sine", 0.08); setTimeout(() => { sad(me); kick(me, "fx-shake", 900); }, 800); },
    blow: (big, me, box) => { kick(big, "fx-shake", 900); C().sfx.sweep(90, 200, 0.9, "sawtooth", 0.1); kick(me, "fx-away", 1800); },
    // the hat falls down with his hair
    hatdrop: (big) => { big.dataset.st = 0; big.classList.add("fx-drop"); C().sfx.sweep(700, 150, 0.4, "square", 0.05); setTimeout(() => { big.dataset.st = 3; big.classList.remove("fx-drop"); }, 1500); },
    // one roll, and he's muddy again (till the next splash)
    mud: (big, me, box, q, a) => { setTimeout(() => { big.dataset.st = 0; kick(big, "fx-spin", 1000); a.burst(big, "🟤", 6); C().sfx.sweep(300, 80, 0.5, "sawtooth", 0.08); sad(me); }, 500); },
    monkey: (big, me, box) => {
      const m = document.createElement("div"); m.className = "fx-monkey"; m.innerHTML = window.Cast ? window.Cast.monkey() : "🐒"; box.appendChild(m);
      [500, 700, 500, 800].forEach((f, j) => C().sfx.tone(f, 0.09, "square", 0.05, j * 0.12));
    },
    run: (big, me, box, q, a) => { kick(big, "fx-shake", 500); a.burst(big, "💧", 3); setTimeout(() => { big.classList.add("fx-run"); C().sfx.sweep(300, 1100, 0.6, "square", 0.05); C().sfx.sweep(700, 150, 1, "sine", 0.06, 0.9); }, 650); },
  };
  // Their reaction to a right gift (n = 3: the last one)
  function react(q, el, n, a) {
    const last = n >= 3, f = q.folk, again = (c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
    if (f === "thinman") { a.burst(el, last ? "💨" : "😋", 3); [300, 240].forEach((x, j) => C().sfx.tone(x, 0.08, "square", 0.06, j * 0.14)); if (last) C().sfx.sweep(160, 60, 0.7, "sawtooth", 0.1, 0.8); }
    else if (f === "lakeyeti") { a.burst(el, "✨", 5); C().sfx.sweep(300, 1200, 0.5, "triangle", 0.08); }
    else if (f === "muddypup") { a.burst(el, "🫧", 6); [500, 700, 600, 900].forEach((x, j) => C().sfx.sweep(x, x * 1.6, 0.12, "sine", 0.07, j * 0.14)); }
    else if (f === "pirate") {
      a.burst(el, "🪙", 6); C().sfx.sweep(200, 700, 0.4, "square", 0.05);
      const c = document.createElement("div"); c.className = "qt-chest"; c.innerHTML = CHEST(true); el.appendChild(c);
    }
    else if (f === "seagull") { a.burst(el, last ? "🪶" : "😋", 3); C().sfx.sweep(500, 200, 0.2, "square", 0.05); if (last) again("bp-fly"); }
    else if (f === "rider") { again("bp-zoom"); C().sfx.sweep(150, 900, 0.9, "sawtooth", 0.05); a.burst(el, "💨", 3); }
    else if (f === "petkid") { a.burst(el, "💕", 3); [660, 880, 990].forEach((x, j) => C().sfx.tone(x, 0.1, "triangle", 0.08, j * 0.1)); }
    else if (f === "bmon") { el.style.setProperty("--hop", last ? "-45%" : "-25%"); again("bp-bounce"); [300, 450, 600].slice(0, n).forEach((x, j) => C().sfx.sweep(x, x * 2, 0.25, "sine", 0.08, j * 0.45)); }
    else if (f === "pmon") { C().sfx.sweep(200, 420 + n * 120, 0.4, "triangle", 0.07); if (last) { again("bp-pop"); setTimeout(() => { if (el.isConnected) { a.burst(el, "🎉", 6); C().sfx.tone(90, 0.2, "square", 0.12); } }, 700); } }
    else if (f === "hmon") { a.burst(el, "😂", 2 + n); [500, 620, 500, 620, 500, 620].slice(0, n * 2).forEach((x, j) => C().sfx.tone(x, 0.09, "square", 0.05, j * 0.14)); }
    else if (f === "kmon") { a.burst(el, last ? "🪁" : "👑", 3); if (last) { again("fx-jump"); C().sfx.sweep(300, 1200, 1.2, "triangle", 0.07); } else C().sfx.sweep(200, 500, 0.2, "square", 0.05); }
    else if (f === "smon") { a.burst(el, "🌀", 3); el.style.setProperty("--turns", `${n * 360}deg`); again("bp-spin"); C().sfx.sweep(300, 900, 0.9, "sine", 0.08); }
    else if (f === "wmon") { a.burst(el, last ? "🎉" : "👋", 3); again("bp-wob"); [300, 360, 300, 360, 300].forEach((x, j) => C().sfx.sweep(x, x * 1.3, 0.15, "sine", 0.07, j * 0.18)); }
    else if (f === "giant") { a.burst(el, "💪", 2); [110, 90].forEach((x, j) => C().sfx.tone(x, 0.2, "square", 0.08, j * 0.2)); }
    else if (f === "fairy") { a.burst(el, "✨", 4); [1047, 1319, 1568, 2093].forEach((x, j) => C().sfx.tone(x, 0.08, "sine", 0.06, j * 0.07)); }
    else if (f === "piggy") { a.burst(el, last ? "🟤" : "😋", last ? 6 : 3); [180, 140].forEach((x, j) => C().sfx.tone(x, 0.12, "sawtooth", 0.06, j * 0.15)); if (last) again("bp-roll"); }
    else if (f === "scarecrow") { a.burst(el, last ? "🐦‍⬛" : "✨", last ? 4 : 3); if (last) C().sfx.sweep(900, 300, 0.4, "square", 0.05); else C().sfx.tone(660, 0.1, "triangle", 0.08); }
    else if (f === "baby") { a.burst(el, "💤", 3); [523, 392, 330, 262].forEach((x, j) => C().sfx.tone(x, 0.3, "sine", 0.07, 0.8 + j * 0.35)); }
    else if (f === "coldman") { a.burst(el, last ? "🔥" : "✨", 3); C().sfx.sweep(300, 900, 0.25, "triangle", 0.06); }
    else { a.burst(el, last ? "🌸" : "💧", last ? 5 : 3); C().sfx.sweep(700, 250, 0.3, "sine", 0.08); }
  }

  // ---------- 📒 Friends I helped ----------
  function book() {
    const root = document.getElementById("explore");
    if (!root || root.querySelector(".qx-bk")) return;
    const box = document.createElement("div"); box.className = "qx-bk";
    box.innerHTML = `<div class="qx-page"><div class="qx-head">📒 FRIENDS I HELPED</div><div class="qx-grid">${QUESTS.map((q) => done(q) ?
      `<button class="qx-st" data-q="${q.id}"><span class="qx-face">${art(q.folk)}</span><span class="qx-gift">${(gifts(q)[0] || ["", q.pics[0]])[1]}</span></button>` :
      `<span class="qx-st empty">?</span>`).join("")}${"<span class='qx-st empty'>?</span>".repeat(BLANKS)}</div>
      <button class="qx-x" aria-label="close">✕</button></div>`;
    box.addEventListener("click", (e) => { e.stopPropagation(); if (e.target === box || e.target.closest(".qx-x")) box.remove(); });
    box.querySelectorAll("button.qx-st").forEach((b) => b.addEventListener("click", () => {
      const q = QUESTS.find((x) => x.id === b.dataset.q), l = q.joke[q.joke.length - 1];
      C().say(l[1].replace(/\.\.\./g, ", "), { pitch: q.pitch || 0.9 }); b.classList.remove("hop"); void b.offsetWidth; b.classList.add("hop");
    }));
    root.appendChild(box);
    C().say("Friends I helped!");
  }

  // ---------- For the machines ----------
  // put(word, pic, el) → you made a picture word: into the backpack, on this place's page (a 🎒 tag pops on the machine's plate).
  function put(w, pic, el) {
    const fresh = add(w, pic, X.PLACES[placeId] ? placeId : homeOf(w));
    if (fresh && el) {
      const tag = document.createElement("span"); tag.className = "bp-tag"; tag.textContent = "🎒";
      el.appendChild(tag);
      [880, 1320].forEach((f, j) => C().sfx.tone(f, 0.06, "triangle", 0.06, 0.5 + j * 0.07));
      const q = QUESTS.find((x) => x.place === placeId && state(x) === "ask" && ok(x, w) && !given(x, w));
      if (q) setTimeout(() => C().say(`The ${q.name} wants that! Go and give it!`), 1100);
    }
    if (api) { api.hud(); const wd = api.root.querySelector(".ex-world"); if (wd) flagMachines(wd); }
    return fresh;
  }
  window.ExploreQuests = { QUESTS, wanted, made: () => false, book, reset: () => { C().storage.set(KEY, {}); C().storage.set(PACK, []); C().storage.set(GIFTS, {}); } };
  window.Backpack = { put, items: pack, open: () => openPack(), clear: () => savePack([]) };

  const css = document.createElement("style");
  css.textContent = `
#explore .qx-think{position:absolute;left:62%;bottom:86%;z-index:4;display:flex;align-items:center;gap:.1em;padding:.18em .4em;background:#fff;border:3px solid #333;border-radius:999px;
  font-size:calc(min(8.5vw,12vh) * .34);line-height:1;pointer-events:none;animation:qxBob 1.4s ease-in-out infinite alternate}
#explore .fo:has(> .fo-bub) > .qx-think{opacity:0}
#explore .qx-think b{font-family:"Dash A",Arial Black,sans-serif;font-weight:900;color:#e53935}
#explore .qx-think i{position:absolute;background:#fff;border:3px solid #333;border-radius:50%}
#explore .qx-think .d1{left:6%;bottom:-.32em;width:.36em;height:.36em}
#explore .qx-think .d2{left:-4%;bottom:-.62em;width:.22em;height:.22em}
@keyframes qxBob{to{transform:translateY(-12%)}}
#explore .qx-hold{position:absolute;right:-12%;top:52%;font-size:calc(min(8.5vw,12vh) * var(--fk,1) * .36);line-height:1;transform:rotate(-12deg);pointer-events:none;animation:qxBob 1.1s ease-in-out infinite alternate}
#explore .qx-flag{position:absolute;left:50%;bottom:96%;transform:translateX(-50%);font-size:calc(min(8.5vw,12vh) * .4);line-height:1;pointer-events:none;animation:qxBob .8s ease-in-out infinite alternate}
#explore .qx-chest.qx-up .fo-face{animation:qxUp .8s cubic-bezier(.3,1.6,.5,1)}
@keyframes qxUp{from{transform:translateY(60%) scale(.2);opacity:0}}
#explore .qx-book,#explore .bp-btn{pointer-events:auto;position:relative;width:min(10vw,50px);aspect-ratio:1;border-radius:50%;border:3px solid #333;background:#fff;font-size:min(6vw,28px);line-height:1;padding:0;cursor:pointer}
#explore .bp-btn{width:min(12vw,60px);font-size:min(7vw,34px);background:linear-gradient(#fff59d,#ffd54f)}
#explore .bp-btn b{position:absolute;right:-6px;bottom:-6px;min-width:1.4em;padding:0 .2em;border-radius:999px;background:#e53935;color:#fff;border:2px solid #333;font:900 min(3.4vw,15px)/1.4 "Dash A",Arial Black,sans-serif}
#explore .bp-btn.bump{animation:bpBump .5s cubic-bezier(.3,1.6,.5,1)}
@keyframes bpBump{40%{transform:scale(1.35) rotate(-8deg)}}
#explore .qx-bk,#explore .bp{position:absolute;inset:0;z-index:990;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center}
#explore .qx-page,#explore .bp-page{position:relative;width:min(88vw,820px);max-height:86vh;box-sizing:border-box;background:#fffde7;border:6px solid #333;border-radius:28px;padding:min(3vw,28px);box-shadow:0 10px 0 rgba(0,0,0,.25);animation:dmIn .35s cubic-bezier(.3,1.5,.5,1)}
#explore .qx-head{text-align:center;font-family:"Dash A",Arial Black,sans-serif;font-weight:900;font-size:clamp(20px,4vw,40px);color:#ff7043;-webkit-text-stroke:1.5px #333;margin-bottom:min(2vw,18px)}
#explore .qx-grid{display:flex;flex-wrap:wrap;justify-content:center;gap:min(1.8vw,16px);max-height:64vh;overflow-y:auto;padding:6px}
#explore .qx-st{position:relative;box-sizing:border-box;flex:0 0 auto;width:min(13vw,17vh,130px);height:min(13vw,17vh,130px);border-radius:50%;border:5px solid #333;background:#fff;padding:min(1.2vw,12px);box-shadow:0 5px 0 rgba(0,0,0,.2);font-family:inherit;cursor:pointer}
#explore .qx-st .qx-face{display:block;width:100%;height:100%}
#explore .qx-st .qx-face svg{width:100%;height:100%;display:block}
#explore .qx-st .qx-gift{position:absolute;right:-4%;bottom:-2%;font-size:min(5vw,6.5vh,46px);line-height:1}
#explore .qx-st.empty{display:flex;align-items:center;justify-content:center;border-style:dashed;border-color:#bbb;background:rgba(255,255,255,.5);box-shadow:none;color:#ccc;font-size:min(9vw,11vh,80px);font-weight:900;cursor:default}
#explore .qx-st.slap{animation:qxSlap .6s cubic-bezier(.3,1.4,.5,1) .3s both}
@keyframes qxSlap{from{transform:scale(3) rotate(-25deg);opacity:0}}
#explore .qx-st.hop,#explore .bp-it.hop{animation:qxHop .5s}
@keyframes qxHop{40%{transform:translateY(-16%) rotate(6deg)}}
#explore .qx-x{position:absolute;top:-22px;right:-22px;width:56px;height:56px;border-radius:50%;border:4px solid #333;background:#fff;font-size:26px;font-weight:900;cursor:pointer}
#explore .dm-slot.want{position:relative;border-color:#e53935;border-width:4px}
#explore .dm-slot.want::after{content:attr(data-flag);position:absolute;top:-45%;right:-30%;font-size:calc(min(.9vw,1.25vh) * 3.6);animation:qxBob .8s ease-in-out infinite alternate}
/* 🎒 the backpack page */
#explore .bp-page{display:flex;flex-direction:column;align-items:center;gap:min(1.6vw,14px);background:#d7a86e;border-radius:36px 36px 28px 28px}
#explore .bp-head{font-size:min(9vw,11vh,70px);line-height:1;margin-top:-.6em;filter:drop-shadow(0 4px 0 rgba(0,0,0,.25))}
#explore .bp-grid{display:flex;flex-wrap:wrap;justify-content:center;gap:min(1.8vw,16px);overflow-y:auto;max-height:60vh;padding:6px}
#explore .bp-it{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;box-sizing:border-box;width:min(17vw,20vh,140px);aspect-ratio:1;border-radius:22px;border:4px solid #333;background:#fff;box-shadow:0 5px 0 rgba(0,0,0,.2);cursor:pointer;padding:4px}
#explore .bp-pic{font-size:min(8vw,10vh,64px);line-height:1}
#explore .bp-word{font:900 min(4vw,4.6vh,30px)/1 "Dash A",Arial Black,sans-serif;color:#333;letter-spacing:.04em}
#explore .bp-word .vw{color:#e53935}
#explore .bp.give .bp-it{animation:bpWig 1.4s ease-in-out infinite}
#explore .bp.give .bp-it:nth-child(2n){animation-delay:-.7s}
@keyframes bpWig{25%{transform:rotate(-4deg)}75%{transform:rotate(4deg)}}
#explore .bp-who{position:absolute;left:min(-2vw,-10px);top:min(-6vw,-50px);display:flex;align-items:flex-start}
#explore .bp-face{display:block;width:min(16vw,20vh,130px);filter:drop-shadow(0 4px 0 rgba(0,0,0,.2))}
#explore .bp-face svg{width:100%;display:block;overflow:visible}
#explore .bp-wants{display:flex;align-items:center;gap:.1em;padding:.15em .4em;background:#fff;border:4px solid #333;border-radius:999px;font-size:min(6vw,7vh,44px);line-height:1}
#explore .bp-wants i{font-style:normal}
#explore .bp-wants b{font:900 1em/1 "Dash A",Arial Black,sans-serif;color:#e53935}
#explore .bp-empty{display:flex;flex-direction:column;align-items:center;gap:8px;padding:min(3vw,24px);font-size:min(14vw,16vh,120px);line-height:1;opacity:.85}
#explore .bp-hint{font-size:min(6vw,7vh,48px)}
#explore .bp-tag{position:absolute;right:2%;top:2%;font-size:calc(min(.9vw,1.25vh) * 6);line-height:1;animation:bpTag 1.1s cubic-bezier(.3,1.6,.5,1) .4s both}
@keyframes bpTag{from{transform:scale(0) rotate(-40deg)}60%{transform:scale(1.4) rotate(10deg)}}
/* 🍖 the thin man gets fatter */
#explore .fo-thinman .bp-belly{transform-box:fill-box;transform-origin:50% 50%;transition:transform .7s cubic-bezier(.3,1.6,.5,1)}
#explore .fo-thinman[data-st="1"] .bp-belly{transform:scale(1.9,1.1)}
#explore .fo-thinman[data-st="2"] .bp-belly{transform:scale(2.8,1.25)}
#explore .fo-thinman[data-st="3"] .bp-belly{transform:scale(3.8,1.4)}
#explore .fo-thinman .bp-mouth{transform-box:fill-box;transform-origin:50% 50%;animation:bpMunch .5s ease-in-out infinite alternate}
#explore .fo-thinman[data-st="3"] .bp-mouth{animation:none;transform:scale(1,.4)}
@keyframes bpMunch{to{transform:scale(1.1,.5)}}
#explore .fo-thinman.bp-yum .fo-in{animation:bpChomp .7s ease-in-out}
@keyframes bpChomp{20%,60%{transform:scale(1.08,.92)}40%,80%{transform:scale(.95,1.06)}}
/* 🎩 hats pile up on the cold man; he shivers until he's warm */
#explore .fo-coldman .fo-face{position:relative}
#explore .fo-coldman:not([data-st="3"]) .fo-in{animation:bpShiver .12s linear infinite alternate}
@keyframes bpShiver{from{transform:translateX(-2%)}to{transform:translateX(2%)}}
#explore .fo-coldman .bp-skin{transition:fill .6s}
#explore .fo-coldman[data-st="3"] .bp-skin{fill:#ffcc99}
#explore .bp-hats{position:absolute;left:50%;bottom:72%;width:90%;transform:translateX(-50%);display:flex;flex-direction:column-reverse;align-items:center;pointer-events:none;animation:bpTower 1.6s ease-in-out infinite alternate;transform-origin:50% 100%}
#explore .bp-hats i > *{position:absolute;left:0;bottom:-.1em}
#explore .bp-hats i{display:block;position:relative;width:1em;height:.42em;font-style:normal;font-size:calc(min(8.5vw,12vh) * var(--fk,1) * .7);line-height:1;rotate:calc((var(--k) - 1) * 7deg)}
#explore .bp-hats i:last-child{animation:bpHatIn .5s cubic-bezier(.3,1.6,.5,1)}
@keyframes bpHatIn{from{transform:translateY(-120%) scale(.4)}}
@keyframes bpTower{from{rotate:-4deg}to{rotate:4deg}}
/* 🌼 the flower droops, then drinks and stands up */
#explore .fo-flower .bp-top{transform-box:view-box;transform-origin:50% 78%;transform:rotate(52deg);transition:transform .9s cubic-bezier(.3,1.5,.5,1)}
#explore .fo-flower[data-st="1"] .bp-top{transform:rotate(32deg)}
#explore .fo-flower[data-st="2"] .bp-top{transform:rotate(16deg)}
#explore .fo-flower[data-st="3"] .bp-top{transform:rotate(0) scale(1.25)}
#explore .fo-flower .bp-glad{display:none}
#explore .fo-flower[data-st="3"] .bp-glad{display:inline}
#explore .fo-flower[data-st="3"] .bp-sad{display:none}
#explore .fo-flower[data-st="3"] .bp-head{transform-box:fill-box;transform-origin:50% 50%;animation:bpSway 1.2s ease-in-out infinite alternate}
@keyframes bpSway{from{transform:rotate(-12deg)}to{transform:rotate(12deg)}}
/* 🐦 the seagull gulps; full, it takes off for a loop */
#explore .fo-seagull .bp-gbelly{transform-box:fill-box;transform-origin:50% 50%;transition:transform .6s cubic-bezier(.3,1.6,.5,1)}
#explore .fo-seagull[data-st="1"] .bp-gbelly{transform:scale(1.12)}
#explore .fo-seagull[data-st="2"] .bp-gbelly{transform:scale(1.25)}
#explore .fo-seagull[data-st="3"] .bp-gbelly{transform:scale(1.35)}
#explore .fo-seagull .bp-wing{transform-box:fill-box;transform-origin:90% 20%}
#explore .fo-seagull.bp-fly .bp-wing{animation:bpFlap .15s ease-in-out 16 alternate}
@keyframes bpFlap{to{transform:rotate(-40deg)}}
#explore .fo-seagull.bp-fly .fo-face{animation:bpLoop 2.6s ease-in-out}
@keyframes bpLoop{20%{translate:0 -50%}40%{translate:90% -100%;rotate:-90deg}60%{translate:0 -140%;rotate:-200deg}80%{translate:-90% -90%;rotate:-320deg}100%{translate:0 0;rotate:-360deg}}
#explore .fo-seagull.bp-yum .fo-in{animation:bpChomp .7s ease-in-out}
/* 🛹 the rider sits on the newest ride and zooms off and back */
#explore .fo-rider .fo-face{position:relative}
#explore .bp-ride{position:absolute;left:50%;bottom:-14%;transform:translateX(-50%);z-index:-1;pointer-events:none}
#explore .bp-ride i{font-style:normal;font-size:calc(min(8.5vw,12vh) * var(--fk,1) * .95);line-height:1;display:block}
#explore .fo-rider[data-st]:not([data-st="0"]) svg{translate:0 -22%}
#explore .fo-rider.bp-zoom .fo-face{animation:bpZoom 2.2s ease-in-out}
@keyframes bpZoom{10%{translate:-12% 0}45%{translate:900% -10%}45.1%{translate:-900% -10%}85%{translate:6% 0}100%{translate:0 0}}
/* 🐶 pets come and stand beside the lonely kid, hopping */
#explore .fo-petkid .fo-face{position:relative}
#explore .bp-pets{position:absolute;left:78%;bottom:0;display:flex;align-items:flex-end;pointer-events:none}
#explore .bp-pets i{font-style:normal;font-size:calc(min(8.5vw,12vh) * var(--fk,1) * .5);line-height:1;animation:bpHop .7s ease-in-out infinite alternate;animation-delay:calc(var(--k) * -.25s)}
@keyframes bpHop{to{transform:translateY(-30%)}}
#explore .fo-petkid .bp-glad{display:none}
#explore .fo-petkid[data-st]:not([data-st="0"]) .bp-glad{display:inline}
#explore .fo-petkid[data-st]:not([data-st="0"]) .bp-sad{display:none}
/* 👶 the baby cries until it has a drink, then sleeps */
#explore .fo-baby .fo-face{position:relative}
#explore .fo-baby .bp-tear{stroke-dasharray:8 6;animation:bpTears .5s linear infinite}
@keyframes bpTears{to{stroke-dashoffset:-14}}
#explore .fo-baby[data-st="0"] .fo-in{animation:bpWail .3s ease-in-out infinite alternate}
@keyframes bpWail{to{transform:scale(1.05,.96)}}
#explore .bp-zzz{position:absolute;right:-10%;top:-10%;font-size:calc(min(8.5vw,12vh) * var(--fk,1) * .25);line-height:1;pointer-events:none;animation:qxBob 1.4s ease-in-out infinite alternate}
/* 🅱️ 🅿️ letter monsters: B bounces higher each time; P puffs up and POPS */
#explore .fo-bmon.bp-bounce .fo-face{animation:bpBounce 1.3s ease-out}
@keyframes bpBounce{15%{translate:0 var(--hop)}30%{translate:0 0}45%{translate:0 calc(var(--hop) * .6)}60%{translate:0 0}75%{translate:0 calc(var(--hop) * .3)}90%{translate:0 0}}
#explore .fo-hmon.bp-yum .fo-in{animation:bpChomp .35s ease-in-out 5}
#explore .fo-smon.bp-spin .fo-face{animation:bpSpin 1.6s cubic-bezier(.3,.1,.3,1)}
@keyframes bpSpin{to{rotate:var(--turns)}}
#explore .fo-wmon svg{transform-origin:50% 100%}
#explore .fo-wmon.bp-wob svg{animation:bpWob .4s ease-in-out 5}
@keyframes bpWob{25%{rotate:-16deg}75%{rotate:16deg}}
/* 🔎 things to find */
#explore .bp-thing .sp{animation:qxBob 1.3s ease-in-out infinite alternate;filter:drop-shadow(0 4px 0 rgba(0,0,0,.22))}
#explore .bp-thing.got .sp{animation:none;opacity:0}
#explore .ex-map button.bp-look{animation:bpLook .5s ease-in-out 8 alternate}
@keyframes bpLook{to{background:#ff7043;box-shadow:inset 0 0 0 4px #fff}}
#explore .fo-pmon svg{transition:scale .5s cubic-bezier(.3,1.6,.5,1);transform-origin:50% 100%}
#explore .fo-pmon[data-st="1"] svg{scale:1.12}
/* 💪 the giant holds big things over his head (and juggles three) */
#explore .fo-giant .fo-face,#explore .fo-fairy .fo-face,#explore .fo-scarecrow .fo-face,#explore .fo-piggy .fo-face{position:relative}
#explore .fo-giant .bp-armsup,#explore .fo-giant[data-st]:not([data-st="0"]) .bp-arms{display:none}
#explore .fo-giant[data-st]:not([data-st="0"]) .bp-armsup{display:inline}
#explore .bp-lift{position:absolute;left:50%;bottom:96%;width:0;height:0;pointer-events:none}
#explore .bp-lift i{position:absolute;left:0;bottom:0;translate:-50% 0;font-style:normal;font-size:calc(min(8.5vw,12vh) * var(--fk,1) * .55);line-height:1}
#explore .bp-lift i:not(:last-child){display:none}
#explore .fo-giant[data-st="3"] .bp-lift i{display:block;animation:bpJuggle 1.5s linear infinite;animation-delay:calc(var(--k) * -.5s)}
@keyframes bpJuggle{0%{translate:-120% 0}25%{translate:-50% -90%}50%{translate:20% 0}75%{translate:-50% -40%}100%{translate:-120% 0}}
/* 🧚 the fairy: little things in her basket; she flies higher each time */
#explore .bp-basket{position:absolute;left:-2%;top:56%;display:flex;flex-wrap:wrap;width:44%;justify-content:center;pointer-events:none}
#explore .bp-basket b{position:absolute;left:0;right:0;bottom:-12%;height:60%;background:#a1887f;border:2px solid #333;border-radius:0 0 40% 40%;z-index:-1}
#explore .bp-basket i{font-style:normal;font-size:calc(min(8.5vw,12vh) * var(--fk,1) * .18);line-height:1;margin-top:-10%}
#explore .fo-fairy .fo-in{position:relative;transition:translate .8s cubic-bezier(.3,1.5,.5,1)}
#explore .fo-fairy[data-st="1"] .fo-in{translate:0 -25%}
#explore .fo-fairy[data-st="2"] .fo-in{translate:0 -50%}
#explore .fo-fairy[data-st="3"] .fo-in{translate:0 -75%}
#explore .fo-fairy .bp-wings{transform-box:fill-box;transform-origin:50% 60%;animation:bpWings .2s ease-in-out infinite alternate}
@keyframes bpWings{to{transform:scaleX(.7)}}
/* 🐖 the pig: mud spots with every bite, then a roll in the mud */
#explore .fo-piggy .bp-mud circle{opacity:0;transition:opacity .4s}
#explore .fo-piggy:is([data-st="1"],[data-st="2"],[data-st="3"]) .m1,#explore .fo-piggy:is([data-st="2"],[data-st="3"]) .m2,#explore .fo-piggy[data-st="3"] .m3{opacity:1}
#explore .fo-piggy.bp-roll .fo-face{animation:bpRoll 1.4s ease-in-out .6s}
@keyframes bpRoll{30%{rotate:180deg;translate:30% 0}60%{rotate:360deg;translate:0 0}80%{translate:0 -12%}}
/* 🧑‍🌾 the scarecrow gets dressed; the crows on his arms fly off when he's done */
#explore .bp-whead{position:absolute;left:50%;bottom:76%;translate:-50% 0;display:flex;flex-direction:column-reverse;align-items:center;pointer-events:none}
#explore .bp-whead i,#explore .bp-wbody i{font-style:normal;font-size:calc(min(8.5vw,12vh) * var(--fk,1) * .45);line-height:.7}
#explore .bp-wbody{position:absolute;left:50%;top:52%;translate:-50% 0;display:flex;gap:0;pointer-events:none}
#explore .bp-wbody i{animation:bpHatIn .5s cubic-bezier(.3,1.6,.5,1)}
#explore .bp-crows{position:absolute;left:-8%;right:-8%;top:34%;display:flex;justify-content:space-between;pointer-events:none}
#explore .bp-crows i{font-style:normal;font-size:calc(min(8.5vw,12vh) * var(--fk,1) * .17);line-height:1;animation:bpPeck 1s ease-in-out infinite alternate}
#explore .bp-crows i:last-child{scale:-1 1}
@keyframes bpPeck{to{rotate:14deg}}
/* 🌟 there's a star to win: in the thought cloud and on the little map */
#explore .qx-think u{text-decoration:none;font-size:.8em;margin-left:.1em}
#explore .ex-map button{position:relative}
#explore .qx-todo{position:absolute;right:0;top:-1px;font-style:normal;font-size:clamp(9px,1.3vw,13px);line-height:1;animation:qxBob 1.1s ease-in-out infinite alternate}
#explore .qx-book.bump{animation:bpBump .5s cubic-bezier(.3,1.6,.5,1) 2}
/* 🎒 a tab for each place, along the top of the backpack */
#explore .bp-wrap{display:flex;flex-direction:column;align-items:center;max-height:96vh}
#explore .bp-tabs{display:flex;gap:min(1vw,8px);position:relative;z-index:0;margin-bottom:-10px}
#explore .bp-tab{position:relative;width:min(13vw,15vh,96px);height:min(13vw,15vh,96px);padding:min(1vw,8px) min(1vw,8px) 14px;border:5px solid #333;border-bottom:0;border-radius:20px 20px 0 0;background:#b98a54;cursor:pointer}
#explore .bp-tab svg{width:100%;height:100%;display:block}
#explore .bp-tab.none svg{filter:grayscale(1);opacity:.45}
#explore .bp-tab.on{background:#ffe082;transform:translateY(-8%) scale(1.06)}
#explore .bp-tab.wave{animation:bpWig .5s ease-in-out infinite;background:#aed581}
#explore .bp-tab b{position:absolute;right:-4px;top:-6px;min-width:1.4em;padding:0 .2em;border-radius:99px;background:#e53935;color:#fff;border:2px solid #333;font:900 min(3vw,14px)/1.4 "Dash A",Arial Black,sans-serif}
#explore .bp-wrap .bp-page{z-index:1;max-height:76vh;min-height:min(46vh,340px)}
#explore .bp-wrap .bp-head{margin-top:0;font:900 clamp(16px,3vw,28px)/1.1 "Dash A",Arial Black,sans-serif;color:#fff;-webkit-text-stroke:1px #333;text-shadow:0 2px 0 #333;filter:none}
#explore .bp-wrap .bp-grid{max-height:52vh}
#explore .bp.give .bp-head{display:none}
#explore .bp.give .bp-who{position:static;align-items:center;gap:8px}
#explore .bp.give .bp-face{width:min(11vw,13vh,90px)}
#explore .bp.give .bp-grid{max-height:46vh}
#explore .bp-it.had{opacity:.55;animation:none!important}
#explore .bp-it.had .bp-pic::after{content:"✔";position:absolute;margin-left:-.5em;color:#2e7d32;font-size:.7em;font-weight:900;text-shadow:0 0 3px #fff,0 0 3px #fff}
#explore .bp-empty span{filter:grayscale(1);opacity:.5}
/* 🎁 things on the letter monsters and the Yeti, for good */
#explore :is(.on-head,.on-hand,.on-under,.on-snack,.on-watch,.on-kite,.on-honey,.on-castle){position:absolute;pointer-events:none;line-height:1;font-size:calc(min(8.5vw,12vh) * var(--fk,1) * .42)}
#explore .bp-folk .fo-face{position:relative;display:block}
#explore :is(.on-head,.on-hand,.on-under,.on-snack,.on-watch,.on-kite) i{display:block;font-style:normal;animation:bpHatIn .5s cubic-bezier(.3,1.6,.5,1)}
#explore .on-head{left:50%;bottom:84%;transform:translateX(-50%) rotate(-8deg)}
#explore .fo-lakeyeti .on-head{bottom:72%;font-size:calc(min(8.5vw,12vh) * var(--fk,1) * .62)}
#explore .fo-hmon .on-head{bottom:66%;font-size:calc(min(8.5vw,12vh) * var(--fk,1) * .7);transform:translateX(-50%) rotate(12deg)}
#explore .fo-pmon .on-head{bottom:70%;font-size:calc(min(8.5vw,12vh) * var(--fk,1) * .56)}
#explore .on-hand{left:70%;top:34%}
#explore .on-under{left:50%;top:84%;transform:translateX(-50%);font-size:calc(min(8.5vw,12vh) * var(--fk,1) * .5)}
#explore .on-snack{left:74%;top:20%;font-size:calc(min(8.5vw,12vh) * var(--fk,1) * .34);z-index:-1}
#explore .fo-smon .on-hand{font-size:calc(min(8.5vw,12vh) * var(--fk,1) * .56)}
#explore .on-watch{left:56%;bottom:92%;font-size:calc(min(8.5vw,12vh) * var(--fk,1) * .24)}
#explore .on-kite{left:74%;bottom:92%;animation:bpKite 2s ease-in-out infinite alternate}
@keyframes bpKite{from{transform:translate(0,0) rotate(-10deg)}to{transform:translate(30%,-25%) rotate(12deg)}}
#explore .on-honey{left:14%;width:72%;top:16%}
#explore .on-castle{right:78%;width:64%;bottom:0;z-index:-1}
#explore .fo-bmon .on-under{top:auto;bottom:-4%}
#explore .fo-bmon[data-st="3"] svg,#explore .fo-bmon[data-st="3"] .on-head{animation:bpBoing .55s ease-in-out infinite alternate}
@keyframes bpBoing{from{translate:0 calc(min(8.5vw,12vh) * var(--fk,1) * -.3)}to{translate:0 calc(min(8.5vw,12vh) * var(--fk,1) * -.5)}}
#explore .fo-smon.bp-chew .on-hand{animation:bpNom .3s ease-in-out infinite alternate}
@keyframes bpNom{to{transform:translate(-110%,30%) scale(.7)}}
#explore .fo-pmon.bp-pop svg{animation:bpPop 1.1s ease-in-out}
@keyframes bpPop{60%{scale:1.7}66%{scale:0}80%{scale:0}}
#explore .fo-lakeyeti .yt-hair{transform-box:fill-box;transform-origin:50% 0;transition:transform .5s cubic-bezier(.3,1.5,.5,1)}
#explore .fo-lakeyeti[data-st="3"] .yt-hair{transform:scale(.94,.2)}
#explore .fo-lakeyeti.fx-drop .on-head{translate:0 130%;transition:translate .3s}
#explore .mp-tub{display:none}
#explore .fo-muddypup[data-st="3"] .mp-tub{display:inline}
#explore .fo-muddypup:not([data-st="3"]) svg [fill="#fff3e0"]{fill:#a98467}
#explore .fo-muddypup:not([data-st="3"]) svg [stroke="#fff3e0"]{stroke:#a98467}
#explore .fo-muddypup .mp-mud{transition:opacity .5s}
#explore .fo-muddypup[data-st="3"] .mp-mud{opacity:0}
#explore .qx-think.toleft{left:auto;right:58%}
#explore .qx-think.toleft .d1{left:auto;right:6%}
#explore .qx-think.toleft .d2{left:auto;right:-4%}
/* 💬 the talk */
#explore .qt{position:absolute;inset:0;z-index:985;overflow:hidden;background:rgba(20,16,50,.62);cursor:pointer;animation:qtIn .25s ease-out}
@keyframes qtIn{from{opacity:0}}
#explore .qt-me,#explore .qt-you{position:absolute;bottom:3vh;z-index:2;transition:transform .5s cubic-bezier(.3,1.3,.5,1);filter:drop-shadow(0 6px 0 rgba(0,0,0,.3))}
#explore .qt-me{left:4vw;transform:translateX(-70vw)}
#explore .qt-you{right:8vw;transform:translateX(70vw)}
#explore .qt-me.in,#explore .qt-you.in{transform:none}
#explore .qt-me.talk>*{animation:qtTalk .28s ease-in-out 4 alternate}
#explore .qt-you.talk .fo-in{animation:qtTalk .28s ease-in-out 4 alternate}
@keyframes qtTalk{to{transform:translateY(-4%) scale(1.03,.98)}}
#explore .qt .fo{--fk:3.8;position:relative;transform:none}
#explore .qt .fo-face,#explore .qt .fo-in{display:block}
#explore .qt .fo-burst{font-size:min(10vw,13vh)}
#explore .qt-bub{position:absolute;bottom:calc(min(34vw,46vh) + 8vh);z-index:3;box-sizing:border-box;width:45vw;min-height:20vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1vh;padding:2vh 2vw;background:#fff;border:5px solid #333;border-radius:32px;box-shadow:0 6px 0 rgba(0,0,0,.3);opacity:0;pointer-events:none;transition:opacity .2s}
#explore .qt-bub.me{left:3vw}#explore .qt-bub.you{right:3vw}
#explore .qt-bub.on{opacity:1;pointer-events:auto}
#explore .qt-bub.on.dim{opacity:.55}
#explore .qt-bub.pop{animation:dmIn .3s cubic-bezier(.3,1.5,.5,1)}
#explore .qt-bub::after{content:"";position:absolute;top:calc(100% - 3px);left:42%;border:solid transparent;border-width:4vh 2.4vh 0;border-top-color:#fff;filter:drop-shadow(0 5px 0 #333)}
#explore .qt-t{font:900 clamp(18px,min(4vw,6.4vh),50px)/1.15 "Dash A",Arial Black,sans-serif;color:#222;text-align:center}
#explore .qt-p{display:flex;gap:.15em;font-size:min(9vw,12vh,92px);line-height:1}
#explore .qt-p:empty{display:none}
#explore .qt-p i{font-style:normal;animation:qxBob .9s ease-in-out infinite alternate}
#explore .qt-go{position:absolute;left:50%;bottom:4vh;z-index:4;translate:-50% 0;width:min(17vw,16vh,110px);aspect-ratio:1;border-radius:50%;border:5px solid #333;background:linear-gradient(#aeea00,#64dd17);font-size:min(8vw,8vh,52px);line-height:1;color:#fff;-webkit-text-stroke:2px #333;padding:0 0 0 .1em;cursor:pointer;visibility:hidden}
#explore .qt-go.on{visibility:visible;animation:qtGo .7s ease-in-out infinite alternate}
@keyframes qtGo{to{transform:scale(1.12)}}
#explore .qt>.qx-x{top:12px;right:12px;z-index:5}
#explore .qt-star{position:absolute;left:50%;top:42%;z-index:6;font-size:min(40vw,46vh);line-height:1;translate:-50% -50%;animation:qtStar 1.2s cubic-bezier(.3,1.5,.5,1)}
@keyframes qtStar{from{transform:scale(0) rotate(-200deg)}}
#explore .qt-chest{position:absolute;right:70%;bottom:0;width:70%;animation:qxUp .8s cubic-bezier(.3,1.6,.5,1)}
#explore .qt .fx-shake{animation:fxShake .15s linear 6 alternate}
@keyframes fxShake{from{translate:-4% 0;rotate:-3deg}to{translate:4% 0;rotate:3deg}}
#explore .qt .fx-jump{animation:fxJump .45s ease-out 2}
@keyframes fxJump{50%{translate:0 -30%}}
#explore .qt .fx-buzz{animation:fxBuzz .6s ease-in-out 4}
@keyframes fxBuzz{25%{translate:-18% -8%;rotate:-10deg}50%{translate:0 -14%;rotate:0deg}75%{translate:8% -6%;rotate:10deg}}
#explore .qt .fx-spin{animation:fxSpin 1s ease-in-out}
@keyframes fxSpin{to{rotate:360deg}}
#explore .qt .fx-away{animation:fxAway 1.8s ease-in-out}
@keyframes fxAway{25%,65%{translate:-70vw -10vh;rotate:-200deg}100%{translate:0 0;rotate:0deg}}
#explore .qt .fx-run{translate:80vw 0;transition:translate .8s ease-in}
#explore .fx-monkey{position:absolute;left:50%;bottom:16vh;z-index:3;width:min(24vw,34vh);translate:-50% 0;animation:fxMonkey .6s cubic-bezier(.3,1.6,.5,1),bpHop .4s ease-in-out .6s infinite alternate}
#explore .fx-monkey svg{display:block;width:100%}
@keyframes fxMonkey{from{transform:translateY(60vh)}}
/* 🔎 items glow and bounce */
#explore .bp-thing::before{content:"";position:absolute;left:50%;top:50%;width:1.9em;height:1.9em;margin:-.95em 0 0 -.95em;border-radius:50%;background:radial-gradient(closest-side,rgba(255,250,160,.95) 30%,rgba(255,235,59,.6) 62%,transparent);animation:bpGlow 1.1s ease-in-out infinite alternate;pointer-events:none}
#explore .bp-thing.got::before{display:none}
@keyframes bpGlow{from{opacity:.45;transform:scale(.85)}to{opacity:1;transform:scale(1.1)}}
/* 😢 the wrong thing */
#explore .bp-folk.bp-cry .fo-in{animation:bpNo .45s ease-in-out 3}
@keyframes bpNo{25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}
`;
  document.head.appendChild(css);
})();
