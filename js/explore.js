// 🏘️ EXPLORE (the teacher's idea, 2026-11-30; replaced Boss Battle): walk your character around PHONICS TOWN.
// Each letter has a themed building (🍎 the Apple House for A, ⛵ the Boat for B…). Tap a building: you walk there
// and go in. Inside is the CHALLENGE ROOM: 5 levels where every question is about that letter (ABC/PHONICS: the
// letter; CVC: words with it; HFW: words starting with it; done in frame.js prepItems via adv.letter).
// Built bit by bit: more letters, then a VOCAB TOWN (a number building etc.) later.
(function () {
  "use strict";
  const KEY = "wwe.explore";
  const LEVELS = 5;
  const C = () => window.Core;
  const F = () => window.FrameAPI;
  // x/y in % of the town. Only A and B for now; add a letter here and it appears in town.
  const BUILDINGS = [
    { letter: "A", name: "APPLE HOUSE", ico: "🍎", x: 28, y: 42, color: "#e53935" },
    { letter: "B", name: "BIG BOAT", ico: "⛵", x: 72, y: 70, color: "#1e88e5", water: true },
  ];
  let root = null, pos = { x: 50, y: 80 };

  const load = () => C().storage.get(KEY, null) || {};
  function record(adv, stars) {
    const p = load(), k = `${adv.letter}-${adv.level}`;
    if (stars > (p[k] || 0)) p[k] = stars;
    C().storage.set(KEY, p);
  }

  function css() {
    if (document.getElementById("explore-css")) return;
    const s = document.createElement("style"); s.id = "explore-css";
    s.textContent = `
#explore{position:fixed;inset:0;z-index:50;overflow:hidden;background:#8bd46a;font-family:inherit;touch-action:none}
#explore .ex-x{position:absolute;top:12px;left:12px;z-index:5;width:56px;height:56px;border-radius:50%;border:4px solid #333;background:#fff;font-size:28px;font-weight:900}
#explore .ex-title{position:absolute;top:12px;left:0;right:0;text-align:center;font-size:clamp(24px,5vw,44px);font-weight:900;color:#fff;-webkit-text-stroke:2px #333;pointer-events:none}
#explore .ex-river{position:absolute;left:-5%;right:-5%;top:62%;height:30%;background:#4fc3f7;border-radius:40%;transform:rotate(-4deg);box-shadow:inset 0 0 0 10px #81d4fa}
#explore .ex-road{position:absolute;left:10%;top:35%;width:80%;height:14%;background:#d7b98a;border-radius:40px}
#explore .ex-bld{position:absolute;transform:translate(-50%,-50%);width:min(17vw,120px);aspect-ratio:1;border:none;background:none;padding:0;cursor:pointer}
#explore .ex-bld .body{position:absolute;inset:18% 8% 0;border-radius:50% 50% 24px 24px;border:5px solid #333;display:flex;align-items:center;justify-content:center;font-size:min(8vw,56px);font-weight:900;color:#fff;-webkit-text-stroke:2px #333}
#explore .ex-bld .ico{position:absolute;top:-8%;left:50%;transform:translateX(-50%);font-size:min(7vw,50px)}
#explore .ex-bld .door{position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:26%;height:30%;background:#6d4c41;border:4px solid #333;border-bottom:none;border-radius:40px 40px 0 0}
#explore .ex-bld .eye{position:absolute;top:30%;width:18%;aspect-ratio:1;background:#fff;border:3px solid #333;border-radius:50%}
#explore .ex-bld .eye::after{content:"";position:absolute;width:45%;height:45%;background:#222;border-radius:50%;top:30%;left:30%;animation:exRoll 3s ease-in-out infinite}
@keyframes exRoll{0%,100%{transform:translate(0,0)}30%{transform:translate(60%,10%)}60%{transform:translate(-40%,40%)}}
#explore .ex-bld .lbl{position:absolute;bottom:-22%;left:50%;transform:translateX(-50%);white-space:nowrap;background:#fff;border:3px solid #333;border-radius:14px;padding:2px 10px;font-weight:900;font-size:clamp(14px,2.4vw,20px)}
#explore .ex-me{position:absolute;transform:translate(-50%,-100%);z-index:4;pointer-events:none;transition:left linear,top linear}
#explore .ex-me.walk>*{animation:exWalk .3s ease-in-out infinite alternate}
#explore .ex-me.flip>*{scale:-1 1}
@keyframes exWalk{from{transform:translateY(0) rotate(-6deg)}to{transform:translateY(-14%) rotate(6deg)}}
#explore .ex-room{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3vh}
#explore .ex-big{font-size:min(30vw,200px);font-weight:900;color:#fff;-webkit-text-stroke:5px #333;line-height:1}
#explore .ex-doors{display:flex;gap:2vw;flex-wrap:wrap;justify-content:center}
#explore .ex-door{width:min(16vw,120px);height:min(24vw,170px);border:5px solid #333;border-radius:60px 60px 10px 10px;background:#8d6e63;color:#fff;font-size:min(9vw,56px);font-weight:900;-webkit-text-stroke:2px #333;display:flex;flex-direction:column;align-items:center;justify-content:center}
#explore .ex-door .st{font-size:min(4vw,24px);-webkit-text-stroke:0;color:#ffd54f}
#explore .ex-door:disabled{filter:grayscale(1) brightness(.8)}
#explore .ex-shelf{display:flex;flex-wrap:wrap;gap:3vw;justify-content:center;padding:2vh 3vw 3vh;border-bottom:14px solid #8d5524;max-width:90vw}
#explore .ex-thing{background:none;border:none;display:flex;flex-direction:column;align-items:center;cursor:pointer}
#explore .ex-thing .em{font-size:min(14vw,90px)}
#explore .ex-thing .wd{background:#fff;border:3px solid #333;border-radius:12px;padding:0 10px;font-size:clamp(18px,3.5vw,30px);font-weight:900}
#explore .ex-thing .wd b{color:#e53935}
#explore .ex-thing.hop{animation:exHop .5s}
@keyframes exHop{40%{transform:translateY(-25%) scale(1.15)}}
#explore .ex-portal{width:min(34vw,220px);aspect-ratio:1;border-radius:50%;border:6px solid #1b5e20;background:radial-gradient(circle,#b9f6ca,#00c853 55%,#1b5e20);color:#fff;font-weight:900;font-size:clamp(16px,3vw,26px);-webkit-text-stroke:1px #1b5e20;animation:exSpin 2.4s ease-in-out infinite;cursor:pointer}
@keyframes exSpin{50%{transform:scale(1.08) rotate(6deg);box-shadow:0 0 40px #69f0ae}}
`;
    document.head.appendChild(s);
  }

  function frame(title, bg) {
    css();
    if (!root) { root = document.createElement("div"); root.id = "explore"; document.body.appendChild(root); }
    root.hidden = false; root.innerHTML = ""; root.style.background = bg || "#8bd46a";
    F().hideAll();
    if (window.Music) Music.play("menu");
    const x = document.createElement("button"); x.className = "ex-x"; x.textContent = "✕"; x.setAttribute("aria-label", "Back");
    root.appendChild(x);
    const t = document.createElement("div"); t.className = "ex-title"; t.textContent = title; root.appendChild(t);
    return x;
  }
  function close() { if (root) root.hidden = true; F().goTitle(); }

  // 🚶 Your character walks to a spot (bobbing, facing the way they go), then `then()`.
  function walk(me, x, y, then) {
    const d = Math.hypot(x - pos.x, y - pos.y), ms = Math.max(200, d * 28);
    me.classList.toggle("flip", x < pos.x);
    me.classList.add("walk");
    me.style.transitionDuration = `${ms}ms`;
    me.style.left = `${x}%`; me.style.top = `${y}%`;
    pos = { x, y };
    clearTimeout(walk.t);
    walk.t = setTimeout(() => { me.classList.remove("walk"); if (then) then(); }, ms);
  }

  function town() {
    frame("PHONICS TOWN").addEventListener("click", close);
    ["ex-river", "ex-road"].forEach((c) => { const d = document.createElement("div"); d.className = c; root.appendChild(d); });
    const me = document.createElement("div"); me.className = "ex-me";
    me.appendChild(window.Mascot ? window.Mascot.el(Math.min(innerWidth, innerHeight) * 0.1) : Object.assign(document.createElement("div"), { textContent: "🙂" }));
    me.style.left = `${pos.x}%`; me.style.top = `${pos.y}%`;
    const p = load();
    BUILDINGS.forEach((b) => {
      const el = document.createElement("button"); el.className = "ex-bld"; el.style.left = `${b.x}%`; el.style.top = `${b.y}%`;
      const stars = [...Array(LEVELS).keys()].reduce((n, j) => n + (p[`${b.letter}-${j}`] || 0), 0);
      el.innerHTML = `<span class="ico">${b.ico}</span><span class="body" style="background:${b.color}">${b.letter}${b.letter.toLowerCase()}<span class="eye" style="left:22%"></span><span class="eye" style="right:22%;width:22%"></span></span><span class="door"></span><span class="lbl">${b.name} ${stars ? "⭐" + stars : ""}</span>`;
      el.setAttribute("aria-label", b.name);
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        C().say(b.letter.toLowerCase() === "a" ? "Ay" : b.letter);
        walk(me, b.x, b.y + (b.water ? 4 : 14), () => room(b));
      });
      root.appendChild(el);
    });
    root.appendChild(me);
    // Tap anywhere on the grass: walk there.
    root.onclick = (e) => { if (e.target.closest("button")) return; const r = root.getBoundingClientRect(); walk(me, ((e.clientX - r.left) / r.width) * 100, Math.max(20, ((e.clientY - r.top) / r.height) * 100)); };
  }

  // 🏠 Inside a building: shelves of that letter's words (picture + spelling; tap to hear), and a green CHALLENGE portal.
  function room(b) {
    root.onclick = null;
    frame(b.name, b.color).addEventListener("click", () => town());
    const list = (window.WORD_LISTS || []).find((l) => l.id === "letters-az");
    const it = list && list.items.find((x) => x.text === b.letter);
    const things = ((it && it.pics) || []).filter((p) => p.word[0].toLowerCase() === b.letter.toLowerCase());
    const box = document.createElement("div"); box.className = "ex-room";
    box.innerHTML = `<div class="ex-shelf"></div><button class="ex-portal" aria-label="Challenge">CHALLENGE</button>`;
    things.forEach((p) => {
      const t = document.createElement("button"); t.className = "ex-thing";
      t.innerHTML = `<span class="em">${p.emoji}</span><span class="wd"><b>${p.word[0]}</b>${p.word.slice(1)}</span>`;
      t.addEventListener("click", () => { C().say(p.word); t.classList.remove("hop"); void t.offsetWidth; t.classList.add("hop"); });
      box.querySelector(".ex-shelf").appendChild(t);
    });
    box.querySelector(".ex-portal").addEventListener("click", () => doors(b));
    root.appendChild(box);
  }

  // 🌀 The CHALLENGE: 5 doors, each a level; a door opens once the one before has a star.
  function doors(b) {
    frame(`${b.name} CHALLENGE`, "#2e7d32").addEventListener("click", () => room(b));
    const box = document.createElement("div"); box.className = "ex-room";
    box.innerHTML = `<div class="ex-big">${b.letter}${b.letter.toLowerCase()}</div><div class="ex-doors"></div>`;
    const p = load();
    for (let j = 0; j < LEVELS; j++) {
      const s = p[`${b.letter}-${j}`] || 0, open = j === 0 || (p[`${b.letter}-${j - 1}`] || 0) > 0;
      const d = document.createElement("button"); d.className = "ex-door"; d.disabled = !open;
      d.innerHTML = `${open ? j + 1 : "🔒"}<span class="st">${"★".repeat(s)}</span>`;
      d.addEventListener("click", () => { root.hidden = true; F().playLevel({ explore: true, island: `town-${b.letter}`, level: j, letter: b.letter, games: null, speed: 1 + j * 0.08 }); });
      box.querySelector(".ex-doors").appendChild(d);
    }
    root.appendChild(box);
  }

  function open(id) {
    const b = id && BUILDINGS.find((x) => `town-${x.letter}` === id);
    if (b) doors(b); else town(); // (back from a level: the challenge doors)
  }

  window.Explore = { open, record, BUILDINGS };
})();
