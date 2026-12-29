// DRAW HINTS — ONE way of showing "trace here" in every tracing game, letters and cutting alike (you, 2026-12-29):
//   a green ARROW on the real line: where to start and which way. Where the lines are answers, EVERY one has an arrow, so it
//   never says which is right. A FINGER traces the rest of a line the child has started and left (3.5 s).
//   Never a made-up practice line beside the real ones: children touched that instead.
//   DrawHint.go(x, y, deg, r)                   the arrow, as svg (deg null: a dot)
//   DrawHint.finger(ctx, stage, pts, ms)        the finger, once along pts (px in the stage); returns it
//   DrawHint.teach(ctx, o)                      TRACE!: only when a child taps or scribbles instead (see below)
// THE LINE TO TRACE looks the same in every cutting game (your idea, 2026-12-27): chunky white dashes with a black edge
// that turn yellow as they're traced. (The letter tracing games keep their own colours.)
(function () {
  const CSS = `
  .dh-go { transform-box:fill-box; transform-origin:center; pointer-events:none; animation:dh-go .5s ease-in-out infinite alternate; }
  .dh-off .dh-go { display:none; }
  .dh-finger { position:absolute; left:0; top:0; z-index:18; margin:-4px 0 0 -22px; font-size:56px; line-height:1; pointer-events:none; filter:drop-shadow(0 3px 0 #0006); }
  .dh-teach { position:absolute; inset:0; z-index:19; pointer-events:none; }
  .dh-teach .mv { z-index:1; position:absolute; left:0; top:0; width:0; height:0; }
  .dh-teach .mv i { position:absolute; left:-12px; top:-34px; font-style:normal; font-size:2.8rem; line-height:1; white-space:nowrap; filter:drop-shadow(0 0 3px #fff) drop-shadow(0 0 3px #fff); }
  .dh-teach b { position:absolute; transform:translate(-50%, -50%); padding:1px .5em; background:#ffe95c; color:#111; border:4px solid #111; border-radius:12px; font-size:22px; line-height:1.2; white-space:nowrap; }
  @keyframes dh-go { to { transform:scale(1.25); } }
  @media (prefers-reduced-motion: reduce) { .dh-go { animation:none !important; } }
  `;
  function css() { if (document.getElementById("dh-css")) return; const s = document.createElement("style"); s.id = "dh-css"; s.textContent = CSS; document.head.appendChild(s); }
  const f1 = (v) => Math.round(v * 10) / 10;
  function go(x, y, deg, r) {
    css();
    return `<g transform="translate(${f1(x)} ${f1(y)}) scale(${Math.round(r / 20 * 1000) / 1000})"><g class="dh-go"><circle r="20" fill="#19c25b" stroke="#fff" stroke-width="4"/>${deg === null ? '<circle r="7" fill="#fff" stroke="none"/>'
      : `<path transform="rotate(${f1(deg)})" d="M-9 0H8M1 -8L9 0L1 8" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`}</g></g>`;
  }
  function finger(ctx, stage, pts, ms) {
    css();
    const el = document.createElement("div"), at = ([x, y]) => `translate(${x}px, ${y}px)`;
    el.className = "dh-finger"; el.setAttribute("aria-hidden", "true"); el.textContent = "👆"; el.style.transform = at(pts[0]);
    stage.appendChild(el);
    if (el.animate) el.animate(pts.map((p) => ({ transform: at(p) })), { duration: ms, fill: "forwards" });
    ctx.later(() => el.remove(), ms + 150);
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

  window.DrawHint = { go, finger, teach };
})();
