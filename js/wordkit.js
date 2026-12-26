// WORDKIT: what the newer rhyming and spelling games share (2026-12-25), so each game file is only its own scene.
//   shell(ctx, { css, id, need, misses })  the card, the ★ / ✕ pips and the stage
//   drag(k, el, { can, start, move, end }) dragging, in stage px; end(x, y, moved): not moved = a tap
//   sayInTurn(ctx, list, opts)             things say their words one after the other while the clock waits
//   spell.*                                picking a word to spell, its boxes, and wrong letters
(function () {
  const CSS = `
  .wk { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding:4px 0 6px; }
  .wk-top { flex:none; display:flex; align-items:center; gap:12px; min-height:66px; }
  .wk-card { display:flex; align-items:center; gap:10px; padding:4px 14px; background:#fff; color:#111; border:5px solid #111; border-radius:14px; box-shadow:0 5px 0 #111; font:inherit; font-size:38px; line-height:1.25; cursor:pointer; white-space:nowrap; touch-action:manipulation; }
  .wk-pips { display:flex; flex-direction:column; gap:4px; }
  .wk-row { display:flex; gap:5px; }
  .wk-pip { width:22px; height:22px; box-sizing:border-box; border:3px solid #111; border-radius:50%; background:#fff; color:#111; font-size:12px; line-height:1; display:flex; align-items:center; justify-content:center; }
  .wk-pip.on { background:#ffe95c; } .wk-pip.on::after { content:"★"; }
  .wk-pip.x { background:#444; } .wk-pip.x::after { content:"✕"; color:#fff; font-weight:900; }
  .wk-stage { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; box-sizing:border-box; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111; touch-action:none; }
  .wk-slots { display:flex; gap:5px; }
  .wk-slot { width:42px; height:48px; box-sizing:border-box; border:4px dashed #999; border-radius:8px; display:flex; align-items:center; justify-content:center; font-size:34px; line-height:1; color:#bbb; }
  .wk-slot.now { border-color:#ff9a1f; background:#fff3c4; animation:wk-now .6s ease-in-out infinite alternate; }
  .wk-slot.on { border:4px solid #111; background:#d8ffe2; color:#111; }
  .wk-eye { position:absolute; box-sizing:border-box; aspect-ratio:1; background:#fff; border:4px solid #111; border-radius:50%; }
  .wk-eye i { position:absolute; left:26%; top:28%; width:48%; aspect-ratio:1; background:#111; border-radius:50%; animation:wk-look 1.4s ease-in-out infinite; }
  .wk-word { position:absolute; left:50%; top:20%; z-index:30; font-size:clamp(2rem, 8vw, 3.4rem); color:#ffe95c; -webkit-text-stroke:2px #111; paint-order:stroke fill; text-shadow:0 4px 0 #111; white-space:nowrap; pointer-events:none; animation:wk-word 1.1s ease-out forwards; }
  .wk-word.bad { color:#ff8a8a; }
  .wk-lab { padding:0 10px; background:#fff; color:#111; border:4px solid #111; border-radius:12px; line-height:1.2; white-space:nowrap; }
  .wk-lab b, .wk-card b { color:#e8173c; font-weight:inherit; }
  .wk-me { position:absolute; pointer-events:none; }
  @media (max-width:480px) { .wk-top { padding-left:42px; gap:8px; } .wk-card { font-size:30px; padding:4px 8px; gap:6px; } .wk-slot { width:34px; height:42px; font-size:28px; } }
  @keyframes wk-now { to { transform:scale(1.08); } }
  @keyframes wk-look { 0%, 100% { transform:translate(-18%, 0); } 50% { transform:translate(18%, -12%); } }
  @keyframes wk-word { from { transform:translate(-50%, -50%) scale(.4) rotate(-6deg); } 25% { transform:translate(-50%, -50%) scale(1.12) rotate(-6deg); opacity:1; } 80% { opacity:1; } to { transform:translate(-50%, -90%) rotate(-6deg); opacity:0; } }
  @media (prefers-reduced-motion: reduce) { .wk * { animation:none !important; } .wk-word { transform:translate(-50%, -50%); } }
  `;
  function css(id, text) {
    if (document.getElementById(id)) return;
    const s = document.createElement("style"); s.id = id; s.textContent = text; document.head.appendChild(s);
  }
  const EYES = '<div class="wk-eye l"><i></i></div><div class="wk-eye r"><i></i></div>';
  const mk = (cls, parent, html = "") => { const d = document.createElement("div"); d.className = cls; d.innerHTML = html; if (parent) parent.appendChild(d); return d; };

  function shell(ctx, o) {
    css("wk-css", CSS); css(`${o.id}-css`, o.css);
    const wrap = mk(`wk ${o.id}`, null), pip = '<span class="wk-pip"></span>';
    wrap.innerHTML = `<div class="wk-top"><button class="wk-card"></button><div class="wk-pips"><div class="wk-row h">${pip.repeat(o.need > 1 ? o.need : 0)}</div><div class="wk-row m">${pip.repeat(o.misses)}</div></div></div><div class="wk-stage"></div>`;
    ctx.root.appendChild(wrap);
    const card = wrap.querySelector(".wk-card"), stage = wrap.querySelector(".wk-stage");
    const k = {
      wrap, card, stage, hits: 0, misses: 0, W: 0, H: 0,
      hit() { const p = wrap.querySelector(".h").children[k.hits++]; if (p) p.classList.add("on"); return k.hits; },
      miss() { const p = wrap.querySelector(".m").children[k.misses++]; if (p) p.classList.add("x"); return k.misses >= o.misses; }, // true: that was the last one
      word(text, bad) { const e = mk("wk-word" + (bad ? " bad" : ""), stage); e.textContent = text; ctx.later(() => e.remove(), 1100); },
      party(n = 90) { ctx.confetti(stage, k.W / 2, k.H * 0.4, { count: n }); },
      xy(cx, cy) { const g = stage.getBoundingClientRect(); return { x: cx - g.left - stage.clientLeft, y: cy - g.top - stage.clientTop }; },
      at(el) { const r = el.getBoundingClientRect(); return k.xy(r.left + r.width / 2, r.top + r.height / 2); },
      vars(v) { for (const key in v) stage.style.setProperty(key, `${v[key]}px`); },
      fit(layout) { // layout now and whenever the stage changes size; returns the stopper
        const go = () => { k.W = stage.clientWidth; k.H = stage.clientHeight; if (k.W && k.H) layout(); };
        go(); const ro = new ResizeObserver(go); ro.observe(stage); return () => ro.disconnect();
      },
      // Say something while the clock waits for the voice to finish (4.5 s at most: some browsers never say it's over).
      // Taps can stay open: if one starts an animation (busy() is true), that has the clock now.
      hold: 0,
      sayHold(text, busy) {
        const id = ++k.hold, t0 = performance.now();
        ctx.say(text); ctx.pauseTimer(5000);
        const check = () => {
          if (id !== k.hold || ctx.ended || busy()) return;
          const t = performance.now() - t0;
          if ((t > 400 && !window.Core.isSpeaking()) || t > 4500) ctx.pauseTimer(0); else ctx.later(check, 80);
        };
        ctx.later(check, 400);
      },
      // The ending plays with the clock stopped, and only then is the win called.
      win(ms) { ctx.freezeTimer(); ctx.later(() => ctx.win(), ms); },
    };
    return k;
  }

  function drag(k, el, o) {
    let d = null;
    el.style.touchAction = "none";
    el.addEventListener("pointerdown", (e) => {
      e.preventDefault(); e.stopPropagation();
      if (d || !o.can()) return;
      d = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* the tutorial's finger isn't a real pointer */ }
      if (o.start) o.start();
    });
    el.addEventListener("pointermove", (e) => {
      if (!d || e.pointerId !== d.id) return;
      if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) d.moved = true;
      if (d.moved && o.move) { const p = k.xy(e.clientX, e.clientY); o.move(p.x, p.y); }
    });
    const up = (e) => {
      if (!d || e.pointerId !== d.id) return;
      const moved = d.moved, p = k.xy(e.clientX, e.clientY); d = null;
      if (e.type === "pointercancel") { if (o.cancel) o.cancel(); } else o.end(p.x, p.y, moved);
    };
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  }

  // list: [{ el, say }]. Each gets .hey while it speaks. ok(): still wanted? Calls then() at the end. Returns the ms.
  function sayInTurn(ctx, list, { wait = 0, gap = 950, ok = () => true, then }) {
    const total = wait + gap * list.length, quiet = () => list.forEach((x) => x.el.classList.remove("hey"));
    ctx.pauseTimer(total);
    list.forEach((x, i) => ctx.later(() => { if (!ok()) return; quiet(); x.el.classList.add("hey"); ctx.sfx.tone(440 + i * 60, 0.08, "triangle", 0.06); ctx.say(x.say); }, wait + gap * i));
    ctx.later(() => { if (!ok()) return; quiet(); then(); }, total);
    return total;
  }

  const LOOK = { b: "dph", d: "bpq", p: "qbd", m: "nw", n: "mhu", u: "nv", w: "mv", a: "oe", o: "ace", e: "ac", c: "oe", h: "nb", t: "fl", f: "t", i: "lj", l: "it", g: "qj", s: "z", r: "n", j: "ig" };
  const ABC = "abcdefghijklmnoprstuvwyz".split("");
  const RUDE = "anal anus arse ass bitch bich boob cock cok coon crap cum cunt cun dic dik dyke fag fuc fuk gay gook homo hoe jap kkk knob nazi nig paki phuk piss pis poof porn prick rape sex shag shit sht slag slut spic tit twat wank whor wog".split(" ");
  const spell = {
    sayLetter: (l) => ({ a: "Ay", e: "Ee" }[l.toLowerCase()] || l.toUpperCase()),
    // n words to spell from the round's items: with a picture (sight words don't need one), up to `max` letters
    items(ctx, n, max = 4) {
      const hfw = ctx.list.type === "hfw", ok = (it, m) => new RegExp(`^[a-z]{2,${m}}$`, "i").test(it.text) && (hfw || it.emoji);
      const fit = ctx.items.filter((it) => ok(it, max));
      return (fit.length >= n ? fit : ctx.items.filter((it) => ok(it, 8))).slice(0, n);
    },
    // letters that aren't in `not`; look-alikes of `like` first when `hard`
    wrong(ctx, like, not, n, hard) {
      const bad = new Set(not.map((l) => l.toLowerCase())), up = like !== like.toLowerCase();
      const first = hard ? ctx.shuffle((LOOK[like.toLowerCase()] || "").split("")) : [];
      return [...new Set([...first, ...ctx.shuffle(ABC.slice())])].filter((l) => ABC.includes(l) && !bad.has(l)).slice(0, n).map((l) => (up ? l.toUpperCase() : l));
    },
    // Would these letters in a row have a rude word in them that `word` itself doesn't? (S + hit…) For games that make strings of letters.
    rude(text, word = "") {
      return RUDE.some((r) => text.toLowerCase().includes(r) && !word.toLowerCase().includes(r));
    },
    // The card: the picture and an empty box per letter (sight words: the word itself, faintly). Returns the boxes.
    boxes(card, item, hfw) {
      card.innerHTML = "";
      if (item.emoji) { const p = document.createElement("span"); p.textContent = item.emoji; card.appendChild(p); }
      const row = mk("wk-slots", card);
      return item.text.split("").map((l, i) => { const s = mk("wk-slot" + (i ? "" : " now"), row); if (hfw || !item.emoji) s.textContent = l; return s; });
    },
    fill(slots, i, l) { slots[i].textContent = l; slots[i].classList.remove("now"); slots[i].classList.add("on"); if (slots[i + 1]) slots[i + 1].classList.add("now"); },
    show(slots, text) { slots.forEach((s, i) => { s.textContent = text[i]; s.classList.remove("now"); s.classList.add("on"); }); },
  };
  window.WordKit = { shell, drag, sayInTurn, spell, mk, EYES };
})();
