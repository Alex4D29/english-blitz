// 🎨 Letter signs (2026-12-14, your idea; moved from ABC Town to 🚜 Phonics Farm 2026-12-15, since they're about first sounds): a googly-eyed painter's easel on a town screen shows a
// picture with its word underneath, first letter missing (🐱 _at). The tray has only that screen's letters
// (a b c d e on the A–E screen). Drag one into the empty box, or tap it.
//  · The right letter: it goes red, the picture jumps, sparkles, the word is said, and it's collected; the next
//    sign comes up.
//  · A letter that makes a different real word: the picture turns into that one for a moment (b + at = 🦇 bat!),
//    then the letter hops back out and the picture comes back ("cat").
//  · A letter that makes a made-up word: a puff of smoke, "Silly!", and it hops back out.
// One easel on every Phonics Farm screen (the same letter screens as ABC Town), with that screen's letters. Every picture word starts with its letter's
// own sound (egg, not ear), like the PHONICS list. ◀ ▶ go through the
// signs; the shelf shows the pictures, as shadows until made (saved per player: wwe.explore.signs).
// Quests can ask for its words like the machines (window.ExploreQuests: wanted / made, machine id = the easel's id).
(function () {
  "use strict";
  const X = window.Explore;
  if (!X || !X.PLACES.farm) return;
  const C = () => window.Core;
  const KEY = "wwe.explore.signs";
  const H = X.H;
  const Q = () => window.ExploreQuests;

  // signs: [word, picture, { other letter: picture of the real word it makes ("" = a real word with no picture: ✨) }]
  // Every letter + ending was checked for rude words.
  const EASELS = [
    { id: "signs-ae", place: "farm", s: 0, x: 88, y: 78, letters: "abcde", icon: ["🐱", "at"], signs: [
      ["cat", "🐱", { b: "🦇", e: "😋" }], ["dog", "🐶", { c: "⚙️", b: "" }], ["bee", "🐝", {}], ["egg", "🥚", {}],
      ["ant", "🐜", {}], ["cake", "🎂", { b: "" }], ["elephant", "🐘", {}], ["bell", "🔔", { c: "" }],
      ["apple", "🍎", {}], ["door", "🚪", {}],
    ] },
    { id: "signs-fj", place: "farm", s: 1, x: 64, y: 60, letters: "fghij", icon: ["🎩", "at"], signs: [
      ["hat", "🎩", { f: "" }], ["fish", "🐟", {}], ["goat", "🐐", {}], ["jam", "🍓", { h: "🍖" }], ["insect", "🐛", {}],
      ["fox", "🦊", {}], ["hen", "🐔", {}], ["jet", "✈️", { g: "" }], ["gift", "🎁", {}], ["iguana", "🦎", {}],
    ] },
    { id: "signs-kn", place: "farm", s: 2, x: 88, y: 64, letters: "klmn", icon: ["🗺️", "ap"], signs: [
      ["map", "🗺️", { l: "", n: "😴" }], ["kite", "🪁", { m: "" }], ["lion", "🦁", {}], ["nut", "🥜", {}], ["moon", "🌙", { n: "🕛", l: "" }],
      ["kid", "🧒", { l: "", m: "" }], ["leg", "🦵", { k: "" }], ["nest", "🪺", { l: "" }], ["key", "🔑", {}], ["nose", "👃", { l: "" }],
    ] },
    { id: "signs-or", place: "farm", s: 3, x: 42, y: 54, letters: "opqr", icon: ["🐷", "ig"], signs: [
      ["pig", "🐷", { r: "" }], ["rat", "🐀", { o: "🌾", p: "" }], ["octopus", "🐙", {}], ["queen", "👸", {}], ["pen", "🖊️", {}],
      ["robot", "🤖", {}], ["ox", "🐂", {}], ["pear", "🍐", { r: "" }], ["quack", "🦆", {}], ["rocket", "🚀", {}],
    ] },
    { id: "signs-sv", place: "farm", s: 4, x: 8, y: 58, letters: "stuv", icon: ["☀️", "un"], signs: [
      ["sun", "☀️", {}], ["van", "🚐", { t: "" }], ["tent", "⛺", { s: "", v: "" }], ["up", "⬆️", {}], ["sock", "🧦", {}],
      ["ten", "🔟", {}], ["vase", "🏺", {}], ["six", "6️⃣", {}], ["umbrella", "☂️", {}], ["snake", "🐍", {}],
    ] },
    // (no x words: no picture word starts with x (fox, box, six end with it), so x is only a letter to try here)
    { id: "signs-wz", place: "farm", s: 5, x: 44, y: 54, letters: "wxyz", icon: ["🕸️", "eb"], signs: [
      ["web", "🕸️", {}], ["yarn", "🧶", { w: "" }], ["zebra", "🦓", {}], ["worm", "🪱", {}], ["yawn", "🥱", {}],
      ["zip", "🤐", {}], ["watch", "⌚", {}], ["yellow", "💛", {}], ["zero", "0️⃣", {}], ["watermelon", "🍉", {}],
    ] },
  ];

  const load = () => { const v = C().storage.get(KEY, {}); return v && typeof v === "object" ? v : {}; };
  const found = (e) => new Set(load()[e.id] || []);
  function keep(e, w) { const v = load(), f = new Set(v[e.id] || []); if (f.has(w)) return false; f.add(w); v[e.id] = [...f]; C().storage.set(KEY, v); return true; }

  // The easel standing in town (what you tap)
  const mini = (e) => `<svg viewBox="0 -6 100 106" aria-hidden="true"><g stroke="#333" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
    <path d="M30 40L14 98M70 40L86 98M50 30V96" stroke="#8d6e63" stroke-width="6"/>
    <rect x="12" y="10" width="76" height="62" rx="6" fill="#fff" stroke-width="4"/>${H.eyes(36, 6, 8, 64, 5, 9)}
    <text x="50" y="44" font-size="26" text-anchor="middle" stroke="none">${e.icon[0]}</text>
    <rect x="22" y="50" width="16" height="17" rx="3" fill="#fff9c4" stroke="#e53935" stroke-dasharray="4 3"/>
    <text x="58" y="65" font-size="16" font-weight="900" text-anchor="middle" stroke="none" fill="#333" font-family="'Dash A',Arial Black,sans-serif">${e.icon[1]}</text>
    <ellipse cx="80" cy="84" rx="13" ry="8" fill="#ffe0b2"/><circle cx="74" cy="82" r="2.5" fill="#e53935" stroke="none"/><circle cx="81" cy="80" r="2.5" fill="#1e88e5" stroke="none"/><circle cx="87" cy="84" r="2.5" fill="#43a047" stroke="none"/>
  </g></svg>`;

  function open(e) {
    const root = document.getElementById("explore");
    if (!root || root.querySelector(".ls")) return;
    let i = Math.max(0, e.signs.findIndex(([w]) => !found(e).has(w)));
    let busy = false, done = false;
    const box = document.createElement("div"); box.className = "ls";
    box.innerHTML = `<div class="ls-in">
      <div class="ls-board"><div class="dm-top"><span class="dm-eye"><i></i></span><span class="dm-eye r"><i></i></span></div>
        <button class="ls-arr" data-d="-1" aria-label="back">◀</button>
        <div class="ls-card"><button class="ls-pic"></button><div class="ls-word"><button class="ls-slot" aria-label="empty"></button><span class="ls-rest"></span></div></div>
        <button class="ls-arr" data-d="1" aria-label="next">▶</button></div>
      <div class="ls-tray">${[...e.letters].map((l) => `<button class="ls-tile" data-l="${l}"><span>${l}</span></button>`).join("")}</div>
      <div class="dm-shelf">${e.signs.map(([w, p]) => `<button class="dm-slot" data-w="${w}"><span class="dm-pic">${p}</span></button>`).join("")}<span class="dm-count"></span></div>
      <button class="dm-x" aria-label="close">✕</button></div>`;
    const $ = (s) => box.querySelector(s), $$ = (s) => [...box.querySelectorAll(s)];
    const slot = $(".ls-slot"), pic = $(".ls-pic"), card = $(".ls-card");
    const sign = () => e.signs[i];
    const bump = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };

    function draw(letter, state) {
      const [w, p] = sign();
      pic.innerHTML = `<span>${p}</span>`;
      $(".ls-rest").textContent = w.slice(1);
      slot.innerHTML = letter ? `<span class="ls-put${state ? ` ${state}` : ""}">${letter}</span>` : "";
      slot.classList.toggle("full", !!letter);
    }
    function shelf() {
      const f = found(e), want = Q() ? Q().wanted(e.id) : [];
      $$(".dm-slot").forEach((s) => {
        s.classList.toggle("got", f.has(s.dataset.w));
        const q = want.find((x) => x.word === s.dataset.w); s.classList.toggle("want", !!q); if (q) s.dataset.flag = q.flag;
      });
      $(".dm-count").textContent = `${e.signs.filter(([w]) => f.has(w)).length} / ${e.signs.length}`;
    }
    function go(d, quiet) {
      if (busy) return;
      i = (i + d + e.signs.length) % e.signs.length; done = false;
      draw(); bump(card, "slide");
      if (!quiet) C().sfx.tone(660, 0.05, "square", 0.05);
      C().say(sign()[0]);
    }
    // A letter goes into the box: right, another real word, or a silly one
    function put(l) {
      if (busy || done) return;
      busy = true;
      const [w, p, alt] = sign(), made = l + w.slice(1);
      draw(l); bump(slot, "drop");
      C().sfx.tone(120, 0.1, "sine", 0.25);
      if (l === w[0]) {
        done = true;
        setTimeout(() => {
          draw(l, "right"); bump(pic, "yay");
          const isNew = keep(e, w);
          if (Q()) Q().made(e.id, w, card);
          if (window.Backpack) window.Backpack.put(w, p, card); // into your 🎒 (js/explore-quests.js)
          C().say(w); C().sfx.happy();
          const sp = document.createElement("div"); sp.className = "ls-spark";
          sp.innerHTML = [...Array(8).keys()].map((k) => `<i style="--a:${k * 45}deg">✨</i>`).join(""); card.appendChild(sp); setTimeout(() => sp.remove(), 1200);
          if (isNew) {
            shelf();
            const s = $(`.dm-slot[data-w="${w}"]`); if (s) bump(s, "just");
            const n = document.createElement("span"); n.className = "dm-new"; n.textContent = "NEW!"; card.appendChild(n); setTimeout(() => n.remove(), 1800);
            if (e.signs.every(([x]) => found(e).has(x))) setTimeout(allDone, 1500);
          }
          setTimeout(() => {
            busy = false;
            if (!box.isConnected) return;
            const next = e.signs.findIndex(([x], k) => k > i && !found(e).has(x));
            const any = e.signs.findIndex(([x]) => !found(e).has(x));
            go((next >= 0 ? next : any >= 0 ? any : (i + 1) % e.signs.length) - i, true);
          }, 2300);
        }, 250);
      } else if (l in alt) { // another real word: show it for a moment, then back
        setTimeout(() => {
          draw(l, "other");
          pic.innerHTML = `<span>${alt[l] || "✨"}</span>`; bump(pic, "swap");
          C().say(made);
          [660, 880].forEach((f, j) => C().sfx.tone(f, 0.08, "triangle", 0.07, j * 0.08));
        }, 250);
        setTimeout(() => back(p, w), 1800);
      } else { // a made-up word
        setTimeout(() => {
          draw(l, "silly"); bump(card, "puff");
          const pf = document.createElement("span"); pf.className = "ls-puff"; pf.textContent = "💨"; slot.appendChild(pf);
          [300, 200].forEach((f, j) => C().sfx.tone(f, 0.12, "square", 0.05, j * 0.12));
          C().say("Silly!");
        }, 250);
        setTimeout(() => back(p, w), 1500);
      }
    }
    // the wrong letter hops back out; the picture is back
    function back(p, w) {
      if (!box.isConnected) return;
      draw(); pic.innerHTML = `<span>${p}</span>`; bump(pic, "wig");
      C().say(w);
      setTimeout(() => { busy = false; }, 300);
    }
    function allDone() {
      C().sfx.fanfare();
      C().say("Wow! You fixed all the signs!");
      const c = document.createElement("div"); c.className = "dm-party";
      c.innerHTML = [...Array(18).keys()].map((k) => `<i style="--x:${(k * 37) % 100}%;--d:${(k % 6) * 0.12}s">${["🎉", "⭐", "🎨"][k % 3]}</i>`).join("");
      $(".ls-in").appendChild(c); setTimeout(() => c.remove(), 2600);
    }

    // ✋ Drag a letter into the box (a tap without moving just puts it in)
    $$(".ls-tile").forEach((t) => t.addEventListener("pointerdown", (ev) => {
      if (busy || done) return;
      ev.preventDefault();
      const l = t.dataset.l, x0 = ev.clientX, y0 = ev.clientY;
      let ghost = null;
      const near = (v) => { const r = slot.getBoundingClientRect(), pad = r.width * 0.6; return v.clientX > r.left - pad && v.clientX < r.right + pad && v.clientY > r.top - pad && v.clientY < r.bottom + pad; };
      const move = (v) => {
        if (!ghost && Math.hypot(v.clientX - x0, v.clientY - y0) < 10) return;
        if (!ghost) {
          const r = t.getBoundingClientRect();
          ghost = t.cloneNode(true); ghost.className = "ls-tile ls-ghost";
          ghost.style.width = `${r.width}px`; ghost.style.height = `${r.height}px`;
          box.appendChild(ghost); t.classList.add("lift");
        }
        ghost.style.left = `${v.clientX}px`; ghost.style.top = `${v.clientY}px`;
        slot.classList.toggle("hover", near(v));
      };
      const up = (v) => {
        document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up);
        t.classList.remove("lift"); slot.classList.remove("hover");
        if (!ghost) return put(l);
        if (near(v)) { ghost.remove(); return put(l); }
        const r = t.getBoundingClientRect();
        ghost.style.transition = "left .3s ease-in, top .3s ease-in";
        ghost.style.left = `${r.left + r.width / 2}px`; ghost.style.top = `${r.top + r.height / 2}px`;
        setTimeout(() => ghost.remove(), 320);
      };
      document.addEventListener("pointermove", move); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
    }));
    $$(".ls-arr").forEach((a) => a.addEventListener("click", () => go(+a.dataset.d)));
    pic.addEventListener("click", () => { if (!busy) { C().say(sign()[0]); bump(pic, "wig"); } });
    slot.addEventListener("click", () => { if (!busy && !done) { C().say("Which letter is missing?"); bump(slot, "no"); } });
    $(".dm-x").addEventListener("click", () => box.remove());
    $$(".dm-slot").forEach((s) => s.addEventListener("click", () => {
      if (busy) return;
      const w = s.dataset.w;
      if (!s.classList.contains("got")) { C().say("What can it be?"); bump(s, "no"); return; }
      i = e.signs.findIndex(([x]) => x === w); done = true; draw(w[0], "right"); C().say(w);
    }));
    box.addEventListener("click", (v) => { v.stopPropagation(); if (v.target === box) box.remove(); });
    draw(); shelf();
    root.appendChild(box);
    C().say(`Which letter is missing? ${sign()[0]}!`);
  }

  EASELS.forEach((e) => X.PLACES[e.place].critters.push({ s: e.s, x: e.x, y: e.y, k: 1.6, art: mini(e), still: true, cls: `dm-mini dm-${e.id}`, tap: () => open(e) }));

  // (the eyes, shelf, ✕, NEW! and the party reuse the dial machine's CSS: js/explore-dials.js)
  const css = document.createElement("style");
  const U = "min(.9vw,1.25vh)";
  css.textContent = `
#explore .ls{position:absolute;inset:0;z-index:985;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;--u:${U};touch-action:none}
#explore .ls button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#explore .ls-in{position:relative;width:min(94vw,1100px);background:#e8f5e9;border:6px solid #333;border-radius:32px;padding:calc(var(--u)*2) calc(var(--u)*3) calc(var(--u)*2.4);box-shadow:0 10px 0 rgba(0,0,0,.25);animation:dmIn .35s cubic-bezier(.3,1.5,.5,1)}
#explore .ls-board{position:relative;display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*3);margin-top:calc(var(--u)*7.5)}
#explore .ls-board .dm-top{margin-bottom:calc(var(--u)*-3)}
#explore .ls-card{position:relative;flex:0 1 calc(var(--u)*62);min-height:calc(var(--u)*36);background:#fff;border:calc(var(--u)*1.4) solid #a1887f;outline:5px solid #333;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(var(--u)*1.5);padding:calc(var(--u)*2)}
#explore .ls-card.slide{animation:dmPop .35s ease-out}
#explore .ls-card.puff{animation:dmNo .35s}
#explore .ls .ls-pic{border:0;background:none;padding:0;font-size:calc(var(--u)*16);line-height:1}
#explore .ls-pic .pic-img{width:1.1em;height:1.1em}
#explore .ls-pic.yay span{display:inline-block;animation:wzJump .6s cubic-bezier(.3,1.6,.5,1)}
#explore .ls-pic.swap span{display:inline-block;animation:dmPop .45s cubic-bezier(.3,1.7,.5,1)}
#explore .ls-pic.wig span{display:inline-block;animation:qxWiggleOnce .5s}
@keyframes qxWiggleOnce{25%{transform:rotate(-12deg)}75%{transform:rotate(12deg)}}
@keyframes wzJump{40%{transform:translateY(-30%) scale(1.2)}}
#explore .ls-word{display:flex;align-items:center;gap:calc(var(--u)*.6);font-family:'Dash A',Arial Black,Arial Rounded MT Bold,sans-serif;font-weight:900;font-size:calc(var(--u)*10);line-height:1;color:#333}
#explore .ls .ls-slot{position:relative;width:calc(var(--u)*10);height:calc(var(--u)*12);border:5px dashed #e53935;border-radius:12px;background:#fff9c4;padding:0;font:inherit;color:inherit;display:flex;align-items:center;justify-content:center}
#explore .ls-slot.full{border-style:solid;border-color:#333;background:#fff}
#explore .ls-slot.hover{transform:scale(1.12);box-shadow:0 0 0 6px #ffeb3b}
#explore .ls-slot.drop{animation:bmPop .3s cubic-bezier(.3,1.6,.5,1)}
#explore .ls-slot.no{animation:dmNo .35s}
@keyframes bmPop{from{transform:scale(.5)}}
#explore .ls-put.right{color:#e53935}
#explore .ls-put.other{color:#1e88e5}
#explore .ls-put.silly{color:#aaa}
#explore .ls-puff{position:absolute;left:50%;top:-20%;font-size:calc(var(--u)*7);transform:translateX(-50%);animation:dmPuff 1s ease-out forwards;pointer-events:none}
#explore .ls-spark{position:absolute;left:50%;top:38%;pointer-events:none}
#explore .ls-spark i{position:absolute;font-style:normal;font-size:calc(var(--u)*5);animation:lsSpark 1.1s ease-out forwards;transform:rotate(var(--a)) translateY(0)}
@keyframes lsSpark{to{transform:rotate(var(--a)) translateY(calc(var(--u)*-20));opacity:0}}
#explore .ls .ls-arr{flex:0 0 auto;width:calc(var(--u)*9);height:calc(var(--u)*9);border:4px solid #333;border-radius:50%;background:#ffeb3b;font-size:calc(var(--u)*4);color:#333;padding:0;box-shadow:0 4px 0 rgba(0,0,0,.3)}
#explore .ls-tray{display:flex;justify-content:center;gap:calc(var(--u)*2);margin-top:calc(var(--u)*2.4)}
#explore .ls-tile{width:calc(var(--u)*10);height:calc(var(--u)*10);border:5px solid #333;border-radius:50%;background:#fff;padding:0;display:flex;align-items:center;justify-content:center;box-shadow:0 5px 0 rgba(0,0,0,.25);touch-action:none;user-select:none;-webkit-user-select:none}
#explore .ls-tile:nth-child(5n+1){background:#ffcdd2}#explore .ls-tile:nth-child(5n+2){background:#fff59d}#explore .ls-tile:nth-child(5n+3){background:#c8e6c9}#explore .ls-tile:nth-child(5n+4){background:#bbdefb}#explore .ls-tile:nth-child(5n){background:#e1bee7}
#explore .ls-tile span{font-family:'Dash A',Arial Black,Arial Rounded MT Bold,sans-serif;font-weight:900;font-size:calc(var(--u)*6.4);color:#333;line-height:1}
#explore .ls-tile.lift{opacity:.35}
#explore .ls-ghost{position:fixed;z-index:999;transform:translate(-50%,-50%) scale(1.25);pointer-events:none;box-shadow:0 10px 18px rgba(0,0,0,.35)}
`;
  document.head.appendChild(css);
  window.LetterSigns = { EASELS, open };
})();
