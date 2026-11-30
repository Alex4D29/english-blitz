// 🏘️ EXPLORE (the teacher's idea, 2026-11-30; replaced Boss Battle): walk your character around PHONICS TOWN.
// The town is a 3×2 grid of screens (A–E, F–J, K–N / O–R, S–V, W–Z). Tap to walk; walk off an edge (or tap a
// big edge arrow) and the camera pans to the next screen. Every letter has a house that IS its picture (an apple,
// a ball, a cat's head…), drawn in SVG with googly-eye windows. Tap a house: you walk to its door and go in.
// Inside is a room you can walk around: the big capital and lowercase letter on the wall, the letter's pictures
// spread over the floor (tap: you walk over and it says its word), the CHALLENGE portal at the top centre and the
// door out at the bottom. The CHALLENGE is 5 levels where every question is about that letter (ABC/PHONICS: the
// letter; CVC: words with it; HFW: words starting with it; done in frame.js prepItems via adv.letter).
(function () {
  "use strict";
  const KEY = "wwe.explore";
  const LEVELS = 5;
  const C = () => window.Core;
  const F = () => window.FrameAPI;

  // ---------- 🎨 House art (viewBox 0 0 100 100, standing on y≈97) ----------
  const eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle class="pp" cx="${x + r * 0.1}" cy="${y + r * 0.15}" r="${r * 0.46}" fill="#222" stroke="none"/>`;
  const eyes = (x1, y1, r1, x2, y2, r2) => eye(x1, y1, r1) + eye(x2, y2, r2);
  const door = (cx, by, w, h, c = "#6d4c41") => `<path d="M${cx - w / 2} ${by}V${by - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${cx + w / 2} ${by - h + w / 2}V${by}Z" fill="${c}"/><circle cx="${cx + w / 4}" cy="${by - h / 2 + 2}" r="1.6" fill="#ffd54f" stroke="none"/>`;
  const star = (cx, cy, ro, ri, n) => [...Array(n * 2)].map((_, i) => { const a = (Math.PI * i) / n - Math.PI / 2, r = i % 2 ? ri : ro; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(" ");
  const shine = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".35" stroke="none"/>`;

  const HOUSES = {
    A: { name: "APPLE HOUSE", color: "#e53935", art: () => `
      <path d="M50 92Q50 60 50 26" fill="none"/>
      <path d="M50 26C30 12 6 22 8 50C10 80 30 98 50 92C70 98 90 80 92 50C94 22 70 12 50 26Z" fill="#e53935"/>${shine(26, 42, 5, 11)}
      <path d="M50 26Q48 14 54 5" fill="none" stroke="#5d4037" stroke-width="5"/><path d="M54 14Q68 1 80 9Q67 21 54 14Z" fill="#43a047"/>
      ${eyes(34, 48, 9, 64, 46, 11)}${door(50, 95, 20, 28)}` },
    B: { name: "BALL HOUSE", color: "#1e88e5", art: (id) => `
      <defs><clipPath id="${id}"><circle cx="50" cy="56" r="41"/></clipPath></defs>
      <circle cx="50" cy="56" r="41" fill="#e53935"/><g clip-path="url(#${id})" stroke="none"><path d="M50 15Q86 56 50 97Q14 56 50 15Z" fill="#ffeb3b"/><path d="M50 15Q66 56 50 97Q34 56 50 15Z" fill="#1e88e5"/><circle cx="50" cy="15" r="10" fill="#fff"/></g>
      <circle cx="50" cy="56" r="41" fill="none"/>${shine(30, 36, 6, 10)}
      ${eyes(30, 50, 9, 70, 50, 10)}${door(50, 97, 18, 26)}` },
    C: { name: "CAT HOUSE", color: "#fb8c00", art: () => `
      <polygon points="12,46 16,6 44,30" fill="#ffb74d"/><polygon points="88,46 84,6 56,30" fill="#ffb74d"/><polygon points="19,36 20,16 34,30" fill="#f48fb1" stroke="none"/><polygon points="81,36 80,16 66,30" fill="#f48fb1" stroke="none"/>
      <ellipse cx="50" cy="61" rx="42" ry="35" fill="#ffb74d"/><path d="M44 30V40M50 28V40M56 30V40" stroke="#e65100" stroke-width="3"/>
      ${eyes(34, 52, 9, 66, 52, 10)}<polygon points="45,62 55,62 50,68" fill="#f06292"/>
      <path d="M8 62L28 66M8 72L28 70M92 62L72 66M92 72L72 70" stroke-width="2"/>${door(50, 97, 18, 24)}` },
    D: { name: "DOG HOUSE", color: "#8d6e63", art: () => `
      <ellipse cx="50" cy="58" rx="36" ry="38" fill="#bcaaa4"/><ellipse cx="62" cy="40" rx="13" ry="11" fill="#8d6e63" stroke="none"/>
      <ellipse cx="14" cy="50" rx="10" ry="26" fill="#6d4c41" transform="rotate(18 14 50)"/><ellipse cx="86" cy="50" rx="10" ry="26" fill="#6d4c41" transform="rotate(-18 86 50)"/>
      ${eyes(38, 40, 9, 62, 40, 10)}<ellipse cx="50" cy="60" rx="15" ry="9" fill="#efebe9"/><ellipse cx="50" cy="56" rx="6" ry="4" fill="#222"/>
      <path d="M42 64Q50 70 58 64" fill="none"/>${door(50, 97, 18, 24)}` },
    E: { name: "EGG HOUSE", color: "#fdd835", art: () => `
      <ellipse cx="50" cy="56" rx="35" ry="42" fill="#fff8e1"/>${shine(32, 36, 5, 10)}
      <polyline points="17,40 26,33 34,42 42,33 50,42 58,33 66,42 74,33 83,40" fill="none"/>
      <g fill="#bcaaa4" stroke="none"><circle cx="30" cy="70" r="2.5"/><circle cx="70" cy="74" r="3"/><circle cx="64" cy="26" r="2"/><circle cx="26" cy="54" r="2"/></g>
      ${eyes(38, 56, 8, 62, 56, 9)}${door(50, 97, 18, 24)}` },
    F: { name: "FISH HOUSE", color: "#29b6f6", art: () => `
      <path d="M38 96V84M62 96V84" stroke-width="4"/><polygon points="78,58 98,34 98,82" fill="#0288d1"/><path d="M30 34L48 16L62 34Z" fill="#0288d1"/>
      <ellipse cx="46" cy="60" rx="40" ry="28" fill="#29b6f6"/>${shine(30, 44, 8, 4)}
      <path d="M58 50Q64 56 58 62M66 48Q72 56 66 64M50 52Q56 56 50 60" fill="none" stroke-width="2"/>
      ${eyes(20, 52, 9, 36, 48, 7)}<path d="M8 64Q14 68 18 64" fill="none"/>${door(46, 90, 16, 22)}` },
    G: { name: "GOAT HOUSE", color: "#9e9e9e", art: () => `
      <path d="M36 28Q22 2 8 20" fill="none" stroke="#757575" stroke-width="7"/><path d="M64 28Q78 2 92 20" fill="none" stroke="#757575" stroke-width="7"/>
      <ellipse cx="16" cy="42" rx="14" ry="6" fill="#e0e0e0" transform="rotate(20 16 42)"/><ellipse cx="84" cy="42" rx="14" ry="6" fill="#e0e0e0" transform="rotate(-20 84 42)"/>
      <path d="M22 40Q22 18 50 18Q78 18 78 40L72 88Q50 100 28 88Z" fill="#f5f5f5"/>
      ${eyes(38, 44, 8, 62, 44, 9)}<g fill="#222" stroke="none"><ellipse cx="45" cy="64" rx="2.5" ry="1.6"/><ellipse cx="55" cy="64" rx="2.5" ry="1.6"/></g>
      <path d="M28 88Q22 96 30 99M72 88Q78 96 70 99" fill="none" stroke-width="2"/>${door(50, 97, 16, 24)}` },
    H: { name: "HAT HOUSE", color: "#5e35b1", art: () => `
      <rect x="24" y="8" width="52" height="82" rx="5" fill="#5e35b1"/><rect x="24" y="62" width="52" height="11" fill="#e53935"/>
      <ellipse cx="50" cy="8" rx="26" ry="5" fill="#7e57c2"/>${shine(32, 34, 3, 16)}<ellipse cx="50" cy="91" rx="46" ry="8" fill="#4527a0"/>
      <text x="76" y="62" font-size="16" stroke="none">🌼</text>${eyes(40, 36, 8, 60, 36, 9)}${door(50, 97, 16, 26)}` },
    I: { name: "INSECT HOUSE", color: "#7cb342", art: () => `
      <path d="M68 34L62 10M80 34L88 12" fill="none" stroke-width="3"/><circle cx="62" cy="10" r="4" fill="#e53935"/><circle cx="88" cy="12" r="4" fill="#e53935"/>
      <path d="M12 96V90M30 97V90M48 97V90" stroke-width="3"/>
      <circle cx="13" cy="82" r="11" fill="#8bc34a"/><circle cx="30" cy="78" r="14" fill="#9ccc65"/><circle cx="50" cy="76" r="17" fill="#8bc34a"/>
      <circle cx="74" cy="56" r="24" fill="#9ccc65"/>${shine(66, 42, 6, 4)}${eyes(66, 52, 7, 82, 52, 8)}<path d="M68 66Q76 72 84 66" fill="none"/>
      ${door(50, 96, 14, 20)}` },
    J: { name: "JUICE HOUSE", color: "#fb8c00", art: () => `
      <path d="M62 22V4H78" fill="none" stroke="#e91e63" stroke-width="5"/>
      <rect x="22" y="22" width="56" height="75" rx="4" fill="#ff9800"/><polygon points="22,22 50,12 78,22" fill="#ffb74d"/>
      <circle cx="50" cy="58" r="11" fill="#ffca28"/><path d="M50 47Q56 40 62 44Q56 50 50 47Z" fill="#43a047"/>
      ${eyes(38, 36, 8, 62, 36, 9)}${door(50, 97, 16, 22)}` },
    K: { name: "KITE HOUSE", color: "#e91e63", art: () => `
      <path d="M50 88Q70 92 66 98" fill="none" stroke-width="2"/><polygon points="62,92 70,96 64,100" fill="#ffeb3b" stroke-width="1.5"/>
      <polygon points="50,4 88,44 50,90 12,44" fill="#e91e63"/><polygon points="50,4 88,44 50,44" fill="#ffeb3b"/><polygon points="12,44 50,44 50,90" fill="#ffeb3b"/>
      <path d="M50 4V90M12 44H88" stroke-width="2"/>${eyes(36, 34, 7, 64, 34, 8)}${door(50, 86, 14, 22)}` },
    L: { name: "LION HOUSE", color: "#ef6c00", art: () => `
      <polygon points="${star(50, 54, 47, 37, 16)}" fill="#ef6c00"/><circle cx="30" cy="30" r="7" fill="#ffca28"/><circle cx="70" cy="30" r="7" fill="#ffca28"/>
      <circle cx="50" cy="56" r="31" fill="#ffca28"/>${eyes(39, 48, 8, 61, 48, 9)}<polygon points="45,58 55,58 50,64" fill="#6d4c41"/>
      <path d="M50 64Q44 70 40 66M50 64Q56 70 60 66" fill="none" stroke-width="2"/>${door(50, 97, 16, 22)}` },
    M: { name: "MOON HOUSE", color: "#fbc02d", art: (id) => `
      <defs><mask id="${id}"><rect width="100" height="100" fill="#fff"/><circle cx="68" cy="38" r="36" fill="#000"/></mask><clipPath id="${id}c"><circle cx="50" cy="52" r="45"/></clipPath></defs>
      <circle cx="50" cy="52" r="45" fill="#ffeb3b" mask="url(#${id})"/><circle cx="68" cy="38" r="36" fill="none" clip-path="url(#${id}c)"/>
      <g fill="#fff59d" stroke-width="1.5"><polygon points="${star(84, 82, 7, 3, 5)}"/><polygon points="${star(90, 10, 5, 2, 5)}"/></g>
      ${eyes(18, 54, 8, 28, 72, 8)}${door(44, 97, 16, 22)}` },
    N: { name: "NEST HOUSE", color: "#795548", art: () => `
      <polygon points="74,38 90,42 74,46" fill="#ffa000"/><circle cx="54" cy="42" r="24" fill="#42a5f5"/><path d="M34 46Q24 40 30 30" fill="#1e88e5"/>
      ${eyes(48, 36, 7, 64, 36, 8)}
      <path d="M4 60Q50 122 96 60Z" fill="#8d6e63"/><path d="M10 66Q50 92 90 66M16 74Q50 100 84 74M8 62L26 72M92 62L74 72" fill="none" stroke="#5d4037" stroke-width="2"/>
      ${door(50, 92, 16, 20)}` },
    O: { name: "OCTOPUS HOUSE", color: "#ab47bc", art: () => `
      <g fill="none" stroke="#8e24aa" stroke-width="9"><path d="M20 58Q8 80 18 92Q24 96 26 90"/><path d="M34 62Q28 84 36 96"/><path d="M66 62Q72 84 64 96"/><path d="M80 58Q92 80 82 92Q76 96 74 90"/></g>
      <path d="M12 66C10 10 90 10 88 66Q50 74 12 66Z" fill="#ab47bc"/>${shine(30, 30, 6, 10)}<g fill="#ce93d8" stroke="none"><circle cx="70" cy="28" r="4"/><circle cx="78" cy="40" r="3"/><circle cx="24" cy="52" r="3"/></g>
      ${eyes(38, 44, 9, 62, 44, 10)}${door(50, 97, 16, 32)}` },
    P: { name: "PIG HOUSE", color: "#f06292", art: () => `
      <polygon points="16,34 20,6 40,24" fill="#f06292"/><polygon points="84,34 80,6 60,24" fill="#f06292"/>
      <ellipse cx="50" cy="58" rx="42" ry="38" fill="#f8bbd0"/>${eyes(32, 44, 8, 68, 44, 9)}
      <ellipse cx="50" cy="62" rx="15" ry="10" fill="#f48fb1"/><g fill="#ad1457" stroke="none"><ellipse cx="45" cy="62" rx="2.5" ry="3.5"/><ellipse cx="55" cy="62" rx="2.5" ry="3.5"/></g>
      <circle cx="22" cy="66" r="5" fill="#f48fb1" stroke="none"/><circle cx="78" cy="66" r="5" fill="#f48fb1" stroke="none"/>${door(50, 97, 16, 22)}` },
    Q: { name: "QUEEN HOUSE", color: "#fbc02d", art: () => `
      <polygon points="8,94 8,26 29,52 50,10 71,52 92,26 92,94" fill="#ffca28"/>${shine(18, 60, 3, 14)}
      <g stroke-width="2"><circle cx="8" cy="24" r="5" fill="#e53935"/><circle cx="50" cy="9" r="6" fill="#1e88e5"/><circle cx="92" cy="24" r="5" fill="#43a047"/></g>
      <rect x="8" y="78" width="84" height="16" fill="#f9a825"/><g stroke-width="1.5"><circle cx="22" cy="86" r="4" fill="#e91e63"/><circle cx="78" cy="86" r="4" fill="#00acc1"/></g>
      ${eyes(36, 60, 8, 64, 60, 9)}${door(50, 97, 16, 24)}` },
    R: { name: "RABBIT HOUSE", color: "#ec407a", art: () => `
      <ellipse cx="34" cy="26" rx="10" ry="24" fill="#fafafa" transform="rotate(-10 34 26)"/><ellipse cx="66" cy="26" rx="10" ry="24" fill="#fafafa" transform="rotate(14 66 26)"/>
      <ellipse cx="34" cy="28" rx="4" ry="16" fill="#f8bbd0" stroke="none" transform="rotate(-10 34 26)"/><ellipse cx="66" cy="28" rx="4" ry="16" fill="#f8bbd0" stroke="none" transform="rotate(14 66 26)"/>
      <ellipse cx="50" cy="66" rx="38" ry="31" fill="#fafafa"/>${eyes(37, 58, 8, 63, 58, 9)}<ellipse cx="50" cy="69" rx="4" ry="3" fill="#f06292"/>
      <path d="M14 70L32 72M86 70L68 72" stroke-width="2"/>${door(50, 97, 16, 20)}` },
    S: { name: "SUN HOUSE", color: "#ffa000", art: () => `
      <polygon points="${star(50, 52, 48, 36, 14)}" fill="#ffa000"/><circle cx="50" cy="52" r="33" fill="#ffeb3b"/>${shine(36, 36, 6, 4)}
      ${eyes(39, 46, 8, 61, 46, 9)}<circle cx="30" cy="60" r="4" fill="#ff8a65" stroke="none"/><circle cx="70" cy="60" r="4" fill="#ff8a65" stroke="none"/>${door(50, 97, 16, 22)}` },
    T: { name: "TIGER HOUSE", color: "#f57c00", art: () => `
      <circle cx="22" cy="26" r="10" fill="#ff9800"/><circle cx="78" cy="26" r="10" fill="#ff9800"/><circle cx="22" cy="26" r="4" fill="#fff" stroke="none"/><circle cx="78" cy="26" r="4" fill="#fff" stroke="none"/>
      <ellipse cx="50" cy="60" rx="40" ry="36" fill="#ff9800"/><g fill="none" stroke-width="4"><path d="M44 26L46 36M56 26L54 36M50 24V38M12 54L24 58M12 66L24 66M88 54L76 58M88 66L76 66"/></g>
      ${eyes(36, 50, 8, 64, 50, 9)}<polygon points="45,62 55,62 50,67" fill="#3e2723"/>${door(50, 97, 16, 22)}` },
    U: { name: "UMBRELLA HOUSE", color: "#1e88e5", art: () => `
      <rect x="22" y="48" width="56" height="49" fill="#fff3e0"/><path d="M50 4V10" stroke-width="4"/>
      <path d="M4 50Q50 -4 96 50Q85 42 73 50Q62 42 50 50Q38 42 27 50Q15 42 4 50Z" fill="#1e88e5"/><path d="M50 10Q38 30 27 50M50 10Q62 30 73 50" fill="none" stroke-width="2"/>
      <path d="M50 10Q42 30 50 50" fill="#ffeb3b" stroke-width="2"/>
      <rect x="28" y="60" width="12" height="12" fill="#81d4fa"/><rect x="60" y="60" width="12" height="12" fill="#81d4fa"/>
      ${eyes(30, 34, 6, 70, 34, 7)}${door(50, 97, 16, 26)}<path d="M84 50V86Q84 94 92 92" fill="none" stroke="#6d4c41" stroke-width="4"/>` },
    V: { name: "VAN HOUSE", color: "#43a047", art: () => `
      <path d="M4 84V38Q4 30 12 30H64Q70 30 76 38L94 58V84Z" fill="#43a047"/><path d="M66 36L86 58H66Z" fill="#b3e5fc"/>
      <rect x="12" y="38" width="22" height="16" rx="3" fill="#b3e5fc"/>${eyes(70, 50, 4.5, 79, 52, 5)}
      <rect x="4" y="66" width="90" height="6" fill="#ffeb3b" stroke="none"/><circle cx="92" cy="72" r="3" fill="#fff59d"/>
      ${door(48, 84, 18, 40, "#2e7d32")}<circle cx="24" cy="86" r="10" fill="#424242"/><circle cx="74" cy="86" r="10" fill="#424242"/><circle cx="24" cy="86" r="4" fill="#bdbdbd"/><circle cx="74" cy="86" r="4" fill="#bdbdbd"/>` },
    W: { name: "WATERMELON HOUSE", color: "#43a047", art: () => `
      <path d="M2 96A48 70 0 0 1 98 96Z" fill="#43a047"/><path d="M7 96A43 65 0 0 1 93 96Z" fill="#fff" stroke="none"/><path d="M11 96A39 61 0 0 1 89 96Z" fill="#ef5350" stroke="none"/>
      <g fill="#222" stroke="none"><ellipse cx="26" cy="74" rx="2" ry="3.5"/><ellipse cx="74" cy="74" rx="2" ry="3.5"/><ellipse cx="50" cy="44" rx="2" ry="3.5"/><ellipse cx="40" cy="86" rx="2" ry="3.5"/><ellipse cx="62" cy="86" rx="2" ry="3.5"/></g>
      ${eyes(38, 58, 8, 62, 58, 9)}${door(50, 97, 16, 22, "#2e7d32")}` },
    X: { name: "FOX HOUSE", color: "#ff7043", art: () => `
      <polygon points="12,44 14,4 40,28" fill="#ff7043"/><polygon points="88,44 86,4 60,28" fill="#ff7043"/><polygon points="14,4 17,18 24,14" fill="#3e2723"/><polygon points="86,4 83,18 76,14" fill="#3e2723"/>
      <path d="M8 34Q10 70 50 97Q90 70 92 34Q50 18 8 34Z" fill="#ff7043"/><path d="M12 50Q24 80 50 97Q34 60 12 50ZM88 50Q76 80 50 97Q66 60 88 50Z" fill="#fff3e0"/>
      ${eyes(34, 46, 8, 66, 46, 9)}<ellipse cx="50" cy="66" rx="5" ry="4" fill="#222"/>${door(50, 96, 14, 20)}` },
    Y: { name: "YO-YO HOUSE", color: "#e53935", art: () => `
      <path d="M50 14Q42 6 50 0" fill="none" stroke-width="2"/><circle cx="50" cy="56" r="42" fill="#e53935"/><circle cx="50" cy="56" r="27" fill="#ef9a9a"/><circle cx="50" cy="56" r="5" fill="#fff"/>
      ${shine(26, 36, 5, 9)}${eyes(36, 48, 8, 64, 48, 9)}${door(50, 97, 16, 22)}` },
    Z: { name: "ZEBRA HOUSE", color: "#424242", art: () => `
      <polygon points="38,14 42,2 46,12 50,0 54,12 58,2 62,14" fill="#222"/><ellipse cx="26" cy="22" rx="6" ry="12" fill="#fff" transform="rotate(-25 26 22)"/><ellipse cx="74" cy="22" rx="6" ry="12" fill="#fff" transform="rotate(25 74 22)"/>
      <ellipse cx="50" cy="52" rx="32" ry="42" fill="#fff"/><g fill="#222" stroke="none"><path d="M18 40Q30 44 34 36L28 30Q20 34 18 40Z"/><path d="M82 40Q70 44 66 36L72 30Q80 34 82 40Z"/><path d="M40 16Q50 24 60 16L58 24Q50 28 42 24Z"/><path d="M20 58Q28 62 32 56L30 50Q22 52 20 58Z"/><path d="M80 58Q72 62 68 56L70 50Q78 52 80 58Z"/></g>
      <ellipse cx="50" cy="80" rx="22" ry="16" fill="#9e9e9e"/>${eyes(38, 44, 8, 62, 44, 9)}<g fill="#222" stroke="none"><ellipse cx="42" cy="74" rx="3" ry="2"/><ellipse cx="58" cy="74" rx="3" ry="2"/></g>${door(50, 97, 14, 18)}` },
  };
  const svg = (L) => `<svg viewBox="0 -4 100 104" aria-hidden="true"><g stroke="#333" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${HOUSES[L].art(`exh${L}`)}</g></svg>`;

  // ---------- 🗺️ The town: 3×2 screens ----------
  const SCREENS = ["ABCDE", "FGHIJ", "KLMN", "OPQR", "STUV", "WXYZ"].map((s, i) => ({ letters: s.split(""), c: i % 3, r: Math.floor(i / 3) }));
  const COLS = 3, ROWS = 2;
  const SLOTS = { 5: [[18, 52], [50, 50], [82, 52], [31, 93], [69, 93]], 4: [[25, 52], [75, 52], [30, 93], [70, 93]] };
  const GRASS = ["#8bd46a", "#93d870", "#86cf63", "#9bd977", "#8fd46e", "#84cc60"];
  const screenAt = (c, r) => SCREENS.find((s) => s.c === c && s.r === r);
  const housePos = (L) => { const s = SCREENS.find((x) => x.letters.includes(L)), [x, y] = SLOTS[s.letters.length][s.letters.indexOf(L)]; return { c: s.c, r: s.r, x, y }; };

  let root = null, me = null, world = null;
  let pos = { c: 0, r: 0, x: 50, y: 70 }; // you, in the town: screen c/r, x/y in % of a screen
  let cam = { c: 0, r: 0 };

  const load = () => C().storage.get(KEY, null) || {};
  function record(adv, stars) {
    const p = load(), k = `${adv.letter}-${adv.level}`;
    if (stars > (p[k] || 0)) p[k] = stars;
    C().storage.set(KEY, p);
  }
  const starsFor = (L, p = load()) => [...Array(LEVELS).keys()].reduce((n, j) => n + (p[`${L}-${j}`] || 0), 0);
  const letterItem = (L) => { const list = (window.WORD_LISTS || []).find((l) => l.id === "letters-az"); return list && list.items.find((x) => x.text === L); };
  const sayLetter = (L) => { const it = letterItem(L); C().say((it && it.say) || L); };

  function css() {
    if (document.getElementById("explore-css")) return;
    const s = document.createElement("style"); s.id = "explore-css";
    s.textContent = `
#explore{position:fixed;inset:0;z-index:50;overflow:hidden;background:#8bd46a;font-family:inherit;touch-action:none;user-select:none;-webkit-user-select:none}
#explore button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#explore .ex-x{position:absolute;top:12px;left:12px;z-index:900;width:56px;height:56px;border-radius:50%;border:4px solid #333;background:#fff;font-size:28px;font-weight:900}
#explore .ex-title{position:absolute;top:12px;left:0;right:0;z-index:800;text-align:center;font-size:clamp(24px,5vw,44px);font-weight:900;color:#fff;-webkit-text-stroke:2px #333;pointer-events:none}
#explore .ex-world{position:absolute;left:0;top:0;width:300%;height:200%;transition:transform .9s ease-in-out}
#explore .ex-scr{position:absolute;width:33.3334%;height:50%}
#explore .ex-road{position:absolute;left:0;right:0;top:63%;height:9%;background:#d7b98a;box-shadow:inset 0 4px 0 #c4a274,inset 0 -4px 0 #c4a274}
#explore .ex-deco{position:absolute;transform:translate(-50%,-100%);font-size:min(7vw,52px);pointer-events:none}
#explore .ex-house{position:absolute;transform:translate(-50%,-100%);width:min(19vw,25vh);border:none;background:none;padding:0}
#explore .ex-hin{display:block;position:relative}
#explore .ex-hin svg{display:block;width:100%;height:auto;overflow:visible;filter:drop-shadow(0 6px 0 rgba(0,0,0,.18))}
#explore .ex-house.hop .ex-hin{animation:exHop .5s}
#explore .ex-sign{position:absolute;left:50%;top:-4%;transform:translate(-50%,-100%);white-space:nowrap;background:#fff;border:3px solid #333;border-radius:14px;padding:0 10px;font-weight:900;font-size:clamp(18px,3.4vw,32px);line-height:1.25}
#explore .ex-sign small{font-size:.6em;color:#f9a825;-webkit-text-stroke:.5px #333}
#explore .pp{animation:exRoll 3.2s ease-in-out infinite}
@keyframes exRoll{0%,100%{transform:translate(0,0)}30%{transform:translate(2px,1px)}60%{transform:translate(-2px,2px)}}
#explore .ex-me{position:absolute;transform:translate(-50%,-100%);pointer-events:none;transition-property:left,top,opacity,scale;transition-timing-function:linear}
#explore .ex-me.walk>*{animation:exWalk .3s ease-in-out infinite alternate}
#explore .ex-me.flip>*{scale:-1 1}
#explore .ex-me.in{opacity:0;scale:.3;transition-duration:.35s!important}
@keyframes exWalk{from{transform:translateY(0) rotate(-6deg)}to{transform:translateY(-14%) rotate(6deg)}}
#explore .ex-arrow{position:absolute;z-index:700;transform:translate(-50%,-50%);border:4px solid #333;background:#ffeb3b;border-radius:18px;padding:4px 10px;font-weight:900;font-size:clamp(18px,3vw,28px);line-height:1.1;white-space:nowrap;display:flex;flex-direction:column;align-items:center}
#explore .ex-arrow small{font-size:.6em}
#explore .ex-arrow.r{animation:exNudgeR 1s ease-in-out infinite}#explore .ex-arrow.l{animation:exNudgeL 1s ease-in-out infinite}
#explore .ex-arrow.d{animation:exNudgeD 1s ease-in-out infinite}#explore .ex-arrow.u{animation:exNudgeU 1s ease-in-out infinite}
@keyframes exNudgeR{50%{translate:8px 0}}@keyframes exNudgeL{50%{translate:-8px 0}}@keyframes exNudgeD{50%{translate:0 8px}}@keyframes exNudgeU{50%{translate:0 -8px}}
#explore .ex-map{position:absolute;top:12px;right:12px;z-index:800;display:grid;grid-template-columns:repeat(3,1fr);gap:3px;background:#333;border:3px solid #333;border-radius:10px;overflow:hidden}
#explore .ex-map button{border:none;background:#c5e1a5;font-weight:900;font-size:clamp(10px,1.6vw,14px);padding:4px 6px;min-width:44px}
#explore .ex-map button.on{background:#ffeb3b}
@keyframes exHop{40%{transform:translateY(-12%) scale(1.06)}}
/* 🏠 inside a house */
#explore .ex-wall{position:absolute;left:0;right:0;top:0;height:38%;border-bottom:10px solid #6d4c41}
#explore .ex-floor{position:absolute;left:0;right:0;top:38%;bottom:0;background:repeating-linear-gradient(90deg,#d7a86e 0 70px,#c8955a 70px 74px)}
#explore .ex-rug{position:absolute;left:50%;top:68%;width:58%;height:40%;transform:translate(-50%,-50%);border-radius:50%;border:8px dashed rgba(255,255,255,.55);opacity:.8}
#explore .ex-win{position:absolute;top:7%;width:12%;height:20%;background:#b3e5fc;border:6px solid #fff;outline:4px solid #333;border-radius:8px}
#explore .ex-frame{position:absolute;top:7%;width:12%;height:20%;background:#fff8e1;border:7px solid #c49a3a;outline:4px solid #333;border-radius:4px;display:flex;align-items:center;justify-content:center;padding:4px;box-sizing:border-box}
#explore .ex-win span{position:absolute;left:12%;top:18%;font-size:min(5vw,5vh)}
#explore .ex-frame svg{height:100%;width:auto;display:block;overflow:visible}
#explore .ex-let{position:absolute;bottom:62%;transform:translateX(-50%);border:none;background:none;padding:0;z-index:5}
#explore .ex-let .gl{display:block;font-size:min(26vh,22vw);line-height:.85;font-weight:900;-webkit-text-stroke:5px #333;paint-order:stroke fill}
#explore .ex-let .ey{position:absolute;top:-6%;left:50%;transform:translateX(-50%);display:flex;gap:2px}
#explore .ex-let .ey i{width:min(5vh,4vw);aspect-ratio:1;background:#fff;border:3px solid #333;border-radius:50%;position:relative}
#explore .ex-let .ey i::after{content:"";position:absolute;width:48%;height:48%;left:26%;top:30%;background:#222;border-radius:50%;animation:exRoll 2.6s ease-in-out infinite}
#explore .ex-let .tag{display:block;margin-top:4px;font-weight:900;font-size:clamp(14px,2.2vw,20px);background:#fff;border:3px solid #333;border-radius:10px;padding:0 8px;white-space:nowrap}
#explore .ex-let.hop .gl{animation:exHop .5s}
#explore .ex-portal{position:absolute;left:50%;top:22%;transform:translate(-50%,-50%);z-index:6;width:min(22vw,24vh);aspect-ratio:1;border-radius:50%;border:6px solid #1b5e20;background:radial-gradient(circle,#b9f6ca,#00c853 55%,#1b5e20);color:#fff;font-weight:900;font-size:clamp(14px,2.4vw,24px);-webkit-text-stroke:1px #1b5e20;display:flex;flex-direction:column;align-items:center;justify-content:center}
#explore .ex-portal .in{animation:exSpin 2.4s ease-in-out infinite;display:flex;flex-direction:column;align-items:center}
#explore .ex-portal small{color:#ffeb3b;-webkit-text-stroke:.5px #333}
@keyframes exSpin{50%{transform:scale(1.1) rotate(5deg)}}
#explore .ex-exit{position:absolute;left:50%;bottom:0;transform:translateX(-50%);z-index:4;width:min(16vw,15vh);height:min(13vw,12vh);border:5px solid #333;border-bottom:none;border-radius:60px 60px 0 0;background:#8d6e63;padding:0;font-size:min(6vw,40px)}
#explore .ex-exit::after{content:"";position:absolute;right:18%;top:45%;width:10%;aspect-ratio:1;border-radius:50%;background:#ffd54f;border:2px solid #333}
#explore .ex-mat{position:absolute;left:50%;bottom:min(13vw,12vh);transform:translateX(-50%);font-size:min(6vw,36px);animation:exNudgeD 1s ease-in-out infinite;pointer-events:none;z-index:4}
#explore .ex-thing{position:absolute;transform:translate(-50%,-100%);border:none;background:none;padding:0;display:flex;flex-direction:column;align-items:center}
#explore .ex-thing .em{font-size:min(15vw,17vh);line-height:1;filter:drop-shadow(0 6px 0 rgba(0,0,0,.2))}
#explore .ex-thing .wd{background:#fff;border:3px solid #333;border-radius:12px;padding:0 10px;font-size:clamp(18px,3.4vw,30px);font-weight:900}
#explore .ex-thing .wd b{color:#e53935}
#explore .ex-thing.hop .em{animation:exHop .5s}
/* 🌀 challenge doors */
#explore .ex-room{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3vh}
#explore .ex-big{font-size:min(30vw,200px);font-weight:900;color:#fff;-webkit-text-stroke:5px #333;line-height:1}
#explore .ex-doors{display:flex;gap:2vw;flex-wrap:wrap;justify-content:center}
#explore .ex-door{width:min(16vw,120px);height:min(24vw,170px);border:5px solid #333;border-radius:60px 60px 10px 10px;background:#8d6e63;color:#fff;font-size:min(9vw,56px);font-weight:900;-webkit-text-stroke:2px #333;display:flex;flex-direction:column;align-items:center;justify-content:center}
#explore .ex-door .st{font-size:min(4vw,24px);-webkit-text-stroke:0;color:#ffd54f}
#explore .ex-door:disabled{filter:grayscale(1) brightness(.8)}
@media (prefers-reduced-motion:reduce){#explore .pp,#explore .ex-arrow,#explore .ex-portal .in,#explore .ex-mat{animation:none}}
`;
    document.head.appendChild(s);
  }

  function frame(title, bg) {
    css();
    if (!root) { root = document.createElement("div"); root.id = "explore"; document.body.appendChild(root); }
    root.hidden = false; root.innerHTML = ""; root.onclick = null; root.style.background = bg || "#8bd46a";
    clearTimeout(walk.t);
    F().hideAll();
    if (window.Music) Music.play("menu");
    const x = document.createElement("button"); x.className = "ex-x"; x.textContent = "✕"; x.setAttribute("aria-label", "Back");
    root.appendChild(x);
    if (title) { const t = document.createElement("div"); t.className = "ex-title"; t.textContent = title; root.appendChild(t); }
    return x;
  }
  function close() { if (root) root.hidden = true; F().goTitle(); }

  function makeMe(scale) {
    me = document.createElement("div"); me.className = "ex-me";
    me.appendChild(window.Mascot ? window.Mascot.el(Math.min(innerWidth, innerHeight) * scale) : Object.assign(document.createElement("div"), { textContent: "🙂", style: "font-size:60px" }));
    return me;
  }

  // 🚶 Walk `me` from `from` to `to` ({x, y} plus c/r in the town; place(p) sets left/top), facing the way you go.
  function walk(from, to, place, then, minMs = 0) {
    const dx = ((to.c || 0) - (from.c || 0)) * 100 + to.x - from.x, dy = ((to.r || 0) - (from.r || 0)) * 100 + to.y - from.y;
    const ms = Math.max(200, minMs, Math.hypot(dx, dy) * 26);
    if (Math.abs(dx) > 1) me.classList.toggle("flip", dx < 0);
    me.classList.add("walk");
    me.style.transitionDuration = `${ms}ms`;
    place(to);
    me.style.zIndex = Math.round(to.y * 2 + (to.r || 0) * 200);
    clearTimeout(walk.t);
    walk.t = setTimeout(() => { me.classList.remove("walk"); if (then) then(); }, ms);
  }

  // ---------- 🏘️ PHONICS TOWN ----------
  const worldLeft = (p) => `${(p.c * 100 + p.x) / COLS}%`, worldTop = (p) => `${(p.r * 100 + p.y) / ROWS}%`;
  const placeTown = (p) => { me.style.left = worldLeft(p); me.style.top = worldTop(p); pos = { ...p }; };

  function town() {
    frame("PHONICS TOWN").addEventListener("click", close);
    world = document.createElement("div"); world.className = "ex-world";
    const p = load();
    SCREENS.forEach((s, i) => {
      const sc = document.createElement("div"); sc.className = "ex-scr";
      sc.style.left = `${(s.c * 100) / COLS}%`; sc.style.top = `${(s.r * 100) / ROWS}%`; sc.style.background = GRASS[i];
      sc.innerHTML = `<div class="ex-road"></div>` + [["🌳", 5, 34], ["🌷", 95, 34], ["🌼", 7, 99], ["🌳", 93, 99]].map(([e, x, y], j) => `<span class="ex-deco" style="left:${x}%;top:${y}%">${(i + j) % 3 === 0 ? "🌻" : e}</span>`).join("");
      world.appendChild(sc);
    });
    me = makeMe(0.1);
    Object.keys(HOUSES).forEach((L) => {
      const h = housePos(L), b = HOUSES[L], st = starsFor(L, p);
      const el = document.createElement("button"); el.className = "ex-house";
      el.style.left = worldLeft(h); el.style.top = worldTop(h); el.style.zIndex = Math.round(h.y * 2 + h.r * 200 - 1);
      el.innerHTML = `<span class="ex-hin">${svg(L)}<span class="ex-sign" style="color:${b.color}">${L}${L.toLowerCase()}${st ? ` <small>★${st}</small>` : ""}</span></span>`;
      el.setAttribute("aria-label", b.name);
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        sayLetter(L);
        el.classList.remove("hop"); void el.offsetWidth; el.classList.add("hop");
        goTo({ ...h, y: h.y + 3 }, () => { me.classList.add("in"); setTimeout(() => room(L), 380); });
      });
      world.appendChild(el);
    });
    world.appendChild(me);
    root.appendChild(world);
    placeTown(pos); me.style.zIndex = Math.round(pos.y * 2 + pos.r * 200);
    cam = { c: pos.c, r: pos.r };
    pan(true);
    root.onclick = (e) => {
      if (e.target.closest("button")) return;
      const r = root.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 100, y = ((e.clientY - r.top) / r.height) * 100;
      if (x > 93 && screenAt(cam.c + 1, cam.r)) return goTo({ c: cam.c + 1, r: cam.r, x: 8, y: 68 });
      if (x < 7 && screenAt(cam.c - 1, cam.r)) return goTo({ c: cam.c - 1, r: cam.r, x: 92, y: 68 });
      if (y > 95 && screenAt(cam.c, cam.r + 1)) return goTo({ c: cam.c, r: cam.r + 1, x: 50, y: 26 });
      if (y < 16 && screenAt(cam.c, cam.r - 1)) return goTo({ c: cam.c, r: cam.r - 1, x: 50, y: 97 });
      goTo({ c: cam.c, r: cam.r, x: Math.min(97, Math.max(3, x)), y: Math.min(98, Math.max(22, y)) });
    };
  }

  // Walk somewhere in town; if it's on another screen, the camera pans along.
  function goTo(to, then) {
    const panning = to.c !== cam.c || to.r !== cam.r;
    if (panning) {
      // Walk off this screen's edge first, then the camera follows you onto the next one.
      const edge = { ...pos, x: to.c > pos.c ? 99 : to.c < pos.c ? 1 : pos.x, y: to.r > pos.r ? 99 : to.r < pos.r ? 21 : pos.y };
      if (to.c !== pos.c) edge.y = to.y; // keep to the road
      walk(pos, edge, placeTown, () => { cam = { c: to.c, r: to.r }; pan(); walk(pos, to, placeTown, then, 900); });
    } else walk(pos, to, placeTown, then);
  }

  function pan(instant) {
    if (!world) return;
    if (instant) world.style.transition = "none";
    world.style.transform = `translate(${(-cam.c * 100) / COLS}%, ${(-cam.r * 100) / ROWS}%)`;
    if (instant) { void world.offsetWidth; world.style.transition = ""; }
    arrows();
  }

  // Big nudging arrows at the edges that lead somewhere, labelled with the letters that way, and a little map.
  function arrows() {
    root.querySelectorAll(".ex-arrow,.ex-map").forEach((a) => a.remove());
    const range = (s) => `${s.letters[0]}–${s.letters[s.letters.length - 1]}`;
    [["r", 1, 0, "▶", 96, 68, 8, 68], ["l", -1, 0, "◀", 4, 68, 92, 68], ["d", 0, 1, "▼", 50, 94, 50, 26], ["u", 0, -1, "▲", 50, 17, 50, 97]].forEach(([k, dc, dr, ico, ax, ay, tx, ty]) => {
      const s = screenAt(cam.c + dc, cam.r + dr);
      if (!s) return;
      const a = document.createElement("button"); a.className = `ex-arrow ${k}`;
      a.style.left = `${ax}%`; a.style.top = `${ay}%`;
      a.innerHTML = k === "u" ? `${ico}<small>${range(s)}</small>` : k === "d" ? `<small>${range(s)}</small>${ico}` : `${ico}<small>${range(s)}</small>`;
      a.setAttribute("aria-label", `Go to ${range(s)}`);
      a.addEventListener("click", (e) => { e.stopPropagation(); goTo({ c: s.c, r: s.r, x: tx, y: ty }); });
      root.appendChild(a);
    });
    const m = document.createElement("div"); m.className = "ex-map";
    SCREENS.forEach((s) => {
      const b = document.createElement("button"); b.textContent = range(s);
      if (s.c === cam.c && s.r === cam.r) b.className = "on";
      b.addEventListener("click", (e) => { e.stopPropagation(); clearTimeout(walk.t); me.classList.remove("walk"); me.style.transitionDuration = "0ms"; placeTown({ c: s.c, r: s.r, x: 50, y: 70 }); cam = { c: s.c, r: s.r }; pan(); });
      m.appendChild(b);
    });
    root.appendChild(m);
  }

  // ---------- 🏠 Inside a house ----------
  const ROOM_SPOTS = [[17, 62], [83, 62], [27, 92], [73, 92]];
  function room(L, at) {
    const b = HOUSES[L];
    frame("", "#fff").addEventListener("click", () => leave(L));
    let rp = at || { x: 50, y: 94 };
    const place = (p) => { me.style.left = `${p.x}%`; me.style.top = `${p.y}%`; rp = { ...p }; };
    const go = (to, then) => walk(rp, to, place, then);

    root.insertAdjacentHTML("beforeend", `<div class="ex-wall" style="background:${b.color}33;background-image:radial-gradient(${b.color}55 2px,transparent 3px);background-size:26px 26px;background-color:#fffdf5"></div><div class="ex-frame" style="left:28%">${svg(L)}</div>
      <div class="ex-floor"></div><div class="ex-rug" style="background:${b.color}aa"></div>
      <div class="ex-win" style="right:28%"><span>☁️</span></div>`);
    // The big capital and lowercase letters, standing against the wall (tap: "Big A!" / "Little a!").
    const it = letterItem(L), name = (it && it.say) || L;
    [[L, 13, `Big ${name}!`, "BIG"], [L.toLowerCase(), 87, `Little ${name}!`, "little"]].forEach(([g, x, line, tag]) => {
      const el = document.createElement("button"); el.className = "ex-let"; el.style.left = `${x}%`;
      el.innerHTML = `<span class="ey"><i></i><i></i></span><span class="gl" style="color:${b.color}">${g}</span><span class="tag">${tag}</span>`;
      el.setAttribute("aria-label", line);
      el.addEventListener("click", (e) => { e.stopPropagation(); C().say(line); el.classList.remove("hop"); void el.offsetWidth; el.classList.add("hop"); });
      root.appendChild(el);
    });
    // The CHALLENGE portal at the top centre.
    const st = starsFor(L);
    const portal = document.createElement("button"); portal.className = "ex-portal"; portal.setAttribute("aria-label", "Challenge");
    portal.innerHTML = `<span class="in">⭐<span>CHALLENGE</span><small>${st ? "★" + st : ""}</small></span>`;
    portal.addEventListener("click", (e) => { e.stopPropagation(); go({ x: 50, y: 46 }, () => doors(L)); });
    root.appendChild(portal);
    // The door out at the bottom.
    const ex = document.createElement("button"); ex.className = "ex-exit"; ex.setAttribute("aria-label", "Go outside");
    ex.addEventListener("click", (e) => { e.stopPropagation(); go({ x: 50, y: 100 }, () => leave(L)); });
    root.appendChild(ex);
    root.insertAdjacentHTML("beforeend", `<span class="ex-mat">⬇️</span>`);
    // The letter's pictures, spread around the floor. Tap: walk over, it hops and says its word.
    const pics = ((it && it.pics) || []).slice(0, 4);
    pics.forEach((p, i) => {
      const [x, y] = ROOM_SPOTS[i];
      const t = document.createElement("button"); t.className = "ex-thing"; t.style.left = `${x}%`; t.style.top = `${y}%`; t.style.zIndex = y * 2;
      const k = p.word.toLowerCase().indexOf(L.toLowerCase());
      const w = k < 0 ? p.word : `${p.word.slice(0, k)}<b>${p.word[k]}</b>${p.word.slice(k + 1)}`;
      t.innerHTML = `<span class="em">${p.emoji}</span><span class="wd">${w}</span>`;
      t.setAttribute("aria-label", p.word);
      t.addEventListener("click", (e) => {
        e.stopPropagation();
        C().say(p.word); t.classList.remove("hop"); void t.offsetWidth; t.classList.add("hop");
        go({ x: x + (x < 50 ? 11 : -11), y: y - 2 });
      });
      root.appendChild(t);
    });
    root.appendChild(makeMe(0.15));
    me.style.transitionDuration = "0ms"; place(rp); me.style.zIndex = Math.round(rp.y * 2);
    root.onclick = (e) => {
      if (e.target.closest("button")) return;
      const r = root.getBoundingClientRect();
      go({ x: Math.min(96, Math.max(4, ((e.clientX - r.left) / r.width) * 100)), y: Math.min(98, Math.max(46, ((e.clientY - r.top) / r.height) * 100)) });
    };
    if (!at) setTimeout(() => sayLetter(L), 200);
  }

  // Out of the house: back in town, standing at its door.
  function leave(L) {
    const h = housePos(L);
    pos = { ...h, y: h.y + 4 };
    town();
  }

  // 🌀 The CHALLENGE: 5 doors, each a level; a door opens once the one before has a star.
  function doors(L) {
    const b = HOUSES[L];
    frame(`${L}${L.toLowerCase()} CHALLENGE`, "#2e7d32").addEventListener("click", () => room(L, { x: 50, y: 48 }));
    const box = document.createElement("div"); box.className = "ex-room";
    box.innerHTML = `<div class="ex-big" style="color:${b.color}">${L}${L.toLowerCase()}</div><div class="ex-doors"></div>`;
    const p = load();
    for (let j = 0; j < LEVELS; j++) {
      const s = p[`${L}-${j}`] || 0, open = j === 0 || (p[`${L}-${j - 1}`] || 0) > 0;
      const d = document.createElement("button"); d.className = "ex-door"; d.disabled = !open;
      d.innerHTML = `${open ? j + 1 : "🔒"}<span class="st">${"★".repeat(s)}</span>`;
      d.addEventListener("click", () => { root.hidden = true; F().playLevel({ explore: true, island: `town-${L}`, level: j, letter: L, games: null, speed: 1 + j * 0.08 }); });
      box.querySelector(".ex-doors").appendChild(d);
    }
    root.appendChild(box);
  }

  function open(id) {
    const L = id && String(id).startsWith("town-") && id.slice(5);
    if (L && HOUSES[L]) { const h = housePos(L); pos = { ...h, y: h.y + 4 }; doors(L); } else town(); // (back from a level: the challenge doors)
  }

  window.Explore = { open, record, HOUSES, SCREENS };
})();
