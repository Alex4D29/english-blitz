// 🧺 I-SPY BASKET (2026-12-15, your pick for 🚜 Phonics Farm): a googly-eyed picnic basket on every farm screen.
// Tap it: a meadow opens and the basket says "I spy with my little eye… something beginning with B!" (X: "something
// ending in X!"). Eight pictures sit in the grass: 3 of the letter's own phonics pictures and 5 from other letters
// (sound-alikes and look-alikes from `tricky` first). Tap a picture:
//  · it starts with the letter: it hops, "B for ball!", and flies into the basket (a pip fills on the basket);
//  · it doesn't: it shakes, "That's cat! C for cat!", and stays (it only costs time). No losing.
// All 3 in the basket: the lid shuts, PICNIC TIME!, and the next letter on that screen comes up. ◀ ▶ switch
// letters; the shelf shows the screen's letters, ✔ once done. Saved per player: wwe.explore.ispy = ["B", …].
(function () {
  "use strict";
  const X = window.Explore;
  if (!X || !X.PLACES.farm) return;
  const C = () => window.Core;
  const KEY = "wwe.explore.ispy";
  const H = X.H;
  const letters = (window.WORD_LISTS || []).find((l) => l.id === "letters-az") || { items: [] };
  const itemOf = (L) => letters.items.find((it) => it.text === L) || { text: L, pics: [] };
  const nameOf = (L) => itemOf(L).say || L;
  // does this word count for the letter? (X: the x at the END, fox / box / six)
  const fits = (w, L) => (L === "X" ? /x$/i.test(w) : w[0].toLowerCase() === L.toLowerCase());
  const ownerOf = (w) => (letters.items.find((it) => (it.pics || []).some((p) => p.word === w)) || {}).text || w[0].toUpperCase();

  // one basket per farm screen, on a free spot beside the road
  const BASKETS = [
    { id: "ispy-ae", s: 0, x: 34, y: 58, letters: "ABCDE" },
    { id: "ispy-fj", s: 1, x: 36, y: 58, letters: "FGHIJ" },
    { id: "ispy-kn", s: 2, x: 40, y: 58, letters: "KLMN" },
    { id: "ispy-or", s: 3, x: 88, y: 58, letters: "OPQR" },
    { id: "ispy-sv", s: 4, x: 62, y: 58, letters: "STUV" },
    { id: "ispy-wz", s: 5, x: 62, y: 58, letters: "WXYZ" },
  ];
  const load = () => { const v = C().storage.get(KEY, []); return new Set(Array.isArray(v) ? v : []); };
  const keep = (L) => { const v = load(); if (v.has(L)) return false; v.add(L); C().storage.set(KEY, [...v]); return true; };

  // 🧺 the basket (viewBox 0 0 100 100): wicker, a handle, a gingham cloth, googly eyes, a grin and a tag
  const basket = (tag) => `<svg viewBox="0 -4 100 104" aria-hidden="true"><g stroke="#333" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
    <path d="M18 44Q18 4 50 4Q82 4 82 44" fill="none" stroke="#333" stroke-width="10"/><path d="M18 44Q18 4 50 4Q82 4 82 44" fill="none" stroke="#c8935a" stroke-width="5"/>
    <path d="M14 40Q30 30 50 38Q70 30 86 40L80 50H20Z" fill="#fff"/><path d="M24 36L28 48M36 33L40 47M50 38V48M62 33L60 47M74 36L72 48" stroke="#e53935" stroke-width="4"/>
    <path d="M8 46H92L84 94Q82 98 76 98H24Q18 98 16 94Z" fill="#d7a86e"/>
    <g fill="none" stroke="#a0703a" stroke-width="2"><path d="M12 58H88M14 70H86M16 82H84"/><path d="M26 46L28 98M40 46V98M60 46V98M74 46L72 98"/></g>
    <path d="M8 46H92" stroke-width="5"/>${H.eyes(36, 62, 9, 62, 61, 10)}<path d="M38 80Q50 90 62 80Z" fill="#7a1a2a"/>
    ${tag ? `<path d="M86 50L94 62" stroke-width="2"/><rect x="82" y="60" width="18" height="16" rx="4" fill="#fff59d"/><text x="91" y="73" font-size="13" text-anchor="middle" stroke="none" fill="#333">${tag}</text>` : ""}</g></svg>`;

  // the 8 pictures in the meadow: 3 of the letter's, 5 others (look-alike / sound-alike letters first)
  function deal(L) {
    const sh = C().shuffle;
    const right = sh([...(itemOf(L).pics || [])].filter((p) => fits(p.word, L))).slice(0, 3);
    const tricky = itemOf(L).tricky || [];
    const pool = (ls) => ls.flatMap((l) => (itemOf(l).pics || []).filter((p) => !fits(p.word, L)));
    const near = sh(pool(tricky)).slice(0, 2);
    const rest = sh(pool(letters.items.map((it) => it.text).filter((l) => l !== L && !tricky.includes(l)))).filter((p) => !near.some((q) => q.word === p.word));
    const wrong = [...near, ...rest].slice(0, 8 - right.length);
    return sh([...right.map((p) => ({ ...p, ok: true })), ...wrong.map((p) => ({ ...p, ok: false }))]);
  }
  const SPOTS = [[12, 46], [36, 40], [62, 46], [87, 40], [16, 90], [40, 84], [64, 92], [88, 84]]; // (feet: % of the meadow)

  function open(b) {
    const root = document.getElementById("explore");
    if (!root || root.querySelector(".isp")) return;
    const done0 = load();
    let i = Math.max(0, [...b.letters].findIndex((L) => !done0.has(L)));
    let busy = false, got = 0, need = 3, token = 0;
    const box = document.createElement("div"); box.className = "isp";
    box.innerHTML = `<div class="isp-in">
      <div class="isp-top"><button class="isp-arr" data-d="-1" aria-label="back">◀</button>
        <button class="isp-bk" aria-label="basket"><span class="isp-svg">${basket("")}</span><span class="isp-tag"></span><span class="isp-pips"></span></button>
        <div class="isp-bub"></div><button class="isp-arr" data-d="1" aria-label="next">▶</button></div>
      <div class="isp-field"><svg class="isp-bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="100" fill="#9ccc65"/>
        <path d="M0 0H100V14Q80 20 60 14T20 15T0 16Z" fill="#b3e5fc"/><path d="M0 16Q20 8 40 15T80 12T100 15V20H0Z" fill="#7cb342"/>
        ${[...Array(18).keys()].map((k) => { const x = (k * 37) % 100, y = 24 + ((k * 53) % 72); return `<path d="M${x} ${y}l-1 -3M${x} ${y}l0 -3.5M${x} ${y}l1 -3" stroke="#6a9f3a" stroke-width=".6"/>`; }).join("")}
        ${[[6, 96], [50, 98], [95, 97], [28, 52], [74, 54]].map(([x, y]) => `<text x="${x}" y="${y}" font-size="5" text-anchor="middle">🌼</text>`).join("")}</svg></div>
      <div class="dm-shelf isp-shelf">${[...b.letters].map((L) => `<button class="isp-chip" data-l="${L}">${L}${L.toLowerCase()}<i>✔</i></button>`).join("")}</div>
      <button class="dm-x" aria-label="close">✕</button></div>`;
    const $ = (s) => box.querySelector(s), $$ = (s) => [...box.querySelectorAll(s)];
    const field = $(".isp-field"), bk = $(".isp-bk");
    const bump = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
    const L = () => b.letters[i];
    const spy = () => (L() === "X" ? `I spy with my little eye, something ending in X!` : `I spy with my little eye, something beginning with ${nameOf(L())}!`);

    function shelf() {
      const d = load();
      $$(".isp-chip").forEach((c) => { c.classList.toggle("got", d.has(c.dataset.l)); c.classList.toggle("on", c.dataset.l === L()); });
    }
    function pips() { $(".isp-pips").innerHTML = [...Array(need).keys()].map((k) => `<i class="${k < got ? "on" : ""}"></i>`).join(""); }
    function start(quiet) {
      token++; busy = false; got = 0;
      bk.classList.remove("full");
      const things = deal(L()); need = things.filter((t) => t.ok).length;
      $(".isp-tag").innerHTML = L() === "X" ? `<small>…</small>x` : `${L()}${L().toLowerCase()}`;
      $(".isp-bub").innerHTML = L() === "X" ? `I spy… <b>…x</b>!` : `I spy… <b>${L().toLowerCase()}</b>!`;
      field.querySelectorAll(".isp-t").forEach((t) => t.remove());
      const spots = C().shuffle(SPOTS.map((p) => [...p]));
      things.forEach((t, k) => {
        const [x, y] = spots[k];
        const el = document.createElement("button"); el.className = "isp-t";
        el.style.left = `${x + (Math.random() * 6 - 3)}%`; el.style.top = `${y + Math.random() * 3}%`; el.style.animationDelay = `${k * 0.06}s`;
        el.innerHTML = `<span class="em">${t.emoji}</span>`; el.setAttribute("aria-label", t.word);
        el.addEventListener("click", (ev) => { ev.stopPropagation(); pick(el, t); });
        field.appendChild(el);
      });
      pips(); shelf(); bump(bk, "wig");
      if (!quiet) C().sfx.tone(660, 0.05, "square", 0.05);
      C().say(spy());
    }
    function pick(el, t) {
      if (busy || el.classList.contains("in") || bk.classList.contains("full")) return;
      if (!t.ok) { // not this letter: it says what it is and stays
        bump(el, "no");
        const o = ownerOf(t.word);
        C().say(`That's ${t.word}! ${nameOf(o)} for ${t.word}!`);
        [300, 220].forEach((f, j) => C().sfx.tone(f, 0.1, "square", 0.04, j * 0.1));
        const n = document.createElement("span"); n.className = "isp-no"; n.textContent = o === "X" ? "x" : o.toLowerCase(); el.appendChild(n); setTimeout(() => n.remove(), 1300);
        return;
      }
      busy = true; el.classList.add("in");
      bump(el, "yay");
      C().say(`${nameOf(L())} for ${t.word}!`);
      [523, 659, 784].forEach((f, j) => C().sfx.tone(f, 0.08, "triangle", 0.08, j * 0.06));
      const my = token;
      setTimeout(() => { // fly into the basket
        if (my !== token || !box.isConnected) return;
        const a = el.getBoundingClientRect(), c = bk.getBoundingClientRect();
        const fly = el.cloneNode(true); fly.className = "isp-t isp-fly";
        fly.style.left = `${a.left + a.width / 2}px`; fly.style.top = `${a.top + a.height}px`; fly.style.width = `${a.width}px`;
        box.appendChild(fly); el.style.visibility = "hidden"; void fly.offsetWidth;
        fly.style.left = `${c.left + c.width * 0.45}px`; fly.style.top = `${c.top + c.height * 0.5}px`; fly.style.transform = "translate(-50%,-100%) scale(.35) rotate(200deg)";
        setTimeout(() => {
          fly.remove(); if (my !== token) return;
          got++; pips(); bump(bk, "gulp"); C().sfx.tone(140, 0.12, "sine", 0.25);
          busy = false;
          if (got >= need) full();
        }, 650);
      }, 700);
    }
    function full() {
      busy = true; bk.classList.add("full");
      const isNew = keep(L());
      C().sfx.happy();
      setTimeout(() => C().say(`Picnic time! ${nameOf(L())}!`), 300);
      const c = document.createElement("div"); c.className = "dm-party";
      c.innerHTML = [...Array(14).keys()].map((k) => `<i style="--x:${(k * 37) % 100}%;--d:${(k % 6) * 0.12}s">${["🧺", "⭐", "🎉"][k % 3]}</i>`).join("");
      $(".isp-in").appendChild(c); setTimeout(() => c.remove(), 2600);
      if (isNew) { shelf(); const s = $(`.isp-chip[data-l="${L()}"]`); if (s) bump(s, "just"); const n = document.createElement("span"); n.className = "dm-new"; n.textContent = "NEW!"; bk.appendChild(n); setTimeout(() => n.remove(), 1800); }
      const all = [...b.letters].every((x) => load().has(x));
      const my = token;
      setTimeout(() => {
        if (my !== token || !box.isConnected) return;
        if (all && isNew) { C().sfx.fanfare(); C().say("Wow! You found them all!"); }
        const d = load(), next = [...b.letters].findIndex((x, k) => k > i && !d.has(x)), any = [...b.letters].findIndex((x) => !d.has(x));
        i = next >= 0 ? next : any >= 0 ? any : (i + 1) % b.letters.length;
        setTimeout(() => box.isConnected && my === token && start(true), all && isNew ? 1800 : 0);
      }, 2600);
    }

    $$(".isp-arr").forEach((a) => a.addEventListener("click", () => { i = (i + +a.dataset.d + b.letters.length) % b.letters.length; start(); }));
    $$(".isp-chip").forEach((c) => c.addEventListener("click", () => { i = b.letters.indexOf(c.dataset.l); start(); }));
    bk.addEventListener("click", () => { bump(bk, "wig"); C().say(spy()); });
    $(".dm-x").addEventListener("click", () => { token++; box.remove(); });
    box.addEventListener("click", (v) => { v.stopPropagation(); if (v.target === box) { token++; box.remove(); } });
    root.appendChild(box);
    start(true);
  }

  BASKETS.forEach((b) => X.PLACES.farm.critters.push({ s: b.s, x: b.x, y: b.y, k: 1.5, art: basket("🔍"), still: true, cls: "isp-mini", tap: () => open(b) }));

  // (the ✕, shelf, NEW! and party reuse the dial machine's CSS: js/explore-dials.js)
  const css = document.createElement("style");
  css.textContent = `
#explore .isp{position:absolute;inset:0;z-index:985;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;--u:min(.9vw,1.25vh)}
#explore .isp button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#explore .isp-in{position:relative;width:min(94vw,1100px);background:#fff8e1;border:6px solid #333;border-radius:32px;padding:calc(var(--u)*1.6) calc(var(--u)*2.4) calc(var(--u)*1.8);box-shadow:0 10px 0 rgba(0,0,0,.25);animation:dmIn .35s cubic-bezier(.3,1.5,.5,1)}
#explore .isp-top{display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*2.5)}
#explore .isp .isp-arr{flex:0 0 auto;width:calc(var(--u)*8);height:calc(var(--u)*8);border:4px solid #333;border-radius:50%;background:#ffeb3b;font-size:calc(var(--u)*3.6);color:#333;padding:0;box-shadow:0 4px 0 rgba(0,0,0,.3)}
#explore .isp .isp-bk{position:relative;border:0;background:none;padding:0;width:calc(var(--u)*20);height:calc(var(--u)*20)}
#explore .isp-svg svg{width:100%;height:100%;overflow:visible;display:block}
#explore .isp-bk.wig .isp-svg{display:block;animation:qxWiggleOnce .5s}
#explore .isp-bk.gulp .isp-svg{display:block;animation:ispGulp .45s cubic-bezier(.3,1.6,.5,1)}
#explore .isp-bk.full .isp-svg{display:block;animation:ispHop .5s ease-in-out 3 alternate}
@keyframes ispGulp{40%{transform:scale(1.15,.88)}}
@keyframes ispHop{to{transform:translateY(-12%) rotate(4deg)}}
#explore .isp-tag{position:absolute;right:-44%;top:50%;background:#fff59d;border:4px solid #333;border-radius:12px;padding:0 calc(var(--u)*1.2);font-family:'Dash A',Arial Black,Arial Rounded MT Bold,sans-serif;font-weight:900;font-size:calc(var(--u)*6);line-height:1.2;color:#e53935;transform:rotate(8deg);box-shadow:0 4px 0 rgba(0,0,0,.2)}
#explore .isp-tag small{color:#999;font-size:.6em}
#explore .isp-pips{position:absolute;left:50%;bottom:-6%;transform:translateX(-50%);display:flex;gap:calc(var(--u)*.8)}
#explore .isp-pips i{width:calc(var(--u)*3);height:calc(var(--u)*3);border-radius:50%;border:3px solid #333;background:#fff}
#explore .isp-pips i.on{background:#43a047}
#explore .isp-bub{position:relative;margin-left:calc(var(--u)*5);background:#fff;border:4px solid #333;border-radius:22px;padding:calc(var(--u)*1) calc(var(--u)*2.6);font-weight:900;font-size:calc(var(--u)*5.4);white-space:nowrap;box-shadow:0 4px 0 rgba(0,0,0,.2)}
#explore .isp-bub b{color:#e53935;font-family:'Dash A',Arial Black,Arial Rounded MT Bold,sans-serif;font-size:1.25em}
#explore .isp-field{position:relative;margin-top:calc(var(--u)*2.4);height:min(46vh,calc(var(--u)*44));border:5px solid #333;border-radius:20px;overflow:hidden}
#explore .isp-bg{position:absolute;inset:0;width:100%;height:100%}
#explore .isp-t{position:absolute;transform:translate(-50%,-100%);border:0;background:none;padding:0;animation:ispIn .4s cubic-bezier(.3,1.6,.5,1) backwards}
#explore .isp-t .em{display:block;font-size:min(11vw,12vh);line-height:1;filter:drop-shadow(0 6px 0 rgba(0,0,0,.18))}
#explore .isp-t .pic-img{width:1.1em;height:1.1em}
#explore .isp-t.no .em{animation:dmNo .35s 2}
#explore .isp-t.yay .em{animation:wzJump .6s cubic-bezier(.3,1.6,.5,1)}
#explore .isp-fly{position:fixed;z-index:999;transition:left .6s ease-in,top .6s cubic-bezier(.4,-.6,.7,1),transform .6s ease-in;pointer-events:none;animation:none}
#explore .isp-no{position:absolute;left:50%;top:-10%;transform:translateX(-50%);background:#fff;border:3px solid #333;border-radius:50%;width:1.6em;height:1.6em;line-height:1.45em;text-align:center;font-family:'Dash A',Arial Black,sans-serif;font-weight:900;font-size:calc(var(--u)*4.4);color:#1e88e5;animation:dmPop .3s cubic-bezier(.3,1.6,.5,1);pointer-events:none}
@keyframes ispIn{from{transform:translate(-50%,-100%) scale(0)}}
#explore .isp-shelf{margin-top:calc(var(--u)*1.6)}
#explore .isp .isp-chip{position:relative;min-width:calc(var(--u)*10);height:calc(var(--u)*7);border:3px solid #8d6e63;border-radius:12px;background:#efd9b4;padding:0 calc(var(--u)*1);font-family:'Dash A',Arial Black,Arial Rounded MT Bold,sans-serif;font-weight:900;font-size:calc(var(--u)*4.4);color:#8d6e63}
#explore .isp-chip i{display:none;position:absolute;right:-8px;top:-10px;font-style:normal;font-size:.7em;background:#43a047;color:#fff;border-radius:50%;width:1.4em;height:1.4em;line-height:1.4em;border:2px solid #333}
#explore .isp-chip.got{background:#fff;border-color:#333;color:#333}
#explore .isp-chip.got i{display:block}
#explore .isp-chip.on{outline:4px solid #e53935;outline-offset:2px}
#explore .isp-chip.just{animation:dmJust .7s cubic-bezier(.3,1.7,.5,1)}
`;
  document.head.appendChild(css);
  window.ISpyBasket = { BASKETS, open };
})();
