// 👶 BIG & LITTLE (2026-12-15, ABC Town): lost lowercase baby letters wander the town road, crying.
// One baby at a time on each screen, from that screen's letters (the A–E screen: a b c d e).
//  · Tap a baby: "Little a! Where's big A?" It stops crying and toddles after you (it never flips, so b stays b).
//  · Tap a house while it's with you:
//      - its capital's house: you walk to the door, big A pops out, little a jumps into a hug: hearts,
//        "Big A, little a!" From then on little a sits by A's door for good (the change stays in the world).
//      - another house: that capital peeks out, "Not my baby!", and the baby cries again. After 2 wrong
//        houses, the right one glows. No losing.
//  · Tap the baby again to put it down. Leaving ABC Town sends it back to where it was.
// TWO babies a screen at most (2027-01-01, you: too busy with them all out): one cries on the road, one HIDES
// (hiding: 2026-12-20, your idea). The others wait their turn and turn up as babies get home. The hider is
// behind another house on its screen, peeking out now and then with a giggle. Tap it: PEEKABOO!, and it toddles after you like a crying one. When a baby's home and nobody's left to cry on the road, one of the hiders comes
// out crying. HUD: 👶 n/26. All 26: ALL HOME!
// Saved per player: wwe.explore.babies = ["a", "b", …].
(function () {
  "use strict";
  const X = window.Explore;
  if (!X || !X.hooks || !X.PLACES.abc) return;
  const C = () => window.Core;
  const KEY = "wwe.explore.babies";
  const ALL = 26;
  const MAX = 2; // babies about on one screen (crying + hiding + the one with you)

  const load = () => { const v = C().storage.get(KEY, []); return Array.isArray(v) ? v : []; };
  const isHome = (l) => load().includes(l);
  const color = (L) => (X.BLDS[L] && X.BLDS[L].color) || "#7e57c2";

  let api = null, P = null, world = null;
  let carry = null;     // the baby with you: { L, el, from (screen index) }
  let wrong = 0;        // wrong houses tried with this baby
  let follow = null;    // MutationObserver keeping the baby beside you
  let lost = {};        // screen index → its wandering baby element
  let hiding = {};      // letter → its hiding baby element (behind another house on its screen)

  // ---------- Drawing ----------
  const EYES = `<span class="bb-eyes"><span class="bb-eye"><i></i></span><span class="bb-eye r"><i></i></span><span class="bb-tear"></span><span class="bb-tear r"></span></span>`;
  function babyHtml(L) {
    const l = L.toLowerCase();
    return `<span class="bb-body${l === "t" ? " tall t" : /[bdfhkl]/.test(l) ? " tall" : /[gjpqy]/.test(l) ? " low" : ""}">${EYES}<span class="bb-l" style="color:${color(L)}">${l}</span>` +
      `</span>`;
  }
  const mumHtml = (L) => `<span class="bb-body mum">${EYES}<span class="bb-bow"></span><span class="bb-l" style="color:${color(L)}">${L}</span></span>`;

  // ---------- Lost babies wandering the road ----------
  const screenLetters = (i) => P.screens[i].blds.filter((L) => X.BLDS[L] && X.BLDS[L].kind === "letter");
  function nextFor(i) {
    const left = screenLetters(i).filter((L) => !isHome(L.toLowerCase()) && !(carry && carry.L === L) && !hiding[L]);
    return left.length ? left[Math.floor(Math.random() * left.length)] : null;
  }
  function spawn(i, walkIn, want) {
    if (!world || !world.isConnected || P.id !== "abc" || lost[i]) return;
    let L = want || nextFor(i);
    if (!L) { // (nobody free: a hider comes out to cry on the road)
      const h = screenLetters(i).filter((x) => hiding[x] && !hiding[x].dataset.found);
      if (!h.length) return;
      L = h[Math.floor(Math.random() * h.length)];
      hiding[L].remove(); delete hiding[L];
    }
    const el = document.createElement("button");
    el.className = "fo bb bb-lost patrol"; el.dataset.l = L;
    el.setAttribute("aria-label", `little ${L.toLowerCase()}`);
    el.innerHTML = `<span class="fo-face"><span class="fo-in">${babyHtml(L)}</span></span>`;
    const x1 = 18 + Math.random() * 10, x2 = 72 + Math.random() * 10, y = 72;
    const s = P.screens[i];
    api.place(el, i, x1, y, api.zOf(s.r, 99)); // (above the bottom houses' signs, which hang over the road)
    el.style.setProperty("--a", api.worldLeft({ c: s.c, x: x1 })); el.style.setProperty("--b", api.worldLeft({ c: s.c, x: x2 }));
    el.style.setProperty("--t", "16s"); el.style.setProperty("--f", 1);
    el.style.animationDelay = `${-Math.random() * 16}s`;
    el.addEventListener("click", (e) => { e.stopPropagation(); pickUp(el, i); });
    lost[i] = el;
    if (walkIn) { el.classList.add("bb-in"); setTimeout(() => el.classList.remove("bb-in"), 900); }
    // a little sob now and then
    const sob = () => { if (!el.isConnected || !el.classList.contains("bb-lost")) return; if (onScreen(i)) cry(el, true); api.later(sob, 6000 + Math.random() * 5000); };
    api.later(sob, 2500 + Math.random() * 4000);
  }
  const onScreen = (i) => { const c = api.cam(), s = P.screens[i]; return c.c === s.c && c.r === s.r; };
  function cry(el, quiet) {
    api.bubble(el, "WAAH!");
    [620, 560, 500].forEach((f, j) => C().sfx.tone(f, 0.16, "sine", quiet ? 0.04 : 0.07, j * 0.17));
  }

  // ---------- Hiding babies (behind another house on their screen, peeking out) ----------
  // Fills the screen up to MAX babies. `want`: this letter goes first (a baby you put down).
  function hideAll(i, want) {
    const s = P.screens[i], hw = api.houseHalf();
    const about = (lost[i] ? 1 : 0) + (carry && carry.from === i ? 1 : 0) + screenLetters(i).filter((L) => hiding[L]).length;
    const who = screenLetters(i).filter((L) => !isHome(L.toLowerCase()) && !(carry && carry.L === L) && !hiding[L] && !(lost[i] && lost[i].dataset.l === L))
      .sort(() => Math.random() - 0.5).sort((a, b) => (b === want) - (a === want)).slice(0, Math.max(0, MAX - about));
    const used = new Set(Object.values(hiding).map((el) => el.dataset.spot));
    // every other house on the screen has two sides to hide behind
    const spots = s.blds.filter((H) => X.BLDS[H]).flatMap((H) => [[H, -1], [H, 1]]).filter(([H, d]) => !used.has(H + d)).sort(() => Math.random() - 0.5);
    who.forEach((L) => {
      const k = spots.findIndex(([H]) => H !== L);
      if (k < 0) return;
      const [H, side] = spots.splice(k, 1)[0];
      hideOne(i, L, H, side, hw);
    });
  }
  function hideOne(i, L, H, side, hw) {
    const hp = api.housePos(H);
    const el = document.createElement("button");
    el.className = "fo bb bb-hider"; el.dataset.l = L; el.dataset.spot = H + side;
    el.setAttribute("aria-label", `little ${L.toLowerCase()}, hiding`);
    el.style.setProperty("--dir", side);
    el.innerHTML = `<span class="fo-face"><span class="fo-in">${babyHtml(L)}</span></span>`;
    api.place(el, i, hp.x + side * hw * 0.62, hp.y - 9, api.zOf(hp.r, hp.y) - 3); // (behind the house at window height, clear of the pals by the door)
    el.querySelector(".fo-face").style.animationDelay = `${-Math.random() * 4}s`;
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      if (carry && carry.el === el) return putDown(); // (found and with you: tap again to put it down)
      found(el, i, hp, side);
    });
    hiding[L] = el;
    // a little giggle now and then, so you know someone's there
    const giggle = () => {
      if (!el.isConnected || el.dataset.found) return;
      if (onScreen(i) && !api.busy()) {
        api.bubble(el, "hee hee!");
        [1047, 1175, 1047].forEach((f, j) => C().sfx.tone(f, 0.07, "sine", 0.035, j * 0.09));
      }
      api.later(giggle, 7000 + Math.random() * 6000);
    };
    api.later(giggle, 3000 + Math.random() * 6000);
  }
  // Found you! It jumps out from behind the house, PEEKABOO!, then toddles after you.
  function found(el, i, hp, side) {
    if (el.dataset.found) return;
    el.dataset.found = "1";
    const L = el.dataset.l;
    el.classList.add("bb-found");
    el.style.zIndex = api.zOf(hp.r, 99);
    el.style.transition = "left .45s cubic-bezier(.3,1.5,.5,1), top .45s";
    el.style.left = api.worldLeft({ ...hp, x: hp.x + side * api.houseHalf() * 1.35 });
    el.style.top = api.worldTop({ ...hp, y: hp.y + 4 });
    api.bubble(el, "PEEKABOO!");
    C().say("Peekaboo!");
    [523, 784, 1047].forEach((f, j) => C().sfx.tone(f, 0.1, "triangle", 0.08, j * 0.08));
    api.burst(el, "✨", 2);
    api.later(() => {
      if (!el.isConnected) return;
      delete hiding[L];
      el.classList.remove("bb-hider", "bb-found");
      el.style.transition = "";
      pickUp(el, i, true);
    }, 900);
  }

  // ---------- Carrying ----------
  function pickUp(el, i, hid) {
    const L = el.dataset.l;
    if (carry && carry.el === el) return putDown();
    if (carry) putDown(true);
    // freeze it where it stands, then it toddles over to you
    const left = getComputedStyle(el).left;
    el.classList.remove("patrol", "bb-lost"); el.style.animation = "none"; el.style.left = left;
    el.classList.add("bb-carry");
    if (!hid) delete lost[i];
    carry = { L, el, from: i };
    wrong = 0;
    C().say(`Little ${L.toLowerCase()}! Where is big ${L}?`);
    api.bubble(el, `BIG ${L}?`);
    api.act(el, 700);
    [660, 880].forEach((f, j) => C().sfx.tone(f, 0.1, "triangle", 0.08, j * 0.08));
    stickTo(el);
    api.hud();
  }
  function putDown(silent) {
    if (!carry) return;
    const { el, from } = carry;
    carry = null;
    if (follow) { follow.disconnect(); follow = null; }
    el.remove();
    world.querySelectorAll(".bb-glow").forEach((h) => h.classList.remove("bb-glow"));
    if (!silent) { C().sfx.tone(300, 0.1, "triangle", 0.06); }
    const L = el.dataset.l;
    if (!lost[from]) spawn(from, false, L); // (it goes back to wandering its own screen,
    else hideAll(from, L);                  //  or to hiding, if someone's already crying on the road)
    api.hud();
  }
  // Keep the baby beside you: copy your position, a beat later, so it toddles after you.
  function stickTo(el) {
    const me = api.me();
    if (!me) return;
    if (follow) follow.disconnect();
    const sync = () => {
      el.style.transitionDuration = me.style.transitionDuration || "0ms";
      el.style.left = me.style.left; el.style.top = me.style.top;
      el.style.zIndex = (parseInt(me.style.zIndex, 10) || 0) + 1;
      el.classList.toggle("walk", me.classList.contains("walk"));
      el.classList.toggle("in", me.classList.contains("in"));
    };
    sync();
    follow = new MutationObserver(sync);
    follow.observe(me, { attributes: true, attributeFilter: ["style", "class"] });
  }

  // ---------- Tapping a house with a baby ----------
  function houseTap(e) {
    const h = e.target.closest(".ex-house");
    if (!h || !carry || P.id !== "abc" || api.busy()) return;
    e.stopPropagation(); e.preventDefault();
    const L = h.dataset.l, b = carry;
    if (b.busy) return;
    if (L === b.L) setTimeout(() => { if (carry === b && !b.arrived) b.busy = false; }, 5000); // (a tap on the floor mid-walk cancels the walk)
    if (L === b.L) return reunite(h, L);
    // the wrong house: that capital peeks out, "Not my baby!"
    wrong++;
    const peek = document.createElement("span"); peek.className = "bb-peek";
    peek.innerHTML = mumHtml(L);
    h.appendChild(peek);
    setTimeout(() => peek.remove(), 1800);
    h.classList.remove("bb-no"); void h.offsetWidth; h.classList.add("bb-no");
    C().say(`Big ${L}! Not my baby!`);
    api.bubble(peek, "NOT MY BABY!");
    C().sfx.tone(220, 0.14, "square", 0.05); C().sfx.tone(180, 0.2, "square", 0.05, 0.15);
    setTimeout(() => { if (b.el.isConnected) { cry(b.el); C().say(`Where is big ${b.L}?`); } }, 1300);
    if (wrong >= 2) { const r = world.querySelector(`.ex-house[data-l="${b.L}"]`); if (r) r.classList.add("bb-glow"); }
  }
  function reunite(h, L) {
    const b = carry, hp = api.housePos(L), hw = api.houseHalf();
    b.busy = true;
    world.querySelectorAll(".bb-glow").forEach((x) => x.classList.remove("bb-glow"));
    api.goTo({ ...hp, x: Math.min(96, hp.x + hw * 1.05), y: hp.y + 4 }, () => { // (beside the door, so big letter doesn't stand on you)
      b.arrived = true;
      // big L pops out of the door, the baby jumps into a hug
      const mum = document.createElement("span"); mum.className = "fo bb bb-mum";
      mum.innerHTML = `<span class="fo-face"><span class="fo-in">${mumHtml(L)}</span></span>`;
      api.place(mum, P.screens.findIndex((s) => s.blds.includes(L)), hp.x, hp.y + 1, api.zOf(hp.r, hp.y + 6));
      C().say(`Big ${L}! Little ${L.toLowerCase()}!`);
      [523, 659, 784].forEach((f, j) => C().sfx.tone(f, 0.12, "triangle", 0.09, j * 0.1));
      setTimeout(() => {
        if (follow) { follow.disconnect(); follow = null; }
        const el = b.el;
        el.style.transitionDuration = "500ms";
        el.style.left = api.worldLeft({ ...hp, x: hp.x + hw * 0.45 }); el.style.top = api.worldTop({ ...hp, y: hp.y + 5 });
        el.style.zIndex = api.zOf(hp.r, hp.y + 7);
        el.classList.remove("bb-carry", "walk"); el.classList.add("bb-happy");
        mum.classList.add("bb-hug");
        setTimeout(() => {
          api.burst(mum, "❤️", 4); api.burst(el, "💕", 2);
          api.bubble(mum, `${L}${L.toLowerCase()}!`);
          C().say("Together again!"); C().sfx.fanfare();
          const v = load(); if (!v.includes(L.toLowerCase())) { v.push(L.toLowerCase()); C().storage.set(KEY, v); }
          carry = null; api.hud();
          setTimeout(() => {
            mum.classList.add("bb-bye");
            setTimeout(() => mum.remove(), 600);
            el.remove();
            sitter(L);
            if (load().length >= ALL) allHome(); else api.later(() => { spawn(b.from, true); hideAll(b.from); }, 2500); // (the next one's turn)
          }, 2200);
        }, 550);
      }, 700);
    });
  }

  // A baby who's home sits by its capital's door for good. Tap: it says its name; big L peeks out to wave.
  function sitter(L) {
    const hp = api.housePos(L), hw = api.houseHalf(), i = P.screens.findIndex((s) => s.blds.includes(L));
    const el = document.createElement("button"); el.className = "fo bb bb-home";
    el.setAttribute("aria-label", `little ${L.toLowerCase()}`);
    el.innerHTML = `<span class="fo-face"><span class="fo-in">${babyHtml(L)}</span></span>`;
    api.place(el, i, hp.x + hw * 0.62, hp.y + 5);
    let n = 0;
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      const lines = [`Little ${L.toLowerCase()}!`, `Big ${L} and little ${L.toLowerCase()}!`];
      C().say(lines[n++ % 2]);
      api.bubble(el, n % 2 ? L.toLowerCase() : `${L}${L.toLowerCase()}`);
      api.act(el, 700); api.burst(el, "💕", 2);
      [784, 1047].forEach((f, j) => C().sfx.tone(f, 0.08, "triangle", 0.07, j * 0.07));
    });
    return el;
  }

  function allHome() {
    const root = api.root;
    const b = document.createElement("div"); b.className = "bb-all";
    b.innerHTML = `<div class="bb-allin">👶 ALL HOME! 🏠</div>`;
    root.appendChild(b);
    C().say("All the babies are home! Hooray!"); C().sfx.fanfare();
    setTimeout(() => b.remove(), 3200);
  }

  // ---------- Hooks ----------
  X.hooks.town.push((p, w, a) => {
    api = a; P = p; world = w; lost = {}; hiding = {};
    if (follow) { follow.disconnect(); follow = null; }
    if (P.id !== "abc") { carry = null; return; }
    load().forEach((l) => { if (X.BLDS[l.toUpperCase()]) sitter(l.toUpperCase()); });
    const was = carry; carry = null;
    if (was) spawn(was.from, false, was.L);
    P.screens.forEach((_, i) => spawn(i, false));
    P.screens.forEach((_, i) => hideAll(i));
    w.addEventListener("click", houseTap, true);
    if (was) { // (back out of a room with a baby: it's still with you)
      const el = lost[was.from] && lost[was.from].dataset.l === was.L ? lost[was.from] : null;
      if (el) pickUp(el, was.from);
    }
  });
  X.hooks.hud.push((p, h) => {
    if (p.id !== "abc") return;
    const n = load().length;
    h.insertAdjacentHTML("beforeend", `<span class="bb-hud${carry ? " on" : ""}">${carry ? `<b style="color:${color(carry.L)}">${carry.L.toLowerCase()}</b>` : "👶"}<b>${n}/${ALL}</b></span>`);
  });
  window.ExploreBabies = { _html: (L, mum) => (mum ? mumHtml(L) : babyHtml(L)), reset: () => C().storage.set(KEY, []), home: load };

  const css = document.createElement("style");
  css.textContent = `
#explore .bb{width:calc(min(8.5vw,12vh) * .95)}
#explore .bb.bb-mum{width:calc(min(8.5vw,12vh) * 1.25)}
#explore .bb-body{position:relative;display:block;width:100%;aspect-ratio:1/1.05}
#explore .bb-l{position:absolute;left:0;right:0;bottom:0;text-align:center;font-family:"Dash A","Arial Rounded MT Bold",Arial Black,sans-serif;font-weight:900;
  font-size:calc(min(8.5vw,12vh) * 1.05);line-height:.8;-webkit-text-stroke:2px #333}
#explore .bb-body.low .bb-l{bottom:22%}
#explore .bb-body.mum .bb-l{font-size:calc(min(8.5vw,12vh) * 1.25);line-height:.75}
#explore .bb-eyes{position:absolute;left:50%;top:30%;transform:translateX(-50%);display:flex;gap:2px;z-index:2}
#explore .bb-body.tall .bb-eyes{top:-4%}
#explore .bb-body.low .bb-eyes{top:8%}
#explore .bb-body.t .bb-eyes{top:8%}
#explore .bb-body.mum .bb-eyes{top:16%}
#explore .bb-eye{position:relative;width:calc(min(8.5vw,12vh) * .26);aspect-ratio:1;border-radius:50%;background:#fff;border:2.5px solid #333}
#explore .bb-eye.r{width:calc(min(8.5vw,12vh) * .22);margin-top:6%}
#explore .bb-eye i{position:absolute;left:30%;top:38%;width:45%;height:45%;border-radius:50%;background:#222;animation:bbLook 2.2s ease-in-out infinite alternate}
@keyframes bbLook{to{left:22%;top:26%}}
#explore .bb-tear{position:absolute;left:30%;top:70%;width:9%;aspect-ratio:.7;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:#4fc3f7;border:1.5px solid #0277bd;z-index:3;animation:bbTear 1.1s ease-in infinite}
#explore .bb-tear.r{left:78%;animation-delay:.55s}
@keyframes bbTear{from{transform:translateY(0);opacity:1}to{transform:translateY(240%);opacity:0}}
#explore .bb:not(.bb-lost) .bb-tear{display:none}
#explore .bb-bow{position:absolute;left:50%;top:4%;transform:translateX(-50%);width:44%;height:22%;z-index:3;
  background:radial-gradient(circle at 50% 50%,#c2185b 0 18%,transparent 19%),conic-gradient(from 45deg,#ec407a 0 25%,transparent 0 50%,#ec407a 0 75%,transparent 0);border-radius:30%}
#explore .bb.bb-lost .fo-in{animation:bbSob .5s ease-in-out infinite alternate}
@keyframes bbSob{from{transform:rotate(-4deg)}to{transform:rotate(4deg) translateY(-3%)}}
#explore .bb.bb.patrol .fo-face{animation:none} /* (doubled .bb: beats explore.js's foTurn, which flipped b into d) */
#explore .bb-carry{transition-property:left,top,opacity,scale;transition-timing-function:linear;transition-delay:.12s;translate:55% 0;pointer-events:auto}
#explore .bb-carry.walk .fo-in{animation:bbToddle .25s ease-in-out infinite alternate}
@keyframes bbToddle{from{transform:rotate(-8deg)}to{transform:rotate(8deg) translateY(-8%)}}
#explore .bb-carry.in{opacity:0;scale:.3}
#explore .bb-in{animation:bbPop .8s cubic-bezier(.3,1.6,.5,1)}
@keyframes bbPop{from{scale:0;opacity:0}}
#explore .bb-happy{transition-property:left,top;transition-timing-function:ease-out}
#explore .bb-happy .fo-in,#explore .bb-hug .fo-in{animation:bbJoy .4s ease-in-out infinite alternate}
@keyframes bbJoy{to{transform:translateY(-14%) rotate(5deg)}}
#explore .bb-mum{pointer-events:none;animation:bbOut .5s cubic-bezier(.3,1.6,.5,1)}
@keyframes bbOut{from{scale:.2;opacity:0}}
#explore .bb-mum.bb-bye{transition:scale .5s,opacity .5s;scale:.2;opacity:0}
#explore .bb-hider .fo-face{animation:bbHide 4s ease-in-out infinite}
@keyframes bbHide{0%,35%,100%{transform:translateX(0)}48%,80%{transform:translateX(calc(var(--dir) * 60%)) rotate(calc(var(--dir) * 8deg))}}
#explore .bb-found .fo-face{animation:none}
#explore .bb-found .fo-in{animation:bbJoy .3s ease-in-out infinite alternate}
#explore .bb-home .fo-in{animation:foBob 1.6s ease-in-out infinite alternate}
#explore .bb-peek{position:absolute;left:50%;bottom:4%;width:42%;transform:translateX(-50%);z-index:3;pointer-events:none;animation:bbPeek 1.8s ease-in-out forwards}
#explore .bb-peek .bb-body{width:100%}
#explore .bb-peek .bb-l{font-size:calc(min(8.5vw,12vh) * 1.1)}
@keyframes bbPeek{0%{transform:translate(-50%,40%) scale(.3);opacity:0}15%,80%{transform:translate(-50%,0) scale(1);opacity:1}100%{transform:translate(-50%,40%) scale(.3);opacity:0}}
#explore .ex-house.bb-no .ex-hin{animation:bbNo .5s}
@keyframes bbNo{25%{transform:rotate(-5deg)}75%{transform:rotate(5deg)}}
#explore .ex-house.bb-glow .ex-hin{filter:drop-shadow(0 0 10px #ffeb3b) drop-shadow(0 0 4px #ffeb3b);animation:bbGlow .8s ease-in-out infinite alternate}
@keyframes bbGlow{to{transform:scale(1.06)}}
#explore .bb-hud{display:flex;align-items:center;gap:4px;padding:2px 10px;border:3px solid #333;border-radius:24px;background:#fff;font-size:min(5vw,24px);line-height:1.2}
#explore .bb-hud b{font-family:"Dash A",Arial Black,sans-serif;font-weight:900}
#explore .bb-hud.on{background:linear-gradient(#fff59d,#ffd54f);animation:qxPulse 1s ease-in-out infinite alternate}
#explore .bb-hud.on b:first-child{font-size:1.3em;-webkit-text-stroke:1.5px #333;paint-order:stroke fill}
#explore .bb-all{position:absolute;inset:0;z-index:990;display:flex;align-items:center;justify-content:center;pointer-events:none}
#explore .bb-allin{font-family:"Dash A",Arial Black,sans-serif;font-weight:900;font-size:clamp(30px,8vw,90px);color:#ffeb3b;-webkit-text-stroke:3px #333;paint-order:stroke fill;animation:bbPop .8s cubic-bezier(.3,1.6,.5,1)}
`;
  document.head.appendChild(css);
})();
