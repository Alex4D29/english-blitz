// FLIP CARDS — the shared engine for the memory-pairs games (Magic Hats, Peekaboo Park, Alien Twins, Glove Hunt;
// like js/power.js for the power bar). A grid of things that hide something (hats, bushes, pods, gloves); tap one
// and it opens to show its half of a pair (`ctx.matchPairs`: B and b, B and 🐝, cat and 🐱, said and said); tap a
// second: a pair stays open (the game's own celebration), not a pair and both close again after a moment (the
// game's own silly "nope"). Find every pair to win; it's a memory game, so a wrong pair costs nothing but time.
// Each game is a "skin": its own CSS, scene and cell drawing, and hooks for what happens.
//
//   FlipCards.start(ctx, skin) → api
//   skin = {
//     cls,            // the game's CSS prefix (the cells get `${cls}-cell`, the stage `${cls}-stage`)
//     scene(stage),   // draw the background into the stage (optional)
//     cell(i),        // the HTML inside a closed cell (the hat, the bush…); the engine adds `.fc-face` with the label
//     onOpen(cell), onClose(cell), onMatch(a, b, api), onMiss(a, b, api), onWin(api)   // (optional)
//     preview,        // true: show every pair side by side first, then they scatter into the cells (optional)
//     pvBack(k, j),   // optional: html drawn behind preview card j (0 left, 1 right) of pair k: the thing itself scatters, and lands as the cell (Glove Hunt)
//     text: { found: [...], nope: "…", win: "…" }, cols(n) (optional), topPad (px, room for something above the grid)
//   }
//   api = { stage, fx, cells, W, H, word(text, bad, x, y), pop(emoji, x, y, size), centre(cell) }
(function () {
  const CSS = `
  .fc { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding-bottom:6px; }
  .fc-top { flex:none; display:flex; gap:8px; align-items:center; min-height:30px; }
  .fc-pip { width:26px; height:26px; border:3px solid #111; border-radius:50%; background:#fff; display:flex; align-items:center; justify-content:center; font-size:14px; line-height:1; }
  .fc-pip.on { background:#ffd400; } .fc-pip.on::after { content:"✔"; color:#111; font-weight:900; }
  .fc-stage { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111; touch-action:manipulation; }
  .fc-grid { position:absolute; display:grid; gap:var(--fg); }
  .fc-cell { position:relative; padding:0; border:0; background:none; font:inherit; cursor:pointer; touch-action:manipulation; width:var(--cz); height:var(--cz); }
  .fc-cell > * { pointer-events:none; }
  .fc-face { position:absolute; left:50%; top:50%; transform:translate(-50%, -50%) scale(0); z-index:5; padding:2px 8px; background:#fff; border:4px solid #111; border-radius:12px;
    box-shadow:0 4px 0 #111; font-weight:900; color:#111; line-height:1.1; white-space:nowrap; transition:transform .25s cubic-bezier(.2,1.6,.4,1); }
  .fc-cell.open .fc-face, .fc-cell.matched .fc-face { transform:translate(-50%, -50%) scale(1); }
  .fc-cell.matched .fc-face { box-shadow:0 0 0 4px #fff, 0 0 0 8px #00b86b; }
  .fc-cell.hint .fc-face { transform:translate(-50%, -50%) scale(1); box-shadow:0 0 0 4px #fff, 0 0 0 8px #ffd400; }
  .fc-pvpair { position:absolute; transform:translate(-50%, -50%) scale(0); background:rgba(255,255,255,.35); border:4px dashed #111; border-radius:18px; animation:fc-pvin .35s cubic-bezier(.2,1.6,.4,1) forwards; }
  .fc-pv { position:absolute; transform:translate(-50%, -50%); padding:2px 8px; background:#fff; border:4px solid #111; border-radius:12px; box-shadow:0 4px 0 #111; font-weight:900; color:#111; line-height:1.1; white-space:nowrap; z-index:11; }
  .fc-pv.thing { padding:0; border:0; background:none; box-shadow:none; display:flex; align-items:center; justify-content:center; } .fc-pv.thing > b { position:relative; padding:2px 8px; background:#fff; border:4px solid #111; border-radius:12px; transition:scale .25s; } .fc-pv.thing.hid > b { scale:0; }
  .fc-hiding .fc-cell { visibility:hidden; }
  @keyframes fc-pvin { to { transform:translate(-50%, -50%) scale(1); } }
  .fc-fx { position:absolute; inset:0; pointer-events:none; z-index:9; overflow:visible; }
  .fc-pop { position:absolute; line-height:1; transform:translate(-50%, -50%); pointer-events:none; }
  .fc-word { position:absolute; transform:translate(-50%, -50%) rotate(-8deg); font-size:2rem; color:#ffd400; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:fc-word 1s ease-out forwards; z-index:10; }
  .fc-word.bad { color:#ff5a6e; }
  @keyframes fc-word { from { opacity:1; scale:.5; } 25% { scale:1.15; } 75% { opacity:1; } to { opacity:0; translate:0 -40px; } }
  @media (prefers-reduced-motion: reduce) { .fc-word { animation:none !important; } .fc-face { transition:none; } }
  `;
  function injectCss() { if (document.getElementById("fc-css")) return; const s = document.createElement("style"); s.id = "fc-css"; s.textContent = CSS; document.head.appendChild(s); }

  function start(ctx, skin) {
    injectCss();
    const speed = ctx.speed || 1;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { tone, sweep } = ctx.sfx;
    const N = speed >= 1.5 ? 4 : 3;   // pairs: 6 cards, 8 from 1.5×
    const P = ctx.matchPairs(N);
    const halves = ctx.shuffle(P.flatMap((p, k) => [{ ...p.a, pair: k, p }, { ...p.b, pair: k, p }]));

    const wrap = document.createElement("div");
    wrap.className = "fc";
    wrap.innerHTML = `<div class="fc-top">${'<span class="fc-pip"></span>'.repeat(P.length)}</div>`;
    const stage = document.createElement("div");
    stage.className = `fc-stage ${skin.cls}-stage`;
    if (skin.scene) skin.scene(stage);
    const grid = document.createElement("div");
    grid.className = "fc-grid";
    const fx = document.createElement("div");
    fx.className = "fc-fx";
    stage.append(grid, fx);
    wrap.appendChild(stage);
    ctx.root.appendChild(wrap);
    const pips = wrap.querySelector(".fc-top").children;

    const cells = halves.map((h, i) => {
      const el = document.createElement("button");
      el.className = `fc-cell ${skin.cls}-cell`;
      el.setAttribute("aria-label", `Card ${i + 1}`);
      el.innerHTML = skin.cell(i) + '<span class="fc-face"></span>';
      el.querySelector(".fc-face").textContent = h.text;
      const c = { el, h, i, state: "closed" };
      el.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(c); });
      grid.appendChild(el);
      return c;
    });

    const api = { stage, fx, cells, W: 0, H: 0, word, pop, centre };
    const cols = skin.cols ? skin.cols(cells.length) : cells.length <= 6 ? 3 : 4;
    const rows = Math.ceil(cells.length / cols);
    function layout() {
      const W = stage.clientWidth, H = stage.clientHeight, top = skin.topPad ? skin.topPad(H) : 0;
      api.W = W; api.H = H;
      const wide = W > 800, g = wide ? 28 : 12, cz = Math.max(60, Math.min((W - 24 - g * (cols - 1)) / cols, (H - top - 24 - g * (rows - 1)) / rows, wide ? 240 : 150));   // (bigger on a wide iPad)
      stage.style.setProperty("--cz", `${cz}px`); stage.style.setProperty("--fg", `${g}px`);
      grid.style.gridTemplateColumns = `repeat(${cols}, ${cz}px)`;
      const gw = cols * cz + (cols - 1) * g, gh = rows * cz + (rows - 1) * g;
      grid.style.left = `${(W - gw) / 2}px`; grid.style.top = `${top + (H - top - gh) / 2}px`;
      cells.forEach((c) => { const f = c.el.querySelector(".fc-face"); f.style.fontSize = `${c.h.kind === "pic" ? cz * 0.36 : Math.min(cz * 0.32, (cz * 0.86) / ([...c.h.text].length * 0.62))}px`; });
    }

    let first = null, busy = false, done = false, found = 0;
    function tap(c) {
      if (done || busy || ctx.ended || c.state !== "closed") return;
      c.state = "open";
      c.el.classList.add("open");
      if (skin.onOpen) skin.onOpen(c, api);
      tone(520 + (first ? 140 : 0), 0.06, "triangle", 0.07);
      ctx.say(c.h.spoken);
      if (!first) { first = c; return; }
      const a = first; first = null;
      busy = true; ctx.pauseTimer(6000); // the clock waits until you can tap again
      if (a.h.pair === c.h.pair) {
        ctx.later(() => {
          a.state = c.state = "matched";
          a.el.classList.add("matched"); c.el.classList.add("matched");
          pips[found].classList.add("on");
          found++;
          [523, 659, 784].forEach((f, k) => tone(f, 0.09, "triangle", 0.09, k * 0.07));
          const m = centre(c);
          word(skin.text.found[(found - 1) % skin.text.found.length], false, m.x, m.y - 40);
          if (skin.onMatch) skin.onMatch(a, c, api);
          ctx.later(() => ctx.say(a.h.p.say), 350);
          busy = false; ctx.pauseTimer(0);
          if (found >= P.length) {
            done = true;
            ctx.win();
            ctx.later(() => { if (skin.onWin) skin.onWin(api); word(skin.text.win, false, api.W / 2, api.H * 0.2); ctx.confetti(fx, api.W / 2, api.H * 0.4, { count: 100 }); }, 400);
          }
        }, 300);
      } else {
        ctx.later(() => {
          sweep(400, 200, 0.25, "square", 0.06);
          const m = centre(c);
          word(skin.text.nope, true, m.x, m.y - 40);
          if (skin.onMiss) skin.onMiss(a, c, api);
        }, 450);
        ctx.later(() => {
          [a, c].forEach((x) => { x.state = "closed"; x.el.classList.remove("open"); if (skin.onClose) skin.onClose(x, api); });
          busy = false; ctx.pauseTimer(0);
        }, reduceMotion ? 900 : 1300);
      }
    }
    function centre(c) { const r = c.el.getBoundingClientRect(), s = stage.getBoundingClientRect(); return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 }; }
    function word(text, bad, x, y) {
      const w = document.createElement("div");
      w.className = "fc-word" + (bad ? " bad" : "");
      w.textContent = text;
      w.style.left = `${Math.max(90, Math.min(api.W - 90, x))}px`; w.style.top = `${Math.max(28, y)}px`;
      fx.appendChild(w);
      ctx.later(() => w.remove(), 1000);
    }
    function pop(e, x, y, size = 30, dx = 0, dy = -80, ms = 900) {
      if (reduceMotion) return;
      const p = document.createElement("div");
      p.className = "fc-pop"; p.textContent = e; p.style.fontSize = `${size}px`;
      p.style.left = `${x}px`; p.style.top = `${y}px`;
      fx.appendChild(p);
      p.animate([{ transform: "translate(-50%, -50%) scale(.4)", opacity: 1 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1.1)`, opacity: 0 }], { duration: ms, easing: "ease-out", fill: "forwards" });
      ctx.later(() => p.remove(), ms + 20);
    }

    // Preview: all the pairs together in the middle, so you know what you're hunting; then each card dashes off to
    // its (random) hiding place and vanishes into it. Taps are blocked until they're all hidden.
    function showPreview() {
      busy = true; ctx.pauseTimer(9000);
      const cz = parseFloat(stage.style.getPropertyValue("--cz")) || 100, s = skin.pvBack ? Math.min(cz * 0.8, api.W > 800 && P.length === 3 ? (api.W - 60) / 7.5 : 999, api.H * 0.3) : cz * 0.8;
      if (skin.pvBack) stage.classList.add("fc-hiding");
      const perRow = Math.max(1, Math.min(P.length, Math.floor((api.W - 16) / (s * 2.5 + 12)), P.length === 4 ? 2 : 3));
      const rowsN = Math.ceil(P.length / perRow), gw = s * 2.5, gh = s * 1.3;
      const els = [];
      for (let k = 0; k < P.length; k++) {
        const r = Math.floor(k / perRow), inRow = Math.min(perRow, P.length - r * perRow), col = k % perRow;
        const x = api.W / 2 + (col - (inRow - 1) / 2) * (gw + 12), y = api.H / 2 + (r - (rowsN - 1) / 2) * (gh + 12);
        const box = document.createElement("div");
        box.className = "fc-pvpair";
        Object.assign(box.style, { left: `${x}px`, top: `${y}px`, width: `${gw}px`, height: `${gh}px`, animationDelay: `${k * 0.12}s` });
        fx.appendChild(box);
        els.push(box);
        cells.filter((c) => c.h.pair === k).forEach((c, j) => {
          const f = document.createElement("div");
          f.className = "fc-pv";
          if (skin.pvBack) { f.classList.add("thing"); f.style.width = f.style.height = `${s * 1.12}px`; f.innerHTML = `${skin.pvBack(k, j)}<b></b>`; f.lastChild.textContent = c.h.text; } else f.textContent = c.h.text;
          const len = [...c.h.text].length;
          f.style.fontSize = `${c.h.kind === "pic" ? s * 0.42 : Math.min(s * 0.36, (s * 0.95) / (len * 0.62))}px`;
          f.style.left = `${x + (j ? 1 : -1) * gw * 0.24}px`; f.style.top = `${y}px`;
          box.after(f);
          f.animate([{ transform: "translate(-50%, -50%) scale(0)" }, { transform: "translate(-50%, -50%) scale(1)" }], { duration: 350, delay: k * 120 + 80, easing: "cubic-bezier(.2,1.6,.4,1)", fill: "backwards" });
          els.push(f);
          c.pv = f;
        });
        ctx.later(() => tone(600 + k * 120, 0.08, "triangle", 0.07), k * 120);
      }
      const hold = 900 + P.length * 450;
      ctx.later(() => {
        if (done) return;
        sweep(900, 300, 0.4, "sine", 0.05);   // whoosh!
        els.forEach((e) => { if (e.className === "fc-pvpair") e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: "forwards" }); });
        if (skin.pvBack) { // turned face down, then every one flies to its own place
          cells.forEach((c, i) => {
            c.pv.classList.add("hid"); const m = centre(c), x0 = parseFloat(c.pv.style.left), y0 = parseFloat(c.pv.style.top), z = c.el.offsetWidth / c.pv.offsetWidth;
            c.pv.animate([{ transform: "translate(-50%, -50%)" }, { transform: `translate(calc(-50% + ${(m.x - x0) * 0.5}px), calc(-50% + ${(m.y - y0) * 0.5 - 40}px)) scale(${(1 + z) / 2}) rotate(${i % 2 ? 200 : -200}deg)`, offset: 0.5 }, { transform: `translate(calc(-50% + ${m.x - x0}px), calc(-50% + ${m.y - y0}px)) scale(${z}) rotate(${i % 2 ? 360 : -360}deg)` }], { duration: reduceMotion ? 300 : 900, delay: reduceMotion ? 0 : 350 + i * 60, easing: "ease-in-out", fill: "forwards" });
          });
          return;
        }
        cells.forEach((c, i) => {
          const m = centre(c), x0 = parseFloat(c.pv.style.left), y0 = parseFloat(c.pv.style.top);
          c.pv.animate([
            { transform: "translate(-50%, -50%) scale(1)", opacity: 1 },
            { transform: `translate(calc(-50% + ${(m.x - x0) * 0.85}px), calc(-50% + ${(m.y - y0) * 0.85 - 30}px)) scale(.9)`, opacity: 1, offset: 0.7 },
            { transform: `translate(calc(-50% + ${m.x - x0}px), calc(-50% + ${m.y - y0}px)) scale(.2)`, opacity: 0 },
          ], { duration: reduceMotion ? 300 : 750, delay: reduceMotion ? 0 : i * 60, easing: "ease-in-out", fill: "forwards" });
        });
      }, hold);
      ctx.later(() => { els.forEach((e) => e.remove()); stage.classList.remove("fc-hiding"); busy = false; ctx.pauseTimer(0); }, hold + (reduceMotion ? 350 : (skin.pvBack ? 1300 : 800) + cells.length * 60));
    }

    ctx.onTimeout(() => {
      done = true;
      cells.forEach((c) => { if (c.state !== "matched") { c.el.classList.add("hint"); if (skin.onOpen) skin.onOpen(c, api); } });
    });

    layout();
    if (skin.preview) showPreview();
    const ro = new ResizeObserver(layout);
    ro.observe(stage);

    // Tutorial: open each pair in turn (the ghost finger knows where they are).
    ctx.tutorial(P.map((p) => p.item), async (f) => {
      for (let k = 0; k < P.length && !done; k++) {
        const two = cells.filter((c) => c.h.pair === k);
        await f.until(() => !busy, 6000);
        await f.tap(two[0].el);
        await f.until(() => !busy, 1000);
        await f.tap(two[1].el);
        await f.until(() => two[1].state === "matched" || done, 2000);
        await f.step();
      }
    });
    api.cleanup = () => { done = true; ro.disconnect(); };
    return api;
  }

  window.FlipCards = { start };
})();
