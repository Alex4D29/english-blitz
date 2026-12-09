// 🎁 ISLAND FINDS (2026-12-09, your idea: make the Adventure islands more fun): every level you clear for the first
// time adds something to that island's map, a themed character or toy you can tap, like the critters in Explore.
// Level 1 → find 0, …, the showdown (level 7) → find 6. Each says its English word (then a fun line on the next tap),
// shows it in a bubble, bursts an emoji and does its move. Drawn here in the town-folk style (SVG, viewBox
// 0 -6 100 106, feet on y≈98, googly eyes), reusing js/town-folk.js and js/explore-cast.js characters where they fit;
// small creatures and props are emoji. js/adventure.js places them (`FINDS[island][j]`, spots in `SPOTS`) and pops a
// new one in with a NEW! tag when you come back to the map after a first clear.
(function () {
  "use strict";
  const T = () => window.TownFolk || { FOLK: {}, eye: () => "", eyes: () => "" };
  const CA = () => window.Cast || {};
  const eye = (...a) => T().eye(...a), eyes = (...a) => T().eyes(...a);
  const S = (inner, vb = "0 -6 100 106") => `<svg viewBox="${vb}" aria-hidden="true"><g stroke="#222" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;
  const grin = (x, y, w, h) => `<path d="M${x - w / 2} ${y}Q${x} ${y + h * 2} ${x + w / 2} ${y}Z" fill="#7a1a2a"/><path d="M${x - w / 2 + 3} ${y + 1}H${x + w / 2 - 3}" stroke="#fff" stroke-width="3"/>`;
  const cheeks = (x1, x2, y) => `<ellipse cx="${x1}" cy="${y}" rx="5" ry="3" fill="#ff8a9a" stroke="none" opacity=".8"/><ellipse cx="${x2}" cy="${y}" rx="5" ry="3" fill="#ff8a9a" stroke="none" opacity=".8"/>`;
  const emo = (e) => `<span class="emo">${e}</span>`;

  // ---------- new characters (big googly eyes, big grins) ----------
  const ART = {
    frog: () => S(`<ellipse cx="50" cy="94" rx="34" ry="6" fill="#2e7d32" opacity=".35" stroke="none"/>
      <path d="M18 92Q12 70 30 66M82 92Q88 70 70 66" fill="#43a047"/><ellipse cx="50" cy="70" rx="34" ry="26" fill="#66bb6a"/><ellipse cx="50" cy="78" rx="22" ry="14" fill="#c5e1a5"/>
      <circle cx="32" cy="42" r="14" fill="#66bb6a"/><circle cx="68" cy="42" r="14" fill="#66bb6a"/>${eye(32, 40, 10)}${eye(68, 41, 8)}
      <path d="M24 62Q50 84 76 62Z" fill="#7a1a2a"/><path d="M40 70Q50 78 60 70" fill="#f48fb1" stroke="none"/>${cheeks(24, 76, 60)}
      <ellipse cx="22" cy="96" rx="12" ry="4" fill="#43a047"/><ellipse cx="78" cy="96" rx="12" ry="4" fill="#43a047"/>`),
    snake: () => S(`<path d="M14 92Q30 78 46 90Q62 100 78 86Q92 74 76 62Q60 52 64 34" fill="none" stroke="#222" stroke-width="20"/>
      <path d="M14 92Q30 78 46 90Q62 100 78 86Q92 74 76 62Q60 52 64 34" fill="none" stroke="#7cb342" stroke-width="14"/>
      <path d="M26 84l4 6M44 88l2 7M62 92l0 -7M80 82l-6 -3M76 64l-7 3" stroke="#ffeb3b" stroke-width="4"/>
      <ellipse cx="62" cy="26" rx="20" ry="16" fill="#8bc34a"/>${eye(54, 18, 8)}${eye(71, 19, 6.5)}
      <path d="M50 32Q62 40 76 30" fill="none"/><g class="k-tongue"><path d="M62 37V46M62 46L58 50M62 46L66 50" stroke="#e53935" stroke-width="2.5" fill="none"/></g>`),
    bunny: () => S(`<path d="M36 40Q26 2 38 4Q48 8 46 40Z" fill="#fff"/><path d="M38 34Q32 12 39 10Q44 12 43 34Z" fill="#f8bbd0" stroke="none"/>
      <path d="M56 38Q64 6 82 14Q86 22 64 42Z" fill="#fff"/>
      <ellipse cx="50" cy="78" rx="24" ry="20" fill="#fff"/><circle cx="50" cy="50" r="22" fill="#fff"/>${eye(41, 46, 8)}${eye(59, 47, 7)}
      <ellipse cx="50" cy="57" rx="4" ry="3" fill="#f06292"/><path d="M42 61Q50 70 58 61Z" fill="#7a1a2a"/><rect x="46" y="61" width="8" height="6" rx="1" fill="#fff" stroke-width="1.5"/>${cheeks(34, 66, 56)}
      <ellipse cx="38" cy="97" rx="10" ry="4" fill="#fff"/><ellipse cx="62" cy="97" rx="10" ry="4" fill="#fff"/>`),
    robot: () => S(`<path d="M50 14V4" fill="none"/><circle class="k-blink" cx="50" cy="3" r="4" fill="#ff5252"/>
      <rect x="26" y="14" width="48" height="34" rx="8" fill="#90a4ae"/>${eye(40, 30, 9)}${eye(61, 31, 7)}<rect x="38" y="40" width="24" height="5" rx="2" fill="#37474f"/>
      <rect x="30" y="50" width="40" height="34" rx="6" fill="#78909c"/><circle cx="42" cy="62" r="4" fill="#ffeb3b"/><circle cx="58" cy="62" r="4" fill="#4caf50"/><rect x="40" y="70" width="20" height="6" rx="2" fill="#e53935"/>
      <g class="k-g1"><path d="M30 58L14 72" stroke-width="6" fill="none"/><circle cx="13" cy="74" r="5" fill="#b0bec5"/></g><g class="k-g2"><path d="M70 58L86 72" stroke-width="6" fill="none"/><circle cx="87" cy="74" r="5" fill="#b0bec5"/></g>
      <rect x="35" y="84" width="10" height="12" fill="#546e7a"/><rect x="55" y="84" width="10" height="12" fill="#546e7a"/><rect x="31" y="94" width="16" height="5" rx="2" fill="#37474f"/><rect x="53" y="94" width="16" height="5" rx="2" fill="#37474f"/>`),
    duck: () => S(`<ellipse cx="50" cy="94" rx="36" ry="6" fill="#4fc3f7" opacity=".5" stroke="none"/>
      <path d="M14 72Q14 94 50 94Q86 94 88 70Q78 76 70 70Q66 58 52 60Q30 62 14 72Z" fill="#ffeb3b"/><path d="M14 72Q6 64 12 58Q16 66 22 66" fill="#ffeb3b"/>
      <circle cx="58" cy="40" r="22" fill="#ffeb3b"/>${eye(52, 34, 8)}${eye(68, 36, 6)}<path d="M72 46Q92 44 90 52Q84 58 70 54Z" fill="#ff9800"/><path d="M71 51H88" fill="none" stroke-width="1.5"/><ellipse cx="47" cy="47" rx="5" ry="3" fill="#ff8a9a" stroke="none" opacity=".8"/>
      <path d="M40 78Q50 86 62 76" fill="none" stroke="#f9a825" stroke-width="3"/>`),
    teddy: () => S(`<circle cx="28" cy="22" r="11" fill="#a1887f"/><circle cx="72" cy="22" r="11" fill="#a1887f"/><circle cx="28" cy="22" r="5" fill="#d7ccc8" stroke="none"/><circle cx="72" cy="22" r="5" fill="#d7ccc8" stroke="none"/>
      <ellipse cx="50" cy="76" rx="26" ry="22" fill="#a1887f"/><ellipse cx="50" cy="80" rx="15" ry="13" fill="#d7ccc8"/><circle cx="50" cy="40" r="26" fill="#a1887f"/>
      ${eye(40, 34, 8)}${eye(60, 35, 9)}<ellipse cx="50" cy="50" rx="10" ry="7" fill="#d7ccc8"/><ellipse cx="50" cy="46" rx="4" ry="3" fill="#3e2723"/><path d="M44 52Q50 58 56 52" fill="none"/>
      <path d="M38 62L50 68L62 62L62 72L50 68L38 72Z" fill="#e53935"/><ellipse cx="22" cy="72" rx="8" ry="12" fill="#a1887f"/><ellipse cx="78" cy="72" rx="8" ry="12" fill="#a1887f"/>
      <ellipse cx="36" cy="96" rx="11" ry="6" fill="#a1887f"/><ellipse cx="64" cy="96" rx="11" ry="6" fill="#a1887f"/>`),
    jackbox: () => S(`<g class="k-jack"><path d="M50 66Q40 60 50 54Q60 48 50 42Q40 36 50 30" fill="none" stroke="#9e9e9e" stroke-width="4"/>
      <circle cx="50" cy="20" r="17" fill="#fff"/>${eye(43, 17, 6.5)}${eye(58, 18, 5.5)}<circle cx="50" cy="25" r="4" fill="#e53935"/><path d="M42 29Q50 35 58 29" fill="none"/>
      <path d="M34 8L42 -2L50 6L58 -2L66 8Z" fill="#7b1fa2"/><circle cx="42" cy="-2" r="3" fill="#ffeb3b"/><circle cx="58" cy="-2" r="3" fill="#ffeb3b"/></g>
      <rect x="22" y="62" width="56" height="36" rx="3" fill="#e53935"/><rect x="22" y="62" width="56" height="6" fill="#ffeb3b"/><path d="M50 72L54 80L50 88L46 80Z" fill="#2196f3"/>
      <path d="M78 76H86V84" fill="none" stroke-width="3"/><circle cx="86" cy="86" r="3" fill="#ffeb3b"/>`),
    dog: () => S(`<g class="k-tail"><path d="M78 64Q94 50 90 40" fill="none" stroke="#222" stroke-width="9"/><path d="M78 64Q94 50 90 40" fill="none" stroke="#ffb74d" stroke-width="5"/></g>
      <ellipse cx="56" cy="72" rx="26" ry="18" fill="#ffb74d"/><rect x="36" y="80" width="10" height="17" rx="4" fill="#ffb74d"/><rect x="64" y="80" width="10" height="17" rx="4" fill="#ffb74d"/>
      <circle cx="38" cy="44" r="22" fill="#ffcc80"/><path d="M18 34Q8 52 18 60Q26 50 24 36Z" fill="#8d6e63"/><path d="M58 34Q68 52 58 60Q50 50 52 36Z" fill="#8d6e63"/>
      ${eye(31, 38, 7)}${eye(46, 39, 8)}<ellipse cx="38" cy="52" rx="6" ry="4" fill="#222"/><path d="M28 56Q38 66 48 56Z" fill="#7a1a2a"/><path d="M34 60Q38 72 44 60Z" fill="#f06292"/>
      <path d="M26 64H50" stroke="#e53935" stroke-width="4"/><circle cx="38" cy="68" r="3" fill="#ffd54f"/>`),
    cow: () => S(`<rect x="30" y="80" width="10" height="17" fill="#fff"/><rect x="62" y="80" width="10" height="17" fill="#fff"/><rect x="30" y="92" width="10" height="5" fill="#333"/><rect x="62" y="92" width="10" height="5" fill="#333"/>
      <ellipse cx="52" cy="70" rx="32" ry="18" fill="#fff"/><path d="M40 56Q48 66 38 78Q30 72 32 60Z" fill="#333" stroke="none"/><path d="M68 64Q78 70 74 80Q64 80 64 70Z" fill="#333" stroke="none"/>
      <ellipse cx="62" cy="88" rx="7" ry="4" fill="#f8bbd0"/><path d="M22 18L16 6M58 18L64 6" stroke="#ffe0b2" stroke-width="6"/>
      <ellipse cx="40" cy="36" rx="24" ry="22" fill="#fff"/><ellipse cx="16" cy="28" rx="9" ry="5" fill="#fff"/><ellipse cx="64" cy="28" rx="9" ry="5" fill="#fff"/>
      ${eye(31, 30, 8)}${eye(48, 31, 6.5)}<ellipse cx="40" cy="50" rx="17" ry="11" fill="#f8bbd0"/><circle cx="34" cy="48" r="2.5" fill="#222" stroke="none"/><circle cx="46" cy="48" r="2.5" fill="#222" stroke="none"/><path d="M34 54Q40 60 46 54" fill="none"/>
      <path d="M44 64L44 72" stroke-width="1.5"/><path d="M36 72L52 72L48 80L40 80Z" fill="#ffd54f"/>`),
    jelly: () => S(`<g class="k-legs"><path d="M28 56Q22 70 30 80Q36 90 28 98M42 58Q38 74 46 86M58 58Q62 74 54 88M72 56Q78 70 70 80Q64 90 72 96" fill="none" stroke="#ce93d8" stroke-width="5"/></g>
      <path d="M16 58Q14 16 50 14Q86 16 84 58Q76 54 68 60Q60 54 50 60Q40 54 32 60Q24 54 16 58Z" fill="#f48fb1" opacity=".92"/><path d="M28 28Q40 20 50 22" fill="none" stroke="#fff" stroke-width="4" opacity=".7"/>
      ${eye(40, 38, 8)}${eye(60, 38, 9)}<path d="M42 48Q50 56 58 48" fill="none"/>${cheeks(30, 70, 48)}`),
    dolphin: () => S(`<path d="M80 56Q98 50 96 40Q88 48 80 46Q90 34 88 26Q80 38 72 46Z" fill="#42a5f5"/>
      <path d="M8 66Q14 34 50 34Q78 34 84 58Q70 74 40 74Q22 74 8 66Z" fill="#42a5f5"/><path d="M14 66Q30 72 50 70Q70 68 80 60Q66 80 40 78Q22 78 14 66Z" fill="#e3f2fd"/>
      <path d="M44 34Q50 16 62 14Q58 26 60 36Z" fill="#1e88e5"/><path d="M8 66Q0 66 -2 62Q4 58 12 60" fill="#42a5f5"/>
      ${eye(26, 48, 8)}${eye(40, 48, 6.5)}<path d="M4 62Q18 70 30 64" fill="none"/><path d="M48 66L58 78L62 64" fill="#1e88e5"/>
      <ellipse cx="50" cy="98" rx="40" ry="5" fill="#4fc3f7" opacity=".55" stroke="none"/>`),
    alien: () => S(`<path d="M38 22L30 6M62 22L70 6" fill="none" stroke-width="3"/><circle cx="30" cy="5" r="4" fill="#ffeb3b"/><circle cx="70" cy="5" r="4" fill="#ffeb3b"/>
      <ellipse cx="50" cy="80" rx="18" ry="14" fill="#7cb342"/><path d="M34 76L20 64M66 76L80 64" fill="none" stroke="#7cb342" stroke-width="6"/>
      <ellipse cx="50" cy="44" rx="28" ry="24" fill="#9ccc65"/>${eye(36, 42, 7)}${eye(50, 34, 9)}${eye(64, 42, 6)}${grin(50, 54, 20, 6)}
      <ellipse cx="42" cy="96" rx="8" ry="4" fill="#558b2f"/><ellipse cx="58" cy="96" rx="8" ry="4" fill="#558b2f"/>`),
    astronaut: () => S(`<rect x="22" y="54" width="14" height="24" rx="4" fill="#90a4ae"/>
      <rect x="32" y="52" width="36" height="32" rx="10" fill="#eceff1"/><rect x="42" y="62" width="16" height="10" rx="2" fill="#29b6f6"/><circle cx="46" cy="67" r="2" fill="#e53935" stroke="none"/><circle cx="54" cy="67" r="2" fill="#ffeb3b" stroke="none"/>
      <path d="M32 60L20 50M68 60L80 48" fill="none" stroke="#eceff1" stroke-width="9"/><circle cx="80" cy="46" r="5" fill="#eceff1"/>
      <rect x="36" y="82" width="11" height="15" rx="4" fill="#eceff1"/><rect x="53" y="82" width="11" height="15" rx="4" fill="#eceff1"/>
      <circle cx="50" cy="32" r="24" fill="#eceff1"/><circle cx="50" cy="33" r="18" fill="#1a237e"/><circle cx="50" cy="33" r="15" fill="#ffcc80"/>${eye(44, 30, 6)}${eye(57, 31, 5)}<path d="M44 40Q50 46 56 40Z" fill="#7a1a2a"/>
      <path d="M38 22Q44 16 52 17" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/>`),
    penguin: () => S(`<path d="M36 94L28 98H44ZM64 94L56 98H72Z" fill="#ff9800"/>
      <ellipse cx="50" cy="62" rx="30" ry="36" fill="#263238"/><ellipse cx="50" cy="68" rx="20" ry="27" fill="#fff"/>
      <g class="k-wing"><path d="M22 54Q8 70 16 80Q22 70 26 66Z" fill="#263238"/></g><path d="M78 54Q92 70 84 80Q78 70 74 66Z" fill="#263238"/>
      ${eye(42, 40, 8)}${eye(58, 41, 7)}<path d="M42 50L58 50L50 60Z" fill="#ff9800"/><path d="M40 72H60" stroke="#e53935" stroke-width="7"/><path d="M58 72L64 86" stroke="#e53935" stroke-width="6"/>`),
    polarbear: () => S(`<circle cx="30" cy="22" r="9" fill="#fafafa"/><circle cx="70" cy="22" r="9" fill="#fafafa"/>
      <ellipse cx="50" cy="76" rx="30" ry="22" fill="#fafafa"/><circle cx="50" cy="42" r="26" fill="#fafafa"/>${eye(40, 36, 7)}${eye(60, 37, 8.5)}
      <ellipse cx="50" cy="52" rx="11" ry="8" fill="#eceff1"/><ellipse cx="50" cy="48" rx="5" ry="3.5" fill="#222"/><path d="M42 56Q50 64 58 56Z" fill="#7a1a2a"/>${cheeks(32, 68, 50)}
      <path d="M30 66H70" stroke="#1e88e5" stroke-width="7"/><path d="M62 66L68 80" stroke="#1e88e5" stroke-width="6"/>
      <ellipse cx="34" cy="96" rx="12" ry="5" fill="#fafafa"/><ellipse cx="66" cy="96" rx="12" ry="5" fill="#fafafa"/>`),
    yeti: () => S(`<path d="M20 92Q10 60 24 40Q20 20 50 14Q80 20 76 40Q90 60 80 92Z" fill="#e3f2fd"/>
      <path d="M24 40l-6 4M22 56l-8 2M78 56l8 2M76 40l6 4M40 14l-2 -6M60 14l2 -6" stroke="#90caf9" stroke-width="3"/>
      <ellipse cx="50" cy="42" rx="20" ry="16" fill="#90caf9"/>${eye(42, 38, 8)}${eye(59, 39, 6.5)}${grin(50, 48, 22, 7)}
      <path d="M44 48L46 52L48 48M52 48L54 52L56 48" fill="#fff" stroke-width="1.5"/>
      <g class="k-g1"><path d="M22 60Q8 50 10 36" fill="none" stroke="#e3f2fd" stroke-width="12"/></g><g class="k-g2"><path d="M78 60Q92 50 90 36" fill="none" stroke="#e3f2fd" stroke-width="12"/></g>
      <ellipse cx="36" cy="96" rx="13" ry="5" fill="#90caf9"/><ellipse cx="64" cy="96" rx="13" ry="5" fill="#90caf9"/>`),
    camel: () => S(`<rect x="28" y="70" width="8" height="27" fill="#d7a35a"/><rect x="40" y="70" width="8" height="27" fill="#d7a35a"/><rect x="58" y="70" width="8" height="27" fill="#d7a35a"/><rect x="70" y="70" width="8" height="27" fill="#d7a35a"/>
      <path d="M24 74Q22 54 36 50Q42 34 52 50Q60 34 70 50Q84 54 82 74Z" fill="#e0b46c"/><path d="M80 66Q90 64 86 56" fill="none" stroke-width="3"/>
      <path d="M24 66Q12 56 14 36" fill="none" stroke="#222" stroke-width="13"/><path d="M24 66Q12 56 14 36" fill="none" stroke="#e0b46c" stroke-width="8"/>
      <ellipse cx="18" cy="28" rx="16" ry="12" fill="#e0b46c"/>${eye(12, 22, 7)}${eye(25, 23, 5.5)}<path d="M4 34Q10 40 18 36" fill="none"/><path d="M8 18L4 10M18 16L20 8" fill="none"/>
      <rect x="40" y="44" width="24" height="7" rx="3" fill="#e53935"/>`),
    basketball: () => S(`<ellipse cx="50" cy="96" rx="22" ry="4" fill="#000" opacity=".18" stroke="none"/>
      <circle cx="50" cy="54" r="38" fill="#ff8f00"/><path d="M12 54H88M50 16V92M22 28Q40 54 22 80M78 28Q60 54 78 80" fill="none" stroke="#5d2e00" stroke-width="2.5"/>
      ${eye(38, 44, 10)}${eye(62, 45, 8)}<path d="M32 62Q50 82 68 62Z" fill="#7a1a2a"/><path d="M36 64H64" stroke="#fff" stroke-width="3"/><path d="M44 70Q50 76 56 70" fill="#f48fb1" stroke="none"/>`),
  };

  // ---------- the finds, island by island (level 1 → 7) ----------
  // { art: () => html, words: ["word", "fun line"] (first the word, then the line, in turn), bub: bubble text per line,
  //   burst, move: a CSS class (af-hop, af-spin, af-wiggle, af-swing, af-float, af-dive, af-pop, af-shake, af-launch,
  //   af-bounce, af-grow, af-slide or a Cast k-… move), sfx: "boing" | "pop" | "squeak" | "whoosh" | "ding" | "drum" | "moo", k: size }
  const folk = (id) => () => (T().FOLK[id] ? T().FOLK[id].art() : "");
  const cast = (id, ...a) => () => (CA()[id] ? CA()[id](...a) : "");
  const FINDS = {
    jungle: [
      { art: ART.frog, words: ["frog", "Ribbit! Ribbit!"], bub: ["FROG!", "RIBBIT!"], burst: "💚", move: "af-hop", sfx: "boing" },
      { art: cast("parrot"), words: ["parrot", "Hello! Hello!"], bub: ["PARROT!", "HELLO!"], burst: "🪶", move: "af-wiggle", sfx: "squeak" },
      { art: ART.snake, words: ["snake", "Hiss! Hiss!"], bub: ["SNAKE!", "HISSS!"], burst: "🐍", move: "af-wiggle", sfx: "hiss" },
      { art: cast("monkey"), words: ["monkey", "Ooh ooh! Ah ah!"], bub: ["MONKEY!", "OOH OOH!"], burst: "🍌", move: "k-hang", sfx: "boing" },
      { art: folk("spider"), words: ["spider", "I have eight legs!"], bub: ["SPIDER!", "8 LEGS!"], burst: "🕸️", move: "af-bounce", sfx: "boing" },
      { art: cast("archer"), words: ["bow and arrow", "Bullseye!"], bub: ["ARROW!", "BULLSEYE!"], burst: "🎯", move: "k-shoot", sfx: "whoosh", k: 1.5 },
      { art: folk("gorilla"), words: ["gorilla", "Bom bom bom!"], bub: ["GORILLA!", "BOM BOM!"], burst: "🥁", move: "af-shake", sfx: "drum", k: 1.15 },
    ],
    ninja: [
      { art: () => emo("🏮"), words: ["lantern", "So bright!"], bub: ["LANTERN!", "BRIGHT!"], burst: "✨", move: "af-swing", sfx: "ding" },
      { art: ART.bunny, words: ["rabbit", "Hop hop hop!"], bub: ["RABBIT!", "HOP HOP!"], burst: "🥕", move: "af-hop", sfx: "boing" },
      { art: cast("knight"), words: ["knight", "Clank clank!"], bub: ["KNIGHT!", "CLANK!"], burst: "🛡️", move: "af-hop", sfx: "drum" },
      { art: folk("thief"), words: ["thief", "Shh! Don't tell!"], bub: ["THIEF!", "SHHH!"], burst: "🪙", move: "af-slide", sfx: "whoosh" },
      { art: folk("samurai"), words: ["samurai", "Slice!"], bub: ["SAMURAI!", "SLICE!"], burst: "⚔️", move: "af-spin", sfx: "whoosh" },
      { art: cast("dragon"), words: ["dragon", "Roar!"], bub: ["DRAGON!", "ROAR!"], burst: "🔥", move: "k-fire", sfx: "roar", k: 1.3 },
      { art: folk("ninja"), words: ["ninja", "Hi-yah!"], bub: ["NINJA!", "HI-YAH!"], burst: "💨", move: "af-flip", sfx: "whoosh" },
    ],
    funfair: [
      { art: () => emo("🎢"), words: ["roller coaster", "Wheee!"], bub: ["ROLLER COASTER!", "WHEEE!"], burst: "😆", move: "af-dive", sfx: "whoosh" },
      { art: ART.robot, words: ["robot", "Beep boop!"], bub: ["ROBOT!", "BEEP BOOP!"], burst: "⚙️", move: "k-bash", sfx: "beep" },
      { art: cast("disco"), words: ["dance", "Let's dance!"], bub: ["DANCE!", "GROOVY!"], burst: "🎵", move: "af-spin", sfx: "ding" },
      { art: () => emo("🌭"), words: ["hot dog", "Yum yum!"], bub: ["HOT DOG!", "YUM!"], burst: "😋", move: "af-wiggle", sfx: "pop" },
      { art: cast("sack"), words: ["sack", "Chomp chomp!"], bub: ["SACK!", "CHOMP!"], burst: "💰", move: "af-hop", sfx: "boing" },
      { art: cast("strong"), words: ["strong", "Look at my muscles!"], bub: ["STRONG!", "MUSCLES!"], burst: "💪", move: "k-flex", sfx: "ding" },
      { art: cast("kart", "#e53935", "#66bb6a", ""), words: ["go-kart", "Vroom vroom!"], bub: ["GO-KART!", "VROOM!"], burst: "💨", move: "af-slide", sfx: "vroom", k: 1.2 },
    ],
    nursery: [
      { art: () => emo("🎁"), words: ["present", "Surprise!"], bub: ["PRESENT!", "SURPRISE!"], burst: "🎉", move: "af-pop", sfx: "pop" },
      { art: ART.duck, words: ["duck", "Quack quack!"], bub: ["DUCK!", "QUACK!"], burst: "🫧", move: "af-wiggle", sfx: "squeak" },
      { art: ART.teddy, words: ["teddy bear", "I want a hug!"], bub: ["TEDDY!", "HUG!"], burst: "💗", move: "af-hop", sfx: "boing" },
      { art: ART.jackbox, words: ["box", "Boing! Surprise!"], bub: ["BOX!", "BOING!"], burst: "⭐", move: "af-jack", sfx: "boing" },
      { art: cast("train"), words: ["train", "Choo choo!"], bub: ["TRAIN!", "CHOO CHOO!"], burst: "💨", move: "af-slide", sfx: "toot", k: 1.6 },
      { art: cast("ballerina"), words: ["ballerina", "Twirl!"], bub: ["BALLERINA!", "TWIRL!"], burst: "🎀", move: "af-spin", sfx: "ding" },
      { art: cast("mouse", "#bdbdbd"), words: ["mouse", "Squeak squeak!"], bub: ["MOUSE!", "SQUEAK!"], burst: "🧀", move: "af-hop", sfx: "squeak" },
    ],
    cottage: [
      { art: () => emo("🥕"), words: ["carrot", "Crunch crunch!"], bub: ["CARROT!", "CRUNCH!"], burst: "🥕", move: "af-grow", sfx: "pop" },
      { art: () => emo("🦋"), words: ["butterfly", "Flap flap!"], bub: ["BUTTERFLY!", "FLAP!"], burst: "🌸", move: "af-float", sfx: "squeak" },
      { art: folk("chicken"), words: ["hen", "Cluck cluck!"], bub: ["HEN!", "CLUCK!"], burst: "🥚", move: "af-hop", sfx: "cluck" },
      { art: ART.dog, words: ["dog", "Woof woof!"], bub: ["DOG!", "WOOF!"], burst: "🦴", move: "af-wag", sfx: "woof" },
      { art: folk("farmer"), words: ["farmer", "Good morning!"], bub: ["FARMER!", "MORNING!"], burst: "🌽", move: "af-hop", sfx: "ding" },
      { art: ART.cow, words: ["cow", "Moo!"], bub: ["COW!", "MOO!"], burst: "🥛", move: "af-shake", sfx: "moo", k: 1.2 },
      { art: cast("flapChicken"), words: ["chicken", "Cock-a-doodle-doo!"], bub: ["CHICKEN!", "DOODLE-DOO!"], burst: "🪶", move: "k-flap", sfx: "cluck" },
    ],
    sea: [
      { art: () => emo("🐡"), words: ["pufferfish", "Puff!"], bub: ["PUFFERFISH!", "PUFF!"], burst: "🫧", move: "af-grow", sfx: "pop" },
      { art: cast("crab"), words: ["crab", "Snip snap!"], bub: ["CRAB!", "SNIP SNAP!"], burst: "🦀", move: "af-slide", sfx: "squeak" },
      { art: ART.jelly, words: ["jellyfish", "Wobble wobble!"], bub: ["JELLYFISH!", "WOBBLE!"], burst: "🫧", move: "af-float", sfx: "boing" },
      { art: ART.dolphin, words: ["dolphin", "Splash!"], bub: ["DOLPHIN!", "SPLASH!"], burst: "💦", move: "af-dive", sfx: "splash", k: 1.2 },
      { art: folk("pirate"), words: ["pirate", "Ahoy!"], bub: ["PIRATE!", "AHOY!"], burst: "🏴‍☠️", move: "af-hop", sfx: "ding" },
      { art: () => emo("🐳"), words: ["whale", "Whoosh!"], bub: ["WHALE!", "WHOOSH!"], burst: "💦", move: "af-bounce", sfx: "splash" },
      { art: () => emo("🦭"), words: ["seal", "Arf arf!"], bub: ["SEAL!", "ARF ARF!"], burst: "🐟", move: "af-bounce", sfx: "woof" },
    ],
    space: [
      { art: () => emo("🌍"), words: ["Earth", "Hello, Earth!"], bub: ["EARTH!", "HELLO!"], burst: "✨", move: "af-spin", sfx: "ding" },
      { art: ART.alien, words: ["alien", "Hello, Earthling!"], bub: ["ALIEN!", "HELLO!"], burst: "👽", move: "af-hop", sfx: "beep" },
      { art: cast("ufo"), words: ["spaceship", "Beam me up!"], bub: ["SPACESHIP!", "BEAM!"], burst: "✨", move: "k-beam", sfx: "beep" },
      { art: ART.astronaut, words: ["astronaut", "I can float!"], bub: ["ASTRONAUT!", "FLOAT!"], burst: "⭐", move: "af-float", sfx: "whoosh" },
      { art: () => emo("🚀"), words: ["rocket", "Three, two, one, blast off!"], bub: ["ROCKET!", "BLAST OFF!"], burst: "🔥", move: "af-launch", sfx: "whoosh" },
      { art: ART.robot, words: ["robot", "Beep beep boop!"], bub: ["ROBOT!", "BEEP!"], burst: "🔩", move: "k-bash", sfx: "beep" },
      { art: () => emo("🔭"), words: ["telescope", "I can see the stars!"], bub: ["TELESCOPE!", "STARS!"], burst: "⭐", move: "af-wiggle", sfx: "ding" },
    ],
    frosty: [
      { art: () => emo("🧊"), words: ["ice", "Brrr! Cold!"], bub: ["ICE!", "BRRR!"], burst: "❄️", move: "af-shake", sfx: "ding" },
      { art: ART.penguin, words: ["penguin", "Wheee!"], bub: ["PENGUIN!", "WHEEE!"], burst: "🐟", move: "af-slide", sfx: "whoosh" },
      { art: cast("snowman"), words: ["snowman", "I love snow!"], bub: ["SNOWMAN!", "BRRR!"], burst: "❄️", move: "af-hop", sfx: "boing" },
      { art: () => emo("🏂"), words: ["snowboard", "Swoosh!"], bub: ["SNOWBOARD!", "SWOOSH!"], burst: "❄️", move: "af-flip", sfx: "whoosh" },
      { art: ART.polarbear, words: ["polar bear", "Big bear hug!"], bub: ["POLAR BEAR!", "HUG!"], burst: "💙", move: "af-hop", sfx: "roar" },
      { art: () => emo("🛷"), words: ["sled", "Wheee!"], bub: ["SLED!", "WHEEE!"], burst: "💨", move: "af-slide", sfx: "whoosh" },
      { art: ART.yeti, words: ["yeti", "Raaa! Hee hee!"], bub: ["YETI!", "RAAA!"], burst: "❄️", move: "k-bash", sfx: "roar", k: 1.15 },
    ],
    sands: [
      { art: () => emo("⛱️"), words: ["umbrella", "Nice and cool!"], bub: ["UMBRELLA!", "COOL!"], burst: "😎", move: "af-spin", sfx: "whoosh" },
      { art: ART.camel, words: ["camel", "Hump, hump!"], bub: ["CAMEL!", "HUMP!"], burst: "🌵", move: "af-hop", sfx: "boing", k: 1.2 },
      { art: folk("cowboy"), words: ["cowboy", "Yee-haw!"], bub: ["COWBOY!", "YEE-HAW!"], burst: "🤠", move: "af-hop", sfx: "ding" },
      { art: () => emo("🏰"), words: ["sandcastle", "My castle!"], bub: ["SANDCASTLE!", "MY CASTLE!"], burst: "⏳", move: "af-shake", sfx: "pop" },
      { art: cast("hula"), words: ["hula", "Aloha!"], bub: ["HULA!", "ALOHA!"], burst: "🌺", move: "af-wiggle", sfx: "ding" },
      { art: folk("digger"), words: ["dig", "I found a bone!"], bub: ["DIG!", "A BONE!"], burst: "🦴", move: "af-shake", sfx: "pop" },
      { art: () => emo("🐢"), words: ["turtle", "Slow and steady!"], bub: ["TURTLE!", "SLOW!"], burst: "💚", move: "af-slide", sfx: "squeak" },
    ],
    stadium: [
      { art: () => emo("🏆"), words: ["trophy", "We are the champions!"], bub: ["TROPHY!", "CHAMPIONS!"], burst: "✨", move: "af-hop", sfx: "ding" },
      { art: ART.basketball, words: ["basketball", "Bounce bounce!"], bub: ["BASKETBALL!", "BOUNCE!"], burst: "🏀", move: "af-bounce", sfx: "boing" },
      { art: cast("golfer"), words: ["golf", "Hole in one!"], bub: ["GOLF!", "HOLE IN ONE!"], burst: "⛳", move: "k-swing", sfx: "whoosh" },
      { art: () => emo("🥅"), words: ["goal", "Goal!"], bub: ["GOAL!", "GOOOAL!"], burst: "⚽", move: "af-shake", sfx: "ding" },
      { art: cast("keeper"), words: ["goalkeeper", "Saved!"], bub: ["KEEPER!", "SAVED!"], burst: "🧤", move: "k-save", sfx: "whoosh" },
      { art: cast("boxer"), words: ["boxing", "Pow pow!"], bub: ["BOXING!", "POW!"], burst: "🥊", move: "k-bash", sfx: "drum" },
      { art: () => emo("🏁"), words: ["flag", "Ready, set, go!"], bub: ["FLAG!", "GO GO GO!"], burst: "🎉", move: "af-swing", sfx: "ding" },
    ],
  };
  // Where the finds stand on an island map (%, their feet), clear of the level path, the shop and the decorations.
  const SPOTS = [[32, 97], [62, 97], [93, 66], [75, 46], [41, 40], [72, 24], [22, 22]];

  window.AdventureFinds = { FINDS, SPOTS, ART };
})();
