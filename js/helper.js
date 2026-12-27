// DRAW HINTS — a little "this is how you play" animation at the start of the drawing games (the teacher: the 5-year-olds
// didn't get that you draw). A finger circles a dashed ring (the Carve It Out cutting games) or zig-zags along a dashed
// line (the tracing games) for a few seconds, then fades. It never takes touches, so it can't get in the way.
//   DrawHint.circle(ctx, parent, x, y, size?)   a ring centred on x, y (px inside `parent`, a positioned box)
//   DrawHint.zigzag(ctx, parent)                a zig-zag across the bottom of `parent`
//   DrawHint.line(ctx, parent)                  the same, but a straight line (Party Cake)
//   DrawHint.teach(ctx, o)                      TRACE!: only when a child taps or scribbles instead (see below)
// THE LINE TO TRACE looks the same in every cutting game (your idea, 2026-12-27): chunky white dashes with a black edge
// that turn yellow as they're traced: DrawHint.LINE / DrawHint.DONE. (The letter tracing games keep their own colours.)
(function () {
  const LINE = "#fff", DONE = "#ffd400";
  const CSS = `
  .dh { position:absolute; z-index:30; pointer-events:none; transition:opacity .4s; }
  .dh.out { opacity:0; }
  .dh-ring { border-radius:50%; background:rgba(70,80,110,.55); box-sizing:border-box; }
  .dh-ring svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
  .dh-ring i { position:absolute; inset:0; animation:dh-spin 1.2s linear infinite; }
  .dh-ring b, .dh-zz b { position:absolute; font-style:normal; font-size:2.4rem; line-height:1; }
  .dh-ring b { left:50%; top:0; transform:translate(-30%, -10%) rotate(-20deg); }
  .dh-zz { left:18%; right:18%; bottom:2%; height:15%; min-height:56px; border-radius:16px; background:rgba(70,80,110,.55); }
  .dh-zz svg { position:absolute; inset:0; width:100%; height:100%; }
  .dh-zz b { left:0; top:0; transform:translate(-30%, -10%) rotate(-20deg); }
  .dh-teach { position:absolute; inset:0; z-index:19; pointer-events:none; }
  .dh-teach .mv { z-index:1; position:absolute; left:0; top:0; width:0; height:0; }
  .dh-teach .mv i { position:absolute; left:-12px; top:-34px; font-style:normal; font-size:2.8rem; line-height:1; white-space:nowrap; filter:drop-shadow(0 0 3px #fff) drop-shadow(0 0 3px #fff); }
  .dh-teach b { position:absolute; transform:translate(-50%, -50%); padding:1px .5em; background:#ffe95c; color:#111; border:4px solid #111; border-radius:12px; font-size:22px; line-height:1.2; white-space:nowrap; }
  @keyframes dh-spin { to { transform:rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) { .dh-ring i { animation:none !important; } }
  `;
  function css() { if (document.getElementById("dh-css")) return; const s = document.createElement("style"); s.id = "dh-css"; s.textContent = CSS; document.head.appendChild(s); }
  function life(ctx, el, ms) { ctx.later(() => el.classList.add("out"), ms); ctx.later(() => el.remove(), ms + 500); }

  function circle(ctx, parent, x, y, size = 80) {
    if (ctx.demo) return null; // (the tutorial's ghost finger does the showing)
    css();
    const el = document.createElement("div");
    el.className = "dh dh-ring"; el.setAttribute("aria-hidden", "true");
    el.style.cssText = `width:${size}px; height:${size}px; left:${x - size / 2}px; top:${y - size / 2}px;`;
    const c = (col, w, d) => `<circle cx="50" cy="50" r="46" fill="none" stroke="${col}" stroke-width="${w}" stroke-dasharray="${d}"/>`; // (12 dashes)
    el.innerHTML = `<svg viewBox="0 0 100 100">${c("#111", 11, "17 7.08")}<g transform="rotate(2.5 50 50)">${c(LINE, 6, "13 11.08")}</g></svg><i><b>👆</b></i>`;
    parent.appendChild(el);
    life(ctx, el, 3600);
    return el;
  }

  const zigzag = (ctx, parent) => along(ctx, parent, [[8, 80], [24, 20], [40, 80], [56, 20], [72, 80], [88, 20], [96, 50]]);
  const line = (ctx, parent) => { const el = along(ctx, parent, [[8, 50], [92, 50]]); if (el) { el.style.top = "1%"; el.style.bottom = "auto"; el.style.height = "11%"; } return el; };
  function along(ctx, parent, pts) {
    if (ctx.demo) return null;
    css();
    const el = document.createElement("div");
    el.className = "dh dh-zz"; el.setAttribute("aria-hidden", "true");
    const pl = (col, w, d, o) => `<polyline points="${pts.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${col}" stroke-width="${w}" stroke-dasharray="${d}" stroke-dashoffset="${o}" vector-effect="non-scaling-stroke"/>`;
    el.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${pl("#111", 12, "20 10", 0)}${pl(LINE, 7, "15 15", -2.5)}</svg><b>👆</b>`;
    parent.appendChild(el);
    const f = el.querySelector("b");
    if (f.animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // (the finger's offsets are fractions of the box, so it follows the line at any size)
      requestAnimationFrame(() => {
        const w = el.clientWidth, h = el.clientHeight;
        f.animate(pts.map((p, k) => ({ left: `${p[0] / 100 * w}px`, top: `${p[1] / 100 * h}px`, offset: k / (pts.length - 1) })), { duration: 1300, iterations: 3, easing: "linear" });
      });
    }
    life(ctx, el, 4000);
    return el;
  }

  // TRACE! (your idea, 2026-12-27), like WordKit.rubTeach: it only watches. A tap, or a scribble that traces nothing, shows the
  // game's own tool sliding along the line they touched (never the right answer's), TRACE! and a voice. It goes once they trace.
  // o: { stage, tool (its html, tip at the finger), count() -> how much is traced so far,
  //      spot(x, y) -> { pts: [[x, y], …], x, y (where TRACE! goes), ms } or null }. Call hide() when a thing is finished.
  function teach(ctx, o) {
    let el = null, c = null, said = -9999;
    const hide = () => { if (el) el.remove(); el = null; };
    if (ctx.demo) return { hide };
    css();
    const xy = (e) => { const r = o.stage.getBoundingClientRect(); return [e.clientX - r.left - o.stage.clientLeft, e.clientY - r.top - o.stage.clientTop]; };
    function show(p) {
      hide();
      el = document.createElement("div"); el.className = "dh-teach"; el.setAttribute("aria-hidden", "true");
      el.innerHTML = `<div class="mv"><i>${o.tool}</i></div><b>TRACE!</b>`;
      o.stage.appendChild(el);
      const b = el.lastChild, mv = el.firstChild, m = b.offsetWidth / 2 + 4, at = ([x, y]) => `translate(${x}px, ${y}px)`;
      b.style.left = `${Math.max(m, Math.min(o.stage.clientWidth - m, p.x))}px`; b.style.top = `${Math.max(22, Math.min(o.stage.clientHeight - 22, p.y))}px`;
      mv.style.transform = at(p.pts[0]);
      if (mv.animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) mv.animate(p.pts.map((q) => ({ transform: at(q) })), { duration: p.ms || 1600, iterations: Infinity });
    }
    // (listening on the way down, so count() is read before the game's own code traces anything)
    o.stage.addEventListener("pointerdown", (e) => { const [x, y] = xy(e); if (!c) c = { id: e.pointerId, x, y, x0: x, y0: y, far: 0, n: o.count() }; }, true);
    o.stage.addEventListener("pointermove", (e) => { if (!c || e.pointerId !== c.id) return; const [x, y] = xy(e); c.far += Math.hypot(x - c.x, y - c.y); c.x = x; c.y = y; if (c.far > 45 && o.count() > c.n + 1) hide(); });
    o.stage.addEventListener("pointercancel", (e) => { if (c && e.pointerId === c.id) c = null; });
    o.stage.addEventListener("pointerup", (e) => {
      if (!c || e.pointerId !== c.id) return; const t = c; c = null;
      if (ctx.ended || (t.far > 45 && o.count() !== t.n)) return;
      const p = o.spot(t.x0, t.y0); if (!p) return; show(p);
      if (performance.now() - said > 2500) { said = performance.now(); ctx.say("Trace the line!"); }
    });
    return { hide };
  }

  window.DrawHint = { circle, zigzag, line, teach, LINE, DONE };
})();
