// 🎭 THE CAST (2026-12-01, the teacher's list): characters from our games who live in 3 Letter Lake and Vocabulary
// Village (placed in js/explore-places.js): the Archery archer, Crab Kaiju, the Chicken Flap chicken, the Chicken Banana
// fusion, Go-Kart racers, the Train Tracks train, Whack-a-Mole moles, Monster Boxing's boxer, Dragon Quest's dragon and
// its A B C D heroes, Dance Off's conga dancers, Mouse Trap mice, Sack Man, Monkey Swing's monkey, Shield Breaker's
// knight, the Snowman, Test Your Strength's strongman, Penalty Kick's keeper, Space Blitz's UFO, Polly the parrot and
// Monster Golf's golfer. Same style as js/town-folk.js (SVG, viewBox 0 -6 100 106 unless wide, feet on y≈98, googly eyes).
// Their moves are CSS animations named k-… (a critter's `anim`, run by Explore's critterAct); the CSS is at the bottom.
(function () {
  "use strict";
  const T = window.TownFolk;
  if (!T) return;
  const { eye, eyes } = T;
  const S = (inner, vb = "0 -6 100 106") => `<svg viewBox="${vb}" aria-hidden="true"><g stroke="#222" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;
  const legs = (c, sh = "#222") => `<rect x="35" y="78" width="12" height="19" rx="5" fill="${c}"/><rect x="53" y="78" width="12" height="19" rx="5" fill="${c}"/><ellipse cx="40" cy="97" rx="9" ry="4" fill="${sh}"/><ellipse cx="60" cy="97" rx="9" ry="4" fill="${sh}"/>`;
  const grin = (x, y, w, h) => `<path d="M${x - w / 2} ${y}Q${x} ${y + h * 2} ${x + w / 2} ${y}Z" fill="#7a1a2a"/><path d="M${x - w / 2 + 3} ${y + 1}H${x + w / 2 - 3}" stroke="#fff" stroke-width="3"/>`;
  let uid = 0;

  const Cast = {
    // 🏹 the Archery archer, with its target on a stand (wide; the arrow flies when you tap)
    archer: () => S(`<path d="M138 98V60M150 98V60" stroke="#8d6e63" stroke-width="5"/><g class="k-tgt"><circle cx="144" cy="46" r="26" fill="#fff"/><circle cx="144" cy="46" r="19" fill="#e53935"/><circle cx="144" cy="46" r="12" fill="#fff"/><circle cx="144" cy="46" r="6" fill="#e53935"/></g>
      ${legs("#2e7d32", "#5d4037").replace(/x="35"/, 'x="21"').replace(/x="53"/, 'x="39"').replace(/cx="40"/, 'cx="26"').replace(/cx="60"/, 'cx="44"')}
      <ellipse cx="36" cy="62" rx="22" ry="24" fill="#4caf50"/><circle cx="14" cy="64" r="7" fill="#4caf50"/>
      <path d="M62 30Q76 56 62 86" fill="none" stroke="#8d6e3f" stroke-width="5"/><path d="M62 30L62 86" stroke="#fff" stroke-width="1.5"/>
      <circle cx="34" cy="38" r="17" fill="#66bb6a"/>${eyes(28, 36, 6.5, 42, 36, 7)}<path d="M28 47Q35 52 42 47" fill="none"/>
      <path d="M20 28Q34 -6 52 22Z" fill="#2e7d32"/><path d="M26 10Q14 -4 8 4Q18 8 26 14Z" fill="#e53935"/>
      <g class="k-arr"><path d="M44 62H100" stroke="#8d6e63" stroke-width="3"/><path d="M100 62L90 57V67Z" fill="#9e9e9e"/><path d="M44 62L38 57M44 62L38 67" stroke="#e53935" stroke-width="3"/></g>`, "0 -6 170 106"),
    // 🦀 Crab Kaiju: one huge googly eye on a stalk, a grille mouth, claws up
    crab: () => S(`<path d="M26 80L10 96M36 86L28 98M64 86L72 98M74 80L90 96" fill="none" stroke-width="4"/>
      <path d="M28 58Q4 56 6 32Q8 18 20 22Q24 8 34 14Q30 30 34 46Z" fill="#e53935"/><path d="M72 58Q96 56 94 32Q92 18 80 22Q76 8 66 14Q70 30 66 46Z" fill="#e53935"/>
      <ellipse cx="50" cy="70" rx="30" ry="22" fill="#e53935"/><path d="M50 52V34" stroke-width="5" fill="none"/><circle cx="50" cy="26" r="17" fill="#fff"/>${eye(50, 26, 17)}
      <rect x="35" y="68" width="30" height="11" rx="3" fill="#37474f"/><path d="M42 68V79M50 68V79M58 68V79" stroke="#90a4ae" stroke-width="2"/>
      <path d="M62 54L74 40" fill="none" stroke-width="3"/><circle class="k-blink" cx="75" cy="38" r="4.5" fill="#ffeb3b"/>`),
    // 🐓 the Chicken Flap chicken: big mismatched eyes, a wide-open beak, dangling legs
    flapChicken: () => S(`<g class="k-legs"><path d="M44 84V98M58 84V98" stroke="#ff9800" stroke-width="4"/></g>
      <path d="M20 62Q18 40 40 40Q46 20 62 24Q78 28 72 50Q90 54 82 74Q72 92 46 86Q22 84 20 62Z" fill="#fff"/><g class="k-wing"><path d="M30 60Q44 48 58 66Q42 80 30 60Z" fill="#eee"/></g>
      <path d="M54 24Q52 10 60 16Q62 6 68 14Q76 12 72 26Z" fill="#e53935"/>${eye(60, 37, 9)}${eye(77, 40, 5)}
      <path d="M72 47L94 49L72 54Z" fill="#7a1a2a"/><path d="M72 39L98 45L72 48Z" fill="#ffc107"/><path d="M72 53L95 58L72 58Z" fill="#ffc107"/><path d="M74 56Q76 68 68 64Z" fill="#e53935"/>`),
    banana: () => S(`<path d="M30 92Q8 52 34 18Q42 8 52 14Q40 46 60 86Q64 96 48 96Z" fill="#ffe135"/><rect x="38" y="4" width="11" height="12" rx="3" fill="#8d6e63"/>
      ${eyes(38, 42, 7.5, 52, 44, 6.5)}<path d="M36 58Q46 68 54 58Z" fill="#7a1a2a"/><path d="M32 66L18 74M58 68L72 62" fill="none" stroke-width="4"/>
      <ellipse cx="32" cy="97" rx="14" ry="6" fill="#e53935"/><ellipse cx="60" cy="97" rx="14" ry="6" fill="#e53935"/>`),
    chickenSmall: () => S(`<path d="M44 82V96M56 82V96" stroke="#ff9800" stroke-width="4"/><path d="M22 62Q20 40 40 40Q46 22 60 26Q74 30 70 50Q86 54 80 72Q72 90 46 86Q24 84 22 62Z" fill="#fff"/><path d="M30 62Q40 56 50 66Q40 74 30 62Z" fill="#eee"/>
      <path d="M56 26Q56 14 62 18Q64 10 70 16Q76 14 72 26Z" fill="#e53935"/>${eye(62, 36, 7)}<path d="M72 40L84 44L72 48Z" fill="#ffc107"/>`),
    // ✨ the golden Chickanana they become (the same sunglasses and crest as in the game)
    chickanana: () => S(`<circle cx="50" cy="55" r="46" fill="#fff9c4" opacity=".7" stroke="none"/><path d="M44 84V98M58 84V98" stroke="#ff9800" stroke-width="4"/>
      <path d="M20 64Q18 38 44 38Q50 16 66 22Q84 26 76 50Q92 56 84 76Q70 94 46 88Q22 86 20 64Z" fill="#ffd54f"/><path d="M32 66Q46 52 62 70Q46 82 32 66Z" fill="#fff59d"/>
      <path d="M50 22L56 4L62 18L72 6L72 24Z" fill="#fff176"/><rect x="42" y="30" width="16" height="11" rx="4" fill="#111"/><rect x="62" y="32" width="17" height="11" rx="4" fill="#111"/><path d="M58 36H62" stroke-width="3"/>
      <path d="M76 46L96 50L76 56Z" fill="#ff9800"/><path d="M82 8L84 14M92 14L86 18" stroke="#ffeb3b" stroke-width="3"/>`),
    // 🏎️ a go-kart racer (body colour, driver colour, hat)
    kart: (c, skin, hat) => S(`<path d="M6 70H94L86 88H14Z" fill="${c}"/><rect x="12" y="60" width="14" height="12" fill="${c}"/><circle cx="26" cy="90" r="10" fill="#333"/><circle cx="76" cy="90" r="10" fill="#333"/><circle cx="26" cy="90" r="4" fill="#bbb" stroke="none"/><circle cx="76" cy="90" r="4" fill="#bbb" stroke="none"/>
      <rect x="40" y="56" width="26" height="16" rx="6" fill="${skin}"/><circle cx="54" cy="40" r="19" fill="${skin}"/>${eyes(46, 38, 7, 62, 38, 8)}<path d="M46 50Q54 58 62 50Z" fill="#7a1a2a"/>${hat}
      <path d="M2 80L-6 76M2 84L-8 86" stroke="#fff" stroke-width="3"/>`),
    // 🚂 the Train Tracks engine and a carriage (wide)
    train: () => S(`<rect x="0" y="95" width="200" height="4" fill="#795548"/>
      <rect x="6" y="48" width="86" height="34" rx="7" fill="#42a5f5"/><rect x="16" y="56" width="18" height="14" rx="3" fill="#e1f5fe"/><rect x="42" y="56" width="18" height="14" rx="3" fill="#e1f5fe"/><rect x="68" y="56" width="16" height="14" rx="3" fill="#e1f5fe"/>
      <path d="M92 74H104" fill="none" stroke-width="4"/><circle cx="26" cy="88" r="9" fill="#e53935"/><circle cx="72" cy="88" r="9" fill="#e53935"/>
      <rect x="104" y="48" width="88" height="34" rx="14" fill="#ff9800"/><rect x="104" y="24" width="34" height="28" rx="4" fill="#ff7043"/><rect x="168" y="24" width="14" height="26" fill="#333"/><ellipse cx="175" cy="22" rx="12" ry="5" fill="#333"/>
      <circle class="k-puff" cx="176" cy="8" r="7" fill="#fff" stroke="none" opacity=".8"/>${eyes(152, 60, 8, 174, 60, 9)}<path d="M150 72Q164 84 180 72Z" fill="#7a1a2a"/><rect x="188" y="74" width="10" height="9" fill="#ffd54f"/>
      <circle cx="122" cy="88" r="10" fill="#e53935"/><circle cx="150" cy="88" r="10" fill="#e53935"/><circle cx="178" cy="88" r="10" fill="#e53935"/>`, "0 -6 200 106"),
    // 🔨 a Whack-a-Mole mole, popping out of its hole
    mole: () => { const id = `cm${uid++}`; return S(`<clipPath id="${id}"><rect x="-20" y="-20" width="140" height="102"/></clipPath><ellipse cx="50" cy="88" rx="40" ry="11" fill="#3e2723"/>
      <g clip-path="url(#${id})"><g class="k-mole"><ellipse cx="50" cy="64" rx="24" ry="27" fill="#795548"/><ellipse cx="50" cy="73" rx="15" ry="11" fill="#d7b98a"/><ellipse cx="50" cy="63" rx="6.5" ry="5" fill="#f48fb1"/>
      ${eyes(39, 48, 7, 61, 48, 7)}<path d="M44 76Q50 82 56 76" fill="none"/><circle cx="26" cy="78" r="7" fill="#a1887f"/><circle cx="74" cy="78" r="7" fill="#a1887f"/></g></g>
      <path d="M6 100Q10 80 50 78Q90 80 94 100Z" fill="#8d6e63"/>`); },
    // 🥊 Monster Boxing's boxer
    boxer: () => S(`${legs("#66bb6a", "#1565c0")}<rect x="30" y="68" width="40" height="18" rx="5" fill="#1e88e5"/><ellipse cx="50" cy="48" rx="25" ry="28" fill="#66bb6a"/>
      <path d="M32 28L46 36M68 28L54 36" stroke-width="4"/>${eyes(41, 38, 7.5, 59, 38, 8)}${grin(50, 54, 22, 5)}
      <g class="k-g1"><circle cx="16" cy="56" r="13" fill="#1e88e5"/><rect x="24" y="56" width="10" height="6" fill="#66bb6a"/></g><g class="k-g2"><circle cx="84" cy="56" r="13" fill="#1e88e5"/><rect x="66" y="56" width="10" height="6" fill="#66bb6a"/></g>`),
    // 🐉 Dragon Quest's purple dragon, breathing fire when tapped
    dragon: () => S(`<path d="M72 84Q98 88 94 62Q92 72 80 74" fill="#8e24aa"/><path d="M24 56Q-4 40 4 12Q22 26 34 42Z" fill="#6a1b9a"/><path d="M76 56Q104 40 96 12Q78 26 66 42Z" fill="#6a1b9a"/>
      <ellipse cx="50" cy="68" rx="28" ry="27" fill="#8e24aa"/><ellipse cx="50" cy="74" rx="17" ry="18" fill="#e1bee7"/><path d="M36 74H64M38 82H62" stroke="#ba68c8" stroke-width="2" fill="none"/>
      <ellipse cx="38" cy="96" rx="12" ry="5" fill="#6a1b9a"/><ellipse cx="62" cy="96" rx="12" ry="5" fill="#6a1b9a"/>
      <path d="M32 22L26 2L42 14ZM68 22L74 2L58 14Z" fill="#fff59d"/><circle cx="50" cy="34" r="22" fill="#9c27b0"/>${eyes(41, 26, 8, 60, 26, 8.5)}
      <ellipse cx="50" cy="44" rx="13" ry="9" fill="#ba68c8"/><circle cx="45" cy="42" r="1.8" fill="#222" stroke="none"/><circle cx="55" cy="42" r="1.8" fill="#222" stroke="none"/>
      <g class="k-fireg"><path d="M52 50Q70 44 88 54Q100 60 96 74Q84 66 76 74Q66 62 54 58Z" fill="#ff9800"/><path d="M56 54Q70 52 84 60Q76 64 70 68Q64 60 56 58Z" fill="#ffee58" stroke="none"/></g>`),
    // 🔤 a Dragon Quest hero: a pixel-style letter with googly eyes, arms, legs and its weapon
    hero: (L, c, weapon) => S(`<path d="M38 88V98M62 88V98" stroke-width="5" fill="none"/><path d="M24 58L10 72" fill="none" stroke-width="4"/>${weapon}
      <text x="50" y="88" font-size="80" font-weight="900" font-family="Courier New,monospace" text-anchor="middle" fill="${c}" stroke="#222" stroke-width="3.5" paint-order="stroke" style="paint-order:stroke">${L}</text>${eyes(40, 12, 6.5, 60, 12, 7)}`),
    // 💃 Dance Off's conga dancers
    disco: () => S(`${legs("#7b1fa2", "#fdd835")}<ellipse cx="50" cy="66" rx="21" ry="25" fill="#ec407a"/><path d="M30 56L14 34M70 56L86 34" stroke="#ffd2a8" stroke-width="6" fill="none"/>
      ${["#e53935", "#fb8c00", "#fdd835", "#43a047", "#1e88e5", "#8e24aa", "#e53935"].map((c, i) => `<circle cx="${22 + i * 9.4}" cy="${i % 2 ? 22 : 26}" r="11" fill="${c}"/>`).join("")}<circle cx="50" cy="32" r="17" fill="#ffd2a8"/>${eyes(43, 31, 6, 58, 31, 6.5)}<path d="M42 40Q50 48 58 40Z" fill="#7a1a2a"/>`),
    ballerina: () => S(`<path d="M42 78L40 96M58 78L60 96" stroke="#f8bbd0" stroke-width="6" fill="none"/><ellipse cx="40" cy="97" rx="7" ry="3" fill="#f48fb1"/><ellipse cx="60" cy="97" rx="7" ry="3" fill="#f48fb1"/>
      <rect x="38" y="46" width="24" height="32" rx="9" fill="#f06292"/><path d="M18 80Q50 60 82 80Q50 94 18 80Z" fill="#f8bbd0"/><path d="M38 52L22 36M62 52L78 30" stroke="#ffd2a8" stroke-width="5" fill="none"/>
      <circle cx="50" cy="30" r="16" fill="#ffd2a8"/><circle cx="50" cy="10" r="8" fill="#5d4037"/><path d="M34 26Q50 8 66 26" fill="#5d4037"/>${eyes(43, 31, 5.5, 57, 31, 6)}<path d="M44 40Q50 45 56 40" fill="none"/>`),
    hula: () => S(`${legs("#ffd2a8", "#ffd2a8")}<g stroke="#2e7d32" stroke-width="3" fill="none">${[...Array(9).keys()].map((i) => `<path d="M${30 + i * 5} 64L${26 + i * 6.5} 92"/>`).join("")}</g>
      <rect x="31" y="50" width="38" height="18" rx="6" fill="#26a69a"/><path d="M32 48Q50 62 68 48" fill="none" stroke="#ff7043" stroke-width="4"/><path d="M32 54L16 42M68 54L84 66" stroke="#ffd2a8" stroke-width="6" fill="none"/>
      <circle cx="50" cy="30" r="17" fill="#ffd2a8"/><path d="M33 28Q34 8 50 8Q66 8 67 28Q58 16 50 18Q42 16 33 28Z" fill="#3e2723"/><circle cx="62" cy="14" r="6" fill="#ff5252"/>${eyes(43, 31, 5.5, 57, 31, 6)}<path d="M43 39Q50 46 57 39Z" fill="#7a1a2a"/>`),
    // 🐭 a Mouse Trap mouse (its tint)
    mouse: (c) => S(`<path d="M72 90Q96 92 92 66" fill="none" stroke="#f48fb1" stroke-width="4"/><ellipse cx="50" cy="84" rx="21" ry="14" fill="${c}"/><circle cx="26" cy="30" r="17" fill="${c}"/><circle cx="26" cy="30" r="9" fill="#f8bbd0" stroke="none"/><circle cx="74" cy="30" r="17" fill="${c}"/><circle cx="74" cy="30" r="9" fill="#f8bbd0" stroke="none"/>
      <ellipse cx="50" cy="54" rx="29" ry="25" fill="${c}"/>${eyes(40, 46, 8, 60, 46, 8.5)}<circle cx="50" cy="60" r="5.5" fill="#f06292"/><rect x="45" y="67" width="10" height="9" rx="1" fill="#fff"/><path d="M26 58L10 54M26 62L10 66M74 58L90 54M74 62L90 66" stroke-width="1.5" fill="none"/>`),
    // 💰 Sack Man: a burlap sack with a rope tie and a chomping mouth
    sack: () => S(`<ellipse cx="38" cy="98" rx="11" ry="4" fill="#795548"/><ellipse cx="62" cy="98" rx="11" ry="4" fill="#795548"/>
      <path d="M26 40Q16 70 24 92Q50 102 76 92Q84 70 74 40Q60 30 50 36Q40 30 26 40Z" fill="#c9a063"/><path d="M34 40Q22 24 32 14Q40 26 46 36Z" fill="#c9a063"/><path d="M66 40Q78 24 68 14Q60 26 54 36Z" fill="#c9a063"/>
      <path d="M36 38Q50 48 64 38" fill="none" stroke="#6d4c41" stroke-width="5"/><rect x="58" y="70" width="12" height="12" fill="#a1887f" stroke-width="1.5"/>${eyes(40, 56, 8.5, 60, 56, 9.5)}<path d="M36 72Q50 92 64 72Z" fill="#7a1a2a"/><path d="M42 73H58" stroke="#fff" stroke-width="3"/>`),
    // 🐒 Monkey Swing's monkey
    monkey: () => S(`<path d="M72 86Q98 84 92 56Q90 68 78 70" fill="none" stroke="#6d4c41" stroke-width="5"/><ellipse cx="50" cy="68" rx="24" ry="26" fill="#8d6e63"/><ellipse cx="50" cy="74" rx="14" ry="16" fill="#d7b98a"/>
      <path d="M26 56Q10 62 14 92M74 56Q92 50 90 24" fill="none" stroke="#8d6e63" stroke-width="8"/><ellipse cx="38" cy="97" rx="11" ry="4" fill="#6d4c41"/><ellipse cx="62" cy="97" rx="11" ry="4" fill="#6d4c41"/>
      <circle cx="26" cy="30" r="9" fill="#8d6e63"/><circle cx="74" cy="30" r="9" fill="#8d6e63"/><circle cx="50" cy="32" r="20" fill="#8d6e63"/><ellipse cx="50" cy="38" rx="14" ry="12" fill="#d7b98a"/>${eyes(42, 28, 7, 58, 28, 7.5)}<path d="M42 42Q50 49 58 42" fill="none"/>`),
    // 🛡️ Shield Breaker's knight: tin helmet, red plume, a curly ginger moustache, a ★, a blue shield
    knight: () => S(`<path d="M40 82Q36 90 42 97M60 82Q64 90 58 97" fill="none" stroke="#90a4ae" stroke-width="6"/><rect x="30" y="56" width="40" height="28" rx="10" fill="#cfd8dc"/>
      <polygon points="50,60 53,67 60,67 54,72 56,79 50,75 44,79 46,72 40,67 47,67" fill="#ffd23f" stroke-width="1.5"/>
      <path d="M70 52H98V72Q98 90 84 96Q70 90 70 72Z" fill="#1e88e5"/><path d="M84 56V92M72 72H96" stroke="#fff" stroke-width="3" fill="none"/>
      <path d="M28 46Q28 10 50 8Q72 10 72 46Z" fill="#b0bec5"/><path d="M50 8Q42 -6 54 -4Q62 -6 60 8Z" fill="#e53935"/><rect x="31" y="30" width="38" height="15" rx="5" fill="#455a64"/>${eyes(42, 37, 6.5, 58, 37, 7)}
      <path d="M30 56Q38 46 50 54Q62 46 70 56Q62 60 54 56Q50 64 46 56Q38 60 30 56Z" fill="#e67e22"/>`),
    // ⛄ the Snowman: a top hat, a GIANT carrot
    snowman: () => S(`<circle cx="50" cy="76" r="22" fill="#fff"/><circle cx="50" cy="48" r="16" fill="#fff"/><circle cx="50" cy="26" r="14" fill="#fff"/>
      <path d="M34 52L10 40M12 40L6 32M12 40L4 42M66 52L90 62" stroke="#6d4c41" stroke-width="3" fill="none"/><circle cx="50" cy="54" r="2.5" fill="#333"/><circle cx="50" cy="64" r="2.5" fill="#333"/>
      <rect x="39" y="2" width="22" height="12" fill="#333"/><rect x="33" y="12" width="34" height="4" rx="2" fill="#333"/><rect x="39" y="9" width="22" height="3" fill="#e53935" stroke="none"/>
      ${eyes(43, 24, 6.5, 58, 25, 5.5)}<path d="M52 29L96 34L52 38Z" fill="#ff7043"/><path d="M42 36Q50 44 58 36" fill="none"/>`),
    // 💪 the Test Your Strength strongman: bare pecs, a six-pack, a giant mallet
    strong: () => S(`${legs("#8e24aa", "#4a148c")}<g class="k-mal"><rect x="86" y="30" width="7" height="56" rx="3" fill="#8d6e63"/><rect x="74" y="14" width="30" height="22" rx="4" fill="#e53935"/></g>
      <ellipse cx="50" cy="58" rx="31" ry="30" fill="#ab47bc"/><path d="M30 50Q40 62 50 52Q60 62 70 50" fill="none"/><path d="M50 56V84M38 68H62M38 76H62" stroke-width="1.8" fill="none"/><circle cx="50" cy="84" r="2" fill="#7b1fa2" stroke-width="1"/>
      <circle cx="16" cy="56" r="14" fill="#ab47bc"/><circle cx="84" cy="60" r="12" fill="#8e24aa"/><circle cx="50" cy="30" r="18" fill="#ba68c8"/>
      <path d="M33 22L47 30M67 22L53 30" stroke-width="4.5"/>${eyes(42, 32, 6.5, 58, 32, 7)}${grin(50, 42, 14, 3)}`),
    // 🥅 Penalty Kick's goalkeeper: big white gloves, a yellow belt
    keeper: () => S(`${legs("#5e35b1", "#fff")}<ellipse cx="50" cy="58" rx="25" ry="28" fill="#7e57c2"/><rect x="26" y="66" width="48" height="9" fill="#ffd23f"/>
      <circle cx="14" cy="42" r="15" fill="#fff"/><circle cx="86" cy="42" r="15" fill="#fff"/><path d="M8 38H20M80 38H92" stroke-width="1.5"/>
      ${eyes(41, 38, 7.5, 59, 38, 8)}<path d="M33 28L46 33M67 28L54 33" stroke-width="3.5"/>${grin(50, 50, 16, 4)}<path d="M40 14L50 4L60 14" fill="none" stroke-width="3"/>`),
    // 🛸 Space Blitz's UFO, with its beam down to the ground
    ufo: () => S(`<path d="M34 54L10 98H90L66 54Z" fill="#fff59d" opacity=".6" stroke="none" class="k-beamg"/><ellipse cx="50" cy="97" rx="38" ry="4" fill="#fff59d" opacity=".8" stroke="none"/>
      <g class="k-ufo"><path d="M28 40Q28 10 50 10Q72 10 72 40Z" fill="#b3e5fc"/><circle cx="50" cy="30" r="11" fill="#66bb6a"/>${eyes(45, 28, 4.5, 56, 28, 4.5)}<path d="M46 36Q50 40 54 36" fill="none" stroke-width="1.5"/><ellipse cx="50" cy="44" rx="42" ry="12" fill="#90a4ae"/>
      <circle cx="22" cy="46" r="3.5" fill="#ffeb3b"/><circle cx="50" cy="52" r="3.5" fill="#ff5252"/><circle cx="78" cy="46" r="3.5" fill="#69f0ae"/></g>`),
    // 🦜 Polly, the pirate parrot on her perch
    parrot: () => S(`<path d="M50 98V72" stroke="#795548" stroke-width="5" fill="none"/><rect x="26" y="68" width="48" height="6" rx="3" fill="#8d6e63"/>
      <path d="M44 62L38 92M56 62L62 92" stroke="#43a047" stroke-width="6" fill="none"/><ellipse cx="50" cy="44" rx="21" ry="24" fill="#e53935"/><g class="k-wing"><path d="M30 38Q22 62 40 68Q44 50 36 36Z" fill="#43a047"/></g>
      <circle cx="52" cy="22" r="15" fill="#e53935"/><ellipse cx="46" cy="20" rx="7.5" ry="6" fill="#111"/>${eye(60, 20, 6.5)}<path d="M58 22Q86 18 80 42Q68 40 62 30Z" fill="#ffc107"/><path d="M38 12L30 2L46 8Z" fill="#43a047"/>`),
    // ⛳ Monster Golf's golfer: a red flat cap, a club, a ball
    golfer: () => S(`${legs("#42a5f5", "#fff").replace(/x="35"/, 'x="31"').replace(/x="53"/, 'x="49"').replace(/cx="40"/, 'cx="36"').replace(/cx="60"/, 'cx="54"')}
      <ellipse cx="44" cy="62" rx="22" ry="26" fill="#42a5f5"/><circle cx="44" cy="38" r="18" fill="#64b5f6"/>${eyes(37, 37, 6.5, 52, 37, 7)}<path d="M37 47Q45 54 52 47Z" fill="#7a1a2a"/>
      <path d="M25 30Q44 12 64 30Z" fill="#e53935"/><rect x="54" y="28" width="22" height="5" rx="2" fill="#c62828"/>
      <g class="k-club"><path d="M62 52L80 94" stroke="#9e9e9e" stroke-width="4" fill="none"/><path d="M80 94L94 92" stroke="#616161" stroke-width="6" fill="none"/></g><circle class="k-ball" cx="90" cy="98" r="4.5" fill="#fff"/>`),
  };

  // 🎬 their moves (a critter's `anim`)
  const css = document.createElement("style");
  css.textContent = `
:is(#explore,#adventure) .k-mole,:is(#explore,#adventure) .k-ufo,:is(#explore,#adventure) .k-mole,:is(#explore,#adventure) .k-wing,:is(#explore,#adventure) .k-legs,:is(#explore,#adventure) .k-g1,:is(#explore,#adventure) .k-g2,:is(#explore,#adventure) .k-mal,:is(#explore,#adventure) .k-club,:is(#explore,#adventure) .k-ball,:is(#explore,#adventure) .k-tgt,:is(#explore,#adventure) .k-arr,:is(#explore,#adventure) .k-fireg,:is(#explore,#adventure) .k-beamg{transform-box:fill-box}
:is(#explore,#adventure) .k-mole{transform:translateY(40px)}
:is(#explore,#adventure) .cr.k-pop .k-mole{animation:kPop 1.4s ease-in-out}
@keyframes kPop{0%{transform:translateY(40px)}18%,72%{transform:translateY(-4px)}86%,100%{transform:translateY(40px)}}
:is(#explore,#adventure) .k-arr{transform:translateX(-4px)}
:is(#explore,#adventure) .cr.k-shoot .k-arr{animation:kArrow 1.6s ease-in}
:is(#explore,#adventure) .cr.k-shoot .k-tgt{animation:kWobble 1.6s;transform-origin:50% 100%}
@keyframes kArrow{0%,18%{transform:translateX(-12px)}50%,88%{transform:translateX(56px)}100%{transform:translateX(56px);opacity:0}}
@keyframes kWobble{0%,45%{transform:rotate(0)}52%{transform:rotate(-8deg)}62%{transform:rotate(6deg)}74%{transform:rotate(-3deg)}100%{transform:rotate(0)}}
:is(#explore,#adventure) .cr.k-fire .k-fireg{animation:kFire 1.2s ease-out}
:is(#explore,#adventure) .k-fireg{opacity:0;transform-origin:0% 50%}
@keyframes kFire{0%{opacity:0;transform:scale(.2)}20%,70%{opacity:1;transform:scale(1.15)}100%{opacity:0;transform:scale(1.3)}}
:is(#explore,#adventure) .cr.k-flap .fo-in{animation:kFlap 1.3s ease-in-out}
:is(#explore,#adventure) .cr.k-flap .k-wing{animation:kWing .18s ease-in-out 7 alternate;transform-origin:30% 50%}
:is(#explore,#adventure) .cr.k-flap .k-legs{animation:kLegs .18s ease-in-out 7 alternate}
@keyframes kFlap{0%{transform:translateY(0)}30%{transform:translateY(-110%) rotate(-10deg)}55%{transform:translateY(-70%) rotate(8deg)}100%{transform:translateY(0)}}
@keyframes kWing{to{transform:rotate(-40deg)}}@keyframes kLegs{to{transform:translateY(-8%)}}
:is(#explore,#adventure) .cr.k-beam .k-ufo{animation:kUfo 1.6s ease-in-out}
:is(#explore,#adventure) .cr.k-beam .k-beamg{animation:kBeam 1.6s ease-in-out}
@keyframes kUfo{30%,70%{transform:translateY(-14%) rotate(-6deg)}50%{transform:translateY(-14%) rotate(6deg)}}
@keyframes kBeam{0%,100%{opacity:.6}25%,75%{opacity:1}50%{opacity:.3}}
:is(#explore,#adventure) .cr.k-save .fo-in{animation:kSave .9s ease-in-out}
@keyframes kSave{35%{transform:translate(-40%,-30%) rotate(-55deg)}65%{transform:translate(-40%,-30%) rotate(-55deg)}100%{transform:none}}
:is(#explore,#adventure) .cr.k-bash .k-g1{animation:kJabL .35s ease-out 3;transform-origin:100% 50%}
:is(#explore,#adventure) .cr.k-bash .k-g2{animation:kJabR .35s ease-out 3 .17s;transform-origin:0 50%}
@keyframes kJabL{50%{transform:translate(40%,-10%) scale(1.3)}}@keyframes kJabR{50%{transform:translate(-40%,-10%) scale(1.3)}}
:is(#explore,#adventure) .cr.k-flex .fo-in{animation:kFlex 1.2s ease-in-out}
:is(#explore,#adventure) .cr.k-flex .k-mal{animation:kMal 1.2s ease-in;transform-origin:50% 100%}
@keyframes kFlex{20%,60%{transform:scale(1.2,1.1)}100%{transform:none}}
@keyframes kMal{0%{transform:rotate(-40deg)}45%{transform:rotate(-40deg)}60%{transform:rotate(60deg)}100%{transform:rotate(0)}}
:is(#explore,#adventure) .cr.k-swing .k-club{animation:kClub 1s ease-in-out;transform-origin:20% 0}
:is(#explore,#adventure) .cr.k-swing .k-ball{animation:kBall 1.4s ease-out}
@keyframes kClub{0%{transform:rotate(0)}35%{transform:rotate(55deg)}55%{transform:rotate(-70deg)}100%{transform:rotate(0)}}
@keyframes kBall{0%,50%{transform:translate(0,0);opacity:1}85%{transform:translate(70px,-60px);opacity:1}100%{transform:translate(90px,0);opacity:0}}
:is(#explore,#adventure) .cr.k-hang .fo-in{animation:kHang 1.3s ease-in-out;transform-origin:50% 0}
@keyframes kHang{25%{transform:translateY(-30%) rotate(-25deg)}60%{transform:translateY(-10%) rotate(20deg)}100%{transform:none}}
:is(#explore,#adventure) .k-blink{animation:kBlink 1s steps(2) infinite}
@keyframes kBlink{50%{fill:#7a1a2a}}
:is(#explore,#adventure) .k-puff{animation:kPuff 1.2s ease-out infinite}
@keyframes kPuff{from{transform:translate(0,0) scale(.5);opacity:.9}to{transform:translate(-14px,-24px) scale(1.6);opacity:0}}
/* 🐔🍌 the chicken and the banana dance, then fuse */
:is(#explore,#adventure) .cb{display:block;position:relative}
:is(#explore,#adventure) .cb-a{display:flex;align-items:flex-end;justify-content:center;transition:opacity .25s,transform .25s}
:is(#explore,#adventure) .cb-a svg{width:44%}
:is(#explore,#adventure) .cb-f{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:center;opacity:0;transform:scale(.3);transition:opacity .3s,transform .4s}
:is(#explore,#adventure) .cb-f svg{width:62%}
:is(#explore,#adventure) .cb.dance .cb-a svg:first-child{animation:cbDance .35s ease-in-out infinite alternate}
:is(#explore,#adventure) .cb.dance .cb-a svg:last-child{animation:cbDance .35s ease-in-out infinite alternate-reverse}
:is(#explore,#adventure) .cb.fused .cb-a{opacity:0;transform:scale(.4)}
:is(#explore,#adventure) .cb.fused .cb-f{opacity:1;transform:scale(1);animation:cbShine 1s ease-in-out infinite alternate}
@keyframes cbDance{from{transform:translateY(0) rotate(-12deg)}to{transform:translateY(-12%) rotate(12deg)}}
@keyframes cbShine{to{filter:drop-shadow(0 0 8px #ffeb3b)}}
`;
  document.head.appendChild(css);

  // The chicken and banana in one critter: tap to dance, then fuse into the Chickanana; tap again to split
  Cast.fusion = () => `<span class="cb"><span class="cb-a">${Cast.chickenSmall()}${Cast.banana()}</span><span class="cb-f">${Cast.chickanana()}</span></span>`;
  window.Cast = Cast;
})();
