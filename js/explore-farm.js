// 🚜 PHONICS FARM (2026-12-15, your idea: split PHONICS off ABC Town, so every play style has its own Explore place).
// ABC Town is now about letter NAMES and SHAPES (Big A, little a, what comes before and after); Phonics Farm is
// about FIRST SOUNDS: "B for bear!". A 3×2 farm, the same letter screens as ABC Town (A–E, F–J, K–N / O–R, S–V,
// W–Z), one building per letter, and each building IS one of that letter's phonics pictures (data/lists.js pics),
// a different one from ABC Town's house where it can be: ant, bear, cow, duck, elephant, frog, gorilla, horse,
// iguana, jellyfish, kangaroo, lemon, monkey, nut, otter, penguin, queen, robot, snake, turtle, underpants,
// volcano, worm, box (x at the END), yarn, zombie. Each stands in a little wooden pen.
//  · Signs show the building's word with its first letter in red (box: the x), and `hi: "first"` does the same
//    in the critters' bubbles (js/explore.js hiWord).
//  · Inside (room2, kind "phonics"): the letter on the wall (tap: "B for bear!"), the word with its first letter
//    red, and ALL the letter's pictures on the floor.
//  · CHALLENGE: phonics only (`only: "phonics"` → frame.js listsInPlay), about that letter. ABC Town's are
//    letters only (`only: "letter"`).
//  · The 🎨 letter-sign easels (_at, js/explore-signs.js) moved here from ABC Town: they're about first sounds.
// Saved like the other places: stars as "farm-b-0"…, item spots and Super Stars as "farm-0"…
(function () {
  "use strict";
  const X = window.Explore;
  const K = window.Cast || {};
  const TF = window.TownFolk;
  if (!X) return;
  const { eyes, door, shine, star } = X.H;
  const emo = (e) => `<span class="emo">${e}</span>`;
  const letters = (window.WORD_LISTS || []).find((l) => l.id === "letters-az") || { items: [] };
  const itemOf = (L) => letters.items.find((it) => it.text === L) || { text: L };
  const nameOf = (L) => itemOf(L).say || L; // ("Ay", "Ee": what the voice says for the letter)

  // 🪵 every building stands in a little wooden pen (fence rails either side, straw at its feet)
  const pen = () => `<g stroke-width="2"><path d="M3 97V76M15 97V74M85 97V74M97 97V76" stroke="#6d4c41" stroke-width="4"/>
    <path d="M0 81H17M0 90H17M83 81H100M83 90H100" stroke="#a1683a" stroke-width="3.5"/></g>
    <path d="M10 98Q14 92 18 98M80 98Q84 92 88 98M24 98Q27 94 30 98M70 98Q73 94 76 98" fill="none" stroke="#e0b84a" stroke-width="2.5"/>`;
  const leg = (x1, y1, x2, y2, c, w = 7) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#333" stroke-width="${w + 4}" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const grin = (x, y, w) => `<path d="M${x - w} ${y}Q${x} ${y + w * 0.9} ${x + w} ${y}Z" fill="#7a1a2a"/>`;
  const cheeks = (x1, x2, y) => `<circle cx="${x1}" cy="${y}" r="3.5" fill="#f48fb1" stroke="none"/><circle cx="${x2}" cy="${y}" r="3.5" fill="#f48fb1" stroke="none"/>`;

  // (the 🛒 farm shop, js/explore-shop.js, draws the animals as customers, without their doors)
  let noDoor = false;
  const dr = (...a) => (noDoor ? "" : door(...a));

  // ---------- 🏠 The 26 buildings (viewBox 0 -4 100 104, standing on y≈97) ----------
  const ART = {
    A: ["ant", "#d32f2f", () => `
      <path d="M30 30Q22 12 10 10M42 28Q46 10 58 6" fill="none" stroke-width="3"/><circle cx="10" cy="10" r="4" fill="#333"/><circle cx="58" cy="6" r="4" fill="#333"/>
      ${leg(42, 70, 30, 96, "#333", 3)}${leg(54, 72, 54, 97, "#333", 3)}${leg(66, 72, 80, 96, "#333", 3)}
      <ellipse cx="72" cy="66" rx="25" ry="22" fill="#c62828"/><ellipse cx="50" cy="64" rx="11" ry="11" fill="#e53935"/>
      <circle cx="32" cy="46" r="22" fill="#e53935"/>${shine(22, 36, 4, 7)}${eyes(24, 42, 7, 40, 42, 8)}${grin(32, 54, 8)}${dr(73, 88, 14, 20, "#8d1c1c")}`],
    B: ["bear", "#6d4c41", () => `
      <circle cx="24" cy="18" r="11" fill="#8d6e63"/><circle cx="76" cy="18" r="11" fill="#8d6e63"/><circle cx="24" cy="18" r="5" fill="#d7a86e" stroke="none"/><circle cx="76" cy="18" r="5" fill="#d7a86e" stroke="none"/>
      <ellipse cx="50" cy="80" rx="36" ry="19" fill="#8d6e63"/><circle cx="50" cy="42" r="30" fill="#8d6e63"/>
      <ellipse cx="50" cy="54" rx="13" ry="10" fill="#d7a86e"/><ellipse cx="50" cy="49" rx="5" ry="3.5" fill="#333"/><path d="M45 58Q50 62 55 58" fill="none"/>
      ${eyes(39, 36, 7, 61, 36, 8)}<ellipse cx="50" cy="84" rx="20" ry="13" fill="#d7a86e" stroke="none"/>${dr(50, 97, 14, 18, "#5d4037")}`],
    C: ["cow", "#5d4037", () => `
      <path d="M22 22Q8 18 6 4Q16 12 26 14ZM78 22Q92 18 94 4Q84 12 74 14Z" fill="#fff8e1"/>
      <ellipse cx="10" cy="36" rx="11" ry="6" fill="#fff" transform="rotate(20 10 36)"/><ellipse cx="90" cy="36" rx="11" ry="6" fill="#fff" transform="rotate(-20 90 36)"/>
      <path d="M20 26Q20 12 50 12Q80 12 80 26V70H20Z" fill="#fff"/><path d="M22 34Q32 26 40 36Q34 46 22 44ZM64 16Q76 14 78 30Q68 32 62 24Z" fill="#333" stroke="none"/>
      <ellipse cx="50" cy="78" rx="34" ry="19" fill="#f8bbd0"/><ellipse cx="38" cy="74" rx="4" ry="5" fill="#ad1457" stroke="none"/><ellipse cx="62" cy="74" rx="4" ry="5" fill="#ad1457" stroke="none"/>
      ${eyes(38, 40, 8, 62, 40, 9)}${dr(50, 97, 12, 13, "#c2185b")}`],
    D: ["duck", "#2e7d32", () => `
      <path d="M86 66Q98 52 96 44Q90 54 80 58Z" fill="#fafafa"/><ellipse cx="54" cy="74" rx="40" ry="23" fill="#fafafa"/><path d="M40 72Q58 60 76 74Q58 88 40 72Z" fill="#eeeeee"/>
      <path d="M22 70Q20 50 26 42" fill="none" stroke="#333" stroke-width="16"/><path d="M22 70Q20 50 26 42" fill="none" stroke="#fafafa" stroke-width="11"/>
      <path d="M18 48H34" stroke="#fff" stroke-width="3"/><circle cx="28" cy="30" r="18" fill="#2e7d32"/>${shine(22, 22, 3, 5)}
      <path d="M8 34Q-4 36 0 42Q8 44 14 40Z" fill="#ff9800"/>${eyes(24, 26, 6, 36, 25, 6.5)}${dr(60, 97, 13, 17, "#9e9e9e")}`],
    E: ["elephant", "#78909c", () => `
      <ellipse cx="16" cy="44" rx="16" ry="25" fill="#b0bec5"/><ellipse cx="84" cy="44" rx="16" ry="25" fill="#b0bec5"/>
      <rect x="26" y="68" width="16" height="29" rx="4" fill="#90a4ae"/><rect x="58" y="68" width="16" height="29" rx="4" fill="#90a4ae"/><rect x="24" y="60" width="52" height="22" rx="10" fill="#90a4ae"/>
      <circle cx="50" cy="42" r="28" fill="#90a4ae"/>${shine(36, 26, 4, 7)}${eyes(40, 36, 7, 60, 36, 8)}
      <path d="M50 52Q44 74 50 84Q58 92 64 84" fill="none" stroke="#333" stroke-width="14" stroke-linecap="round"/><path d="M50 52Q44 74 50 84Q58 92 64 84" fill="none" stroke="#90a4ae" stroke-width="9" stroke-linecap="round"/>
      ${cheeks(32, 68, 50)}${dr(34, 97, 10, 15, "#546e7a")}`],
    F: ["frog", "#43a047", () => `
      <path d="M14 88Q0 96 14 98H30M86 88Q100 96 86 98H70" fill="#66bb6a"/>
      <ellipse cx="50" cy="70" rx="40" ry="27" fill="#66bb6a"/><ellipse cx="50" cy="80" rx="24" ry="16" fill="#c5e1a5" stroke="none"/>
      <circle cx="30" cy="38" r="15" fill="#66bb6a"/><circle cx="70" cy="38" r="15" fill="#66bb6a"/>${eyes(30, 36, 10, 70, 35, 11)}
      <path d="M24 58Q50 76 76 58Q50 68 24 58Z" fill="#7a1a2a"/>${cheeks(20, 80, 60)}${dr(50, 97, 14, 18, "#2e7d32")}`],
    G: ["gorilla", "#424242", () => `
      <path d="M16 54Q2 70 8 94H22L26 66ZM84 54Q98 70 92 94H78L74 66Z" fill="#424242"/>
      <ellipse cx="50" cy="70" rx="32" ry="27" fill="#424242"/><ellipse cx="50" cy="72" rx="18" ry="16" fill="#757575" stroke="none"/>
      <circle cx="50" cy="32" r="22" fill="#424242"/><path d="M36 22Q50 14 64 22V44Q50 52 36 44Z" fill="#a1887f"/>
      ${eyes(43, 30, 6, 57, 30, 6.5)}<path d="M44 38H56" stroke-width="2"/>${grin(50, 41, 7)}${dr(50, 97, 13, 18, "#212121")}`],
    H: ["horse", "#8d5524", () => `
      <path d="M20 97Q20 78 50 76Q80 78 80 97Z" fill="#a1673a"/>
      <polygon points="32,16 28,0 42,10" fill="#a1673a"/><polygon points="68,16 72,0 58,10" fill="#a1673a"/>
      <rect x="30" y="8" width="40" height="58" rx="18" fill="#a1673a"/><path d="M38 8Q42 -4 50 6Q56 -4 62 8Q56 14 50 10Q44 14 38 8Z" fill="#4e342e"/>
      <ellipse cx="50" cy="66" rx="21" ry="15" fill="#d7a26e"/><ellipse cx="42" cy="66" rx="3" ry="4" fill="#5d4037" stroke="none"/><ellipse cx="58" cy="66" rx="3" ry="4" fill="#5d4037" stroke="none"/>
      ${eyes(40, 32, 7, 60, 32, 8)}<path d="M28 34Q20 50 26 70" fill="none" stroke="#4e342e" stroke-width="5"/>${dr(50, 97, 13, 17, "#5d4037")}`],
    I: ["iguana", "#558b2f", () => `
      <path d="M18 76Q2 74 4 88Q8 98 18 92Q12 90 12 86" fill="none" stroke="#333" stroke-width="10"/><path d="M18 76Q2 74 4 88Q8 98 18 92Q12 90 12 86" fill="none" stroke="#7cb342" stroke-width="6"/>
      ${leg(30, 84, 24, 96, "#7cb342", 5)}${leg(66, 84, 72, 96, "#7cb342", 5)}
      <path d="M22 62L28 50L34 60L40 48L46 60L52 48L58 60L64 50L68 58" fill="#ffb300" stroke-width="2"/>
      <ellipse cx="46" cy="74" rx="30" ry="16" fill="#7cb342"/><path d="M26 72H66M30 80H62" stroke="#558b2f" stroke-width="2" fill="none"/>
      <ellipse cx="78" cy="56" rx="18" ry="14" fill="#7cb342"/><path d="M70 66Q76 82 84 68Z" fill="#ff7043"/>
      ${eyes(74, 50, 6, 86, 50, 6.5)}<path d="M84 60Q90 62 94 58" fill="none"/>${dr(44, 90, 12, 15, "#33691e")}`],
    J: ["jellyfish", "#d81b60", () => `
      <g fill="none" stroke-width="4"><path d="M22 52Q16 64 24 74T22 96" stroke="#ce93d8"/><path d="M40 54Q34 68 42 80T38 97" stroke="#f48fb1"/><path d="M60 54Q66 68 58 80T62 97" stroke="#ce93d8"/><path d="M78 52Q84 64 76 74T78 96" stroke="#f48fb1"/></g>
      <path d="M8 52Q8 6 50 6Q92 6 92 52Q82 60 71 52Q60 60 50 52Q40 60 29 52Q18 60 8 52Z" fill="#f48fb1"/>${shine(26, 20, 5, 8)}
      <circle cx="70" cy="18" r="3" fill="#fce4ec" stroke="none"/><circle cx="80" cy="30" r="2" fill="#fce4ec" stroke="none"/>
      ${eyes(36, 28, 8, 62, 28, 9)}${grin(49, 38, 6)}${dr(50, 54, 12, 13, "#ad1457")}`],
    K: ["kangaroo", "#bf6c2a", () => `
      <path d="M28 82Q8 88 2 97" fill="none" stroke="#333" stroke-width="12"/><path d="M28 82Q8 88 2 97" fill="none" stroke="#d48a4a" stroke-width="8"/>
      <ellipse cx="42" cy="9" rx="5" ry="12" fill="#d48a4a" transform="rotate(-12 42 9)"/><ellipse cx="62" cy="9" rx="5" ry="12" fill="#d48a4a" transform="rotate(12 62 9)"/>
      <ellipse cx="34" cy="96" rx="12" ry="4" fill="#d48a4a"/><ellipse cx="66" cy="96" rx="12" ry="4" fill="#d48a4a"/>
      <ellipse cx="50" cy="66" rx="25" ry="29" fill="#d48a4a"/><ellipse cx="52" cy="28" rx="17" ry="15" fill="#d48a4a"/>
      ${eyes(45, 25, 6, 59, 25, 6.5)}<ellipse cx="53" cy="36" rx="4" ry="2.5" fill="#333"/>
      <circle cx="50" cy="62" r="8" fill="#d48a4a"/>${eyes(46, 60, 3, 54, 60, 3.2)}<path d="M32 66Q50 76 68 66V80Q50 90 32 80Z" fill="#e8b07a"/>${dr(50, 95, 10, 12, "#8d4e1f")}`],
    L: ["lemon", "#f9a825", () => `
      <path d="M50 22Q52 12 58 8" fill="none" stroke="#5d4037" stroke-width="4"/><path d="M56 12Q70 0 82 8Q70 20 56 12Z" fill="#43a047"/>
      <path d="M4 58Q2 52 8 50Q16 24 50 22Q84 24 92 50Q98 52 96 58Q98 64 92 66Q84 94 50 96Q16 94 8 66Q2 64 4 58Z" fill="#fdd835"/>${shine(26, 40, 5, 10)}
      <g fill="#f9a825" stroke="none"><circle cx="70" cy="40" r="1.5"/><circle cx="80" cy="60" r="1.5"/><circle cx="30" cy="76" r="1.5"/><circle cx="66" cy="80" r="1.5"/></g>
      ${eyes(38, 50, 8, 62, 50, 9)}${cheeks(28, 72, 62)}${dr(50, 96, 14, 20, "#f57f17")}`],
    M: ["monkey", "#795548", () => `
      <path d="M74 88Q98 86 94 62Q92 52 84 56" fill="none" stroke="#333" stroke-width="10"/><path d="M74 88Q98 86 94 62Q92 52 84 56" fill="none" stroke="#8d6e63" stroke-width="6"/>
      <ellipse cx="50" cy="80" rx="27" ry="18" fill="#8d6e63"/>
      <circle cx="20" cy="38" r="11" fill="#8d6e63"/><circle cx="80" cy="38" r="11" fill="#8d6e63"/><circle cx="20" cy="38" r="5" fill="#ffcc80" stroke="none"/><circle cx="80" cy="38" r="5" fill="#ffcc80" stroke="none"/>
      <circle cx="50" cy="38" r="27" fill="#8d6e63"/><path d="M50 30Q40 18 32 28Q24 40 32 52Q40 62 50 62Q60 62 68 52Q76 40 68 28Q60 18 50 30Z" fill="#ffcc80"/>
      ${eyes(42, 36, 7, 58, 36, 7.5)}${grin(50, 50, 9)}${dr(50, 97, 13, 16, "#5d4037")}`],
    N: ["nut", "#a1683a", () => `
      <path d="M50 6Q78 6 76 32Q74 44 70 50Q82 60 80 78Q76 97 50 97Q24 97 20 78Q18 60 30 50Q26 44 24 32Q22 6 50 6Z" fill="#d7a86e"/>
      <g fill="none" stroke="#b08048" stroke-width="1.5"><path d="M30 20Q50 26 70 20M28 36Q50 42 72 36M26 66Q50 72 74 66M24 82Q50 88 76 82"/></g>${shine(34, 18, 3, 6)}
      ${eyes(40, 28, 7, 60, 28, 8)}${grin(50, 40, 6)}${dr(50, 97, 14, 20, "#8d5524")}`],
    O: ["otter", "#6d4c41", () => `
      <path d="M70 90Q96 96 96 76" fill="none" stroke="#333" stroke-width="12"/><path d="M70 90Q96 96 96 76" fill="none" stroke="#8d6e63" stroke-width="8"/>
      <circle cx="32" cy="16" r="6" fill="#8d6e63"/><circle cx="68" cy="16" r="6" fill="#8d6e63"/>
      <ellipse cx="50" cy="62" rx="26" ry="35" fill="#8d6e63"/><ellipse cx="50" cy="70" rx="16" ry="24" fill="#bcaaa4" stroke="none"/>
      <ellipse cx="50" cy="32" rx="22" ry="17" fill="#d7ccc8"/><ellipse cx="50" cy="36" rx="5" ry="3.5" fill="#333"/>
      <path d="M30 38L18 36M30 42L18 44M70 38L82 36M70 42L82 44" stroke-width="1.5"/>${eyes(41, 28, 6, 59, 28, 6.5)}
      ${dr(50, 97, 12, 16, "#4e342e")}`],
    P: ["penguin", "#263238", () => `
      <ellipse cx="38" cy="96" rx="11" ry="4" fill="#ff9800"/><ellipse cx="62" cy="96" rx="11" ry="4" fill="#ff9800"/>
      <path d="M20 50Q6 64 10 80Q18 74 24 66ZM80 50Q94 64 90 80Q82 74 76 66Z" fill="#263238"/>
      <ellipse cx="50" cy="54" rx="31" ry="41" fill="#263238"/><ellipse cx="50" cy="62" rx="21" ry="31" fill="#fff"/>
      <path d="M30 36Q50 22 70 36Q60 44 50 40Q40 44 30 36Z" fill="#fff" stroke="none"/>
      <path d="M44 42L56 42L50 50Z" fill="#ff9800"/>${eyes(41, 32, 6.5, 59, 32, 7)}
      <path d="M26 46Q50 56 74 46V52Q50 62 26 52Z" fill="#e53935"/><path d="M66 52L72 66L62 64Z" fill="#e53935"/>${dr(50, 92, 13, 18, "#90a4ae")}`],
    Q: ["queen", "#8e24aa", () => `
      <path d="M50 97V50" fill="none"/><path d="M18 97L36 48H64L82 97Z" fill="#8e24aa"/><path d="M36 48H64L60 60H40Z" fill="#fdd835" stroke-width="2"/>
      <g fill="#fff" stroke="none"><circle cx="30" cy="84" r="2"/><circle cx="70" cy="84" r="2"/><circle cx="44" cy="74" r="2"/><circle cx="58" cy="90" r="2"/></g>
      <path d="M84 96V44" stroke="#fdd835" stroke-width="4"/><circle cx="84" cy="40" r="6" fill="#e53935"/>
      <path d="M30 38Q26 20 50 16Q74 20 70 38Q76 50 66 52Q72 40 62 34H38Q28 40 34 52Q24 50 30 38Z" fill="#6d4c41"/>
      <circle cx="50" cy="34" r="15" fill="#ffd2a8"/>${eyes(44, 32, 5.5, 57, 32, 6)}${grin(50, 40, 5)}${cheeks(39, 61, 39)}
      <path d="M34 20L36 4L43 12L50 0L57 12L64 4L66 20Z" fill="#fdd835"/><circle cx="50" cy="12" r="2.5" fill="#e53935" stroke="none"/>${dr(50, 97, 13, 18, "#4a148c")}`],
    R: ["robot", "#607d8b", () => `
      <path d="M50 14V2" stroke-width="3"/><circle cx="50" cy="2" r="4" fill="#e53935"/>
      ${leg(38, 84, 38, 96, "#78909c", 7)}${leg(62, 84, 62, 96, "#78909c", 7)}
      ${leg(22, 54, 8, 68, "#90a4ae", 6)}${leg(78, 54, 92, 40, "#90a4ae", 6)}
      <rect x="22" y="44" width="56" height="42" rx="6" fill="#b0bec5"/><circle cx="34" cy="56" r="4" fill="#ffeb3b"/><circle cx="34" cy="70" r="4" fill="#43a047"/>
      <rect x="30" y="12" width="40" height="30" rx="7" fill="#90a4ae"/><rect x="38" y="33" width="24" height="5" rx="2" fill="#37474f"/>
      <path d="M38 33V38M44 33V38M50 33V38M56 33V38" stroke="#90a4ae" stroke-width="1.5"/>${eyes(41, 24, 6, 59, 24, 6.5)}
      <ellipse cx="50" cy="12" rx="28" ry="5" fill="#e0b84a"/><path d="M38 12Q38 0 50 0Q62 0 62 12Z" fill="#e0b84a"/>${dr(56, 86, 12, 18, "#546e7a")}`],
    S: ["snake", "#2e7d32", () => `
      <ellipse cx="50" cy="86" rx="44" ry="12" fill="#66bb6a"/><path d="M14 86Q50 94 86 86" fill="none" stroke="#fdd835" stroke-width="3"/>
      <ellipse cx="50" cy="70" rx="35" ry="11" fill="#66bb6a"/><path d="M20 70Q50 78 80 70" fill="none" stroke="#fdd835" stroke-width="3"/>
      <ellipse cx="50" cy="55" rx="26" ry="10" fill="#66bb6a"/><path d="M28 55Q50 62 72 55" fill="none" stroke="#fdd835" stroke-width="3"/>
      <path d="M44 48Q40 40 46 34" fill="none" stroke="#333" stroke-width="14"/><path d="M44 48Q40 40 46 34" fill="none" stroke="#66bb6a" stroke-width="9"/>
      <ellipse cx="56" cy="28" rx="19" ry="14" fill="#66bb6a"/><path d="M74 32H86L90 28M86 32L90 36" fill="none" stroke="#e53935" stroke-width="2.5"/>
      ${eyes(50, 23, 6.5, 64, 22, 7)}<path d="M58 36Q66 38 72 33" fill="none"/>${dr(50, 97, 12, 14, "#1b5e20")}`],
    T: ["turtle", "#2e7d32", () => `
      ${leg(24, 82, 20, 96, "#9ccc65", 8)}${leg(76, 82, 80, 96, "#9ccc65", 8)}
      <path d="M86 70Q100 72 98 80Q92 82 86 78Z" fill="#9ccc65"/>
      <path d="M10 82Q12 26 54 24Q92 26 92 82Z" fill="#43a047"/><path d="M8 80H94V87H8Z" fill="#2e7d32"/>
      <g fill="none" stroke="#2e7d32" stroke-width="2.5"><polygon points="42,36 58,36 66,50 58,64 42,64 34,50"/><path d="M34 50H16M66 50H88M42 36L34 28M58 36L66 28M42 64L36 80M58 64L64 80"/></g>${shine(30, 36, 4, 7)}
      <ellipse cx="14" cy="58" rx="13" ry="12" fill="#9ccc65"/>${eyes(10, 54, 5.5, 21, 54, 6)}${grin(14, 62, 5)}${dr(50, 87, 13, 18, "#1b5e20")}`],
    U: ["underpants", "#1e88e5", () => `
      <path d="M2 10H98" fill="none" stroke="#795548" stroke-width="2"/><path d="M2 6V97M98 6V97" stroke="#6d4c41" stroke-width="4"/>
      <path d="M12 14H88V40Q88 76 74 97H58Q56 78 50 76Q44 78 42 97H26Q12 76 12 40Z" fill="#42a5f5"/><rect x="12" y="14" width="76" height="10" fill="#fff"/>
      <g fill="#e53935" stroke="none"><path d="M28 50q4 -4 8 0q-4 6 -8 0Z"/><path d="M64 44q4 -4 8 0q-4 6 -8 0Z"/><path d="M70 70q4 -4 8 0q-4 6 -8 0Z"/><path d="M22 72q4 -4 8 0q-4 6 -8 0Z"/></g>
      <path d="M26 10V20M74 10V20" stroke="#ffb300" stroke-width="5"/>${eyes(38, 36, 7, 62, 36, 8)}${grin(50, 46, 6)}${dr(50, 76, 11, 14, "#1565c0")}`],
    V: ["volcano", "#6d4c41", () => `
      <circle cx="40" cy="8" r="7" fill="#bdbdbd"/><circle cx="54" cy="4" r="9" fill="#cfcfcf"/><circle cx="66" cy="10" r="6" fill="#bdbdbd"/>
      <path d="M4 97L36 24H64L96 97Z" fill="#8d6e63"/><path d="M36 24H64L68 34Q62 30 60 40Q56 34 52 44Q48 34 44 40Q40 30 34 36Z" fill="#ff5722"/>
      <ellipse cx="50" cy="24" rx="14" ry="4" fill="#ffab40"/><path d="M20 70L30 66M72 60L80 64M60 84L70 82" stroke="#6d4c41" stroke-width="2"/>
      ${eyes(40, 54, 7, 60, 54, 8)}${grin(50, 66, 7)}${dr(50, 97, 14, 18, "#4e342e")}`],
    W: ["worm", "#d81b60", () => `
      <path d="M28 88Q20 44 48 36Q76 30 76 56" fill="none" stroke="#333" stroke-width="26" stroke-linecap="round"/><path d="M28 88Q20 44 48 36Q76 30 76 56" fill="none" stroke="#f48fb1" stroke-width="20" stroke-linecap="round"/>
      <path d="M18 70H36M20 56H38M34 40L40 52M58 30L56 46" stroke="#ec407a" stroke-width="2.5" fill="none"/>
      <circle cx="76" cy="58" r="15" fill="#f48fb1"/>${eyes(70, 54, 6, 82, 54, 6.5)}${grin(76, 63, 5)}
      <path d="M4 97Q8 76 50 74Q92 76 96 97Z" fill="#8d6e63"/><g fill="#6d4c41" stroke="none"><circle cx="24" cy="88" r="2"/><circle cx="72" cy="90" r="2"/><circle cx="60" cy="82" r="1.5"/></g>${dr(50, 97, 14, 16, "#4e342e")}`],
    X: ["box", "#a0703a", () => `
      <path d="M16 34L4 18L40 22L50 34ZM84 34L96 18L60 22L50 34Z" fill="#d7a86e"/>
      <rect x="16" y="34" width="68" height="63" fill="#c8935a"/><path d="M16 34H84" stroke-width="3"/><rect x="44" y="34" width="12" height="22" fill="#e6c48a" stroke="none"/>
      <text x="64" y="94" font-size="10" stroke="none" fill="#8d5524" font-weight="900">↑↑</text>
      ${eyes(36, 50, 8, 64, 50, 9)}${grin(50, 64, 7)}${dr(50, 97, 14, 20, "#8d5524")}`],
    Y: ["yarn", "#c2185b", () => `
      <path d="M30 6L62 44M74 4L42 44" stroke="#8d6e63" stroke-width="4"/><circle cx="30" cy="6" r="4" fill="#fdd835"/><circle cx="74" cy="4" r="4" fill="#fdd835"/>
      <path d="M82 88Q96 92 98 97" fill="none" stroke="#e57373" stroke-width="3"/>
      <circle cx="50" cy="58" r="38" fill="#e57373"/><g fill="none" stroke="#c62828" stroke-width="2"><path d="M18 40Q50 30 82 46M14 60Q50 46 86 66M20 80Q50 64 80 86M36 22Q24 58 38 94M62 22Q78 56 64 95"/></g>
      ${shine(32, 36, 5, 8)}${eyes(38, 54, 8, 62, 54, 9)}${dr(50, 96, 13, 18, "#ad1457")}`],
    Z: ["zombie", "#558b2f", () => `
      ${leg(40, 84, 38, 96, "#5d4037", 8)}${leg(60, 84, 62, 96, "#5d4037", 8)}
      ${leg(30, 50, 6, 46, "#9ccc65", 8)}${leg(70, 50, 94, 44, "#9ccc65", 8)}
      <path d="M26 46H74V82L68 88L62 82L56 88L50 82L44 88L38 82L32 88L26 82Z" fill="#7986cb"/>
      <circle cx="50" cy="28" r="21" fill="#9ccc65"/><path d="M30 20Q32 4 50 6Q68 4 70 20Q64 12 58 16Q52 8 46 16Q38 10 30 20Z" fill="#4e342e"/>
      <path d="M60 34H68M62 31V37M66 31V37" stroke-width="1.5"/>${eyes(42, 26, 7, 58, 25, 6)}<path d="M40 38Q50 46 60 38" fill="#7a1a2a"/><rect x="47" y="38" width="5" height="4" fill="#fff" stroke-width="1"/>
      ${dr(50, 82, 12, 16, "#3949ab")}`],
  };

  window.FarmPals = { word: (L) => (ART[L] || [])[0], color: (L) => (ART[L] || [])[1], art: (L) => { noDoor = true; try { return ART[L][2](); } finally { noDoor = false; } } };

  const FARM = {};
  Object.entries(ART).forEach(([L, [word, color, art]]) => {
    const l = L.toLowerCase(), k = L === "X" ? word.indexOf("x") : 0;
    FARM[`farm-${l}`] = {
      kind: "phonics", letter: L, word, color, only: "phonics", name: word.toUpperCase(),
      say: `${nameOf(L)} for ${word}!`,
      sign: `${word.slice(0, k)}<b class="vw">${word[k]}</b>${word.slice(k + 1)}`, signCls: word.length > 6 ? "sm" : "",
      art: (id) => pen() + art(id),
    };
  });

  // ---------- 🌾 The ground: a farm track, white fences, and a backdrop per screen ----------
  const THEMES = [
    { name: "BARNYARD", ico: "🐮", grass: "#9ccc65", road: "#c49a6c", edge: "#a57c4f", path: "#dcc08f" },
    { name: "DUCK POND", ico: "🦆", grass: "#8fd16a", road: "#c49a6c", edge: "#a57c4f", path: "#dcc08f" },
    { name: "CORN FIELD", ico: "🌽", grass: "#b5d66a", road: "#c49a6c", edge: "#a57c4f", path: "#dcc08f" },
    { name: "ORCHARD", ico: "🍊", grass: "#94d46e", road: "#c49a6c", edge: "#a57c4f", path: "#dcc08f" },
    { name: "VEGGIE PATCH", ico: "🍅", grass: "#a2d36a", road: "#c49a6c", edge: "#a57c4f", path: "#dcc08f" },
    { name: "WHEAT FIELD", ico: "🌾", grass: "#c5d86a", road: "#c49a6c", edge: "#a57c4f", path: "#dcc08f" },
  ];
  const hills = (c1, c2) => `<path d="M0 0H100V17Q88 23 76 17T52 18T28 16T0 19Z" fill="#b3e5fc"/><path d="M0 19Q12 9 28 15T52 16T76 12T100 16V25H0Z" fill="${c1}"/><path d="M0 21Q30 16 60 21T100 20V25H0Z" fill="${c2}"/>`;
  const BACK = [
    // 🐮 a red barn and a silo on the hill
    () => hills("#7cb342", "#689f38") + `<g stroke="#333" stroke-width=".5"><path d="M64 22V12L71 6L78 12V22Z" fill="#d32f2f"/><path d="M68 22V16H74V22Z" fill="#fff"/><rect x="80" y="6" width="6" height="16" fill="#cfd8dc"/><path d="M80 6Q83 2 86 6Z" fill="#90a4ae"/></g>`,
    // 🦆 reeds along a pond at the back
    () => hills("#81c784", "#66bb6a") + `<path d="M8 25Q40 18 70 25Z" fill="#4fc3f7"/>${[12, 16, 60, 64, 68].map((x) => `<path d="M${x} 25V18" stroke="#558b2f" stroke-width=".7"/><ellipse cx="${x}" cy="18" rx=".8" ry="2" fill="#6d4c41"/>`).join("")}`,
    // 🌽 rows of tall corn
    () => `<rect x="0" y="0" width="100" height="10" fill="#b3e5fc"/>` + [...Array(17).keys()].map((k) => { const x = k * 6 + 2;
      return `<path d="M${x} 25V6" stroke="#558b2f" stroke-width="1.2"/><path d="M${x} 14Q${x - 4} 10 ${x - 5} 13M${x} 18Q${x + 4} 14 ${x + 5} 17" fill="none" stroke="#7cb342" stroke-width="1"/><ellipse cx="${x + 1}" cy="12" rx="1.1" ry="2.6" fill="#fdd835"/>`; }).join(""),
    // 🍊 a row of fruit trees
    () => hills("#7cb342", "#689f38") + [...Array(7).keys()].map((k) => { const x = k * 15 + 6;
      return `<rect x="${x - .8}" y="17" width="1.6" height="7" fill="#6d4c41"/><circle cx="${x}" cy="14" r="5.5" fill="#43a047"/><circle cx="${x - 2}" cy="13" r=".9" fill="${k % 2 ? "#ff9800" : "#e53935"}"/><circle cx="${x + 2}" cy="15" r=".9" fill="${k % 2 ? "#ff9800" : "#e53935"}"/>`; }).join(""),
    // 🍅 rows of dug soil with sprouts
    () => `<rect x="0" y="0" width="100" height="10" fill="#b3e5fc"/>` + [...Array(4).keys()].map((r) => `<rect x="0" y="${10 + r * 3.8}" width="100" height="2.6" fill="#8d6e63"/>` +
      [...Array(16).keys()].map((k) => `<path d="M${k * 6.5 + 3 + (r % 2) * 3} ${10 + r * 3.8}l-1 -1.6M${k * 6.5 + 3 + (r % 2) * 3} ${10 + r * 3.8}l1 -1.6" stroke="#43a047" stroke-width=".6"/>`).join("")).join(""),
    // 🌾 golden wheat and a windmill
    () => `<rect x="0" y="0" width="100" height="12" fill="#b3e5fc"/><rect x="0" y="12" width="100" height="13" fill="#f2c94c"/>` +
      [...Array(25).keys()].map((k) => `<path d="M${k * 4 + 1} 25V15" stroke="#d4a017" stroke-width=".5"/>`).join("") +
      `<g stroke="#333" stroke-width=".3"><path d="M80 24L81 16H83L84 24Z" fill="#fff"/><path d="M82 16L82 11M82 16L86 16M82 16L82 21M82 16L78 16" stroke="#8d6e63" stroke-width=".9"/></g>`,
  ];
  function ground(i, s) {
    const t = s.theme, r = s.r, sl = s.slots;
    const tops = sl.filter(([, y]) => y < 60).map(([x]) => x), bots = sl.filter(([, y]) => y > 60).map(([x]) => x);
    const fence = [...Array(25).keys()].map((k) => `<rect x="${k * 4 + 1}" y="24" width="1.2" height="4.5" fill="#fff" stroke="#bbb" stroke-width=".15"/>`).join("") + `<rect x="0" y="25.4" width="100" height=".9" fill="#fff"/><rect x="0" y="27.2" width="100" height=".9" fill="#fff"/>`;
    const ruts = `<path d="M0 66H100M0 69H100" stroke="#a57c4f" stroke-width=".35" stroke-dasharray="1.2 1.2"/>`;
    const tufts = [...Array(14).keys()].map((k) => { const x = (k * 37 + i * 11) % 100, y = 30 + ((k * 23 + i * 7) % 66); return y > 61 && y < 74 ? "" : `<path d="M${x} ${y}l-.8 -1.6M${x} ${y}l0 -2M${x} ${y}l.8 -1.6" stroke="#6a9f3a" stroke-width=".35"/>`; }).join("");
    return `<svg class="ex-bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="100" fill="${t.grass}"/>${tufts}
      <rect x="46" y="${r ? 0 : 72}" width="8" height="${r ? 63 : 28}" fill="${t.path}"/>${BACK[i]()}${fence}
      <rect x="0" y="95" width="100" height="5" fill="${t.path}"/><ellipse cx="50" cy="83" rx="11" ry="9" fill="${t.path}"/>
      ${i === 1 ? `<ellipse cx="9" cy="86" rx="9" ry="6" fill="#64b5f6" stroke="#4a8fc4" stroke-width=".6"/><ellipse cx="7" cy="84" rx="3" ry="1" fill="#bbdefb"/>` : ""}
      ${tops.map((x) => `<rect x="${x - 2.5}" y="48" width="5" height="16" fill="${t.path}"/>`).join("")}${bots.map((x) => `<rect x="${x - 2.5}" y="90" width="5" height="6" fill="${t.path}"/>`).join("")}
      <rect x="0" y="63" width="100" height="9" fill="${t.road}"/><rect x="0" y="63" width="100" height=".9" fill="${t.edge}"/><rect x="0" y="71.1" width="100" height=".9" fill="${t.edge}"/>${ruts}</svg>`;
  }

  // ---------- 🐔 Animals and things: each says one of its screen's phonics pictures ("C for cat!") ----------
  // ph(s, x, y, k, emoji, word, more): the letter is the word's first (the X words end in x).
  const ph = (s, x, y, k, e, word, more = {}) => {
    const L = /^(fox|box|six)$/.test(word) ? "X" : word[0].toUpperCase();
    return { s, x, y, k, art: more.art || emo(e), words: [[word, e]], lines: [`${nameOf(L)} for ${word}!${more.noise ? ` ${more.noise}` : ""}`], act: "hop", ...more };
  };
  const hat = (items) => (window.Toys ? Toys.hat(items) : null);
  const chick = () => (TF ? TF.FOLK.chicken.art() : emo("🐔"));
  const CRITTERS = [
    // 🐮 A–E: the barnyard
    ph(0, 34, 18, 1, "🐝", "bee", { act: "fly", auto: 9000, still: true, noise: "Buzz buzz!" }),
    ph(0, 6, 44, 1.1, "🍎", "apple", { act: "grow", still: true }),
    ph(0, 44, 84, 1, "⚽", "ball", { act: "spin" }),
    ph(0, 8, 97, 1, "🐱", "cat", { act: "spin", noise: "Meow!" }),
    ph(0, 94, 98, 1, "🐶", "dog", { act: "spin", noise: "Woof!" }),
    ph(0, 57, 87, 1, "🥚", "egg", { art: chick(), noise: "Cluck cluck!", tap: (el, n, api) => api.burst(el, "🥚", 2) }),
    ph(0, 96, 44, 1, "🥕", "carrot", { act: "grow", still: true }),
    { s: 0, x: 6, y: 70, k: 1.25, art: emo("🚜"), lines: ["Brum brum!"], bub: ["BRUM BRUM!"], burst: "💨", patrol: { x2: 94, t: 22 }, flip: true },
    // 🦆 F–J: the duck pond
    ph(1, 9, 88, 0.9, "🐟", "fish", { act: "dive", nosh: true }),
    ph(1, 94, 44, 1, "🍇", "grapes", { act: "grow", still: true }),
    ph(1, 56, 84, 1, "🎸", "guitar", { act: "spin", noise: "Strum strum!" }),
    ph(1, 6, 44, 1, "🏠", "house", { still: true }),
    ph(1, 92, 97, 0.8, "🐛", "insect", { patrol: { x2: 80, t: 10 }, act: undefined }),
    ph(1, 44, 84, 0.9, "🧃", "juice", { act: "spin", noise: "Slurp!" }),
    ...(hat([["fish", "🐟"], ["goat", "🐐"], ["horse", "🐴"], ["hippo", "🦛"], ["jeans", "👖"], ["fork", "🍴"]]) ? [{ s: 1, x: 8, y: 99, k: 1, ...hat([["fish", "🐟"], ["goat", "🐐"], ["horse", "🐴"], ["hippo", "🦛"], ["jeans", "👖"], ["fork", "🍴"]]) }] : []),
    // 🌽 K–N: the corn field
    ph(2, 50, 14, 1.1, "🪁", "kite", { act: "fly", auto: 12000, still: true, nosh: true }),
    ph(2, 50, 83, 0.9, "🐭", "mouse", { patrol: { x2: 62, t: 6 }, act: undefined, noise: "Squeak!" }),
    ph(2, 8, 97, 1, "🍃", "leaf", { act: "spin", noise: "Whoosh!" }),
    ph(2, 92, 97, 1, "🥛", "milk", { act: "spin", noise: "Glug glug!" }),
    ph(2, 6, 44, 1, "🪺", "nest", { still: true }),
    ph(2, 94, 44, 1, "🍭", "lollipop", { act: "spin" }),
    // 🍊 O–R: the orchard
    ph(3, 50, 44, 1, "🍊", "orange", { act: "grow", still: true }),
    ph(3, 92, 97, 1.1, "🐷", "pig", { act: "spin", noise: "Oink oink!" }),
    ph(3, 50, 83, 1, "🐰", "rabbit", { act: "path", pts: [[50, 83], [58, 86], [44, 87]] }),
    ph(3, 8, 97, 1, "🍐", "pear", { act: "grow", still: true }),
    ph(3, 6, 44, 1, "🌈", "rainbow", { still: true }),
    ph(3, 62, 20, 1, "🚀", "rocket", { act: "fly", auto: 14000, still: true, nosh: true, noise: "Whoosh!" }),
    ph(3, 50, 98, 1, "🍕", "pizza", { act: "spin", noise: "Yum yum!" }),
    // 🍅 S–V: the veggie patch
    ph(4, 64, 16, 1.1, "☀️", "sun", { still: true, nosh: true, act: "spin" }),
    ph(4, 50, 44, 1, "🍅", "tomato", { act: "grow", still: true }),
    ph(4, 50, 83, 1, "☂️", "umbrella", { act: "spin" }),
    ph(4, 92, 97, 1, "🧦", "sock", { act: "spin", noise: "Pee-yew!" }),
    ph(4, 94, 44, 1, "🌳", "tree", { still: true }),
    ph(4, 8, 97, 1.1, "🎻", "violin", { act: "spin", noise: "La la la!" }),
    ...(K.kart ? [{ s: 4, x: 6, y: 70, k: 1.4, art: emo("🚐"), words: [["van", "🚐"]], lines: ["V for van! Beep beep!"], patrol: { x2: 94, t: 12 }, flip: true }] : []),
    // 🌾 W–Z: the wheat field
    ph(5, 8, 97, 0.9, "🦊", "fox", { act: "spin", noise: "Sneaky!" }),
    ph(5, 92, 97, 1, "🍉", "watermelon", { act: "grow", still: true }),
    ph(5, 50, 83, 1, "🪀", "yo-yo", { act: "spin" }),
    ph(5, 6, 44, 1, "🦓", "zebra", { act: "spin" }),
    ph(5, 94, 44, 1, "⌚", "watch", { act: "spin", noise: "Tick tock!" }),
    ph(5, 50, 98, 1, "🥱", "yawn", { act: "spin", noise: "Sleepy!" }),
  ];

  X.addPlace({
    id: "farm", name: "PHONICS FARM", ico: "🚜", cols: 3, rows: 2, hi: "first",
    screens: ["ABCDE", "FGHIJ", "KLMN", "OPQR", "STUV", "WXYZ"].map((g, i) => {
      const blds = g.split("").map((L) => `farm-${L.toLowerCase()}`);
      const slots = blds.length === 5 ? [[18, 52], [50, 50], [82, 52], [31, 93], [69, 93]] : [[25, 52], [75, 52], [30, 93], [70, 93]];
      return { blds, slots, c: i % 3, r: Math.floor(i / 3), label: `${g[0].toLowerCase()}–${g[g.length - 1].toLowerCase()}`, theme: THEMES[i] };
    }),
    ground,
    decor: [
      [["🌻", 26, 99, 0.6], ["🌾", 40, 99, 0.6]],
      [["🪷", 14, 90, 0.5], ["🌾", 76, 99, 0.6]],
      [["🌽", 40, 99, 0.7], ["🌽", 60, 99, 0.7]],
      [["🌳", 94, 46, 1.4], ["🌳", 4, 30, 1.2]],
      [["🥬", 40, 99, 0.6], ["🥬", 60, 99, 0.6]],
      [["🌾", 26, 99, 0.6], ["🌾", 74, 99, 0.6]],
    ],
    loot: [["hay", 22, 82, 1.3], ["🪣", 92, 80, 1], ["crate", 50, 44, 0.9], ["🛢️", 92, 78, 1], ["🧺", 92, 78, 1], ["hay", 50, 34, 1.1]],
    stars: [
      { p: "bush", x: 40, y: 30, s: 0.9, word: "RUSTLE!" },
      { p: "🪵", x: 34, y: 58, s: 1, word: "BONK!" },
      { p: "🎃", x: 8, y: 78, s: 1, word: "TA-DA!", taps: 2 },
      { p: "🌾", x: 8, y: 78, s: 1, word: "RUSTLE!" },
      { p: "xmark", x: 8, y: 80, s: 1.1, word: "DIG!", taps: 3 },
      { p: "bush", x: 8, y: 80, s: 0.9, word: "RUSTLE!" },
    ],
    folks: TF ? [{ id: "farmer", s: 0, x: 30, y: 30 }, { id: "cowboy", s: 3, x: 62, y: 58 }, { id: "chicken", s: 4, x: 36, y: 58, z: 0.7 }] : [],
    critters: CRITTERS,
    starChar: "babydragon", // 🐉 all 6 Super Stars: Baby Dragon (js/mascot.js; your idea)
    exit: { s: 0 }, bus: { s: 0, x: 61, y: 62 },
    map: { x: 50, y: 92, show: ["farm-c", "farm-p", "farm-h"] },
  }, FARM);
})();
