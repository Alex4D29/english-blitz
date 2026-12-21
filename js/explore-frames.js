// 🖼️ Picture frames in Vocabulary Village (2026-12-14, your idea): a googly-eyed gold picture frame on every
// village screen. Open it: the picture is grey (faded, no colour), with an empty slot for each letter of its
// word underneath, and wooden letter tiles (like Scrabble) jumbled below: horse → s e h o r. Drag a tile into a
// slot, or tap it and it goes into the first empty one; tap a tile in a slot to send it back.
//  · When every slot is full: the right letters lock in (green), the wrong ones wiggle and hop back to the tray.
//  · All right: the colour floods back into the picture, sparkles, the word is said, NEW!, it's on the shelf, and
//    the next grey picture slides in.
// Each frame has that screen's topics' words (the short, plain ones: no TV, no ice cream). ◀ ▶ go through them;
// tap the picture to hear the word. Saved per player (wwe.explore.frames). Quests can ask for its words like
// the machines (window.ExploreQuests: wanted / made, machine id = the frame's id).
(function () {
  "use strict";
  const X = window.Explore;
  if (!X || !X.PLACES.vocab) return;
  const C = () => window.Core;
  const KEY = "wwe.explore.frames";
  const H = X.H;
  const Q = () => window.ExploreQuests;
  const list = (window.WORD_LISTS || []).find((l) => l.id === "vocab") || { items: [] };
  const pic = (w) => (list.items.find((it) => it.text === w) || {}).emoji || "✨";

  // One frame a screen, with that screen's topics (js/explore-vocab.js screens). 3-6 letters, 10 each.
  const FRAMES = [
    { id: "frames-pets", s: 0, x: 59, y: 50, tiles: "odg", words: ["dog", "cat", "pig", "hen", "cow", "fish", "frog", "duck", "bird", "horse"] },
    { id: "frames-wild", s: 1, x: 59, y: 50, tiles: "xof", words: ["fox", "egg", "lion", "bear", "cake", "milk", "zebra", "snake", "apple", "pizza"] },
    { id: "frames-home", s: 2, x: 59, y: 50, tiles: "dbe", words: ["mum", "dad", "bed", "key", "cup", "door", "lamp", "bath", "sofa", "baby"] },
    { id: "frames-class", s: 3, x: 59, y: 50, tiles: "pma", words: ["map", "hat", "cap", "book", "bell", "coat", "clock", "socks", "shoes", "pencil"] },
    { id: "frames-body", s: 4, x: 59, y: 50, tiles: "mra", words: ["arm", "leg", "nose", "ears", "eyes", "feet", "hands", "heart", "sunny", "rainy"] },
    { id: "frames-go", s: 5, x: 45, y: 50, tiles: "rac", words: ["car", "bus", "boat", "bike", "taxi", "ship", "train", "plane", "truck", "rocket"] },
  ];

  const load = () => { const v = C().storage.get(KEY, {}); return v && typeof v === "object" ? v : {}; };
  const found = (f) => new Set(load()[f.id] || []);
  function keep(f, w) { const v = load(), s = new Set(v[f.id] || []); if (s.has(w)) return false; s.add(w); v[f.id] = [...s]; C().storage.set(KEY, v); return true; }

  // Jumbled letters, never already in the right order
  function jumble(w) {
    const a = [...w];
    for (let t = 0; t < 30; t++) {
      for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; }
      if (a.join("") !== w) break;
    }
    return a;
  }

  // The frame standing in the village (what you tap): a gold frame on a stand, a grey "?" picture, three jumbled tiles
  // (`tiles`, fixed so they never spell a real word: dog jumbled could be "god")
  // Placed on the grass between the two buildings, clear of the road, the arrows and the decorations.
  const mini = (f) => {
    const t = [...f.tiles];
    return `<svg viewBox="0 -6 100 106" aria-hidden="true"><g stroke="#333" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
    <path d="M26 60L16 98M74 60L84 98" stroke="#8d6e63" stroke-width="6"/>
    <rect x="10" y="8" width="80" height="62" rx="5" fill="#ffca28" stroke-width="4"/><rect x="18" y="16" width="64" height="46" rx="2" fill="#cfd8dc"/>
    <path d="M18 62L38 38L52 52L62 44L82 62Z" fill="#b0bec5" stroke="none"/><circle cx="68" cy="28" r="5" fill="#eceff1" stroke="none"/>
    <text x="50" y="50" font-size="30" font-weight="900" text-anchor="middle" fill="#fff" stroke="#90a4ae" stroke-width="1.5" font-family="Arial Black,sans-serif">?</text>
    ${H.eyes(36, 5, 8, 64, 5, 9)}
    ${t.map((l, k) => `<rect x="${20 + k * 21}" y="74" width="18" height="18" rx="3" fill="#f3d9a4"/><text x="${29 + k * 21}" y="88" font-size="14" font-weight="900" text-anchor="middle" stroke="none" fill="#333" font-family="'Dash A',Arial Black,sans-serif">${l}</text>`).join("")}
  </g></svg>`;
  };

  function open(f) {
    const root = document.getElementById("explore");
    if (!root || root.querySelector(".pf")) return;
    let i = Math.max(0, f.words.findIndex((w) => !found(f).has(w)));
    let busy = false, done = false, tiles = [], slots = [];
    const box = document.createElement("div"); box.className = "pf";
    box.innerHTML = `<div class="pf-in">
      <div class="pf-board"><div class="dm-top"><span class="dm-eye"><i></i></span><span class="dm-eye r"><i></i></span></div>
        <button class="pf-arr" data-d="-1" aria-label="back">◀</button>
        <div class="pf-frame"><button class="pf-pic"></button></div>
        <button class="pf-arr" data-d="1" aria-label="next">▶</button></div>
      <div class="pf-slots"></div>
      <div class="pf-tray"></div>
      <div class="dm-shelf">${f.words.map((w) => `<button class="dm-slot" data-w="${w}"><span class="dm-pic">${pic(w)}</span></button>`).join("")}<span class="dm-count"></span></div>
      <button class="dm-x" aria-label="close">✕</button></div>`;
    const $ = (s) => box.querySelector(s), $$ = (s) => [...box.querySelectorAll(s)];
    const frame = $(".pf-frame"), pc = $(".pf-pic"), slotRow = $(".pf-slots"), tray = $(".pf-tray");
    const word = () => f.words[i];
    const bump = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
    const tileHTML = (l) => `<span class="pf-l">${l}</span>`;

    // A new word: a grey picture, empty slots, the jumbled tiles
    function setup() {
      const w = word();
      done = false;
      tiles = jumble(w).map((l) => ({ l, at: -1 }));
      slots = [...w].map(() => ({ t: -1, ok: false }));
      pc.innerHTML = `<span>${pic(w)}</span>`;
      pc.classList.remove("col"); frame.classList.remove("won");
      slotRow.innerHTML = slots.map((_, k) => `<button class="pf-slot" data-k="${k}" aria-label="slot ${k + 1}"></button>`).join("");
      tray.innerHTML = tiles.map((t, k) => `<button class="pf-tile" data-t="${k}">${tileHTML(t.l)}</button>`).join("");
      slotRow.style.setProperty("--n", Math.max(4, slots.length));
      tray.style.setProperty("--n", Math.max(4, slots.length));
      $$(".pf-tile").forEach((el) => el.addEventListener("pointerdown", (ev) => grab(ev, el)));
      $$(".pf-slot").forEach((el) => el.addEventListener("click", () => unslot(+el.dataset.k)));
      draw();
    }
    // Show where every tile is
    function draw() {
      $$(".pf-slot").forEach((el, k) => {
        const s = slots[k];
        el.innerHTML = s.t >= 0 ? `<span class="pf-tile in${s.ok ? " ok" : ""}">${tileHTML(tiles[s.t].l)}</span>` : "";
        el.classList.toggle("full", s.t >= 0);
      });
      $$(".pf-tray .pf-tile").forEach((el, k) => el.classList.toggle("gone", tiles[k].at >= 0));
    }
    function shelf() {
      const got = found(f), want = Q() ? Q().wanted(f.id) : [];
      $$(".dm-slot").forEach((s) => {
        s.classList.toggle("got", got.has(s.dataset.w));
        const q = want.find((x) => x.word === s.dataset.w); s.classList.toggle("want", !!q); if (q) s.dataset.flag = q.flag;
      });
      $(".dm-count").textContent = `${f.words.filter((w) => got.has(w)).length} / ${f.words.length}`;
    }
    function go(d, quiet) {
      if (busy) return;
      i = (i + d + f.words.length) % f.words.length;
      setup(); bump(frame, "slide");
      if (found(f).has(word())) showDone();
      if (!quiet) C().sfx.tone(660, 0.05, "square", 0.05);
      C().say(word());
    }
    // A picture made before: shown in colour with its word, nothing to do
    function showDone() {
      done = true;
      [...word()].forEach((l, k) => { tiles[k] = { l, at: k }; slots[k] = { t: k, ok: true }; });
      tray.innerHTML = ""; draw();
      pc.classList.add("col"); frame.classList.add("won");
    }

    // Tile k into slot s (s = -1: the first empty one). A tile already there goes back to the tray.
    function place(k, s) {
      if (busy || done) return;
      if (s < 0) s = slots.findIndex((x) => x.t < 0);
      if (s < 0 || slots[s].ok) return;
      const old = slots[s].t; if (old >= 0) tiles[old].at = -1;
      if (tiles[k].at >= 0) slots[tiles[k].at].t = -1;
      slots[s].t = k; tiles[k].at = s;
      draw(); bump($$(".pf-slot")[s], "drop");
      C().sfx.tone(140 + s * 30, 0.08, "sine", 0.22);
      if (slots.every((x) => x.t >= 0)) { busy = true; setTimeout(check, 350); }
    }
    function unslot(s) {
      if (busy || done) return;
      const sl = slots[s]; if (sl.t < 0 || sl.ok) { if (sl.t < 0) bump($$(".pf-slot")[s], "no"); return; }
      tiles[sl.t].at = -1; sl.t = -1; draw();
      C().sfx.tone(300, 0.06, "triangle", 0.06);
    }
    // Every slot full: right letters lock, wrong ones hop back
    function check() {
      if (!box.isConnected) return;
      const w = word();
      slots.forEach((s, k) => { if (tiles[s.t].l === w[k]) s.ok = true; });
      draw();
      if (slots.every((s) => s.ok)) return win();
      const els = $$(".pf-slot");
      slots.forEach((s, k) => { if (!s.ok) els[k].classList.add("bad"); });
      [300, 220].forEach((fq, j) => C().sfx.tone(fq, 0.12, "square", 0.05, j * 0.12));
      setTimeout(() => {
        if (!box.isConnected) return;
        slots.forEach((s) => { if (!s.ok) { tiles[s.t].at = -1; s.t = -1; } });
        $$(".pf-slot").forEach((el) => el.classList.remove("bad"));
        draw(); busy = false;
        C().say(slots.some((s) => s.ok) ? "Nearly!" : "Try again!");
      }, 900);
    }
    function win() {
      const w = word();
      done = true;
      pc.classList.add("col"); frame.classList.add("won"); bump(pc, "yay");
      C().say(w); C().sfx.happy();
      const sp = document.createElement("div"); sp.className = "pf-spark";
      sp.innerHTML = [...Array(10).keys()].map((k) => `<i style="--a:${k * 36}deg">✨</i>`).join(""); frame.appendChild(sp); setTimeout(() => sp.remove(), 1300);
      const isNew = keep(f, w);
      if (Q()) Q().made(f.id, w, frame);
      if (window.Backpack) window.Backpack.put(w, pic(w), frame); // into your 🎒 (js/explore-quests.js)
      if (isNew) {
        shelf();
        const s = $(`.dm-slot[data-w="${w}"]`); if (s) bump(s, "just");
        const n = document.createElement("span"); n.className = "dm-new"; n.textContent = "NEW!"; frame.appendChild(n); setTimeout(() => n.remove(), 1800);
        if (f.words.every((x) => found(f).has(x))) setTimeout(allDone, 1500);
      }
      setTimeout(() => {
        busy = false;
        if (!box.isConnected || !isNew) return;
        const next = f.words.findIndex((x, k) => k > i && !found(f).has(x));
        const any = f.words.findIndex((x) => !found(f).has(x));
        if (any >= 0) go((next >= 0 ? next : any) - i, true);
      }, 2600);
    }
    function allDone() {
      C().sfx.fanfare();
      C().say("Wow! You coloured all the pictures!");
      const c = document.createElement("div"); c.className = "dm-party";
      c.innerHTML = [...Array(18).keys()].map((k) => `<i style="--x:${(k * 37) % 100}%;--d:${(k % 6) * 0.12}s">${["🎉", "⭐", "🖼️"][k % 3]}</i>`).join("");
      $(".pf-in").appendChild(c); setTimeout(() => c.remove(), 2600);
    }

    // ✋ Drag a tile onto a slot (a tap without moving puts it in the first empty slot)
    function grab(ev, t) {
      if (busy || done || t.classList.contains("gone")) return;
      ev.preventDefault();
      const k = +t.dataset.t, x0 = ev.clientX, y0 = ev.clientY;
      let ghost = null;
      const over = (v) => {
        let best = -1, bd = Infinity;
        $$(".pf-slot").forEach((el, s) => {
          if (slots[s].ok) return;
          const r = el.getBoundingClientRect(), cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
          const d = Math.hypot(v.clientX - cx, v.clientY - cy);
          if (d < r.width * 0.9 && d < bd) { bd = d; best = s; }
        });
        return best;
      };
      const move = (v) => {
        if (!ghost && Math.hypot(v.clientX - x0, v.clientY - y0) < 10) return;
        if (!ghost) {
          const r = t.getBoundingClientRect();
          ghost = t.cloneNode(true); ghost.className = "pf-tile pf-ghost";
          ghost.style.width = `${r.width}px`; ghost.style.height = `${r.height}px`;
          box.appendChild(ghost); t.classList.add("lift");
        }
        ghost.style.left = `${v.clientX}px`; ghost.style.top = `${v.clientY}px`;
        const o = over(v); $$(".pf-slot").forEach((el, s) => el.classList.toggle("hover", s === o));
      };
      const up = (v) => {
        document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up);
        t.classList.remove("lift"); $$(".pf-slot").forEach((el) => el.classList.remove("hover"));
        if (!ghost) return place(k, -1);
        const o = over(v);
        if (o >= 0) { ghost.remove(); return place(k, o); }
        const r = t.getBoundingClientRect();
        ghost.style.transition = "left .3s ease-in, top .3s ease-in";
        ghost.style.left = `${r.left + r.width / 2}px`; ghost.style.top = `${r.top + r.height / 2}px`;
        setTimeout(() => ghost.remove(), 320);
      };
      document.addEventListener("pointermove", move); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
    }

    $$(".pf-arr").forEach((a) => a.addEventListener("click", () => go(+a.dataset.d)));
    pc.addEventListener("click", () => { if (!busy) { C().say(word()); bump(pc, "wig"); } });
    $(".dm-x").addEventListener("click", () => box.remove());
    $$(".dm-slot").forEach((s) => s.addEventListener("click", () => {
      if (busy) return;
      const w = s.dataset.w;
      if (!s.classList.contains("got")) { C().say("What can it be?"); bump(s, "no"); return; }
      i = f.words.indexOf(w); setup(); showDone(); bump(frame, "slide"); C().say(w);
    }));
    box.addEventListener("click", (v) => { v.stopPropagation(); if (v.target === box) box.remove(); });
    setup(); shelf();
    if (found(f).has(word())) showDone();
    root.appendChild(box);
    C().say(`Spell it! ${word()}!`);
  }

  FRAMES.forEach((f) => X.PLACES.vocab.critters.push({ s: f.s, x: f.x, y: f.y, k: 1.6, art: mini(f), still: true, cls: `dm-mini dm-${f.id}`, tap: () => open(f) }));

  // (the eyes, shelf, ✕, NEW! and the party reuse the dial machine's CSS: js/explore-dials.js)
  const css = document.createElement("style");
  const U = "min(.9vw,1.25vh)";
  css.textContent = `
#explore .pf{position:absolute;inset:0;z-index:985;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;--u:${U};touch-action:none}
#explore .pf button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#explore .pf-in{position:relative;width:min(94vw,1100px);background:#fff3e0;border:6px solid #333;border-radius:32px;padding:calc(var(--u)*2) calc(var(--u)*3) calc(var(--u)*2.4);box-shadow:0 10px 0 rgba(0,0,0,.25);animation:dmIn .35s cubic-bezier(.3,1.5,.5,1)}
#explore .pf-board{position:relative;display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*3);margin-top:calc(var(--u)*6.5)}
#explore .pf-board .dm-top{margin-bottom:calc(var(--u)*-3)}
#explore .pf-frame{position:relative;width:calc(var(--u)*44);height:calc(var(--u)*25);background:#cfd8dc;border:calc(var(--u)*2.2) solid #ffca28;outline:5px solid #333;box-shadow:inset 0 0 0 4px #333,inset 0 0 0 calc(var(--u)*1.2) #f9a825;border-radius:10px;display:flex;align-items:center;justify-content:center;transition:background .8s}
#explore .pf-frame.won{background:#fffde7}
#explore .pf-frame.slide{animation:dmPop .35s ease-out}
#explore .pf .pf-pic{border:0;background:none;padding:0;font-size:calc(var(--u)*17);line-height:1}
#explore .pf-pic > span{display:inline-block;filter:grayscale(1) brightness(1.15) contrast(.6);opacity:.55;transition:filter .9s,opacity .9s}
#explore .pf-pic.col > span{filter:none;opacity:1}
#explore .pf-pic .pic-img{width:1.1em;height:1.1em}
#explore .pf-pic.yay > span{animation:pfJump .7s cubic-bezier(.3,1.6,.5,1)}
#explore .pf-pic.wig > span{animation:pfWig .5s}
@keyframes pfJump{40%{transform:translateY(-22%) scale(1.25)}}
@keyframes pfWig{25%{transform:rotate(-12deg)}75%{transform:rotate(12deg)}}
#explore .pf-slots,#explore .pf-tray{display:flex;justify-content:center;gap:calc(var(--u)*1.6);--s:min(calc(var(--u)*10),calc(var(--u)*66/var(--n)))}
#explore .pf-slots{margin-top:calc(var(--u)*2.4)}
#explore .pf-tray{margin-top:calc(var(--u)*2.2);min-height:var(--s)}
#explore .pf .pf-slot{position:relative;width:var(--s);height:var(--s);border:4px dashed #8d6e63;border-radius:12px;background:#efebe9;padding:0;display:flex;align-items:center;justify-content:center}
#explore .pf-slot.full{border-color:transparent;background:none}
#explore .pf-slot.hover{transform:scale(1.12);box-shadow:0 0 0 6px #ffeb3b}
#explore .pf-slot.drop{animation:pfDrop .3s cubic-bezier(.3,1.6,.5,1)}
#explore .pf-slot.no{animation:dmNo .35s}
#explore .pf-slot.bad .pf-tile{background:#ffcdd2;animation:dmNo .35s 2}
@keyframes pfDrop{from{transform:scale(.6)}}
#explore .pf .pf-tile{position:relative;width:var(--s);height:var(--s);border:4px solid #333;border-radius:12px;background:linear-gradient(#f8e3b8,#ecc98a);padding:0;display:flex;align-items:center;justify-content:center;box-shadow:0 5px 0 #a1887f;touch-action:none;user-select:none;-webkit-user-select:none;box-sizing:border-box}
#explore .pf-tile.in{width:100%;height:100%}
#explore .pf-tile.ok{background:linear-gradient(#c8e6c9,#a5d6a7);box-shadow:0 5px 0 #43a047}
#explore .pf-l{font-family:'Dash A',Arial Black,Arial Rounded MT Bold,sans-serif;font-weight:900;font-size:calc(var(--s)*.62);color:#333;line-height:1}
#explore .pf-tray .pf-tile.gone{visibility:hidden}
#explore .pf-tile.lift{opacity:.35}
#explore .pf-ghost{position:fixed;z-index:999;transform:translate(-50%,-50%) scale(1.2);pointer-events:none;box-shadow:0 10px 18px rgba(0,0,0,.35)}
#explore .pf-spark{position:absolute;left:50%;top:45%;pointer-events:none}
#explore .pf-spark i{position:absolute;font-style:normal;font-size:calc(var(--u)*5);animation:pfSpark 1.2s ease-out forwards;transform:rotate(var(--a)) translateY(0)}
@keyframes pfSpark{to{transform:rotate(var(--a)) translateY(calc(var(--u)*-22));opacity:0}}
#explore .pf .pf-arr{flex:0 0 auto;width:calc(var(--u)*9);height:calc(var(--u)*9);border:4px solid #333;border-radius:50%;background:#ffeb3b;font-size:calc(var(--u)*4);color:#333;padding:0;box-shadow:0 4px 0 rgba(0,0,0,.3)}
`;
  document.head.appendChild(css);
  window.PictureFrames = { FRAMES, open };
})();
