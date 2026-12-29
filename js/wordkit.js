// WORDKIT: what the newer rhyming and spelling games share (2026-12-25), so each game file is only its own scene.
//   shell(ctx, { css, id, need, misses })  the card, the ★ / ✕ pips and the stage
//   show(k, C) / label(el, o, w, h)        a choice game's card, and an answer fitted into a box
//   tapHint(ctx, parent, size)             "TAP TAP TAP!" on something that needs more taps
//   drag(k, el, { can, start, move, end }) dragging, in stage px; end(x, y, moved): not moved = a tap
//   rub(k, { tool, at, on, … })            rubbing things on the stage
//   slicer(k, ctx, { at, need, cut, … })   slicing things on the stage (a tap shows SLICE!)
//   sliceHint(ctx, stage, blade)           SLICE!: a blade swiping across the thing they tapped
//   beat(ctx, k, S, { deal, reveal, … })  a choice game's rounds: right, wrong, the next card, the tutorial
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
  .wk-trail { position:absolute; width:16px; height:16px; margin:-8px; background:#fff; border-radius:50%; z-index:9; pointer-events:none; animation:wk-trail .28s linear forwards; } @keyframes wk-trail { to { transform:scale(.1); opacity:0; } }
  .wk-rub { position:absolute; display:none; height:0; transform:translateX(-50%); z-index:19; pointer-events:none; }
  .wk-rub .arr { position:absolute; left:0; right:0; top:-26px; height:52px; background:#111; clip-path:polygon(0 50%, 18% 0, 18% 30%, 82% 30%, 82% 0, 100% 50%, 82% 100%, 82% 70%, 18% 70%, 18% 100%); } .wk-rub .arr::after { content:""; position:absolute; inset:7px 9px; background:#ffe95c; clip-path:inherit; }
  .wk-rub .mv { position:absolute; left:50%; top:0; animation:wk-rub .45s ease-in-out infinite alternate; } .wk-rub .mv > div { visibility:visible !important; }
  .wk-rub > b { position:absolute; left:50%; top:30px; transform:translateX(-50%); padding:1px .5em; background:#ffe95c; color:#111; border:4px solid #111; border-radius:12px; font-size:22px; line-height:1.2; white-space:nowrap; }
  .wk-tap { position:absolute; left:0; right:0; z-index:19; text-align:center; pointer-events:none; } .wk-tap i { display:block; font-style:normal; font-size:calc(var(--tz) * .34); line-height:1; animation:wk-tap .16s ease-in infinite alternate; } .wk-tap b { display:inline-block; margin:0 -20%; padding:2px .5em; background:#ffe95c; color:#111; border:4px solid #111; border-radius:12px; font-size:clamp(12px, calc(var(--tz) * .13), 30px); white-space:nowrap; animation:wk-pulse .32s ease-in-out infinite alternate; }
  @keyframes wk-tap { from { transform:translateY(22%); } to { transform:translateY(-6%) scale(.92); } } @keyframes wk-pulse { to { transform:scale(1.1); } }
  @keyframes wk-rub { from { left:24%; } to { left:76%; } }
  .wk-slc { position:absolute; left:0; top:0; width:0; height:0; z-index:19; pointer-events:none; display:none; }
  .wk-slc .cut { position:absolute; left:calc(var(--w) * -.5); top:0; width:var(--w); height:0; transform:rotate(var(--a)); }
  .wk-slc .cut i { position:absolute; left:0; right:0; top:-7px; height:14px; box-sizing:border-box; background:#fff; border:4px solid #111; border-radius:99px; transform-origin:0 50%; animation:wk-slc-l 1.15s linear infinite; }
  .wk-slc .bl { position:absolute; left:100%; top:0; animation:wk-slc-b 1.15s linear infinite; } .wk-slc .bl > div { position:absolute; transform:translate(-50%, -50%) rotate(calc(var(--a) * -1)); font-size:46px; line-height:1; white-space:nowrap; filter:drop-shadow(0 0 3px #fff) drop-shadow(0 0 3px #fff); }
  .wk-slc > b { position:absolute; transform:translate(-50%, -50%); padding:1px .5em; background:#ffe95c; color:#111; border:4px solid #111; border-radius:12px; font-size:22px; line-height:1.2; white-space:nowrap; }
  @keyframes wk-slc-b { 0%, 12% { left:0; opacity:1; } 45%, 72% { left:100%; opacity:1; } 80%, 96% { left:100%; opacity:0; } 97% { left:0; opacity:0; } 100% { left:0; opacity:1; } }
  @keyframes wk-slc-l { 0%, 12% { transform:scaleX(0); opacity:1; } 45%, 58% { transform:scaleX(1); opacity:1; } 72%, 100% { transform:scaleX(1); opacity:0; } }
  @media (prefers-reduced-motion: reduce) { .wk-slc * { animation:none !important; } }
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

  // For the choice games (choiceSteps / choiceRows): the target on the card, and an answer fitted into a w x h box.
  function show(k, C, anim) {
    const t = C.listen ? C.target.text : C.cardText; // (sight words are always shown, not only said)
    k.card.textContent = t;
    k.card.style.fontSize = t.length > 2 ? `${Math.max(22, Math.min(40, 190 / t.length))}px` : "";
    if (anim) k.card.animate([{ scale: 0.4 }, { scale: 1.25, offset: 0.6 }, { scale: 1 }], { duration: 420, easing: "ease-out" });
  }
  // For games where one thing needs tapping again and again: a child stopped, so a finger taps away on it, "TAP TAP TAP!".
  // parent: the thing (positioned), size: its width in px. Remove the returned element at the next tap.
  // (The voice says it at most every 2.5 s, so a slow tapper doesn't hear it after every tap.)
  const tapSaid = new WeakMap();
  function tapHint(ctx, parent, size) {
    css("wk-css", CSS); const d = mk("wk-tap", parent, "<i>👆</i><b>TAP TAP TAP!</b>"); d.style.setProperty("--tz", `${size}px`); if (performance.now() - (tapSaid.get(ctx) || -9999) > 2500) { tapSaid.set(ctx, performance.now()); ctx.say("Tap, tap, tap!"); } return d;
  }
  function label(el, o, w, h) {
    if (el.dataset.t !== o.text) { el.dataset.t = o.text; el.textContent = o.text; }
    el.style.fontSize = `${Math.floor(o.kind === "pic" ? Math.min(w, h) * 0.62 : o.kind === "word" ? Math.min(h * 0.7, w / Math.max(2, o.text.length * 0.74)) : Math.min(w, h) * 0.74)}px`;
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

  // RUBBING, anywhere on the stage (one finger at a time). o: tool (an element that follows the finger), size() (px, one "width"),
  // at(x, y) → the thing there, can(), on(thing, widths, x, y, tapped) as it's rubbed, enter(thing) / leave(thing), tap: what a tap counts for.
  // Returns stop(): lift the finger off (call it when a rub has finished something).
  function rub(k, o) {
    let c = null;
    const show = (x, y) => { o.tool.style.transform = `translate(${x}px, ${y}px)`; };
    const stop = () => { if (c && c.on) o.leave(c.on); c = null; o.tool.style.visibility = "hidden"; };
    k.stage.addEventListener("pointerdown", (e) => {
      e.preventDefault(); if (c || !o.can()) return;
      const p = k.xy(e.clientX, e.clientY); c = { id: e.pointerId, x: p.x, y: p.y, far: 0, on: null };
      try { k.stage.setPointerCapture(e.pointerId); } catch (err) { /* the tutorial's finger isn't a real pointer */ }
      o.tool.style.visibility = "visible"; show(p.x, p.y);
    });
    k.stage.addEventListener("pointermove", (e) => {
      if (!c || e.pointerId !== c.id) return;
      const p = k.xy(e.clientX, e.clientY), d = Math.hypot(p.x - c.x, p.y - c.y), on = o.at(p.x, p.y);
      show(p.x, p.y); c.x = p.x; c.y = p.y; c.far += d;
      if (on !== c.on) { if (c.on) o.leave(c.on); c.on = on; if (on) o.enter(on); }
      if (on && o.can()) o.on(on, Math.min(0.5, d / o.size()), p.x, p.y);
    });
    const up = (e) => {
      if (!c || e.pointerId !== c.id) return;
      const t = c.far < 12 && e.type === "pointerup" ? o.at(c.x, c.y) : null, { x, y } = c;
      if (t && o.can()) { o.on(t, o.tap, x, y, true); if (c) o.leave(t); }
      stop();
    };
    k.stage.addEventListener("pointerup", up); k.stage.addEventListener("pointercancel", up);
    return stop;
  }

  // SLICING (you, 2026-12-26: slice the thing itself, any direction). The finger must travel need(thing) px inside ONE thing; one cut
  // per swipe. at(x, y) → the thing there ({ el }; it gets .touch while the finger's on it), can(), cut(thing, angle), miss(): only a tap
  // (or stopped halfway) on nothing; on a thing it shows SLICE! there: slant (its angle), long(thing) (its length), low(thing) (px down to the word). Works in small steps, because a fast swipe jumps.
  function slicer(k, ctx, o) {
    let c = null; const hint = sliceHint(ctx, k.stage, o.blade || "🔪");
    const touch = (t) => { if (c && c.on !== t) { if (c.on) c.on.el.classList.remove("touch"); c.on = t; c.in = 0; if (t) t.el.classList.add("touch"); } };
    k.stage.addEventListener("pointerdown", (e) => {
      e.preventDefault(); if (c) return; const p = k.xy(e.clientX, e.clientY); c = { id: e.pointerId, x: p.x, y: p.y, far: 0, in: 0, on: null, used: false };
      try { k.stage.setPointerCapture(e.pointerId); } catch (err) { /* the tutorial's finger isn't a real pointer */ }
    });
    k.stage.addEventListener("pointermove", (e) => {
      if (!c || e.pointerId !== c.id) return;
      const p = k.xy(e.clientX, e.clientY), d = Math.hypot(p.x - c.x, p.y - c.y), m = Math.max(1, Math.ceil(d / 6)), x0 = c.x, y0 = c.y; c.far += d; c.x = p.x; c.y = p.y;
      const t = mk("wk-trail", k.stage); t.style.left = `${p.x}px`; t.style.top = `${p.y}px`; ctx.later(() => t.remove(), 280);
      for (let q = 1; q <= m && !c.used && o.can(); q++) {
        const h = o.at(x0 + (p.x - x0) * q / m, y0 + (p.y - y0) * q / m) || null; touch(h); if (!h) continue;
        c.in += d / m; if (c.in >= o.need(h)) { c.used = true; touch(null); hint.hide(); o.cut(h, Math.atan2(p.y - y0, p.x - x0)); }
      }
    });
    const up = (e) => { if (!c || e.pointerId !== c.id) return; const half = !c.used && (c.far < 14 || c.on), t = half ? c.on || o.at(c.x, c.y) : null; touch(null); c = null; if (!half || !o.can()) return;
      if (t) hint.show(() => (o.can() && t.el.isConnected && !t.off ? { x: t.x, y: t.y, low: o.low(t) } : null), o.long(t), o.slant); else o.miss(); };
    k.stage.addEventListener("pointerup", up); k.stage.addEventListener("pointercancel", up);
  }

  // "RUB me" (you, 2026-12-26: some kids only tap): the game's own tool sliding side to side over a big double arrow.
  // show(x, y, w): there, w px wide; hide(). `tool`: the tool's class.
  function rubHint(k, tool, inside = "") {
    const el = mk("wk-rub", k.stage, `<div class="arr"></div><div class="mv"><div class="${tool}">${inside}</div></div>`);
    return { show(x, y, w) { el.style.cssText = `display:block;left:${x}px;top:${y}px;width:${w}px`; }, hide() { el.style.display = "none"; } };
  }

  // The same hint for the older rubbing games, which have their own touch code (your idea, 2026-12-27): it only watches. A tap that
  // isn't a rub shows the tool sliding on that thing, RUB! and "Rub, rub, rub!"; it goes once they really rub.
  // o: { stage, tool (its class), inside (its emoji), spot(x, y) -> { x, y, w } or null }. Call hide() when a thing is finished.
  function rubTeach(ctx, o) {
    css("wk-css", CSS); const h = rubHint(o, o.tool, o.inside), el = o.stage.lastChild; let c = null, said = -9999;
    el.insertAdjacentHTML("beforeend", "<b>RUB!</b>"); if (ctx.demo) return h;
    const xy = (e) => { const r = o.stage.getBoundingClientRect(); return [e.clientX - r.left - o.stage.clientLeft, e.clientY - r.top - o.stage.clientTop]; };
    o.stage.addEventListener("pointerdown", (e) => { const [x, y] = xy(e); if (!c) c = { id: e.pointerId, x, y, far: 0 }; });
    o.stage.addEventListener("pointermove", (e) => { if (!c || e.pointerId !== c.id) return; const [x, y] = xy(e); c.far += Math.hypot(x - c.x, y - c.y); c.x = x; c.y = y; if (c.far > 45) h.hide(); });
    o.stage.addEventListener("pointercancel", (e) => { if (c && e.pointerId === c.id) c = null; });
    o.stage.addEventListener("pointerup", (e) => {
      if (!c || e.pointerId !== c.id) return; const t = c; c = null; if (t.far > 14 || ctx.ended) return;
      const p = o.spot(t.x, t.y); if (!p) return; h.show(p.x, p.y, p.w);
      if (performance.now() - said > 2500) { said = performance.now(); ctx.say("Rub, rub, rub!"); }
    });
    return h;
  }

  // SLICE! (your idea, 2026-12-27), like RUB! and TRACE!: a child only tapped, so the game's own blade swipes across the thing they
  // touched, with SLICE! and a voice, until they really slice. blade: its html. show(at, long, slant): at() → { x, y, low } every frame,
  // as things move (null: gone, so the hint goes too); long: the swipe's length in px; slant: its angle in degrees. hide().
  function sliceHint(ctx, stage, blade) {
    css("wk-css", CSS); const el = mk("wk-slc", stage, `<div class="cut"><i></i><div class="bl"><div>${blade}</div></div></div><b>SLICE!</b>`), b = el.lastChild; let at = null, said = -9999, going = false;
    el.setAttribute("aria-hidden", "true");
    const hide = () => { at = null; el.style.display = "none"; };
    const frame = () => {
      const p = at && !ctx.ended ? at() : null; if (!p) { going = false; hide(); return; }
      const m = b.offsetWidth / 2 + 4; el.style.transform = `translate(${p.x}px, ${p.y}px)`;
      b.style.left = `${Math.max(m, Math.min(stage.clientWidth - m, p.x)) - p.x}px`; b.style.top = `${Math.min(stage.clientHeight - 22, p.y + p.low) - p.y}px`; ctx.raf(frame);
    };
    return { hide, show(where, long, slant = 50) {
      if (ctx.demo) return; at = where; el.style.setProperty("--w", `${long}px`); el.style.setProperty("--a", `${slant}deg`); el.style.display = "none"; void el.offsetWidth; el.style.display = "block"; // (from the start of the swipe)
      if (!going) { going = true; frame(); }
      if (performance.now() - said > 2500) { said = performance.now(); ctx.say("Slice it!"); }
    } };
  }

  // A choice game's rounds (S from choiceSteps), 2026-12-29, so a game is only its scene. o: deal(n): put round n's answers out;
  // reveal(): glow the right one; inMs: how long the new answers take to arrive (taps locked, clock stopped); opened(): taps are on.
  // right(ms, winMs): count it, the next round comes after ms; true = that was the last (the win is called after winMs).
  // wrong(ms, tidy): count the ✕, then tidy() and the same card again after ms, or lose; true = that was the last one.
  function beat(ctx, k, S, o) {
    const b = {
      n: 0, done: false, busy: true,
      free: () => !b.busy && !b.done && !ctx.ended,
      lock() { b.busy = true; ctx.pauseTimer(6000); },
      open() { if (b.done || ctx.ended) return; b.busy = false; ctx.pauseTimer(0); if (o.opened) o.opened(); },
      right(ms, winMs) {
        k.hit(); if (b.n + 1 >= S.length) { b.done = true; k.win(winMs); ctx.say(S[b.n].answer); return true; }
        ctx.later(() => {
          if (b.done || ctx.ended) return; b.n++; o.deal(b.n); show(k, S[b.n], true); [98, 98].forEach((f, i) => ctx.sfx.tone(f, 0.08, "square", 0.1, i * 0.16));
          ctx.say(S[b.n].prompt); ctx.later(b.open, o.inMs || 400);
        }, ms); return false;
      },
      wrong(ms, tidy) {
        const over = k.miss(); if (over) b.done = true;
        ctx.later(() => { if (tidy) tidy(); if (over) { ctx.lose(); b.reveal(); } else if (!ctx.ended) { ctx.say(S[b.n].prompt); b.open(); } }, ms); return over;
      },
      reveal() { b.done = true; o.reveal(); ctx.say(S[b.n].answer); },
      start(layout) { // returns the stopper for the cleanup
        show(k, S[0]); o.deal(0); const stop = k.fit(layout);
        k.card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!b.done) ctx.say(S[b.n].prompt); });
        ctx.onTimeout(b.reveal); ctx.say(S[0].prompt); const wait = ctx.reveal(k.card) || 0;
        if (o.inMs) { ctx.pauseTimer(6000); ctx.later(b.open, wait + o.inMs); } else b.busy = false;
        return () => { b.done = true; stop(); };
      },
      teach(step) { // step(f): the finger does this round
        ctx.tutorial(S.map((s) => s.target), async (f) => {
          await f.point(k.card, 800);
          for (let r = 0; r < S.length && !b.done; r++) { await f.until(() => b.free() && b.n === r, 8000); await step(f); await f.until(() => k.hits > r, 4000); await f.step(); }
        });
      },
    };
    return b;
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
  // Real words, to keep out of the wrong answers (js/wordkit.js knows the game's own lists and these; not a whole dictionary).
  const MORE = "that chat what flat spat brat than then when them scan plan clan span swan slap clap trap snap wrap flap snag flag brag drag stag slam gram cram tram clam bran fled shed sled open spin skin chin thin twin spit quit slit twit knit grid skid slid flip slip clip trip chip ship whip drip skip twig swig brig stop chop shop drop crop flop slot spot shot plot knot trot clog frog flog blog smog spun stun shut glut slug plug drug chug snug club stub grub scum drum plum glum scud stud spud pant cart mart part band land hand sand camp lamp damp ramp want pink wink link sink wind find mint hint lint tint fist list mist bent sent tent went dent rent melt felt belt pelt lend send bend mend tend cold hold gold bold fold told host post most lost cost bust dust just must rust hung sung rung bunk dunk hunk junk sunk bump dump hump jump lump pump farm harm warm bark dark mark park barn cork fork form dorm bush push rush hush mush such much rich wish dish fish with bath path math moth both king ring sing wing sang rang bang hang fang song long gong tank bank sank rank thank mask task cast fast last past vast mast colt bolt half calf hall ball call tall wall fall mall bell sell tell well yell fell bill fill hill kill mill pill till will doll roll full pull bull dull mass pass boss loss moss toss miss kiss less mess loft soft lift gift sift left theft raft daft fact pact duct duck luck suck tuck buck back pack sack rack tack lack neck deck peck pick kick lick sick tick wick rock sock lock dock mock window grain brain drain strain chair hair stair scar start stark cart card yard bone boat coat moat float bloat crown brown frown clown town gown down owl howl fowl growl beef been seed feed need weed seek seem bees teen free bat bad bag bin bit bet beg bid bog bun bus cot cob cop con cub cud cur dab dam den did dim din dip doc doe don dot dub dud due fab fad fan far fat fee fen few fib fig fin fir fit fob foe fog fop fox fry gab gap gel gig gin god got gum gun gut had hag ham has hat hem hen her hid him hip his hit hob hod hop hot how hub hue hug hum hut jab jam jar jaw jet jig job jot joy jug jut keg kin lad lag lap law lax lay led leg let lid lip lit lob log lop lot low mat may men met mix mob mop mud mug nab nag nap net nib nip nit nod nor not now nun nut pad pal pan par pat paw pay peg pen pep per pet pie pig pin pit ply pod pop pot pro pry pub pug pun pup pus put rag ram ran rat raw ray red rib rid rig rim rip rob rod rot row rub rug rum run rut sad sag sap sat saw say set sew shy sin sip sir sit six ski sky sly sob sod son soy spa spy sty sub sum sun tab tad tag tan tap tar tax tea ten tie tin tip toe tom ton top tot tow toy try tub tug van vat vet vow wag war was wax way web wed wet wig win wit woe won wow yak yam yap yes yet zap zen zip zoo dug den pea peak pear bear beer deer dear fear gear hear near rear tear wear year boot foot hoot root soot room loom zoom noon soon tool cool fool pool wool food hood wood good book hook cook took look shoe tail sail mail nail rail pail hail jail bail wail main pain gain vain maid paid laid said load road toad goal foal coal soak".split(" ");
  let known = null;
  const spell = {
    real(w) { known = known || new Set([...MORE, ...window.WORD_LISTS.flatMap((l) => l.items.map((i) => i.text.toLowerCase()))]); return known.has(w.toLowerCase()); },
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
  window.WordKit = { shell, show, label, tapHint, drag, rub, rubHint, rubTeach, slicer, sliceHint, beat, sayInTurn, spell, mk, EYES };
})();
