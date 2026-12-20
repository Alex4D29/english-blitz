// 🎒 Backpack + people who want things (2026-12-20, your to-do list; grew out of the 🗺️ pirate's map quest of 2026-12-14).
// Pilot: 3 Letter Lake. Every picture word you make in a word machine goes into your BACKPACK (one of each; the 🎒
// in the HUD, with a count; tap it to look inside: each thing says its word). People around the lake want things,
// shown in a thought cloud that cycles through what they'd take. Tap them: they say what they want and your
// backpack opens. Give them something: ANY right kind of thing works (hungry: ham, corn, stew or a can), and they do
// something funny (the thin man gets fatter with each bite; hats pile up on the cold man's head; the droopy flower
// drinks and blooms). A wrong thing makes them cry, and it comes back into your backpack. A right thing is used up
// (make another in the machine). The first time you help someone they go on your 📒 "Friends I helped" page.
// The pirate is the old quest: he wants a map, keeps it, and digs up a treasure chest that stays.
// Saved per player: wwe.explore.pack = [[word, emoji]…]; wwe.explore.quests = { id: "ask" | "done" }.
// Funny stages (how fat, how many hats) start again each time you come back to the lake.
(function () {
  "use strict";
  const X = window.Explore;
  if (!X || !X.hooks) return;
  const C = () => window.Core;
  const KEY = "wwe.explore.quests", PACK = "wwe.explore.pack";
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

  // ---------- Who wants what ----------
  // place, folk (TownFolk id), at (where they stand), takes: words that are the right kind, pics: the thought cloud,
  // max: how many they'll take before they're done (a visit), keep: done for good (the pirate), lines.
  const QUESTS = [
    {
      id: "pirate-map", place: "lake", folk: "pirate", takes: ["map"], pics: ["🗺️"], machine: "a", flag: "🏴‍☠️", max: 1, keep: true,
      ask: "Arrr! I lost my treasure map! Can you make me a map? M. A. P. Map!",
      wait: "Arrr! Give me a map! M. A. P!",
      no: "No! I want a map! Arrr!",
      thanks: "My map! Thank you, matey! Now I can find my treasure! Arrr!",
      after: ["Arrr! Thank you for my map!", "Yo ho ho! Look at my treasure!"],
      chest: { s: 3, x: 74, y: 33 },
    },
    {
      id: "thin-food", place: "lake", folk: "thinman", at: { s: 1, x: 60, y: 40, z: 1.35 }, takes: ["ham", "cob", "pot", "can"], pics: ["🍖", "🌽", "🍲", "🥫"], max: 3,
      ask: "I'm so hungry! Can I have something to eat?",
      wait: "I'm still hungry! Something to eat, please!",
      no: "No! I can't eat that!",
      yum: ["Yum yum! Chomp chomp!", "Mmm! More, more!", "Chomp! Oh! I'm full! Burp!"],
      bub: ["YUM!", "MORE!", "BURP!"],
      after: ["I'm full! Thank you!", "Burp! Too much food!"],
    },
    {
      id: "cold-hat", place: "lake", folk: "coldman", at: { s: 0, x: 67, y: 34, z: 1.35 }, takes: ["hat", "cap"], pics: ["🎩", "🧢"], max: 3,
      ask: "Brrr! My head is so cold! Can I have a hat?",
      wait: "Brrr! My head is still cold! A hat, please!",
      no: "No! I want a hat!",
      yum: ["Ooh! A hat on my head!", "Another hat! Ha ha!", "Three hats! My head is nice and warm!"],
      bub: ["OOH!", "HA HA!", "WARM!"],
      after: ["My head is so warm! Thank you!", "Look at all my hats!"],
    },
    {
      id: "flower-drink", place: "lake", folk: "flower", at: { s: 2, x: 85, y: 57, z: 1.4 }, takes: ["cup", "mug", "sip"], pics: ["🥤", "☕", "🧃"], max: 3,
      ask: "I'm so thirsty! Can I have a drink?",
      wait: "I'm still thirsty! A drink, please!",
      no: "No! I want a drink!",
      yum: ["Slurp! Ahh!", "Slurp slurp! I feel better!", "Glug glug! Look at me! I'm a happy flower!"],
      bub: ["SLURP!", "SLURP!", "TA-DA!"],
      after: ["Thank you for my drink!", "I'm a happy flower!"],
    },
  ];
  const BLANKS = 3; // empty sticker spaces after the real ones: more friends to help one day

  const load = () => { const v = C().storage.get(KEY, {}); return v && typeof v === "object" ? v : {}; };
  const state = (q) => load()[q.id];
  const setState = (q, st) => { const v = load(); v[q.id] = st; C().storage.set(KEY, v); };
  const art = (id) => (TF.FOLK[id] ? TF.FOLK[id].art() : "");
  const red = (w) => { const u = String(w).toUpperCase(); return /^[A-Z][AEIOU][A-Z]$/.test(u) ? `${u[0]}<b class="vw">${u[1]}</b>${u[2]}` : u; };
  const UP = (w) => String(w).toUpperCase();
  let api = null; // the town's helpers (bubble, burst, hud…), from the last place built
  const stage = {}; // how far each helper got this visit
  const done = (q) => (q.keep ? state(q) === "done" : (stage[q.id] || 0) >= q.max);

  // ---------- 🎒 The backpack ----------
  const pack = () => { const v = C().storage.get(PACK, []); return Array.isArray(v) ? v.filter((x) => Array.isArray(x) && x[0]) : []; };
  const savePack = (v) => C().storage.set(PACK, v);
  const has = (w) => pack().some((x) => x[0] === w);
  function add(w, pic) { if (has(w)) return false; const v = pack(); v.push([w, pic]); savePack(v); return true; }
  function take(w) { savePack(pack().filter((x) => x[0] !== w)); }
  // An old save carrying the pirate's map from before the backpack: it goes in the backpack.
  (function migrate() { try { const v = load(); if (v["pirate-map"] === "got") { v["pirate-map"] = "ask"; C().storage.set(KEY, v); add("map", "🗺️"); } } catch (e) { /* storage not ready */ } })();

  function bagBtn() { return api && api.root ? api.root.querySelector(".bp-btn") : null; }
  function bump() { const b = bagBtn(); if (b) { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); } }

  // Something flies between two elements (from the backpack to someone, or back)
  function fly(pic, from, to, done2) {
    const a = api, s = from.getBoundingClientRect(), t = to.getBoundingClientRect();
    const f = document.createElement("span"); f.className = "ex-fly"; f.textContent = pic;
    f.style.left = `${s.left + s.width / 2}px`; f.style.top = `${s.top + s.height / 2}px`;
    a.root.appendChild(f);
    const dx = t.left + t.width / 2 - (s.left + s.width / 2), dy = t.top + t.height * 0.45 - (s.top + s.height / 2);
    f.animate([{ transform: "translate(-50%,-50%) scale(1)" }, { transform: `translate(calc(-50% + ${dx / 2}px), calc(-50% + ${dy / 2 - 110}px)) scale(2.2)`, offset: 0.5 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.9)` }], { duration: 900, easing: "ease-in-out", fill: "forwards" }).onfinish = () => { f.remove(); if (done2) done2(); };
  }

  // Open the backpack. With `q`: someone wants something, so tapping a thing gives it to them.
  function openPack(q, el) {
    const root = document.getElementById("explore");
    if (!root || root.querySelector(".bp")) return;
    const items = pack();
    const box = document.createElement("div"); box.className = "bp" + (q ? " give" : "");
    box.innerHTML = `<div class="bp-page">
      ${q ? `<div class="bp-who"><span class="bp-face">${art(q.folk)}</span><span class="bp-wants">${q.pics.map((p) => `<i>${p}</i>`).join("")}<b>?</b></span></div>` : ""}
      <div class="bp-head">🎒</div>
      ${items.length ? `<div class="bp-grid">${items.map(([w, p]) => `<button class="bp-it" data-w="${w}"><span class="bp-pic">${p}</span><span class="bp-word">${red(w)}</span></button>`).join("")}</div>` :
        `<div class="bp-empty"><span>🎒</span><span class="bp-hint">🎰 ➜ 🍖 🎩 🥤</span></div>`}
      <button class="qx-x" aria-label="close">✕</button></div>`;
    box.addEventListener("click", (e) => { e.stopPropagation(); if (e.target === box || e.target.closest(".qx-x")) box.remove(); });
    box.querySelectorAll(".bp-it").forEach((b) => b.addEventListener("click", () => {
      const w = b.dataset.w, p = items.find((x) => x[0] === w)[1];
      if (!q) { C().say(w); b.classList.remove("hop"); void b.offsetWidth; b.classList.add("hop"); return; }
      box.remove();
      give(q, el, w, p);
    }));
    root.appendChild(box);
    if (!items.length) C().say(q ? "Your backpack is empty! Make something in a word machine!" : "Your backpack is empty! Make things in the word machines!");
    else if (!q) C().say("My backpack!");
  }

  // ---------- In town ----------
  function think(el, q) {
    el.querySelectorAll(":scope > .qx-think").forEach((t) => t.remove());
    clearInterval(el._qcyc);
    if (done(q)) return;
    const t = document.createElement("span"); t.className = "qx-think";
    t.innerHTML = `<i class="d1"></i><i class="d2"></i><span class="qx-pic">${q.pics[0]}</span><b>?</b>`;
    el.appendChild(t);
    if (q.pics.length > 1) { // show every kind of thing they'd take, one after another
      let k = 0;
      el._qcyc = setInterval(() => { if (!t.isConnected) return clearInterval(el._qcyc); t.querySelector(".qx-pic").textContent = q.pics[++k % q.pics.length]; }, 1300);
    }
  }
  function flagMachine(world, q) {
    if (!q.machine) return;
    world.querySelectorAll(`.dm-${q.machine} .qx-flag`).forEach((f) => f.remove());
    if (state(q) !== "ask" || q.takes.some(has)) return;
    const m = world.querySelector(`.dm-${q.machine}`);
    if (m) { const f = document.createElement("span"); f.className = "qx-flag"; f.textContent = q.flag; m.appendChild(f); }
  }
  // How each helper looks after `n` right things
  function look(el, q, n) {
    el.dataset.st = n;
    if (q.folk === "coldman") {
      let hats = el.querySelector(".bp-hats");
      if (!hats) { hats = document.createElement("span"); hats.className = "bp-hats"; el.querySelector(".fo-face").appendChild(hats); }
      hats.innerHTML = (el._hats || []).map((p, k) => `<i style="--k:${k}">${p}</i>`).join("");
    }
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

  // The new folk stand in the lake (the pirate is already in PLACES.lake.folks)
  QUESTS.forEach((q) => { const P = X.PLACES[q.place]; if (q.at && P && !(P.folks || []).some((f) => f.id === q.folk)) (P.folks = P.folks || []).push({ id: q.folk, ...q.at }); });

  X.hooks.town.push((P, world, a) => {
    api = a;
    QUESTS.filter((q) => q.place === P.id).forEach((q) => {
      const el = world.querySelector(`.fo-${q.folk}`);
      if (!el) return;
      if (!q.keep) { stage[q.id] = 0; el._hats = []; }
      el.classList.add("bp-folk");
      look(el, q, q.keep ? 0 : stage[q.id]);
      think(el, q);
      flagMachine(world, q);
      if (q.keep && state(q) === "done") { el.classList.add("qx-happy"); el.insertAdjacentHTML("beforeend", `<span class="qx-hold">${q.pics[0]}</span>`); chest(q).classList.add("qx-stay"); }
    });
  });

  // 🎒 The backpack button and the sticker book, in the HUD
  X.hooks.hud.push((P, h, a) => {
    api = a;
    const b = document.createElement("button"); b.className = "bp-btn"; b.setAttribute("aria-label", "backpack");
    const n = pack().length;
    b.innerHTML = `🎒${n ? `<b>${n}</b>` : ""}`;
    b.addEventListener("click", (e) => { e.stopPropagation(); openPack(); });
    h.appendChild(b);
    if (QUESTS.some((q) => state(q) === "done")) {
      const k = document.createElement("button"); k.className = "qx-book"; k.setAttribute("aria-label", "Friends I helped"); k.textContent = "📒";
      k.addEventListener("click", (e) => { e.stopPropagation(); book(); });
      h.appendChild(k);
    }
  });

  X.hooks.folkTap.push((P, id, el, a) => {
    api = a;
    const q = QUESTS.find((x) => x.place === P.id && x.folk === id);
    if (!q) return false;
    if (done(q)) {
      const n = (el._qn = (el._qn || 0) + 1);
      C().say(q.after[n % q.after.length]); a.bubble(el, q.keep ? "ARRR!" : "THANK YOU!"); a.burst(el, q.keep ? "🪙" : "❤️"); a.act(el, 900);
      return true;
    }
    const first = q.keep ? state(q) !== "ask" : !el._asked;
    C().say(first ? q.ask : q.wait);
    a.bubble(el, `${q.pics[0]}?`);
    a.act(el, 700);
    [520, 390].forEach((f, j) => C().sfx.tone(f, 0.12, "triangle", 0.08, j * 0.12));
    el._asked = true;
    if (q.keep && state(q) !== "ask") { setState(q, "ask"); flagMachine(el.parentElement, q); }
    setTimeout(() => { if (el.isConnected) openPack(q, el); }, 900);
    return true;
  });

  // 🎁 Give a thing: it flies from the backpack to them. The right kind: they love it. The wrong kind: tears, and it comes back.
  function give(q, el, w, pic) {
    const a = api, from = bagBtn() || el;
    const right = q.takes.includes(w);
    if (right) take(w);
    a.hud();
    fly(pic, bagBtn() || from, el, () => {
      if (!el.isConnected) return;
      el.querySelectorAll(":scope > .qx-think").forEach((t) => t.remove());
      if (!right) return nope(q, el, w, pic);
      if (q.keep) return pirate(q, el);
      const n = (stage[q.id] = (stage[q.id] || 0) + 1);
      if (q.folk === "coldman") el._hats.push(pic);
      look(el, q, n);
      el.classList.remove("bp-yum"); void el.offsetWidth; el.classList.add("bp-yum");
      C().say(`${UP(w) === "SIP" ? "Juice" : w}! ${q.yum[n - 1]}`);
      a.bubble(el, q.bub[n - 1]);
      if (q.folk === "thinman") { a.burst(el, n >= q.max ? "💨" : "😋", 3); [300, 240].forEach((f, j) => C().sfx.tone(f, 0.08, "square", 0.06, j * 0.14)); }
      else if (q.folk === "coldman") { a.burst(el, n >= q.max ? "🔥" : "✨", 3); C().sfx.sweep(300, 900, 0.25, "triangle", 0.06); }
      else { a.burst(el, n >= q.max ? "🌸" : "💧", n >= q.max ? 5 : 3); C().sfx.sweep(700, 250, 0.3, "sine", 0.08); }
      if (n >= q.max) {
        setTimeout(() => { C().sfx.fanfare(); if (el.isConnected) a.burst(el, "❤️", 4); }, 900);
        if (state(q) !== "done") { setState(q, "done"); setTimeout(() => { if (el.isConnected) book(q); }, 4200); }
        a.hud();
      } else setTimeout(() => { if (el.isConnected) think(el, q); }, 1500);
    });
  }
  function nope(q, el, w, pic) {
    const a = api;
    el.classList.remove("bp-cry"); void el.offsetWidth; el.classList.add("bp-cry");
    C().say(`${w}? ${q.no}`);
    a.bubble(el, `${UP(w)}? NO!`);
    a.burst(el, "💧", 3);
    [400, 330, 260].forEach((f, j) => C().sfx.tone(f, 0.16, "sawtooth", 0.05, j * 0.18));
    setTimeout(() => {
      if (!el.isConnected) return;
      el.classList.remove("bp-cry");
      add(w, pic);
      const b = bagBtn();
      if (b) fly(pic, el, b, () => { a.hud(); bump(); }); else a.hud();
      think(el, q);
    }, 1800);
  }
  // 🏴‍☠️ The pirate keeps his map; the treasure comes up out of the ground.
  function pirate(q, el) {
    const a = api;
    setState(q, "done");
    el.classList.add("qx-happy"); el.insertAdjacentHTML("beforeend", `<span class="qx-hold">${q.pics[0]}</span>`);
    C().say(q.thanks); C().sfx.fanfare();
    a.bubble(el, "THANK YOU!"); a.burst(el, "❤️", 4); a.act(el, 900);
    a.hud();
    setTimeout(() => { if (!el.isConnected) return; a.burst(el, "💥", 3); C().sfx.sweep(200, 700, 0.4, "square", 0.05); chest(q).classList.add("qx-up"); }, 2600);
    setTimeout(() => { if (el.isConnected) book(q); }, 5200);
  }

  // ---------- 📒 Friends I helped ----------
  function book(fresh) {
    const root = document.getElementById("explore");
    if (!root || root.querySelector(".qx-bk")) return;
    const got = QUESTS.filter((q) => state(q) === "done");
    const box = document.createElement("div"); box.className = "qx-bk";
    box.innerHTML = `<div class="qx-page"><div class="qx-head">📒 FRIENDS I HELPED</div><div class="qx-grid">${QUESTS.map((q) => got.includes(q) ?
      `<button class="qx-st${fresh === q ? " slap" : ""}" data-q="${q.id}"><span class="qx-face">${art(q.folk)}</span><span class="qx-gift">${q.pics[0]}</span></button>` :
      `<span class="qx-st empty">?</span>`).join("")}${"<span class='qx-st empty'>?</span>".repeat(BLANKS)}</div>
      <button class="qx-x" aria-label="close">✕</button></div>`;
    box.addEventListener("click", (e) => { e.stopPropagation(); if (e.target === box || e.target.closest(".qx-x")) box.remove(); });
    box.querySelectorAll("button.qx-st").forEach((b) => b.addEventListener("click", () => {
      const q = QUESTS.find((x) => x.id === b.dataset.q);
      C().say(q.after[0]); b.classList.remove("hop"); void b.offsetWidth; b.classList.add("hop");
    }));
    root.appendChild(box);
    if (fresh) { C().sfx.tone(160, 0.12, "square", 0.08, 0.35); setTimeout(() => C().say("A new sticker! Friends I helped!"), 900); }
    else C().say("Friends I helped!");
  }

  // ---------- For the word machines (js/explore-dials.js) ----------
  // wanted(machineId) → words someone asked for that you haven't got yet (the machine flags them).
  // put(word, pic, el) → you made a picture word: into the backpack (a 🎒 tag pops on the machine's plate).
  const wanted = (mid) => QUESTS.filter((q) => q.machine === mid && state(q) === "ask" && !q.takes.some(has));
  function put(w, pic, el) {
    const fresh = add(w, pic);
    if (fresh && el) {
      const tag = document.createElement("span"); tag.className = "bp-tag"; tag.textContent = "🎒";
      el.appendChild(tag);
      [880, 1320].forEach((f, j) => C().sfx.tone(f, 0.06, "triangle", 0.06, 0.5 + j * 0.07));
      const q = QUESTS.find((x) => x.takes.includes(w) && !done(x) && (x.keep ? state(x) === "ask" : true));
      if (q && q.keep) setTimeout(() => C().say(`The ${q.folk} needs a ${w}! It's in your backpack! Take it to him!`), 1100);
    }
    if (api) api.hud();
    return fresh;
  }
  window.ExploreQuests = { QUESTS, wanted: (mid) => wanted(mid).map((q) => ({ word: q.takes[0], flag: q.flag, folk: q.folk })), made: () => false, book, reset: () => { C().storage.set(KEY, {}); C().storage.set(PACK, []); } };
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
#explore .qx-hold{position:absolute;right:-12%;top:52%;font-size:calc(min(8.5vw,12vh) * .36);line-height:1;transform:rotate(-12deg);pointer-events:none;animation:qxBob 1.1s ease-in-out infinite alternate}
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
#explore .qx-grid{display:flex;flex-wrap:wrap;justify-content:center;gap:min(2.4vw,22px)}
#explore .qx-st{position:relative;box-sizing:border-box;flex:0 0 auto;width:min(18vw,24vh,170px);height:min(18vw,24vh,170px);border-radius:50%;border:5px solid #333;background:#fff;padding:min(1.2vw,12px);box-shadow:0 5px 0 rgba(0,0,0,.2);font-family:inherit;cursor:pointer}
#explore .qx-st .qx-face{display:block;width:100%;height:100%}
#explore .qx-st .qx-face svg{width:100%;height:100%;display:block}
#explore .qx-st .qx-gift{position:absolute;right:-4%;bottom:-2%;font-size:min(7vw,9vh,60px);line-height:1}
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
/* 😢 the wrong thing */
#explore .bp-folk.bp-cry .fo-in{animation:bpNo .45s ease-in-out 3}
@keyframes bpNo{25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}
`;
  document.head.appendChild(css);
})();
