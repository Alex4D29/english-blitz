// 🚰 Pipe puzzle in ABC Town (2026-12-14, your idea: "connect the power source to the target by rotating pipes",
// with a choice of targets, so the letter is the puzzle). One on every ABC Town screen (PUZZLES), for its capitals. Tap it and it opens big: a googly-eyed
// water tank at the top holds a big capital (F); three flower pots at the bottom hold look-alike lowercase letters
// (f, t, k), and a 3×3 grid of pipes (straight and corner pieces only) lies between them. Tap a piece to turn it a
// quarter. Water flows live as far as the pipes connect. Into the right pot: a googly-eyed flower grows ("Big F,
// little f!") and the next letter comes; into a wrong pot: a splash ("Oops! That's t!"), keep turning.
// Each puzzle is built so 2-3 pieces need turning and the water doesn't start in a pot; other pieces are random,
// and every puzzle can also reach at least one WRONG pot, so choosing the letter is the puzzle. The flowers grown are saved per player (wwe.explore.pipes).
(function () {
  "use strict";
  const X = window.Explore;
  if (!X || !X.PLACES.abc) return;
  const C = () => window.Core;
  const KEY = "wwe.explore.pipes";
  const H = X.H;
  const Q = () => window.ExploreQuests;
  // One puzzle on every ABC Town screen, with that screen's capitals. Each: the capital and its three pots (the
  // right one first; shuffled on screen), look-alike lowercase letters. Never i with l (they look the same).
  const PUZZLES = [
    { id: "pipes-ae", s: 0, x: 15, y: 77, letters: [["A", "a", "o", "e"], ["B", "b", "d", "p"], ["C", "c", "e", "o"], ["D", "d", "b", "q"], ["E", "e", "c", "a"]] },
    { id: "pipes-fj", s: 1, x: 84, y: 77, letters: [["F", "f", "t", "k"], ["G", "g", "q", "y"], ["H", "h", "n", "b"], ["I", "i", "j", "t"], ["J", "j", "i", "g"]] },
    { id: "pipes-kn", s: 2, x: 58, y: 38, letters: [["K", "k", "h", "x"], ["L", "l", "t", "f"], ["M", "m", "n", "w"], ["N", "n", "m", "h"]] },
    { id: "pipes-or", s: 3, x: 85, y: 82, letters: [["O", "o", "a", "c"], ["P", "p", "q", "b"], ["Q", "q", "p", "g"], ["R", "r", "n", "v"]] },
    { id: "pipes-sv", s: 4, x: 90, y: 58, letters: [["S", "s", "z", "c"], ["T", "t", "f", "j"], ["U", "u", "n", "v"], ["V", "v", "w", "y"]] },
    { id: "pipes-wz", s: 5, x: 88, y: 62, letters: [["W", "w", "m", "v"], ["X", "x", "k", "y"], ["Y", "y", "v", "g"], ["Z", "z", "s", "x"]] },
  ];
  const N = 1, E = 2, S = 4, W = 8;
  const rot = (m, r) => { for (let k = 0; k < ((r % 4) + 4) % 4; k++) m = ((m << 1) | (m >> 3)) & 15; return m; };
  const BASE = { I: N | S, L: N | E };
  const opp = (d) => rot(d, 2);
  const step = { [N]: [-1, 0], [E]: [0, 1], [S]: [1, 0], [W]: [0, -1] };

  // saved: { "pipes-fj": ["F", "G"] } (the first save, F–J only, was a plain list)
  const all = () => { const v = C().storage.get(KEY, {}); return Array.isArray(v) ? { "pipes-fj": v } : v && typeof v === "object" ? v : {}; };
  let PZ = PUZZLES[1], LETTERS = PZ.letters, MID = PZ.id;
  const load = () => all()[PZ.id] || [];
  const keep = (L) => { const v = all(), f = v[PZ.id] || []; if (f.includes(L)) return false; f.push(L); v[PZ.id] = f; C().storage.set(KEY, v); return true; };
  const rnd = (n) => Math.floor(Math.random() * n);

  // ---------- Making a puzzle ----------
  // The water goes in at the top of the middle column. The path goes down row by row, sideways along each row
  // to a random column, ending at the bottom of the target column.
  function make(target) {
    for (let tries = 0; tries < 200; tries++) {
      const grid = [...Array(3)].map(() => [...Array(3)].map(() => ({ t: Math.random() < 0.5 ? "I" : "L", r: rnd(4), path: false })));
      let c = 1, inDir = N;
      const path = [];
      for (let r = 0; r < 3; r++) {
        const d = r === 2 ? target : rnd(3);
        const cols = []; if (d >= c) for (let k = c; k <= d; k++) cols.push(k); else for (let k = c; k >= d; k--) cols.push(k);
        cols.forEach((k, j) => {
          const last = j === cols.length - 1, out = last ? S : d > c ? E : W;
          const a = j === 0 ? inDir : (d > c ? W : E);
          const need = a | out, type = (a | out) === (N | S) || (a | out) === (E | W) ? "I" : "L";
          const good = [0, 1, 2, 3].filter((q) => rot(BASE[type], q) === need);
          grid[r][k] = { t: type, r: good[0], path: true, good };
          path.push([r, k]);
        });
        c = d; inDir = N;
      }
      // turn 2 or 3 of the path pieces the wrong way
      const shuffled = path.slice().sort(() => Math.random() - 0.5), n = Math.min(path.length, 2 + rnd(2));
      shuffled.slice(0, n).forEach(([r, k]) => { const g = grid[r][k]; const bad = [0, 1, 2, 3].filter((q) => !g.good.includes(q)); g.r = bad[rnd(bad.length)]; });
      // the water mustn't start in a pot, and turning pieces must be able to reach a WRONG pot too (so the letter is the choice)
      if (flow(grid).pot == null && reach(grid).size >= 2) return grid;
    }
    return null;
  }
  // Every pot the water could reach by turning pieces (each piece used once)
  function reach(grid) {
    const pots = new Set(), seen = new Set();
    const go = (r, c, from) => {
      if (r < 0 || r > 2 || c < 0 || c > 2 || seen.has(r * 3 + c)) return;
      seen.add(r * 3 + c);
      const g = grid[r][c], outs = new Set();
      for (let q = 0; q < 4; q++) { const m = rot(BASE[g.t], q); if (m & from) outs.add(m & ~from); }
      outs.forEach((out) => { if (out === S && r === 2) pots.add(c); else { const [dr, dc] = step[out]; go(r + dr, c + dc, opp(out)); } });
      seen.delete(r * 3 + c);
    };
    go(0, 1, N);
    return pots;
  }
  // Follow the water from the tank: the pieces it reaches, and the pot it lands in (or null)
  function flow(grid) {
    let r = 0, c = 1, from = N;
    const wet = [], seen = new Set();
    while (r >= 0 && r < 3 && c >= 0 && c < 3) {
      const g = grid[r][c], m = rot(BASE[g.t], g.r);
      if (!(m & from) || seen.has(`${r},${c}`)) break;
      seen.add(`${r},${c}`); wet.push([r, c]);
      const out = m & ~from;
      const [dr, dc] = step[out];
      if (out === S && r === 2) return { wet, pot: c };
      r += dr; c += dc; from = opp(out);
    }
    return { wet, pot: null };
  }

  // ---------- Art ----------
  const PIPE = { I: `<path d="M50 0V100"/>`, L: `<path d="M50 0V30Q50 50 70 50H100"/>` };
  const tileSvg = (t) => `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke-linecap="butt">
    <g stroke="#333" stroke-width="34">${PIPE[t]}</g><g stroke="#b0bec5" stroke-width="26">${PIPE[t]}</g><g class="pp-w" stroke="#29b6f6" stroke-width="16">${PIPE[t]}</g></g></svg>`;
  const FLOWER = `<svg viewBox="0 0 100 110" aria-hidden="true"><g stroke="#333" stroke-width="3" stroke-linejoin="round">
    <path d="M50 108V56" stroke="#43a047" stroke-width="7"/><path d="M50 86Q30 78 26 90Q40 96 50 88Z" fill="#66bb6a"/><path d="M50 78Q70 70 74 82Q60 88 50 80Z" fill="#66bb6a"/>
    ${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="50" cy="16" rx="11" ry="15" fill="#f48fb1" transform="rotate(${a} 50 34)"/>`).join("")}
    <circle cx="50" cy="34" r="16" fill="#ffeb3b"/>${H.eyes(44, 31, 5, 57, 30, 6)}<path d="M43 40Q50 46 57 40" fill="#7a1a2a"/></g></svg>`;
  const mini = () => `<svg viewBox="0 -6 100 106" aria-hidden="true"><g stroke="#333" stroke-width="2.5" stroke-linejoin="round">
    <rect x="26" y="2" width="48" height="34" rx="10" fill="#81d4fa"/><path d="M28 20Q50 14 72 20V30Q72 34 68 34H32Q28 34 28 30Z" fill="#29b6f6" stroke="none"/>${H.eyes(41, 14, 6, 60, 13, 7)}
    <path d="M50 36V56H80V70" fill="none" stroke="#333" stroke-width="11"/><path d="M50 36V56H80V70" fill="none" stroke="#b0bec5" stroke-width="7"/>
    <path d="M66 72H94L90 98H70Z" fill="#d84315"/><path d="M80 72V62" stroke="#43a047" stroke-width="4"/><circle cx="80" cy="58" r="6" fill="#f48fb1"/>
    <path d="M8 72H32L29 98H11Z" fill="#d84315"/></g></svg>`;

  // ---------- The big puzzle ----------
  function open(pz) {
    const root = document.getElementById("explore");
    if (!root || root.querySelector(".pzl")) return;
    PZ = pz || PUZZLES[1]; LETTERS = PZ.letters; MID = PZ.id;
    let li = Math.max(0, LETTERS.findIndex(([L]) => !load().includes(L)));
    let grid = null, pots = [], busy = false, lastPot = null, won = false;
    const box = document.createElement("div"); box.className = "pzl";
    box.innerHTML = `<div class="pp-in">
      <div class="pp-board">
        <div class="pp-tank"><span class="dm-eye"><i></i></span><span class="dm-eye r"><i></i></span><b class="pp-cap"></b><div class="pp-spout"></div></div>
        <div class="pp-grid"></div>
        <div class="pp-pots"></div>
      </div>
      <div class="pp-side">
        <div class="pp-nav"><button class="pp-arr" data-d="-1" aria-label="back">◀</button><button class="pp-arr" data-d="1" aria-label="next">▶</button></div>
        <div class="pp-shelf"></div>
      </div>
      <button class="dm-x" aria-label="close">✕</button></div>`;
    const $ = (s) => box.querySelector(s), $$ = (s) => [...box.querySelectorAll(s)];
    const bump = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };

    function shelf() {
      const f = load();
      $(".pp-shelf").innerHTML = LETTERS.map(([L]) => `<span class="pp-got${f.includes(L) ? " on" : ""}">${f.includes(L) ? FLOWER : ""}<b>${L}${L.toLowerCase()}</b></span>`).join("");
    }
    function build() {
      const [L, ...ps] = LETTERS[li];
      pots = ps.slice().sort(() => Math.random() - 0.5);
      grid = make(pots.indexOf(ps[0]));
      won = false; lastPot = null;
      $(".pp-cap").textContent = L;
      $(".pp-grid").innerHTML = grid.map((row, r) => row.map((g, c) => `<button class="pp-t" data-r="${r}" data-c="${c}"><span class="pp-rot" style="--a:${g.r * 90}deg">${tileSvg(g.t)}</span></button>`).join("")).join("");
      $(".pp-pots").innerHTML = pots.map((p) => `<div class="pp-pot"><div class="pp-fl">${FLOWER}</div><span class="pp-clay"><b>${p}</b></span></div>`).join("");
      $$(".pp-t").forEach((t) => t.addEventListener("click", () => turn(t)));
      wet(true);
      bump($(".pp-board"), "slide");
    }
    function turn(t) {
      if (busy || won) return;
      const g = grid[+t.dataset.r][+t.dataset.c];
      g.r += 1; g.turns = (g.turns || 0) + 1;
      t.querySelector(".pp-rot").style.setProperty("--a", `${g.r * 90}deg`);
      C().sfx.tone(520 + rnd(4) * 40, 0.05, "square", 0.05);
      setTimeout(() => wet(), 200);
    }
    // Show the water along the connected pipes; check the pot it reaches
    function wet(quiet) {
      const f = flow(grid), on = new Set(f.wet.map(([r, c]) => `${r},${c}`));
      $$(".pp-t").forEach((t) => {
        const k = `${t.dataset.r},${t.dataset.c}`, idx = f.wet.findIndex(([r, c]) => `${r},${c}` === k);
        const was = t.classList.contains("wet");
        t.style.transitionDelay = !was && on.has(k) ? `${idx * 70}ms` : "0ms";
        t.classList.toggle("wet", on.has(k));
      });
      $$(".pp-pot").forEach((p, k) => p.classList.toggle("wet", f.pot === k));
      if (quiet || f.pot === lastPot) { lastPot = f.pot; return; }
      lastPot = f.pot;
      if (f.pot == null) return;
      const pot = $$(".pp-pot")[f.pot], [L, right] = LETTERS[li], got = pots[f.pot];
      setTimeout(() => {
        if (!box.isConnected || lastPot !== f.pot) return;
        if (got === right) {
          won = true; busy = true;
          pot.classList.add("bloom");
          C().say(`Big ${L}, little ${right}!`); C().sfx.fanfare();
          const isNew = keep(L);
          if (Q()) Q().made(MID, L.toLowerCase(), pot);
          shelf();
          if (isNew && LETTERS.every(([x]) => load().includes(x))) setTimeout(allDone, 1800);
          setTimeout(() => { busy = false; if (box.isConnected) { li = (li + 1) % LETTERS.length; build(); C().say(`Help the water find little ${LETTERS[li][1]}!`); } }, 3200);
        } else {
          bump(pot, "splash");
          C().say(`Oops! That's ${got}!`);
          [300, 220].forEach((fq, j) => C().sfx.tone(fq, 0.12, "square", 0.05, j * 0.12));
        }
      }, f.wet.length * 70 + 150);
    }
    function allDone() {
      C().say("Wow! A flower for every letter!");
      const c = document.createElement("div"); c.className = "dm-party";
      c.innerHTML = [...Array(18).keys()].map((k) => `<i style="--x:${(k * 37) % 100}%;--d:${(k % 6) * 0.12}s">${["🌸", "💧", "⭐"][k % 3]}</i>`).join("");
      $(".pp-in").appendChild(c); setTimeout(() => c.remove(), 2600);
    }

    $$(".pp-arr").forEach((a) => a.addEventListener("click", () => { if (busy) return; li = (li + +a.dataset.d + LETTERS.length) % LETTERS.length; build(); C().say(`Help the water find little ${LETTERS[li][1]}!`); }));
    $(".pp-tank").addEventListener("click", () => C().say(`Big ${LETTERS[li][0]}! Find little ${LETTERS[li][1]}!`));
    $(".dm-x").addEventListener("click", () => box.remove());
    box.addEventListener("click", (e) => { e.stopPropagation(); if (e.target === box) box.remove(); });
    shelf(); build();
    root.appendChild(box);
    C().say(`Turn the pipes! Help the water find little ${LETTERS[li][1]}!`);
  }

  PUZZLES.forEach((pz) => X.PLACES.abc.critters.push({ s: pz.s, x: pz.x, y: pz.y, k: 1.6, art: mini(), still: true, cls: `dm-mini dm-${pz.id}`, tap: () => open(pz) }));

  const css = document.createElement("style");
  const U = "min(.9vw,1.15vh)";
  css.textContent = `
#explore .pzl{position:absolute;inset:0;z-index:985;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;--u:${U}}
#explore .pzl button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#explore .pp-in{position:relative;display:flex;align-items:center;gap:calc(var(--u)*4);background:#e3f2fd;border:6px solid #333;border-radius:32px;padding:calc(var(--u)*2) calc(var(--u)*4);box-shadow:0 10px 0 rgba(0,0,0,.25);animation:dmIn .35s cubic-bezier(.3,1.5,.5,1)}
#explore .pp-board{--t:calc(var(--u)*13);display:flex;flex-direction:column;align-items:center}
#explore .pp-board.slide{animation:dmPop .35s ease-out}
#explore .pp-tank{position:relative;width:calc(var(--t)*1.6);height:calc(var(--u)*13);background:linear-gradient(#e1f5fe 30%,#29b6f6 30%);border:5px solid #333;border-radius:18px;display:flex;align-items:flex-start;justify-content:center;gap:calc(var(--u)*1.2);padding-top:calc(var(--u)*1.2);box-sizing:border-box;cursor:pointer}
#explore .pp-tank .dm-eye{width:calc(var(--u)*4.4);height:calc(var(--u)*4.4);border-width:3px}
#explore .pp-tank .dm-eye.r{width:calc(var(--u)*5)}
#explore .pp-cap{position:absolute;left:0;right:0;bottom:calc(var(--u)*.4);text-align:center;font-family:'Dash A',Arial Black,sans-serif;font-weight:900;font-size:calc(var(--u)*6.4);line-height:1;color:#fff;-webkit-text-stroke:2px #333}
#explore .pp-spout{position:absolute;left:50%;top:100%;width:calc(var(--t)*.34);height:calc(var(--u)*1.6);transform:translateX(-50%);background:#29b6f6;border:3px solid #333;border-top:0}
#explore .pp-grid{display:grid;grid-template-columns:repeat(3,var(--t));grid-auto-rows:var(--t);margin-top:calc(var(--u)*1.6);background:#c8e6c9;border:5px solid #333;border-radius:12px;overflow:hidden}
#explore .pzl .pp-t{position:relative;border:1px dashed rgba(0,0,0,.15);background:none;padding:0}
#explore .pp-rot{position:absolute;inset:0;transform:rotate(var(--a));transition:transform .2s ease-out}
#explore .pp-rot svg{width:100%;height:100%;display:block}
#explore .pp-w{opacity:0;transition:opacity .25s;transition-delay:inherit}
#explore .pp-t.wet .pp-w{opacity:1}
#explore .pp-t:active .pp-rot{filter:brightness(1.1)}
#explore .pp-pots{display:grid;grid-template-columns:repeat(3,var(--t));margin-top:calc(var(--u)*.6)}
#explore .pp-pot{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:calc(var(--u)*12)}
#explore .pp-clay{position:relative;width:calc(var(--t)*.8);height:calc(var(--u)*8);background:#d84315;border:4px solid #333;border-radius:4px 4px 14px 14px;display:flex;align-items:center;justify-content:center;z-index:1}
#explore .pp-clay b{font-family:'Dash A',Arial Black,sans-serif;font-weight:900;font-size:calc(var(--u)*6);color:#fff;-webkit-text-stroke:1.5px #333;line-height:1}
#explore .pp-pot.wet .pp-clay{background:#bf360c}
#explore .pp-fl{position:absolute;bottom:calc(var(--u)*6);width:calc(var(--t)*.9);transform:scaleY(0);transform-origin:50% 100%;transition:transform .7s cubic-bezier(.3,1.5,.5,1)}
#explore .pp-fl svg{width:100%;display:block}
#explore .pp-pot.bloom .pp-fl{transform:scaleY(1)}
#explore .pp-pot.bloom .pp-clay{animation:wzJump .5s}
#explore .pp-pot.splash .pp-clay{animation:dmNo .4s}
#explore .pp-pot.splash::after{content:"💦";position:absolute;bottom:calc(var(--u)*7);font-size:calc(var(--u)*6);animation:dmPuff 1s ease-out forwards}
@keyframes wzJump{40%{transform:translateY(-30%) scale(1.2)}}
#explore .pp-side{display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*2)}
#explore .pp-nav{display:flex;gap:calc(var(--u)*2)}
#explore .pzl .pp-arr{width:calc(var(--u)*9);height:calc(var(--u)*9);border:4px solid #333;border-radius:50%;background:#ffeb3b;font-size:calc(var(--u)*4);color:#333;padding:0;box-shadow:0 4px 0 rgba(0,0,0,.3)}
#explore .pp-shelf{display:flex;flex-direction:column;gap:calc(var(--u)*1);background:#d7a86e;border:4px solid #333;border-radius:16px;padding:calc(var(--u)*1.2)}
#explore .pp-got{display:flex;align-items:center;gap:calc(var(--u)*1);width:calc(var(--u)*18);height:calc(var(--u)*7);background:#efd9b4;border:3px solid #8d6e63;border-radius:12px;padding:0 calc(var(--u)*1);box-sizing:border-box}
#explore .pp-got svg{width:calc(var(--u)*5.5);flex:0 0 auto}
#explore .pp-got b{font-family:'Dash A',Arial Black,sans-serif;font-weight:900;font-size:calc(var(--u)*4.4);color:#a1887f;margin-left:auto}
#explore .pp-got.on{background:#fff;border-color:#333}
#explore .pp-got.on b{color:#333}
`;
  document.head.appendChild(css);
  window.PipePuzzle = { PUZZLES, open, make, flow, reach };
})();
