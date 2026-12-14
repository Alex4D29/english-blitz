// 🗺️ Quests (2026-12-14, your "interactables + quests" idea; the pilot is the pirate's map in 3 Letter Lake).
// Someone in town wants something a word machine can make. A thought cloud over them shows it (🗺️?).
// Tap them: they ask ("Can you make me a map? M, A, P!"), and the machine that makes it gets a little flag.
// Make the word in that machine: it's yours to carry (shown in the HUD, next to your bag). Tap them again and
// you give it to them: they cheer, and the change STAYS in the world (the pirate keeps his map and digs up a
// treasure chest you can open), and they go on your 📒 "Friends I helped" sticker page (no coins or currency).
// Saved per player in wwe.explore.quests: { "pirate-map": "ask" | "got" | "done" }.
(function () {
  "use strict";
  const X = window.Explore;
  if (!X || !X.hooks) return;
  const C = () => window.Core;
  const KEY = "wwe.explore.quests";

  // place: where they live; folk: TownFolk id; want: the word; machine: the WordMachines id that makes it.
  const QUESTS = [
    {
      id: "pirate-map", place: "lake", folk: "pirate", want: "map", pic: "🗺️", machine: "a", flag: "🏴‍☠️",
      ask: "Arrr! I lost my treasure map! Can you make me a map? M. A. P. Map!",
      wait: "Arrr! Make me a map! M. A. P!",
      thanks: "My map! Thank you, matey! Now I can find my treasure! Arrr!",
      after: ["Arrr! Thank you for my map!", "Yo ho ho! Look at my treasure!"],
      got: "The pirate needs a map! Take it to him!",
      chest: { s: 3, x: 74, y: 33 },
    },
  ];
  const BLANKS = 3; // empty sticker spaces after the real ones: more friends to help one day

  const load = () => { const v = C().storage.get(KEY, {}); return v && typeof v === "object" ? v : {}; };
  const state = (q) => load()[q.id];
  const setState = (q, st) => { const v = load(); v[q.id] = st; C().storage.set(KEY, v); };
  const art = (id) => (window.TownFolk && window.TownFolk.FOLK[id] ? window.TownFolk.FOLK[id].art() : "");
  const red = (w) => { const u = String(w).toUpperCase(); return /^[A-Z][AEIOU][A-Z]$/.test(u) ? `${u[0]}<b class="vw">${u[1]}</b>${u[2]}` : u; };
  let api = null; // the town's helpers (bubble, burst, hud…), from the last place built

  // ---------- In town ----------
  function think(el, q) {
    el.querySelectorAll(":scope > .qx-think").forEach((t) => t.remove());
    if (state(q) === "done") return;
    const t = document.createElement("span"); t.className = "qx-think" + (state(q) === "got" ? " got" : "");
    t.innerHTML = `<i class="d1"></i><i class="d2"></i><span class="qx-pic">${q.pic}</span><b>${state(q) === "got" ? "!" : "?"}</b>`;
    el.appendChild(t);
  }
  function flagMachine(world, q) {
    world.querySelectorAll(`.dm-${q.machine} .qx-flag`).forEach((f) => f.remove());
    if (state(q) !== "ask") return;
    const m = world.querySelector(`.dm-${q.machine}`);
    if (m) { const f = document.createElement("span"); f.className = "qx-flag"; f.textContent = q.flag; m.appendChild(f); }
  }
  const CHEST = (open) => `<svg viewBox="0 -24 100 114" aria-hidden="true" style="overflow:visible"><g stroke="#333" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    ${open ? `<g stroke="none"><circle cx="34" cy="40" r="8" fill="#ffd23f"/><circle cx="50" cy="35" r="9" fill="#ffc400"/><circle cx="66" cy="40" r="8" fill="#ffd23f"/><path d="M44 30l6-12 6 12z" fill="#e91e63"/></g>
      <g transform="rotate(-38 12 46)"><path d="M12 46Q12 16 50 16Q88 16 88 46Z" fill="#a0522d"/><path d="M12 46Q12 16 50 16Q88 16 88 46" fill="none" stroke="#ffc400" stroke-width="5"/></g>` :
      `<path d="M12 46Q12 16 50 16Q88 16 88 46Z" fill="#a0522d"/><path d="M12 46Q12 16 50 16Q88 16 88 46" fill="none" stroke="#ffc400" stroke-width="5"/>`}
    <rect x="12" y="44" width="76" height="40" rx="6" fill="#8b4513"/><path d="M12 56H88" stroke="#ffc400" stroke-width="5"/>
    <rect x="43" y="50" width="14" height="16" rx="3" fill="#ffc400"/><circle cx="50" cy="57" r="2.5" fill="#333" stroke="none"/>
    ${X.H.eyes(30, 72, 6, 70, 71, 7)}</g></svg>`;
  function chest(q) {
    const c = q.chest, el = document.createElement("button");
    el.className = "fo cr still qx-chest"; el.setAttribute("aria-label", "treasure");
    el.style.setProperty("--fk", 1.25);
    el.innerHTML = `<span class="fo-face"><span class="fo-in">${CHEST(false)}</span></span>`;
    let n = 0;
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = !el.classList.contains("open");
      el.classList.toggle("open", open);
      el.querySelector(".fo-in").innerHTML = CHEST(open);
      if (open) {
        const a = api;
        C().say(["Treasure!", "Gold!", "Treasure! Yo ho ho!"][n++ % 3]);
        a.bubble(el, "TREASURE!"); a.burst(el, "🪙", 5); a.act(el, 700);
        [523, 659, 784, 1047].forEach((f, j) => C().sfx.tone(f, 0.1, "triangle", 0.09, j * 0.08));
      } else C().sfx.tone(180, 0.1, "square", 0.05);
    });
    api.place(el, c.s, c.x, c.y);
    return el;
  }

  X.hooks.town.push((P, world, a) => {
    api = a;
    QUESTS.filter((q) => q.place === P.id).forEach((q) => {
      const el = world.querySelector(`.fo-${q.folk}`);
      if (!el) return;
      think(el, q);
      flagMachine(world, q);
      if (state(q) === "done") { el.classList.add("qx-happy"); el.insertAdjacentHTML("beforeend", `<span class="qx-hold">${q.pic}</span>`); chest(q).classList.add("qx-stay"); }
    });
  });

  // 🎒 What you're carrying, and the sticker book
  X.hooks.hud.push((P, h, a) => {
    api = a;
    const carry = QUESTS.filter((q) => state(q) === "got");
    if (carry.length) h.insertAdjacentHTML("beforeend", `<span class="qx-carry">${carry.map((q) => `<i data-q="${q.id}">${q.pic}</i>`).join("")}</span>`);
    if (QUESTS.some((q) => state(q) === "done")) {
      const b = document.createElement("button"); b.className = "qx-book"; b.setAttribute("aria-label", "Friends I helped"); b.textContent = "📒";
      b.addEventListener("click", (e) => { e.stopPropagation(); book(); });
      h.appendChild(b);
    }
  });

  X.hooks.folkTap.push((P, id, el, a) => {
    api = a;
    const q = QUESTS.find((x) => x.place === P.id && x.folk === id);
    if (!q) return false;
    const st = state(q);
    if (st === "done") {
      const n = (el._qn = (el._qn || 0) + 1);
      C().say(q.after[n % q.after.length]); a.bubble(el, "ARRR!"); a.burst(el, "🪙"); a.act(el, 900);
      return true;
    }
    if (st === "got") { give(q, el); return true; }
    C().say(st === "ask" ? q.wait : q.ask);
    a.bubble(el, `${q.pic} ${red(q.want)}?`, true);
    a.act(el, 900);
    [520, 390].forEach((f, j) => C().sfx.tone(f, 0.12, "triangle", 0.08, j * 0.12));
    if (st !== "ask") { setState(q, "ask"); think(el, q); flagMachine(el.parentElement, q); }
    return true;
  });

  // 🎁 Give it: it flies from the HUD into their hands; they cheer; the treasure comes up out of the ground.
  function give(q, el) {
    const a = api, from = a.root.querySelector(`.qx-carry i[data-q="${q.id}"]`);
    setState(q, "done");
    el.querySelectorAll(":scope > .qx-think").forEach((t) => t.remove());
    const fly = document.createElement("span"); fly.className = "ex-fly"; fly.textContent = q.pic;
    const s = (from || el).getBoundingClientRect(), t = el.getBoundingClientRect();
    fly.style.left = `${s.left + s.width / 2}px`; fly.style.top = `${s.top + s.height / 2}px`;
    a.root.appendChild(fly);
    a.hud();
    const dx = t.left + t.width * 0.75 - (s.left + s.width / 2), dy = t.top + t.height * 0.55 - (s.top + s.height / 2);
    fly.animate([{ transform: "translate(-50%,-50%) scale(1)" }, { transform: `translate(calc(-50% + ${dx / 2}px), calc(-50% + ${dy / 2 - 120}px)) scale(2.4)`, offset: 0.5 },
      { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.9)` }], { duration: 1100, easing: "ease-in-out", fill: "forwards" }).onfinish = () => {
      fly.remove();
      el.classList.add("qx-happy"); el.insertAdjacentHTML("beforeend", `<span class="qx-hold">${q.pic}</span>`);
      C().say(q.thanks); C().sfx.fanfare();
      a.bubble(el, "THANK YOU!"); a.burst(el, "❤️", 4); a.act(el, 900);
      setTimeout(() => { if (!el.isConnected) return; a.burst(el, "💥", 3); C().sfx.sweep(200, 700, 0.4, "square", 0.05); chest(q).classList.add("qx-up"); }, 2600);
      setTimeout(() => { if (el.isConnected) book(q); }, 5200);
    };
  }

  // ---------- 📒 Friends I helped ----------
  function book(fresh) {
    const root = document.getElementById("explore");
    if (!root || root.querySelector(".qx-bk")) return;
    const done = QUESTS.filter((q) => state(q) === "done");
    const box = document.createElement("div"); box.className = "qx-bk";
    box.innerHTML = `<div class="qx-page"><div class="qx-head">📒 FRIENDS I HELPED</div><div class="qx-grid">${QUESTS.map((q) => done.includes(q) ?
      `<button class="qx-st${fresh === q ? " slap" : ""}" data-q="${q.id}"><span class="qx-face">${art(q.folk)}</span><span class="qx-gift">${q.pic}</span></button>` :
      `<span class="qx-st empty">?</span>`).join("")}${"<span class='qx-st empty'>?</span>".repeat(BLANKS)}</div>
      <button class="qx-x" aria-label="close">✕</button></div>`;
    box.addEventListener("click", (e) => { e.stopPropagation(); if (e.target === box || e.target.closest(".qx-x")) box.remove(); });
    box.querySelectorAll("button.qx-st").forEach((b) => b.addEventListener("click", () => {
      const q = QUESTS.find((x) => x.id === b.dataset.q);
      C().say(q.after[0]); b.classList.remove("hop"); void b.offsetWidth; b.classList.add("hop");
    }));
    root.appendChild(box);
    if (fresh) { C().sfx.tone(160, 0.12, "square", 0.08, 0.35); setTimeout(() => C().say("A new sticker! Friends I helped!"), 900); }
    else C().say("Friends I helped!");
  }

  // ---------- For the word machines (js/explore-dials.js) ----------
  // wanted(machineId) → the words someone is waiting for from it; made(machineId, word, el) → you made one: carry it.
  const wanted = (mid) => QUESTS.filter((q) => q.machine === mid && state(q) === "ask");
  function made(mid, w, el) {
    const q = wanted(mid).find((x) => x.want === w);
    if (!q) return false;
    setState(q, "got");
    const tag = document.createElement("span"); tag.className = "qx-for";
    tag.innerHTML = `<span class="qx-face">${art(q.folk)}</span>${q.flag}`;
    el.appendChild(tag);
    setTimeout(() => C().say(q.got), 1100);
    if (api) api.hud();
    return true;
  }
  window.ExploreQuests = { QUESTS, wanted: (mid) => wanted(mid).map((q) => ({ word: q.want, flag: q.flag, folk: q.folk })), made, book, reset: () => C().storage.set(KEY, {}) };

  const css = document.createElement("style");
  css.textContent = `
#explore .qx-think{position:absolute;left:62%;bottom:86%;z-index:4;display:flex;align-items:center;gap:.1em;padding:.18em .4em;background:#fff;border:3px solid #333;border-radius:999px;
  font-size:calc(min(8.5vw,12vh) * .34);line-height:1;pointer-events:none;animation:qxBob 1.4s ease-in-out infinite alternate}
#explore .fo:has(> .fo-bub) > .qx-think{opacity:0}
#explore .qx-think b{font-family:"Dash A",Arial Black,sans-serif;font-weight:900;color:#e53935}
#explore .qx-think i{position:absolute;background:#fff;border:3px solid #333;border-radius:50%}
#explore .qx-think .d1{left:6%;bottom:-.32em;width:.36em;height:.36em}
#explore .qx-think .d2{left:-4%;bottom:-.62em;width:.22em;height:.22em}
#explore .qx-think.got{background:#fff59d}
#explore .qx-think.got .qx-pic{animation:qxWiggle .5s ease-in-out infinite alternate}
@keyframes qxBob{to{transform:translateY(-12%)}}
@keyframes qxWiggle{from{transform:rotate(-10deg)}to{transform:rotate(10deg) scale(1.1)}}
#explore .qx-hold{position:absolute;right:-12%;top:52%;font-size:calc(min(8.5vw,12vh) * .36);line-height:1;transform:rotate(-12deg);pointer-events:none;animation:qxBob 1.1s ease-in-out infinite alternate}
#explore .qx-flag{position:absolute;left:50%;bottom:96%;transform:translateX(-50%);font-size:calc(min(8.5vw,12vh) * .4);line-height:1;pointer-events:none;animation:qxBob .8s ease-in-out infinite alternate}
#explore .qx-chest.qx-up .fo-face{animation:qxUp .8s cubic-bezier(.3,1.6,.5,1)}
@keyframes qxUp{from{transform:translateY(60%) scale(.2);opacity:0}}
#explore .qx-carry{display:flex;gap:4px;padding:3px 6px;border:3px solid #333;border-radius:24px;background:linear-gradient(#fff59d,#ffd54f);animation:qxPulse 1s ease-in-out infinite alternate}
#explore .qx-carry i{font-style:normal;width:min(8vw,40px);aspect-ratio:1;border-radius:50%;background:#fff;border:3px solid #333;display:flex;align-items:center;justify-content:center;font-size:min(5vw,24px);line-height:1}
@keyframes qxPulse{to{transform:scale(1.12)}}
#explore .qx-book{pointer-events:auto;width:min(10vw,50px);aspect-ratio:1;border-radius:50%;border:3px solid #333;background:#fff;font-size:min(6vw,28px);line-height:1;padding:0;cursor:pointer}
#explore .qx-bk{position:absolute;inset:0;z-index:990;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center}
#explore .qx-page{position:relative;width:min(88vw,820px);background:#fffde7;border:6px solid #333;border-radius:28px;padding:min(3vw,28px);box-shadow:0 10px 0 rgba(0,0,0,.25);animation:dmIn .35s cubic-bezier(.3,1.5,.5,1)}
#explore .qx-head{text-align:center;font-family:"Dash A",Arial Black,sans-serif;font-weight:900;font-size:clamp(20px,4vw,40px);color:#ff7043;-webkit-text-stroke:1.5px #333;margin-bottom:min(2vw,18px)}
#explore .qx-grid{display:flex;flex-wrap:wrap;justify-content:center;gap:min(2.4vw,22px)}
#explore .qx-st{position:relative;box-sizing:border-box;flex:0 0 auto;width:min(18vw,24vh,170px);height:min(18vw,24vh,170px);border-radius:50%;border:5px solid #333;background:#fff;padding:min(1.2vw,12px);box-shadow:0 5px 0 rgba(0,0,0,.2);font-family:inherit;cursor:pointer}
#explore .qx-st .qx-face{display:block;width:100%;height:100%}
#explore .qx-st .qx-face svg{width:100%;height:100%;display:block}
#explore .qx-st .qx-gift{position:absolute;right:-4%;bottom:-2%;font-size:min(7vw,9vh,60px);line-height:1}
#explore .qx-st.empty{display:flex;align-items:center;justify-content:center;border-style:dashed;border-color:#bbb;background:rgba(255,255,255,.5);box-shadow:none;color:#ccc;font-size:min(9vw,11vh,80px);font-weight:900;cursor:default}
#explore .qx-st.slap{animation:qxSlap .6s cubic-bezier(.3,1.4,.5,1) .3s both}
@keyframes qxSlap{from{transform:scale(3) rotate(-25deg);opacity:0}}
#explore .qx-st.hop{animation:qxHop .5s}
@keyframes qxHop{40%{transform:translateY(-16%) rotate(6deg)}}
#explore .qx-x{position:absolute;top:-22px;right:-22px;width:56px;height:56px;border-radius:50%;border:4px solid #333;background:#fff;font-size:26px;font-weight:900;cursor:pointer}
#explore .qx-for{position:absolute;left:4%;bottom:4%;display:flex;align-items:flex-end;font-size:calc(min(.9vw,1.25vh) * 7);line-height:1;animation:dmPop .6s cubic-bezier(.3,1.7,.5,1)}
#explore .qx-for .qx-face{display:block;width:calc(min(.9vw,1.25vh) * 11)}
#explore .qx-for .qx-face svg{width:100%;display:block}
#explore .dm-slot.want{position:relative;border-color:#e53935;border-width:4px}
#explore .dm-slot.want::after{content:attr(data-flag);position:absolute;top:-45%;right:-30%;font-size:calc(min(.9vw,1.25vh) * 3.6);animation:qxBob .8s ease-in-out infinite alternate}
`;
  document.head.appendChild(css);
})();
