// 🧙 The Magic E Wizard in Sound Sands (2026-12-14, your idea): he stands on the a_e / i_e / o_e screen. Tap him
// and he opens big beside a word and its picture (CAP 🧢). ◀ ▶ go through the words (both words of every pair have a
// picture). Tap the wizard: he raises his wand, "Magic e!", and a glowing e flies across and lands on the end of the
// word; the vowel jumps and turns red with the e (a_e), the picture changes in a puff of sparkles (🦸) and the
// voice says the new word (cape). Tap the e and it pops off again (back to cap), so you can hear both. The shelf
// shows every _e picture, as shadows until made (saved per player: wwe.explore.magic).
// Quests can ask for its words like the other machines (window.ExploreQuests: wanted / made, machine id "wizard").
(function () {
  "use strict";
  const X = window.Explore;
  if (!X || !X.PLACES.sands) return;
  const C = () => window.Core;
  const KEY = "wwe.explore.magic";
  const H = X.H;
  const Q = () => window.ExploreQuests;
  const MID = "wizard";

  // [word, its picture, the picture of word + e]
  const WORDS = [
    ["cap", "🧢", "🦸"], ["can", "🥫", "🦯"], ["man", "👨", "🦁"],
    ["kit", "🧰", "🪁"], ["pin", "📌", "🌲"], ["twin", "👯", "🧶"],
    ["hop", "🐇", "🤞"], ["not", "❌", "🎵"],
    ["cub", "🐻", "🧊"], ["tub", "🛁", "🧪"], ["cut", "✂️", "🥰"], ["hug", "🤗", "🐘"],
  ];
  const SPOT = { s: 2, x: 18, y: 76 };

  const load = () => { const v = C().storage.get(KEY, []); return Array.isArray(v) ? v : []; };
  const keep = (w) => { const f = load(); if (f.includes(w)) return false; f.push(w); C().storage.set(KEY, f); return true; };
  const vowelAt = (w) => { for (let k = w.length - 1; k >= 0; k--) if ("aeiou".includes(w[k])) return k; return -1; };

  // The wizard: a tall starry hat, googly eyes, a pink nose, a long white beard, a purple robe, a wand with a star
  const STAR = (x, y, r) => `<polygon points="${[...Array(10).keys()].map((k) => { const a = (Math.PI / 5) * k - Math.PI / 2, d = k % 2 ? r * 0.45 : r; return `${(x + d * Math.cos(a)).toFixed(1)},${(y + d * Math.sin(a)).toFixed(1)}`; }).join(" ")}" fill="#ffeb3b" stroke-width="1"/>`;
  const WIZ = () => `<svg viewBox="0 -8 100 108" aria-hidden="true" style="overflow:visible"><g stroke="#333" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
    <ellipse cx="40" cy="97" rx="8" ry="3.5" fill="#4e342e"/><ellipse cx="60" cy="97" rx="8" ry="3.5" fill="#4e342e"/>
    <path d="M26 96L36 50H64L74 96Z" fill="#7e57c2"/>${STAR(34, 84, 4)}${STAR(64, 76, 3.5)}${STAR(56, 90, 3)}
    <g class="wz-arm"><path d="M62 58L82 46" stroke="#7e57c2" stroke-width="9"/><path d="M82 46L94 26" stroke="#6d4c41" stroke-width="3.5"/>
      <circle cx="82" cy="46" r="5" fill="#ffd2a8"/><g class="wz-tip">${STAR(95, 23, 7)}</g></g>
    <circle cx="50" cy="40" r="15" fill="#ffd2a8"/>
    <path d="M35 44Q36 86 50 88Q64 86 65 44Q60 54 50 54Q40 54 35 44Z" fill="#fff"/>
    ${H.eyes(43, 36, 7, 58, 35, 8)}<ellipse cx="50" cy="46" rx="5" ry="4" fill="#f48fb1"/><path d="M44 52Q50 57 56 52" fill="#7a1a2a"/>
    <g class="wz-hat"><ellipse cx="50" cy="27" rx="25" ry="5.5" fill="#512da8"/><path d="M30 27Q42 18 50 -6Q54 12 70 27Q50 22 30 27Z" fill="#512da8"/>${STAR(46, 10, 4)}${STAR(56, 20, 3)}</g>
  </g></svg>`;

  // ---------- The big scene ----------
  function open() {
    const root = document.getElementById("explore");
    if (!root || root.querySelector(".wz")) return;
    let i = 0, magic = false, busy = false;
    const box = document.createElement("div"); box.className = "wz";
    box.innerHTML = `<div class="wz-in">
      <div class="wz-row">
        <div class="wz-left"><button class="wz-man" aria-label="Magic E wizard">${WIZ()}</button><button class="wz-go" aria-label="magic"><span>🪄 MAGIC!</span></button></div>
        <div class="wz-card">
          <button class="wz-pic"></button>
          <div class="wz-line"><button class="wz-arr" data-d="-1" aria-label="back">◀</button><div class="wz-word"></div><button class="wz-arr" data-d="1" aria-label="next">▶</button></div>
        </div>
      </div>
      <div class="dm-shelf">${WORDS.map(([w, , p]) => `<button class="dm-slot" data-w="${w}e"><span class="dm-pic">${p}</span></button>`).join("")}<span class="dm-count"></span></div>
      <button class="dm-x" aria-label="close">✕</button></div>`;
    const $ = (s) => box.querySelector(s), $$ = (s) => [...box.querySelectorAll(s)];
    const man = $(".wz-man"), word = $(".wz-word"), pic = $(".wz-pic");
    const cur = () => WORDS[i][0] + (magic ? "e" : "");

    function draw() {
      const [w, p0, p1] = WORDS[i], v = vowelAt(w);
      word.innerHTML = [...w].map((c, k) => `<span class="wz-l${k === v ? " v" : ""}">${c}</span>`).join("") + `<button class="wz-l e" aria-label="magic e">e</button>`;
      word.classList.toggle("on", magic);
      $(".wz-go").classList.toggle("done", magic);
      pic.innerHTML = `<span>${magic ? p1 : p0}</span>`;
      word.querySelector(".e").addEventListener("click", (ev) => { ev.stopPropagation(); unmagic(); });
    }
    function shelf() {
      const f = load(), want = Q() ? Q().wanted(MID) : [];
      $$(".dm-slot").forEach((s) => {
        s.classList.toggle("got", f.includes(s.dataset.w));
        const q = want.find((x) => x.word === s.dataset.w); s.classList.toggle("want", !!q); if (q) s.dataset.flag = q.flag;
      });
      $(".dm-count").textContent = `${WORDS.filter(([w]) => f.includes(w + "e")).length} / ${WORDS.length}`;
    }
    function go(d) {
      if (busy) return;
      i = (i + d + WORDS.length) % WORDS.length; magic = false;
      draw(); C().say(cur());
      C().sfx.tone(660, 0.05, "square", 0.05);
      word.classList.remove("slide"); void word.offsetWidth; word.classList.add("slide");
    }
    // ✨ The wizard casts: the e flies from his wand onto the end of the word
    function cast() {
      if (busy) return;
      if (magic) { // it's already magic: point at the arrow
        C().say("Magic! Now try another word!");
        const a = $('.wz-arr[data-d="1"]'); a.classList.remove("nudge"); void a.offsetWidth; a.classList.add("nudge");
        return;
      }
      busy = true;
      man.classList.remove("cast"); void man.offsetWidth; man.classList.add("cast");
      C().say("Magic e!");
      [523, 659, 784, 1047, 1319].forEach((f, j) => C().sfx.tone(f, 0.12, "triangle", 0.07, 0.15 + j * 0.06));
      setTimeout(() => {
        const t = man.querySelector(".wz-tip").getBoundingClientRect(), slot = word.querySelector(".e").getBoundingClientRect();
        const fly = document.createElement("span"); fly.className = "wz-fly"; fly.textContent = "e";
        const x0 = t.left + t.width / 2, y0 = t.top + t.height / 2, x1 = slot.left + slot.width / 2, y1 = slot.top + slot.height / 2;
        fly.style.left = `${x0}px`; fly.style.top = `${y0}px`;
        box.appendChild(fly);
        const dx = x1 - x0, dy = y1 - y0;
        fly.animate([{ transform: "translate(-50%,-50%) scale(.3) rotate(0)" },
          { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% + ${dy * 0.5 - 140}px)) scale(1.6) rotate(360deg)`, offset: 0.5 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(720deg)` }], { duration: 800, easing: "ease-in-out", fill: "forwards" }).onfinish = () => {
          fly.remove();
          magic = true; draw();
          word.classList.add("land");
          pic.classList.remove("poof"); void pic.offsetWidth; pic.classList.add("poof");
          C().sfx.tone(1568, 0.25, "sine", 0.08);
          const w = cur(), isNew = keep(w);
          if (Q()) Q().made(MID, w, $(".wz-card"));
          if (window.Backpack) window.Backpack.put(w, magic ? WORDS[i][2] : WORDS[i][1], $(".wz-card")); // into your 🎒 (js/explore-quests.js)
          if (isNew) {
            shelf();
            const s = $(`.dm-slot[data-w="${w}"]`); if (s) { s.classList.remove("just"); void s.offsetWidth; s.classList.add("just"); }
            const n = document.createElement("span"); n.className = "dm-new"; n.textContent = "NEW!"; $(".wz-card").appendChild(n); setTimeout(() => n.remove(), 2200);
            if (WORDS.every(([x]) => load().includes(x + "e"))) setTimeout(allDone, 1500);
          }
          setTimeout(() => { word.classList.remove("land"); C().say(w); }, 350);
          setTimeout(() => { busy = false; }, 900);
        };
      }, 450);
    }
    // Tap the e: it pops off, back to the plain word
    function unmagic() {
      if (busy || !magic) return;
      magic = false; draw();
      word.classList.remove("pop"); void word.offsetWidth; word.classList.add("pop");
      C().sfx.sweep(900, 300, 0.2, "triangle", 0.06);
      C().say(cur());
    }
    function allDone() {
      C().sfx.fanfare();
      C().say("Wow! You made them all! You are a wizard!");
      const c = document.createElement("div"); c.className = "dm-party";
      c.innerHTML = [...Array(18).keys()].map((k) => `<i style="--x:${(k * 37) % 100}%;--d:${(k % 6) * 0.12}s">${["✨", "⭐", "🪄"][k % 3]}</i>`).join("");
      $(".wz-in").appendChild(c); setTimeout(() => c.remove(), 2600);
    }

    man.addEventListener("click", cast);
    $(".wz-go").addEventListener("click", () => { const g = $(".wz-go"); g.classList.remove("press"); void g.offsetWidth; g.classList.add("press"); cast(); });
    $$(".wz-arr").forEach((a) => a.addEventListener("click", () => go(+a.dataset.d)));
    word.addEventListener("click", () => { if (!busy) C().say(cur()); });
    pic.addEventListener("click", () => { if (busy) return; C().say(cur()); pic.classList.remove("hop"); void pic.offsetWidth; pic.classList.add("hop"); });
    $(".dm-x").addEventListener("click", () => box.remove());
    $$(".dm-slot").forEach((s) => s.addEventListener("click", () => {
      if (busy) return;
      const w = s.dataset.w;
      if (!s.classList.contains("got")) { C().say("What can it be?"); s.classList.remove("no"); void s.offsetWidth; s.classList.add("no"); return; }
      i = WORDS.findIndex(([x]) => x + "e" === w); magic = true; draw(); C().say(w);
    }));
    box.addEventListener("click", (e) => { e.stopPropagation(); if (e.target === box) box.remove(); });
    draw(); shelf();
    root.appendChild(box);
    const asked = Q() ? Q().wanted(MID)[0] : null;
    C().say(asked ? `Make a ${asked.word} for the ${asked.folk}! Tap the wizard!` : "I am the Magic E wizard! Tap me!");
  }

  X.PLACES.sands.critters.push({ ...SPOT, k: 1.7, art: WIZ(), cls: "wz-mini dm-wizard", tap: () => open() });

  const css = document.createElement("style");
  const U = "min(.9vw,1.25vh)";
  css.textContent = `
#explore .wz{position:absolute;inset:0;z-index:985;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;--u:${U}}
#explore .wz button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#explore .wz .wz-man,#explore .wz .wz-pic,#explore .wz .wz-l.e{border:0;background:none;padding:0}
#explore .wz-in{position:relative;width:min(94vw,1100px);background:linear-gradient(#ede7f6,#fff8e1);border:6px solid #333;border-radius:32px;padding:calc(var(--u)*2) calc(var(--u)*3) calc(var(--u)*2.4);box-shadow:0 10px 0 rgba(0,0,0,.25);animation:dmIn .35s cubic-bezier(.3,1.5,.5,1)}
#explore .wz-row{display:flex;align-items:center;gap:calc(var(--u)*3)}
#explore .wz-left{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*1.5)}
#explore .wz .wz-go{min-width:calc(var(--u)*24);height:calc(var(--u)*9);padding:0 calc(var(--u)*2.5);border:5px solid #333;border-radius:999px;background:linear-gradient(#b388ff,#651fff);box-shadow:0 6px 0 #311b92;animation:wzGo .9s ease-in-out infinite alternate}
#explore .wz-go span{font-family:'Dash A',Arial Black,sans-serif;font-weight:900;font-size:calc(var(--u)*3.8);color:#fff;-webkit-text-stroke:1px #333;white-space:nowrap}
@keyframes wzGo{to{transform:scale(1.08);box-shadow:0 6px 0 #311b92,0 0 0 8px rgba(255,235,59,.7)}}
#explore .wz .wz-go.done{animation:none;filter:saturate(.4) brightness(1.1)}
#explore .wz .wz-go.press{animation:bmPress2 .25s}
@keyframes bmPress2{40%{transform:translateY(6px);box-shadow:0 1px 0 #311b92}}
#explore .wz-man{flex:0 0 auto;width:calc(var(--u)*31);animation:wzBob 1.6s ease-in-out infinite alternate}
#explore .wz-man svg{width:100%;display:block}
@keyframes wzBob{to{transform:translateY(-3%)}}
#explore .wz-arm{transform-box:view-box;transform-origin:62px 58px;transition:transform .2s}
#explore .wz-man.cast .wz-arm{animation:wzCast .9s ease-in-out}
@keyframes wzCast{30%{transform:rotate(-40deg)}55%{transform:rotate(15deg)}100%{transform:rotate(0)}}
#explore .wz-hat{transform-box:view-box;transform-origin:50px 27px}
#explore .wz-man.cast .wz-hat{animation:wzHat .9s ease-in-out}
@keyframes wzHat{40%{transform:rotate(-8deg) translateY(-4px)}70%{transform:rotate(6deg)}}
#explore .wz-man.cast .wz-tip{animation:wzTip .9s}
#explore .wz-tip{transform-box:fill-box;transform-origin:50% 50%}
@keyframes wzTip{40%{transform:scale(2.2) rotate(72deg)}}
#explore .wz-card{position:relative;flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*1.5);background:#fff;border:5px solid #333;border-radius:24px;padding:calc(var(--u)*2)}
#explore .wz-pic{font-size:calc(var(--u)*15);line-height:1;height:calc(var(--u)*17)}
#explore .wz-pic .pic-img{width:1.1em;height:1.1em}
#explore .wz-pic.poof span{display:inline-block;animation:wzPoof .6s cubic-bezier(.3,1.6,.5,1)}
@keyframes wzPoof{0%{transform:scale(.2) rotate(-30deg);filter:brightness(3)}}
#explore .wz-pic.hop span{display:inline-block;animation:qxHop .5s}
#explore .wz-line{display:flex;align-items:center;gap:calc(var(--u)*2)}
#explore .wz .wz-arr{width:calc(var(--u)*9);height:calc(var(--u)*9);border:4px solid #333;border-radius:50%;background:#ffeb3b;font-size:calc(var(--u)*4);color:#333;box-shadow:0 4px 0 rgba(0,0,0,.3)}
#explore .wz .wz-arr:active{transform:translateY(3px);box-shadow:none}
#explore .wz-arr.nudge{animation:wzNudge .6s ease-in-out 2}
@keyframes wzNudge{50%{transform:translateX(30%) scale(1.15)}}
#explore .wz-word{display:flex;align-items:baseline;font-family:'Dash A',Arial Black,Arial Rounded MT Bold,sans-serif;font-weight:900;font-size:calc(var(--u)*12);line-height:1.1;color:#333;letter-spacing:.04em}
#explore .wz-word.slide{animation:dmPop .35s ease-out}
#explore .wz-l{display:inline-block}
#explore .wz .wz-l.e{font:inherit;color:#e53935;visibility:hidden;text-shadow:0 0 12px #ffeb3b}
#explore .wz-word.on .wz-l.e{visibility:visible}
#explore .wz-word.on .wz-l.v{color:#e53935}
#explore .wz-word.land .wz-l.v{animation:wzJump .5s cubic-bezier(.3,1.6,.5,1)}
#explore .wz-word.land .wz-l.e{animation:wzLand .4s cubic-bezier(.3,1.6,.5,1)}
@keyframes wzJump{40%{transform:translateY(-30%) scale(1.2)}}
@keyframes wzLand{from{transform:scale(1.8)}}
#explore .wz-word.pop .wz-l.v{animation:dmNo .3s}
#explore .wz-fly{position:fixed;z-index:999;font-family:'Dash A',Arial Black,sans-serif;font-weight:900;font-size:calc(var(--u)*12);color:#e53935;line-height:1;pointer-events:none;text-shadow:0 0 14px #ffeb3b,0 0 28px #fff59d}
#explore .cr.wz-mini .fo-in svg{overflow:visible}
`;
  document.head.appendChild(css);
  window.MagicWizard = { WORDS, open };
})();
