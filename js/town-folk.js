// 🏘️ ABC TOWN FOLK (the teacher's idea, 2026-11-30): characters from our games live in ABC Town (js/explore.js) and
// say or do something when tapped. Drawn here as small SVGs (viewBox 0 0 100 100, feet on y≈98), in the same
// style and colours as in their games: the Sneaky Thief, the policemen, the Shuriken Toss ninja, the cowboy, the
// Beam Knight, the Treasure Dig pirate, the Egg Catcher farmer and a chicken, the Bongo Bash gorilla, the samurai,
// the Spider Swing spider, the Doorbell Dash delivery monster and the Fossil Dig archaeologist.
// FOLK[id] = { art(), lines: [spoken lines, taken in turn], bub: [short bubble words], burst: emoji, sfx }.
(function () {
  "use strict";
  const eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle class="pp" cx="${x + r * 0.1}" cy="${y + r * 0.15}" r="${r * 0.48}" fill="#222" stroke="none"/>`;
  const eyes = (x1, y1, r1, x2, y2, r2) => eye(x1, y1, r1) + eye(x2, y2, r2);
  const grin = (x, y, w, h) => `<path d="M${x - w / 2} ${y}Q${x} ${y + h * 2} ${x + w / 2} ${y}Z" fill="#7a1a2a"/><path d="M${x - w / 2 + 3} ${y + 1}H${x + w / 2 - 3}" stroke="#fff" stroke-width="3"/>`;
  const legs = (c, sh = "#111") => `<rect x="35" y="78" width="12" height="19" rx="5" fill="${c}"/><rect x="53" y="78" width="12" height="19" rx="5" fill="${c}"/><ellipse cx="40" cy="97" rx="9" ry="4" fill="${sh}"/><ellipse cx="60" cy="97" rx="9" ry="4" fill="${sh}"/>`;
  const S = (inner) => `<svg viewBox="0 -6 100 106" aria-hidden="true"><g stroke="#222" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;

  const FOLK = {
    // 🦥 DJ Sloth (from his game): so slow that he falls asleep before the beat drops
    djsloth: { art: () => `<svg viewBox="0 -8 220 210" aria-hidden="true"><g stroke="#111" stroke-width="6" stroke-linejoin="round"><path d="M34 200 Q30 118 110 114 Q190 118 186 200Z" fill="#a5805a"/><ellipse cx="110" cy="78" rx="82" ry="66" fill="#a5805a"/><ellipse cx="110" cy="86" rx="64" ry="48" fill="#f3dfbd"/><path d="M40 78 Q60 60 92 76 Q88 104 62 104 Q46 100 40 78Z M180 78 Q160 60 128 76 Q132 104 158 104 Q174 100 180 78Z" fill="#6e4f33"/><path d="M26 82 Q18 2 110 2 Q202 2 194 82" fill="none" stroke-width="15"/><path d="M26 82 Q18 2 110 2 Q202 2 194 82" fill="none" stroke="#ff3d8b" stroke-width="6"/><rect x="8" y="62" width="30" height="48" rx="13" fill="#ff3d8b"/><rect x="182" y="62" width="30" height="48" rx="13" fill="#ff3d8b"/></g><ellipse cx="110" cy="96" rx="13" ry="9"/><path class="zz" d="M94 116 Q110 122 126 116" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round"/>${`<g stroke="#111" stroke-width="5">${eye(78, 88, 15)}${eye(142, 88, 15)}<path d="M62 86Q78 66 94 86ZM126 86Q142 66 158 86Z" fill="#6e4f33"/><rect x="14" y="150" width="192" height="46" rx="10" fill="#37474f"/><ellipse cx="62" cy="168" rx="34" ry="13" fill="#ff9ac8"/><ellipse cx="158" cy="168" rx="34" ry="13" fill="#8fe3ff"/></g><circle cx="62" cy="168" r="4"/><circle cx="158" cy="168" r="4"/>`}</svg>`,
      lines: ["Drop... the... beat... zzz!", "Party... time... zzz!"], bub: ["DROP... THE... ZZZ!", "PARTY... ZZZ!"], burst: "🎵", sfx: "bongo" },
    // 🪙 Sneaky Thief: green, an eye mask, a dark beanie with a pink pompom, a striped top, a loot sack
    thief: { art: () => S(`${legs("#2a2438")}
      <ellipse cx="80" cy="56" rx="15" ry="17" fill="#b98a54"/><path d="M74 41L86 41L80 47Z" fill="#8a6234"/><text x="80" y="63" font-size="13" text-anchor="middle" fill="#4a2f10" stroke="none" font-weight="900">$</text>
      <rect x="27" y="48" width="46" height="36" rx="14" fill="#fff"/><g stroke="none" fill="#222"><rect x="29" y="55" width="42" height="5"/><rect x="28" y="65" width="44" height="5"/><rect x="29" y="75" width="42" height="5"/></g><rect x="27" y="48" width="46" height="36" rx="14" fill="none"/>
      <circle cx="20" cy="66" r="7" fill="#6bcf5a"/><circle cx="50" cy="32" r="22" fill="#6bcf5a"/>
      <rect x="27" y="24" width="46" height="13" rx="6" fill="#16141c"/>${eyes(41, 30, 7, 60, 30, 8)}<path d="M40 44Q50 50 60 43" fill="none"/>
      <path d="M28 22Q50 -2 72 22Z" fill="#23202e"/><circle cx="50" cy="4" r="6" fill="#ff5a6e"/>`),
      lines: ["Eek! You found me!", "Oh no! Run away!"], bub: ["EEK!", "RUN!"], burst: "💨" },
    // 👮 the policemen (Spot the Imposter / Sneaky Thief guards): navy, a cap with a badge, a big pink nose, a moustache
    police: { art: () => S(`${legs("#1f2a5c")}
      <rect x="26" y="48" width="48" height="36" rx="14" fill="#2f3f86"/><polygon points="40,58 42,63 47,63 43,66 45,71 40,68 35,71 37,66 33,63 38,63" fill="#ffd23f" stroke-width="1.5"/>
      <rect x="27" y="76" width="46" height="5" fill="#111" stroke="none"/><circle cx="56" cy="62" r="2" fill="#ffd23f" stroke-width="1"/><circle cx="56" cy="70" r="2" fill="#ffd23f" stroke-width="1"/>
      <circle cx="20" cy="64" r="7" fill="#fff"/><circle cx="80" cy="64" r="7" fill="#fff"/>
      <circle cx="50" cy="32" r="20" fill="#ffd2a8"/>${eyes(42, 30, 7, 58, 30, 8)}<ellipse cx="50" cy="39" rx="6" ry="4.5" fill="#ff8fa3"/>
      <path d="M37 45Q43 40 50 44Q57 40 63 45Q57 49 50 46Q43 49 37 45Z" fill="#7a4a1c"/>
      <rect x="31" y="6" width="38" height="13" rx="4" fill="#2f3f86"/><path d="M27 20Q50 13 73 20Q50 25 27 20Z" fill="#1c2554"/><circle cx="50" cy="12" r="3.5" fill="#ffd23f" stroke-width="1.5"/>`),
      lines: ["Stop! Have you seen a thief?", "Hello! I'm on patrol!", "Who ate my doughnut?"], bub: ["STOP!", "HELLO!", "MY DOUGHNUT!"], burst: "🚨", sfx: "whistle" },
    // 🥷 the ninja: black hood, a skin-coloured eye slit with googly eyes, a red headband with tails
    ninja: { art: () => S(`${legs("#1a1a22")}
      <rect x="27" y="48" width="46" height="36" rx="14" fill="#23232c"/><path d="M28 66H72" stroke="#e8173c" stroke-width="5"/>
      <circle cx="20" cy="62" r="7" fill="#23232c"/><circle cx="80" cy="62" r="7" fill="#23232c"/>
      <path d="M72 16Q90 10 96 20M72 18Q88 22 94 30" fill="none" stroke="#e8173c" stroke-width="5"/>
      <circle cx="50" cy="30" r="23" fill="#23232c"/><rect x="29" y="22" width="42" height="15" rx="7" fill="#ffd2a8"/>${eyes(41, 29, 7, 59, 29, 8)}
      <rect x="27" y="13" width="46" height="7" fill="#e8173c"/>`),
      lines: ["Hi-yah!", "Ninja jump!"], bub: ["HI-YAH!", "NINJA!"], burst: "💨" },
    // 🤠 the cowboy: a big tan hat, googly eyes, a moustache, a red bandana, a brown vest
    cowboy: { art: () => S(`${legs("#3d5a99", "#6b3a14")}
      <rect x="27" y="48" width="46" height="36" rx="14" fill="#e9d6b0"/><path d="M27 56Q30 84 40 84V50ZM73 56Q70 84 60 84V50Z" fill="#8a5a2b"/>
      <circle cx="20" cy="64" r="7" fill="#ffd2a8"/><circle cx="80" cy="64" r="7" fill="#ffd2a8"/><rect x="80" y="62" width="14" height="5" rx="2" fill="#666"/>
      <circle cx="50" cy="34" r="20" fill="#ffd2a8"/>${eyes(42, 31, 7, 58, 31, 8)}<path d="M38 42Q44 38 50 42Q56 38 62 42Q56 47 50 44Q44 47 38 42Z" fill="#5a3510"/>
      <path d="M36 50L64 50L50 60Z" fill="#e53935"/>
      <g class="hat"><ellipse cx="50" cy="16" rx="34" ry="6" fill="#c98a3e"/><path d="M34 16Q34 -2 50 -2Q66 -2 66 16Z" fill="#c98a3e"/><path d="M35 12H65" stroke="#7a4a1c" stroke-width="4"/></g>`),
      lines: ["Howdy, partner!", "Yee-haw!"], bub: ["HOWDY!", "YEE-HAW!"], burst: "🤠" },
    // ⚔️ the Beam Knight: a tan robe, a pointed hood, googly eyes in the shadow, a glowing cyan beam sword
    knight: { art: () => S(`${legs("#5d4024")}
      <g class="sword"><path d="M78 66L96 6" stroke="#80f5ff" stroke-width="7"/><path d="M78 66L96 6" stroke="#fff" stroke-width="2.5"/><rect x="73" y="62" width="8" height="14" rx="2" fill="#9e9e9e" transform="rotate(17 77 69)"/></g>
      <path d="M26 86L34 46H66L74 86Z" fill="#c9a26b"/><path d="M50 50V86" stroke="#8d6e3f"/><rect x="34" y="66" width="32" height="5" fill="#5d4024" stroke="none"/>
      <circle cx="78" cy="68" r="7" fill="#c9a26b"/><circle cx="22" cy="68" r="7" fill="#c9a26b"/>
      <path d="M24 46Q26 6 50 2Q74 6 76 46Z" fill="#8d6e3f"/><ellipse cx="50" cy="32" rx="17" ry="15" fill="#3b2a1a"/>${eyes(43, 31, 6.5, 58, 31, 7)}<path d="M44 40Q50 44 56 40" fill="none" stroke="#fff" stroke-width="2"/>`),
      lines: ["Vrrrm! Beam sword!", "Hello! I'm the Beam Knight!", "Good knight! Zzz!"], bub: ["VRRRM!", "HELLO!", "GOOD KNIGHT!"], burst: "✨", sfx: "beam" },
    // 🏴‍☠️ the pirate (Treasure Dig): teal, a black tricorn with a skull, an eye patch, a curly moustache, a gold tooth
    pirate: { art: () => S(`${legs("#5d4037")}
      <ellipse cx="50" cy="60" rx="30" ry="28" fill="#26a69a"/><circle cx="20" cy="62" r="7" fill="#26a69a"/><circle cx="80" cy="62" r="7" fill="#26a69a"/>
      ${eye(40, 46, 9)}<path d="M50 36L68 48" stroke="#111" stroke-width="2"/><ellipse cx="60" cy="47" rx="8" ry="7" fill="#111"/>
      <path d="M34 60Q42 54 50 59Q58 54 66 60Q62 64 58 62M34 60Q38 64 42 62" fill="#3e2723"/><path d="M38 66Q50 78 62 66Z" fill="#7a1a2a"/><rect x="52" y="66" width="5" height="5" fill="#ffd23f" stroke-width="1"/>
      <path d="M16 34Q50 16 84 34Q70 28 50 30Q30 28 16 34Z" fill="#111"/><path d="M24 32Q50 0 76 32Z" fill="#111"/><circle cx="50" cy="20" r="4.5" fill="#fff" stroke="none"/>`),
      lines: ["Arrr! X marks the spot!", "Arrr! Find the treasure!"], bub: ["ARRR!", "ARRR!"], burst: "🪙" },
    // 🧑‍🌾 the farmer (Egg Catcher): a straw hat, a moustache, blue overalls
    farmer: { art: () => S(`${legs("#2e5c9a", "#5d4037")}
      <rect x="27" y="48" width="46" height="36" rx="14" fill="#e53935"/><path d="M33 60H67V84H33Z" fill="#3d7bd1"/><path d="M36 48V60M64 48V60" stroke="#3d7bd1" stroke-width="5"/><circle cx="38" cy="62" r="2" fill="#ffd23f" stroke-width="1"/><circle cx="62" cy="62" r="2" fill="#ffd23f" stroke-width="1"/>
      <circle cx="20" cy="64" r="7" fill="#ffd2a8"/><circle cx="80" cy="64" r="7" fill="#ffd2a8"/>
      <circle cx="50" cy="34" r="19" fill="#ffd2a8"/>${eyes(42, 31, 7, 58, 31, 8)}<path d="M38 42Q44 37 50 41Q56 37 62 42Q56 47 50 44Q44 47 38 42Z" fill="#a1887f"/>
      <ellipse cx="50" cy="17" rx="32" ry="6" fill="#f2d16b"/><path d="M34 17Q36 0 50 0Q64 0 66 17Z" fill="#f2d16b"/><path d="M35 13H65" stroke="#e53935" stroke-width="4"/>`),
      lines: ["Good morning!", "Hello! Want some eggs?"], bub: ["MORNING!", "HELLO!"], burst: "🌾" },
    // 🐔 a chicken (Chicken Flap / Egg Catcher)
    chicken: { art: () => S(`<path d="M44 82V96M56 82V96" stroke="#ff9800" stroke-width="4"/>
      <path d="M22 62Q20 40 40 40Q46 22 60 26Q74 30 70 50Q86 54 80 72Q72 90 46 86Q24 84 22 62Z" fill="#fff"/><path d="M30 62Q40 56 50 66Q40 74 30 62Z" fill="#eee"/>
      <path d="M56 26Q56 14 62 18Q64 10 70 16Q76 14 72 26Z" fill="#e53935"/>${eye(62, 36, 7)}<path d="M72 40L84 44L72 48Z" fill="#ffc107"/><path d="M70 50Q72 58 66 56Z" fill="#e53935"/>`),
      lines: ["Bawk bawk!", "Bawk! An egg!"], bub: ["BAWK!", "BAWK!"], burst: "🥚" },
    // 🦍 the Bongo Bash gorilla with its bongos
    gorilla: { art: () => S(`<ellipse cx="50" cy="56" rx="34" ry="32" fill="#616161"/><circle cx="16" cy="70" r="9" fill="#424242"/><circle cx="84" cy="70" r="9" fill="#424242"/>
      <ellipse cx="50" cy="48" rx="20" ry="18" fill="#d7b98a"/>${eyes(42, 40, 7, 58, 40, 8)}<ellipse cx="46" cy="50" rx="2.5" ry="2" fill="#222"/><ellipse cx="54" cy="50" rx="2.5" ry="2" fill="#222"/>
      ${grin(50, 56, 18, 4)}<path d="M28 30Q50 18 72 30" fill="none" stroke="#424242" stroke-width="6"/>
      <g class="drum"><path d="M18 76H44L40 98H22Z" fill="#a1683a"/><ellipse cx="31" cy="76" rx="13" ry="4" fill="#f5e6c8"/><path d="M56 78H82L78 98H60Z" fill="#8a5530"/><ellipse cx="69" cy="78" rx="13" ry="4" fill="#f5e6c8"/></g>`),
      lines: ["Bongo bongo!", "Ooh ooh! Bongo!", "I go bananas!"], bub: ["BONGO!", "OOH OOH!", "BANANAS!"], burst: "🎵", sfx: "bongo" },
    // 🗡️ the samurai: a red headband with tails, angry brows, a blue robe, a katana
    samurai: { art: () => S(`${legs("#2b2b3a")}
      <g class="sword"><path d="M76 70L94 12" stroke="#e0e0e0" stroke-width="5"/><path d="M73 74L79 66" stroke="#5d4037" stroke-width="7"/><path d="M71 64L83 70" stroke="#ffd23f" stroke-width="3"/></g>
      <path d="M26 86L30 48H70L74 86Z" fill="#3949ab"/><path d="M40 48L50 64L60 48" fill="#fff"/><rect x="30" y="70" width="40" height="5" fill="#222" stroke="none"/>
      <circle cx="78" cy="68" r="7" fill="#ffd2a8"/><circle cx="22" cy="66" r="7" fill="#ffd2a8"/>
      <circle cx="50" cy="30" r="20" fill="#ffd2a8"/><path d="M36 22L46 26M64 22L54 26" stroke-width="3.5"/>${eyes(42, 31, 6.5, 58, 31, 7)}<path d="M42 41Q50 38 58 41" fill="none"/>
      <path d="M30 22Q30 6 50 6Q70 6 70 22Z" fill="#222"/><ellipse cx="50" cy="4" rx="5" ry="4" fill="#222"/><rect x="29" y="16" width="42" height="6" fill="#e8173c"/><path d="M70 18L84 12M70 20L82 26" stroke="#e8173c" stroke-width="4"/>`),
      lines: ["Hai! Slice!", "Hello! I'm a samurai!", "I can slice... bread!"], bub: ["HAI!", "HELLO!", "BREAD!"], burst: "🍃", sfx: "slice" },
    // 🕷️ the Spider Swing spider: purple with yellow spots, two big googly eyes and two little ones, fangs, 8 legs
    spider: { art: () => S(`<g fill="none" stroke="#222" stroke-width="4"><path d="M30 50Q12 36 6 50M30 58Q10 56 4 68M32 66Q14 74 12 88M36 72Q26 86 28 96"/><path d="M70 50Q88 36 94 50M70 58Q90 56 96 68M68 66Q86 74 88 88M64 72Q74 86 72 96"/></g>
      <circle cx="50" cy="56" r="26" fill="#7e57c2"/><g fill="#ffd23f" stroke="none"><circle cx="34" cy="64" r="3"/><circle cx="66" cy="66" r="3.5"/><circle cx="50" cy="76" r="3"/></g>
      ${eyes(40, 50, 9, 61, 50, 10)}${eyes(32, 38, 4, 68, 38, 4.5)}<path d="M44 66L47 72L50 66L53 72L56 66" fill="#fff" stroke-width="2"/>`),
      lines: ["Thwip! Hello!", "Hang in there!", "I love the web!"], bub: ["THWIP!", "HI!", "THE WEB!"], burst: "🕸️" },
    // 🛎️ the Doorbell Dash delivery monster: teal, a red cap, a parcel
    delivery: { art: () => S(`${legs("#00695c")}
      <ellipse cx="50" cy="56" rx="28" ry="30" fill="#26c6da"/>${eyes(40, 44, 8, 60, 44, 9)}${grin(50, 56, 16, 4)}
      <path d="M24 34Q26 14 50 14Q74 14 76 34Z" fill="#e53935"/><path d="M50 34H86Q84 40 72 38H50Z" fill="#c62828"/>
      <rect x="30" y="64" width="40" height="28" rx="2" fill="#c8935a"/><path d="M50 64V92M30 74H70" stroke="#f3e0b0" stroke-width="4"/><circle cx="26" cy="74" r="7" fill="#26c6da"/><circle cx="74" cy="74" r="7" fill="#26c6da"/>`),
      lines: ["Ding dong! Delivery!", "A parcel for you!", "This one is for... me!"], bub: ["DING DONG!", "PARCEL!", "MINE!"], burst: "📦", sfx: "dingdong" },
    // 🪢 a kid with a skipping rope (ABC Town's playground, 2026-12-25)
    skipper: { art: () => S(`<path d="M18 62Q-6 112 50 104Q106 112 82 62" fill="none" stroke="#e53935" stroke-width="3.5"/>${legs("#ffcc99", "#1e88e5")}
      <rect x="29" y="48" width="42" height="36" rx="12" fill="#fdd835"/><path d="M30 70H70V84H30Z" fill="#1e88e5"/><path d="M30 56L18 62M70 56L82 62" stroke="#ffcc99" stroke-width="7"/>
      <circle cx="50" cy="32" r="21" fill="#ffcc99"/><path d="M28 32Q26 6 50 7Q74 6 72 32Q64 18 50 20Q36 18 28 32Z" fill="#5d4037"/>${eyes(42, 33, 7, 59, 32, 8)}${grin(50, 43, 18, 5)}`),
      lines: ["Skip, skip, skip!", "Come and play!"], bub: ["SKIP!", "PLAY!"], burst: "⭐" },
    // 🤡 a clown (ABC Town's funfair, 2026-12-25): orange hair, a red nose, a spotty suit, a tiny hat
    clown: { art: () => S(`${legs("#29b6f6", "#e53935")}
      <rect x="26" y="50" width="48" height="36" rx="15" fill="#fff176"/><g stroke="none"><circle cx="38" cy="64" r="4" fill="#e53935"/><circle cx="60" cy="62" r="4" fill="#1e88e5"/><circle cx="49" cy="76" r="4" fill="#43a047"/></g>
      <circle cx="19" cy="64" r="7" fill="#fff"/><circle cx="81" cy="64" r="7" fill="#fff"/><path d="M32 52L38 60L44 53L50 61L56 53L62 60L68 52Z" fill="#ec407a"/>
      <circle cx="26" cy="28" r="11" fill="#fb8c00"/><circle cx="74" cy="28" r="11" fill="#fb8c00"/><circle cx="50" cy="32" r="21" fill="#ffe0cc"/>${eyes(41, 26, 7, 59, 25, 8)}
      ${grin(50, 41, 24, 5)}<circle cx="50" cy="35" r="6" fill="#e53935"/><g class="hat"><path d="M40 13L50 -5L60 13Z" fill="#8e24aa"/><circle cx="50" cy="-3" r="3.5" fill="#fdd835"/></g>`),
      lines: ["Honk honk!", "Welcome to the funfair!", "Do I smell funny?"], bub: ["HONK!", "WELCOME!", "FUNNY?"], burst: "🎈" },
    // 🦴 the Fossil Dig archaeologist: green, round glasses, a bushy moustache, a khaki explorer's hat
    digger: { art: () => S(`${legs("#8d6e3f")}
      <ellipse cx="50" cy="58" rx="28" ry="29" fill="#66bb6a"/><circle cx="22" cy="68" r="7" fill="#66bb6a"/><circle cx="78" cy="66" r="7" fill="#66bb6a"/><path d="M80 64L92 50" stroke="#8d6e63" stroke-width="4"/><path d="M90 46L96 52L92 56Z" fill="#ffca28"/>
      ${eyes(40, 46, 8, 60, 46, 8)}<circle cx="40" cy="46" r="10" fill="none" stroke-width="3"/><circle cx="60" cy="46" r="10" fill="none" stroke-width="3"/><path d="M50 46H50" />
      <path d="M36 60Q44 54 50 58Q56 54 64 60Q58 66 50 62Q42 66 36 60Z" fill="#6d4c41"/>
      <ellipse cx="50" cy="30" rx="36" ry="6" fill="#c2a46a"/><path d="M30 30Q30 10 50 10Q70 10 70 30Z" fill="#d7bb7d"/><path d="M31 25H69" stroke="#6d4c41" stroke-width="4"/>`),
      lines: ["Look! A dinosaur bone!", "Dig, dig, dig!"], bub: ["LOOK!", "DIG DIG!"], burst: "🦴" },
  };

  window.TownFolk = { FOLK, eye, eyes };
})();
