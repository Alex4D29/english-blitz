// 🎰 Word machines in 3 Letter Lake (2026-12-13, your idea). A googly-eyed machine on each screen: tap it and it
// opens big. Spin the first and last dials (the middle vowel is red and stays put), pull the lever, and the machine chugs and pops out what you spelled: cap → a cap, map → a map.
// A real word with no picture is said with sparkles; a made-up word makes the machine sneeze ("Silly word!").
// The shelf along the bottom shows every picture this machine can make, as shadows until you've made them
// (saved per player in wwe.explore.dials: { a: ["cap", "map"…] }); tap a made one to see it again.
// Dial letters were picked so most spins make a picture word and none make a rude one (tools: see CLAUDE.md).
(function () {
  "use strict";
  const X = window.Explore;
  if (!X || !X.PLACES.lake) return;
  const C = () => window.Core;
  const KEY = "wwe.explore.dials";
  const H = X.H;

  // Real words the CVC list has no picture for, but which make a good one in the machine (only here).
  const EXTRA = { ran: "🏃", pet: "🐕", sip: "🧃", fin: "🦈", hop: "🐇", pop: "🎈", pup: "🐶", cub: "🐻", cop: "👮", cog: "⚙️", wed: "💒" };
  // Real words the dials can make that aren't in the CVC list (so they get ✨ and are said, not sneezed at; you spotted "rap").
  const MORE = ["rap", "cam", "pip", "sin", "hob", "hub", "mob", "pub", "pug", "put", "tot", "tut"];
  const cvc = () => ((window.WORD_LISTS || []).find((l) => l.id === "cvc") || { items: [] }).items;
  let PIC = null, REAL = null;
  function words() {
    if (PIC) return;
    PIC = new Map(); REAL = new Set();
    cvc().forEach((it) => { REAL.add(it.text); if (it.emoji) PIC.set(it.text, it.emoji); });
    Object.entries(EXTRA).forEach(([w, e]) => { REAL.add(w); if (!PIC.has(w)) PIC.set(w, e); });
    MORE.forEach((w) => REAL.add(w));
  }

  // One machine per screen: [first letters, middle vowels, last letters], the word it starts on, its colour.
  const MACHINES = [
    { id: "a", s: 0, x: 83, y: 36, dials: ["chmr", "a", "tpnm"], start: "cap", color: "#1e88e5" },
    { id: "e", s: 1, x: 40, y: 36, dials: ["jprtw", "e", "bdnt"], start: "jet", color: "#e53935" },
    { id: "i", s: 2, x: 21, y: 60, dials: ["fpswz", "i", "gnpx"], start: "pig", color: "#43a047" },
    { id: "o", s: 3, x: 40, y: 42, dials: ["chmpt", "o", "bgpt"], start: "mop", color: "#8d6e63" },
    { id: "u", s: 4, x: 40, y: 42, dials: ["chmpt", "u", "bgpt"], start: "mug", color: "#ff7043" }, // (2026-12-31: _u_ has its own area)
  ];
  const all = (m) => { words(); const [a, b, c] = m.dials, out = []; for (const x of a) for (const y of b) for (const z of c) out.push(x + y + z); return out; };
  const picsOf = (m) => all(m).filter((w) => PIC.has(w));

  const load = () => { const v = C().storage.get(KEY, {}); return v && typeof v === "object" ? v : {}; };
  // (made in the old o/u machine, before the two were split: they count in the new one with that vowel)
  const found = (m) => { const v = load(); return new Set([...(v[m.id] || []), ...(v.ou || []).filter((w) => w[1] === m.id)]); };
  function keep(m, w) { const v = load(), f = found(m); if (f.has(w)) return false; f.add(w); v[m.id] = [...f]; C().storage.set(KEY, v); return true; }

  const up = (w) => String(w).toUpperCase();
  const red = (w) => { const u = up(w); return `${u[0]}<b class="vw">${u[1]}</b>${u[2]}`; };

  // The little machine standing in the town (what you tap)
  const mini = (m) => `<svg viewBox="0 -6 100 106" aria-hidden="true"><g stroke="#333" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
    <path d="M50 14V4" /><circle cx="50" cy="2" r="4" fill="#ffeb3b"/>
    <rect x="6" y="14" width="80" height="70" rx="12" fill="${m.color}"/>${H.eyes(30, 24, 9, 62, 24, 10)}
    ${[0, 1, 2].map((k) => `<rect x="${13 + k * 23}" y="40" width="20" height="24" rx="4" fill="#fff"/>
      <text x="${23 + k * 23}" y="59" font-size="18" font-weight="900" text-anchor="middle" stroke="none" fill="${k === 1 ? "#e53935" : "#333"}" font-family="'Dash A',Arial Black,sans-serif">${up(m.start[k])}</text>`).join("")}
    <path d="M86 52H94V30" fill="none" stroke-width="4"/><circle cx="94" cy="26" r="6" fill="#e53935"/>
    <rect x="30" y="70" width="32" height="8" rx="3" fill="#333"/><path d="M16 84V96M76 84V96" stroke-width="5"/></g></svg>`;

  // ---------- The big machine ----------
  function open(m) {
    const root = document.getElementById("explore");
    if (!root || root.querySelector(".dm")) return;
    words();
    const pics = picsOf(m);
    const pos = m.dials.map((d, k) => Math.max(0, d.indexOf(m.start[k])));
    let busy = false;
    const box = document.createElement("div"); box.className = "dm";
    box.innerHTML = `<div class="dm-in" style="--mc:${m.color}">
      <div class="dm-row">
        <div class="dm-body"><div class="dm-top"><div class="dm-bulb"></div><span class="dm-eye"><i></i></span><span class="dm-eye r"><i></i></span></div><div class="dm-dials">${m.dials.map((d, k) => `
          <div class="dm-dial${d.length > 1 ? "" : " lock"}${k === 1 ? " mid" : ""}" data-k="${k}">
            <button class="dm-up" aria-label="spin">▲</button><button class="dm-win"><span></span></button><button class="dm-dn" aria-label="spin">▼</button>
          </div>`).join("")}</div>
          <div class="dm-chute"></div></div>
        <button class="dm-lever" aria-label="pull"><span class="st"></span><span class="kn"></span><span class="base"></span></button>
        <div class="dm-out"><div class="dm-plate"></div></div>
      </div>
      <div class="dm-shelf">${pics.map((w) => `<button class="dm-slot" data-w="${w}"><span class="dm-pic">${PIC.get(w)}</span></button>`).join("")}<span class="dm-count"></span></div>
      <button class="dm-x" aria-label="close">✕</button></div>`;
    const $ = (s) => box.querySelector(s), $$ = (s) => [...box.querySelectorAll(s)];
    const dials = $$(".dm-dial"), out = $(".dm-plate"), body = $(".dm-in");
    const word = () => m.dials.map((d, k) => d[pos[k]]).join("");

    function show(k, dir) {
      const span = dials[k].querySelector(".dm-win span");
      span.textContent = up(m.dials[k][pos[k]]);
      if (dir) { span.classList.remove("rd", "ru"); void span.offsetWidth; span.classList.add(dir > 0 ? "rd" : "ru"); }
    }
    function spin(k, dir) {
      const d = m.dials[k];
      if (busy) return;
      if (d.length < 2) { C().say(d); dials[k].classList.remove("no"); void dials[k].offsetWidth; dials[k].classList.add("no"); return; } // the vowel stays put
      pos[k] = (pos[k] + dir + d.length) % d.length;
      show(k, dir);
      C().sfx.tone(700 + k * 120, 0.05, "square", 0.05);
      out.innerHTML = ""; $(".dm-out").className = "dm-out";
    }
    function shelf() {
      const f = found(m);
      $$(".dm-slot").forEach((b) => b.classList.toggle("got", f.has(b.dataset.w)));
      const want = window.ExploreQuests ? window.ExploreQuests.wanted(m.id) : [];
      $$(".dm-slot").forEach((b) => { const q = want.find((x) => x.word === b.dataset.w); b.classList.toggle("want", !!q); if (q) b.dataset.flag = q.flag; });
      $(".dm-count").textContent = `${pics.filter((w) => f.has(w)).length} / ${pics.length}`;
    }
    function pull() {
      if (busy) return;
      busy = true;
      const w = word();
      const lev = $(".dm-lever"); lev.classList.add("pulled"); setTimeout(() => lev.classList.remove("pulled"), 500);
      body.classList.remove("chug", "sneeze"); void body.offsetWidth; body.classList.add("chug");
      out.innerHTML = ""; $(".dm-out").className = "dm-out";
      [0, 1, 2, 3].forEach((j) => C().sfx.tone(120 + (j % 2) * 40, 0.12, "square", 0.05, j * 0.16));
      setTimeout(() => {
        body.classList.remove("chug");
        const o = $(".dm-out");
        if (PIC.has(w)) {
          const isNew = keep(m, w);
          out.innerHTML = `<span class="dm-big">${PIC.get(w)}</span><span class="dm-word">${red(w)}</span>${isNew ? `<span class="dm-new">NEW!</span>` : ""}`;
          o.className = "dm-out pop";
          C().say(w);
          C().sfx.happy();
          if (window.Backpack && window.Backpack.put(w, PIC.get(w), o)) shelf(); // into your 🎒 (js/explore-quests.js)
          if (isNew) {
            shelf();
            const slot = $(`.dm-slot[data-w="${w}"]`); if (slot) { slot.classList.remove("just"); void slot.offsetWidth; slot.classList.add("just"); }
            if (pics.every((x) => found(m).has(x))) setTimeout(allDone, 1300);
          }
        } else if (REAL.has(w)) { // a real word, no picture
          out.innerHTML = `<span class="dm-big">✨</span><span class="dm-word">${red(w)}</span>`;
          o.className = "dm-out pop";
          C().say(w);
          [660, 880, 1100].forEach((f, j) => C().sfx.tone(f, 0.1, "triangle", 0.08, j * 0.08));
        } else { // a made-up word: the machine sneezes
          out.innerHTML = `<span class="dm-big">💨</span><span class="dm-word silly">${red(w)}?</span>`;
          o.className = "dm-out puff";
          body.classList.add("sneeze");
          C().sfx.sweep(500, 120, 0.35, "sawtooth", 0.06);
          C().say("Achoo! Silly word!");
        }
        setTimeout(() => { busy = false; }, 500);
      }, 750);
    }
    function allDone() {
      C().sfx.fanfare();
      C().say("Wow! You made them all!");
      const c = document.createElement("div"); c.className = "dm-party";
      c.innerHTML = [...Array(18).keys()].map((k) => `<i style="--x:${(k * 37) % 100}%;--d:${(k % 6) * 0.12}s">${["🎉", "⭐", "✨"][k % 3]}</i>`).join("");
      body.appendChild(c); setTimeout(() => c.remove(), 2600);
    }
    function close() { box.remove(); }

    dials.forEach((el, k) => {
      el.querySelector(".dm-up").addEventListener("click", () => spin(k, -1));
      el.querySelector(".dm-dn").addEventListener("click", () => spin(k, 1));
      el.querySelector(".dm-win").addEventListener("click", () => spin(k, 1));
      show(k);
    });
    $(".dm-lever").addEventListener("click", pull);
    $(".dm-x").addEventListener("click", close);
    $$(".dm-slot").forEach((b) => b.addEventListener("click", () => {
      if (busy) return;
      const w = b.dataset.w;
      if (!b.classList.contains("got")) { C().say("What can it be?"); b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); return; }
      [...w].forEach((ch, k) => { const p = m.dials[k].indexOf(ch); if (p >= 0 && p !== pos[k]) { pos[k] = p; show(k, 1); } });
      out.innerHTML = `<span class="dm-big">${PIC.get(w)}</span><span class="dm-word">${red(w)}</span>`;
      $(".dm-out").className = "dm-out pop";
      C().say(w);
    }));
    box.addEventListener("click", (e) => { e.stopPropagation(); if (e.target === box) close(); });
    shelf();
    root.appendChild(box);
    const asked = window.ExploreQuests ? window.ExploreQuests.wanted(m.id)[0] : null;
    if (asked) C().say(`Make ${asked.a || `a ${asked.word}`} for the ${asked.folk}! Spin the letters, then pull the lever!`); else
    C().say(`The ${m.id} word machine! Spin the letters, then pull the lever!`);
  }

  // Into the lake, one per screen
  MACHINES.forEach((m) => X.PLACES.lake.critters.push({ s: m.s, x: m.x, y: m.y, k: 1.6, art: mini(m), still: true, cls: `dm-mini dm-${m.id}`, tap: () => open(m) }));

  const css = document.createElement("style");
  const U = "min(.9vw,1.25vh)";
  css.textContent = `
#explore .dm{position:absolute;inset:0;z-index:985;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;--u:${U}}
#explore .dm button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#explore .dm-in{position:relative;width:min(94vw,1100px);background:#fff8e1;border:6px solid #333;border-radius:32px;padding:calc(var(--u)*2) calc(var(--u)*3) calc(var(--u)*2.4);box-shadow:0 10px 0 rgba(0,0,0,.25);animation:dmIn .35s cubic-bezier(.3,1.5,.5,1)}
@keyframes dmIn{from{transform:scale(.3)}}
#explore .dm-top{position:absolute;left:0;right:0;bottom:100%;height:calc(var(--u)*9);display:flex;justify-content:center;align-items:flex-end;gap:calc(var(--u)*6);margin-bottom:calc(var(--u)*-2.2);pointer-events:none;z-index:2}
#explore .dm-eye{position:relative;width:calc(var(--u)*9);height:calc(var(--u)*9);background:#fff;border:5px solid #333;border-radius:50%;z-index:2}
#explore .dm-eye.r{width:calc(var(--u)*10.5);height:calc(var(--u)*10.5)}
#explore .dm-eye i{position:absolute;left:30%;top:34%;width:44%;height:44%;background:#222;border-radius:50%;animation:dmLook 3.2s ease-in-out infinite}
#explore .dm-eye.r i{animation-delay:-.4s}
@keyframes dmLook{0%,100%{transform:translate(0,0)}30%{transform:translate(25%,10%)}60%{transform:translate(-20%,20%)}}
#explore .dm-bulb{position:absolute;left:50%;top:calc(var(--u)*-1);width:calc(var(--u)*4);height:calc(var(--u)*4);border:4px solid #333;border-radius:50%;background:#ffeb3b;transform:translateX(-50%)}
#explore .dm-in.chug .dm-bulb{animation:dmBlink .18s steps(2) infinite}
@keyframes dmBlink{50%{background:#ff5252}}
#explore .dm-row{display:flex;align-items:center;gap:calc(var(--u)*2);margin-top:calc(var(--u)*7.5)}
#explore .dm-body{position:relative;flex:0 0 auto;background:var(--mc);border:6px solid #333;border-radius:28px;padding:calc(var(--u)*1.6) calc(var(--u)*2.4) calc(var(--u)*5)}
#explore .dm-in.chug .dm-body{animation:dmChug .16s linear infinite}
@keyframes dmChug{25%{transform:translate(-3px,2px) rotate(-1deg)}75%{transform:translate(3px,-2px) rotate(1deg)}}
#explore .dm-in.sneeze .dm-body{animation:dmSneeze .6s}
@keyframes dmSneeze{30%{transform:scale(1.06,.92)}55%{transform:scale(.95,1.08) translateY(-6px)}}
#explore .dm-in.sneeze .dm-eye i{animation:none;transform:scale(.4)}
#explore .dm-dials{display:flex;gap:calc(var(--u)*2)}
#explore .dm-dial{display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*.8)}
#explore .dm-up,#explore .dm-dn{width:calc(var(--u)*11);height:calc(var(--u)*6);border:4px solid #333;border-radius:14px;background:#ffeb3b;font-size:calc(var(--u)*4.6);line-height:1;font-weight:900;color:#333;box-shadow:0 4px 0 rgba(0,0,0,.3)}
#explore .dm-up:active,#explore .dm-dn:active{transform:translateY(3px);box-shadow:none}
#explore .dm-dial.lock .dm-up,#explore .dm-dial.lock .dm-dn{visibility:hidden}
#explore .dm-win{position:relative;overflow:hidden;width:calc(var(--u)*13);height:calc(var(--u)*16);border:5px solid #333;border-radius:16px;background:linear-gradient(#ddd,#fff 25%,#fff 75%,#ddd);padding:0}
#explore .dm-win span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:'Dash A',Arial Black,Arial Rounded MT Bold,sans-serif;font-weight:900;font-size:calc(var(--u)*12);line-height:1;color:#333}
#explore .dm-dial.mid .dm-win span{color:#e53935}
#explore .dm-dial.lock .dm-win{border-color:#b71c1c}
#explore .dm-win span.rd{animation:dmRd .22s ease-out}
#explore .dm-win span.ru{animation:dmRu .22s ease-out}
@keyframes dmRd{from{transform:translateY(-70%);opacity:.2}}
@keyframes dmRu{from{transform:translateY(70%);opacity:.2}}
#explore .dm-dial.no .dm-win{animation:dmNo .35s}
@keyframes dmNo{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
#explore .dm-chute{position:absolute;right:calc(var(--u)*-1);bottom:calc(var(--u)*1.2);width:calc(var(--u)*10);height:calc(var(--u)*3);background:#333;border-radius:8px 0 0 8px}
#explore .dm-lever{position:relative;flex:0 0 auto;width:calc(var(--u)*7);height:calc(var(--u)*30);border:0;background:none;padding:0}
#explore .dm-lever .st{position:absolute;left:44%;bottom:20%;width:16%;height:66%;background:#9e9e9e;border:3px solid #333;border-radius:6px;transform-origin:50% 100%;transition:transform .2s}
#explore .dm-lever .kn{position:absolute;left:5%;top:0;width:90%;aspect-ratio:1;background:#e53935;border:4px solid #333;border-radius:50%;transform-origin:50% calc(var(--u)*23);transition:transform .2s;box-shadow:inset -4px -4px 0 rgba(0,0,0,.2)}
#explore .dm-lever .base{position:absolute;left:10%;bottom:12%;width:80%;height:14%;background:#616161;border:3px solid #333;border-radius:8px}
#explore .dm-lever.pulled .st,#explore .dm-lever.pulled .kn{transform:scaleY(-.35)}
#explore .dm-lever.pulled .kn{transform:translateY(calc(var(--u)*15))}
#explore .dm-out{flex:1;min-width:0;height:calc(var(--u)*32);display:flex;align-items:center;justify-content:center;background:#fff;border:5px dashed #bbb;border-radius:24px;position:relative}
#explore .dm-plate{display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*1)}
#explore .dm-big{font-size:calc(var(--u)*16);line-height:1}
#explore .dm-big .pic-img{width:1.1em;height:1.1em}
#explore .dm-word{font-family:'Dash A',Arial Black,Arial Rounded MT Bold,sans-serif;font-weight:900;font-size:calc(var(--u)*7);letter-spacing:.06em;color:#333;line-height:1}
#explore .dm-word .vw{color:#e53935}
#explore .dm-word.silly{color:#999}
#explore .dm-new{position:absolute;top:calc(var(--u)*1.5);right:calc(var(--u)*1.5);background:#ff1744;color:#fff;font-weight:900;font-size:calc(var(--u)*3);padding:.15em .5em;border:3px solid #333;border-radius:12px;transform:rotate(10deg);animation:dmNew .6s ease-in-out infinite alternate}
@keyframes dmNew{to{transform:rotate(-6deg) scale(1.12)}}
#explore .dm-out.pop .dm-big{animation:dmPop .5s cubic-bezier(.3,1.7,.5,1)}
@keyframes dmPop{from{transform:translateX(-120%) scale(.2) rotate(-90deg)}}
#explore .dm-out.puff .dm-big{animation:dmPuff 1s ease-out forwards}
@keyframes dmPuff{from{transform:scale(.3)}60%{transform:scale(1.3)}to{transform:scale(1.5);opacity:.5}}
#explore .dm-shelf{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:calc(var(--u)*1);margin-top:calc(var(--u)*2);padding:calc(var(--u)*1);background:#d7a86e;border:4px solid #333;border-radius:16px}
#explore .dm-slot{width:calc(var(--u)*6.4);height:calc(var(--u)*6.4);border:3px solid #8d6e63;border-radius:12px;background:#efd9b4;padding:0;display:flex;align-items:center;justify-content:center}
#explore .dm-pic{font-size:calc(var(--u)*4.6);line-height:1;filter:brightness(0);opacity:.22}
#explore .dm-pic .pic-img{width:1.1em;height:1.1em}
#explore .dm-slot.got{background:#fff;border-color:#333}
#explore .dm-slot.got .dm-pic{filter:none;opacity:1}
#explore .dm-slot.just{animation:dmJust .7s cubic-bezier(.3,1.7,.5,1)}
@keyframes dmJust{from{transform:scale(2.2) rotate(20deg)}}
#explore .dm-slot.no{animation:dmNo .35s}
#explore .dm-count{font-weight:900;font-size:calc(var(--u)*3.4);color:#fff;-webkit-text-stroke:1.5px #333;margin-left:calc(var(--u)*1)}
#explore .dm-x{position:absolute;top:-22px;right:-22px;width:56px;height:56px;border-radius:50%;border:4px solid #333;background:#fff;font-size:26px;font-weight:900}
#explore .dm-party{position:absolute;inset:0;pointer-events:none;overflow:hidden;border-radius:28px}
#explore .dm-party i{position:absolute;left:var(--x);top:-10%;font-style:normal;font-size:calc(var(--u)*6);animation:dmFall 2.2s ease-in var(--d) forwards}
@keyframes dmFall{to{top:110%;transform:rotate(360deg)}}
#explore .dm-mini .fo-in svg{overflow:visible}
`;
  document.head.appendChild(css);
  window.WordMachines = { MACHINES, open, picsOf };
})();
