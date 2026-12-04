// 🏡 VOCABULARY VILLAGE (2026-12-01, your design; the sight-word buildings moved to 🏙️ Sight City): one building per
// VOCAB topic (data/lists.js `vocab` groups: pets, farm, wild animals, food, home, family, classroom, clothes, body,
// weather, transport), each a picture of its topic with googly eyes. Inside, every word of the topic with its
// picture; its CHALLENGE plays that topic's picture words (adv.group → frame.js exploreHit). 3×2 screens; the
// buildings stand along the top of each screen and the bottom is free for animals and toys to tap, each saying a
// VOCAB word. Its 6 Super Stars have no prize character yet.
(function () {
  "use strict";
  const X = window.Explore;
  const K = window.Cast || {};
  const TF = window.TownFolk;
  if (!X) return;
  const { eyes, door, shine, star } = X.H;
  const emo = (e) => `<span class="emo">${e}</span>`;
  const blob = (cs, fill, sw = 5) => { const c = cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join(""); return `<g fill="${fill}" stroke="#333" stroke-width="${sw}">${c}</g><g fill="${fill}" stroke="none">${c}</g>`; };
  const list = (window.WORD_LISTS || []).find((l) => l.id === "vocab") || { items: [], groups: [] };

  // ---------- 🏠 One building per topic: the building IS its picture ----------
  const ART = {
    pets: ["#8d6e63", () => `
      <path d="M16 26Q0 38 6 72Q16 76 26 54Z" fill="#6d4c41"/><path d="M84 26Q100 38 94 72Q84 76 74 54Z" fill="#6d4c41"/>
      <ellipse cx="50" cy="56" rx="37" ry="41" fill="#d7a86e"/><ellipse cx="50" cy="78" rx="23" ry="19" fill="#f5deb3"/>
      <ellipse cx="50" cy="62" rx="8" ry="5" fill="#333"/>${shine(30, 30, 4, 8)}${eyes(36, 42, 8, 64, 42, 9)}${door(50, 97, 13, 16, "#6d4c41")}`],
    farm: ["#c62828", () => `
      <rect x="14" y="42" width="72" height="55" fill="#e53935"/><polygon points="6,46 50,8 94,46" fill="#c62828"/>
      <path d="M12 44L50 12L88 44" fill="none" stroke="#fff" stroke-width="3"/><path d="M14 56H86" stroke="#fff" stroke-width="3"/>
      ${eyes(40, 30, 6, 60, 30, 7)}${door(50, 97, 26, 32, "#8d1c1c")}<path d="M38 68L62 96M62 68L38 96" stroke="#fff" stroke-width="3"/>`],
    wild: ["#ef6c00", () => `
      <polygon points="${star(50, 52, 47, 36, 16)}" fill="#e65100"/><circle cx="28" cy="30" r="8" fill="#ffca28"/><circle cx="72" cy="30" r="8" fill="#ffca28"/>
      <circle cx="50" cy="56" r="30" fill="#ffca28"/><path d="M44 62H56L50 69Z" fill="#6d4c41"/><path d="M42 74Q50 80 58 74" fill="none"/>
      ${eyes(40, 48, 7, 60, 48, 8)}<path d="M30 97L34 82H66L70 97Z" fill="#ffca28"/>${door(50, 97, 12, 15, "#8d5524")}`],
    food: ["#ef6c00", () => `
      <path d="M10 46Q10 8 50 8Q90 8 90 46Z" fill="#f0a04b"/><g fill="#fff8e1" stroke="none"><ellipse cx="30" cy="22" rx="3" ry="1.6"/><ellipse cx="70" cy="20" rx="3" ry="1.6"/><ellipse cx="50" cy="14" rx="3" ry="1.6"/><ellipse cx="80" cy="34" rx="3" ry="1.6"/></g>
      <path d="M8 46Q14 54 20 46Q26 54 32 46Q38 54 44 46Q50 54 56 46Q62 54 68 46Q74 54 80 46Q86 54 92 46V52H8Z" fill="#7cb342"/>
      <rect x="8" y="54" width="84" height="15" rx="7" fill="#6d4c41"/><polygon points="12,54 88,54 82,62 66,58 50,64 34,58 18,62" fill="#ffd54f"/>
      <path d="M10 70H90V86Q90 97 80 97H20Q10 97 10 86Z" fill="#f0a04b"/>${eyes(38, 30, 7, 62, 30, 8)}${door(50, 97, 13, 19, "#a0522d")}`],
    home: ["#6d4c41", () => `
      <rect x="66" y="12" width="11" height="22" fill="#8d6e63"/><path d="M70 10Q66 2 72 -4M74 10Q78 2 74 -4" fill="none" stroke="#bdbdbd" stroke-width="2"/>
      <rect x="14" y="44" width="72" height="53" fill="#ffcc80"/><polygon points="6,48 50,10 94,48" fill="#5d4037"/>
      ${eyes(30, 62, 8, 70, 62, 9)}<path d="M44 34Q50 28 56 34Q50 42 44 34Z" fill="#e53935" stroke-width="1.5"/>${door(50, 97, 16, 24, "#6d4c41")}`],
    family: ["#d81b60", () => `
      <path d="M50 97Q6 66 6 38Q6 10 30 10Q44 10 50 28Q56 10 70 10Q94 10 94 38Q94 66 50 97Z" fill="#f06292"/>${shine(24, 28, 4, 9)}
      ${eyes(36, 40, 7, 64, 40, 8)}<path d="M40 54Q50 62 60 54" fill="none"/>${door(50, 90, 11, 15, "#ad1457")}`],
    class: ["#f9a825", () => `
      <rect x="30" y="0" width="40" height="15" rx="6" fill="#f48fb1"/><rect x="30" y="14" width="40" height="9" fill="#bdbdbd"/>
      <rect x="30" y="22" width="40" height="56" fill="#fdd835"/><path d="M43 22V78M57 22V78" fill="none" stroke="#f9a825" stroke-width="2"/>
      <polygon points="30,78 70,78 50,98" fill="#ffcc80"/><polygon points="45,92 55,92 50,98" fill="#333"/>
      ${eyes(41, 34, 6, 59, 34, 7)}${door(50, 77, 13, 20, "#f57f17")}`],
    clothes: ["#1e88e5", () => `
      <path d="M30 10L6 24L16 46L28 40V97H72V40L84 46L94 24L70 10Q62 22 50 22Q38 22 30 10Z" fill="#42a5f5"/>
      <path d="M30 10Q38 22 50 22Q62 22 70 10" fill="none" stroke="#1565c0" stroke-width="4"/><polygon points="${star(66, 66, 7, 3, 5)}" fill="#fdd835" stroke-width="1.5"/>
      ${eyes(40, 46, 7, 60, 46, 8)}${door(48, 97, 13, 21, "#1565c0")}`],
    body: ["#ff7043", () => `
      <g fill="#ffcc80"><rect x="18" y="22" width="14" height="44" rx="7"/><rect x="33" y="8" width="14" height="56" rx="7"/><rect x="48" y="4" width="14" height="60" rx="7"/><rect x="63" y="12" width="14" height="52" rx="7"/>
      <path d="M78 66Q98 42 92 36Q86 32 74 46Z"/></g><rect x="16" y="44" width="64" height="53" rx="16" fill="#ffcc80"/><path d="M28 50Q32 44 36 50M60 50Q64 44 68 50" fill="none" stroke="#e0a060" stroke-width="2"/>
      ${eyes(38, 62, 7, 58, 62, 8)}${door(48, 97, 13, 18, "#e65100")}`],
    weather: ["#039be5", () => `
      <path d="M8 97A42 42 0 0 1 92 97" fill="none" stroke="#e53935" stroke-width="7"/><path d="M15 97A35 35 0 0 1 85 97" fill="none" stroke="#fdd835" stroke-width="7"/>
      <path d="M22 97A28 28 0 0 1 78 97" fill="none" stroke="#43a047" stroke-width="7"/><path d="M29 97A21 21 0 0 1 71 97" fill="none" stroke="#1e88e5" stroke-width="7"/>
      <circle cx="78" cy="18" r="14" fill="#ffd54f"/><path d="M78 -2V2M96 18H92M91 5L88 8M65 5L68 8" stroke="#f9a825" stroke-width="2.5"/>
      ${blob([[26, 48, 17], [46, 38, 21], [66, 46, 17], [44, 56, 16]], "#eceff1")}${eyes(40, 44, 7, 58, 44, 8)}<path d="M42 56Q49 61 56 56" fill="none"/>
      <path d="M44 97Q44 86 50 86Q56 86 56 97Z" fill="#90a4ae"/>`],
    transport: ["#e53935", () => `
      <path d="M4 72Q4 56 16 54L28 30Q32 24 40 24H62Q70 24 74 32L86 54Q98 56 98 72V84H4Z" fill="#e53935"/><path d="M32 52L39 31H62L70 52Z" fill="#b3e5fc"/>
      ${eyes(46, 42, 6, 59, 42, 6.5)}<circle cx="12" cy="66" r="4" fill="#fff59d"/><circle cx="90" cy="66" r="4" fill="#fff59d"/><path d="M30 70Q50 78 70 70" fill="none" stroke="#b71c1c" stroke-width="3"/>
      <circle cx="24" cy="86" r="11" fill="#333"/><circle cx="24" cy="86" r="4" fill="#bdbdbd"/><circle cx="78" cy="86" r="11" fill="#333"/><circle cx="78" cy="86" r="4" fill="#bdbdbd"/>
      ${door(51, 84, 11, 15, "#b71c1c")}`],
  };
  const VB = {};
  list.groups.forEach((g) => {
    const a = ART[g.id]; if (!a) return;
    const items = list.items.filter((it) => it.group === g.id);
    const emoji = {}; items.forEach((it) => { emoji[it.text] = it.emoji; });
    const name = `${g.name} HOUSE`;
    VB[`vb-${g.id}`] = { kind: "words", group: g.id, all: items.map((it) => it.text), emoji, ico: g.ico, short: g.name, name, say: name.toLowerCase(),
      color: a[0], art: a[1], sign: `${g.ico} ${g.name}`, signCls: "sm" };
  });

  // ---------- 🌳 The ground: cottages and bunting at the back, a cobbled lane, a little duck pond on the first screen ----------
  const THEMES = [
    { name: "VILLAGE", ico: "🐶", grass: "#9ccc65", road: "#cfc6b8", edge: "#a99f90", path: "#efe2c8" },
    { name: "VILLAGE", ico: "🦁", grass: "#a5d66a", road: "#cfc6b8", edge: "#a99f90", path: "#efe2c8" },
    { name: "VILLAGE", ico: "🏠", grass: "#9fd466", road: "#cfc6b8", edge: "#a99f90", path: "#efe2c8" },
    { name: "VILLAGE", ico: "✏️", grass: "#a8d870", road: "#cfc6b8", edge: "#a99f90", path: "#efe2c8" },
    { name: "VILLAGE", ico: "☀️", grass: "#a2d36a", road: "#cfc6b8", edge: "#a99f90", path: "#efe2c8" },
    { name: "VILLAGE", ico: "🚗", grass: "#9ccc65", road: "#cfc6b8", edge: "#a99f90", path: "#efe2c8" },
  ];
  const flags = () => [...Array(20).keys()].map((k) => { const x = 2.5 + k * 5, u = (x % 50) / 50, y = 4 + 10 * u * (1 - u);
    return `<polygon points="${x - 1.8},${y} ${x + 1.8},${y} ${x},${y + 3.5}" fill="${["#e53935", "#fdd835", "#1e88e5", "#43a047", "#ab47bc"][k % 5]}"/>`; }).join("");
  const POND = `<ellipse cx="82" cy="88" rx="15" ry="7" fill="#7cb342"/><ellipse cx="82" cy="88" rx="13" ry="5.6" fill="#4fc3f7"/><path d="M74 87h4M84 90h4" stroke="#e1f5fe" stroke-width=".6"/>`;
  function ground(i, s) {
    const t = s.theme, r = s.r;
    const cottages = [...Array(7).keys()].map((k) => { const x = k * 15 - 2, c = ["#ffccbc", "#fff9c4", "#c8e6c9", "#bbdefb", "#e1bee7"][(k + i) % 5];
      return `<rect x="${x}" y="13" width="12" height="11" fill="${c}"/><polygon points="${x - 1},13 ${x + 6},6 ${x + 13},13" fill="${["#d84315", "#6d4c41", "#c62828"][(k + i) % 3]}"/><rect x="${x + 4.5}" y="17" width="3" height="7" fill="#8d6e63"/>`; }).join("");
    const cobbles = [...Array(34).keys()].map((k) => `<circle cx="${k * 3 + 1.5}" cy="${65 + (k % 3) * 2.5}" r=".7" fill="#b9af9f"/>`).join("");
    const fence = r ? "" : [...Array(25).keys()].map((k) => `<rect x="${k * 4 + 1}" y="25" width="1.2" height="4" fill="#fff"/>`).join("") + `<rect x="0" y="26" width="100" height=".8" fill="#fff"/>`;
    return `<svg class="ex-bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="100" fill="${t.grass}"/>
      <rect x="0" y="0" width="100" height="14" fill="#b3e5fc"/>${cottages}<rect x="0" y="24" width="100" height="2" fill="#7cb342"/>${fence}
      <path d="M0 3Q25 12 50 3T100 3" fill="none" stroke="#555" stroke-width=".4"/>${flags()}
      <rect x="46" y="${r ? 0 : 72}" width="8" height="${r ? 63 : 28}" fill="${t.path}"/>
      <rect x="0" y="95" width="100" height="5" fill="${t.path}"/>${i === 0 ? POND : ""}
      ${s.slots.map(([x]) => `<rect x="${x - 2.5}" y="48" width="5" height="16" fill="${t.path}"/>`).join("")}
      <rect x="0" y="63" width="100" height="9" fill="${t.road}"/><rect x="0" y="63" width="100" height=".9" fill="${t.edge}"/><rect x="0" y="71.1" width="100" height=".9" fill="${t.edge}"/>${cobbles}</svg>`;
  }

  // ---------- 🐄 Animals and toys: each says a VOCAB word ----------
  const ch = () => (TF ? TF.FOLK.chicken.art() : emo("🐔"));
  const CRITTERS = [
    // 🐶 🐮 pets and farm (top left)
    { s: 0, x: 8, y: 97, k: 1.1, art: emo("🐕"), words: [["dog", "🐶"]], lines: ["Woof woof! Dog!"], patrol: { x2: 28, t: 9 } },
    { s: 0, x: 26, y: 98, k: 0.9, art: emo("🐈"), words: [["cat", "🐱"]], lines: ["Meow! Cat!"], act: "spin" },
    { s: 0, x: 39, y: 97, k: 0.8, art: emo("🐹"), words: [["hamster", "🐹"]], act: "hop" },
    { s: 0, x: 66, y: 97, k: 1, art: emo("🐖"), words: [["pig", "🐷"]], lines: ["Oink oink! Pig!"], act: "hop" },
    { s: 0, x: 82, y: 86, k: 0.8, art: emo("🦆"), words: [["duck", "🦆"]], lines: ["Quack! Duck!"], act: "spin", still: true },
    { s: 0, x: 94, y: 99, k: 1.1, art: emo("🐄"), words: [["cow", "🐮"]], lines: ["Moo! Cow!"], act: "spin" },
    { s: 0, x: 22, y: 60, k: 1.1, art: ch(), words: [["hen", "🐔"]], lines: ["Cluck cluck! Hen!"], act: "hop" },
    { s: 0, x: 6, y: 70, k: 2, art: emo("🚜"), words: [["tractor", "🚜"]], lines: ["Brum brum! Tractor!"], patrol: { x2: 94, t: 20 }, flip: true },
    ...(K.parrot ? [{ s: 0, x: 92, y: 62, k: 1.4, art: K.parrot(), words: [["parrot", "🦜"]], lines: ["Squawk! Parrot!"], anim: "k-flap", ms: 1400 }] : []),
    // 🦁 🍎 wild animals and food (top middle)
    { s: 1, x: 10, y: 97, k: 1.2, art: emo("🦁"), words: [["lion", "🦁"]], lines: ["Roar! Lion!"], act: "hop" },
    { s: 1, x: 28, y: 98, k: 1.7, art: emo("🦒"), words: [["giraffe", "🦒"]], lines: ["Giraffe! Look at my long neck!"], act: "spin" },
    { s: 1, x: 6, y: 70, k: 1.7, art: emo("🐘"), words: [["elephant", "🐘"]], lines: ["Elephant! Toot toot!"], patrol: { x2: 94, t: 24 }, flip: true },
    { s: 1, x: 44, y: 98, k: 1.1, art: emo("🐊"), words: [["crocodile", "🐊"]], lines: ["Snap snap! Crocodile!"], act: "spin" },
    { s: 1, x: 60, y: 97, k: 1.1, art: emo("🐒"), words: [["monkey", "🐵"]], lines: ["Ooh ooh! Monkey!"], act: "hop" },
    { s: 1, x: 76, y: 98, k: 0.9, art: emo("🍌"), words: [["banana", "🍌"]], act: "spin" },
    { s: 1, x: 92, y: 98, k: 0.9, art: emo("🍕"), words: [["pizza", "🍕"]], lines: ["Pizza! Yum yum!"], act: "spin" },
    { s: 1, x: 92, y: 60, k: 1, art: emo("🍎"), words: [["apple", "🍎"]], act: "grow", still: true },
    // 🏠 👨‍👩‍👧 home and family (top right)
    { s: 2, x: 10, y: 97, k: 1, art: emo("👶"), words: [["baby", "👶"]], lines: ["Goo goo! Baby!"], act: "hop" },
    { s: 2, x: 26, y: 97, k: 1.1, art: emo("👵"), words: [["grandma", "👵"]], lines: ["Hello, dear! Grandma!"], act: "spin" },
    { s: 2, x: 6, y: 70, k: 1.1, art: emo("👴"), words: [["grandpa", "👴"]], lines: ["Grandpa! Out for a walk!"], patrol: { x2: 94, t: 30 } },
    ...(window.Toys ? [{ s: 2, x: 45, y: 98, k: 1.1, ...Toys.hat([["baby", "👶"], ["mum", "👩"], ["dad", "👨"], ["grandma", "👵"], ["grandpa", "👴"]]) }] : []),   // 🎩 who's in the family hat?
    { s: 2, x: 66, y: 98, k: 1.2, art: emo("🛋️"), words: [["sofa", "🛋️"]], act: "spin" },
    { s: 2, x: 80, y: 98, k: 1, art: emo("📺"), words: [["TV", "📺"]], act: "spin" },
    { s: 2, x: 94, y: 98, k: 0.9, art: emo("🔑"), words: [["key", "🔑"]], act: "spin" },
    // ✏️ 👕 classroom and clothes (bottom left)
    { s: 3, x: 10, y: 97, k: 1.2, art: emo("🧑‍🏫"), words: [["teacher", "🧑‍🏫"]], lines: ["Good morning, everyone!"], act: "hop" },
    { s: 3, x: 26, y: 98, k: 0.9, art: emo("📕"), words: [["book", "📕"]], act: "spin" },
    { s: 3, x: 38, y: 98, k: 0.9, art: emo("✏️"), words: [["pencil", "✏️"]], act: "spin" },
    { s: 3, x: 62, y: 98, k: 0.9, art: emo("🧦"), words: [["socks", "🧦"]], act: "spin" },
    { s: 3, x: 76, y: 98, k: 0.9, art: emo("👟"), words: [["shoes", "👟"]], act: "hop" },
    { s: 3, x: 90, y: 98, k: 0.9, art: emo("👒"), words: [["hat", "👒"]], act: "spin" },
    ...(K.ballerina ? [{ s: 3, x: 6, y: 70, k: 1.2, art: K.ballerina(), words: [["dress", "👗"]], lines: ["Twirl twirl! My dress!"], patrol: { x2: 94, t: 20 } }] : []),
    // 👀 ☀️ body and weather (bottom middle)
    ...(K.strong ? [{ s: 4, x: 10, y: 97, k: 1.5, art: K.strong(), words: [["hands", "✋"]], lines: ["Clap your hands!"], anim: "k-flex", ms: 1300 }] : []),
    { s: 4, x: 28, y: 98, k: 0.9, art: emo("👀"), words: [["eyes", "👀"], ["ears", "👂"], ["nose", "👃"], ["mouth", "👄"]], act: "spin" },
    { s: 4, x: 62, y: 98, k: 0.9, art: emo("☔"), words: [["rainy", "🌧️"]], lines: ["Rainy! Splish splash!"], act: "spin" },
    { s: 4, x: 76, y: 98, k: 0.9, art: emo("😎"), words: [["sunny", "☀️"]], lines: ["Sunny! Hot hot hot!"], act: "hop" },
    ...(K.snowman ? [{ s: 4, x: 92, y: 98, k: 1.4, art: K.snowman(), words: [["snowy", "❄️"]], lines: ["Snowy! Brrr!"] }] : []),
    ...(window.Toys ? [{ s: 4, x: 45, y: 98, k: 1.1, ...Toys.swap([["sunny", "☀️"], ["rainy", "🌧️"], ["snowy", "❄️"], ["windy", "🌬️"]]) }] : []),   // 🌤️ the weather changes
    { s: 4, x: 6, y: 70, k: 1, art: emo("🍃"), words: [["windy", "🌬️"]], lines: ["Whoosh! Windy!"], patrol: { x2: 94, t: 8 } },
    // 🚗 transport (bottom right)
    ...(K.kart ? [
      { s: 5, x: 6, y: 70, k: 1.3, art: K.kart("#e53935", "#ffcc80", `<path d="M36 32Q54 10 72 32Z" fill="#1e88e5"/>`), words: [["car", "🚗"]], lines: ["Beep beep! Car!"], patrol: { x2: 94, t: 8, delay: 0 } }] : []),
    ...(K.train ? [{ s: 5, x: 6, y: 70, k: 2.6, art: K.train(), words: [["train", "🚆"]], lines: ["Choo choo! Train!"], patrol: { x2: 94, t: 20, delay: 3 } }] : []),
    { s: 5, x: 50, y: 14, k: 1.3, nosh: true, art: emo("✈️"), words: [["plane", "✈️"]], lines: ["Zoom! Plane!"], act: "fly", auto: 12000, still: true },
    { s: 5, x: 10, y: 98, k: 1.1, art: emo("🚲"), words: [["bike", "🚲"]], lines: ["Ding ding! Bike!"], act: "hop" },
    { s: 5, x: 28, y: 98, k: 1.3, art: emo("🚚"), words: [["truck", "🚚"]], lines: ["Truck! Beep beep, backing up!"], act: "spin" },
    ...(window.Toys ? [{ s: 5, x: 47, y: 98, k: 1.1, ...Toys.light() }] : []),   // 🚦 stop / go
    { s: 5, x: 66, y: 98, k: 1.4, art: emo("🚌"), words: [["bus", "🚌"]], act: "hop" },
    { s: 5, x: 88, y: 98, k: 1.1, art: emo("⛵"), words: [["boat", "⛵"]], act: "spin" },
  ];

  X.addPlace({
    id: "vocab", name: "VOCABULARY VILLAGE", ico: "🏡", cols: 3, rows: 2,
    // (only 2 buildings a screen, off to the sides, so nothing sits under the ▲ ▼ arrows in the middle)
    screens: [
      { blds: ["vb-pets", "vb-farm"], slots: [[27, 52], [73, 52]], c: 0, r: 0, label: "🐶 🐮", theme: THEMES[0] },
      { blds: ["vb-wild", "vb-food"], slots: [[27, 52], [73, 52]], c: 1, r: 0, label: "🦁 🍎", theme: THEMES[1] },
      { blds: ["vb-home", "vb-family"], slots: [[27, 52], [73, 52]], c: 2, r: 0, label: "🏠 👨‍👩‍👧", theme: THEMES[2] },
      { blds: ["vb-class", "vb-clothes"], slots: [[27, 52], [73, 52]], c: 0, r: 1, label: "✏️ 👕", theme: THEMES[3] },
      { blds: ["vb-body", "vb-weather"], slots: [[27, 52], [73, 52]], c: 1, r: 1, label: "👀 ☀️", theme: THEMES[4] },
      { blds: ["vb-transport"], slots: [[73, 52]], c: 2, r: 1, label: "🚗", theme: THEMES[5] },
    ],
    ground,
    decor: [[["🌻", 4, 54, 0.8]], [["🌴", 4, 56, 1.2], ["🌴", 96, 56, 1.2]], [["🌷", 50, 54, 0.8]], [["🏫", 50, 52, 1]], [["🌈", 50, 50, 1]], [["🚦", 30, 56, 0.9], ["⛽", 10, 58, 1]]],
    loot: [["crate", 52, 86, 1], ["🧺", 50, 86, 1.1], ["📮", 50, 86, 1.1], ["🎒", 50, 86, 1], ["⛲", 46, 86, 1.4], ["🛢️", 48, 86, 1.1]],
    stars: [
      { p: "🪣", x: 30, y: 86, s: 0.9, word: "SPLASH!" },
      { p: "bush", x: 70, y: 84, s: 1, word: "RUSTLE!" },
      { p: "🎁", x: 12, y: 58, s: 0.9, word: "TA-DA!", taps: 2 },
      { p: "🗑️", x: 12, y: 58, s: 0.9, word: "PEEK!" },
      { p: "☂️", x: 44, y: 99, s: 0.9, word: "POP!" },
      { p: "📦", x: 46, y: 99, s: 1, word: "PEEK!" },
    ],
    folks: TF ? [{ id: "farmer", s: 0, x: 40, y: 60 }, { id: "delivery", s: 2, x: 50, y: 99 }, { id: "police", s: 5, x: 90, y: 70, x2: 12, t: 18 }] : [],
    critters: CRITTERS,
    starChar: "chickanana",
    exit: { s: 0 }, bus: { s: 0, x: 50, y: 62 },
    map: { x: 79, y: 72, show: ["vb-pets", "vb-farm", "vb-wild"] },
  }, VB);
})();
