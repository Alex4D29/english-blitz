// ITEMS (the teacher's idea; simplified 2026-12-31: in the middle of a hectic game nobody has time to tap an item, and
// it was hard to tell what they did). Now you NEVER tap an item during a game: it works by itself on the NEXT GAME,
// and a little scene shows what it does first (`show`).
//   ⏰ TIME BONUS   the next game has 50% more time
//   💡 50/50        the next game has fewer wrong answers (the frame picks a game that can: data/fifty.js)
//   ✨ MAGIC GLOW   the right answers sparkle in the next game (it runs the game's tutorial script: glowFinger in frame.js)
//   🎲 PICK A GAME  choose the next game from 3 big pictures (`choose`)
//   ❤️ EXTRA HEART  +1 heart straight away (Endless only; never stored)
// Where from: a ❓ ITEM BOX in Endless every 5 points (`box`: used at once, never stored); the Adventure shop and the
// Explore chests put items in the BAG (up to 3, saved per player: `wwe.items`), and each game uses up the next one.
// The frame does the effects (nextRound / startGame). Settings can switch items off (`wwe.items.on`). Versus has its
// own silly ones in js/versus.js.
(function () {
  const C = () => window.Core;
  const KEY = "wwe.items", ON_KEY = "wwe.items.on", SLOTS = 3;
  const ITEMS = {
    time: { icon: "⏰", name: "TIME BONUS", say: "Time bonus! More time!", w: 26 },
    fifty: { icon: "💡", name: "50/50", say: "Fewer answers!", w: 20 },
    glow: { icon: "✨", name: "MAGIC GLOW", say: "Magic glow! Look for the sparkles!", w: 20 },
    pick: { icon: "🎲", name: "PICK A GAME", say: "Pick a game!", w: 18 },
    heart: { icon: "❤️", name: "EXTRA HEART", say: "Extra heart!", instant: true, w: 16 },
  };
  // Items saved before the change become the nearest one there is now.
  const OLD = { slow: "time", cont: "time", shield: "fifty", reroll: "pick" };
  const CSS = `
  .it-bar { display:flex; gap:6px; align-items:center; padding:4px 6px; border:3px solid #111; border-radius:30px;
    background:linear-gradient(#ffe866, #ffc400); box-shadow:0 3px 0 #111; pointer-events:none; }
  .it-bar[hidden] { display:none; }
  .it-slot { width:34px; height:34px; border:3px solid #111; border-radius:50%; background:#fff; font-size:1.2rem; line-height:1; display:flex; align-items:center; justify-content:center; }
  .it-slot.now { width:50px; height:50px; font-size:1.8rem; box-shadow:0 0 0 3px #fff, 0 0 14px 4px #ffd400; }
  @media (max-width: 520px) { .it-slot { width:28px; height:28px; font-size:1rem; } .it-slot.now { width:42px; height:42px; font-size:1.5rem; } }
  .it-box { position:fixed; inset:0; z-index:130; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; background:rgba(0,0,0,.6); cursor:pointer; touch-action:manipulation; }
  .it-box.sc { background:rgba(0,0,0,.84); }
  .it-box .cube { width:min(40vw, 200px); aspect-ratio:1; display:flex; align-items:center; justify-content:center; font-size:min(24vw, 120px); line-height:1; border:7px solid #111; border-radius:28px;
    background:repeating-linear-gradient(45deg, #ffd400 0 18px, #ffb800 18px 36px); box-shadow:0 10px 0 #111; animation:it-shake .3s ease-in-out infinite alternate; }
  .it-box .cube.spin { animation:none; background:#fff; }
  .it-box .cube.got { animation:it-pop .5s cubic-bezier(.2,1.8,.4,1); background:#b8ffcf; }
  .it-box .t { font-size:clamp(1.6rem, 7vw, 2.6rem); color:#fff; -webkit-text-stroke:2px #111; paint-order:stroke fill; text-shadow:0 5px 0 #111; text-align:center; line-height:1.05; white-space:pre-line; }
  .it-box .t.s { font-size:1.4rem; }
  /* The little scenes that show what an item does */
  .it-scene { height:min(38vh, 190px); display:flex; align-items:center; justify-content:center; gap:14px; animation:it-pop .4s cubic-bezier(.2,1.8,.4,1); }
  .it-scene .its-ck { font-size:min(20vw, 100px); line-height:1; animation:it-ring .25s ease-in-out .5s 6 alternate; }
  .it-scene .its-tb { width:min(56vw, 380px); height:44px; border:6px solid #111; border-radius:24px; background:#fff; overflow:hidden; }
  .it-scene .its-tb i { display:block; height:100%; width:30%; background:#ff4d6d; animation:it-fill 1.1s ease-out .6s forwards; }
  .it-scene .its-cd { position:relative; width:min(19vw, 104px); aspect-ratio:1; border:6px solid #111; border-radius:20px; background:#fff; box-shadow:0 6px 0 #111; display:flex; align-items:center; justify-content:center; font-size:min(11vw, 60px); line-height:1; }
  .it-scene .its-cd.no { color:#e53935; } .it-scene .its-cd.ok { color:#2fb84f; }
  .it-scene .its-cd.gone { animation:it-gone .4s ease-in .9s forwards; }
  .it-scene .its-pf { position:relative; } .it-scene .its-pf::after { content:"💨"; position:absolute; inset:0; display:flex; align-items:center; justify-content:center; font-size:min(14vw, 76px); opacity:0; animation:it-puff .7s ease-out 1.1s; }
  .it-scene .its-cd.lit { animation:it-lit .5s ease-in-out .6s infinite alternate; }
  .it-scene .its-cd.lit::after { content:"✨"; position:absolute; right:-18px; top:-22px; font-size:min(9vw, 48px); }
  .it-scene .its-hh { font-size:min(26vw, 130px); line-height:1; animation:it-ring .3s ease-in-out .3s 6 alternate; }
  /* 🎲 Pick a game */
  .it-cards { display:flex; gap:min(3vw, 22px); justify-content:center; padding:0 12px; }
  .it-card { font:inherit; width:min(29vw, 220px); border:6px solid #111; border-radius:26px; background:#fff; box-shadow:0 8px 0 #111; padding:14px 6px 12px; cursor:pointer; touch-action:manipulation; color:#111;
    display:flex; flex-direction:column; align-items:center; gap:10px; animation:it-pop .5s cubic-bezier(.2,1.8,.4,1) backwards; }
  .it-card:nth-child(1) { background:#ffd9e4; } .it-card:nth-child(2) { background:#d5f3ff; animation-delay:.12s; } .it-card:nth-child(3) { background:#fff3b8; animation-delay:.24s; }
  .it-card .ic { font-size:min(17vw, 110px); line-height:1.1; } .it-card .nm { font-size:clamp(.8rem, 2.4vw, 1.25rem); line-height:1.1; min-height:2.2em; display:flex; align-items:center; text-align:center; }
  .it-card.on { transform:scale(1.1); box-shadow:0 0 0 8px #ffd400, 0 8px 0 8px #111; } .it-cards.done .it-card:not(.on) { opacity:.35; }
  .it-toast { position:fixed; left:50%; top:22%; transform:translateX(-50%); z-index:135; padding:10px 20px; background:#fff; border:5px solid #111; border-radius:20px; box-shadow:0 6px 0 #111;
    font-size:clamp(1.3rem, 6vw, 2rem); white-space:nowrap; pointer-events:none; animation:it-toast 1.6s ease-out forwards; }
  @keyframes it-shake { from { transform:rotate(-6deg) scale(1); } to { transform:rotate(6deg) scale(1.06); } }
  @keyframes it-pop { from { transform:scale(.3); } 60% { transform:scale(1.12); } to { transform:none; } }
  @keyframes it-ring { from { transform:rotate(-10deg); } to { transform:rotate(10deg) scale(1.12); } }
  @keyframes it-fill { to { width:100%; background:#2fd15b; } }
  @keyframes it-gone { to { transform:scale(0) rotate(40deg); opacity:0; } }
  @keyframes it-puff { 0% { opacity:0; transform:scale(.4); } 30% { opacity:1; } 100% { opacity:0; transform:scale(1.4); } }
  @keyframes it-lit { from { box-shadow:0 0 0 4px #ffd400, 0 0 14px 4px #ffd400; } to { box-shadow:0 0 0 9px #ffd400, 0 0 34px 14px #ffd400; transform:scale(1.08); } }
  @keyframes it-toast { 0% { opacity:0; transform:translateX(-50%) scale(.5); } 15% { opacity:1; transform:translateX(-50%) scale(1.1); } 80% { opacity:1; } 100% { opacity:0; transform:translateX(-50%) translateY(-30px); } }
  @media (prefers-reduced-motion: reduce) { .it-box .cube, .it-toast, .it-card, .it-scene, .it-scene .its-ck, .it-scene .its-hh { animation:none !important; } }
  `;
  // What each item does, without words.
  const wrong = '<div class="its-cd no">✖</div>', poof = '<div class="its-pf"><div class="its-cd no gone">✖</div></div>';
  const SCENES = {
    time: '<div class="its-ck">⏰</div><div class="its-tb"><i></i></div>',
    fifty: `${poof}<div class="its-cd ok">✔</div>${poof}${wrong}`,
    glow: `${wrong}<div class="its-cd ok lit">✔</div>${wrong}`,
    heart: '<div class="its-hh">❤️</div>',
  };
  let cssDone = false;
  function injectCss() { if (cssDone) return; cssDone = true; const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); }

  // ---------- The bag (per player) ----------
  const on = () => C().storage.get(ON_KEY, true) !== false;
  const slots = () => { const s = C().storage.get(KEY, []); return Array.isArray(s) ? s.map((id) => OLD[id] || id).filter((id) => ITEMS[id]).slice(0, SLOTS) : []; };
  const save = (s) => C().storage.set(KEY, s);
  const full = () => slots().length >= SLOTS;
  function take(id) { const s = slots(), k = s.indexOf(id); if (k < 0) return false; s.splice(k, 1); save(s); return true; }
  // Put an item in the bag (the shop, Explore's chests); false when it's full.
  function give(id) { const s = slots(); if (!ITEMS[id] || s.length >= SLOTS) return false; s.push(id); save(s); return true; }

  // ---------- The tray in the play screen's header: the item working now (big), then what's in the bag ----------
  // Only to look at. Hidden when there's nothing to show.
  let bar = null, hooks = {};
  function bind(el, h) { bar = el; hooks = h || {}; injectCss(); }
  function render() {
    if (!bar) return;
    const now = hooks.now && hooks.now(), s = slots();
    bar.classList.add("it-bar");
    bar.hidden = !now && !s.length;
    bar.innerHTML = (now ? `<span class="it-slot now">${ITEMS[now].icon}</span>` : "") + s.map((id) => `<span class="it-slot">${ITEMS[id].icon}</span>`).join("");
  }
  function toast(text) {
    injectCss();
    const t = document.createElement("div");
    t.className = "it-toast"; t.textContent = text;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 1700);
  }
  const jingle = () => [523, 659, 784, 1047].forEach((f, k) => C().sfx.tone(f, 0.1, "triangle", 0.09, k * 0.07));
  function layer(html) {
    injectCss();
    const w = document.createElement("div");
    w.className = "it-box"; w.innerHTML = html;
    document.body.appendChild(w);
    return w;
  }

  // ---------- What an item does: its little scene, then on we go (tap to skip) ----------
  function show(id, done) {
    const w = layer(`<div class="t">${ITEMS[id].icon} ${ITEMS[id].name}!</div><div class="it-scene">${SCENES[id] || ""}</div><div class="t s">${ITEMS[id].instant ? "+1" : "NEXT GAME!"}</div>`);
    w.classList.add("sc");
    C().say(ITEMS[id].say);
    jingle();
    if (id === "fifty") C().sfx.noise(0.25, "lowpass", 900, 200, 0.3, 1.1);
    let over = false;
    const end = () => { if (over) return; over = true; w.remove(); if (done) done(); };
    setTimeout(() => w.addEventListener("pointerdown", (e) => { e.preventDefault(); end(); }), 700);
    setTimeout(end, 2700);
  }

  // ---------- 🎲 Pick a game: cards = [{ icon, name }], done(index). No hurry: it waits. ----------
  function choose(cards, done) {
    const w = layer(`<div class="t">${ITEMS.pick.icon} ${ITEMS.pick.name}!</div><div class="it-cards"></div>`);
    const row = w.querySelector(".it-cards"), from = performance.now() + 500; // (a stray tap from the last game doesn't choose)
    let over = false;
    cards.forEach((c, k) => {
      const b = document.createElement("button");
      b.className = "it-card";
      b.innerHTML = '<span class="ic"></span><span class="nm"></span>';
      b.firstChild.textContent = c.icon || "🎮"; b.lastChild.textContent = c.name;
      b.addEventListener("click", () => {
        if (over || performance.now() < from) return;
        over = true;
        b.classList.add("on"); row.classList.add("done");
        jingle();
        setTimeout(() => { w.remove(); done(k); }, 700);
      });
      row.appendChild(b);
    });
    C().say(ITEMS.pick.say);
  }

  function roll(skip = []) {
    const ids = Object.keys(ITEMS).filter((id) => !skip.includes(id)), total = ids.reduce((n, id) => n + ITEMS[id].w, 0);
    let r = Math.random() * total;
    for (const id of ids) { r -= ITEMS[id].w; if (r <= 0) return id; }
    return ids[0];
  }

  // ---------- ❓ The item box: tap (or wait), it spins, lands on an item, shows what it does ----------
  // skip: item ids that would do nothing right now. onDone(id): the frame uses it on the next game.
  function box(onDone, skip = []) {
    const w = layer('<div class="t">ITEM BOX!</div><div class="cube">❓</div><div class="t s">TAP!</div>');
    const cube = w.querySelector(".cube"), title = w.firstChild, hint = w.lastChild;
    C().sfx.tone(523, 0.1, "square", 0.07); C().sfx.tone(784, 0.12, "square", 0.07, 0.1);
    C().say("Item box!");
    let opened = false;
    const open = () => {
      if (opened) return;
      opened = true;
      hint.textContent = "";
      cube.classList.add("spin");
      const ids = Object.keys(ITEMS).filter((id) => !skip.includes(id)), got = roll(skip);
      let n = 0;
      (function spin() {
        cube.textContent = ITEMS[ids[n % ids.length]].icon;
        C().sfx.tone(600 + (n % 5) * 80, 0.04, "square", 0.05);
        n++;
        if (n < 14) { setTimeout(spin, 50 + n * 10); return; }
        cube.textContent = ITEMS[got].icon;
        cube.classList.remove("spin"); cube.classList.add("got");
        title.textContent = `${ITEMS[got].name}!`;
        jingle();
        if (ITEMS[got].instant && hooks.instant) hooks.instant(got);
        setTimeout(() => { w.remove(); if (SCENES[got]) show(got, () => onDone(got)); else onDone(got); }, 800);
      })();
    };
    w.addEventListener("pointerdown", (e) => { e.preventDefault(); open(); });
    setTimeout(open, 2200); // (it opens by itself too)
  }

  window.Items = { ITEMS, on, slots, take, full, give, bind, render, box, show, choose, toast, SLOTS, ON_KEY };
})();
