// 🏜️ SOUND SANDS (2026-12-01, your idea): a 4th place on the Explore map (js/explore.js), a desert, 3×2 screens
// like ABC Town, for the SOUNDS list (data/lists.js: sh, ch, th, ng, nk / ee, oo, ai, oa, ow, ar, or / a_e, i_e, o_e).
// One house per special sound, each a picture of a word with it (Shell House: sh, Bee House: ee, Cake House: a_e…),
// its sound red on the sign; inside, every SOUNDS word with that sound; its CHALLENGE plays those words
// (frame.js exploreHit: adv.sound). The houses all stand along the top row, so the bottom of every screen is free
// for desert folk and toys to tap: each says a SOUNDS word, its special sound red in the bubble (hi: "sound").
// Find all 6 Super Stars for SHEEP HERO (js/mascot.js).
(function () {
  "use strict";
  const X = window.Explore;
  const K = window.Cast || {};
  const TF = window.TownFolk;
  if (!X) return;
  const { eye, eyes, door, shine, star } = X.H;
  const S = (inner) => `<svg viewBox="0 -6 100 106" aria-hidden="true"><g stroke="#333" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;
  const emo = (e) => `<span class="emo">${e}</span>`;
  // (an outline drawn round a bunch of circles: stroked first, then filled again on top, so only the edge shows)
  const blob = (cs, fill, sw = 5) => { const c = cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join(""); return `<g fill="${fill}" stroke="#333" stroke-width="${sw}">${c}</g><g fill="${fill}" stroke="none">${c}</g>`; };

  // ---------- 🏠 One house per special sound ----------
  const SPELL = { sh: "S H", ch: "C H", th: "T H", ng: "N G", nk: "N K", ee: "E E", oo: "O O", ai: "A I", oa: "O A", ow: "O W", ar: "A R", or: "O R",
    a_e: "A, magic E", i_e: "I, magic E", o_e: "O, magic E" };
  const SANDS_BLDS = {
    "sd-sh": { sound: "sh", word: "shell", name: "SHELL HOUSE", color: "#ec407a", art: () => `
      <path d="M38 97L34 82H66L62 97Z" fill="#f48fb1"/><path d="M6 80Q2 16 50 8Q98 16 94 80Q72 88 50 84Q28 88 6 80Z" fill="#f8bbd0"/>
      <path d="M50 84V10M50 84L24 15M50 84L76 15M50 84L8 42M50 84L92 42" fill="none" stroke="#ec407a" stroke-width="2"/>${shine(28, 30, 4, 8)}
      ${eyes(36, 50, 8, 64, 50, 9)}${door(50, 97, 14, 20, "#ad1457")}` },
    "sd-ch": { sound: "ch", word: "cheese", name: "CHEESE HOUSE", color: "#f9a825", art: () => `
      <polygon points="6,97 6,44 94,28 94,97" fill="#ffca28"/><polygon points="6,44 94,28 76,14" fill="#ffe082"/>
      <g fill="#f9a825" stroke-width="2"><circle cx="20" cy="74" r="6"/><circle cx="82" cy="48" r="5"/><circle cx="78" cy="84" r="4"/><circle cx="26" cy="54" r="3"/></g>
      ${eyes(40, 60, 8, 64, 56, 9)}${door(52, 97, 16, 22, "#e65100")}` },
    "sd-th": { sound: "th", word: "bath", name: "BATH HOUSE", color: "#1e88e5", art: () => `
      <path d="M10 40V22H24" fill="none" stroke="#9e9e9e" stroke-width="5"/><g fill="#e1f5fe" stroke-width="2"><circle cx="30" cy="34" r="9"/><circle cx="46" cy="28" r="11"/><circle cx="64" cy="33" r="9"/><circle cx="78" cy="26" r="6"/></g>
      <path d="M18 88L13 97M82 88L87 97" stroke="#ffb300" stroke-width="7"/><path d="M6 46H94V62Q94 90 70 92H30Q6 90 6 62Z" fill="#fff"/>
      <rect x="2" y="40" width="96" height="9" rx="4" fill="#bbdefb"/>${eyes(34, 62, 8, 62, 62, 9)}${door(50, 92, 14, 20, "#42a5f5")}` },
    "sd-ng": { sound: "ng", word: "king", name: "KING HOUSE", color: "#8e24aa", art: () => `
      <polygon points="20,30 20,4 35,18 50,1 65,18 80,4 80,30" fill="#ffca28"/><g stroke-width="2"><circle cx="50" cy="1" r="4" fill="#e53935"/><circle cx="20" cy="4" r="3" fill="#1e88e5"/><circle cx="80" cy="4" r="3" fill="#43a047"/></g>
      <ellipse cx="50" cy="58" rx="36" ry="32" fill="#ffd2a8"/><rect x="17" y="26" width="66" height="9" rx="3" fill="#8e24aa"/>
      <path d="M16 62Q18 100 50 98Q82 100 84 62Q68 78 50 74Q32 78 16 62Z" fill="#8d6e63"/><path d="M34 68Q42 62 50 68Q58 62 66 68Q58 74 50 70Q42 74 34 68Z" fill="#6d4c41"/>
      ${eyes(38, 50, 8, 62, 50, 9)}${door(50, 98, 13, 18, "#5d4037")}` },
    "sd-nk": { sound: "nk", word: "skunk", name: "SKUNK HOUSE", color: "#424242", art: () => `
      <path d="M66 90Q100 74 94 34Q90 4 70 10Q86 30 76 54Q68 72 58 86Z" fill="#424242"/><path d="M84 16Q94 40 80 70" fill="none" stroke="#fff" stroke-width="5"/>
      <circle cx="18" cy="34" r="9" fill="#424242"/><circle cx="66" cy="34" r="9" fill="#424242"/>
      <ellipse cx="42" cy="64" rx="36" ry="33" fill="#424242"/><path d="M42 30Q34 50 42 66Q50 50 42 30Z" fill="#fff"/>
      <ellipse cx="42" cy="80" rx="7" ry="4" fill="#f48fb1"/>${eyes(30, 58, 8, 55, 58, 9)}${door(42, 97, 13, 13, "#212121")}` },
    "sd-ee": { sound: "ee", word: "bee", name: "BEE HOUSE", color: "#f9a825", art: () => `
      <path d="M34 34L26 12M50 32L56 10" fill="none" stroke-width="3"/><circle cx="26" cy="12" r="4" fill="#333"/><circle cx="56" cy="10" r="4" fill="#333"/>
      <ellipse cx="38" cy="26" rx="13" ry="18" fill="#e1f5fe" transform="rotate(-20 38 26)"/><ellipse cx="62" cy="26" rx="13" ry="18" fill="#e1f5fe" transform="rotate(20 62 26)"/>
      <polygon points="88,66 99,62 90,74" fill="#333"/><ellipse cx="50" cy="64" rx="40" ry="32" fill="#ffd54f"/>
      <path d="M64 34Q72 64 64 94M80 42Q86 64 80 88" fill="none" stroke="#333" stroke-width="8"/>${shine(24, 50, 4, 8)}
      ${eyes(28, 58, 8, 47, 58, 9)}${door(40, 96, 13, 18, "#6d4c41")}` },
    "sd-oo": { sound: "oo", word: "tooth", name: "TOOTH HOUSE", color: "#29b6f6", art: () => `
      <path d="M12 30Q12 6 34 8Q50 16 66 8Q88 6 88 30Q88 56 80 68L74 94Q70 99 66 94L58 74Q50 70 42 74L34 94Q30 99 26 94L20 68Q12 56 12 30Z" fill="#fff"/>
      ${shine(26, 24, 4, 9)}${eyes(36, 34, 8, 63, 34, 9)}<path d="M38 50Q50 60 62 50" fill="none"/><circle cx="26" cy="46" r="4" fill="#f8bbd0" stroke="none"/><circle cx="74" cy="46" r="4" fill="#f8bbd0" stroke="none"/>
      ${door(50, 92, 11, 16, "#4fc3f7")}` },
    "sd-ai": { sound: "ai", word: "snail", name: "SNAIL HOUSE", color: "#ef6c00", art: () => `
      <path d="M12 48L6 26M22 48L28 24" fill="none" stroke-width="3"/>
      <path d="M2 97Q2 80 16 78Q8 52 18 48Q30 46 30 78H88Q99 80 98 97Z" fill="#a5d6a7"/>${eyes(6, 24, 6, 28, 22, 7)}<path d="M12 64Q18 70 24 64" fill="none"/>
      <circle cx="62" cy="52" r="34" fill="#ff8a65"/><path d="M62 52m-4 0a4 4 0 1 1 8 0a10 10 0 1 1 -20 0a16 16 0 1 1 32 0a22 22 0 1 1 -44 0" fill="none" stroke="#bf360c" stroke-width="3"/>
      ${shine(46, 28, 5, 4)}${door(62, 92, 14, 18, "#6d4c41")}` },
    "sd-oa": { sound: "oa", word: "boat", name: "BOAT HOUSE", color: "#00897b", art: () => `
      <path d="M50 4V66" stroke="#6d4c41" stroke-width="4"/><path d="M54 8V60H92Z" fill="#fff"/><path d="M46 14V60H10Z" fill="#ffcc80"/>
      <path d="M2 62H98L86 86H14Z" fill="#26a69a"/><path d="M8 70H92" stroke="#fff" stroke-width="3"/>
      <circle cx="24" cy="90" r="7" fill="#424242"/><circle cx="76" cy="90" r="7" fill="#424242"/>${eyes(26, 76, 5, 38, 76, 6)}${door(64, 86, 12, 15, "#00695c")}` },
    "sd-ow": { sound: "ow", word: "owl", name: "OWL HOUSE", color: "#795548", art: () => `
      <polygon points="18,30 14,4 36,20" fill="#8d6e63"/><polygon points="82,30 86,4 64,20" fill="#8d6e63"/>
      <ellipse cx="50" cy="58" rx="38" ry="40" fill="#8d6e63"/><ellipse cx="50" cy="70" rx="24" ry="26" fill="#d7ccc8"/>
      <path d="M38 70Q42 66 46 70M54 70Q58 66 62 70M42 82Q46 78 50 82M50 82Q54 78 58 82" fill="none" stroke="#a1887f" stroke-width="2"/>
      ${eye(34, 38, 13)}${eye(66, 38, 14)}<polygon points="45,48 55,48 50,58" fill="#ffa000"/>${door(50, 97, 13, 16, "#5d4037")}` },
    "sd-ar": { sound: "ar", word: "star", name: "STAR HOUSE", color: "#f9a825", art: () => `
      <rect x="28" y="86" width="44" height="11" rx="3" fill="#e0bf6a"/><polygon points="${star(50, 50, 46, 24, 5)}" fill="#ffd54f"/>
      ${shine(38, 28, 4, 6)}${eyes(41, 48, 7, 60, 48, 8)}<path d="M42 60Q50 66 58 60" fill="none"/>${door(50, 97, 12, 22, "#f57f17")}` },
    "sd-or": { sound: "or", word: "corn", name: "CORN HOUSE", color: "#7cb342", art: () => `
      <rect x="30" y="6" width="40" height="86" rx="20" fill="#fdd835"/>
      <path d="M36 22H64M33 34H67M32 46H68M32 58H68M33 70H67M30 18V90M40 8V92M50 6V92M60 8V92" fill="none" stroke="#f9a825" stroke-width="1.6"/>
      <path d="M30 56Q8 66 12 97H48Z" fill="#7cb342"/><path d="M70 56Q92 66 88 97H52Z" fill="#8bc34a"/>
      ${eyes(42, 30, 7, 58, 30, 8)}<path d="M42 42Q50 48 58 42" fill="none"/>${door(50, 97, 12, 18, "#558b2f")}` },
    "sd-a_e": { sound: "a_e", word: "cake", name: "CAKE HOUSE", color: "#ec407a", art: () => `
      <path d="M30 26V12M50 22V8M70 26V12" stroke="#42a5f5" stroke-width="5"/><g stroke-width="1.5" fill="#ffca28"><path d="M30 10Q26 4 30 -2Q34 4 30 10Z"/><path d="M50 6Q46 0 50 -6Q54 0 50 6Z"/><path d="M70 10Q66 4 70 -2Q74 4 70 10Z"/></g>
      <rect x="12" y="58" width="76" height="39" rx="5" fill="#f48fb1"/><rect x="20" y="26" width="60" height="34" rx="5" fill="#fff3e0"/>
      <path d="M20 32Q28 42 34 32Q42 44 50 32Q58 42 66 32Q74 44 80 32V28H20Z" fill="#ec407a" stroke-width="1.5"/>
      <path d="M12 64Q22 74 30 64Q40 76 50 64Q60 74 70 64Q78 76 88 64V60H12Z" fill="#fff" stroke-width="1.5"/>
      ${eyes(38, 44, 6, 62, 44, 7)}${door(50, 97, 14, 20, "#ad1457")}` },
    "sd-i_e": { sound: "i_e", word: "ice cream", name: "ICE CREAM HOUSE", color: "#26a69a", art: () => `
      <polygon points="26,58 74,58 50,99" fill="#e0a560"/><path d="M32 66L58 92M44 60L64 80M60 60L42 84M70 64L50 86" fill="none" stroke="#b77b3a" stroke-width="2"/>
      <circle cx="34" cy="50" r="17" fill="#f48fb1"/><circle cx="66" cy="50" r="17" fill="#80cbc4"/><circle cx="50" cy="28" r="19" fill="#fff8e1"/>
      <path d="M40 60Q40 72 44 70Q46 64 48 62" fill="#f48fb1" stroke-width="1.5"/><circle cx="50" cy="8" r="6" fill="#e53935"/>
      ${eyes(42, 26, 6, 58, 26, 7)}<path d="M44 38Q50 42 56 38" fill="none"/>${door(50, 84, 11, 16, "#8d5524")}` },
    "sd-o_e": { sound: "o_e", word: "bone", name: "BONE HOUSE", color: "#8d6e63", art: () => `
      ${blob([[14, 54, 13], [14, 84, 13], [86, 54, 13], [86, 84, 13]], "#fff8e1", 5)}<rect x="12" y="52" width="76" height="34" fill="#fff8e1" stroke="none"/>
      <path d="M22 52H78M22 86H78" stroke="#333" stroke-width="2.5"/>${shine(30, 60, 6, 2)}
      ${eyes(36, 66, 7, 60, 66, 8)}<path d="M40 78Q48 82 56 78" fill="none"/>${door(76, 86, 11, 14, "#a1887f")}` },
  };
  Object.values(SANDS_BLDS).forEach((b) => {
    b.kind = "sound";
    b.sign = b.sound.includes("_") ? `<b class="vw">${b.sound[0]}</b>_<b class="vw">e</b>` : `<b class="vw">${b.sound}</b>`;
    b.say = `${b.name.toLowerCase()}! ${SPELL[b.sound]}, like ${b.word}!`;
  });

  // ---------- 🏜️ The ground: sand, a packed-sand road, and a different backdrop on every screen ----------
  const THEMES = [
    { name: "OASIS", ico: "🌴", grass: "#f3dc96", road: "#d9b26f", edge: "#b8904c", path: "#e5c27f", bk: 0 },
    { name: "DUNES", ico: "🐪", grass: "#f5d88a", road: "#d9b26f", edge: "#b8904c", path: "#e5c27f", bk: 1 },
    { name: "CANYON", ico: "🏜️", grass: "#efc98a", road: "#c99a62", edge: "#a37643", path: "#ddb173", bk: 2 },
    { name: "PYRAMIDS", ico: "🔺", grass: "#f3dc96", road: "#d9b26f", edge: "#b8904c", path: "#e5c27f", bk: 3 },
    { name: "BAZAAR", ico: "⛺", grass: "#f0d48e", road: "#cfc6b8", edge: "#a99f90", path: "#e6ddcc", bk: 4 },
    { name: "CACTUS", ico: "🌵", grass: "#eed18a", road: "#d2a96a", edge: "#ad8346", path: "#e1bc7c", bk: 5 },
  ];
  const SKY = `<rect width="100" height="22" fill="#b3e5fc"/>`;
  const BACK = [
    () => `${SKY}<path d="M0 20Q20 12 40 18T80 15T100 18V26H0Z" fill="#e8c47a"/>`,
    () => `${SKY}<path d="M0 16Q16 8 34 15T68 12T100 16V26H0Z" fill="#e9c06c"/><path d="M0 21Q24 14 50 21T100 19V26H0Z" fill="#f0cf80"/>`,
    () => `<rect width="100" height="22" fill="#ffe0b2"/>` + [[0, 10, 18, 7], [16, 6, 14, 11], [40, 12, 16, 5], [62, 7, 20, 9], [86, 11, 14, 6]].map(([x, t, w, k]) =>
      `<path d="M${x} 26V${t}H${x + w}V26Z" fill="#d1784a"/><rect x="${x}" y="${t + k}" width="${w}" height="1.2" fill="#b85c34"/>`).join(""),
    () => `${SKY}${[[8, 26, 6], [30, 20, 3], [62, 30, 8], [86, 14, 5]].map(([x, w, top]) =>
      `<polygon points="${x - w / 2},25 ${x},${top} ${x + w / 2},25" fill="#e0b96a"/><polygon points="${x},${top} ${x + w / 2},25 ${x + w / 5},25" fill="#c99a48"/>`).join("")}<rect x="0" y="24" width="100" height="2" fill="#e8c47a"/>`,
    () => `${SKY}${[...Array(9).keys()].map((k) => { const x = k * 11.5 - 2, c = ["#e53935", "#1e88e5", "#43a047", "#fb8c00", "#8e24aa"][k % 5];
      return `<polygon points="${x},25 ${x + 5},8 ${x + 10},25" fill="${c}"/><polygon points="${x + 3.5},25 ${x + 5},8 ${x + 6.5},25" fill="#fff" opacity=".6"/>`; }).join("")}
      <path d="M0 4Q25 12 50 4T100 4" fill="none" stroke="#555" stroke-width=".4"/>${[...Array(20).keys()].map((k) => { const x = 2.5 + k * 5, u = (x % 50) / 50, y = 4 + 8 * u * (1 - u);
      return `<polygon points="${x - 1.6},${y} ${x + 1.6},${y} ${x},${y + 3}" fill="${["#e53935", "#fdd835", "#1e88e5", "#43a047"][k % 4]}"/>`; }).join("")}`,
    () => `<rect width="100" height="8" fill="#ffcc80"/><rect y="8" width="100" height="8" fill="#ffb74d"/><rect y="16" width="100" height="8" fill="#ff8a65"/>
      <circle cx="72" cy="22" r="10" fill="#ffeb3b"/>${[[8, 12], [24, 16], [44, 10], [88, 14]].map(([x, t]) =>
      `<path d="M${x} 26V${t}M${x} ${t + 6}H${x - 3}V${t + 2}M${x} ${t + 8}H${x + 3}V${t + 3}" fill="none" stroke="#5d7b3a" stroke-width="2"/>`).join("")}<rect x="0" y="24" width="100" height="2" fill="#e1bc7c"/>`,
  ];
  // (wind ripples and pebbles, the same scatter on every screen but shifted)
  const ripples = (i) => [...Array(10).keys()].map((k) => { const x = (k * 37 + i * 13) % 96, y = 30 + ((k * 53 + i * 7) % 66); return y > 60 && y < 74 ? "" : `<path d="M${x} ${y}q2-1.2 4 0t4 0" fill="none" stroke="#d9b56a" stroke-width=".5"/>`; }).join("") +
    [...Array(14).keys()].map((k) => { const x = (k * 29 + i * 17) % 100, y = 28 + ((k * 41 + i * 11) % 70); return `<circle cx="${x}" cy="${y}" r=".5" fill="#b8904c"/>`; }).join("");
  // 🏝️ the oasis pool (bottom left of the first screen)
  const POOL = `<ellipse cx="22" cy="89" rx="20" ry="8.5" fill="#7cb342"/><ellipse cx="22" cy="89" rx="18" ry="7" fill="#4fc3f7"/><path d="M10 88h4M24 92h5M30 86h3" stroke="#e1f5fe" stroke-width=".6"/>`;
  function sandsGround(i, s) {
    const t = s.theme, r = s.r;
    return `<svg class="ex-bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="100" fill="${t.grass}"/>${BACK[t.bk]()}${ripples(i)}
      <rect x="46" y="${r ? 0 : 72}" width="8" height="${r ? 63 : 28}" fill="${t.path}"/>${i === 0 ? POOL : ""}
      <rect x="0" y="95" width="100" height="5" fill="${t.path}"/>
      ${s.slots.map(([x]) => `<rect x="${x - 2.5}" y="48" width="5" height="16" fill="${t.path}"/>`).join("")}
      <rect x="0" y="63" width="100" height="9" fill="${t.road}"/><rect x="0" y="63" width="100" height=".9" fill="${t.edge}"/><rect x="0" y="71.1" width="100" height=".9" fill="${t.edge}"/>
      ${t.bk === 4 ? [...Array(34).keys()].map((k) => `<circle cx="${k * 3 + 1.5}" cy="${65 + (k % 3) * 2.5}" r=".7" fill="#b9af9f"/>`).join("") : [...Array(12).keys()].map((k) => `<circle cx="${k * 8.3 + 3}" cy="${65 + (k % 3) * 2.6}" r=".5" fill="${t.edge}"/>`).join("")}</svg>`;
  }

  // ---------- 🐪 Desert folk and toys (drawn in the town folk's style; all googly-eyed) ----------
  const CAMEL = (rider = "") => S(`<path d="M22 56V97M34 58V97M62 58V97M72 56V97" stroke="#b5813f" stroke-width="7"/><path d="M12 52Q4 60 7 70" fill="none" stroke-width="3"/>
    <path d="M12 60Q12 32 32 34Q38 14 50 30Q60 14 68 34Q78 44 76 62Z" fill="#d7a35e"/>
    <path d="M70 52Q86 42 84 22Q84 10 94 12Q101 16 99 25Q93 27 91 31Q93 48 78 62Z" fill="#d7a35e"/>${eyes(89, 17, 4.5, 96, 18, 4)}<path d="M93 25Q97 27 99 24" fill="none" stroke-width="2"/>${rider}`);
  const KING_RIDER = `<rect x="38" y="16" width="14" height="14" rx="4" fill="#8e24aa"/><circle cx="45" cy="10" r="8" fill="#ffd2a8"/>${eyes(42, 9, 3.2, 48, 9, 2.8)}
    <polygon points="38,4 38,-4 41,0 45,-6 49,0 52,-4 52,4" fill="#ffca28" stroke-width="1.5"/>`;
  const RING_RIDER = `<rect x="38" y="20" width="14" height="10" rx="3" fill="#e53935"/><text x="45" y="20" font-size="14" text-anchor="middle" stroke="none">💍</text>`;
  const SHARK = S(`<path d="M18 82Q40 30 66 16Q60 50 76 82Z" fill="#78909c"/><path d="M40 78Q52 86 64 74" fill="#7a1a2a"/><path d="M44 79L47 75L50 80L53 75L56 79L59 74" fill="#fff" stroke-width="1"/>
    ${eye(54, 56, 8)}<path d="M4 84Q26 76 50 84T96 84" fill="none" stroke="#e1f5fe" stroke-width="5"/>`);
  const SHEEP = S(`<path d="M30 76V97M44 78V97M58 78V97M70 76V97" stroke="#333" stroke-width="6"/>${blob([[30, 54, 16], [46, 44, 18], [62, 50, 16], [40, 66, 15], [60, 66, 15], [24, 66, 12]], "#fafafa")}
    <ellipse cx="80" cy="52" rx="12" ry="15" fill="#4a4a4a"/><ellipse cx="70" cy="42" rx="9" ry="4" fill="#4a4a4a" transform="rotate(-30 70 42)"/>${eyes(77, 48, 5, 86, 49, 4.5)}<path d="M76 60Q81 64 86 60" fill="none" stroke="#fff" stroke-width="2"/>`);
  const CHAIR = S(`<path d="M10 97L40 50M44 97L24 68M66 97L82 66" stroke="#8d6e63" stroke-width="4"/><path d="M40 50L22 82H70L84 66Z" fill="#ef5350"/><path d="M34 60L74 72M28 70L66 80" stroke="#fff" stroke-width="4"/>
    <ellipse cx="54" cy="66" rx="22" ry="13" fill="#81c784"/><circle cx="34" cy="50" r="14" fill="#81c784"/>
    <rect x="24" y="36" width="9" height="6" rx="2" fill="#222"/><rect x="36" y="36" width="9" height="6" rx="2" fill="#222"/>${eyes(29, 49, 4.5, 40, 49, 5)}<path d="M28 57Q34 62 40 57" fill="none"/>
    <path d="M74 60L86 52" stroke="#81c784" stroke-width="6"/><text x="80" y="52" font-size="16" stroke="none">🥤</text>`);
  const CACTUS = (wink) => S(`<rect x="38" y="16" width="24" height="82" rx="12" fill="#66bb6a"/>
    <path d="M62 62H76Q84 62 84 54V34" fill="none" stroke="#333" stroke-width="14"/><path d="M62 62H76Q84 62 84 54V34" fill="none" stroke="#66bb6a" stroke-width="9"/>
    ${wink ? `<path d="M38 56H26Q18 56 18 48V36" fill="none" stroke="#333" stroke-width="14"/><path d="M38 56H26Q18 56 18 48V36" fill="none" stroke="#66bb6a" stroke-width="9"/>`
    : `<circle cx="84" cy="28" r="7" fill="#66bb6a"/><path d="M78 24Q84 16 90 24" fill="none" stroke-width="2"/>`}
    <path d="M44 74l-3 2M56 82l3 2M46 90l-3 2M58 30l3-2" stroke-width="1.5"/>${eyes(44, 36, 6, 56, 36, 6)}
    ${wink ? `<path class="s-lid" d="M50 30Q56 26 62 30V38Q56 40 50 38Z" fill="#66bb6a"/>` : ""}<path d="M42 46Q50 54 58 46Z" fill="#7a1a2a"/>`);
  const VULTURE = S(`<path d="M12 97V62L22 44M12 74L2 62" fill="none" stroke="#6d4c41" stroke-width="6"/>
    <path class="s-wing" d="M20 42Q-6 48 2 70Q14 60 24 58Z" fill="#4e342e"/><ellipse cx="30" cy="48" rx="14" ry="18" fill="#5d4037"/><ellipse cx="31" cy="31" rx="11" ry="5" fill="#fff"/>
    <path d="M32 30Q30 16 38 12" fill="none" stroke="#f8bbd0" stroke-width="6"/><circle cx="40" cy="12" r="9" fill="#f8bbd0"/><path d="M47 12Q55 14 50 20" fill="#ffca28"/>${eyes(37, 10, 4.5, 44, 11, 4)}
    <path d="M26 66V72M34 66V72" stroke-width="3"/>`);
  const STAND = S(`<path d="M14 30V96M86 30V96" stroke="#8d6e63" stroke-width="5"/><circle cx="50" cy="56" r="13" fill="#ba68c8"/>${eyes(45, 54, 5, 56, 54, 5.5)}<path d="M44 62Q50 67 56 62" fill="none"/>
    <path d="M8 28H92L86 44H14Z" fill="#fff"/><path d="M20 28L22 44M38 28L38 44M56 28L54 44M74 28L70 44" stroke="#e53935" stroke-width="6"/><path d="M8 28H92L86 44H14Z" fill="none"/>
    <rect x="12" y="64" width="76" height="33" fill="#ffcc80"/><path d="M12 74H88" stroke="#ffa726" stroke-width="3"/><text x="50" y="68" font-size="18" text-anchor="middle" stroke="none">🥤🥤</text>`);
  const LIZARD = S(`<ellipse cx="50" cy="86" rx="46" ry="13" fill="#a1887f"/><path d="M14 78Q30 64 60 70Q80 66 92 72Q82 80 60 78Q34 82 14 78Z" fill="#9ccc65"/>
    <path d="M14 78Q4 76 2 84" fill="none" stroke="#9ccc65" stroke-width="5"/><path d="M30 78L26 86M64 78L68 86" stroke-width="3"/>
    <g class="s-shut"><path d="M74 68q3 2 6 0M83 68q3 2 6 0" fill="none" stroke-width="2"/></g><g class="s-open">${eyes(77, 66, 4.5, 86, 66, 4)}</g>
    <text class="s-zz" x="78" y="54" font-size="16" stroke="none">💤</text>`);
  const SKULL = S(`<path class="s-jaw" d="M20 74H84L80 88Q50 96 24 88Z" fill="#efebe9"/><path d="M28 74L32 66L36 74L40 66L44 74L48 66L52 74L56 66L60 74" fill="#fff" stroke-width="1.5"/>
    <path d="M8 72Q6 40 36 34Q68 30 88 48L94 62H62L58 72Z" fill="#f5f5dc"/><path d="M62 62L66 70L70 62L74 70L78 62" fill="#fff" stroke-width="1.5"/>
    ${eye(38, 50, 10)}<ellipse cx="70" cy="50" rx="6" ry="4" fill="#5d4037"/><path d="M14 60Q20 56 22 62" fill="none" stroke-width="2"/>`);
  const FEET = S(`<path d="M38 70V82M62 70V82" stroke="#7e57c2" stroke-width="8"/><ellipse cx="28" cy="90" rx="24" ry="9" fill="#ffab91"/><ellipse cx="72" cy="90" rx="24" ry="9" fill="#ffab91"/>
    <g fill="#ffab91" stroke-width="2"><circle cx="8" cy="86" r="4"/><circle cx="14" cy="82" r="3.5"/><circle cx="92" cy="86" r="4"/><circle cx="86" cy="82" r="3.5"/></g>
    <circle cx="50" cy="52" r="22" fill="#7e57c2"/>${eyes(42, 46, 7, 58, 46, 8)}<path d="M40 60Q50 70 60 60Z" fill="#7a1a2a"/>`);
  const SWEEPER = S(`<g class="s-broom"><path d="M74 18L52 84" stroke="#8d6e63" stroke-width="5"/><path d="M42 80L62 86L58 98L36 94Z" fill="#ffd54f"/></g>
    <rect x="34" y="78" width="10" height="18" rx="4" fill="#ff7043"/><rect x="52" y="78" width="10" height="18" rx="4" fill="#ff7043"/>
    <ellipse cx="48" cy="58" rx="22" ry="24" fill="#ff7043"/><path d="M28 38Q48 18 68 38Z" fill="#1e88e5"/>${eyes(42, 50, 7, 57, 50, 7.5)}<path d="M40 64Q48 72 56 64Z" fill="#7a1a2a"/>
    <path d="M64 60L70 48" stroke="#ff7043" stroke-width="6"/>`);
  const SNAIL = S(`<path d="M78 60L84 40M88 62L96 44" fill="none" stroke-width="3"/>${eyes(84, 40, 5.5, 96, 42, 5)}
    <path d="M4 96Q4 86 14 84H74Q84 60 94 66Q100 78 92 96Z" fill="#a5d6a7"/><path d="M84 80Q88 84 92 80" fill="none" stroke-width="2"/>
    <circle cx="42" cy="58" r="28" fill="#ffb74d"/><path d="M42 58m-3 0a3 3 0 1 1 6 0a8 8 0 1 1 -16 0a13 13 0 1 1 26 0a18 18 0 1 1 -36 0" fill="none" stroke="#e65100" stroke-width="3"/>`);
  const CLOUD = S(`<g class="s-drops" stroke="#4fc3f7" stroke-width="3">${[[24, 62], [38, 70], [52, 60], [66, 68], [80, 62], [30, 84], [58, 86], [74, 82]].map(([x, y]) => `<path d="M${x} ${y}l-2 7"/>`).join("")}</g>
    <path d="M20 54Q6 54 8 40Q10 26 26 28Q30 10 48 12Q64 6 72 22Q92 20 92 38Q94 56 76 54Z" fill="#eceff1"/>${eyes(40, 36, 6, 58, 36, 7)}<path d="M42 46Q50 52 58 46" fill="none"/>`);
  const PAINTER = S(`<path d="M10 97L24 40M44 97L30 40M27 40V97" stroke="#8d6e63" stroke-width="3"/><rect x="6" y="24" width="42" height="34" fill="#fff"/>
    <polygon points="12,54 26,32 40,54" fill="#e0b96a" stroke-width="1.5"/><circle cx="40" cy="32" r="4" fill="#ffeb3b" stroke-width="1"/>
    <rect x="62" y="78" width="9" height="18" rx="4" fill="#26a69a"/><rect x="76" y="78" width="9" height="18" rx="4" fill="#26a69a"/>
    <ellipse cx="73" cy="60" rx="18" ry="22" fill="#26a69a"/><ellipse cx="74" cy="38" rx="14" ry="5" fill="#e53935"/><circle cx="74" cy="33" r="3" fill="#e53935"/>
    ${eyes(68, 52, 6, 80, 52, 6.5)}<path d="M66 64Q73 70 80 64" fill="none"/><g class="s-brush"><path d="M58 62L46 46" stroke="#26a69a" stroke-width="6"/><path d="M46 46L40 38" stroke="#8d6e63" stroke-width="3"/><circle cx="39" cy="36" r="3" fill="#e53935"/></g>`);
  const MUMMY = S(`<path d="M30 52L8 48M70 52L92 48" stroke="#f5f5f5" stroke-width="12"/><path d="M30 52L8 48M70 52L92 48" fill="none" stroke="#333" stroke-width="2"/>
    <rect x="30" y="18" width="40" height="78" rx="18" fill="#f5f5f5"/><path d="M30 30L70 26M30 60L70 54M30 72L70 78M30 86L68 90M32 48L70 44" fill="none" stroke="#bdbdbd" stroke-width="2"/>
    <rect x="32" y="32" width="36" height="12" rx="3" fill="#333"/>${eyes(43, 38, 5, 58, 38, 5.5)}<path d="M66 82Q80 88 76 98" fill="none" stroke="#f5f5f5" stroke-width="5"/>
    <text x="84" y="50" font-size="16" stroke="none">🧼</text>`);
  const CLOWN = S(`<g class="s-balls"><circle cx="26" cy="10" r="6" fill="#e53935"/><circle cx="50" cy="2" r="6" fill="#1e88e5"/><circle cx="74" cy="10" r="6" fill="#fdd835"/></g>
    <path d="M30 54L20 30M70 54L80 30" stroke="#fff" stroke-width="7"/><rect x="36" y="78" width="10" height="16" fill="#1e88e5"/><rect x="54" y="78" width="10" height="16" fill="#1e88e5"/>
    <ellipse cx="34" cy="96" rx="12" ry="4" fill="#e53935"/><ellipse cx="66" cy="96" rx="12" ry="4" fill="#e53935"/>
    <path d="M30 54Q30 84 50 84Q70 84 70 54Z" fill="#fdd835"/><g fill="#e53935" stroke="none"><circle cx="42" cy="66" r="3"/><circle cx="58" cy="72" r="3"/><circle cx="50" cy="60" r="3"/></g>
    ${blob([[34, 36, 8], [66, 36, 8], [38, 26, 7], [62, 26, 7]], "#ab47bc", 4)}<circle cx="50" cy="40" r="15" fill="#fff"/>
    ${eyes(44, 36, 5, 56, 36, 5.5)}<circle cx="50" cy="44" r="5" fill="#e53935"/><path d="M41 49Q50 57 59 49" fill="none" stroke="#e53935" stroke-width="3"/>`);
  const DARTS = S(`<path d="M50 50V97" stroke="#8d6e63" stroke-width="6"/><circle cx="50" cy="36" r="30" fill="#212121"/><circle cx="50" cy="36" r="22" fill="#e53935"/><circle cx="50" cy="36" r="14" fill="#fff"/><circle cx="50" cy="36" r="6" fill="#43a047"/>
    <g class="s-dart"><path d="M50 36L74 30" stroke="#333" stroke-width="3"/><polygon points="72,26 82,24 78,32" fill="#1e88e5" stroke-width="1.5"/></g>`);
  const CORNCART = S(`<path d="M86 60L98 44" stroke="#8d6e63" stroke-width="4"/><rect x="8" y="52" width="80" height="34" rx="6" fill="#e53935"/><path d="M8 62H88" stroke="#fff" stroke-width="4"/>
    <circle cx="26" cy="90" r="8" fill="#424242"/><circle cx="70" cy="90" r="8" fill="#424242"/>
    <rect x="22" y="16" width="52" height="36" rx="4" fill="#e3f2fd" opacity=".9"/><text x="48" y="46" font-size="24" text-anchor="middle" stroke="none">🌽🍿</text>${eyes(38, 72, 5, 56, 72, 5.5)}`);
  const SNAKE = S(`<g class="s-rat"><path d="M84 92L96 80" stroke="#c8a26b" stroke-width="7"/><path d="M90 86l4-4M94 82l3-3" stroke-width="2"/></g>
    <ellipse cx="50" cy="88" rx="38" ry="10" fill="#c8a26b"/><ellipse cx="48" cy="76" rx="28" ry="9" fill="#d7b98a"/>
    <path d="M30 76Q26 40 44 34" fill="none" stroke="#333" stroke-width="13"/><path d="M30 76Q26 40 44 34" fill="none" stroke="#d7b98a" stroke-width="8"/>
    <ellipse cx="50" cy="30" rx="14" ry="10" fill="#d7b98a"/>${eyes(46, 26, 5, 56, 26, 5.5)}<path d="M64 32L74 32L78 28M74 32L78 36" fill="none" stroke="#e53935" stroke-width="2"/>
    <g fill="#8d6e3f" stroke="none"><path d="M30 86l4-3 4 3-4 3z"/><path d="M50 88l4-3 4 3-4 3z"/><path d="M68 85l4-3 4 3-4 3z"/><path d="M40 76l4-3 4 3-4 3z"/></g>`);
  const PLANE = S(`<rect x="22" y="30" width="56" height="7" rx="3" fill="#e53935"/><path d="M30 37V60M70 37V60" stroke-width="2"/>
    <path d="M10 56Q10 46 30 46H84Q96 50 96 58Q96 66 84 68H24Q10 66 10 56Z" fill="#e53935"/><polygon points="12,52 2,36 18,46" fill="#e53935"/>
    <rect x="16" y="58" width="68" height="7" rx="3" fill="#c62828"/><g class="s-prop"><ellipse cx="98" cy="58" rx="2.5" ry="14" fill="#9e9e9e" stroke-width="1.5"/></g>
    <circle cx="52" cy="40" r="10" fill="#ffd2a8"/><rect x="42" y="34" width="20" height="5" rx="2" fill="#795548"/>${eyes(48, 42, 3.6, 56, 42, 3.4)}
    <path d="M42 46Q30 44 22 40" fill="none" stroke="#fdd835" stroke-width="4"/>`);
  const ICECART = S(`<path d="M16 40V60" stroke="#8d6e63" stroke-width="3"/><path d="M0 40Q16 22 32 40Z" fill="#f48fb1"/>
    <rect x="6" y="58" width="70" height="28" rx="6" fill="#81d4fa"/><circle cx="20" cy="90" r="7" fill="#424242"/><circle cx="62" cy="90" r="7" fill="#424242"/>
    <polygon points="44,58 62,58 53,80" fill="#e0a560"/><circle cx="53" cy="42" r="16" fill="#fff8e1"/>
    <g class="s-drip"><path d="M42 50Q40 62 44 60Q46 54 48 52" fill="#fff8e1" stroke-width="1.5"/></g>${eyes(47, 40, 5, 59, 40, 5.5)}<path d="M47 50Q53 54 59 50" fill="none"/>
    <path d="M80 92V54" stroke="#ff7043" stroke-width="8"/><circle cx="86" cy="44" r="12" fill="#ff7043"/>${eyes(82, 42, 4, 90, 42, 4.5)}<path d="M82 50Q86 53 90 50" fill="none"/>`);
  const BIKER = S(`<g class="s-whl"><circle cx="22" cy="82" r="14" fill="none" stroke-width="4"/><path d="M22 68V96M8 82H36" stroke-width="1.5"/></g>
    <g class="s-whl"><circle cx="78" cy="82" r="14" fill="none" stroke-width="4"/><path d="M78 68V96M64 82H92" stroke-width="1.5"/></g>
    <path d="M22 82L44 62H70L78 82M44 62L52 82H22M70 62L66 50" fill="none" stroke="#1e88e5" stroke-width="4"/>
    <path d="M44 58L50 34" stroke="#43a047" stroke-width="12"/><circle cx="54" cy="22" r="13" fill="#43a047"/><path d="M41 20Q54 2 67 20Z" fill="#fdd835"/>
    ${eyes(52, 22, 4.5, 61, 22, 4)}<path d="M52 30Q57 33 62 30" fill="none"/><path d="M50 40L66 50" stroke="#43a047" stroke-width="6"/>`);
  const KITEKID = S(`<g class="s-kite"><polygon points="70,-6 86,10 70,30 54,10" fill="#e53935"/><path d="M70 -6V30M54 10H86" stroke-width="1.5"/><path d="M70 30Q64 38 72 44" fill="none" stroke-width="1.5"/></g>
    <path d="M70 30Q60 58 40 70" fill="none" stroke="#fff" stroke-width="1.2"/>
    <rect x="22" y="80" width="8" height="16" rx="3" fill="#5c6bc0"/><rect x="34" y="80" width="8" height="16" rx="3" fill="#5c6bc0"/>
    <ellipse cx="32" cy="68" rx="15" ry="16" fill="#ffca28"/><circle cx="32" cy="46" r="12" fill="#ffd2a8"/>${eyes(28, 44, 4.5, 37, 44, 4)}<path d="M27 52Q32 56 37 52Z" fill="#7a1a2a"/>
    <path d="M44 64L42 70" stroke="#ffca28" stroke-width="6"/><path d="M22 36Q32 26 42 36" fill="#6d4c41"/>`);
  const SKUNK = S(`<path d="M18 70Q-2 50 10 24Q20 6 34 20Q20 34 30 58Z" fill="#333"/><path d="M14 26Q8 44 24 62" fill="none" stroke="#fff" stroke-width="5"/>
    <path d="M40 86V97M66 86V97" stroke="#333" stroke-width="7"/><ellipse cx="52" cy="72" rx="28" ry="18" fill="#424242"/><path d="M30 64Q52 56 78 66" fill="none" stroke="#fff" stroke-width="5"/>
    <circle cx="80" cy="56" r="14" fill="#424242"/><circle cx="74" cy="42" r="5" fill="#424242"/><circle cx="88" cy="42" r="5" fill="#424242"/>${eyes(76, 54, 5, 86, 54, 4.5)}<ellipse cx="92" cy="62" rx="4" ry="3" fill="#f48fb1"/>`);
  const CHICK = S(`<path d="M42 90V97M56 90V97" stroke="#ff9800" stroke-width="3"/><ellipse cx="50" cy="76" rx="22" ry="17" fill="#ffeb3b"/><path d="M36 76Q30 70 38 66" fill="none" stroke-width="2"/>
    <circle cx="62" cy="58" r="13" fill="#ffeb3b"/><path d="M54 46Q58 38 62 46Q64 38 68 46" fill="none" stroke-width="2"/>${eyes(59, 56, 4.5, 67, 57, 4)}<path d="M74 60L82 62L74 65Z" fill="#ff9800" stroke-width="1.5"/>`);
  const MOUND = S(`<path d="M4 92Q14 50 50 48Q86 50 96 92Z" fill="#e5c27f"/><path d="M20 80q4-2 8 0M56 70q4-2 8 0M40 86q4-2 8 0" fill="none" stroke="#c9a15b" stroke-width="1.5"/>`);

  // { s, x, y, k, art, words: [[word, emoji]…], lines, act / anim, patrol, still, auto } (js/explore.js critters)
  const CRITTERS = [
    // 🌴 OASIS: sh ch th (top left)
    { s: 0, x: 14, y: 93, k: 1.1, z: 99, nosh: true, art: SHARK, words: [["shark", "🦈"]], lines: ["Shark! Don't worry, I only eat chips!"], patrol: { x2: 31, t: 9 } },
    { s: 0, x: 55, y: 95, k: 1.3, art: SHEEP, words: [["sheep", "🐑"]], lines: ["Baa! Sheep!"], patrol: { x2: 63, t: 8 } },
    { s: 0, x: 77, y: 95, k: 1.7, art: CAMEL(), words: [["chips", "🍟"], ["cheese", "🧀"]], lines: ["Chips! Crunch crunch!", "Cheese! Yum!"] },
    { s: 0, x: 93, y: 99, k: 1.3, art: CHAIR, words: [["chair", "🪑"]], lines: ["Ahh, my chair! Nice and hot!"] },
    { s: 0, x: 6, y: 71, k: 0.8, art: CHICK, words: [["chick", "🐤"]], patrol: { x2: 94, t: 22, delay: 0 } },
    { s: 0, x: 6, y: 71, k: 0.8, art: CHICK, words: [["chick", "🐥"]], patrol: { x2: 94, t: 22, delay: 0.8 } },
    { s: 0, x: 6, y: 71, k: 0.8, art: CHICK, words: [["three", "3️⃣"]], patrol: { x2: 94, t: 22, delay: 1.6 } },
    { s: 0, x: 66, y: 60, k: 1.1, art: CACTUS(false), words: [["thumb", "👍"]], lines: ["Thumbs up!"], still: true },
    // 🐪 DUNES: ng nk (bottom left)
    { s: 3, x: 8, y: 61, k: 1.5, art: VULTURE, words: [["wing", "🪽"]], lines: ["Flap flap! Look at my wing!"], still: true, anim: "s-flap", ms: 1200 },
    { s: 3, x: 92, y: 61, k: 1.2, art: CACTUS(true), words: [["wink", "😉"]], still: true, anim: "s-wink", ms: 1300 },
    { s: 3, x: 6, y: 71, k: 1.6, art: CAMEL(KING_RIDER), words: [["king", "👑"]], lines: ["I am the king of the sand!"], patrol: { x2: 94, t: 26, delay: 0 } },
    { s: 3, x: 6, y: 71, k: 1.6, art: CAMEL(RING_RIDER), words: [["ring", "💍"]], lines: ["A ring for the king!"], patrol: { x2: 94, t: 26, delay: 3.4 } },
    { s: 3, x: 10, y: 97, k: 1.2, art: SKUNK, words: [["skunk", "💨"]], lines: ["Skunk! Pee-yew!"], patrol: { x2: 32, t: 12 } },
    { s: 3, x: 39, y: 98, k: 0.8, art: emo("💍"), words: [["ring", "✨"]], act: "spin", still: true },
    { s: 3, x: 64, y: 98, k: 1.5, art: STAND, words: [["drink", "🥤"]], lines: ["A cold drink! Slurp!"], still: true },
    // 🏜️ CANYON: ee oo ai (top middle)
    { s: 1, x: 4, y: 60, k: 1.1, art: emo("🌳"), words: [["tree", "🍃"]], still: true, act: "spin" },
    { s: 1, x: 66, y: 84, k: 0.8, nosh: true, art: emo("🐝"), words: [["bee", "🐝"]], lines: ["Bzzz! Bee!"], act: "path", pts: [[66, 84], [74, 80], [84, 86], [70, 88]] },
    { s: 1, x: 8, y: 71, k: 1.3, art: SWEEPER, words: [["broom", "🧹"]], lines: ["Sweep sweep! Sand everywhere!"], patrol: { x2: 92, t: 22 } },
    { s: 1, x: 15, y: 98, k: 2, art: LIZARD, words: [["sleep", "😴"]], lines: ["Huh? I was asleep! Zzz…"], still: true, anim: "s-wake", ms: 1800 },
    { s: 1, x: 38, y: 98, k: 1.6, art: SKULL, words: [["tooth", "🦷"]], lines: ["Chomp! Look at my tooth!"], still: true, anim: "s-chomp", ms: 900 },
    ...(window.Toys ? [{ s: 1, x: 92, y: 98, k: 1.2, ...Toys.hat([["ship", "🚢"], ["fish", "🐟"], ["shell", "🐚"], ["chick", "🐤"], ["cheese", "🧀"], ["sheep", "🐑"]]) }] : []),   // 🎩 sh / ch magic hat
    { s: 1, x: 58, y: 97, k: 1.25, art: FEET, words: [["feet", "🦶"]], lines: ["Stomp stomp! Big feet!"], patrol: { x2: 78, t: 11 } },
    // 🔺 PYRAMIDS: oa ow (bottom middle)
    { s: 4, x: 8, y: 60, k: 1.3, art: emo("🐐"), words: [["goat", "🐐"]], lines: ["Maa! Goat!"], act: "spin" },
    { s: 4, x: 50, y: 40, k: 1.4, nosh: true, art: CLOUD, words: [["rain", "🌧️"]], lines: ["Rain! In the desert!"], still: true, anim: "s-rain", ms: 1800 },
    { s: 4, x: 92, y: 61, k: 1.25, art: MUMMY, words: [["soap", "🫧"], ["coat", "🧥"]], lines: ["Scrub scrub! Soap!", "Is this my coat?"] },
    { s: 4, x: 6, y: 70, k: 2.6, art: K.train ? K.train() : emo("🚂"), words: [["train", "🚆"]], lines: ["Choo choo! Train!"], patrol: { x2: 94, t: 20 } },
    { s: 4, x: 8, y: 97, k: 1.1, art: SNAIL, words: [["snail", "🐌"]], lines: ["Snail! Slow and steady!"], patrol: { x2: 34, t: 30 } },
    { s: 4, x: 54, y: 98, k: 1.6, art: PAINTER, words: [["paint", "🎨"]], lines: ["Paint! A pyramid!"], still: true, anim: "s-paint", ms: 1300 },
    { s: 4, x: 74, y: 98, k: 1.3, art: emo("⛵"), words: [["boat", "⛵"]], lines: ["A boat in the sand? Silly!"], act: "spin" },
    // ⛺ BAZAAR: ar or (bottom right)
    { s: 5, x: 92, y: 60, k: 1.1, art: DARTS, words: [["dart", "🎯"]], lines: ["Dart! Bullseye!"], still: true, anim: "s-darts", ms: 1100 },
    { s: 5, x: 6, y: 70, k: 1.3, art: K.kart ? K.kart("#26a69a", "#ffcc80", `<path d="M36 32Q54 10 72 32Z" fill="#e53935"/>`) : emo("🚗"), words: [["car", "🚗"]], lines: ["Vroom! Car!"], patrol: { x2: 94, t: 8, delay: 0 } },
    { s: 5, x: 6, y: 70, k: 1.3, art: K.kart ? K.kart("#fb8c00", "#a5d6a7", `<path d="M38 28L33 6L47 20ZM68 28L74 6L60 20Z" fill="#2e7d32"/>`) : emo("🚙"), words: [["car", "🚙"]], patrol: { x2: 94, t: 8, delay: 2.5 } },
    { s: 5, x: 8, y: 97, k: 1.1, art: emo("🌪️"), words: [["storm", "🌪️"]], lines: ["Whoosh! A sand storm!"], act: "spin" },
    { s: 5, x: 26, y: 98, k: 1.5, art: CLOWN, words: [["clown", "🤡"]], lines: ["Honk honk! Clown!"], still: true, anim: "s-juggle", ms: 1400 },
    { s: 5, x: 44, y: 98, k: 1.2, art: emo("🐴"), words: [["horse", "🐴"]], lines: ["Neigh! Horse!"], patrol: { x2: 58, t: 10 }, flip: true },
    { s: 5, x: 74, y: 98, k: 1.5, art: CORNCART, words: [["corn", "🌽"]], lines: ["Pop pop! Corn!"], still: true },
    { s: 5, x: 8, y: 60, k: 1, art: emo("🐮"), words: [["cow", "🐮"]], lines: ["Moo! Cow!"], act: "spin" },
    // 🌵 CACTUS: a_e i_e o_e (top right)
    { s: 2, x: 50, y: 12, k: 1.3, nosh: true, art: PLANE, words: [["plane", "✈️"]], lines: ["Zoom! Plane!"], act: "fly", auto: 12000, still: true },
    { s: 2, x: 34, y: 60, k: 0.9, art: emo("🌹"), words: [["rose", "🌹"]], act: "grow", still: true },
    { s: 2, x: 6, y: 70, k: 1.3, art: BIKER, words: [["bike", "🚲"]], lines: ["Ding ding! Bike!"], patrol: { x2: 94, t: 11 } },
    { s: 2, x: 9, y: 98, k: 1.3, art: SNAKE, words: [["snake", "🐍"]], lines: ["Sss! Snake! Rattle rattle!"], still: true, anim: "s-rattle", ms: 1000 },
    { s: 2, x: 29, y: 98, k: 1.6, art: ICECART, words: [["ice cream", "🍦"]], lines: ["Ice cream! Quick, it's melting!"], still: true, anim: "s-melt", ms: 1400 },
    { s: 2, x: 40, y: 98, k: 1.1, art: emo("🐕"), words: [["bone", "🦴"], ["nose", "👃"]], lines: ["Woof! Bone!", "Sniff sniff! My nose!"], act: "spin" },
    { s: 2, x: 66, y: 98, k: 1.8, art: KITEKID, words: [["kite", "🪁"]], lines: ["Kite! Up, up, up!"], still: true, anim: "s-swoop", ms: 1500 },
    { s: 2, x: 82, y: 98, k: 1, art: emo("🎂"), words: [["cake", "🎂"], ["grapes", "🍇"]], lines: ["Cake! Happy birthday!", "Grapes! Yum!"], act: "spin" },
  ];

  X.addPlace({
    id: "sands", name: "SOUND SANDS", ico: "🏜️", cols: 3, rows: 2, hi: "sound",
    // (the 3-house screens are on the top row: on the bottom row the ▲ arrow would cover a middle house's sign)
    // Left: special friends (sh ch th / ng nk); middle: vowel teams (ee oo ai / oa ow); right: magic e / ar or.
    screens: [
      { blds: ["sd-sh", "sd-ch", "sd-th"], slots: [[18, 52], [50, 50], [82, 52]], c: 0, r: 0, label: "sh ch th", theme: THEMES[0] },
      { blds: ["sd-ee", "sd-oo", "sd-ai"], slots: [[18, 52], [50, 50], [82, 52]], c: 1, r: 0, label: "ee oo ai", theme: THEMES[2] },
      { blds: ["sd-a_e", "sd-i_e", "sd-o_e"], slots: [[18, 52], [50, 50], [82, 52]], c: 2, r: 0, label: "a_e i_e o_e", theme: THEMES[5] },
      { blds: ["sd-ng", "sd-nk"], slots: [[27, 52], [73, 52]], c: 0, r: 1, label: "ng nk", theme: THEMES[1] },
      { blds: ["sd-oa", "sd-ow"], slots: [[27, 52], [73, 52]], c: 1, r: 1, label: "oa ow", theme: THEMES[3] },
      { blds: ["sd-ar", "sd-or"], slots: [[27, 52], [73, 52]], c: 2, r: 1, label: "ar or", theme: THEMES[4] },
    ],
    ground: sandsGround,
    decor: [
      [["🌴", 3, 57, 1.5], ["🌴", 97, 57, 1.5], ["🌴", 40, 84, 1.3]],
      [],
      [["🌵", 4, 60, 1.2]],
      [],
      [["🌵", 50, 60, 0.9], ["🌵", 92, 99, 0.8]],
      [],
    ],
    props: { mound: MOUND },
    loot: [["crate", 40, 99, 1], ["⛺", 34, 58, 1.3], ["🪣", 94, 99, 1], ["🛢️", 84, 90, 1.1], ["🏺", 34, 85, 1.2], ["🧺", 90, 98, 1.2]],
    stars: [
      { p: "🐚", x: 5, y: 99, s: 0.9, word: "PEEK!" },
      { p: "🪨", x: 94, y: 98, s: 1.1, word: "BONK!" },
      { p: "🌵", x: 96, y: 60, s: 1.2, word: "OUCH!" },
      { p: "mound", x: 94, y: 99, s: 1.4, word: "DIG!", taps: 3 },
      { p: "⚱️", x: 92, y: 85, s: 1.1, word: "PEEK!" },
      { p: "🏺", x: 50, y: 58, s: 0.9, word: "PEEK!" },
    ],
    starChar: "sheephero",
    folks: TF ? [{ id: "digger", s: 1, x: 66, y: 58 }, { id: "pirate", s: 2, x: 66, y: 59 }, { id: "cowboy", s: 3, x: 50, y: 99 }, { id: "ninja", s: 5, roofs: true }] : [],
    critters: CRITTERS,
    exit: { s: 0 }, bus: { s: 0, x: 34, y: 62 },
    map: { x: 84, y: 45, show: ["sd-sh", "sd-ee", "sd-ai"] },
  }, SANDS_BLDS);

  // Little extra CSS for the desert toys' moves
  const css = document.createElement("style");
  css.textContent = `
#explore .cr .s-lid{opacity:0;transition:opacity .1s}
#explore .cr.s-wink .s-lid{opacity:1}
#explore .cr .s-wing{transform-box:fill-box;transform-origin:100% 20%}
#explore .cr.s-flap .s-wing{animation:sFlap .2s ease-in-out 6 alternate}
@keyframes sFlap{to{transform:rotate(30deg)}}
#explore .cr .s-open{opacity:0}#explore .cr.s-wake .s-open{opacity:1}#explore .cr.s-wake .s-shut,#explore .cr.s-wake .s-zz{opacity:0}
#explore .cr .s-zz{animation:sZz 2.4s ease-in-out infinite}
@keyframes sZz{0%{opacity:0;transform:translate(0,4px)}40%{opacity:1}100%{opacity:0;transform:translate(6px,-10px)}}
#explore .cr.s-wake .fo-in{animation:foAct .6s 2}
#explore .cr .s-jaw{transform-box:fill-box;transform-origin:10% 0}
#explore .cr.s-chomp .s-jaw{animation:sChomp .3s ease-in-out 3 alternate}
@keyframes sChomp{to{transform:rotate(14deg)}}
#explore .cr .s-broom{transform-box:fill-box;transform-origin:50% 0;animation:sSweep .5s ease-in-out infinite alternate}
@keyframes sSweep{from{transform:rotate(-10deg)}to{transform:rotate(12deg)}}
#explore .cr .s-drops{opacity:0}
#explore .cr.s-rain .s-drops{animation:sRain .45s linear 4}
@keyframes sRain{0%{opacity:1;transform:translateY(-6px)}100%{opacity:.2;transform:translateY(12px)}}
#explore .cr .s-brush{transform-box:fill-box;transform-origin:100% 100%}
#explore .cr.s-paint .s-brush{animation:sBrush .25s ease-in-out 5 alternate}
@keyframes sBrush{to{transform:rotate(-24deg)}}
#explore .cr .s-balls circle{transform-box:fill-box;transform-origin:50% 50%}
#explore .cr.s-juggle .s-balls circle{animation:sJug .45s ease-in-out 3 alternate}
#explore .cr.s-juggle .s-balls circle:nth-child(2){animation-delay:.15s}#explore .cr.s-juggle .s-balls circle:nth-child(3){animation-delay:.3s}
@keyframes sJug{to{transform:translateY(-14px)}}
#explore .cr.s-darts .s-dart{animation:sDart .5s ease-in 2}
@keyframes sDart{0%{transform:translate(50px,-30px);opacity:0}30%{opacity:1}100%{transform:translate(0,0)}}
#explore .cr .s-rat{transform-box:fill-box;transform-origin:0 100%}
#explore .cr.s-rattle .s-rat{animation:sRat .08s linear 12 alternate}
@keyframes sRat{to{transform:rotate(14deg)}}
#explore .cr .s-drip{transform-box:fill-box;transform-origin:50% 0}
#explore .cr.s-melt .s-drip{animation:sDrip 1.3s ease-in}
@keyframes sDrip{50%{transform:scaleY(1.8)}}
#explore .cr.s-melt .fo-in{animation:foAct .7s}
#explore .cr .s-prop{transform-box:fill-box;transform-origin:50% 50%;animation:sProp .15s linear infinite alternate}
@keyframes sProp{to{transform:scaleY(.15)}}
#explore .cr .s-whl{transform-box:fill-box;transform-origin:50% 50%;animation:busWheel .6s linear infinite}
#explore .cr .s-kite{transform-box:fill-box;transform-origin:50% 100%;animation:sKite 1.6s ease-in-out infinite alternate}
#explore .cr.s-swoop .s-kite{animation:sSwoop 1.4s ease-in-out}
@keyframes sKite{from{transform:rotate(-8deg)}to{transform:rotate(8deg)}}
@keyframes sSwoop{30%{transform:translate(-10px,10px) rotate(-40deg)}60%{transform:translate(8px,-6px) rotate(30deg)}}
@media (prefers-reduced-motion:reduce){#explore .cr .s-broom,#explore .cr .s-prop,#explore .cr .s-whl,#explore .cr .s-kite,#explore .cr .s-zz{animation:none}}
`;
  document.head.appendChild(css);
})();
