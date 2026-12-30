// 🚂 The Sentence Train in Vocabulary Village (2026-12-14, your idea: the Sight City Sentence Bus, repackaged
// for the picture words). A googly-eyed steam train at a little station on every village screen. Open it: a
// train pulls in whose wagons spell a sentence, one word per wagon, and one wagon is empty: "The | [ ? ] | says
// | moo." The driver reads it with "what" in the gap ("The what says moo?"). Three crates wait on the
// platform, each a PICTURE word (🐮 cow, 🐷 pig, 🦆 duck): the clue is what the sentence means, and the picture
// sign at the top stays a ❓ until it's solved. Drag a crate onto the empty wagon, or tap it.
//  · Right: it's loaded (green), the sentence is read, the picture pops up big on the sign, CHOO CHOO, the
//    train pulls out and the next one comes in.
//  · Wrong: the silly sentence is read ("The pig says moo?"), the sign shows the wrong picture shaking with a
//    ❓, and the crate is put back (greyed out).
// 8 sentences a screen with that screen's VOCAB topics (data/lists.js `vocab`), the wrong words from the same
// topics and never right for the sentence. Finished ones go on the shelf (saved per player:
// wwe.explore.train = { train id: [sentences] }). Built like js/explore-bus.js (its CSS class names start st-).
(function () {
  "use strict";
  const X = window.Explore;
  if (!X || !X.PLACES.vocab) return;
  const C = () => window.Core;
  const KEY = "wwe.explore.train";
  const H = X.H;
  const list = (window.WORD_LISTS || []).find((l) => l.id === "vocab") || { items: [] };
  const pic = (w) => (list.items.find((it) => it.text === w) || {}).emoji || "✨";

  // [sentence with _ for the empty wagon, right word, [wrong words]]
  const TRAINS = [
    { id: "train-pets", s: 0, x: 88, y: 43, color: "#e53935", lines: [
      ["The _ says moo.", "cow", ["pig", "duck"]], ["The _ says woof.", "dog", ["cat", "fish"]],
      ["The _ lays eggs.", "hen", ["cow", "pig"]], ["The _ says oink.", "pig", ["sheep", "horse"]],
      ["I ride a _.", "horse", ["mouse", "frog"]], ["The _ says baa.", "sheep", ["hen", "cow"]],
      ["The _ eats cheese.", "mouse", ["horse", "cow"]], ["The farmer drives a _.", "tractor", ["rabbit", "chick"]],
    ] },
    { id: "train-wild", s: 1, x: 88, y: 43, color: "#fb8c00", lines: [
      ["The _ has a long neck.", "giraffe", ["lion", "bear"]], ["The _ has stripes.", "zebra", ["bear", "hippo"]],
      ["The _ eats bananas.", "monkey", ["shark", "snake"]], ["The _ swims in the sea.", "shark", ["camel", "lion"]],
      ["The _ says roar.", "lion", ["snake", "penguin"]], ["I drink _.", "milk", ["pizza", "egg"]],
      ["The rabbit eats a _.", "carrot", ["pizza", "cake"]], ["Happy birthday! Here is a _.", "cake", ["egg", "rice"]],
    ] },
    { id: "train-home", s: 2, x: 88, y: 43, color: "#6d4c41", lines: [
      ["I sleep in my _.", "bed", ["cup", "door"]], ["I drink from a _.", "cup", ["bed", "lamp"]],
      ["I open the _.", "door", ["spoon", "bath"]], ["I wash in the _.", "bath", ["sofa", "phone"]],
      ["I eat soup with a _.", "spoon", ["key", "bed"]], ["I sit on the _.", "sofa", ["lamp", "cup"]],
      ["The _ is very little.", "baby", ["grandpa", "uncle"]], ["Mum and _ are my parents.", "dad", ["baby", "sister"]],
    ] },
    { id: "train-class", s: 3, x: 88, y: 43, color: "#1e88e5", lines: [
      ["I write with a _.", "pencil", ["chair", "globe"]], ["I read a _.", "book", ["shoes", "clock"]],
      ["I sit on a _.", "chair", ["ruler", "map"]], ["I cut paper with _.", "scissors", ["crayon", "bell"]],
      ["I wear _ on my feet.", "shoes", ["gloves", "hat"]], ["I wear a _ on my head.", "hat", ["dress", "socks"]],
      ["I wear _ on my hands.", "gloves", ["boots", "jeans"]], ["The _ says ring ring.", "bell", ["book", "paper"]],
    ] },
    { id: "train-body", s: 4, x: 88, y: 43, color: "#8e24aa", lines: [
      ["I see with my _.", "eyes", ["ears", "feet"]], ["I hear with my _.", "ears", ["eyes", "hands"]],
      ["I smell with my _.", "nose", ["arm", "leg"]], ["I walk with my _.", "feet", ["ears", "nose"]],
      ["I clap my _.", "hands", ["feet", "ears"]], ["I need my umbrella. It is _.", "rainy", ["sunny", "windy"]],
      ["Let's make a snowman! It is _.", "snowy", ["sunny", "rainy"]], ["I need my sunglasses. It is _.", "sunny", ["snowy", "foggy"]],
    ] },
    { id: "train-go", s: 5, x: 88, y: 43, color: "#00897b", lines: [
      ["The _ flies in the sky.", "plane", ["bus", "boat"]], ["The _ goes on the sea.", "boat", ["car", "train"]],
      ["The _ goes choo choo.", "train", ["bike", "taxi"]], ["The _ goes to the moon.", "rocket", ["bus", "scooter"]],
      ["I pedal my _.", "bike", ["truck", "ship"]], ["We go to school on the _.", "bus", ["rocket", "ship"]],
      ["The _ carries big boxes.", "truck", ["bike", "scooter"]], ["The _ takes sick people to hospital.", "ambulance", ["taxi", "ship"]],
    ] },
  ];
  const keyOf = (ln) => ln[0].replace("_", ln[1]);

  const load = () => { const v = C().storage.get(KEY, {}); return v && typeof v === "object" ? v : {}; };
  const done = (t) => new Set(load()[t.id] || []);
  function keep(t, k) { const v = load(), f = new Set(v[t.id] || []); if (f.has(k)) return false; f.add(k); v[t.id] = [...f]; C().storage.set(KEY, v); return true; }
  const shuffle = (a) => { a = [...a]; for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
  const WAGONS = ["#ef5350", "#42a5f5", "#ffca28", "#66bb6a", "#ab47bc", "#26c6da", "#ff7043", "#ec407a"];

  // The steam engine (front view from the side, facing left): googly eyes on the boiler, a big grin
  const ENGINE = (c) => `<svg class="st-eng" viewBox="0 0 120 100" aria-hidden="true"><g stroke="#333" stroke-width="3.5" stroke-linejoin="round">
    <rect x="20" y="20" width="14" height="22" fill="#424242"/><path d="M14 20H40" stroke-width="5"/>
    <rect x="8" y="40" width="74" height="38" rx="16" fill="${c}"/><rect x="70" y="14" width="44" height="64" rx="6" fill="${c}"/><rect x="78" y="22" width="28" height="22" rx="4" fill="#b3e5fc"/>
    ${H.eyes(30, 54, 7, 50, 54, 8)}<path d="M28 66Q40 76 54 66Z" fill="#7a1a2a"/><path d="M2 76L14 64V80Z" fill="#9e9e9e"/>
    <circle cx="28" cy="86" r="11" fill="#333"/><circle cx="28" cy="86" r="4" fill="#bdbdbd"/><circle cx="62" cy="86" r="11" fill="#333"/><circle cx="62" cy="86" r="4" fill="#bdbdbd"/><circle cx="96" cy="86" r="11" fill="#333"/><circle cx="96" cy="86" r="4" fill="#bdbdbd"/></g></svg>`;
  // The train standing in the village (what you tap)
  const mini = (t) => `<svg viewBox="0 -4 130 104" aria-hidden="true"><g stroke="#333" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
    <path d="M2 96H128" stroke="#795548" stroke-width="4"/><path d="M10 92V100M30 92V100M50 92V100M70 92V100M90 92V100M110 92V100" stroke="#8d6e63" stroke-width="3"/>
    <circle cx="22" cy="20" r="8" fill="#eee"/><circle cx="32" cy="10" r="6" fill="#eee"/>
    <rect x="16" y="28" width="10" height="16" fill="#424242"/><rect x="8" y="42" width="44" height="34" rx="12" fill="${t.color}"/><rect x="42" y="30" width="24" height="46" rx="4" fill="${t.color}"/>
    ${H.eyes(20, 54, 5, 34, 54, 6)}<path d="M18 64Q26 70 36 64Z" fill="#7a1a2a"/>
    <rect x="70" y="50" width="54" height="26" rx="4" fill="#fff9c4" stroke-dasharray="4 3"/><text x="97" y="70" font-size="18" font-weight="900" text-anchor="middle" stroke="none" fill="#e53935">?</text>
    <circle cx="22" cy="84" r="8" fill="#333"/><circle cx="54" cy="84" r="8" fill="#333"/><circle cx="82" cy="84" r="8" fill="#333"/><circle cx="112" cy="84" r="8" fill="#333"/>
  </g></svg>`;

  function open(t) {
    const root = document.getElementById("explore");
    if (!root || root.querySelector(".stn")) return;
    const f0 = done(t);
    const order = shuffle(t.lines.map((_, k) => k)).sort((a, b) => f0.has(keyOf(t.lines[a])) - f0.has(keyOf(t.lines[b])));
    let n = 0, busy = false, ln = null;
    const box = document.createElement("div"); box.className = "stn";
    box.innerHTML = `<div class="st-in">
      <div class="st-top"><button class="st-sign"><span class="st-pic"></span></button><button class="st-say" aria-label="read it again">🔊</button></div>
      <div class="st-track"><div class="st-train"><div class="st-wagons"></div>${ENGINE(t.color)}</div></div>
      <div class="st-plat"><div class="st-crates"></div></div>
      <div class="dm-shelf">${t.lines.map((l) => `<button class="dm-slot" data-k="${keyOf(l)}"><span class="dm-pic">${pic(l[1])}</span></button>`).join("")}<span class="dm-count"></span></div>
      <button class="dm-x" aria-label="close">✕</button></div>`;
    const $ = (s) => box.querySelector(s), $$ = (s) => [...box.querySelectorAll(s)];
    const train = $(".st-train"), wagons = $(".st-wagons"), crates = $(".st-crates"), sign = $(".st-pic");
    const bump = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
    const full = (w) => ln[0].replace("_", w);
    const ask = () => C().say(full("what").replace(/[.!]$/, "?"));
    const setSign = (h) => { sign.innerHTML = `<span>${h}</span>`; };

    // A new train pulls in (from the right: the engine leads, on the left)
    function arrive() {
      ln = t.lines[order[n % order.length]];
      const cols = shuffle(WAGONS);
      wagons.innerHTML = ln[0].split(" ").map((w, k) => w.startsWith("_")
        ? `<span class="st-wag gap"><span class="st-load"><span class="st-word">?</span></span>${w.slice(1) ? `<span class="st-punct">${w.slice(1)}</span>` : ""}</span>`
        : `<span class="st-wag" style="--wc:${cols[k % cols.length]}"><span class="st-word">${w}</span></span>`).join("");
      setSign("❓");
      crates.innerHTML = shuffle([ln[1], ...ln[2]]).map((w, k) => `<button class="st-crate" data-w="${w}" style="--d:${k * 0.15}s"><span class="st-cpic">${pic(w)}</span><span class="st-word">${w}</span></button>`).join("");
      $$(".st-crate").forEach((b) => b.addEventListener("pointerdown", (ev) => grab(ev, b)));
      train.classList.remove("leave"); bump(train, "come");
      C().sfx.tone(220, 0.5, "sawtooth", 0.03);
      busy = true;
      setTimeout(() => { busy = false; if (box.isConnected) ask(); }, 1000);
    }
    function load1(b) {
      if (busy || b.classList.contains("off")) return;
      busy = true;
      const w = b.dataset.w, gap = $(".st-wag.gap .st-load");
      gap.innerHTML = `<span class="st-cpic">${pic(w)}</span><span class="st-word">${w}</span>`; gap.parentNode.classList.add("full"); b.classList.add("gone"); bump(gap, "drop");
      C().sfx.tone(160, 0.1, "sine", 0.25);
      if (w === ln[1]) {
        gap.parentNode.classList.add("right");
        setSign(pic(w)); bump(sign, "yay");
        C().say(full(w));
        setTimeout(() => {
          if (!box.isConnected) return;
          C().sfx.happy();
          if (keep(t, keyOf(ln))) {
            shelf(); const s = $(`.dm-slot[data-k="${keyOf(ln)}"]`); if (s) bump(s, "just");
            const nw = document.createElement("span"); nw.className = "dm-new"; nw.textContent = "NEW!"; $(".st-sign").appendChild(nw); setTimeout(() => nw.remove(), 1800);
            if (t.lines.every((l) => done(t).has(keyOf(l)))) setTimeout(allDone, 1400);
          }
          C().say("Choo choo!");
          [440, 554].forEach((f, j) => C().sfx.tone(f, 0.3, "triangle", 0.06, 0.2 + j * 0.35)); // whistle
          setTimeout(() => { train.classList.add("leave"); crates.innerHTML = ""; }, 600);
          setTimeout(() => { if (box.isConnected) { n++; arrive(); } }, 2200);
        }, 1700);
      } else {
        gap.parentNode.classList.add("silly");
        C().say(`${full(w).replace(/[.!?]$/, "")}?`);
        setTimeout(() => {
          if (!box.isConnected) return;
          setSign(pic(w)); bump(sign, "shake");
          const q = document.createElement("span"); q.className = "st-q"; q.textContent = "❓"; $(".st-sign").appendChild(q); setTimeout(() => q.remove(), 1300);
          [300, 200].forEach((f, j) => C().sfx.tone(f, 0.12, "square", 0.05, j * 0.12));
        }, 900);
        setTimeout(() => {
          if (!box.isConnected) return;
          gap.parentNode.className = "st-wag gap"; gap.innerHTML = `<span class="st-word">?</span>`;
          setSign("❓");
          b.classList.remove("gone"); b.classList.add("off"); b.disabled = true;
          busy = false; ask();
        }, 2400);
      }
    }
    function shelf() {
      const f = done(t);
      $$(".dm-slot").forEach((s) => s.classList.toggle("got", f.has(s.dataset.k)));
      $(".dm-count").textContent = `${t.lines.filter((l) => f.has(keyOf(l))).length} / ${t.lines.length}`;
    }
    function allDone() {
      C().sfx.fanfare(); C().say("Wow! You finished every sentence!");
      const c = document.createElement("div"); c.className = "dm-party";
      c.innerHTML = [...Array(18).keys()].map((k) => `<i style="--x:${(k * 37) % 100}%;--d:${(k % 6) * 0.12}s">${["🎉", "⭐", "🚂"][k % 3]}</i>`).join("");
      $(".st-in").appendChild(c); setTimeout(() => c.remove(), 2600);
    }

    // ✋ Drag a crate onto the empty wagon (a tap just loads it)
    function grab(ev, b) {
      if (busy || b.classList.contains("off")) return;
      ev.preventDefault();
      const x0 = ev.clientX, y0 = ev.clientY;
      let ghost = null;
      const gap = () => $(".st-wag.gap");
      const near = (v) => { const g = gap(); if (!g) return false; const r = g.getBoundingClientRect(), pad = r.width * 0.6; return v.clientX > r.left - pad && v.clientX < r.right + pad && v.clientY > r.top - pad && v.clientY < r.bottom + pad; };
      const move = (v) => {
        if (!ghost && Math.hypot(v.clientX - x0, v.clientY - y0) < 10) return;
        if (!ghost) { const r = b.getBoundingClientRect(); ghost = b.cloneNode(true); ghost.className = "st-crate st-ghost"; ghost.style.width = `${r.width}px`; box.appendChild(ghost); b.classList.add("lift"); }
        ghost.style.left = `${v.clientX}px`; ghost.style.top = `${v.clientY}px`;
        const g = gap(); if (g) g.classList.toggle("hover", near(v));
      };
      const up = (v) => {
        document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up);
        b.classList.remove("lift"); const g = gap(); if (g) g.classList.remove("hover");
        if (!ghost) return load1(b);
        ghost.remove();
        if (near(v)) load1(b);
      };
      document.addEventListener("pointermove", move); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
    }

    $(".st-say").addEventListener("click", () => { if (ln && !busy) ask(); });
    $(".st-sign").addEventListener("click", () => { if (ln && !busy) ask(); });
    wagons.addEventListener("click", (v) => { const w = v.target.closest(".st-wag:not(.gap) .st-word, .st-wag.full .st-word"); if (w && !busy) C().say(w.textContent); });
    $(".dm-x").addEventListener("click", () => box.remove());
    $$(".dm-slot").forEach((s) => s.addEventListener("click", () => {
      if (!s.classList.contains("got")) { C().say("Which one can it be?"); bump(s, "no"); return; }
      C().say(s.dataset.k); bump(s, "just");
    }));
    box.addEventListener("click", (v) => { v.stopPropagation(); if (v.target === box) box.remove(); });
    root.appendChild(box);
    shelf(); arrive();
  }

  TRAINS.forEach((t) => X.PLACES.vocab.critters.push({ s: t.s, x: t.x, y: t.y, k: 1.7, art: mini(t), still: true, cls: `dm-mini dm-${t.id}`, tap: () => open(t) }));

  // (the shelf, ✕, NEW! and the party reuse the dial machine's CSS: js/explore-dials.js)
  const css = document.createElement("style");
  const U = "min(.9vw,1.25vh)";
  css.textContent = `
#explore .stn{position:absolute;inset:0;z-index:985;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;--u:${U};touch-action:none}
#explore .stn button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#explore .st-in{position:relative;width:min(94vw,1100px);background:#f1f8e9;border:6px solid #333;border-radius:32px;padding:calc(var(--u)*2) calc(var(--u)*3) calc(var(--u)*2.4);box-shadow:0 10px 0 rgba(0,0,0,.25);animation:dmIn .35s cubic-bezier(.3,1.5,.5,1)}
#explore .st-top{display:flex;justify-content:center;align-items:center;gap:calc(var(--u)*3)}
#explore .stn .st-sign{position:relative;width:calc(var(--u)*24);height:calc(var(--u)*17);background:#fff;border:5px solid #333;border-radius:16px;padding:0;display:flex;align-items:center;justify-content:center}
#explore .st-pic{font-size:calc(var(--u)*11);line-height:1}
#explore .st-pic > span{display:inline-block}
#explore .st-pic .pic-img{width:1.1em;height:1.1em}
#explore .st-pic.yay > span{animation:stJump .6s cubic-bezier(.3,1.6,.5,1)}
#explore .st-pic.shake > span{animation:dmNo .4s 2}
@keyframes stJump{0%{transform:scale(.3)}50%{transform:translateY(-18%) scale(1.25)}}
#explore .st-q{position:absolute;right:4%;top:4%;font-size:calc(var(--u)*7);animation:dmPop .4s}
#explore .stn .st-say{width:calc(var(--u)*9);height:calc(var(--u)*9);border:4px solid #333;border-radius:50%;background:#ffeb3b;font-size:calc(var(--u)*4.4);padding:0;box-shadow:0 4px 0 rgba(0,0,0,.3)}
#explore .st-track{position:relative;overflow:hidden;margin:calc(var(--u)*2) calc(var(--u)*-3) 0;padding:0 calc(var(--u)*2) calc(var(--u)*2.6);display:flex;justify-content:center;
  background:linear-gradient(transparent calc(100% - var(--u)*2.6),#8d6e63 0,#8d6e63 calc(100% - var(--u)*1.6),#bcaaa4 0),repeating-linear-gradient(90deg,transparent 0 calc(var(--u)*3),#6d4c41 0 calc(var(--u)*4.4)) bottom/100% calc(var(--u)*1.6) no-repeat}
#explore .st-train{display:flex;align-items:flex-end;gap:calc(var(--u)*.4)}
#explore .st-train.come{animation:stCome 1s cubic-bezier(.2,.8,.3,1)}
#explore .st-train.leave{transform:translateX(-140vw);transition:transform 1.4s cubic-bezier(.6,0,.9,.6)}
@keyframes stCome{from{transform:translateX(140vw)}}
#explore .st-eng{width:calc(var(--u)*20);flex:0 0 auto;order:-1;margin-bottom:calc(var(--u)*-.4)}
#explore .st-wagons{display:flex;align-items:flex-end;gap:calc(var(--u)*.4)}
#explore .st-wag{position:relative;min-width:calc(var(--u)*9);height:calc(var(--u)*11);background:var(--wc,#90a4ae);border:4px solid #333;border-radius:6px 6px 4px 4px;display:flex;align-items:center;justify-content:center;padding:0 calc(var(--u)*.8);box-sizing:border-box;margin-bottom:calc(var(--u)*1.4);cursor:pointer}
#explore .st-wag::before,#explore .st-wag::after{content:"";position:absolute;bottom:calc(var(--u)*-2.6);width:calc(var(--u)*3.4);height:calc(var(--u)*3.4);border-radius:50%;background:radial-gradient(#bdbdbd 30%,#333 32%);border:2px solid #333}
#explore .st-wag::before{left:12%}#explore .st-wag::after{right:12%}
#explore .st-wag .st-word{background:#fff;border:3px solid #333;border-radius:8px;padding:calc(var(--u)*.3) calc(var(--u)*.8)}
#explore .st-wag.gap{background:#fff9c4;border-style:dashed;border-color:#e53935;min-width:calc(var(--u)*13)}
#explore .st-wag.gap .st-word{color:#e53935;border:0;background:none}
#explore .st-wag.full{border-style:solid;border-color:#333;background:#d7ccc8;height:calc(var(--u)*15)}
#explore .st-wag.right{background:#a5d6a7}
#explore .st-wag.right .st-word{color:#2e7d32;background:#fff;border:3px solid #333}
#explore .st-wag.silly{background:#ffcdd2}
#explore .st-wag.silly .st-word{color:#c62828;background:#fff;border:3px solid #333}
#explore .st-wag.hover{transform:scale(1.1);box-shadow:0 0 0 6px #ffeb3b}
#explore .st-load{display:flex;flex-direction:column;align-items:center}
#explore .st-load.drop{animation:stDrop .35s cubic-bezier(.3,1.6,.5,1)}
@keyframes stDrop{from{transform:translateY(-60%)}}
#explore .st-punct{position:absolute;right:calc(var(--u)*-2.2);bottom:0;font:900 calc(var(--u)*6) Arial Black,sans-serif;color:#333;line-height:1}
#explore .st-word{font-family:'Dash A',Arial Black,Arial Rounded MT Bold,sans-serif;font-weight:900;font-size:calc(var(--u)*3.8);color:#333;line-height:1.1;white-space:nowrap}
#explore .st-cpic{font-size:calc(var(--u)*6);line-height:1}
#explore .st-cpic .pic-img{width:1.1em;height:1.1em}
#explore .st-plat{margin:calc(var(--u)*1.2) calc(var(--u)*-3) 0;padding:calc(var(--u)*1.6) 0 calc(var(--u)*.6);background:#cfd8dc;border-top:4px solid #333;border-bottom:4px solid #333}
#explore .st-crates{display:flex;justify-content:center;gap:calc(var(--u)*3);min-height:calc(var(--u)*13)}
#explore .stn .st-crate{display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*.4);background:repeating-linear-gradient(0deg,#d7a86e 0 calc(var(--u)*2.2),#c08a4e 0 calc(var(--u)*2.5));border:4px solid #333;border-radius:8px;padding:calc(var(--u)*.8) calc(var(--u)*1.6);box-shadow:0 5px 0 rgba(0,0,0,.25);touch-action:none;user-select:none;-webkit-user-select:none;animation:stHop 1s var(--d,0s) ease-in-out infinite alternate}
@keyframes stHop{to{transform:translateY(-5%)}}
#explore .st-crate .st-word{background:#fff;border:3px solid #333;border-radius:8px;padding:0 calc(var(--u)*.8);font-size:calc(var(--u)*4.4)}
#explore .st-crate.gone{visibility:hidden}
#explore .st-crate.off{opacity:.3;animation:none}
#explore .st-crate.lift{opacity:.35}
#explore .st-ghost{position:fixed;z-index:999;transform:translate(-50%,-50%) scale(1.1);pointer-events:none;animation:none !important}
#explore .stn .dm-shelf{margin-top:calc(var(--u)*1.6)}
`;
  document.head.appendChild(css);
  window.SentenceTrain = { TRAINS, open };
})();
