// 🚌 The Sentence Bus in Sight City (2026-12-14, your idea): a green googly-eyed bus at a bus stop on every
// city screen. Open it: a picture on a sign (🍎), and a bus pulls in whose windows spell a sentence, one word
// per passenger: "The | apple | is | [ ? ] ." One seat is empty. Three word passengers wait at the stop (red,
// blue, purple). The bus driver reads the whole sentence ("The apple is red."); drag the right passenger onto
// the empty seat, or tap them.
//  · Right: they hop on, the sentence is read, the picture jumps, BEEP BEEP, the bus drives off and the next
//    one pulls in with a new sentence.
//  · Wrong: they hop on, the silly sentence is read ("The apple is blue?"), the picture shakes, a ❓, and they
//    hop back off (greyed out).
// Each stop has 8 sentences with that screen's words (numbers + colours, actions + things, people + describing,
// questions + where). The wrong words are never right for the picture. Pictures done go on the shelf (saved per
// player: wwe.explore.bus = { stop id: [sentences] }). The Vocabulary Village version is planned as a train.
(function () {
  "use strict";
  const X = window.Explore;
  if (!X || !X.PLACES.city) return;
  const C = () => window.Core;
  const KEY = "wwe.explore.bus";
  const H = X.H;

  // [sentence with _ for the empty seat, picture, right word, [wrong words]]
  // Picture: emoji, or [thing, box, "in" | "on" | "out"] for a little where-scene.
  const STOPS = [
    { id: "bus-0", s: 0, x: 66, y: 84, color: "#43a047", lines: [
      ["The apple is _.", "🍎", "red", ["blue", "purple"]],
      ["I can see _ cats.", "🐱🐱🐱", "three", ["one", "five"]],
      ["The sun is _.", "☀️", "yellow", ["blue", "black"]],
      ["I have _ dogs.", "🐶🐶", "two", ["six", "one"]],
      ["The frog is _.", "🐸", "green", ["pink", "red"]],
      ["Look at the _ pig.", "🐷", "pink", ["green", "blue"]],
      ["I have _ hat.", "🎩", "one", ["four", "ten"]],
      ["The bear is _.", "🐻", "brown", ["purple", "green"]],
    ] },
    { id: "bus-1", s: 1, x: 66, y: 84, color: "#1e88e5", lines: [
      ["I can _.", "🏃", "run", ["sleep", "drink"]],
      ["The bird can _.", "🐦", "fly", ["dig", "draw"]],
      ["I _ my bike.", "🚲", "ride", ["eat", "drink"]],
      ["I _ milk.", "🥛", "drink", ["ride", "hop"]],
      ["I _ my hands.", "🧼", "wash", ["fly", "ride"]],
      ["The fish is in the _.", "🐟", "water", ["school", "day"]],
      ["I like to _.", "🎨", "draw", ["fly", "dig"]],
      ["I _ my teddy.", "🧸", "hug", ["dig", "drink"]],
    ] },
    { id: "bus-2", s: 2, x: 66, y: 84, color: "#8e24aa", lines: [
      ["_ is a girl.", "👧", "She", ["He", "We"]],
      ["_ is a boy.", "👦", "He", ["She", "They"]],
      ["The elephant is _.", "🐘", "big", ["little", "small"]],
      ["The mouse is _.", "🐭", "small", ["big", "fat"]],
      ["The ice cream is _.", "🍦", "cold", ["hot", "old"]],
      ["The fire is _.", "🔥", "hot", ["cold", "wet"]],
      ["This is _ cat.", "🐱", "my", ["he", "we"]],
      ["The snake is _.", "🐍", "long", ["fat", "little"]],
    ] },
    { id: "bus-3", s: 3, x: 66, y: 84, color: "#00897b", lines: [
      ["The cat is _ the box.", ["🐱", "📦", "in"], "in", ["on", "out"]],
      ["The cat is _ the box.", ["🐱", "📦", "on"], "on", ["in", "under"]],
      ["The balloon goes _.", "🎈", "up", ["down", "in"]],
      ["_ old are you?", "🎂", "How", ["Who", "What"]],
      ["_ is the time?", "🕰️", "What", ["Who", "How"]],
      ["_ is my dog?", "🔍", "Where", ["How", "Who"]],
      ["The rain comes _.", "🌧️", "down", ["up", "over"]],
      ["The dog is _ the box.", ["🐶", "📦", "out"], "out", ["in", "on"]],
    ] },
  ];
  const keyOf = (ln) => ln[0].replace("_", ln[2]);

  const load = () => { const v = C().storage.get(KEY, {}); return v && typeof v === "object" ? v : {}; };
  const done = (st) => new Set(load()[st.id] || []);
  function keep(st, k) { const v = load(), f = new Set(v[st.id] || []); if (f.has(k)) return false; f.add(k); v[st.id] = [...f]; C().storage.set(KEY, v); return true; }
  const shuffle = (a) => { a = [...a]; for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
  const HEADS = ["#ef5350", "#42a5f5", "#ab47bc", "#ffa726", "#66bb6a", "#26c6da", "#ec407a", "#ffee58"];
  const head = (c) => `<svg class="sb-head" viewBox="0 0 60 44" aria-hidden="true"><g stroke="#333" stroke-width="3"><path d="M6 44Q6 4 30 4Q54 4 54 44Z" fill="${c}"/>${H.eyes(22, 20, 7, 39, 20, 8)}<path d="M24 32Q30 38 36 32" fill="none"/></g></svg>`;
  const picHTML = (p) => Array.isArray(p) ? `<span class="sb-where ${p[2]}"><span class="t">${p[0]}</span><span class="b">${p[1]}</span></span>` : `<span class="sb-emo">${p}</span>`;
  const shelfPic = (p) => Array.isArray(p) ? `${p[0]}${p[1]}` : p;

  // The bus standing in the city (what you tap): a green bus with googly eyes and a bus stop sign
  const mini = (st) => `<svg viewBox="0 -4 120 104" aria-hidden="true"><g stroke="#333" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
    <path d="M8 98V22" stroke-width="4"/><circle cx="8" cy="16" r="9" fill="#fff"/><text x="8" y="21" font-size="12" text-anchor="middle" stroke="none">🚏</text>
    <rect x="18" y="38" width="98" height="46" rx="10" fill="${st.color}"/>
    ${[28, 48, 68].map((x, k) => `<rect x="${x}" y="46" width="16" height="16" rx="3" fill="${k === 1 ? "#fff9c4" : "#e3f2fd"}"${k === 1 ? ' stroke-dasharray="3 3"' : ""}/>`).join("")}
    <text x="56" y="59" font-size="12" font-weight="900" text-anchor="middle" stroke="none" fill="#e53935">?</text>
    <rect x="90" y="44" width="22" height="22" rx="4" fill="#b3e5fc"/>${H.eyes(96, 52, 4.5, 106, 52, 5)}
    <circle cx="112" cy="74" r="3" fill="#fff59d"/><path d="M22 72H86" stroke="#fff" stroke-width="3"/>
    <circle cx="38" cy="86" r="9" fill="#333"/><circle cx="38" cy="86" r="3.5" fill="#bdbdbd"/><circle cx="96" cy="86" r="9" fill="#333"/><circle cx="96" cy="86" r="3.5" fill="#bdbdbd"/>
  </g></svg>`;

  function open(st) {
    const root = document.getElementById("explore");
    if (!root || root.querySelector(".sb")) return;
    const order = shuffle(st.lines.map((_, k) => k));
    // unfinished sentences first
    const f0 = done(st); order.sort((a, b) => f0.has(keyOf(st.lines[a])) - f0.has(keyOf(st.lines[b])));
    let n = 0, busy = false, ln = null;
    const box = document.createElement("div"); box.className = "sb";
    box.innerHTML = `<div class="sb-in">
      <div class="sb-top"><button class="sb-sign"><span class="sb-pic"></span></button><button class="sb-say" aria-label="read it again">🔊</button></div>
      <div class="sb-road"><div class="sb-bus" style="--bc:${st.color}"><div class="sb-seats"></div><div class="sb-front"><span class="dm-eye"><i></i></span><span class="dm-eye r"><i></i></span></div><i class="sb-wheel a"></i><i class="sb-wheel b"></i></div></div>
      <div class="sb-stop"><span class="sb-pole">🚏</span><div class="sb-queue"></div></div>
      <div class="dm-shelf">${st.lines.map((l) => `<button class="dm-slot" data-k="${keyOf(l)}"><span class="dm-pic">${shelfPic(l[1])}</span></button>`).join("")}<span class="dm-count"></span></div>
      <button class="dm-x" aria-label="close">✕</button></div>`;
    const $ = (s) => box.querySelector(s), $$ = (s) => [...box.querySelectorAll(s)];
    const bus = $(".sb-bus"), seats = $(".sb-seats"), queue = $(".sb-queue"), pic = $(".sb-pic");
    const bump = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
    const full = (w) => ln[0].replace("_", w);
    const read = () => C().say(full(ln[2]));

    // A new bus pulls in with the next sentence
    function arrive() {
      ln = st.lines[order[n % order.length]];
      const toks = ln[0].split(" ");
      const cols = shuffle(HEADS);
      seats.innerHTML = toks.map((t, k) => {
        if (t.startsWith("_")) return `<span class="sb-seat gap"><span class="sb-word">?</span></span>${t.slice(1) ? `<span class="sb-punct">${t.slice(1)}</span>` : ""}`;
        return `<span class="sb-seat">${head(cols[k % cols.length])}<span class="sb-word">${t}</span></span>`;
      }).join("");
      seats.style.setProperty("--n", toks.length);
      pic.innerHTML = picHTML(ln[1]);
      queue.innerHTML = shuffle([ln[2], ...ln[3]]).map((w, k) => `<button class="sb-wait" data-w="${w}" style="--d:${k * 0.12}s">${head(HEADS[(k * 3 + n) % HEADS.length])}<span class="sb-word">${w}</span></button>`).join("");
      $$(".sb-wait").forEach((b) => b.addEventListener("pointerdown", (ev) => grab(ev, b)));
      bus.classList.remove("leave"); bump(bus, "come");
      C().sfx.tone(180, 0.4, "sawtooth", 0.03);
      busy = true;
      setTimeout(() => { busy = false; if (box.isConnected) read(); }, 900);
    }
    // A passenger gets on: right, or a silly sentence
    function board(b) {
      if (busy || b.classList.contains("off")) return;
      busy = true;
      const w = b.dataset.w, gap = $(".sb-seat.gap");
      gap.innerHTML = b.innerHTML; gap.classList.add("full"); b.classList.add("gone"); bump(gap, "drop");
      C().sfx.tone(300, 0.08, "sine", 0.2);
      if (w === ln[2]) {
        gap.classList.add("right");
        C().say(full(w)); bump(pic, "yay");
        setTimeout(() => {
          if (!box.isConnected) return;
          C().sfx.happy();
          const isNew = keep(st, keyOf(ln));
          if (isNew) {
            shelf(); const s = $(`.dm-slot[data-k="${keyOf(ln)}"]`); if (s) bump(s, "just");
            const nw = document.createElement("span"); nw.className = "dm-new"; nw.textContent = "NEW!"; $(".sb-sign").appendChild(nw); setTimeout(() => nw.remove(), 1800);
            if (st.lines.every((l) => done(st).has(keyOf(l)))) setTimeout(allDone, 1400);
          }
          [660, 660].forEach((f, j) => C().sfx.tone(f, 0.12, "square", 0.05, 0.3 + j * 0.2)); // BEEP BEEP
          setTimeout(() => { bus.classList.add("leave"); queue.innerHTML = ""; }, 700);
          setTimeout(() => { if (box.isConnected) { n++; arrive(); } }, 2100);
        }, 1600);
      } else {
        gap.classList.add("silly");
        C().say(`${full(w).replace(/[.!?]$/, "")}?`);
        setTimeout(() => {
          if (!box.isConnected) return;
          bump(pic, "shake");
          const q = document.createElement("span"); q.className = "sb-q"; q.textContent = "❓"; $(".sb-sign").appendChild(q); setTimeout(() => q.remove(), 1200);
          [300, 200].forEach((f, j) => C().sfx.tone(f, 0.12, "square", 0.05, j * 0.12));
        }, 900);
        setTimeout(() => {
          if (!box.isConnected) return;
          gap.className = "sb-seat gap"; gap.innerHTML = `<span class="sb-word">?</span>`;
          b.classList.remove("gone"); b.classList.add("off"); b.disabled = true;
          busy = false; read();
        }, 2200);
      }
    }
    function shelf() {
      const f = done(st);
      $$(".dm-slot").forEach((s) => s.classList.toggle("got", f.has(s.dataset.k)));
      $(".dm-count").textContent = `${st.lines.filter((l) => f.has(keyOf(l))).length} / ${st.lines.length}`;
    }
    function allDone() {
      C().sfx.fanfare(); C().say("Wow! You fixed every sentence!");
      const c = document.createElement("div"); c.className = "dm-party";
      c.innerHTML = [...Array(18).keys()].map((k) => `<i style="--x:${(k * 37) % 100}%;--d:${(k % 6) * 0.12}s">${["🎉", "⭐", "🚌"][k % 3]}</i>`).join("");
      $(".sb-in").appendChild(c); setTimeout(() => c.remove(), 2600);
    }

    // ✋ Drag a passenger onto the empty seat (a tap just sends them)
    function grab(ev, t) {
      if (busy || t.classList.contains("off")) return;
      ev.preventDefault();
      const x0 = ev.clientX, y0 = ev.clientY;
      let ghost = null;
      const gap = () => $(".sb-seat.gap");
      const near = (v) => { const g = gap(); if (!g) return false; const r = g.getBoundingClientRect(), pad = r.width * 0.7; return v.clientX > r.left - pad && v.clientX < r.right + pad && v.clientY > r.top - pad && v.clientY < r.bottom + pad; };
      const move = (v) => {
        if (!ghost && Math.hypot(v.clientX - x0, v.clientY - y0) < 10) return;
        if (!ghost) { const r = t.getBoundingClientRect(); ghost = t.cloneNode(true); ghost.className = "sb-wait sb-ghost"; ghost.style.width = `${r.width}px`; box.appendChild(ghost); t.classList.add("lift"); }
        ghost.style.left = `${v.clientX}px`; ghost.style.top = `${v.clientY}px`;
        const g = gap(); if (g) g.classList.toggle("hover", near(v));
      };
      const up = (v) => {
        document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up);
        t.classList.remove("lift"); const g = gap(); if (g) g.classList.remove("hover");
        if (!ghost) return board(t);
        ghost.remove();
        if (near(v)) board(t);
      };
      document.addEventListener("pointermove", move); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
    }

    $(".sb-say").addEventListener("click", () => { if (ln) read(); });
    $(".sb-sign").addEventListener("click", () => { if (ln) { read(); bump(pic, "yay"); } });
    seats.addEventListener("click", (v) => { const w = v.target.closest(".sb-seat:not(.gap) .sb-word, .sb-seat.full .sb-word"); if (w && !busy) C().say(w.textContent); });
    $(".dm-x").addEventListener("click", () => box.remove());
    $$(".dm-slot").forEach((s) => s.addEventListener("click", () => {
      if (!s.classList.contains("got")) { C().say("Which one can it be?"); bump(s, "no"); return; }
      C().say(s.dataset.k); bump(s, "just");
    }));
    box.addEventListener("click", (v) => { v.stopPropagation(); if (v.target === box) box.remove(); });
    root.appendChild(box);
    shelf(); arrive();
  }

  STOPS.forEach((st) => X.PLACES.city.critters.push({ s: st.s, x: st.x, y: st.y, k: 1.7, art: mini(st), still: true, cls: `dm-mini dm-${st.id}`, tap: () => open(st) }));

  // (the eyes, shelf, ✕, NEW! and the party reuse the dial machine's CSS: js/explore-dials.js)
  const css = document.createElement("style");
  const U = "min(.9vw,1.25vh)";
  css.textContent = `
#explore .sb{position:absolute;inset:0;z-index:985;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;--u:${U};touch-action:none}
#explore .sb button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#explore .sb-in{position:relative;width:min(94vw,1100px);background:#e3f2fd;border:6px solid #333;border-radius:32px;padding:calc(var(--u)*2) calc(var(--u)*3) calc(var(--u)*2.4);box-shadow:0 10px 0 rgba(0,0,0,.25);animation:dmIn .35s cubic-bezier(.3,1.5,.5,1)}
#explore .sb-top{display:flex;justify-content:center;align-items:center;gap:calc(var(--u)*3)}
#explore .sb .sb-sign{position:relative;width:calc(var(--u)*30);height:calc(var(--u)*18);background:#fff;border:5px solid #333;border-radius:16px;padding:0;display:flex;align-items:center;justify-content:center}
#explore .sb-pic{display:inline-block;font-size:calc(var(--u)*11);line-height:1;white-space:nowrap}
#explore .sb-pic .pic-img{width:1.1em;height:1.1em}
#explore .sb-pic.yay{animation:sbJump .6s cubic-bezier(.3,1.6,.5,1)}
#explore .sb-pic.shake{animation:dmNo .4s 2}
@keyframes sbJump{40%{transform:translateY(-22%) scale(1.2)}}
#explore .sb-emo{display:inline-block}
#explore .sb-where{position:relative;display:inline-block;width:1.6em;height:1.2em}
#explore .sb-where .t,#explore .sb-where .b{position:absolute;line-height:1}
#explore .sb-where .b{left:.3em;bottom:0;font-size:1em;z-index:2}
#explore .sb-where .t{font-size:.6em;z-index:1}
#explore .sb-where.in .t{left:.75em;bottom:.55em;z-index:1}
#explore .sb-where.in .b{z-index:2;clip-path:inset(30% 0 0 0)}
#explore .sb-where.on .t{left:.75em;bottom:.95em;z-index:3}
#explore .sb-where.out .t{left:-.4em;bottom:0;z-index:3}
#explore .sb-q{position:absolute;right:6%;top:6%;font-size:calc(var(--u)*7);animation:dmPop .4s}
#explore .sb .sb-say{width:calc(var(--u)*9);height:calc(var(--u)*9);border:4px solid #333;border-radius:50%;background:#ffeb3b;font-size:calc(var(--u)*4.4);padding:0;box-shadow:0 4px 0 rgba(0,0,0,.3)}
#explore .sb-road{position:relative;overflow:hidden;margin-left:calc(var(--u)*-3);margin-right:calc(var(--u)*-3);margin-top:calc(var(--u)*2);padding-bottom:calc(var(--u)*3.2);background:linear-gradient(transparent calc(100% - var(--u)*3.2),#616161 0);display:flex;justify-content:center}
#explore .sb-bus{position:relative;display:flex;align-items:stretch;background:var(--bc);border:5px solid #333;border-radius:20px 26px 14px 14px;padding:calc(var(--u)*1.2) 0 calc(var(--u)*3.6) calc(var(--u)*1.6)}
#explore .sb-bus.come{animation:sbCome .9s cubic-bezier(.2,.8,.3,1)}
#explore .sb-bus.leave{transform:translateX(130vw);transition:transform 1.3s cubic-bezier(.6,0,.9,.6)}
@keyframes sbCome{from{transform:translateX(-130vw)}}
#explore .sb-seats{display:flex;align-items:flex-end;gap:calc(var(--u)*.8)}
#explore .sb-seat{position:relative;min-width:calc(var(--u)*10);height:calc(var(--u)*15);background:#e3f2fd;border:4px solid #333;border-radius:10px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0 calc(var(--u)*.8) calc(var(--u)*.8);box-sizing:border-box;cursor:pointer}
#explore .sb-seat.gap{background:#fff9c4;border-style:dashed;border-color:#e53935;justify-content:center}
#explore .sb-seat.gap .sb-word{color:#e53935}
#explore .sb-seat.full{border-style:solid;border-color:#333;background:#fff;justify-content:flex-end}
#explore .sb-seat.right{background:#c8e6c9}
#explore .sb-seat.right .sb-word{color:#2e7d32}
#explore .sb-seat.silly{background:#ffcdd2}
#explore .sb-seat.hover{transform:scale(1.1);box-shadow:0 0 0 6px #ffeb3b}
#explore .sb-seat.drop{animation:sbDrop .35s cubic-bezier(.3,1.6,.5,1)}
@keyframes sbDrop{from{transform:translateY(-40%)}}
#explore .sb-head{width:calc(var(--u)*7);display:block}
#explore .sb-word{font-family:'Dash A',Arial Black,Arial Rounded MT Bold,sans-serif;font-weight:900;font-size:calc(var(--u)*4.4);color:#333;line-height:1.1;white-space:nowrap}
#explore .sb-punct{align-self:flex-end;font:900 calc(var(--u)*8) Arial Black,sans-serif;color:#fff;-webkit-text-stroke:2px #333;line-height:1;margin:0 calc(var(--u)*-.2)}
#explore .sb-front{position:relative;width:calc(var(--u)*11);margin-left:calc(var(--u)*1.2);background:#b3e5fc;border-left:4px solid #333;border-radius:0 18px 0 0;display:flex;justify-content:center;gap:calc(var(--u)*.6);padding-top:calc(var(--u)*2)}
#explore .sb-front .dm-eye{width:calc(var(--u)*4.2);height:calc(var(--u)*4.2);border-width:3px}
#explore .sb-front .dm-eye.r{width:calc(var(--u)*4.8);height:calc(var(--u)*4.8)}
#explore .sb-wheel{position:absolute;bottom:calc(var(--u)*-3.4);width:calc(var(--u)*6.4);height:calc(var(--u)*6.4);border-radius:50%;background:radial-gradient(#bdbdbd 30%,#333 32%);border:3px solid #333}
#explore .sb-wheel.a{left:12%}#explore .sb-wheel.b{right:10%}
#explore .sb-stop{display:flex;align-items:flex-end;justify-content:center;gap:calc(var(--u)*2);margin-top:calc(var(--u)*1.6)}
#explore .sb-pole{font-size:calc(var(--u)*8);line-height:1}
#explore .sb-queue{display:flex;gap:calc(var(--u)*2.4)}
#explore .sb .sb-wait{display:flex;flex-direction:column;align-items:center;background:#fff;border:4px solid #333;border-radius:14px;padding:calc(var(--u)*.6) calc(var(--u)*1.6) calc(var(--u)*.8);box-shadow:0 5px 0 rgba(0,0,0,.25);touch-action:none;user-select:none;-webkit-user-select:none;animation:sbHop .9s var(--d,0s) ease-in-out infinite alternate}
@keyframes sbHop{to{transform:translateY(-6%)}}
#explore .sb-wait .sb-word{font-size:calc(var(--u)*5.2)}
#explore .sb-wait.gone{visibility:hidden}
#explore .sb-wait.off{opacity:.3;animation:none}
#explore .sb-wait.lift{opacity:.35}
#explore .sb .dm-pic{font-size:calc(var(--u)*2.6);white-space:nowrap;letter-spacing:-.2em}
#explore .sb-ghost{position:fixed;z-index:999;transform:translate(-50%,-50%) scale(1.1);pointer-events:none;animation:none !important}
`;
  document.head.appendChild(css);
  window.SentenceBus = { STOPS, open };
})();
