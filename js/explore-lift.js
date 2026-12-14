// 🛗 The Silly Lift in Sight City (2026-12-14, your pick of three ideas): a tall googly-eyed building with a glass
// lift on every city screen. Open it: the building is cut away (floors stacked up, the lift shaft on the left),
// and the lift operator (a bellhop monster in a red cap) says a sight word. The button panel has 3 words: the
// right one and two look-alikes (said / sad / saw). Press the right one: DING, the lift goes up a floor and the
// doors open on a silly room (a gorilla in the bath, a disco robot…), which is said ("A gorilla in the bath!").
// A wrong button buzzes and greys out; the word is said again. 6 floors, then the roof: a ROOFTOP PARTY.
// GO DOWN rides back down for another go, with new words and new rooms.
// Words: that screen's two buildings' words (js/explore-places.js VV_BLDS). Distractors: look-alikes from the
// sight-word list (`tricky` pairs first, then the same first letter / length / shared letters).
// Rooms are drawn from SCENES, unseen ones first; the shelf collects every room you've found (shared by all
// the lifts) and counts the parties. Saved per player: wwe.explore.lifts = { seen: [scene ids], parties: n }.
(function () {
  "use strict";
  const X = window.Explore;
  if (!X || !X.PLACES.city) return;
  const C = () => window.Core;
  const KEY = "wwe.explore.lifts";
  const H = X.H;
  const FLOORS = 6;
  const hfw = ((window.WORD_LISTS || []).find((l) => l.id === "hfw") || { items: [] }).items;

  // One lift a screen, with that screen's buildings' words
  const LIFTS = [
    { id: "lift-0", s: 0, x: 56, y: 50, blds: ["vv-numbers", "vv-colours"], color: "#ef5350" },
    { id: "lift-1", s: 1, x: 38, y: 46, blds: ["vv-actions", "vv-things"], color: "#42a5f5" },
    { id: "lift-2", s: 2, x: 38, y: 46, blds: ["vv-people", "vv-describe"], color: "#ab47bc" },
    { id: "lift-3", s: 3, x: 38, y: 46, blds: ["vv-questions", "vv-where"], color: "#26a69a" },
  ];
  // The silly rooms: [id, who, what, wallpaper, what's said]
  const SCENES = [
    ["bath", "🦍", "🛁", "#b3e5fc", "A gorilla in the bath!"], ["disco", "🤖", "🪩", "#4a148c", "A robot disco!"],
    ["cake", "🦖", "🎂", "#fff9c4", "A dinosaur birthday!"], ["piano", "🐙", "🎹", "#e1bee7", "An octopus playing the piano!"],
    ["skate", "🐄", "🛹", "#c8e6c9", "A cow on a skateboard!"], ["ballet", "🐘", "🩰", "#f8bbd0", "An elephant doing ballet!"],
    ["king", "🐸", "👑", "#ffe082", "A frog king!"], ["sleep", "🐻", "🛏️", "#283593", "A bear fast asleep! Shh!"],
    ["guitar", "🐶", "🎸", "#ffccbc", "A dog playing the guitar!"], ["sing", "👻", "🎤", "#cfd8dc", "A ghost singing!"],
    ["sushi", "🐱", "🍣", "#ffe0b2", "A cat eating sushi!"], ["spaghetti", "🐷", "🍝", "#fff3e0", "A pig eating spaghetti!"],
    ["football", "🦆", "⚽", "#dcedc8", "A duck playing football!"], ["dentist", "🐊", "🦷", "#e0f7fa", "A crocodile at the dentist!"],
    ["rocket", "🐔", "🚀", "#1a237e", "A chicken in a rocket!"], ["cupcake", "🦄", "🧁", "#fce4ec", "A unicorn baking cupcakes!"],
    ["paint", "🐒", "🎨", "#fff8e1", "A monkey painting!"], ["drum", "🦁", "🥁", "#ffcc80", "A lion playing the drums!"],
    ["pool", "🦈", "🛟", "#81d4fa", "A shark in a swimming ring!"], ["snow", "🐧", "⛷️", "#e3f2fd", "A penguin skiing!"],
    ["read", "🦉", "📚", "#d7ccc8", "An owl reading books!"], ["magic", "🐰", "🎩", "#311b92", "A rabbit doing magic!"],
    ["yoga", "🦒", "🧘", "#e8f5e9", "A giraffe doing yoga!"], ["pizza", "👽", "🍕", "#b2dfdb", "An alien eating pizza!"],
  ];

  const load = () => { const v = C().storage.get(KEY, {}); return v && typeof v === "object" ? { seen: v.seen || [], parties: v.parties || 0 } : { seen: [], parties: 0 }; };
  const save = (v) => C().storage.set(KEY, v);
  const shuffle = (a) => { a = [...a]; for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
  const wordsOf = (L) => [...new Set(L.blds.flatMap((b) => (X.BLDS[b] && X.BLDS[b].words) || []))].filter((w) => !/\s/.test(w));

  // Look-alikes for a word: tricky pairs first, then the closest-looking sight words
  function lookalikes(w, pool) {
    const item = hfw.find((it) => it.text === w) || {};
    const tricky = (item.tricky || []).filter((t) => t !== w);
    const score = (o) => {
      let s = 0;
      if (o[0] === w[0]) s += 3;
      if (o.length === w.length) s += 2;
      if (o.slice(-1) === w.slice(-1)) s += 1;
      s += [...new Set(o)].filter((c) => w.includes(c)).length;
      return s - Math.abs(o.length - w.length) + Math.random() * 1.5;
    };
    const all = [...new Set([...pool, ...hfw.map((it) => it.text)])].filter((o) => o !== w && !/\s/.test(o) && !tricky.includes(o));
    const close = all.sort((a, b) => score(b) - score(a)).slice(0, 5);
    return [...shuffle(tricky), ...shuffle(close)].slice(0, 2);
  }

  // The lift operator: a round orange bellhop monster in a red pillbox cap
  const BELLHOP = `<svg viewBox="0 0 100 110" aria-hidden="true"><g stroke="#333" stroke-width="3" stroke-linejoin="round">
    <rect x="24" y="66" width="52" height="40" rx="14" fill="#c62828"/><path d="M50 68V104" stroke="#ffca28" stroke-width="3" stroke-dasharray="2 7"/>
    <circle cx="50" cy="50" r="30" fill="#ffb74d"/><rect x="34" y="8" width="32" height="16" rx="4" fill="#e53935"/><rect x="34" y="20" width="32" height="5" fill="#ffca28"/>
    ${H.eyes(39, 44, 9, 62, 44, 10)}<path d="M36 60Q50 76 64 60Z" fill="#7a1a2a"/><path d="M44 66Q50 71 56 66" fill="#ef9a9a" stroke="none"/>
    <circle cx="28" cy="58" r="4" fill="#ff8a80" stroke="none"/><circle cx="72" cy="58" r="4" fill="#ff8a80" stroke="none"/></g></svg>`;

  // The building standing in the city (what you tap): tall, a glass lift on its side, googly eyes on the roof
  const mini = (L) => `<svg viewBox="0 -12 100 112" aria-hidden="true"><g stroke="#333" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
    <rect x="30" y="6" width="50" height="92" rx="3" fill="${L.color}"/>${H.eyes(44, 0, 8, 66, 0, 9)}
    ${[18, 34, 50, 66].map((y) => [40, 60].map((x) => `<rect x="${x - 6}" y="${y}" width="12" height="10" rx="2" fill="${(x + y) % 3 ? "#fff59d" : "#e3f2fd"}" stroke-width="2"/>`).join("")).join("")}
    <rect x="46" y="80" width="18" height="18" fill="#5d4037"/>
    <rect x="12" y="6" width="16" height="92" fill="#e0f7fa" opacity=".9"/><path d="M20 6V98" stroke="#90a4ae" stroke-width="1.5"/>
    <rect x="13" y="40" width="14" height="18" rx="2" fill="#ffca28"/><path d="M20 42V56" stroke="#333" stroke-width="1.5"/>
    <g stroke-width="1.5"><path d="M15 66L20 61L25 66Z" fill="#fff"/><path d="M15 72L20 77L25 72Z" fill="#fff"/></g>
  </g></svg>`;

  function open(L) {
    const root = document.getElementById("explore");
    if (!root || root.querySelector(".lf")) return;
    const pool = wordsOf(L);
    let floor = 0, words = [], scenes = [], target = "", busy = false, done = false;
    const box = document.createElement("div"); box.className = "lf";
    box.innerHTML = `<div class="lf-in">
      <div class="lf-main">
        <div class="lf-view"><div class="lf-world"></div><div class="lf-car"><div class="lf-op">${BELLHOP}</div><i class="lf-door l"></i><i class="lf-door r"></i></div></div>
        <div class="lf-side">
          <div class="lf-dial"><span class="lf-arrow">▲</span><b class="lf-num">G</b></div>
          <button class="lf-say" aria-label="say it again">🔊</button>
          <div class="lf-panel"></div>
          <button class="lf-down" hidden>⬇ GO DOWN</button>
        </div>
      </div>
      <div class="dm-shelf lf-shelf">${SCENES.map(([id, a, b]) => `<button class="dm-slot" data-s="${id}"><span class="dm-pic lf-two"><span>${a}</span><span>${b}</span></span></button>`).join("")}<span class="dm-count"></span></div>
      <button class="dm-x" aria-label="close">✕</button></div>`;
    const $ = (s) => box.querySelector(s), $$ = (s) => [...box.querySelectorAll(s)];
    const world = $(".lf-world"), car = $(".lf-car"), panel = $(".lf-panel");
    const bump = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };

    // A new ride: 6 words, 6 rooms (unseen first), the building drawn from the lobby to the roof
    function ride() {
      const seen = new Set(load().seen);
      words = shuffle(pool).slice(0, FLOORS);
      while (words.length < FLOORS) words.push(...shuffle(pool).slice(0, FLOORS - words.length));
      scenes = [...shuffle(SCENES.filter((s) => !seen.has(s[0]))), ...shuffle(SCENES.filter((s) => seen.has(s[0])))].slice(0, FLOORS);
      world.innerHTML = `<div class="lf-floor lobby"><div class="lf-shaft"></div><div class="lf-room"><span class="lf-lobby">🪴 🛎️ 🪴</span></div></div>`
        + scenes.map(([id, a, b, bg], k) => `<div class="lf-floor" data-k="${k + 1}"><div class="lf-shaft"><b>${k + 1}</b></div><div class="lf-room" style="--bg:${bg}"><span class="lf-q">?</span><span class="lf-who">${a}</span><span class="lf-what">${b}</span></div></div>`).join("")
        + `<div class="lf-floor roof"><div class="lf-shaft"></div><div class="lf-room"><span class="lf-sky">🎈 🥳 🎂 🥳 🎈</span></div></div>`;
      floor = 0; done = false; move(true);
      car.classList.add("open");
      $(".lf-down").hidden = true;
      next();
    }
    function move(now) {
      world.style.transition = now ? "none" : "";
      world.style.transform = `translateY(calc(var(--fh) * ${floor}))`;
      $(".lf-num").textContent = floor === 0 ? "G" : floor > FLOORS ? "R" : floor;
    }
    // The next word: three buttons (shuffled), the operator says it
    function next() {
      target = words[floor];
      const opts = shuffle([target, ...lookalikes(target, pool)]);
      panel.innerHTML = opts.map((w) => `<button class="lf-btn" data-w="${w}"><span>${w}</span></button>`).join("");
      $$(".lf-btn").forEach((b) => b.addEventListener("click", () => press(b)));
      bump(panel, "pop");
      setTimeout(() => { if (box.isConnected && !busy) sayIt(); }, 250);
    }
    function sayIt() { C().say(target); bump($(".lf-op"), "talk"); }
    function press(b) {
      if (busy || done) return;
      const w = b.dataset.w;
      if (w !== target) { // a wrong button: buzz, grey out, the word again
        b.classList.add("off"); b.disabled = true; bump(b, "no");
        C().sfx.tone(110, 0.25, "sawtooth", 0.05);
        bump($(".lf-op"), "shrug");
        setTimeout(() => { if (box.isConnected) sayIt(); }, 450);
        return;
      }
      busy = true;
      b.classList.add("lit"); C().say(w);
      $$(".lf-btn").forEach((x) => { x.disabled = true; });
      car.classList.remove("open");
      setTimeout(() => {
        // up we go: the building slides down past the car
        floor++; move(); $(".lf-arrow").classList.add("go");
        [523, 659, 784].forEach((f, j) => C().sfx.tone(f, 0.12, "sine", 0.05, 0.6 + j * 0.05));
        setTimeout(() => arrive(), 950);
      }, 500);
    }
    function arrive() {
      if (!box.isConnected) return;
      $(".lf-arrow").classList.remove("go");
      C().sfx.tone(1318, 0.5, "sine", 0.08); // DING
      car.classList.add("open");
      if (floor > FLOORS) return party();
      const sc = scenes[floor - 1], room = world.querySelector(`.lf-floor[data-k="${floor}"]`);
      room.classList.add("lit");
      const v = load(), isNew = !v.seen.includes(sc[0]);
      if (isNew) { v.seen.push(sc[0]); save(v); shelf(); const s = $(`.dm-slot[data-s="${sc[0]}"]`); if (s) bump(s, "just");
        const n = document.createElement("span"); n.className = "dm-new lf-new"; n.textContent = "NEW!"; room.appendChild(n); setTimeout(() => n.remove(), 1800); }
      setTimeout(() => C().say(sc[4]), 300);
      setTimeout(() => {
        if (!box.isConnected) return;
        busy = false;
        if (floor === FLOORS) { busy = true; car.classList.remove("open"); panel.innerHTML = `<div class="lf-roofgo">🎉 ▲</div>`; C().say("Up to the roof!"); setTimeout(() => { floor++; move(); setTimeout(arrive, 950); }, 900); }
        else next();
      }, 2700);
    }
    function party() {
      done = true; busy = false;
      const v = load(); v.parties++; save(v); shelf();
      C().sfx.fanfare(); C().say("Rooftop party! Hooray!");
      panel.innerHTML = `<div class="lf-roofgo">🎉</div>`;
      const c = document.createElement("div"); c.className = "dm-party";
      c.innerHTML = [...Array(20).keys()].map((k) => `<i style="--x:${(k * 37) % 100}%;--d:${(k % 6) * 0.12}s">${["🎉", "🎈", "⭐", "🎊"][k % 4]}</i>`).join("");
      $(".lf-in").appendChild(c); setTimeout(() => c.remove(), 2800);
      world.querySelector(".roof").classList.add("lit");
      $(".lf-down").hidden = false;
    }
    function shelf() {
      const v = load(), seen = new Set(v.seen);
      $$(".dm-slot").forEach((s) => s.classList.toggle("got", seen.has(s.dataset.s)));
      $(".dm-count").textContent = `${SCENES.filter((s) => seen.has(s[0])).length} / ${SCENES.length}${v.parties ? ` · 🎉 ${v.parties}` : ""}`;
    }

    $(".lf-say").addEventListener("click", () => { if (!done) sayIt(); });
    $(".lf-op").addEventListener("click", () => { if (!done) sayIt(); });
    $(".lf-down").addEventListener("click", () => {
      $(".lf-down").hidden = true; car.classList.remove("open");
      C().say("Going down!");
      [784, 659, 523].forEach((f, j) => C().sfx.tone(f, 0.12, "sine", 0.05, j * 0.08));
      floor = 0; world.style.transition = "transform 1.4s ease-in-out"; move(); world.style.transition = "transform 1.4s ease-in-out";
      setTimeout(() => { if (box.isConnected) { world.style.transition = ""; ride(); } }, 1500);
    });
    $(".dm-x").addEventListener("click", () => box.remove());
    $$(".dm-slot").forEach((s) => s.addEventListener("click", () => {
      const sc = SCENES.find((x) => x[0] === s.dataset.s);
      if (!s.classList.contains("got")) { C().say("Which room is it?"); bump(s, "no"); return; }
      C().say(sc[4]); bump(s, "just");
    }));
    box.addEventListener("click", (v) => { v.stopPropagation(); if (v.target === box) box.remove(); });
    root.appendChild(box);
    shelf(); ride();
    car.classList.add("open");
  }

  LIFTS.forEach((L) => X.PLACES.city.critters.push({ s: L.s, x: L.x, y: L.y, k: 1.7, art: mini(L), still: true, cls: `dm-mini dm-${L.id}`, tap: () => open(L) }));

  // (the shelf, ✕, NEW! and the party reuse the dial machine's CSS: js/explore-dials.js)
  const css = document.createElement("style");
  const U = "min(.9vw,1.25vh)";
  css.textContent = `
#explore .lf{position:absolute;inset:0;z-index:985;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;--u:${U};--fh:calc(var(--u)*22);touch-action:none}
#explore .lf button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#explore .lf-in{position:relative;width:min(94vw,1100px);background:#eceff1;border:6px solid #333;border-radius:32px;padding:calc(var(--u)*2.4) calc(var(--u)*3);box-shadow:0 10px 0 rgba(0,0,0,.25);animation:dmIn .35s cubic-bezier(.3,1.5,.5,1)}
#explore .lf-main{display:flex;gap:calc(var(--u)*3);align-items:stretch}
#explore .lf-view{position:relative;flex:1 1 60%;height:calc(var(--fh)*2);overflow:hidden;border:5px solid #333;border-radius:14px;background:#81d4fa}
#explore .lf-world{position:absolute;left:0;right:0;bottom:0;display:flex;flex-direction:column-reverse;transition:transform .9s cubic-bezier(.5,0,.4,1)}
#explore .lf-floor{position:relative;height:var(--fh);display:flex;border-top:5px solid #333;box-sizing:border-box;background:#8d6e63}
#explore .lf-shaft{position:relative;flex:0 0 calc(var(--u)*17);background:repeating-linear-gradient(90deg,#b0bec5 0 6px,#cfd8dc 6px 14px);border-right:5px solid #333}
#explore .lf-shaft b{position:absolute;right:calc(var(--u)*1);top:calc(var(--u)*1);font-family:'Dash A',Arial Black,sans-serif;font-size:calc(var(--u)*3.4);color:#455a64}
#explore .lf-room{position:relative;flex:1;background:var(--bg,#fff8e1);display:flex;align-items:flex-end;justify-content:center;gap:calc(var(--u)*1.5);padding-bottom:calc(var(--u)*1.5);overflow:hidden}
#explore .lf-floor:not(.lit):not(.lobby):not(.roof) .lf-room{background:#37474f}
#explore .lf-floor:not(.lit) .lf-who,#explore .lf-floor:not(.lit) .lf-what{visibility:hidden}
#explore .lf-q{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:900 calc(var(--u)*11) Arial Black,sans-serif;color:#fff;opacity:.35}
#explore .lf-floor.lit .lf-q{display:none}
#explore .lf-who,#explore .lf-what{font-size:calc(var(--u)*11);line-height:1;display:inline-block}
#explore .lf-what{font-size:calc(var(--u)*8)}
#explore .lf-floor.lit .lf-who{animation:lfBop .6s ease-in-out infinite alternate}
#explore .lf-floor.lit .lf-what{animation:lfWig 1.2s ease-in-out infinite}
@keyframes lfBop{to{transform:translateY(-14%) rotate(6deg)}}
@keyframes lfWig{25%{transform:rotate(-10deg)}75%{transform:rotate(10deg)}}
#explore .lf-floor.lobby .lf-room{background:#d7ccc8}
#explore .lf-lobby{font-size:calc(var(--u)*7)}
#explore .lf-floor.roof{background:none;border-top:0}
#explore .lf-floor.roof:not(.lit) .lf-sky{visibility:hidden}
#explore .lf-floor.roof .lf-shaft{background:none;border-right:0}
#explore .lf-floor.roof .lf-room{background:none;align-items:center}
#explore .lf-sky{font-size:calc(var(--u)*7)}
#explore .lf-floor.roof.lit .lf-sky{animation:lfBop .5s ease-in-out infinite alternate}
#explore .lf-new{top:12%;right:6%;left:auto}
#explore .lf-car{position:absolute;left:calc(var(--u)*1.2);bottom:calc(var(--u)*1);width:calc(var(--u)*14.6);height:calc(var(--fh) - var(--u)*2.8);background:#ffca28;border:5px solid #333;border-radius:10px;overflow:hidden;box-sizing:border-box;z-index:2}
#explore .lf-op{position:absolute;left:8%;right:8%;bottom:0;cursor:pointer}
#explore .lf-op svg{display:block;width:100%}
#explore .lf-op.talk svg{animation:lfTalk .5s}
#explore .lf-op.shrug svg{animation:dmNo .4s}
@keyframes lfTalk{30%{transform:scale(1.08,.94)}60%{transform:scale(.96,1.05)}}
#explore .lf-door{position:absolute;top:0;bottom:0;width:50%;background:linear-gradient(90deg,#b0bec5,#eceff1,#b0bec5);border:3px solid #333;box-sizing:border-box;transition:transform .5s ease-in-out;z-index:3}
#explore .lf-door.l{left:0}#explore .lf-door.r{right:0}
#explore .lf-car.open .lf-door.l{transform:translateX(-96%)}
#explore .lf-car.open .lf-door.r{transform:translateX(96%)}
#explore .lf-side{flex:0 0 36%;display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*1.6)}
#explore .lf-dial{display:flex;align-items:center;gap:calc(var(--u)*1.2);background:#263238;border:4px solid #333;border-radius:14px;padding:calc(var(--u)*.6) calc(var(--u)*2.4);color:#ffab40;font-family:'Dash A',Arial Black,sans-serif;font-size:calc(var(--u)*5)}
#explore .lf-arrow{color:#455a64}
#explore .lf-arrow.go{color:#76ff03;animation:lfBlink .3s infinite alternate}
@keyframes lfBlink{to{opacity:.3}}
#explore .lf .lf-say{width:calc(var(--u)*9);height:calc(var(--u)*9);border:4px solid #333;border-radius:50%;background:#ffeb3b;font-size:calc(var(--u)*4.4);padding:0;box-shadow:0 4px 0 rgba(0,0,0,.3)}
#explore .lf-panel{display:flex;flex-direction:column;gap:calc(var(--u)*1.4);width:100%;background:#b0bec5;border:4px solid #333;border-radius:16px;padding:calc(var(--u)*1.6);box-sizing:border-box}
#explore .lf-panel.pop{animation:dmPop .3s ease-out}
#explore .lf .lf-btn{display:flex;align-items:center;gap:calc(var(--u)*1.6);background:#fff;border:4px solid #333;border-radius:40px;padding:calc(var(--u)*.8) calc(var(--u)*2);box-shadow:0 5px 0 rgba(0,0,0,.3)}
#explore .lf-btn::before{content:"";flex:0 0 auto;width:calc(var(--u)*4);height:calc(var(--u)*4);border-radius:50%;border:3px solid #333;background:radial-gradient(circle at 35% 35%,#fff,#ffe082)}
#explore .lf-btn span{flex:1;text-align:center;font-family:'Dash A',Arial Black,Arial Rounded MT Bold,sans-serif;font-weight:900;font-size:calc(var(--u)*5.6);color:#333;line-height:1.1}
#explore .lf-btn.lit{background:#fff59d}
#explore .lf-btn.lit::before{background:radial-gradient(circle at 35% 35%,#fff,#76ff03);box-shadow:0 0 12px #76ff03}
#explore .lf-btn.off{opacity:.35}
#explore .lf-btn.no{animation:dmNo .35s}
#explore .lf-roofgo{font-size:calc(var(--u)*9);text-align:center;padding:calc(var(--u)*2) 0}
#explore .lf .lf-down{border:4px solid #333;border-radius:40px;background:#ffeb3b;font-weight:900;font-size:calc(var(--u)*4);padding:calc(var(--u)*1) calc(var(--u)*3);box-shadow:0 4px 0 rgba(0,0,0,.3);animation:dmPop .4s}
#explore .lf-shelf{margin-top:calc(var(--u)*2)}
#explore .lf-shelf .dm-slot{width:calc(var(--u)*5.6);height:calc(var(--u)*5.6)}
#explore .lf-two{display:flex;font-size:calc(var(--u)*2.4);line-height:1}
`;
  document.head.appendChild(css);
  window.SightLifts = { LIFTS, SCENES, open };
})();
