// 🏞️ 3 LETTER LAKE and 🏡 VOCABULARY VILLAGE (2026-12-01, your design): two more places on the Explore map
// (js/explore.js), each a 2×2 grid of screens like ABC Town's, with a bus stop and a main road back to the map.
// 3 Letter Lake: one building per middle vowel (_a_ Cap House, _e_ Hen House, _i_ Bin House, _o_ Log House,
// _u_ Mug House), each a CVC word with that vowel; its CHALLENGE is CVC words with that vowel (frame.js exploreHit).
// One building on three screens and two on the last, so there's lots of room for critters and toys to tap:
// each says a CVC word, its vowel red in the bubble.
// 🏙️ SIGHT CITY (it was Vocabulary Village until 2026-12-01, when your picture words got the Village: js/explore-vocab.js):
// one building per Settings sight-word group (Numbers, Colours, Action words…), its CHALLENGE that group's words;
// the toys around it say words from the groups too. Its place id is "city" but it saves its item spots and stars
// under the old "village-0…" keys (`save`), and its building ids (vv-…) are unchanged, so nobody's stars are lost.
(function () {
  "use strict";
  const X = window.Explore;
  const K = window.Cast || {}; // the game characters (js/explore-cast.js)
  if (!X) return;
  const { eye, eyes, door, shine } = X.H;
  const S = (inner) => `<svg viewBox="0 -6 100 106" aria-hidden="true"><g stroke="#333" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;
  const emo = (e) => `<span class="emo">${e}</span>`;

  // ---------- 🏞️ 3 LETTER LAKE ----------
  const LAKE_BLDS = {
    "lake-a": { kind: "vowel", vowel: "a", word: "cap", name: "CAP HOUSE", say: "Cap! A in the middle!", color: "#1e88e5", art: () => `
      <path d="M8 97Q6 24 50 20Q94 24 92 97Z" fill="#1e88e5"/><path d="M50 20Q36 50 34 97M50 20Q64 50 66 97" fill="none" stroke="#1565c0" stroke-width="2"/>
      <path d="M7 82Q50 74 93 82V90Q50 82 7 90Z" fill="#fff" stroke-width="2"/>${shine(26, 42, 5, 10)}<circle cx="50" cy="19" r="5" fill="#ffeb3b"/>
      <path d="M70 88Q90 80 99 92Q94 99 70 97Z" fill="#1565c0"/>${eyes(36, 48, 9, 62, 46, 10)}${door(48, 97, 18, 24)}` },
    "lake-e": { kind: "vowel", vowel: "e", word: "hen", name: "HEN HOUSE", say: "Hen! E in the middle!", color: "#e53935", art: () => `
      <path d="M16 58Q2 42 8 26Q16 38 22 46Q16 28 26 20Q30 38 32 46Z" fill="#fafafa"/>
      <path d="M12 68Q10 42 34 42Q36 14 58 12Q80 12 80 36Q96 44 92 68Q88 97 52 97Q14 97 12 68Z" fill="#fafafa"/>
      <path d="M50 16Q46 4 55 8Q57 -1 64 6Q72 2 70 15Z" fill="#e53935"/><path d="M80 30L97 36L80 42Z" fill="#ffc107"/><path d="M80 42Q85 53 76 51Z" fill="#e53935"/>
      <path d="M26 64Q44 52 64 66Q48 82 26 64Z" fill="#eeeeee"/>${eyes(56, 28, 7, 70, 29, 8)}<circle cx="40" cy="32" r="4" fill="#ffab91" stroke="none"/>${door(50, 97, 16, 22)}` },
    "lake-i": { kind: "vowel", vowel: "i", word: "bin", name: "BIN HOUSE", say: "Bin! I in the middle!", color: "#43a047", art: () => `
      <rect x="66" y="16" width="14" height="9" rx="3" fill="#2e7d32"/><path d="M20 30H80L74 90H26Z" fill="#43a047"/>
      <path d="M32 38L34 84M68 38L66 84" fill="none" stroke="#2e7d32" stroke-width="2"/>
      <path d="M22 24Q30 8 42 16L50 9L49 23Q38 30 22 24Z" fill="#64b5f6" transform="rotate(-20 34 18)"/>
      <path d="M14 31Q16 18 50 16Q84 18 86 31Z" fill="#388e3c" transform="rotate(-9 86 31)"/>
      <circle cx="30" cy="91" r="7" fill="#424242"/><circle cx="70" cy="91" r="7" fill="#424242"/>${eyes(38, 48, 8, 62, 47, 9)}${door(50, 90, 16, 22)}` },
    "lake-o": { kind: "vowel", vowel: "o", word: "log", name: "LOG HOUSE", say: "Log! O in the middle!", color: "#8d6e63", art: () => `
      <rect x="58" y="26" width="9" height="20" fill="#757575"/><path d="M60 22Q56 14 62 10M64 22Q68 14 64 6" fill="none" stroke="#bdbdbd" stroke-width="2"/>
      <path d="M14 44H86Q97 44 97 70Q97 97 86 97H14Z" fill="#a1887f"/><path d="M32 54H72M40 66H90M30 82H40M68 88H86" fill="none" stroke="#6d4c41" stroke-width="2"/>
      <ellipse cx="14" cy="70.5" rx="12" ry="26.5" fill="#d7b98a"/><ellipse cx="14" cy="70" rx="7" ry="16" fill="none" stroke="#a1887f" stroke-width="2"/><ellipse cx="14" cy="70" rx="3" ry="7" fill="none" stroke="#a1887f" stroke-width="2"/>
      <path d="M78 44Q80 32 90 28" fill="none" stroke="#6d4c41" stroke-width="4"/><path d="M90 28Q99 20 99 32Q92 35 90 28Z" fill="#43a047"/>
      ${eyes(44, 60, 7, 66, 60, 8)}${door(55, 97, 16, 22)}<path d="M84 97V90H90V97Z" fill="#fff3e0" stroke-width="1.5"/><path d="M79 91Q79 82 87 82Q95 82 95 91Z" fill="#e53935" stroke-width="1.5"/>` },
    "lake-u": { kind: "vowel", vowel: "u", word: "mug", name: "MUG HOUSE", say: "Mug! U in the middle!", color: "#e64a19", art: () => `
      <path d="M34 14Q28 8 34 1M48 14Q42 8 48 -1M62 14Q56 8 62 1" fill="none" stroke="#bdbdbd" stroke-width="3"/>
      <path d="M76 38Q99 36 97 60Q95 82 74 80" fill="none" stroke="#333" stroke-width="13"/><path d="M76 38Q99 36 97 60Q95 82 74 80" fill="none" stroke="#ff7043" stroke-width="7"/>
      <path d="M14 22H80V86Q80 97 68 97H26Q14 97 14 86Z" fill="#ff7043"/><ellipse cx="47" cy="22" rx="33" ry="6" fill="#6d4c41"/>
      <path d="M14 70H80" stroke="#fff" stroke-width="5" opacity=".7"/>${shine(24, 40, 4, 10)}
      ${eyes(36, 46, 8, 60, 46, 9)}${door(47, 97, 16, 22)}` },
  };

  Object.values(LAKE_BLDS).forEach((b) => { b.sign = `_<b class="vw">${b.vowel}</b>_`; });
  const LAKE_THEMES = [
    { name: "LAKE", ico: "🧢", grass: "#8fd16a", road: "#d9bf8f", edge: "#bfa06e", path: "#ead7ae" },
    { name: "LAKE", ico: "🐔", grass: "#94d46e", road: "#d9bf8f", edge: "#bfa06e", path: "#ead7ae" },
    { name: "LAKE", ico: "🗑️", grass: "#86cc63", road: "#d9bf8f", edge: "#bfa06e", path: "#ead7ae" },
    { name: "LAKE", ico: "🪵", grass: "#8acf66", road: "#d9bf8f", edge: "#bfa06e", path: "#ead7ae" },
    { name: "LAKE", ico: "☕", grass: "#90d26c", road: "#d9bf8f", edge: "#bfa06e", path: "#ead7ae" },
  ];
  // (2026-12-31, your idea: _o_ and _u_ each have their own area now: _a_ _e_ along the top, _i_ _o_ _u_ along the bottom)
  // The lake runs across the middle of the world (the bottom of the top screens, the top of the bottom ones),
  // rounded at the outer ends, with a wooden bridge where each screen's path goes up or down.
  const PADS = [[[22, 97], [32, 90], [40, 97]], [], [], [], []];
  function lakeGround(i, s) {
    const t = s.theme, top = s.r === 0, left = s.c === 0, mid = i === 3, end = i === 4; // (mid: water right across; end: the lake's right end, no bridge)
    const water = top ? (left ? "M101 78Q60 74 34 80Q16 86 14 101H101Z" : "M-1 78Q40 74 66 80Q84 86 86 101H-1Z")
      : mid ? "M-1 -1V30Q50 33 101 30V-1Z" : (left ? "M101 -1V30Q60 34 34 28Q16 22 14 -1Z" : "M-1 -1V30Q40 34 66 28Q84 22 86 -1Z");
    const bridge = top ? { y: 72, h: 29 } : { y: -1, h: 34 };
    const planks = [...Array(Math.ceil(bridge.h / 3)).keys()].map((k) => `<rect x="43" y="${bridge.y + k * 3}" width="14" height="2.4" fill="#a1683a"/>`).join("");
    const tops = s.slots.filter(([, y]) => y < 60).map(([x]) => x), bots = s.slots.filter(([, y]) => y > 60).map(([x]) => x);
    const back = top ? `<path d="M0 0H100V17Q88 23 76 17T52 18T28 16T0 19Z" fill="#b3e5fc"/><path d="M0 19Q12 9 28 16T52 18T76 13T100 17V24Q80 27 60 23T20 24T0 25Z" fill="#5fae45"/>
      ${[...Array(9).keys()].map((k) => `<polygon points="${k * 12 + 1},24 ${k * 12 + 5},${k % 2 ? 12 : 15} ${k * 12 + 9},24" fill="${k % 2 ? "#2e7d32" : "#388e3c"}"/>`).join("")}`
      : `<rect x="0" y="95" width="100" height="5" fill="${t.path}"/>`;
    const sparkle = [...Array(8).keys()].map((k) => { const x = left ? 22 + k * 10 : 4 + k * 10, y = top ? 84 + (k % 3) * 5 : 6 + (k % 3) * 7; return `<path d="M${x} ${y}h3" stroke="#e1f5fe" stroke-width=".7"/>`; }).join("");
    const pads = (PADS[i] || []).map(([x, y]) => `<ellipse cx="${x}" cy="${y - 1}" rx="4.5" ry="2" fill="#43a047" stroke="#2e7d32" stroke-width=".5"/>`).join("");
    return `<svg class="ex-bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="100" fill="${t.grass}"/>${back}
      <path d="${water}" fill="none" stroke="#f2d98f" stroke-width="5"/><path d="${water}" fill="#4fc3f7"/>${sparkle}${pads}
      ${end ? "" : `<rect x="46" y="${top ? 72 : 30}" width="8" height="${top ? 4 : 33}" fill="${t.path}"/>
      <rect x="42" y="${bridge.y}" width="16" height="${bridge.h}" fill="#6d4c41"/>${planks}`}
      ${tops.map((x) => `<rect x="${x - 2.5}" y="48" width="5" height="16" fill="${t.path}"/>`).join("")}${bots.map((x) => `<rect x="${x - 2.5}" y="72" width="5" height="22" fill="${t.path}"/>`).join("")}
      ${i === 2 ? `<path d="M10 37Q50 50 90 43" fill="none" stroke="#5d4037" stroke-width=".7"/><ellipse cx="82" cy="92" rx="10" ry="4" fill="#8d6e63"/>` : ""}
      <rect x="0" y="63" width="100" height="9" fill="${t.road}"/><rect x="0" y="63" width="100" height=".9" fill="${t.edge}"/><rect x="0" y="71.1" width="100" height=".9" fill="${t.edge}"/></svg>`;
  }
  // 🦆🐸🚣🐬 drawn critters (in the town folk's style)
  const DUCK = S(`<path d="M18 62Q14 92 50 94Q86 94 88 66Q70 70 60 60Z" fill="#fff"/><path d="M30 70Q46 62 60 74Q44 84 30 70Z" fill="#eee"/>
    <circle cx="64" cy="40" r="20" fill="#fff"/>${eye(68, 36, 7)}<path d="M80 42Q98 44 96 50Q88 54 78 50Z" fill="#ff9800"/><path d="M12 64Q4 56 14 52Q18 58 22 60Z" fill="#fff"/>`);
  const DUCKLING = S(`<path d="M18 66Q16 92 50 94Q84 94 86 70Q70 72 60 64Z" fill="#ffeb3b"/><circle cx="62" cy="46" r="20" fill="#ffeb3b"/>${eye(66, 42, 7)}<path d="M78 48Q94 50 92 55Q86 58 76 55Z" fill="#ff9800"/>`);
  const FROG = S(`<ellipse cx="50" cy="74" rx="34" ry="22" fill="#66bb6a"/><path d="M18 88Q6 96 22 98M82 88Q94 96 78 98" fill="none" stroke="#388e3c" stroke-width="5"/>
    <circle cx="34" cy="46" r="13" fill="#66bb6a"/><circle cx="66" cy="46" r="13" fill="#66bb6a"/>${eyes(34, 45, 9, 66, 44, 10)}
    <path d="M30 74Q50 90 70 74" fill="#7a1a2a"/><ellipse cx="50" cy="82" rx="8" ry="3" fill="#f06292" stroke="none"/><circle cx="24" cy="68" r="4" fill="#f48fb1" stroke="none"/><circle cx="76" cy="68" r="4" fill="#f48fb1" stroke="none"/>`);
  const BOAT = S(`<path d="M30 70L20 46M70 70L84 46" stroke="#8d6e63" stroke-width="4"/><path d="M4 66H96Q90 92 70 94H30Q10 92 4 66Z" fill="#e53935"/><path d="M8 74H92" stroke="#fff" stroke-width="4"/>
    <circle cx="50" cy="44" r="16" fill="#26a69a"/>${eyes(44, 40, 6, 57, 40, 7)}<path d="M42 50Q50 56 58 50" fill="none"/><path d="M30 34Q50 22 70 34Z" fill="#ffeb3b"/>`);
  const DOLPHIN = S(`<path d="M8 70Q14 40 46 34Q60 20 66 32Q90 38 94 60Q84 56 76 60Q60 74 36 72Q22 74 14 86Q12 76 8 70Z" fill="#42a5f5"/>
    <path d="M30 68Q50 74 72 62Q58 76 30 68Z" fill="#e3f2fd"/>${eyes(70, 46, 6, 82, 48, 5)}<path d="M84 56Q90 60 94 58" fill="none"/>`);
  const PICNIC = S(`<path d="M2 92L18 66H82L98 92Z" fill="#e53935"/><path d="M10 79H90M26 66L18 92M42 66L38 92M58 66L62 92M74 66L82 92" fill="none" stroke="#fff" stroke-width="3"/>
    <path d="M30 62H70L66 82H34Z" fill="#c8935a"/><path d="M34 62Q50 40 66 62" fill="none" stroke="#8d6e63" stroke-width="4"/><path d="M32 70H68" stroke="#8d6e63" stroke-width="2"/>`);
  const ZIPKID = S(`<path d="M50 0V22" stroke="#5d4037" stroke-width="3"/><path d="M36 22H64" stroke="#e53935" stroke-width="6"/>
    <circle cx="50" cy="44" r="16" fill="#ffd2a8"/>${eyes(44, 42, 6, 57, 42, 7)}<path d="M42 52Q50 60 58 52Z" fill="#7a1a2a"/>
    <path d="M36 24L40 36M64 24L60 36" stroke="#ffd2a8" stroke-width="6"/><rect x="36" y="58" width="28" height="22" rx="8" fill="#ffca28"/><path d="M42 80L36 96M58 80L64 96" stroke="#1565c0" stroke-width="7"/>`);

  // 🕸️ a web strung between two posts, its spider in the middle (it used to float on the grass)
  const WEB = S(`<path d="M14 98V14M86 98V14" stroke="#8d6e63" stroke-width="6" fill="none"/><g fill="none" stroke="#fff" stroke-width="1.8"><path d="M14 20L50 52L86 22M14 82L50 54L86 84M50 6V96M14 52H86"/><path d="M26 36Q50 28 74 36Q80 52 74 68Q50 76 26 68Q20 52 26 36Z"/><path d="M38 44Q50 40 62 44Q66 52 62 60Q50 64 38 60Q34 52 38 44Z"/></g><circle cx="50" cy="53" r="9" fill="#7e57c2"/>${eyes(46, 51, 4, 55, 51, 4.5)}`);
  // { s, x, y, k, art, word | words, lines, act, … } (js/explore.js critters)
  const ch = () => window.TownFolk ? window.TownFolk.FOLK.chicken.art() : emo("🐔");
  // 🖍️ (2026-12-31: all drawn, and only 2 or 3 funny ones a screen besides its quest giver and word machine)
  const NAPCAT = S(`<path d="M78 82Q100 78 92 58Q90 70 76 70" fill="#ffa726"/><ellipse cx="54" cy="78" rx="34" ry="18" fill="#ffa726"/><path d="M50 62V70M62 62V70M74 65V72" stroke="#e65100" stroke-width="4"/>
    <path d="M10 48L14 24L30 38ZM50 48L46 24L32 38Z" fill="#ffa726"/><ellipse cx="31" cy="58" rx="24" ry="21" fill="#ffa726"/><path d="M16 56Q22 62 28 56M36 56Q42 62 48 56" fill="none" stroke-width="3"/>
    <path d="M28 64H35L31.5 68Z" fill="#f06292"/><path d="M31 68Q26 74 22 70M31 68Q36 74 40 70M4 62L14 64M58 62L48 64" fill="none" stroke-width="2"/><ellipse cx="34" cy="95" rx="10" ry="4" fill="#fff"/><ellipse cx="52" cy="95" rx="10" ry="4" fill="#fff"/>`);
  const BEARCUB = S(`<circle cx="28" cy="20" r="10" fill="#a1683a"/><circle cx="72" cy="20" r="10" fill="#a1683a"/><ellipse cx="50" cy="76" rx="26" ry="21" fill="#a1683a"/><ellipse cx="50" cy="80" rx="15" ry="13" fill="#e0b98a"/>
    <path d="M28 66L8 54M72 66L92 54" stroke="#222" stroke-width="15"/><path d="M28 66L8 54M72 66L92 54" stroke="#a1683a" stroke-width="10"/>
    <circle cx="50" cy="40" r="26" fill="#a1683a"/>${eyes(40, 35, 7.5, 60, 35, 8.5)}<ellipse cx="50" cy="50" rx="12" ry="9" fill="#e0b98a"/><ellipse cx="50" cy="46" rx="5" ry="3.5" fill="#222"/><path d="M44 53Q50 59 56 53" fill="none"/>
    <ellipse cx="36" cy="96" rx="11" ry="5" fill="#8d5a2b"/><ellipse cx="64" cy="96" rx="11" ry="5" fill="#8d5a2b"/>`);
  const SNUGBUG = S(`<path d="M34 34Q28 16 18 16M52 32Q54 14 64 12" fill="none" stroke-width="3"/><circle cx="18" cy="16" r="4" fill="#222"/><circle cx="64" cy="12" r="4" fill="#222"/>
    <path d="M24 88V97M44 90V98M64 88V97" stroke-width="5"/><path d="M10 88Q14 40 56 40Q92 44 94 88Z" fill="#e53935"/><path d="M60 40V88" stroke-width="3"/><circle cx="74" cy="58" r="6" fill="#222"/><circle cx="82" cy="76" r="5" fill="#222"/><circle cx="48" cy="80" r="5" fill="#222"/>
    <circle cx="34" cy="54" r="22" fill="#424242"/>${eyes(27, 50, 8, 44, 49, 9)}<path d="M28 64Q35 71 43 63" fill="none" stroke="#fff"/><path d="M12 76Q34 86 56 74L55 84Q34 96 13 85Z" fill="#42a5f5"/>`);
  const LAKE_CRITTERS = [
    // _a_
    { s: 0, x: 89, y: 47, k: 1.4, art: PICNIC, words: [["ham", "🍖"], ["yam", "🍠"], ["nut", "🥜"], ["bun", "🍞"], ["jam", "🍓"]], still: true },
    { s: 0, x: 45, y: 46, k: 1.35, art: NAPCAT, words: [["cat", "😺"], ["nap", "💤"]], lines: ["I'm a cat!", "Time for a cat nap! Zzz!"], still: true },
    { s: 0, x: 64, y: 96, k: 1.1, z: 99, nosh: true, art: DUCK, lines: ["Quack quack!", "I'm a quack doctor! Quack!"], bub: ["QUACK!", "DR QUACK!"], burst: "💦", patrol: { x2: 92, t: 16, delay: 0 } }, // (the ducks stay on the right of the bridge)
    { s: 0, x: 60, y: 97, k: 0.8, z: 99, nosh: true, art: DUCKLING, lines: ["Peep peep!"], bub: ["PEEP!"], patrol: { x2: 94, t: 16, delay: 1.6 } },
    { s: 0, x: 22, y: 97, k: 0.9, z: 99, nosh: true, art: FROG, words: [["hop", "💚"]], lines: ["Ribbit! Hop!"], act: "path", pts: PADS[0] },
    // _e_
    { s: 1, x: 44, y: 60, k: 1, art: ch(), words: [["hen", "🥚"]], lines: ["I'm a hen! Egg-cellent!"] },
    { s: 1, x: 30, y: 47, k: 1.5, art: WEB, words: [["web", "🕷️"]], lines: ["Come and see my web! It's my web site!"], still: true, anim: "k-hang", ms: 1300 }, // (strung between two posts)
    { s: 1, x: 14, y: 92, k: 1.3, z: 99, nosh: true, art: BOAT, lines: ["Row, row, row your boat!"], bub: ["ROW ROW!"], burst: "💦", act: "path", pts: [[14, 92], [32, 94], [22, 89]] }, // (stays left of the bridge)
    // _i_
    { s: 2, x: 72, y: 24, k: 1.3, z: 1, nosh: true, art: DOLPHIN, words: [["fin", "💦"]], act: "dive", auto: 7000 },
    { s: 2, x: 14, y: 44, k: 0.9, nosh: true, art: ZIPKID, lines: ["Zip! Wheee!"], words: [["zip", "💨"]], act: "path", pts: [[14, 44], [86, 49]], still: true },
    { s: 2, x: 60, y: 97, k: 1, art: window.TownFolk ? window.TownFolk.FOLK.digger.art() : emo("⛏️"), words: [["dig", "🦴"]] },
    // _u_
    { s: 4, x: 10, y: 70, k: 1, art: SNUGBUG, words: [["bug", "❤️"]], lines: ["I'm a snug bug!", "Can I have a hug? I'm a hug bug!"], patrol: { x2: 38, t: 16 }, flip: true },
    { s: 4, x: 88, y: 57, k: 1.4, art: BEARCUB, words: [["cub", "🐾"], ["hug", "🤗"]], lines: ["I'm a bear cub!", "Hug! A big bear hug!"], anim: "k-bash", ms: 1300 },
    ...(window.Toys ? [{ s: 2, x: 38, y: 97, k: 1.2, ...Toys.hat([["cat", "🐱"], ["dog", "🐶"], ["pig", "🐷"], ["hen", "🐔"], ["bat", "🦇"], ["bug", "🐛"]]) }] : []),   // 🎩 magic hat
    // 🎭 game characters (js/explore-cast.js)
    ...(K.archer ? [
      { s: 1, x: 19, y: 62, k: 1.6, art: K.fusion(), lines: ["Chicken banana!"], bub: ["DANCE!"], burst: "🎵",
        tap: (el, n, api) => {
          const cb = el.querySelector(".cb");
          if (cb.classList.contains("dance")) return;
          if (cb.classList.contains("fused")) { cb.classList.remove("fused"); api.bubble(el, "UN-FUSE!"); return; }
          cb.classList.add("dance");
          api.later(() => { cb.classList.remove("dance"); cb.classList.add("fused"); api.bubble(el, "FUUUSION!"); api.burst(el, "✨", 5); api.say("Fusion!"); }, 1800);
        } },
      // _o_
      { s: 3, x: 18, y: 50, k: 1.3, art: K.mole(), words: [["pop", "💥"]], lines: ["Pop! Hello!"], anim: "k-pop", ms: 1400, auto: 6500 },
      { s: 3, x: 27, y: 58, k: 1.3, art: K.mole(), words: [["hop", "💥"]], lines: ["Hop! Bye-bye!"], anim: "k-pop", ms: 1400, auto: 8000 },
      { s: 3, x: 88, y: 56, k: 1.6, art: K.boxer(), words: [["box", "🥊"], ["box", "📦"]], lines: ["I can box!", "Look! A box in a box!"], anim: "k-bash", ms: 1300 },
    ] : []),
  ];

  X.addPlace({
    id: "lake", name: "3 LETTER LAKE", ico: "🏞️", cols: 3, rows: 2, hi: "vowel",
    screens: [
      { blds: ["lake-a"], slots: [[28, 52]], c: 0, r: 0, label: "_a_", theme: LAKE_THEMES[0] },
      { blds: ["lake-e"], slots: [[72, 52]], c: 1, r: 0, label: "_e_", theme: LAKE_THEMES[1] },
      { blds: ["lake-i"], slots: [[30, 93]], c: 0, r: 1, label: "_i_", theme: LAKE_THEMES[2] },
      { blds: ["lake-o"], slots: [[28, 93]], c: 1, r: 1, label: "_o_", theme: LAKE_THEMES[3] },
      { blds: ["lake-u"], slots: [[70, 93]], c: 2, r: 1, label: "_u_", theme: LAKE_THEMES[4] },
    ],
    ground: lakeGround,
    decor: [
      [["tree", 8, 48, 1.7], ["reeds", 16, 86, 0.9], ["daisies", 60, 56, 0.6]],
      [["tree", 8, 46, 1.8], ["reeds", 86, 84, 0.9], ["tulips", 96, 42, 0.7]],
      [["reeds", 16, 36, 0.9], ["tree", 95, 52, 1.6], ["rock", 90, 31, 0.8]],
      [["reeds", 8, 36, 0.9], ["tree", 95, 92, 1.6], ["daisies", 8, 96, 0.7]],
      [["reeds", 78, 36, 0.9], ["tree", 8, 52, 1.7], ["tulips", 92, 96, 0.8]],
    ],
    loot: [["", 76, 60], ["", 93, 60], ["", 72, 60], ["", 62, 95], ["", 22, 94]], // (the power-up chest: only x and y count)
    questStars: true, // 🌟 one for each person you help (js/explore-quests.js); the old hiding places are only counted now
    stars: [
      { p: "🌾", x: 93, y: 88, s: 1, word: "RUSTLE!" },
      { p: "🪨", x: 58, y: 94, s: 1.1, word: "SPLASH!" },
      { p: "🐚", x: 8, y: 97, s: 0.9, word: "DIG!", taps: 3 },
      { p: "🪷", x: 76, y: 14, s: 1, word: "SPLASH!" }, {},
    ],
    starChar: "rainbowninja",
    folks: [{ id: "pirate", s: 3, x: 62, y: 40 }],
    critters: LAKE_CRITTERS,
    exit: { s: 0 }, bus: { s: 0, x: 54, y: 62 },
    map: { x: 50, y: 54, show: ["lake-a", "lake-e", "lake-o"] },
  }, LAKE_BLDS);

  // ---------- 🏙️ SIGHT CITY (was Vocabulary Village) ----------
  // The word groups are Settings' QUICK SETS (TEXT.wordsSetGroups → WORD GROUPS), so they stay in step;
  // only words that are in a word list are used (a challenge needs them).
  const T = window.TEXT || {};
  const grp = ((T.wordsSetGroups || []).find((g) => /WORD GROUPS/.test(g.head)) || { sets: [] }).sets;
  const known = new Set((window.WORD_LISTS || []).flatMap((l) => l.items.map((it) => String(it.text).toLowerCase())));
  const wordsOf = (re) => { const s = grp.find((x) => re.test(x.name)); return s ? s.words.filter((w) => known.has(w)) : []; };
  const EMOJI = {
    one: "1️⃣", two: "2️⃣", three: "3️⃣", four: "4️⃣", five: "5️⃣", six: "6️⃣", seven: "7️⃣", eight: "8️⃣", nine: "9️⃣", ten: "🔟",
    red: "🔴", blue: "🔵", yellow: "🟡", green: "🟢", orange: "🟠", pink: "🩷", purple: "🟣", brown: "🟤", black: "⚫", white: "⚪", grey: "🩶", gold: "🥇", silver: "🥈",
    go: "🚦", come: "👋", see: "👀", look: "👀", play: "⚽", run: "🏃", jump: "🦘", eat: "🍽️", make: "🔨", help: "🆘", ride: "🚲", walk: "🚶",
    sing: "🎤", sleep: "😴", draw: "🖍️", drink: "🥤", wash: "🧼", find: "🔍", give: "🎁", think: "🤔", say: "💬", laugh: "😂", fly: "🕊️",
    call: "📞", tell: "🗣️", work: "💼", like: "👍", sit: "🪑", hop: "🐇", dig: "⛏️", hug: "🤗",
    day: "☀️", school: "🏫", house: "🏠", water: "💧", friend: "🧑‍🤝‍🧑",
    good: "👍", new: "✨", old: "👴", little: "🐜", funny: "🤪", pretty: "🌸", small: "🐭", fast: "🚀", cold: "🧊", long: "🐍", big: "🐘", hot: "🔥", sad: "😢", mad: "😠", wet: "💦",
    up: "⬆️", down: "⬇️", around: "🔄", take: "🤲", want: "🙏", in: "📥", on: "🔛", out: "📤", off: "📴",
  };
  const VV = [
    ["vv-numbers", /Numbers/, "🔢", "NUMBERS", "NUMBER HOUSE", "#e53935", () => `
      <polygon points="12,34 34,14 92,14 70,34" fill="#f5f5f5"/><polygon points="70,34 92,14 92,77 70,97" fill="#e0e0e0"/><rect x="12" y="34" width="58" height="63" fill="#fff"/>
      <g fill="#e53935" stroke="none"><ellipse cx="38" cy="24" rx="5" ry="2.6"/><ellipse cx="52" cy="24" rx="5" ry="2.6"/><ellipse cx="66" cy="24" rx="5" ry="2.6"/><ellipse cx="78" cy="38" rx="2.6" ry="5"/><ellipse cx="84" cy="66" rx="2.6" ry="5"/>
      <circle cx="22" cy="86" r="4"/><circle cx="60" cy="86" r="4"/></g>${eyes(27, 50, 8, 55, 50, 9)}${door(41, 97, 16, 24)}`],
    ["vv-colours", /Colours/, "🎨", "COLOURS", "COLOUR HOUSE", "#8e24aa", () => `
      <path d="M16 36Q50 -6 84 36" fill="none" stroke="#90a4ae" stroke-width="2.5"/><path d="M60 30L80 2" stroke="#8d6e63" stroke-width="6"/><path d="M78 6L84 -2" stroke="#e53935" stroke-width="7"/>
      <path d="M16 30V90Q16 97 50 97Q84 97 84 90V30Z" fill="#cfd8dc"/><ellipse cx="50" cy="30" rx="34" ry="8" fill="#ab47bc"/>
      <g stroke-width="2"><path d="M20 32V50Q24 56 28 50V34Z" fill="#e53935"/><path d="M34 36V58Q38 64 42 58V37Z" fill="#fdd835"/><path d="M52 37V46Q56 52 60 46V37Z" fill="#43a047"/><path d="M66 35V54Q70 60 74 54V34Z" fill="#1e88e5"/></g>
      <g stroke="none"><circle cx="24" cy="80" r="4" fill="#ff9800"/><circle cx="76" cy="76" r="5" fill="#e91e63"/><circle cx="70" cy="90" r="3" fill="#00bcd4"/></g>
      ${eyes(36, 66, 8, 62, 66, 9)}${door(50, 97, 16, 20)}`],
    ["vv-actions", /Action/, "🏃", "ACTIONS", "ACTION HOUSE", "#1e88e5", () => `
      <path d="M4 86Q4 97 14 97H90Q98 97 98 88V84H4Z" fill="#fff"/><rect x="6" y="16" width="13" height="13" rx="3" fill="#e53935"/>
      <path d="M6 84V30Q6 22 16 22H34Q40 22 42 34Q48 50 64 56L90 64Q98 68 98 84Z" fill="#1e88e5"/><path d="M68 58L90 64Q98 68 98 84H72Z" fill="#90caf9"/>
      <path d="M40 40L52 35M44 48L57 43M50 55L62 50" stroke="#fff" stroke-width="3"/><polygon points="12,74 28,52 26,62 40,60 22,82 26,72" fill="#ffeb3b" stroke-width="1.5"/>
      ${eyes(78, 72, 5.5, 89, 73, 6.5)}${door(52, 84, 14, 22)}`],
    ["vv-things", /Things/, "🎒", "THINGS", "THINGS HOUSE", "#fb8c00", () => `
      <path d="M38 22Q38 6 50 6Q62 6 62 22" fill="none" stroke="#e65100" stroke-width="5"/><path d="M76 26L90 4" stroke="#fdd835" stroke-width="7"/><path d="M88 7L92 0" stroke="#f48fb1" stroke-width="6"/>
      <rect x="18" y="20" width="64" height="77" rx="18" fill="#fb8c00"/><path d="M18 42Q18 20 50 20Q82 20 82 42V48H18Z" fill="#ef6c00"/>
      <rect x="30" y="44" width="8" height="10" rx="2" fill="#ffd54f"/><rect x="62" y="44" width="8" height="10" rx="2" fill="#ffd54f"/>
      <rect x="27" y="62" width="46" height="33" rx="9" fill="#ffa726"/>${eyes(38, 33, 7, 62, 33, 8)}${door(50, 95, 15, 20)}`],
    ["vv-people", /Pronouns/, "🙋", "ME & YOU", "ME AND YOU HOUSE", "#ec407a", () => `
      <path d="M30 97L40 78H60L70 97Z" fill="#c2185b"/><ellipse cx="50" cy="44" rx="37" ry="40" fill="#ec407a"/><ellipse cx="50" cy="44" rx="28" ry="31" fill="#b3e5fc"/>
      <path d="M30 32L42 18M32 44L52 22" stroke="#fff" stroke-width="4" opacity=".8"/>
      <g fill="#fff" stroke="none"><circle cx="50" cy="6" r="3"/><circle cx="14" cy="44" r="3"/><circle cx="86" cy="44" r="3"/></g>
      ${eyes(40, 46, 8, 61, 46, 9)}<path d="M40 60Q50 68 60 60" fill="none"/>${door(50, 97, 13, 17)}`],
    ["vv-describe", /Describing/, "🔍", "BIG & SMALL", "BIG AND SMALL HOUSE", "#00897b", () => `
      <rect x="40" y="70" width="20" height="27" rx="4" fill="#6d4c41"/><rect x="44" y="64" width="12" height="9" fill="#9e9e9e"/>
      <circle cx="50" cy="36" r="34" fill="#00897b"/><circle cx="50" cy="36" r="26" fill="#e0f7fa"/><path d="M34 24Q40 16 48 14" fill="none" stroke="#fff" stroke-width="4"/>
      ${eye(42, 38, 13)}${eye(68, 40, 5)}${door(50, 97, 13, 18)}`],
    ["vv-questions", /Question/, "❓", "QUESTIONS", "QUESTION HOUSE", "#5e35b1", () => `
      <path d="M26 34Q26 6 52 6Q80 6 80 30Q80 46 62 52Q52 56 52 66V70" fill="none" stroke="#333" stroke-width="22"/>
      <path d="M26 34Q26 6 52 6Q80 6 80 30Q80 46 62 52Q52 56 52 66V70" fill="none" stroke="#7e57c2" stroke-width="16"/>
      <path d="M26 97Q26 74 52 74Q78 74 78 97Z" fill="#7e57c2"/>${eyes(44, 7, 6, 60, 7, 6.5)}${door(52, 97, 14, 16)}`],
    ["vv-where", /Position/, "📍", "UP & DOWN", "UP AND DOWN HOUSE", "#6d4c41", () => `
      <path d="M42 97V50H58V97Z" fill="#8d6e63"/><path d="M62 56V97M70 56V97M62 64H70M62 74H70M62 84H70M62 94H70" fill="none" stroke="#5d4037" stroke-width="2.5"/>
      <g fill="#66bb6a"><circle cx="22" cy="40" r="17"/><circle cx="78" cy="40" r="17"/><circle cx="36" cy="22" r="17"/><circle cx="64" cy="22" r="17"/><circle cx="50" cy="16" r="18"/></g>
      <rect x="20" y="60" width="60" height="6" fill="#6d4c41"/><rect x="28" y="38" width="44" height="23" fill="#d7a86e"/><polygon points="22,40 50,22 78,40" fill="#e53935"/>
      ${eyes(40, 49, 6, 60, 49, 7)}${door(50, 97, 11, 16, "#4e342e")}`],
  ];
  const VV_BLDS = {};
  VV.forEach(([id, re, ico, short, name, color, art]) => {
    const words = wordsOf(re);
    // `all`: every word of the group, for the room (`words` only keeps the ones a challenge can use)
    const all = (grp.find((x) => re.test(x.name)) || { words }).words;
    VV_BLDS[id] = { kind: "words", words, all, ico, short, name, say: name.toLowerCase(), color, art, emoji: EMOJI, sign: `${ico} ${short}`, signCls: "sm" };
  });

  const VV_THEMES = [
    { name: "CITY", ico: "🔢", grass: "#a5d66a", road: "#616161", edge: "#e0e0e0", path: "#d6d6d6" },
    { name: "CITY", ico: "🏃", grass: "#9fd466", road: "#616161", edge: "#e0e0e0", path: "#d6d6d6" },
    { name: "CITY", ico: "🙋", grass: "#a8d870", road: "#616161", edge: "#e0e0e0", path: "#d6d6d6" },
    { name: "CITY", ico: "❓", grass: "#a2d36a", road: "#616161", edge: "#e0e0e0", path: "#d6d6d6" },
  ];
  // 🏙️ The city ground: a skyline (tall buildings with lit windows, a different row on each screen), a lawn with
  // pavement paths, an asphalt road with a dashed middle line and a zebra crossing where the path crosses it.
  const SKYCOL = ["#90a4ae", "#b0bec5", "#a1887f", "#9fa8da", "#80cbc4", "#ce93d8"];
  function skyline(i) {
    let x = -2, out = "", k = i * 3;
    while (x < 100) {
      const w = 9 + ((k * 7) % 7), h = 10 + ((k * 13) % 13), top = 24 - h, c = SKYCOL[k % SKYCOL.length];
      out += `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${c}"/>`;
      for (let wy = top + 2; wy < 22; wy += 3.4) for (let wx = x + 1.5; wx < x + w - 2; wx += 3)
        out += `<rect x="${wx}" y="${wy}" width="1.6" height="1.8" fill="${(wx * 3 + wy * 5 + k) % 4 < 1.4 ? "#fff59d" : "#eceff1"}"/>`;
      if (k % 4 === 1) out += `<path d="M${x + w / 2} ${top}V${top - 4}" stroke="#757575" stroke-width=".6"/><circle cx="${x + w / 2}" cy="${top - 4}" r=".8" fill="#e53935"/>`;
      x += w + 1; k++;
    }
    return out;
  }
  function cityGround(i, s) {
    const t = s.theme, r = s.r;
    const dashes = [...Array(12).keys()].map((k) => `<rect x="${k * 8.6 + 1}" y="67.1" width="4.6" height=".8" fill="#fff"/>`).join("");
    const zebra = (x) => [...Array(5).keys()].map((k) => `<rect x="${x - 4}" y="${63.6 + k * 1.7}" width="8" height=".9" fill="#fff"/>`).join("");
    return `<svg class="ex-bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="100" fill="${t.grass}"/>
      <rect x="0" y="0" width="100" height="24" fill="#b3e5fc"/>${skyline(i)}<rect x="0" y="23" width="100" height="3" fill="#bdbdbd"/>
      <rect x="46" y="${r ? 0 : 72}" width="8" height="${r ? 63 : 28}" fill="${t.path}"/>
      <rect x="0" y="95" width="100" height="5" fill="${t.path}"/><ellipse cx="50" cy="85" rx="13" ry="9" fill="${t.path}"/>
      ${s.slots.map(([x]) => `<rect x="${x - 2.5}" y="48" width="5" height="16" fill="${t.path}"/>`).join("")}
      <rect x="0" y="61.6" width="100" height="1.6" fill="${t.path}"/><rect x="0" y="72" width="100" height="1.6" fill="${t.path}"/>
      <rect x="0" y="63" width="100" height="9" fill="${t.road}"/>${dashes}${zebra(50)}</svg>`;
  }
  const W = (id) => VV_BLDS[id].words;
  const pairs = (id) => W(id).map((w) => [w, EMOJI[w] || "✨"]);
  const HOP = S(`<rect x="22" y="2" width="56" height="18" fill="#fff8e1"/><rect x="22" y="20" width="28" height="18" fill="#fff8e1"/><rect x="50" y="20" width="28" height="18" fill="#fff8e1"/>
    <rect x="22" y="38" width="56" height="18" fill="#fff8e1"/><rect x="22" y="56" width="28" height="18" fill="#fff8e1"/><rect x="50" y="56" width="28" height="18" fill="#fff8e1"/><rect x="22" y="74" width="56" height="20" fill="#fff8e1"/>
    <g font-family="'Dash A',Arial Black,sans-serif" font-size="13" text-anchor="middle" fill="#e53935" stroke="none"><text x="50" y="89">1</text><text x="36" y="70">2</text><text x="64" y="70">3</text><text x="50" y="52">4</text><text x="36" y="34">5</text><text x="64" y="34">6</text><text x="50" y="16">7</text></g>`);
  const EASEL = S(`<path d="M30 98L46 20M70 98L54 20M50 20V98" stroke="#8d6e63" stroke-width="4"/><rect x="18" y="8" width="64" height="52" rx="3" fill="#fff"/>
    <g stroke="none"><circle cx="34" cy="26" r="9" fill="#e53935"/><circle cx="58" cy="22" r="8" fill="#1e88e5"/><circle cx="44" cy="44" r="10" fill="#fdd835"/><circle cx="68" cy="44" r="8" fill="#43a047"/></g>`);
  const TRAMP = S(`<path d="M14 98L22 72M86 98L78 72" stroke="#424242" stroke-width="5"/><ellipse cx="50" cy="72" rx="40" ry="9" fill="#1e88e5"/><ellipse cx="50" cy="72" rx="30" ry="5" fill="#0d47a1" stroke="none"/>
    <g class="kid"><circle cx="50" cy="26" r="14" fill="#ffd2a8"/>${eyes(45, 24, 5, 56, 24, 6)}<path d="M44 32Q50 38 56 32Z" fill="#7a1a2a"/><path d="M34 36L26 22M66 36L74 22" stroke="#ffd2a8" stroke-width="6"/>
    <rect x="38" y="38" width="24" height="20" rx="7" fill="#43a047"/><path d="M44 58L42 68M56 58L58 68" stroke="#1565c0" stroke-width="6"/></g>`);
  const BELL = S(`<path d="M20 98V30M80 98V30" stroke="#8d6e63" stroke-width="5"/><path d="M12 32L50 6L88 32Z" fill="#d32f2f"/><path d="M36 64Q36 36 50 36Q64 36 64 64H70V70H30V64Z" fill="#ffca28"/><circle cx="50" cy="74" r="4" fill="#ffca28"/>`);
  const BOXCAT = `<span class="vv-box"><span class="cat">🐱</span><span class="bx">📦</span></span>`;
  const VV_CRITTERS = [
    // 🔢 🎨
    { s: 0, x: 26, y: 96, k: 1.7, art: HOP, words: pairs("vv-numbers"), still: true },
    { s: 0, x: 76, y: 95, k: 1.3, art: EASEL, words: pairs("vv-colours"), still: true },
    // 🏃 🎒
    { s: 1, x: 26, y: 96, k: 1.5, art: TRAMP, words: pairs("vv-actions"), still: true, cls: "vv-tramp" },
    { s: 1, x: 78, y: 94, k: 1.2, art: BELL, words: [["school", "🔔"], ["day", "☀️"], ["friend", "💛"]], still: true, act: "spin" },
    // 🙋 ✨
    { s: 2, x: 24, y: 95, k: 1.1, art: emo("🙋"), words: pairs("vv-people") },
    { s: 2, x: 72, y: 94, k: 0.9, art: emo("🎈"), words: [["big", "🎈"], ["small", "💨"]], act: "grow", still: true },
    { s: 2, x: 90, y: 97, k: 0.7, art: emo("🌶️"), words: [["hot", "🔥"]], act: "spin" },
    { s: 2, x: 10, y: 97, k: 0.8, art: emo("🍦"), words: [["cold", "❄️"]], act: "spin" },
    // ❓ 📍
    { s: 3, x: 24, y: 95, k: 1.1, art: emo("🦉"), words: W("vv-questions").map((w) => [w, "❓"]) },
    { s: 3, x: 76, y: 95, k: 1.2, art: BOXCAT, words: [["in"], ["on"], ["out"], ["above"], ["by"]], still: true,
      tap: (el, n) => { const b = el.querySelector(".vv-box"); b.dataset.p = ["in", "on", "out", "above", "by"][n % 5]; } },
    // 🧸 toys that change to show their word (js/explore-toys.js)
    ...(window.Toys ? [
      { s: 0, x: 5, y: 60, k: 1.2, ...Toys.light() },   // 🚦 stop / go
      { s: 1, x: 52, y: 96, k: 1.2, ...Toys.jack() },   // 🤡 up / down
      { s: 2, x: 50, y: 97, k: 1.1, ...Toys.swap([["happy", "😀"], ["sad", "😢"], ["mad", "😠"], ["funny", "🤪"]]) },
    ] : []),
    // 🎭 game characters (js/explore-cast.js)
    ...(K.archer ? [
      { s: 0, x: 6, y: 70, k: 1.2, art: K.disco(), words: [["one", "1️⃣"]], patrol: { x2: 94, t: 18, delay: 0 } },
      { s: 0, x: 6, y: 70, k: 1.2, art: K.ballerina(), words: [["two", "2️⃣"]], patrol: { x2: 94, t: 18, delay: 1.1 } },
      { s: 0, x: 6, y: 70, k: 1.2, art: K.hula(), words: [["three", "3️⃣"]], patrol: { x2: 94, t: 18, delay: 2.2 } },
      { s: 0, x: 8, y: 79, k: 1.3, art: K.mouse("#ef9a9a"), words: [["red", "🧀"]] },
      { s: 0, x: 17, y: 80, k: 1.3, art: K.mouse("#90caf9"), words: [["blue", "🧀"]] },
      { s: 0, x: 91, y: 79, k: 1.3, art: K.mouse("#fff176"), words: [["yellow", "🧀"]] },
      { s: 1, x: 8, y: 62, k: 1.5, art: K.sack(), words: [["eat", "😋"]], lines: ["Nom nom! Eat them all!"] },
      { s: 1, x: 36, y: 64, k: 1.15, art: K.hero("A", "#ef5350", `<path d="M92 66V26" stroke="#8d6e3f" stroke-width="4" fill="none"/><circle cx="92" cy="20" r="8" fill="#ff7043"/>`), lines: ["Fireball!"], bub: ["FIREBALL!"], burst: "🔥" },
      { s: 1, x: 45, y: 66, k: 1.15, art: K.hero("B", "#42a5f5", `<path d="M92 66V30" stroke="#8d6e3f" stroke-width="4" fill="none"/><polygon points="92,8 100,20 92,32 84,20" fill="#80deea"/>`), lines: ["Ice beam!"], bub: ["ICE BEAM!"], burst: "🧊" },
      { s: 1, x: 54, y: 64, k: 1.15, art: K.hero("C", "#ffca28", `<path d="M88 8L100 8L92 26L102 26L82 54L88 32L80 32Z" fill="#fff176"/>`), lines: ["Lightning!"], bub: ["ZAP!"], burst: "⚡" },
      { s: 1, x: 63, y: 66, k: 1.15, art: K.hero("D", "#66bb6a", `<path d="M92 66L92 14" stroke="#e0e0e0" stroke-width="7" fill="none"/><rect x="84" y="62" width="16" height="5" fill="#ffd23f"/>`), lines: ["Giant sword!"], bub: ["SLASH!"], burst: "⚔️" },
      { s: 1, x: 91, y: 64, k: 2.3, art: K.dragon(), words: [["fly", "🔥"]], lines: ["RAWR! Fire!"], anim: "k-fire", ms: 1300 },
      { s: 2, x: 8, y: 62, k: 1.5, art: K.knight(), lines: ["Clang! I break shields!"], bub: ["CLANG!"], burst: "🛡️" },
      { s: 2, x: 92, y: 63, k: 1.6, art: K.snowman(), words: [["cold", "❄️"]] },
      { s: 2, x: 46, y: 71, k: 1.6, art: K.strong(), words: [["big", "💪"]], anim: "k-flex", ms: 1300 },
      { s: 2, x: 50, y: 50, z: 56, k: 1.3, art: K.monkey(), words: [["jump", "🍌"]], lines: ["Ooh ooh! Jump!"], anim: "k-hang", ms: 1300 },
      { s: 3, x: 8, y: 63, k: 1.6, art: K.keeper(), words: [["up", "🧤"], ["down", "🧤"]], anim: "k-save", ms: 900 },
      { s: 3, x: 47, y: 66, k: 2.3, art: K.ufo(), words: [["up", "👽"]], anim: "k-beam", ms: 1700 },
      { s: 3, x: 70, y: 71, k: 1.5, art: K.golfer(), words: [["in", "⛳"], ["out", "⛳"]], anim: "k-swing", ms: 1500 },
      { s: 3, x: 92, y: 63, k: 1.6, art: K.parrot(), words: (W("vv-questions").length ? W("vv-questions") : ["who", "what", "where"]).map((w) => [w, "❓"]), lines: ["Polly wants a cracker! Squawk!"], anim: "k-flap", ms: 1400 },
    ] : []),
  ];
  X.addPlace({
    id: "city", save: "village", name: "SIGHT CITY", ico: "🏙️", cols: 2, rows: 2,
    screens: [
      { blds: ["vv-numbers", "vv-colours"], slots: [[27, 52], [73, 52]], c: 0, r: 0, label: "🔢 🎨", theme: VV_THEMES[0] },
      { blds: ["vv-actions", "vv-things"], slots: [[27, 52], [73, 52]], c: 1, r: 0, label: "🏃 🎒", theme: VV_THEMES[1] },
      { blds: ["vv-people", "vv-describe"], slots: [[27, 52], [73, 52]], c: 0, r: 1, label: "🙋 🔍", theme: VV_THEMES[2] },
      { blds: ["vv-questions", "vv-where"], slots: [[27, 52], [73, 52]], c: 1, r: 1, label: "❓ 📍", theme: VV_THEMES[3] },
    ],
    ground: cityGround,
    decor: [[["🌳", 96, 54, 1]], [["🚏", 50, 54, 0.9]], [["🌳", 50, 54, 1.3]], [["🌷", 96, 54, 0.8]]],
    loot: [["⛲", 50, 88, 1.6], ["📮", 50, 88, 1.3], ["crate", 50, 88, 1.1], ["🍄", 50, 88, 1.4]],
    stars: [
      { p: "bush", x: 94, y: 99, s: 1, word: "RUSTLE!" },
      { p: "🪣", x: 94, y: 98, s: 1, word: "SPLASH!" },
      { p: "🎁", x: 80, y: 86, s: 0.9, word: "TA-DA!", taps: 2 }, // (it was at 94,60, right behind the Snowman, so it couldn't be tapped)
      { p: "🧺", x: 94, y: 99, s: 1, word: "PEEK!" },
    ],
    starChar: "coffee",
    folks: [{ id: "delivery", s: 0, x: 10, y: 70, x2: 88, t: 16 }, { id: "police", s: 1, x: 90, y: 70, x2: 12, t: 18 }, { id: "ninja", s: 2, roofs: true }, { id: "farmer", s: 3, x: 8, y: 99 }],
    critters: VV_CRITTERS,
    exit: { s: 0 }, bus: { s: 0, x: 42, y: 62 },
    map: { x: 20, y: 40, show: ["vv-numbers", "vv-colours", "vv-questions"] },
  }, VV_BLDS);

  // Little extra CSS for the village toys
  const css = document.createElement("style");
  css.textContent = `
#explore .vv-box{position:relative;display:block;height:calc(min(8.5vw,12vh) * var(--fk,1) * 1.3)}
#explore .vv-box .bx,#explore .vv-box .cat{position:absolute;left:50%;line-height:1;transition:bottom .35s ease-out,left .35s ease-out,transform .35s}
#explore .vv-box .bx{bottom:0;transform:translateX(-50%);font-size:calc(min(8.5vw,12vh) * var(--fk,1) * .8);z-index:2}
#explore .vv-box .cat{bottom:30%;transform:translateX(-50%);font-size:calc(min(8.5vw,12vh) * var(--fk,1) * .55);z-index:1}
#explore .vv-box[data-p="on"] .cat{bottom:62%;z-index:3}
#explore .vv-box[data-p="out"] .cat{bottom:0;left:110%;z-index:3}
#explore .vv-box[data-p="above"] .cat{bottom:130%;z-index:3}
#explore .vv-box[data-p="by"] .cat{bottom:0;left:-10%;z-index:3}
#explore .vv-tramp.act .kid{animation:vvBounce .9s}
@keyframes vvBounce{40%{transform:translateY(-40%)}}
`;
  document.head.appendChild(css);
})();
