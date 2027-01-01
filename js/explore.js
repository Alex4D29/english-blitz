// 🏘️ EXPLORE (the teacher's idea, 2026-11-30; replaced Boss Battle): walk your character around ABC TOWN (was Phonics Town).
// The town is a 3×2 grid of screens (A–E, F–J, K–N / O–R, S–V, W–Z). Tap to walk; walk off an edge (or tap a
// big edge arrow) and the camera pans to the next screen. Every letter has a house that IS its picture (an apple,
// a ball, a cat's head…), drawn in SVG with googly-eye windows. Tap a house: you walk to its door and go in.
// Inside is a room you can walk around: the big capital and lowercase letter on the wall, the letter's pictures
// spread over the floor (tap: you walk over and it says its word), the CHALLENGE portal at the top centre and the
// door out at the bottom. The CHALLENGE is 3 levels where every question is about that letter (ABC/PHONICS: the
// letter; CVC: words with it; HFW: words starting with it; done in frame.js prepItems via adv.letter).
(function () {
  "use strict";
  const KEY = "wwe.explore";
  const LEVELS = 3; // (it was 5 until 2026-12-30: 5 × 3 games for every letter was tedious)
  const C = () => window.Core;
  const F = () => window.FrameAPI;

  // ---------- 🎨 House art (viewBox 0 0 100 100, standing on y≈97) ----------
  const eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle class="pp" cx="${x + r * 0.1}" cy="${y + r * 0.15}" r="${r * 0.46}" fill="#222" stroke="none"/>`;
  const eyes = (x1, y1, r1, x2, y2, r2) => eye(x1, y1, r1) + eye(x2, y2, r2);
  const door = (cx, by, w, h, c = "#6d4c41") => `<path d="M${cx - w / 2} ${by}V${by - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${cx + w / 2} ${by - h + w / 2}V${by}Z" fill="${c}"/><circle cx="${cx + w / 4}" cy="${by - h / 2 + 2}" r="1.6" fill="#ffd54f" stroke="none"/>`;
  const star = (cx, cy, ro, ri, n) => [...Array(n * 2)].map((_, i) => { const a = (Math.PI * i) / n - Math.PI / 2, r = i % 2 ? ri : ro; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(" ");
  const shine = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity=".35" stroke="none"/>`;

  // ✂️ CARVED HOUSES (2026-12-19, you chose this over letter-shaped houses): every house is still its picture, with
  // its BIG capital carved into the front (a dark cut edge top-left, the inside showing through: apple flesh, egg
  // yolk…), so ABC Town is about capitals and "Where is BIG D?" points at a big D. Capitals are drawn in a box
  // 80 tall (x0–x1 wide), holes as extra sub-paths (even-odd); Q and R add a second shape.
  const GLYPH = {
    A: [["M24 0H36L60 80H46L41.5 62H18.5L14 80H0Z M30 20L36.5 46H23.5Z"], 0, 60],
    B: [["M0 0H34C52 0 56 30 42 37C60 42 58 80 36 80H0Z M14 12V32H30C38 32 38 12 30 12Z M14 46V68H32C42 68 42 46 32 46Z"], 0, 54],
    C: [["M56 14C48 2 38 0 32 0C12 0 0 18 0 40C0 62 12 80 32 80C40 80 50 76 56 66L44 58C40 64 36 66 32 66C22 66 14 56 14 40C14 24 22 14 32 14C36 14 40 16 44 22Z"], 0, 56],
    D: [["M0 0H26C46 0 58 18 58 40C58 62 46 80 26 80H0Z M14 14V66H24C36 66 44 56 44 40C44 24 36 14 24 14Z"], 0, 58],
    E: [["M0 0H52V14H14V33H46V47H14V66H52V80H0Z"], 0, 52],
    F: [["M0 0H52V14H14V33H44V47H14V80H0Z"], 0, 52],
    G: [["M56 14C48 2 38 0 32 0C12 0 0 18 0 40C0 62 12 80 32 80C44 80 52 74 58 66V38H32V50H44V60C40 64 36 66 32 66C22 66 14 56 14 40C14 24 22 14 32 14C36 14 40 16 44 22Z"], 0, 58],
    H: [["M0 0H14V33H44V0H58V80H44V47H14V80H0Z"], 0, 58],
    I: [["M14 0H46V13H37V67H46V80H14V67H23V13H14Z"], 14, 46],
    J: [["M24 0H56V13H48V56C48 72 40 80 26 80C12 80 4 72 2 58L15 55C16 62 20 67 26 67C32 67 34 62 34 56V13H24Z"], 2, 56],
    K: [["M0 0H14V34L42 0H58L30 36L60 80H43L21 47L14 55V80H0Z"], 0, 60],
    L: [["M0 0H14V66H52V80H0Z"], 0, 52],
    M: [["M0 80V0H15L30 40L45 0H60V80H47V30L34 64H26L13 30V80Z"], 0, 60],
    N: [["M0 80V0H14L44 54V0H58V80H44L14 26V80Z"], 0, 58],
    O: [["M30 0C48 0 60 18 60 40C60 62 48 80 30 80C12 80 0 62 0 40C0 18 12 0 30 0Z M30 14C20 14 14 25 14 40C14 55 20 66 30 66C40 66 46 55 46 40C46 25 40 14 30 14Z"], 0, 60],
    P: [["M0 0H32C48 0 56 10 56 24C56 38 48 48 32 48H14V80H0Z M14 13V35H30C38 35 42 30 42 24C42 18 38 13 30 13Z"], 0, 56],
    Q: [["M30 0C48 0 60 18 60 40C60 62 48 80 30 80C12 80 0 62 0 40C0 18 12 0 30 0Z M30 14C20 14 14 25 14 40C14 55 20 66 30 66C40 66 46 55 46 40C46 25 40 14 30 14Z", "M36 60L48 54L62 78L50 84Z"], 0, 62],
    R: [["M0 0H32C48 0 56 10 56 24C56 38 48 48 32 48H14V80H0Z M14 13V35H30C38 35 42 30 42 24C42 18 38 13 30 13Z", "M27 44H42L60 80H44Z"], 0, 60],
    S: [["M54 16C48 5 40 0 30 0C14 0 4 9 4 22C4 36 16 41 28 45C38 48 44 51 44 58C44 64 38 67 30 67C22 67 16 63 13 55L0 61C5 74 16 80 30 80C47 80 58 71 58 57C58 42 46 37 33 33C24 30 18 28 18 22C18 16 23 13 30 13C36 13 40 16 43 22Z"], 0, 58],
    T: [["M0 0H60V14H37V80H23V14H0Z"], 0, 60],
    U: [["M0 0H14V50C14 60 20 66 30 66C40 66 46 60 46 50V0H60V50C60 68 48 80 30 80C12 80 0 68 0 50Z"], 0, 60],
    V: [["M0 0H15L30 58L45 0H60L38 80H22Z"], 0, 60],
    W: [["M0 0H13L20 52L28 16H38L46 52L53 0H66L54 80H41L33 42L25 80H12Z"], 0, 66],
    X: [["M0 0H16L30 27L44 0H60L38 40L60 80H44L30 53L16 80H0L22 40Z"], 0, 60],
    Y: [["M0 0H16L30 30L44 0H60L37 44V80H23V44Z"], 0, 60],
    Z: [["M2 0H58V12L18 66H58V80H0V68L40 14H2Z"], 0, 58],
  };
  // Carve capital L, centred on cx with its top at `top`, scale s (s = 0.5: 40 units tall).
  const carve = (L, cx, top, s, inside, edge) => {
    const [paths, x0, x1] = GLYPH[L], dx = 2.2 / s, dy = 2.8 / s;
    return `<g transform="translate(${(cx - ((x0 + x1) / 2) * s).toFixed(2)} ${top}) scale(${s})" stroke="none">` +
      paths.map((d) => `<path d="${d}" fill="${edge}" fill-rule="evenodd"/>`).join("") +
      paths.map((d) => `<path d="${d}" fill="${inside}" fill-rule="evenodd" transform="translate(${dx.toFixed(2)} ${dy.toFixed(2)})"/>`).join("") + `</g>`;
  };

  const HOUSES = {
    A: { name: "APPLE HOUSE", color: "#e53935", art: () => `
      <path d="M50 26C30 12 6 22 8 50C10 80 30 98 50 92C70 98 90 80 92 50C94 22 70 12 50 26Z" fill="#e53935"/>${shine(18, 42, 4, 10)}
      <path d="M50 26Q48 14 54 5" fill="none" stroke="#5d4037" stroke-width="5"/><path d="M54 14Q68 1 80 9Q67 21 54 14Z" fill="#43a047"/>
      ${carve("A", 50, 26, 0.7, "#fff3c4", "#7f1010")}
      <g fill="#e0c070" stroke="none" opacity=".7"><ellipse cx="51" cy="40" rx="1" ry="2"/><ellipse cx="38" cy="70" rx="1" ry="2"/><ellipse cx="63" cy="68" rx="1" ry="2"/></g>
      ${eyes(22, 50, 8, 78, 50, 9)}${door(50, 92, 12, 17)}` },
    B: { name: "BALL HOUSE", color: "#1e88e5", art: (id) => `
      <defs><clipPath id="${id}"><circle cx="50" cy="56" r="41"/></clipPath></defs>
      <circle cx="50" cy="56" r="41" fill="#e53935"/><g clip-path="url(#${id})" stroke="none"><path d="M50 15Q86 56 50 97Q14 56 50 15Z" fill="#ffeb3b"/><path d="M50 15Q66 56 50 97Q34 56 50 15Z" fill="#1e88e5"/><circle cx="50" cy="15" r="10" fill="#fff"/></g>
      <circle cx="50" cy="56" r="41" fill="none"/>${shine(24, 34, 5, 9)}
      ${carve("B", 50, 28, 0.62, "#fafafa", "#0d47a1")}
      ${eyes(22, 50, 8, 80, 50, 8)}${door(50, 97, 13, 15)}` },
    C: { name: "CAT HOUSE", color: "#fb8c00", art: () => `
      <polygon points="12,46 16,6 44,30" fill="#ffb74d"/><polygon points="88,46 84,6 56,30" fill="#ffb74d"/><polygon points="19,36 20,16 34,30" fill="#f48fb1" stroke="none"/><polygon points="81,36 80,16 66,30" fill="#f48fb1" stroke="none"/>
      <ellipse cx="50" cy="61" rx="42" ry="35" fill="#ffb74d"/>
      ${carve("C", 50, 36, 0.55, "#fffaf0", "#8a3500")}
      ${eyes(23, 52, 8, 77, 52, 9)}<polygon points="47,30 53,30 50,34" fill="#f06292"/>
      <path d="M6 66L22 68M6 74L22 72M94 66L78 68M94 74L78 72" stroke-width="2"/>${door(50, 97, 12, 14)}` },
    D: { name: "DOG HOUSE", color: "#8d6e63", art: () => `
      <ellipse cx="14" cy="50" rx="10" ry="26" fill="#6d4c41" transform="rotate(18 14 50)"/><ellipse cx="86" cy="50" rx="10" ry="26" fill="#6d4c41" transform="rotate(-18 86 50)"/>
      <ellipse cx="50" cy="58" rx="36" ry="38" fill="#a1887f"/><ellipse cx="66" cy="30" rx="11" ry="9" fill="#8d6e63" stroke="none"/>
      ${carve("D", 50, 37, 0.55, "#fffaf0", "#3e2723")}
      ${eyes(37, 28, 7, 64, 28, 8)}<ellipse cx="50" cy="35" rx="4" ry="2.6" fill="#222"/>${door(50, 96, 13, 14)}` },
    E: { name: "EGG HOUSE", color: "#fdd835", art: () => `
      <ellipse cx="50" cy="56" rx="35" ry="42" fill="#fff8e1"/>${shine(30, 40, 4, 9)}
      <polyline points="35,21 40,16 45,22 50,16 55,22 60,16 65,21" fill="none" stroke-width="2"/>
      <g fill="#bcaaa4" stroke="none"><circle cx="24" cy="66" r="2.5"/><circle cx="76" cy="72" r="3"/><circle cx="24" cy="50" r="2"/></g>
      ${carve("E", 50, 38, 0.55, "#ffca28", "#c77700")}
      ${eyes(29, 30, 7, 71, 30, 8)}${door(50, 97, 12, 14)}` },
    F: { name: "FISH HOUSE", color: "#29b6f6", art: () => `
      <path d="M38 96V84M62 96V84" stroke-width="4"/><polygon points="78,58 98,34 98,82" fill="#0288d1"/><path d="M30 34L48 16L62 34Z" fill="#0288d1"/>
      <ellipse cx="46" cy="60" rx="40" ry="28" fill="#29b6f6"/>${shine(22, 42, 6, 3)}
      ${carve("F", 58, 41, 0.45, "#e1f5fe", "#01579b")}
      ${eyes(20, 52, 9, 36, 48, 7)}<path d="M8 64Q12 67 15 65" fill="none"/>${door(26, 84, 12, 18)}` },
    G: { name: "GOAT HOUSE", color: "#9e9e9e", art: () => `
      <path d="M36 28Q22 2 8 20" fill="none" stroke="#757575" stroke-width="7"/><path d="M64 28Q78 2 92 20" fill="none" stroke="#757575" stroke-width="7"/>
      <ellipse cx="16" cy="42" rx="14" ry="6" fill="#e0e0e0" transform="rotate(20 16 42)"/><ellipse cx="84" cy="42" rx="14" ry="6" fill="#e0e0e0" transform="rotate(-20 84 42)"/>
      <path d="M22 40Q22 18 50 18Q78 18 78 40L72 88Q50 100 28 88Z" fill="#f5f5f5"/>
      ${carve("G", 50, 45, 0.5, "#bcaaa4", "#4e342e")}
      ${eyes(38, 33, 7, 62, 33, 8)}<path d="M28 88Q22 96 30 99M72 88Q78 96 70 99" fill="none" stroke-width="2"/>${door(50, 97, 12, 13)}` },
    H: { name: "HAT HOUSE", color: "#5e35b1", art: () => `
      <rect x="24" y="8" width="52" height="82" rx="5" fill="#5e35b1"/><rect x="24" y="60" width="52" height="13" fill="#e53935"/>
      <ellipse cx="50" cy="8" rx="26" ry="5" fill="#7e57c2"/>${shine(30, 30, 2.5, 12)}<ellipse cx="50" cy="91" rx="46" ry="8" fill="#4527a0"/>
      ${carve("H", 50, 17, 0.5, "#d1c4e9", "#1a0d5c")}
      <text x="76" y="62" font-size="16" stroke="none">🌼</text>${eyes(37, 66, 6.5, 63, 66, 7)}${door(50, 97, 12, 18)}` },
    I: { name: "INSECT HOUSE", color: "#7cb342", art: () => `
      <path d="M62 30L58 8M80 30L90 10" fill="none" stroke-width="3"/><circle cx="58" cy="8" r="4" fill="#e53935"/><circle cx="90" cy="10" r="4" fill="#e53935"/>
      <path d="M12 96V90M30 97V90M48 97V90" stroke-width="3"/>
      <circle cx="13" cy="82" r="11" fill="#8bc34a"/><circle cx="30" cy="78" r="14" fill="#9ccc65"/><circle cx="50" cy="76" r="17" fill="#8bc34a"/>
      <circle cx="70" cy="52" r="28" fill="#9ccc65"/>${shine(52, 44, 3, 6)}
      ${carve("I", 70, 36, 0.5, "#f1f8e9", "#33691e")}
      ${eyes(54, 34, 7, 86, 34, 7)}${door(50, 96, 14, 20)}` },
    J: { name: "JUICE HOUSE", color: "#fb8c00", art: () => `
      <path d="M62 22V4H78" fill="none" stroke="#e91e63" stroke-width="5"/>
      <rect x="22" y="22" width="56" height="75" rx="4" fill="#ff9800"/><polygon points="22,22 50,12 78,22" fill="#ffb74d"/>
      ${carve("J", 50, 41, 0.55, "#fff3e0", "#9a2c00")}
      ${eyes(35, 31, 6, 65, 31, 7)}${door(50, 97, 12, 13)}` },
    K: { name: "KITE HOUSE", color: "#e91e63", art: () => `
      <path d="M50 88Q70 92 66 98" fill="none" stroke-width="2"/><polygon points="62,92 70,96 64,100" fill="#ffeb3b" stroke-width="1.5"/>
      <polygon points="50,4 88,44 50,90 12,44" fill="#e91e63"/><polygon points="50,4 88,44 50,44" fill="#ffeb3b"/><polygon points="12,44 50,44 50,90" fill="#ffeb3b"/>
      ${carve("K", 50, 30, 0.4, "#fff", "#5c0a2e")}
      ${eyes(40, 20, 5, 60, 20, 5.5)}${door(50, 80, 12, 16)}` },
    L: { name: "LION HOUSE", color: "#ef6c00", art: () => `
      <polygon points="${star(50, 54, 47, 37, 16)}" fill="#ef6c00"/><circle cx="30" cy="30" r="7" fill="#ffca28"/><circle cx="70" cy="30" r="7" fill="#ffca28"/>
      <circle cx="50" cy="56" r="31" fill="#ffca28"/>
      ${carve("L", 51, 47, 0.45, "#fff8e1", "#8d4b00")}
      ${eyes(39, 38, 7, 62, 38, 8)}<polygon points="47,44 53,44 50,47" fill="#6d4c41"/>${door(50, 97, 12, 14)}` },
    M: { name: "MOON HOUSE", color: "#fbc02d", art: () => `
      <circle cx="50" cy="54" r="42" fill="#fff59d"/>${shine(30, 30, 5, 8)}
      <g fill="#fff176" stroke="#e6c94a" stroke-width="1.5"><circle cx="22" cy="62" r="5"/><circle cx="78" cy="66" r="6"/><circle cx="66" cy="20" r="3.5"/></g>
      <g fill="#fff59d" stroke-width="1.5"><polygon points="${star(90, 88, 6, 2.5, 5)}"/><polygon points="${star(91, 10, 5, 2, 5)}"/></g>
      ${carve("M", 50, 40, 0.5, "#ffb300", "#7a5200")}
      ${eyes(33, 30, 7, 67, 30, 8)}${door(50, 97, 12, 14)}` },
    N: { name: "NEST HOUSE", color: "#795548", art: () => `
      <polygon points="70,30 86,34 70,38" fill="#ffa000"/><circle cx="54" cy="34" r="20" fill="#42a5f5"/><path d="M36 38Q26 32 32 22" fill="#1e88e5"/>
      ${eyes(48, 30, 6, 62, 30, 7)}
      <path d="M2 50Q50 130 98 50Z" fill="#8d6e63"/><path d="M6 54L22 62M94 54L78 62M10 52H90" fill="none" stroke="#5d4037" stroke-width="2"/>
      ${carve("N", 42, 53, 0.38, "#efdcc0", "#3e2210")}
      ${door(68, 82, 11, 14)}` },
    O: { name: "OCTOPUS HOUSE", color: "#ab47bc", art: () => `
      <g fill="none" stroke="#8e24aa" stroke-width="9"><path d="M20 58Q8 80 18 92Q24 96 26 90"/><path d="M34 62Q28 84 36 96"/><path d="M66 62Q72 84 64 96"/><path d="M80 58Q92 80 82 92Q76 96 74 90"/></g>
      <path d="M12 66C10 10 90 10 88 66Q50 74 12 66Z" fill="#ab47bc"/>${shine(28, 30, 5, 8)}<circle cx="70" cy="26" r="3" fill="#ce93d8" stroke="none"/>
      ${carve("O", 50, 33, 0.4, "#f3e5f5", "#3d0a4f")}
      ${eyes(25, 46, 7, 75, 46, 8)}${door(50, 97, 14, 28)}` },
    P: { name: "PIG HOUSE", color: "#f06292", art: () => `
      <polygon points="16,34 20,6 40,24" fill="#f06292"/><polygon points="84,34 80,6 60,24" fill="#f06292"/>
      <ellipse cx="50" cy="58" rx="42" ry="38" fill="#f8bbd0"/>
      <ellipse cx="50" cy="34" rx="10" ry="7" fill="#f48fb1"/><g fill="#ad1457" stroke="none"><ellipse cx="46.5" cy="34" rx="2" ry="3"/><ellipse cx="53.5" cy="34" rx="2" ry="3"/></g>
      ${carve("P", 50, 46, 0.5, "#fff", "#880e4f")}
      ${eyes(28, 42, 8, 72, 42, 9)}<circle cx="20" cy="64" r="5" fill="#f48fb1" stroke="none"/><circle cx="80" cy="64" r="5" fill="#f48fb1" stroke="none"/>${door(50, 97, 12, 12)}` },
    Q: { name: "QUEEN HOUSE", color: "#fbc02d", art: () => `
      <polygon points="8,94 8,26 29,52 50,10 71,52 92,26 92,94" fill="#ffca28"/>
      <g stroke-width="2"><circle cx="8" cy="24" r="5" fill="#e53935"/><circle cx="50" cy="9" r="6" fill="#1e88e5"/><circle cx="92" cy="24" r="5" fill="#43a047"/></g>
      <rect x="8" y="78" width="84" height="16" fill="#f9a825"/><g stroke-width="1.5"><circle cx="22" cy="86" r="4" fill="#e91e63"/><circle cx="78" cy="86" r="4" fill="#00acc1"/></g>
      ${carve("Q", 50, 40, 0.45, "#fff8e1", "#7a5800")}
      ${eyes(20, 58, 6.5, 80, 58, 7)}${door(50, 97, 12, 15)}` },
    R: { name: "RABBIT HOUSE", color: "#ec407a", art: () => `
      <ellipse cx="34" cy="26" rx="10" ry="24" fill="#fafafa" transform="rotate(-10 34 26)"/><ellipse cx="66" cy="26" rx="10" ry="24" fill="#fafafa" transform="rotate(14 66 26)"/>
      <ellipse cx="34" cy="28" rx="4" ry="16" fill="#f8bbd0" stroke="none" transform="rotate(-10 34 26)"/><ellipse cx="66" cy="28" rx="4" ry="16" fill="#f8bbd0" stroke="none" transform="rotate(14 66 26)"/>
      <ellipse cx="50" cy="66" rx="38" ry="31" fill="#fafafa"/>
      ${carve("R", 50, 55, 0.42, "#f8bbd0", "#880e4f")}
      ${eyes(36, 46, 7, 64, 46, 8)}<ellipse cx="50" cy="51" rx="3.5" ry="2.5" fill="#f06292"/>
      <path d="M14 70L30 72M86 70L70 72" stroke-width="2"/>${door(50, 97, 12, 11)}` },
    S: { name: "SUN HOUSE", color: "#ffa000", art: () => `
      <polygon points="${star(50, 52, 48, 36, 14)}" fill="#ffa000"/><circle cx="50" cy="52" r="33" fill="#ffeb3b"/>${shine(40, 26, 5, 3)}
      ${carve("S", 50, 42, 0.45, "#ffb300", "#a33a00")}
      ${eyes(32, 35, 7, 68, 35, 8)}<circle cx="27" cy="58" r="4" fill="#ff8a65" stroke="none"/><circle cx="73" cy="58" r="4" fill="#ff8a65" stroke="none"/>${door(50, 97, 12, 14)}` },
    T: { name: "TIGER HOUSE", color: "#f57c00", art: () => `
      <circle cx="22" cy="26" r="10" fill="#ff9800"/><circle cx="78" cy="26" r="10" fill="#ff9800"/><circle cx="22" cy="26" r="4" fill="#fff" stroke="none"/><circle cx="78" cy="26" r="4" fill="#fff" stroke="none"/>
      <ellipse cx="50" cy="60" rx="40" ry="36" fill="#ff9800"/><g fill="none" stroke-width="4"><path d="M44 26L46 32M56 26L54 32M50 25V33M12 54L24 58M12 66L24 66M88 54L76 58M88 66L76 66"/></g>
      ${carve("T", 50, 48, 0.45, "#fff3e0", "#6d2c00")}
      ${eyes(34, 40, 7, 66, 40, 8)}<polygon points="46,41 54,41 50,45" fill="#3e2723"/>${door(50, 97, 12, 12)}` },
    U: { name: "UMBRELLA HOUSE", color: "#1e88e5", art: () => `
      <rect x="22" y="48" width="56" height="49" fill="#fff3e0"/><path d="M50 4V10" stroke-width="4"/>
      <path d="M4 50Q50 -4 96 50Q85 42 73 50Q62 42 50 50Q38 42 27 50Q15 42 4 50Z" fill="#1e88e5"/><path d="M50 10Q38 30 27 50M50 10Q62 30 73 50" fill="none" stroke-width="2"/>
      <path d="M50 10Q42 30 50 50" fill="#ffeb3b" stroke-width="2"/>
      ${carve("U", 50, 53, 0.42, "#ffcc80", "#7a4300")}
      ${eyes(30, 34, 6, 70, 34, 7)}${door(50, 97, 12, 12)}<path d="M84 50V86Q84 94 92 92" fill="none" stroke="#6d4c41" stroke-width="4"/>` },
    V: { name: "VAN HOUSE", color: "#43a047", art: () => `
      <path d="M4 84V38Q4 30 12 30H64Q70 30 76 38L94 58V84Z" fill="#43a047"/><path d="M66 36L86 58H66Z" fill="#b3e5fc"/>
      ${eyes(70, 50, 4.5, 79, 52, 5)}
      <rect x="4" y="66" width="90" height="6" fill="#ffeb3b" stroke="none"/><circle cx="92" cy="72" r="3" fill="#fff59d"/>
      ${carve("V", 22, 35, 0.38, "#e8f5e9", "#0f3d12")}
      ${door(48, 84, 18, 40, "#2e7d32")}<circle cx="24" cy="86" r="10" fill="#424242"/><circle cx="74" cy="86" r="10" fill="#424242"/><circle cx="24" cy="86" r="4" fill="#bdbdbd"/><circle cx="74" cy="86" r="4" fill="#bdbdbd"/>` },
    W: { name: "WATERMELON HOUSE", color: "#43a047", art: () => `
      <path d="M2 96A48 70 0 0 1 98 96Z" fill="#43a047"/><path d="M7 96A43 65 0 0 1 93 96Z" fill="#fff" stroke="none"/><path d="M11 96A39 61 0 0 1 89 96Z" fill="#ef5350" stroke="none"/>
      <g fill="#222" stroke="none"><ellipse cx="26" cy="74" rx="2" ry="3.5"/><ellipse cx="74" cy="74" rx="2" ry="3.5"/><ellipse cx="20" cy="88" rx="2" ry="3.5"/><ellipse cx="80" cy="88" rx="2" ry="3.5"/></g>
      ${carve("W", 50, 51, 0.42, "#ffe5e5", "#7a0000")}
      ${eyes(38, 42, 6, 62, 42, 6.5)}${door(50, 97, 12, 12, "#2e7d32")}` },
    X: { name: "FOX HOUSE", color: "#ff7043", art: () => `
      <polygon points="12,44 14,4 40,28" fill="#ff7043"/><polygon points="88,44 86,4 60,28" fill="#ff7043"/><polygon points="14,4 17,18 24,14" fill="#3e2723"/><polygon points="86,4 83,18 76,14" fill="#3e2723"/>
      <path d="M8 34Q10 70 50 97Q90 70 92 34Q50 18 8 34Z" fill="#ff7043"/><path d="M12 50Q20 76 40 90Q28 64 12 50ZM88 50Q80 76 60 90Q72 64 88 50Z" fill="#fff3e0"/>
      ${carve("X", 50, 46, 0.4, "#fff3e0", "#7a2400")}
      ${eyes(30, 43, 7, 70, 43, 8)}<ellipse cx="50" cy="39" rx="4" ry="3" fill="#222"/>${door(50, 96, 12, 14)}` },
    Y: { name: "YO-YO HOUSE", color: "#e53935", art: () => `
      <path d="M50 14Q42 6 50 0" fill="none" stroke-width="2"/><circle cx="50" cy="56" r="42" fill="#e53935"/><circle cx="50" cy="56" r="27" fill="#ef9a9a"/>
      ${shine(22, 32, 4, 7)}
      ${carve("Y", 50, 36, 0.5, "#fff", "#7f0000")}
      ${eyes(21, 48, 7, 79, 48, 8)}${door(50, 97, 12, 14)}` },
    Z: { name: "ZEBRA HOUSE", color: "#424242", art: () => `
      <polygon points="38,14 42,2 46,12 50,0 54,12 58,2 62,14" fill="#222"/><ellipse cx="26" cy="22" rx="6" ry="12" fill="#fff" transform="rotate(-25 26 22)"/><ellipse cx="74" cy="22" rx="6" ry="12" fill="#fff" transform="rotate(25 74 22)"/>
      <ellipse cx="50" cy="52" rx="32" ry="42" fill="#fff"/><g fill="#222" stroke="none"><path d="M18 40Q30 44 34 36L28 30Q20 34 18 40Z"/><path d="M82 40Q70 44 66 36L72 30Q80 34 82 40Z"/><path d="M40 16Q50 24 60 16L58 24Q50 28 42 24Z"/><path d="M20 58Q28 62 32 56L30 50Q22 52 20 58Z"/><path d="M80 58Q72 62 68 56L70 50Q78 52 80 58Z"/><path d="M22 74Q30 78 34 72L32 66Q24 68 22 74Z"/><path d="M78 74Q70 78 66 72L68 66Q76 68 78 74Z"/></g>
      ${carve("Z", 50, 43, 0.45, "#9e9e9e", "#111")}
      ${eyes(36, 33, 7, 64, 33, 8)}${door(50, 97, 12, 14)}` },
  };
  // 🏠 Every building in every place, by id: ABC Town's are its letters ("A"), 3 Letter Lake's "lake-a"…, Vocabulary
  // Village's "vv-numbers"…, Phonics Farm's "farm-a"… (added by js/explore-places.js etc.). kind: "letter" | "vowel" | "words" | "sound" | "phonics".
  const BLDS = {};
  Object.keys(HOUSES).forEach((L) => { BLDS[L] = { ...HOUSES[L], id: L, kind: "letter", letter: L, place: "abc", only: "letter" }; }); // (ABC Town challenges: letters only; Phonics Farm's are phonics, js/explore-farm.js)
  const svg = (id) => `<svg viewBox="0 -4 100 104" aria-hidden="true"><g stroke="#333" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${BLDS[id].art(`exh${id.replace(/\W/g, "")}`)}</g></svg>`;

  // ---------- 🗺️ The places: ABC Town (3×2 screens), 3 Letter Lake and Vocabulary Village (2×2, js/explore-places.js) ----------
  const SLOTS = { 5: [[18, 52], [50, 50], [82, 52], [31, 93], [69, 93]], 4: [[25, 52], [75, 52], [30, 93], [70, 93]] };
  const PLACES = {};
  let P = null; // the place you're in
  const screenAt = (c, r) => P.screens.find((s) => s.c === c && s.r === r);
  const housePos = (id) => { const s = P.screens.find((x) => x.blds.includes(id)), [x, y] = s.slots[s.blds.indexOf(id)]; return { c: s.c, r: s.r, x, y }; };
  const placeOf = (id) => PLACES[BLDS[id].place];

  let root = null, me = null, world = null;
  let pos = { c: 0, r: 0, x: 50, y: 70 }; // you, in the town: screen c/r, x/y in % of a screen
  let cam = { c: 0, r: 0 };
  let timers = [];                        // the town's own timers (folk hopping, the thief…), cleared by frame()
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  let palInside = {};                     // which letter pals are inside their house this visit (rolled in open())
  // Two pals out by their doors on each ABC Town screen, the rest at home (2027-01-01, you: too busy with them all out)
  const PALS_OUT = 2;
  const rollPals = () => {
    palInside = {};
    PLACES.abc.screens.forEach((s) => [...s.blds].sort(() => Math.random() - 0.5).forEach((L, k) => { palInside[L] = k >= PALS_OUT; }));
  };
  let pending = [];                       // pals unlocked by the level just played (celebrated back at the doors)

  const load = () => C().storage.get(KEY, null) || {};
  const LOOT_KEY = "wwe.explore.loot", STAR_KEY = "wwe.explore.stars"; // (both per player, like wwe.explore)
  const loadList = (k) => { const v = C().storage.get(k, []); return Array.isArray(v) ? v : []; };
  const pal = (L) => window.Mascot && window.Mascot.CHARS.find((c) => c.unlock === "town" && c.letter === L);
  // any building's pal: ABC Town's letter pals, or a character that names its building (`bld`: the Sound Sands pals…)
  const palOf = (id) => pal(id) || (window.Mascot && window.Mascot.CHARS.find((c) => c.bld && c.bld === id));
  // (ABC Town's spots and stars are saved by screen number, the other places' as "lake-0", "vv-2"…)
  const spotKey = (i) => (P.id === "abc" ? i : `${P.save || P.id}-${i}`); // (`save`: Sight City keeps the old Vocabulary Village keys)
  function record(adv, stars) {
    const id = adv.bld || adv.letter, p = load(), k = `${id}-${adv.level}`;
    if (stars > (p[k] || 0)) p[k] = stars;
    C().storage.set(KEY, p);
    // 🎉 the last door beaten: its letter pal is yours to play as
    const c = palOf(adv.bld || adv.letter);
    if (adv.level === LEVELS - 1 && stars > 0 && c) { const n = window.Mascot.unlock(c.id); if (n) pending.push(n); }
  }
  // Saves from when there were 5 doors: a house whose 3rd door is already beaten has earned its pal.
  function catchUp() {
    const p = load();
    Object.keys(BLDS).forEach((id) => {
      const c = p[`${id}-${LEVELS - 1}`] > 0 && palOf(id);
      if (c && !window.Mascot.isUnlocked(c.id)) { const n = window.Mascot.unlock(c.id); if (n) pending.push(n); }
    });
  }
  function cheerPals(ms) { if (pending.length) { const list = pending; pending = []; setTimeout(() => window.Mascot.celebrate(list), ms); } }
  const starsFor = (L, p = load()) => [0, 1, 2, 3, 4] /* (old saves keep the stars from doors 4 and 5) */.reduce((n, j) => n + (p[`${L}-${j}`] || 0), 0);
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
#explore .ex-portal{position:absolute;left:50%;top:23%;transform:translate(-50%,-50%);z-index:6;--po:min(24vw,26vh);width:var(--po);height:var(--po);border:none;background:none;padding:0;cursor:pointer;font-family:inherit;-webkit-tap-highlight-color:transparent}
#explore .ex-portal i{position:absolute;display:block;pointer-events:none;font-style:normal}
#explore .po-rays{inset:-55%;border-radius:50%;background:repeating-conic-gradient(rgba(255,240,130,.95) 0 8deg,rgba(255,240,130,0) 14deg 23deg,rgba(130,235,255,0) 23deg,rgba(130,235,255,.85) 29deg 35deg,rgba(130,235,255,0) 41deg 53deg,rgba(255,240,130,0) 53deg,rgba(255,240,130,.95) 60deg);-webkit-mask:radial-gradient(closest-side,#000 45%,transparent);mask:radial-gradient(closest-side,#000 45%,transparent);animation:poSpin 16s linear infinite}
#explore .po-rays.b{inset:-38%;opacity:.7;animation-duration:11s;animation-direction:reverse}
#explore .po-glow{inset:-24%;border-radius:50%;background:radial-gradient(closest-side,#fff 55%,rgba(190,120,255,.75) 72%,rgba(190,120,255,0));animation:poPulse 1.6s ease-in-out infinite alternate}
#explore .po-hole{position:absolute;inset:0;border-radius:50%;overflow:hidden;background:radial-gradient(circle,#7a2cff,#2a0a6b 75%);border:5px solid #333}
#explore .po-hole::after{content:"";position:absolute;inset:0;border-radius:50%;border:5px solid #ffe94d}
#explore .po-spin{inset:-6%;animation:poSpin 3.2s linear infinite reverse;will-change:transform}
#explore .po-spin svg{width:100%;height:100%;display:block}
#explore .po-core{inset:22%;border-radius:50%;background:radial-gradient(closest-side,#fff 30%,rgba(255,255,200,.85) 50%,rgba(255,255,200,0));animation:poPulse .9s ease-in-out infinite alternate}
#explore .ex-portal .po-bit{left:50%;top:50%;width:0;height:0;transform:rotate(var(--a));animation:poFade 2.4s linear infinite}
#explore .po-bit b{position:absolute;left:-.5em;top:-.5em;line-height:1;font-size:calc(var(--po)*.13);color:#fff27a;-webkit-text-stroke:1px #333;animation:poFly 2.4s ease-out infinite;animation-delay:inherit}
#explore .po-txt{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);color:#fff;font-weight:900;font-size:calc(var(--po)*.14);line-height:1.1;-webkit-text-stroke:calc(var(--po)*.035) #333;paint-order:stroke fill;white-space:nowrap;display:flex;flex-direction:column;align-items:center;pointer-events:none}
#explore .po-txt small{color:#ffeb3b;font-size:1em}
@keyframes poSpin{to{transform:rotate(360deg)}}
@keyframes poPulse{from{transform:scale(.88);opacity:.75}to{transform:scale(1.08);opacity:1}}
@keyframes poFade{0%{opacity:0}15%,60%{opacity:1}100%{opacity:0}}
@keyframes poFly{from{transform:translateX(calc(var(--po)*.15)) scale(.3) rotate(0)}to{transform:translateX(calc(var(--po)*.95)) scale(1.1) rotate(200deg)}}
@keyframes exSpin{50%{transform:scale(1.1) rotate(5deg)}}
#explore .ex-exit{position:absolute;left:50%;bottom:0;transform:translateX(-50%);z-index:4;width:min(16vw,15vh);height:min(13vw,12vh);border:5px solid #333;border-bottom:none;border-radius:60px 60px 0 0;background:#8d6e63;padding:0;font-size:min(6vw,40px)}
#explore .ex-exit::after{content:"";position:absolute;right:18%;top:45%;width:10%;aspect-ratio:1;border-radius:50%;background:#ffd54f;border:2px solid #333}
#explore .ex-mat{position:absolute;left:50%;bottom:min(13vw,12vh);transform:translateX(-50%);font-size:min(6vw,36px);animation:exNudgeD 1s ease-in-out infinite;pointer-events:none;z-index:4}
#explore .ex-thing{position:absolute;transform:translate(-50%,-100%);border:none;background:none;padding:0;display:flex;flex-direction:column;align-items:center}
#explore .ex-thing .em{font-size:calc(min(15vw,17vh) * var(--k,1));line-height:1;filter:drop-shadow(0 6px 0 rgba(0,0,0,.2))}
#explore .ex-thing .wd{background:#fff;border:3px solid #333;border-radius:12px;padding:0 calc(10px * var(--k,1));font-size:max(12px,calc(clamp(18px,3.4vw,30px) * var(--k,1)));font-weight:900;white-space:nowrap}
#explore .ex-thing .wd b{color:#e53935}
#explore .ex-blk .em{display:flex;gap:4%;align-items:flex-end;font-size:calc(min(11vw,13vh) * var(--k,1))}
#explore .ex-blk .em b,#explore .ex-blk .em i{font-style:normal;font-weight:900;background:#fff8e1;border:4px solid #333;border-radius:14px;padding:0 .14em;line-height:1.15;color:#1e88e5;box-shadow:0 5px 0 rgba(0,0,0,.2)}
#explore .ex-blk .em i{font-size:.7em;color:#e53935}
#explore .ex-thing.hop .em{animation:exHop .5s}
/* 🌀 challenge doors */
#explore .ex-room{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3vh}
#explore .ex-big{font-size:min(30vw,200px);font-weight:900;color:#fff;-webkit-text-stroke:5px #333;line-height:1}
#explore .ex-doors{display:flex;gap:2vw;flex-wrap:wrap;justify-content:center}
#explore .ex-door{width:min(16vw,120px);height:min(24vw,170px);border:5px solid #333;border-radius:60px 60px 10px 10px;background:#8d6e63;color:#fff;font-size:min(9vw,56px);font-weight:900;-webkit-text-stroke:2px #333;display:flex;flex-direction:column;align-items:center;justify-content:center}
#explore .ex-door .ex-st{font-size:min(4vw,24px);-webkit-text-stroke:0;color:#ffd54f}
#explore .ex-door:disabled{filter:grayscale(1) brightness(.8)}
/* 🏘️ ABC Town: backgrounds, props, secrets, folk, pals, the HUD */
#explore .ex-bg{position:absolute;inset:0;width:100%;height:100%;display:block}
#explore img.ex-bg{object-fit:fill;pointer-events:none}
#explore .ex-deco{font-size:calc(min(7vw,52px) * var(--k,1));line-height:1}
#explore .ex-deco svg,#explore .ex-spot svg{display:block;width:calc(min(7vw,52px) * var(--k,1) * 1.1);height:auto;overflow:visible}
#explore .ex-house{pointer-events:none}
#explore .ex-house .ex-sign,#explore .ex-house svg g *{pointer-events:auto}
#explore .ex-spot{position:absolute;transform:translate(-50%,-100%);border:none;background:none;padding:0;font-size:calc(min(7vw,52px) * var(--k,1));line-height:1}
#explore .ex-spot .sp{display:block;position:relative}
#explore .ex-spot.ready::after{content:"✨";position:absolute;right:-10%;top:-8%;font-size:min(4vw,26px);animation:exGlint 3.2s ease-in-out infinite;pointer-events:none}
#explore .ex-spot.star.ready::after{animation-duration:5s;animation-delay:-1.5s}
#explore .ex-spot.act .sp{animation:exShake .5s}
#explore .ex-bal{position:absolute;left:58%;top:-2%;font-size:.5em}
#explore .st1.found .ex-bal{display:none}
#explore .st2.act .heap,#explore .st3.act .pops{animation:exBucket .6s}
#explore .st2.found .heap{opacity:0}
@keyframes exGlint{0%,70%,100%{opacity:0;transform:scale(.3) rotate(0)}80%{opacity:1;transform:scale(1.2) rotate(40deg)}90%{opacity:0;transform:scale(.6) rotate(80deg)}}
@keyframes exShake{20%{transform:rotate(-8deg) scale(1.06)}40%{transform:rotate(7deg)}60%{transform:rotate(-5deg)}80%{transform:rotate(3deg)}}
@keyframes exBucket{50%{transform:translateY(-12px)}}
#explore .fo,#explore .ex-pal{position:absolute;transform:translate(-50%,-100%);border:none;background:none;padding:0}
#explore .fo{width:calc(min(8.5vw,12vh) * var(--fk,1))}
#explore .fo-face{display:block}
#explore .fo-in{display:block;animation:foBob 1.1s ease-in-out infinite alternate}
#explore .fo svg{display:block;width:100%;height:auto;overflow:visible}
#explore .fo.act .fo-in{animation:foAct .6s}
#explore .fo-ninja.act .fo-in,#explore .fo-ninja.roof.act .fo-in{animation:foFlip .7s}
#explore .fo .sword{transform-box:fill-box;transform-origin:0% 100%}
#explore .fo.act .sword{animation:foSlash .5s}
#explore .fo .hat{transform-box:fill-box;transform-origin:50% 100%}
#explore .fo-cowboy.act .hat,#explore .fo-clown.act .hat{animation:foHat .8s}
#explore .fo.patrol{animation:foPatrol var(--t) linear infinite}
#explore .fo.patrol .fo-face{animation:foTurn var(--t) linear infinite;animation-delay:inherit}
#explore .fo.patrol .fo-in{animation:foStep .35s ease-in-out infinite alternate}
#explore .fo.patrol.act .fo-in{animation:foAct .6s}
@keyframes foPatrol{0%,100%{left:var(--a)}50%{left:var(--b)}}
@keyframes foTurn{0%,49.9%{scale:var(--f) 1}50%,100%{scale:calc(var(--f) * -1) 1}}
#explore .fo.roof{transition:left .7s linear,top .7s ease-in-out}
#explore .fo.hang{transform:translate(-50%,0)}
#explore .fo.hang .fo-face{transform-origin:50% 0;animation:foSwing 2.6s ease-in-out infinite alternate}
#explore .fo.hang .fo-face::before{content:"";display:block;margin:0 auto;width:2px;height:var(--len);background:#fff;box-shadow:0 0 0 1px rgba(0,0,0,.25)}
#explore .fo.hang.act .fo-face{animation:foDrop .9s ease-in-out}
#explore .fo.hide .fo-face{animation:foPeek 3s ease-in-out infinite}
#explore .fo.run{transition:left 1.6s linear,top .4s}
#explore .fo.run .fo-face{scale:var(--f) 1}
#explore .fo.run .fo-in{animation:foStep .18s ease-in-out infinite alternate}
#explore .fo-bub{position:absolute;left:50%;bottom:100%;z-index:5;transform:translate(-50%,-4px);white-space:nowrap;background:#fff;color:#222;border:3px solid #333;border-radius:14px;padding:2px 10px;
  font-family:"Dash A", system-ui,sans-serif;font-weight:800;letter-spacing:.03em;font-size:clamp(14px,2.6vw,24px);line-height:1.2;pointer-events:none;animation:foBub 1.9s ease-out forwards}
#explore .fo.hang .fo-bub{bottom:auto;top:calc(var(--len) - 30px)}
#explore .cr.sh .fo-face{position:relative}
#explore .cr.sh .fo-face::after{content:"";position:absolute;left:12%;right:12%;bottom:-5%;height:10%;background:rgba(0,0,0,.2);border-radius:50%;z-index:-1;pointer-events:none}
#explore .fo-burst{position:absolute;left:50%;top:10%;font-size:min(5vw,30px);pointer-events:none;animation:foBurst 1.3s ease-out forwards}
@keyframes foBob{to{transform:translateY(-4%)}}
@keyframes foStep{from{transform:translateY(0) rotate(-4deg)}to{transform:translateY(-8%) rotate(4deg)}}
@keyframes foAct{30%{transform:translateY(-26%) scale(1.08,.94)}60%{transform:translateY(0) scale(.94,1.06)}}
@keyframes foFlip{50%{transform:translateY(-60%) rotate(180deg)}100%{transform:rotate(360deg)}}
@keyframes foSlash{40%{transform:rotate(-80deg)}}
@keyframes foHat{40%{transform:translateY(-60%) rotate(-30deg)}}
@keyframes foSwing{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
@keyframes foDrop{40%{transform:translateY(40%)}70%{transform:translateY(30%)}}
@keyframes foPeek{0%,30%,100%{transform:translateX(0)}45%,75%{transform:translateX(calc(var(--dir) * 34%))}}
@keyframes foBub{0%{opacity:0;scale:.4}12%{opacity:1;scale:1.1}20%{scale:1}85%{opacity:1}100%{opacity:0}}
@keyframes foBurst{from{transform:translate(-50%,0) scale(.4);opacity:1}to{transform:translate(calc(-50% + var(--dx,0%)),-160%) scale(1.2);opacity:0}}
#explore .ex-pal .ms{pointer-events:none}
#explore .ex-hud{position:absolute;top:12px;left:80px;z-index:800;display:flex;gap:8px;align-items:center;pointer-events:none}
#explore .ex-bag{display:flex;gap:4px;padding:3px 6px;border:3px solid #333;border-radius:24px;background:linear-gradient(#ffe866,#ffc400)}
#explore .ex-bag i{font-style:normal;width:min(8vw,40px);aspect-ratio:1;border-radius:50%;background:#fff;border:3px solid #333;display:flex;align-items:center;justify-content:center;font-size:min(5vw,24px);line-height:1}
#explore .ex-bag i.e{background:rgba(255,255,255,.45);border-style:dashed}
#explore .ex-stars{display:flex;align-items:center;gap:2px;padding:2px 10px;border:3px solid #333;border-radius:24px;background:#fff;font-size:min(5vw,26px);font-weight:900}
#explore .ex-fly{position:absolute;z-index:950;font-size:min(8vw,48px);pointer-events:none}
#explore .ex-map button{display:flex;flex-direction:column;align-items:center;line-height:1.05;font-size:clamp(14px,2.2vw,20px)}
#explore .ex-map small{font-size:clamp(9px,1.4vw,12px)}
#explore .ex-prize{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:6px 10px;border:5px dashed #ffeb3b;border-radius:18px;background:rgba(0,0,0,.18);font-size:min(6vw,32px)}
#explore .ex-prize:not(.won) .ms{filter:brightness(.25)}
#explore .ex-prize.won{border-style:solid;background:rgba(255,255,255,.25)}
/* 🏞️ 3 Letter Lake / 🏡 Vocabulary Village bits */
#explore .ex-title.place{left:min(36%,350px);right:min(16%,160px);font-size:clamp(16px,3.1vw,34px);top:18px}
#explore .ex-sign.sm{font-size:clamp(12px,2.1vw,20px);padding:0 7px}
#explore .ex-sign .vw,#explore .fo-bub .vw{color:#e53935}
#explore .ex-big.sm{font-size:min(14vw,110px)}
#explore .ex-let.wd .gl{font-size:min(12vh,9vw)}
#explore .ex-let.emo .gl{-webkit-text-stroke:0;font-size:min(15vh,12vw);line-height:1;filter:drop-shadow(0 6px 0 rgba(0,0,0,.2))}
#explore .ex-let.emo .ey{display:none}
#explore .ex-let.snd .gl{font-size:min(17vh,13vw)}
#explore .ex-thing.nopic .wd{font-size:max(13px,calc(clamp(24px,5vw,48px) * var(--k,1)));padding:calc(6px * var(--k,1)) calc(16px * var(--k,1));border-width:4px;border-radius:16px;box-shadow:0 6px 0 rgba(0,0,0,.2)}
#explore .cr .emo{display:block;text-align:center;line-height:1;font-size:calc(min(8.5vw,12vh) * var(--fk,1) * .9);filter:drop-shadow(0 4px 0 rgba(0,0,0,.15))}
#explore .cr.still:not(.act):not(.spin):not(.dive):not(.hopping) .fo-in{animation:none}
#explore .cr.vv-tramp.act .fo-in{animation:none}
#explore .cr.spin .fo-in{animation:crSpin .8s ease-in-out}
#explore .cr.dive .fo-in{animation:crDive 1.4s ease-in-out}
#explore .cr.hopping .fo-in{animation:foAct .7s}
#explore .cr.mv{transition:left .7s ease-in-out,top .7s ease-in-out}
#explore .cr.lf .fo-face{scale:-1 1}
#explore .cr.flyoff{transition:left 1.4s ease-in-out}
#explore .cr .fo-face{transition:scale .4s}
#explore .cr.big .fo-face{scale:1.7}
@keyframes crSpin{50%{transform:translateY(-20%) rotate(180deg)}100%{transform:rotate(360deg)}}
@keyframes crDive{0%{transform:translateY(0)}35%{transform:translateY(-150%) rotate(-30deg)}65%{transform:translateY(10%) rotate(60deg);opacity:1}72%,92%{opacity:0;transform:translateY(30%)}100%{opacity:1;transform:translateY(0)}}
#explore .ex-stop{position:absolute;transform:translate(-50%,-100%);border:none;background:none;padding:0;width:min(5.5vw,7.5vh)}
#explore .ex-stop svg{display:block;width:100%;height:auto;overflow:visible}
#explore .ex-bus{position:absolute;transform:translate(-50%,-100%);width:min(30vw,40vh);transition-property:left;transition-timing-function:ease-in-out;pointer-events:none}
#explore .ex-bus svg{display:block;width:100%;height:auto;overflow:visible}
#explore .ex-bus.go svg{animation:busBob .25s ease-in-out infinite alternate}
#explore .ex-bus.go .whl{animation:busWheel .5s linear infinite;transform-box:fill-box;transform-origin:50% 50%}
@keyframes busBob{to{transform:translateY(-3%)}}
@keyframes busWheel{to{transform:rotate(-360deg)}}
#explore .ex-rider{position:absolute;left:31%;top:2%;pointer-events:none}
#explore .ex-bus .fo-bub{bottom:80%}
#explore .ex-pick{position:absolute;inset:0;z-index:980;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center}
#explore .ex-pick-in{position:relative;background:#fff8e1;border:6px solid #333;border-radius:28px;padding:16px 20px 22px;max-width:94vw;box-shadow:0 10px 0 rgba(0,0,0,.25)}
#explore .ex-pick-t{text-align:center;font-weight:900;font-size:clamp(26px,5vw,46px);color:#ffc107;-webkit-text-stroke:2px #333;margin-bottom:10px}
#explore .ex-pick-row{display:grid;grid-template-columns:repeat(3,auto);gap:12px 14px;justify-content:center} /* (6 places: 3 × 2) */
#explore .ex-pick-c{width:min(21vw,230px);border:5px solid #333;border-radius:22px;background:#c5e1a5;padding:10px 6px;display:flex;flex-direction:column;align-items:center;gap:6px;font-weight:900;font-size:clamp(13px,2vw,21px);box-shadow:0 6px 0 rgba(0,0,0,.25)}
#explore .ex-pick-c.here{filter:grayscale(.7);opacity:.7}
#explore .ex-pick-c small{font-size:.75em}
#explore .ex-pick-c .mini{height:min(9vw,13vh)}
#explore .ex-pick-c .mini svg{height:100%;width:auto}
#explore .ex-pick-x{position:absolute;top:-22px;right:-22px;width:52px;height:52px;border-radius:50%;border:4px solid #333;background:#fff;font-size:24px;font-weight:900}
#explore .mini{display:flex;align-items:flex-end;justify-content:center}
#explore .mini svg{width:33%;height:auto;overflow:visible;margin:0 -2%}
#explore.ex-fade{animation:exFade .35s ease-in}
@keyframes exFade{to{filter:brightness(0)}}
#explore .ex-out small{font-size:.7em}
/* 🗺️ the Explore map */
#explore .ow-loc{position:absolute;transform:translate(-50%,-100%);width:min(26vw,34vh);border:none;background:none;padding:0;display:flex;flex-direction:column;align-items:center;z-index:500}
#explore .ow-loc .mini{width:100%}
#explore .ow-loc .mini svg{filter:drop-shadow(0 5px 0 rgba(0,0,0,.18))}
#explore .ow-sign{white-space:nowrap;background:#fff;border:4px solid #333;border-radius:16px;padding:2px 12px;font-weight:900;font-size:clamp(15px,2.6vw,26px);box-shadow:0 5px 0 rgba(0,0,0,.2);margin-top:2px}
#explore .ow-sign small{color:#f9a825;font-size:.7em}
#explore .ow-loc.hop .mini{animation:exHop .5s}
#explore .ow-deco{position:absolute;transform:translate(-50%,-100%);font-size:min(6vw,44px);pointer-events:none}
#explore .ow-deco svg{display:block;width:min(7vw,54px);height:auto}
#explore .ow-cloud{position:absolute;left:-15%;font-size:min(10vw,70px);opacity:.9;pointer-events:none;animation:owCloud 50s linear infinite}
#explore .ow-sun{position:absolute;right:16%;top:3%;font-size:min(9vw,60px);pointer-events:none;animation:exSpin 4s ease-in-out infinite}
@keyframes owCloud{to{left:110%}}
@media (prefers-reduced-motion:reduce){#explore .ow-cloud,#explore .ex-bus *{animation:none!important}}
@media (prefers-reduced-motion:reduce){#explore .fo-in,#explore .fo-face,#explore .ex-spot::after{animation:none!important}}
@media (prefers-reduced-motion:reduce){#explore .pp,#explore .ex-arrow,#explore .ex-portal *,#explore .ex-mat{animation:none}}
`;
    document.head.appendChild(s);
  }

  let musicId = "menu"; // each place has its own tune (js/music.js: explore-abc, explore-lake, explore-village, explore-sands, explore-city); the map plays the menu one
  function frame(title, bg) {
    css();
    if (!root) { root = document.createElement("div"); root.id = "explore"; document.body.appendChild(root); }
    root.hidden = false; root.innerHTML = ""; root.onclick = null; root.style.background = bg || "#8bd46a";
    clearTimeout(walk.t);
    timers.forEach(clearTimeout); timers = [];
    F().hideAll();
    if (window.Music) Music.play(musicId);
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
    // Speed by distance (2026-12-19, you found walking too fast): the first 20% of a screen is a slow stroll
    // (50 ms per %), the rest at the old pace (26), so a short tap is about half speed and a far walk never drags.
    const d = Math.hypot(dx, dy);
    const ms = Math.max(200, minMs, d * 26 + Math.min(d, 20) * 24);
    if (Math.abs(dx) > 1) me.classList.toggle("flip", dx < 0);
    me.classList.add("walk");
    me.style.transitionDuration = `${ms}ms`;
    place(to);
    me.style.zIndex = Math.round(to.y * 2 + (to.r || 0) * 200);
    clearTimeout(walk.t);
    walk.t = setTimeout(() => { me.classList.remove("walk"); if (then) then(); }, ms);
  }

  // ---------- 🏘️ ABC TOWN (was PHONICS TOWN; renamed by the teacher) ----------
  const worldLeft = (p) => `${(p.c * 100 + p.x) / P.cols}%`, worldTop = (p) => `${(p.r * 100 + p.y) / P.rows}%`;
  const placeTown = (p) => { me.style.left = worldLeft(p); me.style.top = worldTop(p); pos = { ...p }; };
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const houseHalf = () => Math.min(19, (25 * innerHeight) / innerWidth) / 2; // a house's half width, in % of a screen
  const zOf = (r, y) => Math.round(y * 2 + r * 200);

  // 🎨 Every screen has its own look (the teacher: "more paths, more variety in background"): a backdrop along the
  // top, its own ground and road, a path down/up to the next row, a little plaza between the bottom houses, paths
  // to every door and a footpath along the bottom.
  const THEMES = [
    { name: "PARK", ico: "🌳", grass: "#8bd46a", road: "#d7b98a", edge: "#c4a274", path: "#ead7ae" },
    { name: "MARKET", ico: "🍎", grass: "#9bd977", road: "#cfc6b8", edge: "#a99f90", path: "#e6ddcc" },
    { name: "PLAYGROUND", ico: "⚽", grass: "#a3dc8c", road: "#f0a27c", edge: "#cf7b55", path: "#ffdf94" },
    { name: "FUNFAIR", ico: "🎡", grass: "#b4dfa4", road: "#cbb0e2", edge: "#a283c0", path: "#fbe3ea" },
    { name: "TOWN SQUARE", ico: "🕰️", grass: "#e9dfcd", road: "#cd8568", edge: "#a05c44", path: "#f8f1e2" },
    { name: "WOODS", ico: "🌲", grass: "#7fbf63", road: "#b48a5a", edge: "#8d6a40", path: "#c9a679" },
  ];
  const flags = () => [...Array(20).keys()].map((k) => { const x = 2.5 + k * 5, u = (x % 50) / 50, y = 6 + 16 * u * (1 - u);
    return `<polygon points="${x - 1.8},${y} ${x + 1.8},${y} ${x},${y + 4}" fill="${["#e53935", "#fdd835", "#1e88e5", "#43a047"][k % 4]}"/>`; }).join("");
  const BACK = [
    () => `<path d="M0 0H100V17Q88 23 76 17T52 18T28 16T0 19Z" fill="#a6e08a"/><path d="M0 19Q12 13 28 16T52 18T76 17T100 17V23Q80 27 60 23T20 24T0 25Z" fill="#5fae45"/>`,
    () => `<path d="M0 6Q25 14 50 6T100 6" fill="none" stroke="#555" stroke-width=".5"/>${flags()}<rect x="0" y="20" width="100" height="5" fill="#e6ddcc"/><rect x="0" y="24.4" width="100" height=".6" fill="#a99f90"/>`,
    // 🛝 playground: a slide, a climbing frame, swings and a seesaw in front of a hedge
    () => `<rect width="100" height="25" fill="#bfe8f7"/><path d="M0 14Q5 9 10 14T20 14T30 14T40 14T50 14T60 14T70 14T80 14T90 14T100 14V25H0Z" fill="#6dbb58"/><rect x="0" y="24" width="100" height="3" fill="#ffdf94"/>
      <g fill="none" stroke-width="1"><path d="M9 25V8M14 25V8M9 13H14M9 17H14M9 21H14" stroke="#1e88e5"/><path d="M14 9Q20 11 23 19Q25 24 30 24" stroke="#e53935" stroke-width="2.4"/>
      <path d="M36 25V12Q41 2 46 12V25M41 25V7M36 13H46M36 19H46" stroke="#8e24aa"/>
      <path d="M56 25L59 6L62 25M75 25L78 6L81 25M59 6H78" stroke="#fb8c00"/><path d="M64 6V18M67 6V18M71 6V18M74 6V18" stroke="#607d8b" stroke-width=".4"/><path d="M63.4 18H67.6M70.4 18H74.6" stroke="#e53935" stroke-width="1.4"/>
      <path d="M85 17L98 22" stroke="#fdd835" stroke-width="1.6"/></g><polygon points="89.5,25 91.5,19.5 93.5,25" fill="#1e88e5"/>`,
    // 🎡 funfair: a big wheel, a helter-skelter, striped tents, strings of lights (a gap in the middle for the path)
    () => `<rect width="100" height="25" fill="#cfe6fb"/><path d="M0 4Q25 11 50 4T100 4" fill="none" stroke="#555" stroke-width=".3"/>${[...Array(20).keys()].map((k) => { const x = 2.5 + k * 5, u = (x % 50) / 50; return `<ellipse cx="${x}" cy="${x < 50 ? 4 + 14 * u * (1 - u) : 4 - 14 * u * (1 - u) + 0.6}" rx=".7" ry=".95" fill="${["#ffeb3b", "#ff7043", "#ec407a", "#29b6f6"][k % 4]}"/>`; }).join("")}
      <path d="M13 13L8 25M13 13L18 25" stroke="#7e57c2" stroke-width="1"/><ellipse cx="13" cy="13" rx="8.2" ry="10.5" fill="none" stroke="#7e57c2" stroke-width=".9"/>
      ${[...Array(8).keys()].map((k) => { const a = (k * Math.PI) / 4, x = 13 + 8.2 * Math.cos(a), y = 13 + 10.5 * Math.sin(a); return `<path d="M13 13L${x.toFixed(1)} ${y.toFixed(1)}" stroke="#b39ddb" stroke-width=".4"/><ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="1.5" ry="1.8" fill="${["#e53935", "#fdd835", "#1e88e5", "#43a047"][k % 4]}"/>`; }).join("")}
      ${[[25, "#e53935"], [36, "#1e88e5"], [58, "#8e24aa"], [86, "#fb8c00"]].map(([x, c]) => `<path d="M${x} 25V16L${x + 5} 8L${x + 10} 16V25Z" fill="#fff"/><path d="M${x} 25V16L${x + 5} 8L${x + 2.5} 16V25ZM${x + 5} 8L${x + 7.5} 16V25H${x + 5}V16ZM${x + 10} 16V25H${x + 9}V16L${x + 5} 8Z" fill="${c}"/>`).join("")}
      <path d="M73 25L75.5 8H79.5L82 25Z" fill="#fdd835"/><path d="M75 7.5L77.5 2L80 7.5Z" fill="#e53935"/><path d="M75 11Q80 12 80.6 15M74.5 16Q81 17 81.4 20M73.6 21Q80 22 84 25" fill="none" stroke="#e53935" stroke-width="1.3"/><rect x="0" y="24" width="100" height="3" fill="#fbe3ea"/>`,
    // 🕰️ town square: shops, a bakery and a town hall, a clock tower (a gap in the middle for the path)
    () => `<rect width="100" height="25" fill="#cfe9f7"/>${[[0, 11, 13, "#f48fb1"], [11, 12, 16, "#ffcc80"], [23, 11, 12, "#90caf9"], [64, 13, 14, "#fff3c4"], [77, 11, 12, "#a5d6a7"], [88, 12, 15, "#ffab91"]].map(([x, w, h, c], k) => `<rect x="${x}" y="${25 - h}" width="${w}" height="${h}" fill="${c}"/><polygon points="${x - 0.4},${25 - h} ${x + w / 2},${20 - h} ${x + w + 0.4},${25 - h}" fill="${["#a1503a", "#8d6e63", "#5c6bc0"][k % 3]}"/>
        <rect x="${x + 1.5}" y="${27 - h}" width="2.4" height="3" fill="#fffde7"/><rect x="${x + w - 3.9}" y="${27 - h}" width="2.4" height="3" fill="#fffde7"/><rect x="${x + 1}" y="19" width="${w - 2}" height="2" fill="${k % 2 ? "#e53935" : "#1e88e5"}"/><rect x="${x + w / 2 - 1.2}" y="21" width="2.4" height="4" fill="#6d4c41"/>`).join("")}
      <rect x="35.5" y="8" width="8" height="17" fill="#d7a77a"/><polygon points="34.8,8 39.5,1 44.2,8" fill="#5c6bc0"/><ellipse cx="39.5" cy="12" rx="2.6" ry="3.4" fill="#fff" stroke="#5d4037" stroke-width=".4"/><path d="M39.5 12V9.6M39.5 12H41" stroke="#333" stroke-width=".5"/><rect x="38" y="20" width="3" height="5" fill="#6d4c41"/>
      <path d="M56 25V14H63V25Z" fill="#ce93d8"/><polygon points="55.6,14 59.5,9 63.4,14" fill="#8d6e63"/><rect x="58.2" y="16" width="2.6" height="3" fill="#fffde7"/><rect x="58.2" y="21" width="2.6" height="4" fill="#6d4c41"/><rect x="0" y="24" width="100" height="3" fill="#f8f1e2"/>`,
    () => [...Array(14).keys()].map((k) => `<polygon points="${k * 7.5 - 4},${24} ${k * 7.5 + 1},${k % 2 ? 4 : 8} ${k * 7.5 + 6},24" fill="${k % 2 ? "#2e7d32" : "#388e3c"}"/>`).join("") +
      `<rect x="0" y="22" width="100" height="5" fill="#33691e"/>`,
  ];
  const GROUNDFX = [
    `<ellipse cx="10" cy="87" rx="9" ry="7" fill="#64b5f6" stroke="#4a8fc4" stroke-width=".6"/><ellipse cx="8" cy="85" rx="3" ry="1.2" fill="#bbdefb"/>`,
    ``,
    ``,
    ``,
    `<rect x="2" y="30" width="22" height="16" rx="3" fill="#a9d18e"/><rect x="76" y="30" width="22" height="16" rx="3" fill="#a9d18e"/>`,
    [...Array(30).keys()].map((k) => `<circle cx="${(k * 41) % 100}" cy="${30 + ((k * 29) % 70)}" r=".6" fill="${k % 2 ? "#e0802a" : "#c9a227"}"/>`).join(""),
  ];
  const ROADFX = [
    ``,
    [...Array(34).keys()].map((k) => `<circle cx="${k * 3 + 1.5}" cy="${65 + (k % 3) * 2.5}" r=".7" fill="#b9af9f"/>`).join(""),
    ``,
    ``,
    `<path d="M0 66H100M0 69H100${[...Array(20).keys()].map((k) => `M${k * 5} 64V66M${k * 5 + 2.5} 66V69M${k * 5} 69V71`).join("")}" fill="none" stroke="#a05c44" stroke-width=".25"/>`,
    ``,
  ];
  function ground(i, s) {
    const t = THEMES[i], r = s.r, sl = s.slots;
    const tops = sl.filter(([, y]) => y < 60).map(([x]) => x), bots = sl.filter(([, y]) => y > 60).map(([x]) => x);
    return `<svg class="ex-bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="100" fill="${t.grass}"/>${GROUNDFX[i]}
      <rect x="46" y="${r ? 0 : 72}" width="8" height="${r ? 63 : 28}" fill="${t.path}"/>${BACK[i]()}
      <rect x="0" y="95" width="100" height="5" fill="${t.path}"/><ellipse cx="50" cy="83" rx="11" ry="9" fill="${t.path}"/>
      ${tops.map((x) => `<rect x="${x - 2.5}" y="48" width="5" height="16" fill="${t.path}"/>`).join("")}${bots.map((x) => `<rect x="${x - 2.5}" y="90" width="5" height="6" fill="${t.path}"/>`).join("")}
      <rect x="0" y="63" width="100" height="9" fill="${t.road}"/><rect x="0" y="63" width="100" height=".9" fill="${t.edge}"/><rect x="0" y="71.1" width="100" height=".9" fill="${t.edge}"/>${ROADFX[i]}</svg>`;
  }

  // Props (inline SVG where an emoji won't do)
  const PROP = {
    // 🖍️ Drawn scenery (2026-12-31: on the ground, an emoji always means "pick me up", so scenery is drawn)
    tree: `<svg viewBox="0 0 100 110"><g stroke="#2b3a1f" stroke-width="3.5" stroke-linejoin="round"><path d="M43 106L45 62H56L59 106Z" fill="#8d6237"/><path d="M50 6Q70 2 74 20Q94 22 90 42Q98 62 76 66Q62 78 48 68Q28 78 18 62Q2 56 12 38Q8 20 28 20Q34 4 50 6Z" fill="#5fb548"/></g><path d="M28 34Q34 24 44 24M58 44Q66 38 74 42M30 54Q38 48 46 52" fill="none" stroke="#a6e08a" stroke-width="4" stroke-linecap="round"/></svg>`,
    pine: `<svg viewBox="0 0 100 120"><g stroke="#1f3d22" stroke-width="3.5" stroke-linejoin="round"><rect x="43" y="94" width="14" height="22" fill="#7b5230"/><path d="M50 40L88 96H12Z" fill="#2e7d32"/><path d="M50 20L80 68H20Z" fill="#388e3c"/><path d="M50 2L72 42H28Z" fill="#43a047"/></g></svg>`,
    tulips: `<svg viewBox="0 0 100 80"><g stroke="#333" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M22 76V40M50 76V28M78 76V42" stroke="#388e3c" stroke-width="5"/><path d="M50 74Q38 66 36 54Q48 58 50 68M78 74Q88 68 90 58Q80 60 78 68" fill="#66bb6a"/>
      <path d="M10 22L17 28L22 18L28 28L35 22V36Q30 46 22 46Q14 46 10 36Z" fill="#ec407a"/><path d="M37 8L44 14L50 4L56 14L63 8V24Q58 34 50 34Q42 34 37 24Z" fill="#fdd835"/><path d="M66 24L72 30L78 20L84 30L91 24V38Q86 48 78 48Q70 48 66 38Z" fill="#ab47bc"/></g></svg>`,
    daisies: `<svg viewBox="0 0 100 60"><path d="M28 56V30M70 58V34" stroke="#388e3c" stroke-width="5"/>${[[28, 22], [70, 28]].map(([x, y]) => `<g stroke="#333" stroke-width="2">${[0, 60, 120, 180, 240, 300].map((r) => `<ellipse cx="${x}" cy="${y - 11}" rx="6" ry="9" fill="#fff" transform="rotate(${r} ${x} ${y})"/>`).join("")}<circle cx="${x}" cy="${y}" r="7" fill="#ffca28"/></g>`).join("")}</svg>`,
    reeds: `<svg viewBox="0 0 100 100"><g stroke="#2e6b1f" stroke-width="5" stroke-linecap="round" fill="none"><path d="M30 98Q26 60 22 34M50 98V22M70 98Q74 64 80 42M40 98Q30 80 14 74M62 98Q74 84 90 80"/></g><g fill="#8d5a2b" stroke="#333" stroke-width="3"><rect x="15" y="14" width="13" height="28" rx="6"/><rect x="43.5" y="2" width="13" height="28" rx="6"/><rect x="74" y="22" width="13" height="26" rx="6"/></g></svg>`,
    rock: `<svg viewBox="0 0 100 64"><path d="M6 60Q4 34 24 26Q34 6 56 10Q80 10 86 32Q100 42 94 60Z" fill="#b0bec5" stroke="#333" stroke-width="3.5" stroke-linejoin="round"/><path d="M28 30Q38 18 52 20" fill="none" stroke="#eceff1" stroke-width="5" stroke-linecap="round"/></svg>`,
    cactus: `<svg viewBox="0 0 100 110"><g stroke="#1f3d22" stroke-width="3.5" stroke-linejoin="round"><path d="M38 106V22Q38 6 50 6Q62 6 62 22V58H72V38Q72 30 79 30Q87 30 87 38V60Q87 74 72 74H62V106Z" fill="#43a047"/><path d="M38 84H26Q12 84 12 68V50Q12 42 20 42Q27 42 27 50V68H38Z" fill="#43a047"/></g><path d="M50 20V96" stroke="#81c784" stroke-width="4" stroke-dasharray="8 8"/></svg>`,
    sheep: `<svg viewBox="0 0 100 80"><g stroke="#333" stroke-width="3.5" stroke-linejoin="round"><path d="M34 60V76M64 60V76" stroke-width="6"/><path d="M26 60Q8 58 14 42Q10 24 30 26Q40 10 54 22Q74 12 78 32Q94 44 80 58Q66 70 54 62Q40 70 26 60Z" fill="#fff"/><ellipse cx="80" cy="36" rx="13" ry="15" fill="#4e4e4e"/><circle cx="77" cy="32" r="5" fill="#fff"/><circle cx="87" cy="33" r="4" fill="#fff"/></g></svg>`,
    // 🎁 the one power-up chest, the same everywhere (blue, so it isn't the pirate's treasure)
    powerup: `<svg viewBox="0 0 100 90"><g stroke="#333" stroke-width="3.5" stroke-linejoin="round"><path d="M10 42Q10 10 50 10Q90 10 90 42Z" fill="#7e57c2"/><rect x="10" y="40" width="80" height="44" rx="6" fill="#5e35b1"/><path d="M10 44H90M24 14V84M76 14V84" stroke="#ffd54f" stroke-width="6"/><circle cx="50" cy="50" r="19" fill="#ffd54f"/></g><text x="50" y="61" font-size="31" text-anchor="middle" font-weight="900" font-family="'Dash A',Arial Black,sans-serif" fill="#5e35b1">?</text></svg>`,
    bush: `<svg viewBox="0 0 100 72"><g stroke="#2e6b1f" stroke-width="3"><circle cx="28" cy="46" r="24" fill="#4caf50"/><circle cx="72" cy="46" r="24" fill="#43a047"/><circle cx="50" cy="30" r="27" fill="#5cbf55"/></g><circle cx="40" cy="20" r="6" fill="#fff" opacity=".45"/></svg>`,
    stall: `<svg viewBox="0 0 100 90"><g stroke="#333" stroke-width="3"><path d="M12 30V86M88 30V86" stroke="#6d4c41" stroke-width="5"/><rect x="6" y="56" width="88" height="30" fill="#a1683a"/>
      <path d="M2 30L12 6H88L98 30Z" fill="#fff"/><path d="M12 6L18 30H34L30 6ZM48 6L52 30H68L66 6ZM84 6H88L98 30H86Z" fill="#e53935" stroke="none"/><path d="M2 30L12 6H88L98 30Z" fill="none"/></g>
      <text x="50" y="58" font-size="22" text-anchor="middle">🍎🍊🍌</text></svg>`,
    sandpit: `<svg viewBox="0 0 100 62"><g stroke="#333" stroke-width="3" stroke-linejoin="round"><path d="M6 24L20 8H80L94 24V52H6Z" fill="#fb8c00"/><path d="M14 26L25 14H75L86 26V40H14Z" fill="#f6dc94"/><path class="heap" d="M28 36Q40 12 54 36Z" fill="#e6c26a"/><path d="M6 40H94V56H6Z" fill="#fdd835"/>
      <path d="M62 18H78L75 34H65Z" fill="#e53935"/><path d="M62 18Q70 6 78 18" fill="none"/><path d="M46 28L56 8" stroke="#1e88e5" stroke-width="5"/></g></svg>`,
    popcorn: `<svg viewBox="0 0 100 110"><g stroke="#333" stroke-width="3" stroke-linejoin="round"><path d="M16 34V84M84 34V84" stroke="#c62828" stroke-width="5"/><rect x="18" y="36" width="64" height="32" fill="#e1f5fe"/>
      <g class="pops" fill="#fff8d6" stroke-width="2"><circle cx="28" cy="60" r="8"/><circle cx="42" cy="58" r="9"/><circle cx="57" cy="60" r="9"/><circle cx="72" cy="59" r="8"/><circle cx="50" cy="48" r="8"/></g>
      <rect x="10" y="66" width="80" height="26" rx="4" fill="#e53935"/><path d="M26 67V91M50 67V91M74 67V91" stroke="#fff" stroke-width="7"/><path d="M4 34L16 10H84L96 34Z" fill="#fff"/><path d="M16 10L4 34H27L33 10ZM50 10V34H73L67 10Z" fill="#e53935" stroke="none"/><path d="M4 34L16 10H84L96 34Z" fill="none"/>
      <circle cx="28" cy="97" r="10" fill="#fdd835"/><circle cx="72" cy="97" r="10" fill="#fdd835"/></g></svg>`,
    hay: `<svg viewBox="0 0 100 80"><g stroke="#8d6e00" stroke-width="3"><path d="M6 76Q6 10 50 8Q94 10 94 76Z" fill="#ffd54f"/><path d="M20 70Q20 30 34 20M40 74Q40 30 50 14M60 74Q60 30 66 16M80 70Q80 36 70 20" fill="none" stroke-width="2"/></g></svg>`,
    xmark: `<svg viewBox="0 0 100 60"><ellipse cx="50" cy="34" rx="46" ry="22" fill="#e6c979"/><g stroke="#d32f2f" stroke-width="10" stroke-linecap="round"><path d="M28 18L72 50M72 18L28 50"/></g></svg>`,
    lamp: `<svg viewBox="0 0 40 100"><g stroke="#333" stroke-width="3"><path d="M20 98V24" stroke="#37474f" stroke-width="5"/><rect x="12" y="94" width="16" height="5" fill="#37474f"/><path d="M8 24H32L28 8H12Z" fill="#fff59d"/><path d="M10 8H30" stroke-width="4"/></g></svg>`,
    crate: `<svg viewBox="0 0 100 90"><g stroke="#333" stroke-width="3"><rect x="8" y="10" width="84" height="76" fill="#c8935a"/><path d="M8 10L92 86M92 10L8 86" stroke="#a0703a" stroke-width="5"/><rect x="8" y="10" width="84" height="76" fill="none"/></g>
      <circle cx="50" cy="48" r="20" fill="#fff" stroke="#333" stroke-width="3"/><text x="50" y="58" font-size="30" text-anchor="middle" font-weight="900" font-family="'Dash A',Arial Black,sans-serif" fill="#e53935">?</text></svg>`,
    balloon: `<span class="ex-bal">🎈</span>🌳`,
  };
  // [content, x, y, size] per screen (content: an emoji or a PROP name)
  const DECOR = [
    [["🌳", 5, 40, 1.8], ["🌳", 66, 52, 1.6], ["🦆", 9, 88, 0.9], ["🌷", 95, 40, 1], ["🌼", 18, 99, 0.7], ["🌷", 82, 99, 0.7]],
    [["stall", 10, 93, 2], ["🛒", 66, 52, 1.1], ["🌷🌼🌷", 50, 85, 0.8], ["🌷", 5, 40, 1], ["🌷", 95, 40, 1], ["🌼", 57, 98, 0.6]],
    [["🌳", 95, 42, 1.6], ["🌼", 47, 52, 0.7], ["🌷", 92, 99, 0.8]],
    [["🍦", 60, 46, 1.2], ["🎠", 15, 85, 1.4], ["🍭", 84, 99, 0.8], ["🎟️", 57, 98, 0.6]],
    [["lamp", 43, 52, 1], ["lamp", 57, 52, 1], /* (either side of the path, clear of the hiding babies) */ ["🌳", 50, 85, 1.6], ["🌷", 13, 44, 0.8], ["🌷", 87, 44, 0.8]],
    [["🌲", 66, 52, 1.9], ["🌲", 5, 42, 1.7], ["🌲", 95, 42, 1.7], ["🦔", 80, 99, 0.8], ["🍂", 22, 99, 0.7]],
  ];
  // 🎁 One secret item spot per screen: tap it for an item (it's back after you try a CHALLENGE).
  const LOOT = [["⛲", 50, 86, 1.8], ["crate", 34, 52, 1.1], ["🧸", 91, 91, 1.2], ["🎁", 50, 86, 1.2], ["📮", 8, 94, 1.4], ["🍄", 50, 86, 1.5]];
  const LOOT_IDS = ["time", "fifty", "pick", "glow"]; // (no ❤️: that's an Endless thing)
  // 🌟 One hidden SUPER STAR per screen (found once, for good). Find all 6 for the SUPER STAR character.
  const STARS = [
    { p: "bush", x: 34, y: 52, s: 1.4, word: "RUSTLE!" },
    { p: "balloon", x: 92, y: 93, s: 1.8, word: "POP!" },
    { p: "sandpit", x: 50, y: 86, s: 1.6, word: "DIG!", taps: 3 },
    { p: "popcorn", x: 91, y: 95, s: 1.3, word: "POP!" },
    { p: "🗑️", x: 92, y: 94, s: 1.3, word: "CLANG!" },
    { p: "🪵", x: 91, y: 94, s: 1.6, word: "BONK!" },
  ];
  // 🧑‍🤝‍🧑 Game characters around town (js/town-folk.js). x/y on that screen; patrol: walks between x and x2.
  const FOLKS = [
    { id: "spider", s: 0, x: 5.5, y: 39, hang: 13 } /* (hangs from the park tree's branches) */, { id: "gorilla", s: 0, x: 90, y: 99 },
    { id: "delivery", s: 1, x: 10, y: 70, x2: 88, t: 16 }, { id: "police", s: 1, x: 86, y: 99, x2: 14, t: 20 },
    { id: "skipper", s: 2, x: 42, y: 52 }, { id: "digger", s: 2, x: 9, y: 99 },
    { id: "clown", s: 3, x: 39, y: 53 }, { id: "djsloth", s: 3, x: 9, y: 99, z: 1.35 },
    { id: "police", s: 4, x: 8, y: 70, x2: 92, t: 18 }, { id: "police", s: 4, x: 90, y: 99, x2: 10, t: 22 }, { id: "ninja", s: 4, roofs: true },
    { id: "knight", s: 5, x: 9, y: 99 }, { id: "samurai", s: 5, x: 47, y: 52 } /* (by the path, clear of the babies hiding behind W) */,
  ];

  // 🖼️ Painted backgrounds (your Gemini art, prompts in ART-PROMPTS.md), one per screen: put the file's path here
  // (made by tools/make-bg.py) and the painting covers the drawn ground, and that screen's
  // DECOR emojis go (the painting has its own trees). It is stretched to fit, so its road stays under your feet.
  // If the file can't load, the drawn ground and the emojis are still there. null = not painted yet.
  // 2026-12-31: all six are now drawn in the game's own style (flat colours, chunky outlines) by tools/town-art/*.py:
  // SVGs with preserveAspectRatio="none", so they stretch like the paintings did. The old paintings are still in img/bg (.webp).
  const ART = ["park.svg", "market.svg", "playground.svg", "funfair.svg", "townsquare.svg", "woods.svg"].map((n) => `img/bg/abc-${n}`);

  PLACES.abc = {
    id: "abc", name: "ABC TOWN", ico: "🏘️", cols: 3, rows: 2,
    screens: ["ABCDE", "FGHIJ", "KLMN", "OPQR", "STUV", "WXYZ"].map((s, i) => {
      const blds = s.split("");
      return { blds, slots: SLOTS[blds.length], c: i % 3, r: Math.floor(i / 3), label: `${blds[0]}–${blds[blds.length - 1]}`, theme: THEMES[i] };
    }),
    ground, art: ART, decor: DECOR, loot: LOOT, stars: STARS, folks: FOLKS, critters: [],
    exit: { s: 0 },               // 🛣️ the main road out (the left edge of this screen) goes back to the map
    bus: { s: 0, x: 61, y: 62 },  // 🚏 the bus stop
    map: { x: 21, y: 70, show: ["A", "B", "C"] }, // where it is on the Explore map, and the houses drawn there
    starSay: "A Super Star!", starChar: "superstar", questStars: true,
  };

  const signOf = (b) => b.sign || `${b.letter}${b.letter.toLowerCase()}`;
  // Say a building's name when it's tapped (ABC Town: its letter)
  const sayBld = (b) => (b.kind === "letter" ? sayLetter(b.letter) : C().say(b.say || b.name));

  function town(opts = {}) {
    lastPlace = P.id; musicId = `explore-${P.id}`; // (each place's own tune in js/music.js)
    frame(P.name, P.screens[0].theme.grass).addEventListener("click", close);
    root.querySelector(".ex-title").classList.add("place"); // (fitted between the HUD and the little map)
    world = document.createElement("div"); world.className = "ex-world";
    world.style.width = `${P.cols * 100}%`; world.style.height = `${P.rows * 100}%`;
    const p = load(), at = (s, x, y) => ({ c: P.screens[s].c, r: P.screens[s].r, x, y });
    const put = (el, q, z) => { el.style.left = worldLeft(q); el.style.top = worldTop(q); el.style.zIndex = z == null ? zOf(q.r, q.y) : z; world.appendChild(el); return el; };
    P.screens.forEach((s, i) => {
      const sc = document.createElement("div"); sc.className = "ex-scr";
      sc.style.width = `${100 / P.cols}%`; sc.style.height = `${100 / P.rows}%`;
      sc.style.left = `${(s.c * 100) / P.cols}%`; sc.style.top = `${(s.r * 100) / P.rows}%`;
      sc.innerHTML = P.ground(i, s);
      world.appendChild(sc);
      const art = P.art && P.art[i], decos = [];
      if (art) { // the painting, over the drawn ground
        const im = new Image(); im.className = "ex-bg"; im.alt = ""; im.draggable = false;
        im.onload = () => { sc.appendChild(im); decos.forEach((d) => d.remove()); };
        im.src = art;
      }
      (P.decor[i] || []).forEach(([e, x, y, k]) => { const d = document.createElement("span"); d.className = "ex-deco"; d.style.setProperty("--k", k); d.innerHTML = prop(e); decos.push(put(d, at(i, x, y), zOf(s.r, y) - 2)); });
    });
    me = makeMe(0.1);
    const hw = houseHalf();
    P.screens.flatMap((s) => s.blds).forEach((id) => {
      const h = housePos(id), b = BLDS[id], st = starsFor(id, p);
      const el = document.createElement("button"); el.className = "ex-house"; el.dataset.l = id;
      el.innerHTML = `<span class="ex-hin">${svg(id)}<span class="ex-sign${b.signCls ? ` ${b.signCls}` : ""}" style="color:${b.color}">${signOf(b)}${st ? ` <small>★${st}</small>` : ""}</span></span>`;
      el.setAttribute("aria-label", b.name);
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        if (busy) return;
        sayBld(b);
        el.classList.remove("hop"); void el.offsetWidth; el.classList.add("hop");
        goTo({ ...h, y: h.y + 3 }, () => { me.classList.add("in"); setTimeout(() => room(id), 380); });
      });
      put(el, h, zOf(h.r, h.y) - 1);
      // 🔤 its letter pal, standing outside by the door (unless it's inside today)
      const c = palOf(id);
      if (c && !(b.kind === "letter" && palInside[id])) put(palEl(c, Math.min(innerWidth, innerHeight) * 0.12), { ...h, x: h.x - hw * 0.62, y: h.y + 5 });
    });
    secrets(put, at);
    setTimeout(() => starPrize(false), 900); // (stars found before the prize existed)
    people(put, at);
    critters(put, at);
    busStop(put, at);
    world.appendChild(me);
    root.appendChild(world);
    placeTown(pos); me.style.zIndex = zOf(pos.r, pos.y);
    cam = { c: pos.c, r: pos.r };
    pan(true);
    townPut = (el, s, x, y, z) => put(el, at(s, x, y), z);
    hooks.town.forEach((f) => f(P, world, hookApi(), opts));
    hud();
    busy = false;
    if (opts.arrive === "map") { // 🛣️ walking in along the main road from the map
      const to = { ...pos }; me.style.transitionDuration = "0ms"; placeTown({ ...pos, x: -4 }); void me.offsetWidth;
      walk(pos, to, placeTown);
      setTimeout(() => C().say(P.name.toLowerCase()), 300);
    }
    if (opts.arrive === "bus") busArrives();
    root.onclick = (e) => {
      if (e.target.closest("button") || busy) return;
      const r = root.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 100, y = ((e.clientY - r.top) / r.height) * 100;
      if (x > 93 && screenAt(cam.c + 1, cam.r)) return goTo({ c: cam.c + 1, r: cam.r, x: 8, y: 68 });
      if (x < 7 && screenAt(cam.c - 1, cam.r)) return goTo({ c: cam.c - 1, r: cam.r, x: 92, y: 68 });
      if (x < 7 && atExit()) return toMap();
      if (y > 95 && screenAt(cam.c, cam.r + 1)) return goTo({ c: cam.c, r: cam.r + 1, x: 50, y: 26 });
      if (y < 16 && screenAt(cam.c, cam.r - 1)) return goTo({ c: cam.c, r: cam.r - 1, x: 50, y: 97 });
      goTo({ c: cam.c, r: cam.r, x: Math.min(97, Math.max(3, x)), y: Math.min(98, Math.max(22, y)) });
    };
  }
  const prop = (e) => PROP[e] || (P && P.props && P.props[e]) || e;
  let busy = false;      // the bus is coming / going (taps wait)
  let lastPlace = "abc"; // the place you were last in (the map starts you there)

  // 🛣️ Walk out along the main road (the left edge of the place's first screen) and you're back on the Explore map.
  const atExit = () => { const s = P.screens[P.exit.s]; return cam.c === s.c && cam.r === s.r; };
  function toMap() {
    busy = true;
    walk(pos, { ...pos, x: -6, y: 68 }, placeTown, () => overworld(P.id));
  }

  // 💬 A speech bubble over something (and its line spoken). html: the text is markup (a word with its vowel in red).
  function bubble(el, text, html) {
    el.querySelectorAll(":scope > .fo-bub").forEach((b) => b.remove());
    const b = document.createElement("span"); b.className = "fo-bub"; if (html) b.innerHTML = text; else b.textContent = text;
    el.appendChild(b); setTimeout(() => b.remove(), 1900);
  }
  // A word for a bubble: in 3 Letter Lake the middle vowel of a CVC word is red (c-a-t)
  // (and in Sound Sands its special sound is red: SH-ip, sh-EE-p's "sh", c-A-k-E)
  const hiWord = (w) => {
    const u = String(w).toUpperCase().replace(/[<>&]/g, "");
    if (P && P.hi === "sound") return chunkHtml(w, soundOf(w), true);
    if (P && P.hi === "first" && /^[a-z]/i.test(u)) { const k = /^(FOX|BOX|SIX)$/.test(u) ? 2 : 0; return `${u.slice(0, k)}<b class="vw">${u[k]}</b>${u.slice(k + 1)}`; } // 🚜 Phonics Farm: the first letter (X words: the x)
    return P && P.hi === "vowel" && /^[a-z][aeiou][a-z]$/.test(w) ? `${u[0]}<b class="vw">${u[1]}</b>${u[2]}` : u;
  };
  // 🏜️ SOUNDS words: a word's special sound ("sheep" → "sh", from the sounds list), and the word as markup with
  // that sound in red (magic e: the vowel and the e, c-A-k-E).
  const soundOf = (w) => {
    if (!soundOf.m) { const l = (window.WORD_LISTS || []).find((x) => x.id === "sounds"); soundOf.m = new Map(((l && l.items) || []).map((it) => [it.text, it.chunk])); }
    return soundOf.m.get(String(w).toLowerCase());
  };
  function chunkHtml(w, ch, up) {
    const s = String(w).replace(/[<>&]/g, ""), t = up ? s.toUpperCase() : s, lo = s.toLowerCase(), red = (x) => `<b class="vw">${x}</b>`;
    if (!ch) return t;
    if (ch.includes("_")) { // magic e: the vowel, a letter, then the e
      const v = ch[0], k = [...lo].findIndex((c, i) => c === v && lo[i + 2] === "e");
      return k < 0 ? t : `${t.slice(0, k)}${red(t[k])}${t[k + 1]}${red(t[k + 2])}${t.slice(k + 3)}`;
    }
    const k = lo.indexOf(ch);
    return k < 0 ? t : `${t.slice(0, k)}${red(t.slice(k, k + ch.length))}${t.slice(k + ch.length)}`;
  }

  // 🐸 Critters and toys around a place (place.critters, js/explore-places.js): tap one and it does its thing,
  // says its word (3 Letter Lake: a CVC word, its vowel red in the bubble; Vocabulary Village: a theme word).
  // { s, x, y, k: size, art: html, word | words: [[word, emoji]…] (taken in turn) | lines, bub, burst, sfx,
  //   act: "hop" | "spin" | "dive" | "fly" | "path" (pts: [[x, y]…]) | "grow", auto: ms (does it by itself too),
  //   patrol: { x2, t }, tap(el, n, api): its own move }
  function critters(put, at) {
    (P.critters || []).forEach((d) => {
      const s = P.screens[d.s];
      const el = document.createElement("button"); el.className = "fo cr" + (d.still ? " still" : "") + (d.cls ? ` ${d.cls}` : "") + (d.act === "fly" || d.nosh ? "" : " sh");
      el.setAttribute("aria-label", d.word || (d.words && d.words[0][0]) || "friend");
      el.style.setProperty("--fk", Math.max(d.k || 1, /class="emo"/.test(d.art) ? 1.2 : 1)); // (nothing tiny: the teacher found some too small to tap)
      el.innerHTML = `<span class="fo-face"><span class="fo-in">${d.art}</span></span>`;
      put(el, at(d.s, d.x, d.y), d.z != null ? zOf(s.r, d.z) : undefined);
      el._home = at(d.s, d.x, d.y); el._at = 0;
      if (d.patrol) {
        el.classList.add("patrol");
        el.style.setProperty("--a", worldLeft(at(d.s, d.x, 0))); el.style.setProperty("--b", worldLeft(at(d.s, d.patrol.x2, 0)));
        el.style.setProperty("--t", `${d.patrol.t}s`); el.style.setProperty("--f", (d.patrol.x2 > d.x ? 1 : -1) * (d.flip ? -1 : 1));
        el.style.animationDelay = `${d.patrol.delay != null ? -d.patrol.delay : -Math.random() * d.patrol.t}s`; // (delay: a fixed place in the line, like a conga line)
      }
      let n = 0;
      el.addEventListener("click", (e) => { e.stopPropagation(); critterTap(el, d, n++); });
      if (d.auto) { const go = () => { if (!el.isConnected) return; critterAct(el, d, -1); later(go, d.auto * (0.8 + Math.random() * 0.4)); }; later(go, d.auto * Math.random()); }
    });
  }
  const critterApi = () => ({ say: (t) => C().say(t), bubble, burst, act, later, sfx: (k) => SFX[k] && SFX[k](), hiWord, worldLeft, worldTop });
  function critterTap(el, d, k) {
    let word = d.word, em = d.burst;
    if (d.words) { const w = d.words[k % d.words.length]; word = w[0]; if (w[1]) em = w[1]; }
    if (d.lines) C().say(d.lines[k % d.lines.length]); else if (word) C().say(word);
    if (word) bubble(el, `${hiWord(word)}!`, true); else if (d.bub) bubble(el, d.bub[k % d.bub.length]);
    if (em) burst(el, em, d.n || 3);
    (SFX[d.sfx] || (() => [520, 780].forEach((f, j) => C().sfx.tone(f, 0.08, "triangle", 0.08, j * 0.06))))();
    if (d.tap) d.tap(el, k, critterApi()); else critterAct(el, d, k);
  }
  function critterAct(el, d, k) {
    const cls = (c, ms) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); setTimeout(() => el.classList.remove(c), ms); };
    if (d.act === "spin") cls("spin", 850);
    else if (d.act === "dive") { cls("dive", 1450); setTimeout(() => el.isConnected && burst(el, "💦", 3), 900); }
    else if (d.act === "grow") el.classList.toggle("big");
    else if (d.act === "path" && d.pts) {
      el._at = (el._at + 1) % d.pts.length;
      const [x, y] = d.pts[el._at], q = { ...el._home, x, y };
      el.classList.add("mv"); el.classList.toggle("lf", parseFloat(el.style.left) > parseFloat(worldLeft(q)));
      cls("hopping", 750);
      el.style.left = worldLeft(q); el.style.top = worldTop(q);
    } else if (d.act === "fly") { // off one side and back in from the other
      if (el.classList.contains("away")) return;
      el.classList.add("away", "flyoff"); el.style.left = worldLeft({ ...el._home, x: 115 });
      setTimeout(() => {
        el.classList.remove("flyoff"); el.style.left = worldLeft({ ...el._home, x: -15 }); void el.offsetWidth;
        el.classList.add("flyoff"); el.style.left = worldLeft(el._home);
        setTimeout(() => el.classList.remove("away", "flyoff"), 1500);
      }, 1500);
    } else if (d.anim) cls(d.anim, d.ms || 1000); // its own CSS move (js/explore-cast.js)
    else act(el, 900);
  }

  // ---------- 🚌 The bus: from any place's bus stop, straight to another place ----------
  const BUS = `<svg viewBox="0 0 200 104" aria-hidden="true"><g stroke="#333" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <path d="M8 84V30Q8 12 28 12H186Q196 12 196 24V84Z" fill="#ffc107"/><rect x="8" y="66" width="188" height="7" fill="#e53935" stroke="none"/>
    <path d="M8 30Q8 12 28 12H40V58H8Z" fill="#b3e5fc"/>
    <rect x="52" y="22" width="34" height="30" rx="5" fill="#b3e5fc"/><rect x="96" y="22" width="34" height="30" rx="5" fill="#b3e5fc"/><rect x="140" y="22" width="34" height="30" rx="5" fill="#b3e5fc"/>
    <circle cx="20" cy="30" r="8" fill="#fff"/><circle class="pp" cx="18" cy="31" r="4" fill="#222" stroke="none"/><circle cx="34" cy="32" r="6" fill="#fff"/><circle class="pp" cx="32" cy="33" r="3" fill="#222" stroke="none"/>
    <path d="M10 44Q22 54 36 44" fill="#7a1a2a"/><rect x="2" y="74" width="16" height="10" rx="3" fill="#fff59d"/>
    <rect x="186" y="74" width="10" height="10" rx="2" fill="#e53935"/>
    <g class="whl"><circle cx="46" cy="86" r="14" fill="#424242"/><circle cx="46" cy="86" r="5" fill="#bdbdbd"/></g>
    <g class="whl"><circle cx="160" cy="86" r="14" fill="#424242"/><circle cx="160" cy="86" r="5" fill="#bdbdbd"/></g></g></svg>`;
  const STOP = `<svg viewBox="0 0 40 100"><g stroke="#333" stroke-width="3"><path d="M20 98V30" stroke="#607d8b" stroke-width="6"/><rect x="10" y="94" width="20" height="5" fill="#607d8b"/>
    <circle cx="20" cy="20" r="18" fill="#e53935"/><circle cx="20" cy="20" r="12" fill="#fff"/></g><text x="20" y="27" font-size="16" text-anchor="middle">🚌</text></svg>`;
  let bus = null;
  function busStop(put, at) {
    if (!P.bus) return;
    const b = P.bus, el = document.createElement("button"); el.className = "ex-stop"; el.innerHTML = STOP; el.setAttribute("aria-label", "Bus stop");
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      if (busy) return;
      C().say("Bus stop!");
      busy = true;
      walk(pos, { ...at(b.s, b.x + 4, b.y + 6) }, placeTown, callBus);
    });
    put(el, at(b.s, b.x, b.y));
  }
  // The bus as an element in the world on the stop's screen, at x (% of that screen); you (a copy) sit at its window.
  function busEl(x, withMe) {
    const s = P.screens[P.bus.s];
    bus = document.createElement("div"); bus.className = "ex-bus";
    bus.innerHTML = BUS;
    if (withMe) { const m = window.Mascot ? window.Mascot.el(Math.min(innerWidth, innerHeight) * 0.07) : document.createElement("span"); m.classList.add("ex-rider"); bus.appendChild(m); }
    bus.style.left = worldLeft({ c: s.c, x }); bus.style.top = worldTop({ r: s.r, y: P.bus.y + 10 });
    bus.style.zIndex = zOf(s.r, P.bus.y + 10);
    world.appendChild(bus);
    return bus;
  }
  const busX = () => P.bus.x + 20; // where the bus stops (its middle), just past the stop sign
  function drive(x, ms, then) {
    const s = P.screens[P.bus.s];
    bus.classList.add("go"); bus.style.transitionDuration = `${ms}ms`;
    bus.style.left = worldLeft({ c: s.c, x });
    [0, 1].forEach((j) => C().sfx.tone(140 + j * 30, 0.25, "sawtooth", 0.03, j * 0.25));
    setTimeout(() => { bus.classList.remove("go"); if (then) then(); }, ms);
  }
  const honk = () => { C().sfx.tone(420, 0.18, "square", 0.05); C().sfx.tone(330, 0.25, "square", 0.05, 0.22); };
  function callBus() {
    busEl(125, false);
    honk();
    void bus.offsetWidth;
    drive(busX(), 1800, () => {
      bubble(bus, "BEEP BEEP!");
      C().say("All aboard!");
      me.classList.add("in");
      setTimeout(() => { bus.remove(); busEl(busX(), true); pickPlace(); }, 450);
    });
  }
  // WHERE TO? Big pictures of the 3 places (the one you're in is marked 📍 and takes you nowhere).
  function pickPlace() {
    const box = document.createElement("div"); box.className = "ex-pick";
    box.innerHTML = `<div class="ex-pick-in"><div class="ex-pick-t">🚌 WHERE TO?</div><div class="ex-pick-row"></div><button class="ex-pick-x">✕</button></div>`;
    Object.values(PLACES).forEach((pl) => {
      const b = document.createElement("button"); b.className = "ex-pick-c" + (pl === P ? " here" : "");
      b.innerHTML = `<span class="mini">${pl.map.show.map((id) => svg(id)).join("")}</span><b>${pl.ico} ${pl.name}</b>${pl === P ? "<small>📍 YOU ARE HERE</small>" : ""}`;
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        if (pl === P) { C().say("You are here!"); return; }
        C().say(pl.name.toLowerCase());
        box.remove();
        honk();
        drive(-40, 1700, () => { root.classList.add("ex-fade"); setTimeout(() => { root.classList.remove("ex-fade"); travel(pl.id); }, 350); });
      });
      box.querySelector(".ex-pick-row").appendChild(b);
    });
    box.querySelector(".ex-pick-x").addEventListener("click", (e) => { // changed your mind: off the bus again
      e.stopPropagation(); box.remove(); me.classList.remove("in");
      bus.querySelector(".ex-rider") && bus.querySelector(".ex-rider").remove();
      drive(-40, 1700, () => { bus.remove(); bus = null; busy = false; });
    });
    box.addEventListener("click", (e) => e.stopPropagation());
    root.appendChild(box);
    C().say("Where to?");
  }
  function travel(id) {
    P = PLACES[id];
    const s = P.screens[P.bus.s];
    pos = { c: s.c, r: s.r, x: P.bus.x + 4, y: P.bus.y + 6 };
    town({ arrive: "bus" });
  }
  function busArrives() {
    busy = true;
    me.classList.add("in");
    busEl(125, true); void bus.offsetWidth;
    honk();
    drive(busX(), 1800, () => {
      bus.querySelector(".ex-rider") && bus.querySelector(".ex-rider").remove();
      me.classList.remove("in");
      C().say(P.name.toLowerCase());
      setTimeout(() => drive(-40, 1700, () => { bus.remove(); bus = null; }), 500);
      busy = false;
    });
  }

  // ---------- 🗺️ The Explore map: one screen with the three places on it ----------
  const HUB = { x: 50, y: 74 };
  function overworld(from) {
    P = null; world = null; busy = false; musicId = "menu";
    frame("EXPLORE", "#7cc35a").addEventListener("click", close);
    const loc = (pl) => ({ x: pl.map.x, y: pl.map.y + 11 });  // where you stand, just in front of its sign
    root.insertAdjacentHTML("beforeend", `<svg class="ex-bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <rect width="100" height="100" fill="#8bd46a"/>
      <path d="M0 0H100V22Q86 28 72 22T44 24T18 21T0 25Z" fill="#b3e5fc"/>
      <path d="M0 25Q10 10 22 22Q30 6 42 20Q52 12 60 22Q72 4 84 20Q92 12 100 20V30H0Z" fill="#81c784"/><path d="M0 30Q20 22 40 30T80 29T100 30V34H0Z" fill="#66bb6a"/>
      <path d="M66 50Q64 34 78 32Q92 26 100 32V58Q86 62 74 58Q66 56 66 50Z" fill="#f2d98f"/><path d="M70 44Q80 38 90 42T100 40" fill="none" stroke="#e0bf6a" stroke-width=".8"/>
      <ellipse cx="50" cy="37" rx="22" ry="9" fill="#64b5f6" stroke="#4a8fc4" stroke-width=".8"/><ellipse cx="42" cy="34" rx="6" ry="1.6" fill="#bbdefb"/><ellipse cx="60" cy="38" rx="4" ry="1.2" fill="#bbdefb"/>
      ${Object.values(PLACES).map((pl) => { const a = loc(pl); return `<path d="M${HUB.x} ${HUB.y}Q${(HUB.x + a.x) / 2} ${(HUB.y + a.y) / 2 + 6} ${a.x} ${a.y}" fill="none" stroke="#e8d3a2" stroke-width="5" stroke-linecap="round"/>`; }).join("")}
      <circle cx="${HUB.x}" cy="${HUB.y}" r="4" fill="#e8d3a2"/></svg>`);
    [["pine", 4, 44], ["tree", 34, 92], ["daisies", 64, 94], ["tulips", 8, 92], ["tree", 94, 94], ["sheep", 6, 66], ["cactus", 97, 33]].forEach(([e, x, y]) => {
      root.insertAdjacentHTML("beforeend", `<span class="ow-deco" style="left:${x}%;top:${y}%">${PROP[e] || e}</span>`);
    });
    root.insertAdjacentHTML("beforeend", `<span class="ow-cloud" style="top:6%;animation-delay:-8s">☁️</span><span class="ow-cloud" style="top:13%;animation-delay:-30s;animation-duration:70s">☁️</span><span class="ow-sun">☀️</span>`);
    const p = load();
    Object.values(PLACES).forEach((pl) => {
      const st = pl.screens.flatMap((s) => s.blds).reduce((n, id) => n + starsFor(id, p), 0);
      const b = document.createElement("button"); b.className = `ow-loc ow-${pl.id}`;
      b.style.left = `${pl.map.x}%`; b.style.top = `${pl.map.y}%`;
      b.innerHTML = `<span class="mini">${pl.map.show.map((id) => svg(id)).join("")}</span><span class="ow-sign">${pl.ico} ${pl.name}${st ? ` <small>★${st}</small>` : ""}</span>`;
      b.setAttribute("aria-label", pl.name);
      b.addEventListener("click", (e) => {
        e.stopPropagation();
        if (busy) return;
        busy = true;
        C().say(pl.name.toLowerCase());
        b.classList.remove("hop"); void b.offsetWidth; b.classList.add("hop");
        const legs = [HUB, loc(pl)];
        const step = () => { const to = legs.shift(); if (!to) return enter(pl.id); walk(mp, to, placeMap, step); };
        if (Math.hypot(mp.x - loc(pl).x, mp.y - loc(pl).y) < 2) legs.shift();
        else if (Math.hypot(mp.x - HUB.x, mp.y - HUB.y) < 2) legs.shift();
        step();
      });
      root.appendChild(b);
    });
    let mp = from && PLACES[from] ? loc(PLACES[from]) : { ...HUB };
    const placeMap = (q) => { me.style.left = `${q.x}%`; me.style.top = `${q.y}%`; me.style.zIndex = 600; mp = { ...q }; };
    root.appendChild(makeMe(0.09));
    me.style.transitionDuration = "0ms"; placeMap(mp);
    root.onclick = (e) => { // tap the grass: wander a little (along the map)
      if (e.target.closest("button") || busy) return;
      const r = root.getBoundingClientRect();
      walk(mp, { x: Math.min(96, Math.max(4, ((e.clientX - r.left) / r.width) * 100)), y: Math.min(97, Math.max(36, ((e.clientY - r.top) / r.height) * 100)) }, placeMap);
    };
    setTimeout(() => C().say("Where do you want to go?"), 300);
  }
  function enter(id) {
    P = PLACES[id];
    const s = P.screens[P.exit.s];
    pos = { c: s.c, r: s.r, x: 9, y: 68 };
    const go = () => town({ arrive: "map" });
    if (window.Wipe) window.Wipe.run(go); else go();
  }
  function burst(el, emoji, n = 3) {
    for (let k = 0; k < n; k++) {
      const s = document.createElement("span"); s.className = "fo-burst"; s.textContent = emoji;
      s.style.setProperty("--dx", `${(k - (n - 1) / 2) * 60}%`); s.style.animationDelay = `${k * 0.08}s`;
      el.appendChild(s); setTimeout(() => s.remove(), 1400);
    }
  }
  const act = (el, ms = 700) => { el.classList.remove("act"); void el.offsetWidth; el.classList.add("act"); setTimeout(() => el.classList.remove("act"), ms); };

  // 🔤 A letter pal: tap for a joke, a pun or a hello. Still locked? A 🔒 in its bubble (beat its house to win it).
  function palEl(c, size) {
    const el = document.createElement("button"); el.className = "ex-pal"; el.setAttribute("aria-label", c.name);
    const m = window.Mascot.el(size, c.id); el.appendChild(m);
    let k = 0;
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      const line = c.jokes[k++ % c.jokes.length];
      C().say(line);
      bubble(el, (window.Mascot.isUnlocked(c.id) ? "" : "🔒 ") + line.split(/[!?]/)[0].toUpperCase() + "!");
      window.Mascot.mood(m, "cheer"); setTimeout(() => window.Mascot.mood(m, null), 1400);
      [660, 880].forEach((f, j) => C().sfx.tone(f, 0.08, "triangle", 0.08, j * 0.07));
    });
    return el;
  }

  const SFX = {
    whistle: () => { C().sfx.tone(1900, 0.18, "square", 0.04); C().sfx.tone(1700, 0.3, "square", 0.04, 0.22); },
    beam: () => [220, 330, 440, 660].forEach((f, j) => C().sfx.tone(f, 0.08, "sawtooth", 0.04, j * 0.05)),
    bongo: () => [200, 150, 200, 150, 240].forEach((f, j) => C().sfx.tone(f, 0.1, "sine", 0.2, j * 0.12)),
    slice: () => { C().sfx.tone(1400, 0.06, "sawtooth", 0.05); C().sfx.tone(900, 0.1, "sawtooth", 0.05, 0.05); },
    dingdong: () => { C().sfx.tone(660, 0.3, "sine", 0.12); C().sfx.tone(523, 0.45, "sine", 0.12, 0.3); },
  };
  // 🧑‍🤝‍🧑 One of our game characters, out and about in town
  function folkEl(id, z = 1) {
    const f = window.TownFolk.FOLK[id];
    const el = document.createElement("button"); el.className = `fo fo-${id}`; el.setAttribute("aria-label", id);
    if (z !== 1) el.style.setProperty("--fk", z);
    el.innerHTML = `<span class="fo-face"><span class="fo-in">${f.art()}</span></span>`;
    let k = 0;
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      if (id === "thief") return thiefRuns(el);
      if (hooks.folkTap.some((f) => f(P, id, el, hookApi()))) return; // (a quest, js/explore-quests.js)
      const n = k++;
      C().say(f.lines[n % f.lines.length]);
      bubble(el, f.bub[n % f.bub.length]);
      burst(el, f.burst);
      act(el, 900);
      (SFX[f.sfx] || (() => C().sfx.tone(520, 0.1, "triangle", 0.08)))();
    });
    return el;
  }
  function people(put, at) {
    (P.folks || []).forEach((d) => {
      const s = P.screens[d.s], el = folkEl(d.id, d.z);
      if (d.roofs) return ninja(el, d.s);
      if (d.hang) { el.classList.add("hang"); el.style.setProperty("--len", `${d.hang}vh`); put(el, at(d.s, d.x, d.y), zOf(s.r, 60)); return; }
      put(el, at(d.s, d.x, d.y));
      if (d.x2 != null) { // 🚶 on patrol, back and forth
        el.classList.add("patrol");
        el.style.setProperty("--a", worldLeft(at(d.s, d.x, 0))); el.style.setProperty("--b", worldLeft(at(d.s, d.x2, 0)));
        el.style.setProperty("--t", `${d.t}s`); el.style.setProperty("--f", d.x2 > d.x ? 1 : -1);
        el.style.animationDelay = `${-Math.random() * d.t}s`;
      }
    });
    hideThief();
  }
  // 🥷 The ninja hops from rooftop to rooftop (standing on the house signs) along the top row of its screen.
  function ninja(el, si) {
    el.classList.add("roof");
    el.style.zIndex = 450;
    world.appendChild(el);
    const roofs = P.screens[si].blds.filter((L) => housePos(L).y < 60);
    let k = 0;
    const hop = () => {
      const h = world.querySelector(`.ex-house[data-l="${roofs[k % roofs.length]}"] .ex-sign`);
      if (!h || !world.isConnected) return;
      const w = world.getBoundingClientRect(), r = h.getBoundingClientRect();
      el.style.left = `${((r.left + r.width / 2 - w.left) / w.width) * 100}%`;
      el.style.top = `${((r.top - w.top) / w.height) * 100}%`;
      if (k) act(el, 700);
      k++;
      later(hop, 2600 + Math.random() * 1500);
    };
    el.style.transition = "none";
    later(() => { hop(); later(() => { el.style.transition = ""; }, 50); }, 60);
  }
  // 🪙 The thief hides behind a house (any screen), peeking out. Tap him: EEK! and he runs off, to hide again later.
  function hideThief() {
    if (!world || !world.isConnected) return;
    const L = rnd(P.screens.flatMap((s) => s.blds)), h = housePos(L), side = Math.random() < 0.5 ? -1 : 1;
    const el = folkEl("thief");
    el.classList.add("hide"); el.style.setProperty("--dir", side);
    el.style.left = worldLeft({ ...h, x: h.x + side * houseHalf() * 0.72 }); el.style.top = worldTop({ ...h, y: h.y - 1 });
    el.style.zIndex = zOf(h.r, h.y) - 2;
    el.dataset.c = h.c; el.dataset.r = h.r; el.dataset.side = side; el.dataset.x = h.x;
    world.appendChild(el);
  }
  function thiefRuns(el) {
    if (el.classList.contains("run")) return;
    C().say(rnd(window.TownFolk.FOLK.thief.lines));
    bubble(el, "EEK!");
    [900, 700, 500].forEach((f, j) => C().sfx.tone(f, 0.07, "square", 0.05, j * 0.07));
    const side = +el.dataset.side, c = +el.dataset.c, r = +el.dataset.r;
    el.classList.remove("hide"); el.classList.add("run");
    el.style.setProperty("--f", side);
    el.style.zIndex = zOf(r, 99);
    el.style.top = worldTop({ r, y: 70 });
    el.style.left = worldLeft({ c, x: side > 0 ? 112 : -12 });
    burst(el, "💨", 2);
    later(() => el.remove(), 2000);
    later(hideThief, 9000);
  }

  // 🎒 Your item slots and 🌟 Super Stars found, at the top left
  function hud() {
    if (!root) return;
    root.querySelectorAll(".ex-hud").forEach((x) => x.remove());
    const h = document.createElement("div"); h.className = "ex-hud";
    const s = window.Items ? window.Items.slots() : [];
    h.innerHTML = `<span class="ex-bag">${[0, 1, 2].map((k) => `<i class="${s[k] ? "" : "e"}">${s[k] ? window.Items.ITEMS[s[k]].icon : ""}</i>`).join("")}</span>` +
      `<span class="ex-stars">🌟<b>${starsHere()}/${P.stars.length}</b></span>`;
    hooks.hud.forEach((f) => f(P, h, hookApi()));
    root.appendChild(h);
    watchSizes();
  }
  // The place's name fits between the HUD (which grows: babies, backpack, stickers) and the little map.
  // Both can change size a moment after they're drawn (the word pictures load), so it's measured again then.
  const sizes = window.ResizeObserver ? new ResizeObserver(() => fitTitle()) : null;
  function watchSizes() {
    if (sizes) { sizes.disconnect(); root.querySelectorAll(".ex-hud,.ex-map").forEach((e) => sizes.observe(e)); }
    fitTitle();
  }
  function fitTitle() {
    const t = root && root.querySelector(".ex-title.place"), h = root && root.querySelector(".ex-hud");
    if (!t || !h) return;
    const box = root.getBoundingClientRect(), m = root.querySelector(".ex-map");
    const left = h.getBoundingClientRect().right - box.left + 10;
    const right = m && m.offsetWidth ? box.right - m.getBoundingClientRect().left + 10 : 12;
    t.style.left = `${left}px`; t.style.right = `${right}px`;
    t.style.whiteSpace = "nowrap"; t.style.fontSize = "";
    const room = box.width - left - right;
    t.style.visibility = room < 90 ? "hidden" : ""; // (a phone: no room at all)
    if (t.scrollWidth > room && room > 0) t.style.fontSize = `${Math.max(12, Math.floor(parseFloat(getComputedStyle(t).fontSize) * room / t.scrollWidth))}px`;
  }
  window.addEventListener("resize", () => { if (root && !root.hidden) fitTitle(); });
  // Something flies from `from` up into the HUD
  function flyTo(from, emoji, sel) {
    const a = from.getBoundingClientRect(), t = root.querySelector(sel), b = t ? t.getBoundingClientRect() : { left: 80, top: 20, width: 0, height: 0 };
    const f = document.createElement("span"); f.className = "ex-fly"; f.textContent = emoji;
    f.style.left = `${a.left + a.width / 2}px`; f.style.top = `${a.top + a.height / 3}px`;
    root.appendChild(f);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 3);
    const an = f.animate([{ transform: "translate(-50%,-50%) scale(.4)" }, { transform: "translate(-50%,-180%) scale(2.2)", offset: 0.35 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.8)` }], { duration: 1300, easing: "ease-in-out", fill: "forwards" });
    an.onfinish = () => { f.remove(); hud(); };
  }

  const starsHere = () => { const f = loadList(STAR_KEY); return P.stars.filter((_, i) => f.includes(spotKey(i))).length; };
  function secrets(put, at) {
    const taken = loadList(LOOT_KEY), found = loadList(STAR_KEY);
    P.screens.forEach((s, i) => {
      // 🎁 the item spot
      if (P.loot[i]) {
        const [, x, y] = P.loot[i], k = 1.15;
        const lt = document.createElement("button"); lt.className = "ex-spot loot" + (taken.includes(spotKey(i)) ? "" : " ready"); lt.style.setProperty("--k", k);
        lt.innerHTML = `<span class="sp">${prop("powerup")}</span>`; lt.setAttribute("aria-label", "Power-up");
        lt.addEventListener("click", (ev) => { ev.stopPropagation(); lootTap(i, lt); });
        put(lt, at(i, x, y));
      }
      // 🌟 the hidden Super Star
      const d = P.stars[i];
      if (!d || P.questStars) return; // (questStars: this place's stars come from helping people, js/explore-quests.js)
      const st = document.createElement("button"); st.className = `ex-spot star ${P.id === "abc" ? `st${i}` : d.cls || ""}` + (found.includes(spotKey(i)) ? " found" : " ready"); st.style.setProperty("--k", d.s);
      st.innerHTML = `<span class="sp">${prop(d.p)}</span>`; st.setAttribute("aria-label", "Secret");
      st.addEventListener("click", (ev) => { ev.stopPropagation(); starTap(i, st); });
      put(st, at(i, d.x, d.y));
    });
  }
  function lootTap(i, el) {
    act(el, 600);
    const I = window.Items;
    if (!I || !I.on()) { C().sfx.tone(300, 0.1, "triangle", 0.08); return; }
    if (loadList(LOOT_KEY).includes(spotKey(i))) { bubble(el, "EMPTY!"); C().say("Empty! Play a challenge, then come back!"); C().sfx.tone(200, 0.12, "square", 0.05); return; }
    const id = rnd(LOOT_IDS);
    if (!I.give(id)) { bubble(el, "BAG FULL!"); C().say("Your bag is full! Play a game first!"); C().sfx.tone(200, 0.12, "square", 0.05); return; }
    C().storage.set(LOOT_KEY, [...loadList(LOOT_KEY), spotKey(i)]);
    el.classList.remove("ready");
    flyTo(el, I.ITEMS[id].icon, ".ex-bag");
    bubble(el, `${I.ITEMS[id].name}!`);
    C().say(`An item! ${I.ITEMS[id].say}`);
    [523, 659, 784, 1047].forEach((f, j) => C().sfx.tone(f, 0.1, "triangle", 0.09, j * 0.07));
  }
  function starTap(i, el) {
    const d = P.stars[i], found = loadList(STAR_KEY), key = spotKey(i);
    act(el, 600);
    if (found.includes(key)) { C().sfx.tone(300, 0.08, "triangle", 0.06); return; }
    if (d.taps) { // ✖️ dig, dig, dig!
      el.dataset.n = (+el.dataset.n || 0) + 1;
      burst(el, "🟫", 3);
      C().sfx.tone(160 + el.dataset.n * 60, 0.08, "square", 0.06);
      if (+el.dataset.n < d.taps) { bubble(el, "DIG!"); return; }
    }
    const got = [...found, key];
    C().storage.set(STAR_KEY, got);
    el.classList.remove("ready"); el.classList.add("found");
    bubble(el, d.word);
    flyTo(el, "🌟", ".ex-stars");
    const n = starsHere();
    C().say(`A Super Star! ${n}!`);
    [523, 659, 784, 1047, 1319, 1568].forEach((f, j) => C().sfx.tone(f, 0.12, "triangle", 0.1, j * 0.08));
    const r = el.getBoundingClientRect();
    if (C().confetti) C().confetti(root, r.left + r.width / 2, r.top, { count: 60 });
    later(() => starPrize(true), 1600);
  }
  // 🌟 A quest done on screen i: its Super Star is yours (false: you had it already)
  function awardStar(i, el) {
    const found = loadList(STAR_KEY), key = spotKey(i);
    if (found.includes(key)) return false;
    C().storage.set(STAR_KEY, [...found, key]);
    flyTo(el, "🌟", ".ex-stars");
    C().say(`A Super Star! ${starsHere()}!`);
    [523, 659, 784, 1047, 1319, 1568].forEach((f, j) => C().sfx.tone(f, 0.12, "triangle", 0.1, j * 0.08));
    const r = el.getBoundingClientRect();
    if (C().confetti) C().confetti(root, r.left + r.width / 2, r.top, { count: 60 });
    arrows();
    later(() => starPrize(true), 1800);
    return true;
  }
  const hasStar = (i) => loadList(STAR_KEY).includes(spotKey(i));
  // Quests finished before stars came from quests: their stars, quietly.
  const giveStar = (i) => { if (!hasStar(i)) C().storage.set(STAR_KEY, [...loadList(STAR_KEY), spotKey(i)]); };
  // 🏆 All of a place's Super Stars found: its character is yours (ABC Town: Super Star, 3 Letter Lake: Rainbow
  // Unicorn Ninja, Vocabulary Village: Sleepy Coffee). Also checked on arrival, for stars found before this existed.
  function starPrize(cheer) {
    if (!P.starChar || starsHere() < P.stars.length || !window.Mascot) return;
    const c = window.Mascot.unlock(P.starChar);
    if (c) { if (cheer) C().say(`All ${["", "one", "two", "three", "four", "five", "six"][P.stars.length] || P.stars.length} Super Stars!`); setTimeout(() => window.Mascot.celebrate([c]), cheer ? 1200 : 0); }
    else if (cheer) C().say(`You found all the Super Stars in ${P.name.toLowerCase()}!`);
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
    world.style.transform = `translate(${(-cam.c * 100) / P.cols}%, ${(-cam.r * 100) / P.rows}%)`;
    if (instant) { void world.offsetWidth; world.style.transition = ""; }
    arrows();
  }

  // Big nudging arrows at the edges that lead somewhere, labelled with the letters that way, and a little map.
  function arrows() {
    root.querySelectorAll(".ex-arrow,.ex-map").forEach((a) => a.remove());
    const range = (s) => s.label;
    if (atExit() && !screenAt(cam.c - 1, cam.r)) { // 🛣️ the main road out: back to the map
      const a = document.createElement("button"); a.className = "ex-arrow l ex-out";
      a.style.left = "4%"; a.style.top = "68%";
      a.innerHTML = `◀<small>🗺️ MAP</small>`; a.setAttribute("aria-label", "Back to the map");
      a.addEventListener("click", (e) => { e.stopPropagation(); if (!busy) toMap(); });
      root.appendChild(a);
    }
    [["r", 1, 0, "▶", 96, 68, 8, 68], ["l", -1, 0, "◀", 4, 68, 92, 68], ["d", 0, 1, "▼", 50, 94, 50, 26], ["u", 0, -1, "▲", 50, 17, 50, 97]].forEach(([k, dc, dr, ico, ax, ay, tx, ty]) => {
      const s = screenAt(cam.c + dc, cam.r + dr);
      if (!s) return;
      const a = document.createElement("button"); a.className = `ex-arrow ${k}`;
      a.style.left = `${ax}%`; a.style.top = `${ay}%`;
      a.innerHTML = k === "u" ? `${ico}<small>${range(s)}</small>` : k === "d" ? `<small>${range(s)}</small>${ico}` : `${ico}<small>${range(s)}</small>`;
      a.setAttribute("aria-label", `Go to ${range(s)}`);
      a.addEventListener("click", (e) => { e.stopPropagation(); if (!busy) goTo({ c: s.c, r: s.r, x: tx, y: ty }); });
      root.appendChild(a);
    });
    const m = document.createElement("div"); m.className = "ex-map";
    m.style.gridTemplateColumns = `repeat(${P.cols},1fr)`;
    P.screens.forEach((s) => {
      const b = document.createElement("button"); b.innerHTML = `${s.theme.ico}<small>${range(s)}</small>`;
      b.style.gridColumn = s.c + 1; b.style.gridRow = s.r + 1;
      if (s.c === cam.c && s.r === cam.r) b.className = "on";
      b.addEventListener("click", (e) => { e.stopPropagation(); if (busy) return; clearTimeout(walk.t); me.classList.remove("walk"); me.style.transitionDuration = "0ms"; placeTown({ c: s.c, r: s.r, x: 50, y: 70 }); cam = { c: s.c, r: s.r }; pan(); });
      m.appendChild(b);
    });
    hooks.map.forEach((f) => f(P, m, hookApi()));
    root.appendChild(m);
    watchSizes();
  }

  // 🌀 The CHALLENGE portal: a spiral swirling into a bright middle, light rays and stars pouring out of it.
  // (Only transforms and opacity move, each on its own layer, so it's easy on the iPad.)
  const SPIRAL = (() => {
    const at = (a, t) => { const r = 3 + 47 * Math.pow(t, 1.25), g = a + t * 4.4; return `${(50 + r * Math.cos(g)).toFixed(1)} ${(50 + r * Math.sin(g)).toFixed(1)}`; };
    const T = [...Array(41).keys()].map((k) => k / 40);
    const arm = (k, w, c) => { const a = (k * Math.PI) / 3; return `<path fill="${c}" d="M${T.map((t) => at(a, t)).join("L")}L${[...T].reverse().map((t) => at(a + w, t)).join("L")}Z"/>`; };
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map((k) => arm(k, 0.62, k % 2 ? "#40e0ff" : "#c04dff") + arm(k, 0.16, "#fff")).join("")}</svg>`;
  })();
  function addPortal(id, go) {
    const st = starsFor(id), portal = document.createElement("button");
    portal.className = "ex-portal"; portal.setAttribute("aria-label", "Challenge");
    portal.innerHTML = `<i class="po-rays"></i><i class="po-rays b"></i><i class="po-glow"></i><span class="po-hole"><i class="po-spin">${SPIRAL}</i><i class="po-core"></i></span>` +
      [...Array(8).keys()].map((k) => `<i class="po-bit" style="--a:${k * 45 + 12}deg;animation-delay:${-((k * 5) % 8) * 0.3}s"><b>${k % 2 ? "✦" : "★"}</b></i>`).join("") +
      `<span class="po-txt">CHALLENGE${st ? `<small>★${st}</small>` : ""}</span>`;
    portal.addEventListener("click", (e) => { e.stopPropagation(); go({ x: 50, y: 46 }, () => doors(id)); });
    root.appendChild(portal);
  }

  // ---------- 🏠 Inside a house ----------
  const ROOM_SPOTS = [[17, 62], [83, 62], [27, 92], [73, 92]];
  const ROOM_SPOTS6 = [[16, 62], [84, 62], [34, 76], [66, 76], [17, 96], [83, 96]];
  // Where n things stand on a room's floor, and how much to shrink them (`k`): up to 6 as before, then a grid of rows
  // across the floor (the portal sits at the top centre, so the grid starts at y 66).
  function roomSpots(n) {
    if (n <= 6) return { spots: ROOM_SPOTS6, k: 1 };
    const R = n <= 10 ? 2 : n <= 18 ? 3 : 4, Cn = Math.ceil(n / R), k = R === 2 ? 0.78 : R === 3 ? 0.58 : 0.44;
    const spots = [];
    for (let i = 0; i < n; i++) {
      const r = Math.floor(i / Cn), inRow = Math.min(Cn, n - r * Cn), c = i - r * Cn, px = Math.min(90 / Cn, 18);
      let x = 50 + (c - (inRow - 1) / 2) * px;
      if (r === R - 1) { // the bottom row leaves the middle clear: the door out is there
        const left = Math.ceil(inRow / 2), q = Math.min(px, 30 / Math.max(1, left - 1));
        x = c < left ? 36 - (left - 1 - c) * q : 64 + (c - left) * q;
      }
      spots.push([x, 66 + r * (32 / (R - 1))]);
    }
    return { spots, k };
  }
  function room(L, at) {
    if (BLDS[L].kind !== "letter") return room2(L, at);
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
    addPortal(L, go);
    // The door out at the bottom.
    const ex = document.createElement("button"); ex.className = "ex-exit"; ex.setAttribute("aria-label", "Go outside");
    ex.addEventListener("click", (e) => { e.stopPropagation(); go({ x: 50, y: 100 }, () => leave(L)); });
    root.appendChild(ex);
    root.insertAdjacentHTML("beforeend", `<span class="ex-mat">⬇️</span>`);
    // 🔤 Alphabet blocks on the floor (2026-12-15: the pictures moved to Phonics Farm, so ABC Town is about letter
    // names and order): the letter that comes BEFORE on the left, the one AFTER on the right (A has no before, Z no after).
    const AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", n = AZ.indexOf(L), nm = (x) => { const q = letterItem(x); return (q && q.say) || x; };
    [[AZ[n - 1], 17, "BEFORE", (x) => `${nm(x)}! ${nm(x)} comes before ${name}!`], [AZ[n + 1], 83, "AFTER", (x) => `${nm(x)}! ${nm(x)} comes after ${name}!`]].forEach(([g, x, tag, line]) => {
      if (!g) return;
      const y = 76, t = document.createElement("button"); t.className = "ex-thing ex-blk"; t.style.left = `${x}%`; t.style.top = `${y}%`; t.style.zIndex = y * 2;
      t.innerHTML = `<span class="em"><b>${g}</b><i>${g.toLowerCase()}</i></span><span class="wd">${tag === "BEFORE" ? "◀ " : ""}${tag}${tag === "AFTER" ? " ▶" : ""}</span>`;
      t.setAttribute("aria-label", `${g}, ${tag.toLowerCase()}`);
      t.addEventListener("click", (e) => {
        e.stopPropagation();
        C().say(line(g)); t.classList.remove("hop"); void t.offsetWidth; t.classList.add("hop");
        go({ x: x + (x < 50 ? 11 : -11), y: y - 2 });
      });
      root.appendChild(t);
    });
    root.appendChild(makeMe(0.15));
    // 🔤 the letter pal, if it's at home today (in the middle of the rug)
    const c = pal(L);
    if (c && palInside[L]) { const pe = palEl(c, Math.min(innerWidth, innerHeight) * 0.15); pe.style.left = "50%"; pe.style.top = "78%"; pe.style.zIndex = 156; root.appendChild(pe); }
    me.style.transitionDuration = "0ms"; place(rp); me.style.zIndex = Math.round(rp.y * 2);
    root.onclick = (e) => {
      if (e.target.closest("button")) return;
      const r = root.getBoundingClientRect();
      go({ x: Math.min(96, Math.max(4, ((e.clientX - r.left) / r.width) * 100)), y: Math.min(98, Math.max(46, ((e.clientY - r.top) / r.height) * 100)) });
    };
    if (!at) setTimeout(() => sayLetter(L), 200);
  }

  // 🏠 Inside a 3 Letter Lake or Vocabulary Village building: the same room, with the vowel (lake: a big googly "a",
  // and the house's own word) or the theme (village: its icon) against the wall, and its words on the floor
  // (lake: CVC words with that vowel and a picture; village: the theme's words), 6 picked each visit.
  function room2(id, at) {
    const b = BLDS[id];
    frame("", "#fff").addEventListener("click", () => leave(id));
    let rp = at || { x: 50, y: 94 };
    const place = (p) => { me.style.left = `${p.x}%`; me.style.top = `${p.y}%`; rp = { ...p }; };
    const go = (to, then) => walk(rp, to, place, then);
    root.insertAdjacentHTML("beforeend", `<div class="ex-wall" style="background-image:radial-gradient(${b.color}55 2px,transparent 3px);background-size:26px 26px;background-color:#fffdf5"></div><div class="ex-frame" style="left:28%">${svg(id)}</div>
      <div class="ex-floor"></div><div class="ex-rug" style="background:${b.color}aa"></div>
      <div class="ex-win" style="right:28%"><span>☁️</span></div>`);
    const wallLet = (html, x, line, tag, cls) => {
      const el = document.createElement("button"); el.className = `ex-let ${cls || ""}`; el.style.left = `${x}%`;
      el.innerHTML = `<span class="ey"><i></i><i></i></span><span class="gl" style="color:${b.color}">${html}</span><span class="tag">${tag}</span>`;
      el.setAttribute("aria-label", line);
      el.addEventListener("click", (e) => { e.stopPropagation(); C().say(line); el.classList.remove("hop"); void el.offsetWidth; el.classList.add("hop"); });
      root.appendChild(el);
    };
    if (b.kind === "vowel") {
      wallLet(b.vowel, 13, `${b.vowel === "a" ? "Ay" : b.vowel}! In the middle, like ${b.word}!`, `_${b.vowel}_`);
      wallLet(`${b.word[0]}<b style="color:#e53935">${b.word[1]}</b>${b.word[2]}`, 87, b.word, b.word.toUpperCase(), "wd");
    } else if (b.kind === "phonics") { // 🚜 the letter (tap: "B for bear!") and the building's word, its first letter red
      const k = b.letter === "X" ? b.word.indexOf("x") : 0;
      wallLet(`${b.letter}${b.letter.toLowerCase()}`, 13, b.say, "SOUND", "snd");
      wallLet(`${b.word.slice(0, k)}<b style="color:#e53935">${b.word[k]}</b>${b.word.slice(k + 1)}`, 87, b.say, b.word.toUpperCase(), "wd");
    } else if (b.kind === "sound") { // 🏜️ the special sound itself (sh, ee, a_e) and the house's word, its sound in red
      wallLet(b.sound.replace("_", "‿"), 13, b.say, b.sound.includes("_") ? "MAGIC E" : b.sound.toUpperCase(), "snd");
      wallLet(chunkHtml(b.word, b.sound).replace(/class="vw"/g, 'style="color:#e53935"'), 87, b.word, b.word.toUpperCase(), "wd");
    } else wallLet(b.ico, 13, b.say || b.name, b.short, "emo");
    addPortal(id, go);
    const ex = document.createElement("button"); ex.className = "ex-exit"; ex.setAttribute("aria-label", "Go outside");
    ex.addEventListener("click", (e) => { e.stopPropagation(); go({ x: 50, y: 100 }, () => leave(id)); });
    root.appendChild(ex);
    root.insertAdjacentHTML("beforeend", `<span class="ex-mat">⬇️</span>`);
    // Lake rooms show 6 random CVC words; village rooms show EVERY word of their group (in order), shrunk to fit.
    const all = b.kind === "words" || b.kind === "sound" || b.kind === "phonics", list = all ? roomWords(b) : C().shuffle(roomWords(b)).slice(0, 6);
    const lay = roomSpots(list.length);
    list.forEach((p, i) => {
      const [x, y] = lay.spots[i];
      const t = document.createElement("button"); t.className = "ex-thing" + (p.emoji ? "" : " nopic"); t.style.left = `${x}%`; t.style.top = `${y}%`; t.style.zIndex = Math.round(y * 2); t.style.setProperty("--k", lay.k);
      const fk = b.kind === "phonics" ? Math.max(0, p.word.toLowerCase().indexOf(b.letter.toLowerCase())) : 0;
      const w = b.kind === "vowel" ? `${p.word[0]}<b>${p.word[1]}</b>${p.word.slice(2)}` : b.kind === "phonics" ? `${p.word.slice(0, fk)}<b>${p.word[fk]}</b>${p.word.slice(fk + 1)}` : b.kind === "sound" ? chunkHtml(p.word, b.sound).replace(/ class="vw"/g, "") : p.word;
      t.innerHTML = `${p.emoji ? `<span class="em">${p.emoji}</span>` : ""}<span class="wd">${w}</span>`;
      t.setAttribute("aria-label", p.word);
      t.addEventListener("click", (e) => {
        e.stopPropagation();
        C().say(b.kind === "phonics" ? `${(letterItem(b.letter) || {}).say || b.letter} for ${p.word}!` : p.word); t.classList.remove("hop"); void t.offsetWidth; t.classList.add("hop");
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
    if (!at) setTimeout(() => sayBld(b), 200);
  }
  // The words shown in a lake / village room: { word, emoji }
  function roomWords(b) {
    const lists = window.WORD_LISTS || [];
    if (b.kind === "vowel") {
      const cvc = lists.find((l) => l.id === "cvc");
      return ((cvc && cvc.items) || []).filter((it) => it.emoji && it.text[1] === b.vowel).map((it) => ({ word: it.text, emoji: it.emoji }));
    }
    if (b.kind === "phonics") { // 🚜 every picture of that letter (the phonics pictures)
      const it = letterItem(b.letter);
      return ((it && it.pics) || []).map((p) => ({ word: p.word, emoji: p.emoji }));
    }
    if (b.kind === "sound") { // 🏜️ every word with that special sound (3 to 6 of them)
      const snd = lists.find((l) => l.id === "sounds");
      return ((snd && snd.items) || []).filter((it) => it.chunk === b.sound).map((it) => ({ word: it.text, emoji: it.emoji }));
    }
    return (b.all || b.words || []).map((w) => ({ word: w, emoji: (b.emoji || {})[w] || "" }));
  }

  // Out of the house: back in town, standing at its door.
  function leave(L) {
    P = placeOf(L);
    const h = housePos(L);
    pos = { ...h, y: h.y + 4 };
    town();
  }

  // 🌀 The CHALLENGE: 3 doors, each a level; a door opens once the one before has a star. Beat the last door
  // and the house's letter pal is yours (shown beside the doors: a 🔒 until then).
  function doors(L) {
    const b = BLDS[L], big = b.kind === "letter" ? `${L}${L.toLowerCase()}` : signOf(b);
    frame(`${b.kind === "letter" ? big : b.name} CHALLENGE`, "#2e7d32").addEventListener("click", () => room(L, { x: 50, y: 48 }));
    const box = document.createElement("div"); box.className = "ex-room";
    box.innerHTML = `<div class="ex-big${b.kind === "words" || b.kind === "phonics" ? " sm" : ""}" style="color:${b.color}">${big}</div><div class="ex-doors"></div>`;
    const p = load();
    for (let j = 0; j < LEVELS; j++) {
      const s = p[`${L}-${j}`] || 0, open = j === 0 || (p[`${L}-${j - 1}`] || 0) > 0;
      const d = document.createElement("button"); d.className = "ex-door"; d.disabled = !open;
      d.innerHTML = `${open ? j + 1 : "🔒"}<span class="ex-st">${"★".repeat(s)}</span>`;
      d.addEventListener("click", () => {
        C().storage.set(LOOT_KEY, []); // 🎁 trying a challenge fills the town's secret item spots again
        root.hidden = true;
        F().playLevel(levelAdv(L, j));
      });
      box.querySelector(".ex-doors").appendChild(d);
    }
    const c = palOf(L);
    if (c) {
      const won = window.Mascot.isUnlocked(c.id);
      const pr = document.createElement("div"); pr.className = "ex-prize" + (won ? " won" : "");
      pr.appendChild(window.Mascot.el(Math.min(innerWidth, innerHeight) * 0.13, c.id));
      pr.insertAdjacentHTML("beforeend", `<span>${won ? "✔" : "🔒"}</span>`);
      box.querySelector(".ex-doors").appendChild(pr);
    }
    root.appendChild(box);
    cheerPals(500);
  }

  // One challenge door's level (the settings frame.js plays it with).
  function levelAdv(L, j) {
    const b = BLDS[L];
    return { explore: true, island: `town-${L}`, level: j, bld: L, letter: b.letter, vowel: b.vowel, words: b.words, sound: b.sound, group: b.group, only: b.only, games: null, speed: 1 + j * 0.08 };
  }
  // ▶ NEXT LEVEL on the results screen: the building's next door, once this one has a star (else null).
  function nextOf(adv) {
    const L = adv.bld || adv.letter, j = adv.level + 1;
    if (!BLDS[L] || j >= LEVELS || !(load()[`${L}-${adv.level}`] > 0)) return null;
    return levelAdv(L, j);
  }

  function open(id) {
    catchUp();
    const L = id && String(id).startsWith("town-") && id.slice(5);
    if (!L || !Object.keys(palInside).length) rollPals(); // from the title menu: who's out by their door is new each visit
    if (L && BLDS[L]) { P = placeOf(L); const h = housePos(L); pos = { ...h, y: h.y + 4 }; doors(L); return; } // (back from a level: the challenge doors)
    overworld(lastPlace);
    cheerPals(900);
  }

  // js/explore-places.js adds 3 Letter Lake and Vocabulary Village with this.
  function addPlace(pl, blds) {
    Object.keys(blds).forEach((id) => { BLDS[id] = { ...blds[id], id, place: pl.id }; });
    PLACES[pl.id] = pl;
  }
  const H = { eye, eyes, door, star, shine, PROP };
  // 🧩 Hooks for add-ons (js/explore-quests.js): folkTap(P, id, el, api) → true if it handled the tap;
  // town(P, world, api) after a place is built; hud(P, hudEl, api) when the HUD is redrawn.
  const hooks = { folkTap: [], town: [], hud: [], map: [] };
  let townPut = null;
  const hookApi = () => ({ ...critterApi(), act, flyTo, hud, root, place: (el, s, x, y, z) => townPut && townPut(el, s, x, y, z), zOf,
    me: () => me, awardStar, hasStar, giveStar, goTo, housePos, houseHalf, cam: () => ({ ...cam }), busy: () => busy }); // (goTo etc.: 👶 Big & Little, js/explore-babies.js)
  window.Explore = { open, record, nextOf, addPlace, H, HOUSES, PLACES, BLDS, hooks, svg,
    _test: { enter, room, doors, overworld, travel, pickPlace: () => { busy = true; busEl(busX(), true); pickPlace(); }, goScreen: (c, r) => { cam = { c, r }; placeTown({ c, r, x: 50, y: 70 }); pan(true); } } }; // (for scripted tests)
})();
