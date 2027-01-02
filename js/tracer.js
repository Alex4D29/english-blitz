// TRACER (2026-12-27): the shared engine for the letter tracing games (Yeti Haircut, Sleeping Giant, Choo-Choo Letters,
// Firework Fuse, Cake Squirt, Pumpkin Carver). ONE giant letter at a time, 3 a game; whatever the finger does is silly, and
// every letter gets a payoff (the clock waits for it). A green arrow shows where to start and which way, but any way round
// counts: the only way to lose is the clock. A child who stops sees a finger trace the next line.
//   Tracer.start(ctx, id, css, (a) => skin, opts)
//   opts: use(item) → can it be asked for? · first(item) → these letters come first (not with MY WORDS on) · size: "big" | "little" (always that
//   one) · eg: the letters the opening example may use.   skin.card(p, label, watching) → html: a card that doesn't give the answer away.
//   skin.hear(p): the card was tapped. skin.name(p): what's said when it's right. skin.check(strokes, p) → like Scribble.check (key: the
//   letter it turned out to be, when either size will do).
//   "part" (a line is missing: an A with no bar) → the drawing stays and only the missing line gets dots. skin.asks(big, name, letter, i) the
//   new letter, skin.helps("part" | "dots") when the dots come. skin.intro(): what happens after the opening example's drawing, returns ms.
// OWN PICKS (Word Doctor): opts.picks(n) → [{ it, key, name, sound, … }] instead of letters from the list; opts.example(picks) → one for the opening example.
// TWO LETTERS (2027-01-01, your idea: "2 options to trace, and you have to trace the correct one"; Snake Charmer): opts.two(pick) → the wrong
//   letter's key. The two stand side by side, both dotted, both with a green arrow. A third of a letter traced = that's your choice (a stray
//   touch is free). The right one: skin.lock(side), the other one goes. The wrong one: skin.bad(key, side), returns ms, then it goes and the right
//   one is left to trace. Never a loss. Until a choice is made the finger shows the start of BOTH. a.slot(side) where a letter stands (0 left,
//   1 right; px), a.lines(side) its lines, a.cur.side the right one's side.
// a (the kit): ctx, k (WordKit's shell), host (a full-stage layer that holds the letter; put the thing you draw on in it, and
//   animate it to move both), face(parent, cls), bit({...}) a flying crumb, word(text, x, y, bad), anim(ms, fn, end), route()
//   (the strokes in stage px, in writing order), box (the letter's middle and size in px), draw(), cur (the letter now)
// skin: layout(W, H) → { x, y, w, h } where the letter goes · w: the line's width (letter units: the box is 100) ·
//   layers(): the painted line, a list of { c, w, dash, off, butt, o } · guide: [wide colour, dash colour] · tool: html, its tip at 0,0 ·
//   paint(x, y, progress): as the line grows · next(n): the next one arrives, returns ms · done(n, last): the payoff, returns ms · timeout()
// ROUNDS (2027-01-01, you: "between rounds transitions needs to be clearer"): opts.rounds → each new target's card is shown big in the middle, then
//   flies up into place, like the other games (ctx.showAgain). A pick with i > 0 is the same word's next letter: no zoom. skin.big(p) → what
//   the big card shows, if not the usual card. skin.late: skin.next waits for the zoom (a timed look at the letter); skin.clear() tidies up first.
// FREEHAND (skin.free): no dots at first, the child draws the letter alone. js/scribble.js looks at it each time the finger lifts:
//   good enough → done; can't tell (or nothing drawn for a while) → the drawing fades and the dots appear, then it's a tracing game;
//   SURE it's another letter → skin.wrong(that letter), returns ms, then the dots. Never a loss. a.drawing(): the finished lines in px.
(function () {
  const GOAL = 3, STEP = 5, DONE = 0.86, CHOICE = 0.34, APART = 62; // (CHOICE: how much of a letter counts as choosing it; APART: two letters, from the middle)
  const CSS = `
  .trc .wk-card { font-size:46px; min-width:76px; justify-content:center; line-height:1.1; }
  .trc-host, .trc-svg { position:absolute; inset:0; width:100%; height:100%; } .trc-host { z-index:2; } .trc-svg { overflow:visible; z-index:4; pointer-events:none; }
  .trc-svg path { fill:none; stroke-linejoin:round; }
  .trc-tool { position:absolute; left:0; top:0; width:0; height:0; z-index:12; visibility:hidden; pointer-events:none; font-size:56px; line-height:1; }
  .trc-ghost { position:absolute; left:0; top:0; z-index:13; margin:-4px 0 0 -22px; font-size:56px; line-height:1; pointer-events:none; filter:drop-shadow(0 3px 0 #0006); }
  .trc-bit { position:absolute; left:0; top:0; z-index:8; pointer-events:none; }
  .trc-face { position:absolute; left:0; top:0; width:var(--fw); height:calc(var(--fw) * .66); margin:calc(var(--fw) * -.33) 0 0 calc(var(--fw) * -.5); z-index:3; pointer-events:none; }
  .trc-face .wk-eye.l { left:7%; top:4%; width:39%; } .trc-face .wk-eye.r { right:5%; top:0; width:44%; }
  .trc-face .mo { position:absolute; left:26%; top:70%; width:48%; height:30%; box-sizing:border-box; overflow:hidden; background:#5a1020; border:4px solid #111; border-radius:12% 12% 50% 50%; transition:all .15s; } .trc-face .mo::after { content:""; position:absolute; left:20%; right:20%; bottom:-20%; height:60%; background:#ff7d95; border-radius:50%; }
  .trc-face.scream .mo { left:27%; width:46%; top:64%; height:72%; border-radius:50%; } .trc-face.scream .wk-eye { transform:scale(1.18); } .trc-face.scream .wk-eye i { transform:scale(.5); animation:none; }
  .trc-face.sleep .wk-eye, .trc-face.happy .wk-eye { background:none; border-color:transparent transparent #111; border-width:6px; } .trc-face.happy .wk-eye { border-color:#111 transparent transparent; transform:translateY(18%); } .trc-face.sleep .wk-eye { transform:translateY(-14%); } .trc-face:is(.sleep, .happy) .wk-eye i { display:none; }
  .trc-face.angry .wk-eye::before { content:""; position:absolute; left:-18%; top:-14%; width:136%; height:30%; background:#111; border-radius:6px; transform:rotate(18deg); } .trc-face.angry .wk-eye.r::before { transform:rotate(-18deg); }
  .trc-say { position:absolute; z-index:30; transform:translate(-50%, -50%); pointer-events:none; white-space:nowrap; font-size:clamp(1.7rem, 7vw, 3.6rem); color:#ffe95c; -webkit-text-stroke:3px #111; paint-order:stroke fill; text-shadow:0 5px 0 #111; animation:trc-say 1.2s ease-out forwards; } .trc-say.bad { color:#ff8a8a; }
  .trc-wipe { position:absolute; right:10px; top:10px; z-index:15; width:64px; height:64px; border:4px solid #111; border-radius:50%; background:#fff; box-shadow:0 4px 0 #111; font-size:32px; line-height:1; padding:0; touch-action:manipulation; } .trc-wipe[hidden] { display:none; }
  .trc .wk-card { display:flex; flex-direction:column; gap:0; padding:3px 14px 4px; } .trc .wk-card small { font-size:15px; line-height:1; color:#e8173c; letter-spacing:.5px; } .trc .wk-card.watch small { color:#1e6bff; }
  .trc-help { animation:trc-help .9s ease-out; }
  @keyframes trc-help { from { opacity:0; } }
  @keyframes trc-say { from { transform:translate(-50%, -50%) scale(.3) rotate(-6deg); } 20% { transform:translate(-50%, -50%) scale(1.15) rotate(-6deg); opacity:1; } 80% { opacity:1; } to { transform:translate(-50%, -80%) rotate(-6deg); opacity:0; } }
  `;
  // A stroke's dots: every corner of the drawing, and enough points between them.
  function dotsOf(st) {
    const out = [st[0]];
    for (let i = 1; i < st.length; i++) {
      const [x0, y0] = st[i - 1], [x1, y1] = st[i], d = Math.hypot(x1 - x0, y1 - y0); if (d < 0.5) continue;
      const n = Math.ceil(d / STEP); for (let j = 1; j <= n; j++) out.push([x0 + (x1 - x0) * j / n, y0 + (y1 - y0) * j / n]);
    }
    return out;
  }
  const f1 = (v) => Math.round(v * 10) / 10;
  const line = (pts) => (pts.length === 1 ? `M${f1(pts[0][0])} ${f1(pts[0][1])}h.1` : "M" + pts.map((p) => `${f1(p[0])} ${f1(p[1])}`).join("L"));
  // The same line, d px to one side (a railway's two rails)
  const aside = (pts, d) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [p[0] - dy / l * d, p[1] + dx / l * d]; });

  function start(ctx, id, css, make, opts = {}) {
    const { mk, shell, EYES } = window.WordKit, LET = window.Core.letterShapes, speed = ctx.speed || 1;
    if (!document.getElementById("trc-css")) { const s = document.createElement("style"); s.id = "trc-css"; s.textContent = CSS; document.head.appendChild(s); }
    const picks = [];
    const pool = opts.use ? ctx.items.filter(opts.use) : ctx.items, order = opts.first && !window.Core.focus ? [...pool.filter(opts.first), ...pool.filter((it) => !opts.first(it))] : pool;
    if (opts.picks) picks.push(...opts.picks(GOAL)); else for (const it of order) {
      const t = String(it.text), up = t.toUpperCase(); if (picks.length >= GOAL) break;
      if (!LET[up] || picks.some((p) => p.key.toUpperCase() === up)) continue;
      picks.push({ it, key: (opts.size ? opts.size === "little" : t === t.toLowerCase() || Math.random() < 0.5) ? t.toLowerCase() : up, name: it.say || up });
    }
    if (!picks.length) throw new Error("no traceable letter in list");
    if (!opts.picks) picks.forEach((p) => { p.big = p.key !== p.key.toLowerCase(); p.name = `${p.big ? "Big" : "little"} ${p.sound = p.name}`; });
    const k = shell(ctx, { id, css, need: picks.length, misses: 0 }); k.wrap.classList.add("trc");
    const host = mk("trc-host", k.stage);
    let own = [], look = 0, shown = 0, n = -1, busy = true, over = false, paid = 0, bits = 0, c = null, idle = performance.now(), ghost = null, open = null;
    const a = {
      ctx, k, host, mk, speed, cur: null, box: { x: 0, y: 0, w: 0, h: 0, s: 1 }, total: picks.length,
      face(parent, cls = "") { return mk(`trc-face ${cls}`, parent, `${EYES}<div class="mo"></div>`); },
      word(text, x, y, bad) { const e = mk("trc-say" + (bad ? " bad" : ""), k.stage); e.textContent = text; const m = Math.min(k.W / 2, text.length * 17 + 20); e.style.left = `${Math.max(m, Math.min(k.W - m, x))}px`; e.style.top = `${Math.max(34, Math.min(k.H - 30, y))}px`; ctx.later(() => e.remove(), 1200); },
      // A crumb that flies off in an arc: x, y, size, css (its look), text, dx, dy (up is minus), fall, ms
      bit(o) {
        if (bits > 60) return; bits++;
        const e = mk("trc-bit", o.parent || k.stage), r = (Math.random() - 0.5) * 900, z = o.size || 14; if (o.text) { e.textContent = o.text; e.style.cssText = `font-size:${z}px;line-height:1;`; } else e.style.cssText = `width:${z}px;height:${z * (o.tall || 1)}px;${o.css || ""}`;
        const at = (dx, dy, rot, s) => `translate(${o.x + dx - z / 2}px, ${o.y + dy - z / 2}px) rotate(${rot}deg) scale(${s})`;
        e.animate([{ transform: at(0, 0, 0, 1) }, { transform: at(o.dx * 0.6, o.dy, r * 0.5, 1.1), offset: 0.4, easing: "ease-in" }, { transform: at(o.dx, o.dy + (o.fall || 160), r, 0.8), opacity: o.keep ? 1 : 0.2 }], { duration: o.ms || 700, easing: "ease-out", fill: "forwards" });
        ctx.later(() => { bits--; e.remove(); }, o.ms || 700);
      },
      anim(ms, fn, end) { const t0 = performance.now(); (function go() { const t = Math.min(1, (performance.now() - t0) / ms); fn(t); if (t < 1) ctx.raf(go); else if (end) end(); })(); },
      slot: (i) => ({ x: a.box.x + (i ? 1 : -1) * APART * a.box.s, y: a.box.y, w: 92 * a.box.s, h: a.box.h }),
      lines: (i) => a.cur.strokes.filter((st) => st.side === i).map((st) => st.dots.map((o) => px(o.p))),
      route: () => mine().map((st) => st.dots.map((o) => px(o.p))),
      drawing: () => (a.keep ? [...a.keep, ...mine().filter((s) => !s.mine).map((st) => st.dots.map((o) => px(o.p)))] : own.length && a.free ? own.map((s) => s.slice()) : a.route()),
      draw,
    };
    const skin = make(a), W0 = skin.w || 17;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("class", "trc-svg"); svg.innerHTML = '<g class="g"></g><g class="i"></g><g class="m"></g>'; (skin.mount || host).appendChild(svg);
    const [gG, gI, gM] = svg.children; a.guideEl = gG; a.inkEl = gI;
    const tool = mk("trc-tool", k.stage, skin.tool);
    const px = (p) => [a.box.x + (p[0] - a.cur.mx) * a.box.s, a.box.y + (p[1] - a.cur.my) * a.box.s];
    const isDone = (st) => st.done, mine = () => a.cur.strokes.filter((st) => !st.no); // (no: the wrong one of two letters; off: it's gone)
    const wipe = mk("", null, '<button class="trc-wipe" aria-label="Start again" hidden>🧽</button>').firstChild; if (skin.free) k.stage.appendChild(wipe);
    wipe.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); if (busy || over || !a.free) return; clearTimeout(look); own = []; wipe.hidden = true; idle = performance.now(); ctx.sfx.noise(0.2, "bandpass", 1500, 700, 0.2); draw(); });

    // ---------- Drawing ----------
    function fit() {
      if (!a.cur) return; const b = skin.layout(k.W, k.H), s = Math.min(b.w / (a.cur.w + W0), b.h / (a.cur.h + W0)); svg.setAttribute("viewBox", `0 0 ${k.W} ${k.H}`);
      a.box = { x: b.x, y: b.y, s, w: a.cur.w * s, h: a.cur.h * s }; draw();
    }
    const paths = (list, L) => list.map((l) => { const s = a.box.s; return `<path d="${l.map((r) => line(L.off ? aside(r, L.off * s) : r)).join("")}" stroke="${L.c}" stroke-width="${f1(L.w * s)}" stroke-linecap="${L.butt ? "butt" : "round"}"${L.dash ? ` stroke-dasharray="${L.dash.map((v) => f1(v * s)).join(" ")}"` : ""}${L.o ? ` opacity="${L.o}"` : ""}/>`; }).join("");
    function draw() {
      const cur = a.cur; if (!cur) return;
      if (a.free) { gG.innerHTML = gM.innerHTML = ""; gI.innerHTML = own.length ? skin.layers().map((L) => paths([own], L)).join("") : ""; return; }
      const whole = [cur.strokes.filter((st) => !st.mine && !st.off).map((st) => st.dots.map((o) => px(o.p)))], runs = a.keep ? a.keep.slice() : [];
      cur.strokes.forEach((st) => { if (st.mine || st.off) return; let r = null; st.dots.forEach((o) => { if (o.lit) { if (!r) runs.push(r = []); r.push(px(o.p)); } else r = null; }); });
      gG.innerHTML = skin.guide ? paths(whole, { c: skin.guide[0], w: W0 }) + paths(whole, { c: skin.guide[1], w: 2.4, dash: [0.1, 6.5] }) : "";
      gI.innerHTML = runs.length ? skin.layers().map((L) => paths([runs], L)).join("") : "";
      mark();
    }
    // The green arrow: where the next line starts, and which way it goes (hidden while the finger is drawing that line)
    function mark() {
      gM.innerHTML = a.free || busy || over ? "" : opts.two && !a.locked ? [0, 1].map((side) => arrow(a.cur.strokes.filter((s) => s.side === side))).join("") : arrow(mine());
    }
    function arrow(list) {
      const st = list.find((s) => !s.done), i = st ? st.dots.findIndex((o) => !o.lit) : -1; if (i < 0 || (c && c.st === st)) return "";
      const [x, y] = px(st.dots[i].p), q = px(st.dots[Math.min(st.dots.length - 1, i + 2)].p), r = Math.max(15, Math.min(30, a.box.s * W0 * 0.58)), an = st.dots.length < 4 ? null : Math.atan2(q[1] - y, q[0] - x) * 180 / Math.PI;
      return window.DrawHint.go(x, y, an, r);
    }

    // ---------- The finger ----------
    function touch(x, y) {
      const s = a.box.s, tol = Math.min(20, Math.max(speed >= 1.75 ? 11.5 : 14, 24 / s)), r2 = (tol * s) ** 2; let any = false;
      a.cur.strokes.forEach((st) => {
        if (st.done || st.off) return; let hit = false;
        st.dots.forEach((o) => { if (o.lit) return; const [dx, dy] = px(o.p); if ((dx - x) ** 2 + (dy - y) ** 2 < r2) { o.lit = hit = true; } });
        if (!hit) return; any = true;
        st.dots.forEach((o, i) => { if (!o.lit && i && st.dots[i + 1] && st.dots[i - 1].lit && st.dots[i + 1].lit) o.lit = true; });
        if (c && st.dots.filter((o) => o.lit).length > 2 && (!c.st || c.st.done)) c.st = st;
        if (st.dots.filter((o) => o.lit).length >= st.dots.length * DONE) { st.done = true; st.dots.forEach((o) => { o.lit = true; }); ctx.sfx.tone(620 + a.cur.strokes.filter(isDone).length * 130, 0.1, "triangle", 0.1); }
      });
      return any;
    }
    // Two letters: has one of them been chosen?
    const share = (list) => { const d = list.flatMap((s) => s.dots); return d.filter((o) => o.lit).length / d.length; };
    function choose() {
      const no = a.cur.strokes.filter((s) => s.no), gone = () => { a.locked = true; no.forEach((s) => { s.off = true; s.done = false; s.dots.forEach((o) => { o.lit = false; }); }); };
      if (share(mine()) >= CHOICE) { gone(); if (skin.lock) skin.lock(a.cur.side); return true; }
      if (share(no) < CHOICE) return true;
      a.poured = []; no.forEach((st) => { let r = null; st.dots.forEach((o) => { if (o.lit) { if (!r) a.poured.push(r = []); r.push(px(o.p)); } else r = null; }); }); // (what was drawn of the wrong one, in px, for skin.bad)
      busy = true; lift(); hush(); ctx.pauseTimer(9000); gone(); mine().forEach((s) => { s.done = false; s.dots.forEach((o) => { o.lit = false; }); }); gG.style.display = "none"; draw();
      ctx.later(() => { if (over) return; busy = false; ctx.pauseTimer(0); gG.style.display = ""; draw(); idle = performance.now() - 1500; }, skin.bad(a.cur.other, 1 - a.cur.side)); return false;
    }
    const progress = () => { const all = mine().filter((s) => !s.mine).flatMap((s) => s.dots); return all.filter((o) => o.lit).length / all.length; };
    function go(x, y) {
      if (a.free) { const l = own[own.length - 1]; if (!l.length || Math.hypot(x - c.x, y - c.y) > 2) { l.push([x, y]); c.x = x; c.y = y; draw(); skin.paint(x, y, 0.5); } tool.style.transform = `translate(${x}px, ${y}px)`; idle = performance.now(); return; }
      let any = false; const d = Math.hypot(x - c.x, y - c.y), m = Math.max(1, Math.ceil(d / 6)), x0 = c.x, y0 = c.y;
      for (let i = 1; i <= m; i++) if (touch(x0 + (x - x0) * i / m, y0 + (y - y0) * i / m)) any = true;
      c.x = x; c.y = y; tool.style.transform = `translate(${x}px, ${y}px)`; idle = performance.now();
      if (!any) return; if (opts.two && !a.locked && !choose()) return; draw(); skin.paint(x, y, progress());
      if (mine().every(isDone)) finish();
    }
    k.stage.addEventListener("pointerdown", (e) => {
      e.preventDefault(); if (c || over || ctx.ended) return; if (busy && open && skin.hurry && skin.hurry()) open(); if (busy) return; hush(); // (skin.hurry: an eager child can write before the entrance is over)
      const p = k.xy(e.clientX, e.clientY); c = { id: e.pointerId, x: p.x, y: p.y, st: null }; tool.style.visibility = "visible"; tool.classList.add("on"); if (a.free) { clearTimeout(look); own.push([]); }
      try { k.stage.setPointerCapture(e.pointerId); } catch (err) { /* the tutorial's finger isn't a real pointer */ }
      if (a.dot && !a.free && p.y < a.dot.low) dotAt(p.x, p.y);
      go(p.x, p.y);
    });
    k.stage.addEventListener("pointermove", (e) => {
      if (!c || e.pointerId !== c.id) return; const l = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      for (const q of l.length ? l : [e]) { if (!c || busy) return; const p = k.xy(q.clientX, q.clientY); go(p.x, p.y); }
    });
    function lift() { c = null; tool.style.visibility = "hidden"; tool.classList.remove("on"); idle = performance.now(); }
    const up = (e) => { if (c && e.pointerId === c.id) { lift(); if (busy) return; if (a.free) judge(); else mark(); } };
    k.stage.addEventListener("pointerup", up); k.stage.addEventListener("pointercancel", up);

    // ---------- Freehand: is it the letter? ----------
    function judge() {
      wipe.hidden = false; const v = skin.check ? skin.check(own, a.cur) : window.Scribble.check(own, a.cur.key); if (v.key && v.key !== a.cur.key) { load({ ...a.cur, key: v.key }, LET[v.key].map((st) => ({ done: false, dots: dotsOf(st).map((q) => ({ p: q, lit: false })) }))); fit(); }
      const dot = "ij".includes(a.cur.key) && own.length < 2; // (an i that's still waiting for its dot)
      look = ctx.later(() => {
        if (busy || over || c || !a.free) return; if (v.say === "yes") { finish(); return; } if (v.say === "part") { finishIt(v.miss); return; } if (v.say === "unsure") { help(); return; }
        busy = true; wipe.hidden = true; ctx.pauseTimer(8000); ctx.later(() => { if (!over) { busy = false; ctx.pauseTimer(0); help(); } }, skin.wrong(v.other));
      }, v.say === "yes" ? (dot ? 1300 : 700) : v.say === "other" ? 1700 : 2300);
    }
    const dotAt = (x, y) => a.dot.dots.forEach((o, i) => { o.p = [(x - a.box.x) / a.box.s + a.cur.mx, (y + i - a.box.y) / a.box.s + a.cur.my]; });
    // A line is missing: the drawing stays, the letter's dots are fitted onto it, and only the missing line is left to trace
    function finishIt(miss) {
      const st = a.cur.strokes, B = (P) => { const x = P.map((p) => p[0]), y = P.map((p) => p[1]), x0 = Math.min(...x), y0 = Math.min(...y); return { x: x0, y: y0, w: Math.max(...x) - x0, h: Math.max(...y) - y0 }; }, from = B(st.flatMap((s, i) => (miss.includes(i) ? [] : s.dots.map((o) => o.p)))), to = B(own.flat());
      let sx = from.w > 8 ? to.w / from.w : 0, sy = from.h > 8 ? to.h / from.h : 0; sx = sx || sy; sy = sy || sx; const cx = to.x + to.w / 2, cy = to.y + to.h / 2, s = a.box.s; if (!sx) { help(); return; }
      st.forEach((q, i) => { q.dots.forEach((o) => { const X = cx + (o.p[0] - from.x - from.w / 2) * sx, Y = cy + (o.p[1] - from.y - from.h / 2) * sy; o.p = [(X - a.box.x) / s + a.cur.mx, (Y - a.box.y) / s + a.cur.my]; }); if (!miss.includes(i)) { q.done = q.mine = true; q.dots.forEach((o) => { o.lit = true; }); } });
      // (an i or a j with no dot: it goes just above the line, always on the stage, and a tap anywhere up there will do)
      a.dot = null; if ("ij".includes(a.cur.key) && miss.length === 1 && miss[0] === 1) { const top = own.flat().reduce((m, p) => (p[1] < m[1] ? p : m)), y = Math.max(34, top[1] - Math.max(30, to.h * 0.3)); a.dot = { low: Math.max(to.y + to.h * 0.35, y + 40), dots: st[1].dots }; dotAt(top[0], y); }
      if (miss.some((i) => st[i].dots.some((o) => { const [x, y] = px(o.p); return x < 8 || y < 8 || x > k.W - 8 || y > k.H - 8; }))) { st.forEach((q, i) => { q.done = q.mine = false; q.dots = dotsOf(LET[a.cur.key][i]).map((p) => ({ p, lit: false })); }); a.dot = null; help(); return; } // (off the stage: nobody could trace it)
      a.keep = own; a.free = false; wipe.hidden = true; draw(); mark(); gG.classList.add("trc-help"); ctx.later(() => gG.classList.remove("trc-help"), 1000); ctx.sfx.sweep(500, 900, 0.25, "sine", 0.1); idle = performance.now() - 2000; if (skin.helps) skin.helps("part"); own = [];
    }
    function help() {
      const old = own.length ? `<g opacity=".16">${paths([own], { c: "#111", w: W0 * 0.7 })}</g>` : ""; a.free = false; own = []; wipe.hidden = true; draw(); gG.insertAdjacentHTML("afterbegin", old); gG.classList.add("trc-help"); ctx.later(() => gG.classList.remove("trc-help"), 1000);
      if (skin.helps) skin.helps("dots"); else ctx.say(a.cur.name); ctx.sfx.sweep(500, 900, 0.25, "sine", 0.1); idle = performance.now() - 2600;
    }

    // ---------- Stuck? A finger traces the next line ----------
    function hush() { if (ghost) { ghost.remove(); ghost = null; } }
    (function watch() {
      ctx.later(watch, 300); if (ctx.demo || busy || over || c || ghost || !a.cur || performance.now() - idle < (a.free ? 5000 : opts.two && !a.locked ? 4500 : n || progress() || skin.free ? 3500 : 700)) return;
      if (a.free && (own.length || shown++ > 0)) { if (!own.length) help(); return; } // (freehand: the finger shows it once in the air, then the dots come)
      const st = mine().find((s) => !s.done); if (!st) return; const rest = (s) => s.dots.slice(Math.max(0, s.dots.findIndex((o) => !o.lit))).map((o) => px(o.p)), both = opts.two && !a.locked;
      if (both && skin.hear) skin.hear(a.cur); // (two letters: say it again, and show how to trace either of them: never which)
      const pts = both ? [0, 1].flatMap((side) => { const q = a.cur.strokes.find((s) => s.side === side && !s.done); return q ? rest(q).slice(0, 14) : []; }) : rest(st), g = ghost = mk("trc-ghost", k.stage, "👆");
      a.anim(500 + pts.length * 45, (t) => { if (ghost !== g) return; const p = pts[Math.min(pts.length - 1, Math.floor(t * pts.length))]; g.style.transform = `translate(${p[0]}px, ${p[1]}px)`; }, () => { if (ghost === g) { hush(); idle = performance.now(); } });
    })();

    // ---------- Letter by letter ----------
    function card(p, text) { k.card.innerHTML = skin.card ? skin.card(p, text, text === "WATCH!") : `<small>${text}</small><span>${p.key}</span>`; k.card.dataset.key = p.key; k.card.setAttribute("aria-label", skin.card ? "Hear it again" : p.name); }
    const load = (p, strokes) => { const all = strokes.flatMap((s) => s.dots.map((o) => o.p)), x = all.map((q) => q[0]), y = all.map((q) => q[1]), x0 = Math.min(...x), x1 = Math.max(...x), y0 = Math.min(...y), y1 = Math.max(...y); a.cur = { ...p, strokes, mx: (x0 + x1) / 2, my: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }; };
    // Two letters side by side, each in the middle of its own half
    function pair(p, strokes) {
      p.other = opts.two(p); p.side = Math.random() < 0.5 ? 0 : 1; const no = LET[p.other].map((st) => ({ done: false, no: true, dots: dotsOf(st).map((q) => ({ p: q, lit: false })) }));
      [strokes, no].forEach((list, i) => { const side = i ? 1 - p.side : p.side, x = list.flatMap((s) => s.dots.map((o) => o.p[0])), mid = (Math.min(...x) + Math.max(...x)) / 2; list.forEach((s) => { s.side = side; s.dots.forEach((o) => { o.p = [o.p[0] - mid + (side ? APART : -APART), o.p[1]]; }); }); });
      load(p, [...strokes, ...no]); a.cur.mx = 0; a.cur.w = APART * 2 + 92;
    }
    // Freehand games open with an example, like the rhyming games: the crayon draws a letter (never one of this round's) by itself, and
    // the skin shows what happens. The clock waits. (Not in the tutorial: that shows it with the ghost finger.)
    function intro() {
      const own1 = opts.example && opts.example(picks), key = own1 ? own1.key : (opts.eg || ["T", "o", "L", "c", "V", "x"]).find((q) => !picks.some((p) => p.key.toUpperCase() === q.toUpperCase())), p = own1 || { key, it: ctx.items.find((q) => String(q.text).toUpperCase() === key.toUpperCase()) || { text: key }, big: key !== key.toLowerCase(), name: key };
      ctx.pauseTimer(15000); load(p, LET[key].map((st) => ({ done: false, dots: dotsOf(st).map((q) => ({ p: q, lit: false })) }))); a.free = true; own = []; card(p, "WATCH!"); k.card.classList.add("watch"); const wait = skin.next(0, true); fit(); if (skin.asks) skin.asks(p.big, p.name, key, -1);
      const R = a.route(), total = R.reduce((t, l) => t + l.length, 0), finger = mk("trc-ghost", k.stage, "👆"); finger.style.visibility = "hidden";
      ctx.later(() => {
        tool.style.visibility = finger.style.visibility = "visible"; tool.classList.add("on");
        a.anim(1300, (t) => { if (over) return; let left = Math.max(1, Math.ceil(t * total)); own = []; for (const l of R) { if (left <= 0) break; own.push(l.slice(0, left)); left -= l.length; } const e = own[own.length - 1], [x, y] = e[e.length - 1]; tool.style.transform = finger.style.transform = `translate(${x}px, ${y}px)`; skin.paint(x, y, 0.5); draw(); },
          () => { finger.remove(); lift(); const ms = skin.intro(); ctx.later(() => { k.card.classList.remove("watch"); own = []; if (!over) next(); }, ms); });
      }, wait + 700);
    }
    function next() {
      n++; const p = picks[n], strokes = LET[p.key].map((st) => ({ done: false, dots: dotsOf(st).map((q) => ({ p: q, lit: false })) })); a.locked = false; if (opts.two) pair(p, strokes); else load(p, strokes); a.keep = a.dot = null; a.done = false; a.n = n; a.free = !!skin.free; own = []; shown = 0;
      card(p, p.big ? "BIG" : "little"); gG.style.display = "";
      const zoom = !opts.rounds || ctx.demo || p.i ? 0 : n || skin.free ? ctx.showAgain(k.card) : ctx.reveal(k.card); // (the new target, big in the middle first)
      if (zoom) { if (skin.big) k.card.innerHTML = skin.big(p); ctx.say(`${p.name}!`); if (n || skin.free) ctx.pauseTimer(12000); }
      let ms = 0; const enter = () => { ms = skin.next(n); fit(); }, ask = () => { if (skin.asks) skin.asks(p.big, p.name, p.key, n); else ctx.say(p.name); };
      const go1 = open = () => { if (over || open !== go1) return; open = null; busy = false; k.stage.dataset.open = n; /* (for tools/write-check.mjs) */ idle = performance.now(); mark(); if (n || skin.free) ctx.pauseTimer(0); };
      if (!zoom) { enter(); ask(); ctx.later(go1, ms); return; }
      if (skin.late) { if (skin.clear) skin.clear(); } else enter();
      ctx.later(() => { if (over || ctx.ended) return; if (skin.big) card(p, ""); if (skin.late) enter(); ask(); ctx.later(go1, skin.late ? ms : Math.max(200, ms - zoom)); }, zoom);
    }
    function finish() {
      busy = true; lift(); hush(); wipe.hidden = true; a.done = true; k.hit(); gM.innerHTML = ""; const last = n >= picks.length - 1; ctx.pauseTimer(12000); gG.style.display = "none"; draw();
      const it = a.cur.it; ctx.say(skin.name ? skin.name(a.cur) : it.word ? `${a.cur.sound} for ${it.word}` : a.cur.name);
      const ms = skin.done(n, last); if (last) { over = true; ctx.later(() => k.party(), ms * 0.55); k.win(ms); } ctx.later(() => { paid++; if (!last && !ctx.ended) next(); }, ms);
    }
    ctx.onTimeout(() => { over = busy = true; lift(); hush(); wipe.hidden = true; if (a.cur) { gM.innerHTML = ""; if (skin.timeout) skin.timeout(); } });
    k.card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (over || !a.cur) return; if (skin.hear) skin.hear(a.cur); else ctx.say(a.cur.name); });
    const stop = k.fit(() => { if (a.cur) fit(); }); if (skin.free && !ctx.demo) intro(); else next();

    ctx.tutorial(picks.map((p) => p.it), async (f) => {
      for (let i = 0; i < picks.length; i++) {
        await f.until(() => !busy && n === i, 5000);
        for (let j = 0; j < a.cur.strokes.length; j++) {
          const st = a.cur.strokes[j]; if (st.done || st.no || n !== i) continue;
          await f.path(st.dots.filter((_, m, l) => m % 3 === 0 || m === l.length - 1).map((o) => () => { const [x, y] = px(o.p), g = k.stage.getBoundingClientRect(), r = ctx.root.getBoundingClientRect(); return { x: g.left + k.stage.clientLeft - r.left + x, y: g.top + k.stage.clientTop - r.top + y }; }), 70);
        }
        await f.until(() => paid > i || ctx.ended, 6000); await f.step();
      }
    });
    return () => { over = true; stop(); };
  }
  // What every tracing game's registration shares
  const base = { contentTypes: ["letter"], duration: 30000, hardBonusMs: 5000, input: "drag", tutorial: true, tutorialSteps: 1 };
  const tips = ["Start at the green arrow. (Any way round still counts!)", "Stuck? Wait a moment and a finger shows you.", "Tap the card to hear the letter again."];
  // FIRST SOUNDS (Ant Trail, Abracadabra; PHONICS): n picks { it, key, word, emoji, … } with a fair clue: never a word whose first sound isn't its
  // letter's usual one (giraffe, shark), short words first. alike(a, b): could either letter be a sensible answer for the same sound (c / k)?
  const ALIKE = ["CKQSXZ", "GJ", "AEIOU", "FV", "MN", "BP", "DT", "VW"], alike = (a, b) => ALIKE.some((g) => g.includes(a.toUpperCase()) && g.includes(b.toUpperCase()));
  // same(a, b): can they really spell the same sound? Writing one for the other is a good idea, not a mistake (b for p is a mistake)
  const same = (a, b) => ["CKQ", "GJ"].some((g) => g.includes(a.toUpperCase()) && g.includes(b.toUpperCase()));
  const fairPics = (it) => window.Core.startPics(it).filter((p) => !/^(sh|ch|th|ph|wh|kn|wr|ge|gi|gy|ce|ci|cy|[bp]ear$)/i.test(p.word) && p.emoji !== "❓"); // (bear / pear: too alike to tell by ear)
  function sounds(ctx, n, size) {
    const out = [];
    for (const it of ctx.items) { const all = fairPics(it), short = all.filter((p) => p.word.length <= 6), q = all.length && ctx.pick(short.length ? short : all); if (!q || out.length >= n) continue; const big = size ? size === "big" : Math.random() < 0.5, L = it.text.toUpperCase(); out.push({ it, key: big ? L : L.toLowerCase(), big, word: q.word, emoji: q.emoji, name: q.word, sound: q.word }); }
    return out;
  }
  // The picture, the word with a hole at `gap` (`full`: filled in), for the card. No picture (or `ear`): listen.
  const gapCard = (word, gap, emoji, full, ear) => { const s = word.length > 6 ? ` style="font-size:${Math.round(276 / word.length)}px"` : ""; return `${emoji && !ear ? "" : "<small>LISTEN</small>"}<span${s}>${emoji && (!ear || full) ? `<span>${emoji}</span> ` : full ? "" : "👂 "}${word.slice(0, gap)}<b>${full ? word[gap] : "_"}</b>${word.slice(gap + 1)}</span>`; };
  // Three words with three different vowels when there are (MY WORDS always first)
  function cvcWords(ctx, n, ok = () => true) {
    const all = ctx.items.filter((it) => /^[a-z][aeiou][a-z]$/.test(String(it.text)) && (it.emoji || ctx.canSpeak !== false) && ok(it)), F = window.Core.focus, out = all.filter((it) => F && F.has(it.text)).slice(0, n);
    for (const any of [false, true]) for (const it of all) if (out.length < n && !out.includes(it) && (any || !out.some((q) => q.text[1] === it.text[1]))) out.push(it); return out;
  }
  window.Tracer = { start, base, tips, sounds, alike, same, fairPics, gapCard, cvcWords };
})();
