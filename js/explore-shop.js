// 🛒 FARM SHOP (2026-12-15, your pick for 🚜 Phonics Farm): one googly-eyed shop on the Barnyard screen.
// Tap it: inside, the farm animals come in one at a time (the 26 farm-building animals, js/explore-farm.js
// `FarmPals`, drawn without their doors). Each wants things that start like its own name: "Hello! I'm Bear!
// I want things beginning with B, please!" (Box, for X: "things ending in X"). The shelves hold 9 pictures:
// 3 of the letter's (never the animal itself) and 6 others, look-alike / sound-alike letters (`tricky`) first.
// Drag a picture into the customer's paper bag (a tap works too):
//  · it fits: it drops into the bag, "B for ball!", a pip fills, the customer hops;
//  · it doesn't: the customer shakes its head, "No thanks! That's cat! C for cat!", and it slides back. No losing.
// Bag full (3, or 2 when the letter has fewer pictures): DING! on the bell, "Thank you!", the customer walks out
// and the next one comes in (a random animal you haven't served yet). The row of letters at the bottom shows who
// you've served (✔) and lets you call any animal in. Saved per player: wwe.explore.shop = ["B", …].
(function () {
  "use strict";
  const X = window.Explore;
  const P = window.FarmPals;
  if (!X || !X.PLACES.farm || !P) return;
  const C = () => window.Core;
  const KEY = "wwe.explore.shop";
  const H = X.H;
  const letters = (window.WORD_LISTS || []).find((l) => l.id === "letters-az") || { items: [] };
  const AZ = letters.items.map((it) => it.text).filter((L) => P.word(L));
  const itemOf = (L) => letters.items.find((it) => it.text === L) || { text: L, pics: [] };
  const nameOf = (L) => itemOf(L).say || L;
  const fits = (w, L) => (L === "X" ? /x$/i.test(w) : w[0].toLowerCase() === L.toLowerCase());
  const ownerOf = (w) => (letters.items.find((it) => (it.pics || []).some((p) => p.word === w)) || {}).text || w[0].toUpperCase();
  const cap = (w) => w[0].toUpperCase() + w.slice(1);
  const load = () => { const v = C().storage.get(KEY, []); return new Set(Array.isArray(v) ? v : []); };
  const keep = (L) => { const v = load(); if (v.has(L)) return false; v.add(L); C().storage.set(KEY, [...v]); return true; };

  // 🏪 the shop on the map (viewBox 0 -4 100 104): a pitched roof, a SHOP sign, a striped awning, googly-eyed
  // windows, a grin, the door, and crates of fruit and veg either side
  const shop = () => `<svg viewBox="0 -4 100 104" aria-hidden="true"><g stroke="#333" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
    <path d="M2 36L50 2L98 36Z" fill="#a1683a"/><path d="M14 30L50 6L86 30" fill="none" stroke="#8d5524" stroke-width="2"/>
    <rect x="10" y="34" width="80" height="63" fill="#fff3e0"/><path d="M10 50H90M10 64H90M10 80H90" stroke="#e8d3b0" stroke-width="1.5"/>
    <rect x="28" y="12" width="44" height="17" rx="4" fill="#fff59d"/><text x="50" y="26" font-size="14" font-weight="900" text-anchor="middle" fill="#e53935" stroke="none">SHOP</text>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => `<path d="M${6 + k * 11} 36H${17 + k * 11}V46Q${11.5 + k * 11} 52 ${6 + k * 11} 46Z" fill="${k % 2 ? "#fff" : "#e53935"}"/>`).join("")}
    <path d="M6 36H94" stroke-width="3"/>
    ${H.eyes(30, 60, 8.5, 70, 60, 9.5)}<path d="M43 63Q50 70 57 63Z" fill="#7a1a2a"/>
    ${H.door(50, 97, 18, 25, "#43a047")}
    <rect x="12" y="82" width="22" height="15" fill="#c8935a"/><path d="M12 89H34" stroke="#a0703a" stroke-width="1.5"/>
    <g stroke-width="1.5"><circle cx="17" cy="80" r="4" fill="#e53935"/><circle cx="24" cy="78" r="4" fill="#e53935"/><circle cx="30" cy="80" r="4" fill="#e53935"/></g>
    <rect x="66" y="82" width="22" height="15" fill="#c8935a"/><path d="M66 89H88" stroke="#a0703a" stroke-width="1.5"/>
    <g stroke-width="1.5"><path d="M70 82L68 74L74 80Z" fill="#ff9800"/><path d="M77 82L77 72L80 81Z" fill="#ff9800"/><path d="M84 82L86 74L81 80Z" fill="#ff9800"/>
      <path d="M68 74l-2 -4M77 72l0 -4M86 74l2 -4" stroke="#43a047" stroke-width="2"/></g></g></svg>`;

  // 🛍️ the customer's paper bag (viewBox 0 0 100 100), with a letter tag
  const bag = () => `<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#333" stroke-width="3" stroke-linejoin="round">
    <path d="M30 26Q30 6 50 6Q70 6 70 26" fill="none" stroke-width="6"/><path d="M30 26Q30 6 50 6Q70 6 70 26" fill="none" stroke="#c8935a" stroke-width="2.5"/>
    <path d="M14 24H86L92 96H8Z" fill="#d7a86e"/><path d="M14 24L20 34H80L86 24" fill="#c8935a"/><path d="M20 34L22 96M80 34L78 96" stroke="#b5884f" stroke-width="1.5"/></g></svg>`;

  // the 9 pictures on the shelves: up to 3 for the letter (not the customer itself), 6 others (tricky letters first)
  function deal(L) {
    const sh = C().shuffle, me = P.word(L);
    const right = sh((itemOf(L).pics || []).filter((p) => fits(p.word, L) && p.word !== me)).slice(0, 3);
    const tricky = itemOf(L).tricky || [];
    const pool = (ls) => ls.flatMap((l) => (itemOf(l).pics || []).filter((p) => !fits(p.word, L)));
    const near = sh(pool(tricky)).slice(0, 3);
    const rest = sh(pool(AZ.filter((l) => l !== L && !tricky.includes(l)))).filter((p) => !near.some((q) => q.word === p.word));
    const wrong = [...near, ...rest].slice(0, 9 - right.length);
    return sh([...right.map((p) => ({ ...p, ok: true })), ...wrong.map((p) => ({ ...p, ok: false }))]);
  }

  function open() {
    const root = document.getElementById("explore");
    if (!root || root.querySelector(".shp")) return;
    let L = null, busy = false, got = 0, need = 3, token = 0;
    const box = document.createElement("div"); box.className = "shp";
    box.innerHTML = `<div class="shp-in">
      <div class="shp-scene">
        <div class="shp-wall"></div>
        <div class="shp-shelves"></div>
        <div class="shp-cus"><div class="shp-cus-in"></div></div>
        <div class="shp-bub"></div>
        <div class="shp-counter"><div class="shp-bell">🛎️</div></div>
        <button class="shp-bag" aria-label="bag"><span class="shp-bag-svg">${bag()}</span><span class="shp-tag"></span><span class="shp-pips"></span></button>
      </div>
      <div class="shp-row">${AZ.map((l) => `<button class="shp-chip" data-l="${l}">${l.toLowerCase()}<i>✔</i></button>`).join("")}</div>
      <button class="dm-x" aria-label="close">✕</button></div>`;
    const $ = (s) => box.querySelector(s), $$ = (s) => [...box.querySelectorAll(s)];
    const shelves = $(".shp-shelves"), bg = $(".shp-bag"), cus = $(".shp-cus"), cusIn = $(".shp-cus-in");
    const bump = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
    const ask = () => (L === "X" ? `things ending in X` : `things beginning with ${nameOf(L)}`);
    const hello = () => `Hello! I'm ${cap(P.word(L))}! I want ${ask()}, please!`;

    function row() {
      const d = load();
      $$(".shp-chip").forEach((c) => { c.classList.toggle("got", d.has(c.dataset.l)); c.classList.toggle("on", c.dataset.l === L); });
    }
    function pips() { $(".shp-pips").innerHTML = [...Array(need).keys()].map((k) => `<i class="${k < got ? "on" : ""}"></i>`).join(""); }
    function say(html, cls = "") { const b = $(".shp-bub"); b.className = `shp-bub ${cls}`; b.innerHTML = html; bump(b, "pop"); }

    // 🚶 a customer walks in
    function start(l, quiet) {
      token++; busy = true; got = 0; L = l;
      const my = token;
      cusIn.innerHTML = `<svg viewBox="0 -4 100 104" aria-hidden="true"><g stroke="#333" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${P.art(L)}</g></svg>`;
      cus.className = "shp-cus in";
      bg.classList.remove("full", "out");
      $(".shp-tag").innerHTML = L === "X" ? `<small>…</small>x` : `${L}${L.toLowerCase()}`;
      $(".shp-bub").className = "shp-bub hide";
      const things = deal(L); need = things.filter((t) => t.ok).length;
      shelves.innerHTML = "";
      things.forEach((t, k) => {
        const cell = document.createElement("div"); cell.className = "shp-cell";
        const el = document.createElement("button"); el.className = "shp-t"; el.style.animationDelay = `${k * 0.05}s`;
        el.innerHTML = `<span class="em">${t.emoji}</span>`; el.setAttribute("aria-label", t.word);
        drag(el, t);
        cell.appendChild(el); shelves.appendChild(cell);
      });
      pips(); row();
      if (!quiet) C().sfx.tone(660, 0.05, "square", 0.05);
      [880, 1175].forEach((f, j) => C().sfx.tone(f, 0.12, "sine", 0.06, 0.15 + j * 0.12)); // (the shop door bell)
      setTimeout(() => {
        if (my !== token || !box.isConnected) return;
        busy = false;
        say(L === "X" ? `<b>…x</b> things, please!` : `<b>${L.toLowerCase()}</b> things, please!`);
        C().say(hello());
      }, 700);
    }

    // ✋ drag a picture to the bag (a tap without moving sends it straight there)
    function drag(el, t) {
      el.addEventListener("pointerdown", (e) => {
        if (busy || el.classList.contains("sold")) return;
        e.preventDefault();
        const x0 = e.clientX, y0 = e.clientY;
        let ghost = null;
        const hit = (ev) => { const r = bg.getBoundingClientRect(), pad = r.width * 0.4; return ev.clientX > r.left - pad && ev.clientX < r.right + pad && ev.clientY > r.top - pad && ev.clientY < r.bottom + pad; };
        const move = (ev) => {
          if (!ghost && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 10) return;
          if (!ghost) {
            const r = el.getBoundingClientRect();
            ghost = el.cloneNode(true); ghost.className = "shp-t shp-ghost"; ghost.style.width = `${r.width}px`;
            box.appendChild(ghost); el.classList.add("lift");
          }
          ghost.style.left = `${ev.clientX}px`; ghost.style.top = `${ev.clientY}px`;
          bg.classList.toggle("hover", hit(ev));
        };
        const up = (ev) => {
          document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up);
          bg.classList.remove("hover");
          if (busy) { if (ghost) ghost.remove(); el.classList.remove("lift"); return; }
          if (!ghost || hit(ev)) return give(el, t, ghost);
          back(el, ghost);
        };
        document.addEventListener("pointermove", move); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
      });
    }
    // the picture slides back onto its shelf
    function back(el, ghost) {
      if (!ghost) { el.classList.remove("lift"); bump(el, "no"); return; }
      const r = el.getBoundingClientRect();
      ghost.style.transition = "left .3s ease-in, top .3s ease-in";
      ghost.style.left = `${r.left + r.width / 2}px`; ghost.style.top = `${r.top + r.height / 2}px`;
      setTimeout(() => { ghost.remove(); el.classList.remove("lift"); bump(el, "no"); }, 320);
    }
    function give(el, t, ghost) {
      if (!t.ok) { // 🙅 not this letter: the customer says no, and it goes back
        bump(cus, "nope");
        const o = ownerOf(t.word);
        say(`No thanks! <b class="no">${o === "X" ? "x" : o.toLowerCase()}</b> for ${t.word}!`, "no");
        C().say(`No thanks! That's ${t.word}! ${nameOf(o)} for ${t.word}!`);
        [300, 220].forEach((f, j) => C().sfx.tone(f, 0.1, "square", 0.04, j * 0.1));
        back(el, ghost);
        return;
      }
      busy = true;
      const my = token;
      const a = el.getBoundingClientRect(), c = bg.getBoundingClientRect();
      let fly = ghost;
      if (!fly) { fly = el.cloneNode(true); fly.className = "shp-t shp-ghost"; fly.style.width = `${a.width}px`; fly.style.left = `${a.left + a.width / 2}px`; fly.style.top = `${a.top + a.height / 2}px`; box.appendChild(fly); }
      el.classList.remove("lift"); el.classList.add("sold");
      void fly.offsetWidth;
      fly.classList.add("drop");
      fly.style.left = `${c.left + c.width / 2}px`; fly.style.top = `${c.top + c.height * 0.4}px`;
      C().say(`${nameOf(L)} for ${t.word}!`);
      say(`<b>${L === "X" ? "x" : L.toLowerCase()}</b> for ${t.word}! Yum!`);
      setTimeout(() => {
        fly.remove(); if (my !== token || !box.isConnected) return;
        got++; pips(); bump(bg, "gulp"); bump(cus, "yay");
        [523, 659, 784].forEach((f, j) => C().sfx.tone(f, 0.08, "triangle", 0.08, j * 0.06));
        busy = false;
        if (got >= need) paid();
      }, 520);
    }
    // 🛎️ bag full: ding, thank you, out the door, next customer
    function paid() {
      busy = true;
      const my = token, isNew = keep(L);
      bg.classList.add("full");
      setTimeout(() => {
        if (my !== token || !box.isConnected) return;
        bump($(".shp-bell"), "ding");
        [1568, 2093].forEach((f, j) => C().sfx.tone(f, 0.35, "sine", 0.12, j * 0.05));
        C().sfx.happy();
        say(`Thank you! Bye bye!`);
        C().say(`Thank you! Bye bye!`);
        const c = document.createElement("div"); c.className = "dm-party";
        c.innerHTML = [...Array(14).keys()].map((k) => `<i style="--x:${(k * 37) % 100}%;--d:${(k % 6) * 0.12}s">${["🛒", "⭐", "🎉"][k % 3]}</i>`).join("");
        $(".shp-in").appendChild(c); setTimeout(() => c.remove(), 2600);
        if (isNew) { row(); const s = $(`.shp-chip[data-l="${L}"]`); if (s) bump(s, "just"); const n = document.createElement("span"); n.className = "dm-new"; n.textContent = "NEW!"; bg.appendChild(n); setTimeout(() => n.remove(), 1800); }
      }, 500);
      const all = AZ.every((x) => load().has(x));
      setTimeout(() => { if (my === token && box.isConnected) { cus.className = "shp-cus out"; bg.classList.add("out"); $(".shp-bub").className = "shp-bub hide"; } }, 2600);
      setTimeout(() => {
        if (my !== token || !box.isConnected) return;
        if (all && isNew) { C().sfx.fanfare(); C().say("Wow! You helped every animal on the farm!"); }
        setTimeout(() => box.isConnected && my === token && start(next(), true), all && isNew ? 2200 : 0);
      }, 3500);
    }
    // the next customer: an animal you haven't served yet (any animal once you've served them all)
    function next() {
      const d = load(), left = AZ.filter((x) => !d.has(x) && x !== L);
      return C().shuffle(left.length ? left : AZ.filter((x) => x !== L))[0];
    }

    $$(".shp-chip").forEach((c) => c.addEventListener("click", () => { if (c.dataset.l !== L || !busy) start(c.dataset.l); }));
    cus.addEventListener("click", () => { if (!L || cus.classList.contains("out")) return; bump(cus, "yay"); C().say(hello()); });
    bg.addEventListener("click", () => bump(bg, "gulp"));
    $(".dm-x").addEventListener("click", () => { token++; box.remove(); });
    box.addEventListener("click", (v) => { v.stopPropagation(); if (v.target === box) { token++; box.remove(); } });
    root.appendChild(box);
    start(next(), true);
  }

  // on the Barnyard screen (A–E)
  X.PLACES.farm.critters.push({ s: 0, x: 66, y: 30, k: 2.2, art: shop(), still: true, cls: "shp-mini", tap: () => open() });

  // (the ✕, NEW! and party reuse the dial machine's CSS: js/explore-dials.js)
  const css = document.createElement("style");
  css.textContent = `
#explore .shp{position:absolute;inset:0;z-index:985;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;--u:min(.9vw,1.25vh)}
#explore .shp button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#explore .shp-in{position:relative;width:min(94vw,1100px);background:#fff8e1;border:6px solid #333;border-radius:32px;padding:calc(var(--u)*1.8) calc(var(--u)*2.4);box-shadow:0 10px 0 rgba(0,0,0,.25);animation:dmIn .35s cubic-bezier(.3,1.5,.5,1)}
#explore .shp-scene{position:relative;height:min(60vh,calc(var(--u)*58));border:5px solid #333;border-radius:20px;overflow:hidden;background:#ffe0b2}
#explore .shp-wall{position:absolute;inset:0;background:repeating-linear-gradient(90deg,#ffe0b2 0 calc(var(--u)*4),#ffd59a calc(var(--u)*4) calc(var(--u)*8))}
#explore .shp-wall::after{content:"";position:absolute;left:0;right:0;bottom:0;height:8%;background:#a1683a;border-top:4px solid #333}
#explore .shp-shelves{position:absolute;left:3%;top:5%;width:54%;height:82%;display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);background:#c8935a;border:5px solid #333;border-radius:10px;padding:0 calc(var(--u)*1)}
#explore .shp-cell{position:relative;display:flex;align-items:flex-end;justify-content:center;border-bottom:calc(var(--u)*1.6) solid #8d5524;box-shadow:inset 0 -4px 0 #333}
#explore .shp-cell:nth-child(n+7){border-bottom:0;box-shadow:none}
#explore .shp-t{border:0;background:none;padding:0 0 calc(var(--u)*.6);touch-action:none;animation:shpIn .4s cubic-bezier(.3,1.6,.5,1) backwards}
#explore .shp-t .em{display:block;font-size:min(8.5vw,10.5vh);line-height:1;filter:drop-shadow(0 5px 0 rgba(0,0,0,.18));pointer-events:none}
#explore .shp-t .pic-img{width:1.1em;height:1.1em}
#explore .shp-t.lift,#explore .shp-t.sold{visibility:hidden}
#explore .shp-t.no .em{animation:dmNo .35s 2}
@keyframes shpIn{from{transform:scale(0)}}
#explore .shp-ghost{position:fixed;z-index:999;transform:translate(-50%,-50%) scale(1.15);pointer-events:none;animation:none;padding:0}
#explore .shp-ghost.drop{transition:left .5s ease-in,top .5s cubic-bezier(.4,-.7,.7,1),transform .5s ease-in;transform:translate(-50%,-50%) scale(.3) rotate(160deg)}
#explore .shp-cus{position:absolute;left:69%;width:30%;bottom:20%;height:54%;pointer-events:auto;cursor:pointer}
#explore .shp-cus-in{width:100%;height:100%}
#explore .shp-cus-in svg{width:100%;height:100%;overflow:visible;display:block}
#explore .shp-cus.in .shp-cus-in{animation:shpWalk .7s ease-out}
#explore .shp-cus.out .shp-cus-in{animation:shpLeave .8s ease-in forwards}
#explore .shp-cus.yay .shp-cus-in{animation:wzJump .6s cubic-bezier(.3,1.6,.5,1)}
#explore .shp-cus.nope .shp-cus-in{animation:shpNope .5s}
@keyframes shpWalk{0%{transform:translateX(130%) translateY(0)}20%{transform:translateX(104%) translateY(-6%)}40%{transform:translateX(78%) translateY(0)}60%{transform:translateX(52%) translateY(-6%)}80%{transform:translateX(26%) translateY(0)}}
@keyframes shpLeave{20%{transform:translateX(0) translateY(-8%)}40%{transform:translateX(30%) translateY(0)}60%{transform:translateX(60%) translateY(-8%)}100%{transform:translateX(140%) translateY(0)}}
@keyframes shpNope{20%{transform:rotate(-8deg)}40%{transform:rotate(8deg)}60%{transform:rotate(-6deg)}80%{transform:rotate(5deg)}}
#explore .shp-counter{position:absolute;left:57%;right:-2%;bottom:0;height:30%;background:#a1683a;border-top:5px solid #333;border-left:5px solid #333;border-radius:14px 0 0 0;box-shadow:inset 0 calc(var(--u)*2) 0 #c8935a}
#explore .shp-bell{position:absolute;left:27%;top:calc(var(--u)*-6.4);font-size:calc(var(--u)*7);line-height:1}
#explore .shp-bell.ding{animation:shpDing .6s}
@keyframes shpDing{20%{transform:rotate(-18deg) scale(1.2)}50%{transform:rotate(14deg) scale(1.2)}80%{transform:rotate(-6deg)}}
#explore .shp .shp-bag{position:absolute;left:58%;bottom:18%;width:calc(var(--u)*16);height:calc(var(--u)*16);border:0;background:none;padding:0;z-index:2;touch-action:none}
#explore .shp-bag-svg{display:block;width:100%;height:100%}
#explore .shp-bag-svg svg{width:100%;height:100%;display:block;overflow:visible}
#explore .shp-bag.hover .shp-bag-svg{animation:none;transform:scale(1.15);filter:drop-shadow(0 0 10px #fff59d)}
#explore .shp-bag.gulp .shp-bag-svg{animation:ispGulp .45s cubic-bezier(.3,1.6,.5,1)}
#explore .shp-bag.out{transition:transform .8s ease-in .2s,opacity .5s .5s;transform:translateX(220%);opacity:0}
#explore .shp-tag{position:absolute;left:50%;top:56%;white-space:nowrap;transform:translate(-50%,-50%) rotate(-6deg);background:#fff59d;border:3px solid #333;border-radius:10px;padding:0 calc(var(--u)*1);font-family:'Dash A',Arial Black,Arial Rounded MT Bold,sans-serif;font-weight:900;font-size:calc(var(--u)*5);line-height:1.15;color:#e53935;pointer-events:none}
#explore .shp-tag small{color:#999;font-size:.6em}
#explore .shp-pips{position:absolute;left:50%;bottom:-8%;transform:translateX(-50%);display:flex;gap:calc(var(--u)*.8);pointer-events:none}
#explore .shp-pips i{width:calc(var(--u)*3);height:calc(var(--u)*3);border-radius:50%;border:3px solid #333;background:#fff}
#explore .shp-pips i.on{background:#43a047}
#explore .shp-bub{position:absolute;right:2%;top:3%;max-width:41%;white-space:nowrap;background:#fff;border:4px solid #333;border-radius:22px;padding:calc(var(--u)*.8) calc(var(--u)*2);font-weight:900;font-size:calc(var(--u)*3.8);line-height:1.15;text-align:center;box-shadow:0 4px 0 rgba(0,0,0,.2);z-index:3}
#explore .shp-bub.hide{display:none}
#explore .shp-bub.pop{animation:dmPop .3s cubic-bezier(.3,1.6,.5,1)}
#explore .shp-bub b{color:#e53935;font-family:'Dash A',Arial Black,Arial Rounded MT Bold,sans-serif;font-size:1.3em}
#explore .shp-bub b.no{color:#1e88e5}
#explore .shp-row{display:flex;flex-wrap:wrap;justify-content:center;gap:calc(var(--u)*.4);margin-top:calc(var(--u)*1.6)}
#explore .shp .shp-chip{position:relative;width:calc(var(--u)*4.6);height:calc(var(--u)*5.4);border:3px solid #8d6e63;border-radius:10px;background:#efd9b4;padding:0;font-family:'Dash A',Arial Black,Arial Rounded MT Bold,sans-serif;font-weight:900;font-size:calc(var(--u)*3.4);color:#8d6e63}
#explore .shp-chip i{display:none;position:absolute;right:-7px;top:-8px;font-style:normal;font-size:.55em;background:#43a047;color:#fff;border-radius:50%;width:1.4em;height:1.4em;line-height:1.4em;border:2px solid #333}
#explore .shp-chip.got{background:#fff;border-color:#333;color:#333}
#explore .shp-chip.got i{display:block}
#explore .shp-chip.on{outline:4px solid #e53935;outline-offset:2px}
#explore .shp-chip.just{animation:dmJust .7s cubic-bezier(.3,1.7,.5,1)}
`;
  document.head.appendChild(css);
  window.FarmShop = { open };
})();
