// RAIL GRIND — a vertical three-rail runner (the teacher's idea, a cousin of Penguin Slide). A googly-eyed skateboard
// grinds up a skatepark on one of 3 rails; the card shows one target. Signs come down the rails, all alike: hop onto
// the rail with a right one to grab it (GRIND!); hit a wrong one and it turns into a barrier: CRASH!, the board
// tumbles and can't move for about a second (it only costs time, the clock isn't touched). Grab 3 to win.
// Tap the left, middle or right of the park, swipe, ← → or 1–3.
(function () {
  const TEXT = {
    name: { en: "Rail Grind" },
    icon: "🛤️",
    howTo: { en: {
      steps: [
        ["👀", "Look at the card."],
        ["🛹", "Tap left or right to hop to the next rail."],
        ["⭐", "Grab the signs that match the card. Dodge the wrong ones!"],
      ],
      tips: ["Grab 5 to win.", "You hop one rail at a time.", "A wrong sign makes you crash and wobble for a second.", "Tap the card to hear it again."],
    } },
    instruction: { en: "GRIND THE\nRAILS!" },
    cardLabel: "The card. Tap to hear it again.",
    yay: ["GRIND!", "RAD!", "SWEET!"],
    crash: "CRASH!",
  };
  const GOAL = 5, STUN = 1000;

  const CSS = `
  .rgd { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding-bottom:6px; }
  .rgd-top { flex:none; display:flex; align-items:center; gap:10px; }
  .rgd-card { padding:4px 16px; background:#fff; border:5px solid #111; border-radius:16px; box-shadow:0 5px 0 #111; font:inherit; color:#111; font-size:clamp(1.8rem, 8vw, 2.8rem);
    line-height:1.05; cursor:pointer; touch-action:manipulation; display:flex; align-items:center; gap:6px; white-space:nowrap; }
  .rgd-card .spk { font-size:.45em; }
  .rgd-pips { display:flex; gap:4px; }
  .rgd-pip { width:26px; height:26px; border:3px solid #111; border-radius:50%; background:#fff; display:flex; align-items:center; justify-content:center; font-size:14px; line-height:1; }
  .rgd-pip.on { background:#ffd23f; } .rgd-pip.on::after { content:"⭐"; }
  .rgd-park { position:relative; flex:1; min-height:0; width:100%; max-width:520px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:#b9b4ad; touch-action:none; cursor:pointer; }
  /* concrete slabs and cracks, scrolled down in the frame loop */
  .rgd-ground { position:absolute; inset:0; pointer-events:none;
    background:linear-gradient(0deg, rgba(0,0,0,.18) 0 3px, transparent 3px) 0 0 / 100% 90px,
      radial-gradient(circle, rgba(0,0,0,.12) 0 3px, transparent 4px) 13px 20px / 71px 53px,
      linear-gradient(120deg, transparent 48%, rgba(60,60,60,.35) 48% 51%, transparent 51%) 30px 0 / 140px 170px no-repeat; background-repeat:repeat, repeat, repeat; }
  .rgd-edge { position:absolute; top:0; bottom:0; width:7%; pointer-events:none; background:repeating-linear-gradient(0deg, #ff5a8a 0 40px, #ffd23f 40px 80px, #3dc1ff 80px 120px); opacity:.85; }
  .rgd-edge.l { left:0; border-right:4px solid #111; } .rgd-edge.r { right:0; border-left:4px solid #111; }
  .rgd-rail { position:absolute; top:0; bottom:0; width:16px; margin-left:-8px; pointer-events:none; border:3px solid #111; border-top:none; border-bottom:none;
    background:linear-gradient(90deg, #6f7680, #e8edf2 40%, #9aa2ab); }
  .rgd-posts { position:absolute; top:0; bottom:0; width:30px; margin-left:-15px; pointer-events:none;
    background:linear-gradient(0deg, transparent 0 calc(100% - 14px), #555 calc(100% - 14px)) 0 0 / 100% 120px; }
  .rgd-rail.glow { box-shadow:0 0 0 4px #fff, 0 0 18px 6px #ffd23f; }
  /* The skateboard (--bz), seen from above, lying sideways: a pill deck with googly eyes and a grin, wheels top and bottom */
  .rgd-bd { position:absolute; left:0; top:0; width:calc(var(--bz) * 1.1); height:calc(var(--bz) * .5); z-index:4; pointer-events:none; }
  .rgd-shadow { position:absolute; left:4%; right:4%; top:14%; bottom:-10%; background:rgba(0,0,0,.25); border-radius:50%; }
  .rgd-bin { position:absolute; inset:0; }
  .rgd-bin > * { position:absolute; box-sizing:border-box; }
  .rgd-wh { width:15%; height:26%; background:#ffd23f; border:3px solid #111; border-radius:6px; }
  .rgd-wh.a { left:16%; top:-18%; } .rgd-wh.b { right:16%; top:-18%; } .rgd-wh.c { left:16%; bottom:-18%; } .rgd-wh.d { right:16%; bottom:-18%; }
  .rgd-deck { inset:0; background:linear-gradient(90deg, #ff7a2f 0 22%, #ffb03a 22% 28%, #ff7a2f 28% 72%, #ffb03a 72% 78%, #ff7a2f 78%); border:4px solid #111; border-radius:22% / 50%; }
  .rgd-eye { top:4%; height:56%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; overflow:hidden; z-index:2; }
  .rgd-eye.l { left:24%; } .rgd-eye.r { left:52%; height:46%; top:8%; }
  .rgd-eye i { position:absolute; left:28%; top:28%; width:46%; aspect-ratio:1; background:#111; border-radius:50%; animation:rgd-roll .9s ease-in-out infinite alternate; }
  .rgd-mouth { left:36%; right:30%; top:60%; height:30%; background:#7a1020; border:3px solid #111; border-radius:0 0 50% 50% / 0 0 100% 100%; overflow:hidden; z-index:2; }
  .rgd-mouth::before { content:""; position:absolute; left:10%; right:10%; top:0; height:30%; background:#fff; }
  .rgd-mouth::after { content:""; position:absolute; left:30%; right:30%; bottom:0; height:40%; background:#ff6f8f; border-radius:50% 50% 0 0; }
  .rgd-cheek { top:60%; width:10%; height:18%; background:#ff6f8f; border-radius:50%; opacity:.8; z-index:2; }
  .rgd-cheek.l { left:22%; } .rgd-cheek.r { right:18%; }
  .rgd-spark { left:50%; bottom:-40%; width:50%; height:40%; margin-left:-25%; background:radial-gradient(circle, #fff27a 0 18%, #ff9a1f 22%, transparent 34%) 0 0 / 33% 50%; animation:rgd-spark .12s linear infinite; }
  .rgd-bd.air .rgd-spark { opacity:0; }
  .rgd-bd.hop .rgd-bin { animation:rgd-hop .32s ease-out; }
  .rgd-bd.hop .rgd-shadow { animation:rgd-shad .32s ease-out; }
  .rgd-bd.crash .rgd-bin { animation:rgd-crash 1s ease-in-out; }
  .rgd-bd.crash .rgd-eye i { animation:rgd-dizzy .25s linear infinite; }
  .rgd-bd.crash .rgd-spark { opacity:0; }
  /* a sign coming down a rail: all alike, so only the sign tells */
  .rgd-tok { position:absolute; left:0; top:0; width:var(--tz); height:var(--tz); z-index:3; pointer-events:none; }
  .rgd-tin { position:absolute; inset:0; border-radius:50%; background:radial-gradient(circle at 35% 30%, #fff 0 12%, #8fe3ff 13% 60%, #3d9bfd 61%); border:4px solid #111;
    display:flex; align-items:center; justify-content:center; animation:rgd-bob .6s ease-in-out infinite alternate; }
  .rgd-sign { padding:1px 6px; background:#fff; border:3px solid #111; border-radius:8px; font-weight:900; color:#111; line-height:1.1; white-space:nowrap; }
  .rgd-tok.right .rgd-tin { box-shadow:0 0 0 4px #fff, 0 0 0 8px #00b86b; }
  .rgd-tok.gone { opacity:0; transition:opacity .2s; }
  .rgd-fx { position:absolute; inset:0; pointer-events:none; z-index:8; overflow:visible; }
  .rgd-bar { position:absolute; line-height:1; pointer-events:none; }
  .rgd-word { position:absolute; transform:translate(-50%, -50%) rotate(-8deg); font-size:2rem; color:#ffd23f; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:rgd-word 1s ease-out forwards; }
  .rgd-word.bad { color:#ff4d4d; }
  @keyframes rgd-roll { from { transform:translate(-25%, -15%); } to { transform:translate(25%, 15%); } }
  @keyframes rgd-dizzy { from { transform:rotate(0) translate(30%); } to { transform:rotate(360deg) translate(30%); } }
  @keyframes rgd-spark { to { background-position:10px 6px; } }
  @keyframes rgd-hop { 50% { scale:1.35; } }
  @keyframes rgd-shad { 50% { scale:.75; opacity:.5; } }
  @keyframes rgd-crash { 15% { rotate:-40deg; scale:1.2; } 35% { rotate:300deg; scale:1.3; } 55% { rotate:340deg; scale:1; } 70% { rotate:370deg; } 85% { rotate:350deg; } to { rotate:360deg; } }
  @keyframes rgd-bob { from { scale:1; } to { scale:1.06; } }
  @keyframes rgd-word { from { opacity:1; scale:.5; } 25% { scale:1.15; } 75% { opacity:1; } to { opacity:0; translate:0 -40px; } }
  @media (prefers-reduced-motion: reduce) { .rgd-eye i, .rgd-spark, .rgd-tin, .rgd-word, .rgd-bd .rgd-bin { animation:none !important; } }
  `;
  function injectCss() { if (document.getElementById("rgd-css")) return; const s = document.createElement("style"); s.id = "rgd-css"; s.textContent = CSS; document.head.appendChild(s); }

  registerMicrogame({
    id: "rail-grind",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 28000,
    input: "tap",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1, pace = 0.6 + 0.4 * speed;
      const { tone, sweep, noise } = ctx.sfx;
      const C = ctx.choiceRows(GOAL + 5, 3, { lowercase: true });
      let rowI = 0;

      const wrap = document.createElement("div");
      wrap.className = "rgd";
      const top = document.createElement("div");
      top.className = "rgd-top";
      const card = document.createElement("button");
      card.className = "rgd-card";
      card.setAttribute("aria-label", TEXT.cardLabel);
      card.innerHTML = '<span class="ct"></span>';
      card.firstChild.textContent = C.listen ? C.target.text : C.cardText;
      if (ctx.canSpeak) card.insertAdjacentHTML("beforeend", '<span class="spk">🔊</span>');
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); ctx.say(C.prompt); });
      const pips = document.createElement("div");
      pips.className = "rgd-pips";
      pips.innerHTML = '<span class="rgd-pip"></span>'.repeat(GOAL);
      top.append(card, pips);
      const park = document.createElement("div");
      park.className = "rgd-park";
      park.innerHTML = '<div class="rgd-ground"></div><div class="rgd-edge l"></div><div class="rgd-edge r"></div>' +
        [0, 1, 2].map(() => '<div class="rgd-posts"></div><div class="rgd-rail"></div>').join("");
      const bd = document.createElement("div");
      bd.className = "rgd-bd";
      bd.innerHTML = '<div class="rgd-shadow"></div><div class="rgd-bin"><div class="rgd-spark"></div><div class="rgd-wh a"></div><div class="rgd-wh b"></div><div class="rgd-wh c"></div><div class="rgd-wh d"></div>' +
        '<div class="rgd-deck"></div><div class="rgd-eye l"><i></i></div><div class="rgd-eye r"><i></i></div><div class="rgd-cheek l"></div><div class="rgd-cheek r"></div><div class="rgd-mouth"></div></div>';
      const fx = document.createElement("div");
      fx.className = "rgd-fx";
      park.append(bd, fx);
      wrap.append(top, park);
      ctx.root.appendChild(wrap);
      const hitPips = pips.children;
      const rails = park.querySelectorAll(".rgd-rail"), posts = park.querySelectorAll(".rgd-posts");
      const ground = park.querySelector(".rgd-ground"), edges = park.querySelectorAll(".rgd-edge");

      let W = 0, H = 0, bz = 80, tz = 70, by = 0, railX = [0, 0, 0];
      function layout() {
        W = park.clientWidth; H = park.clientHeight;
        bz = Math.max(56, Math.min(H * 0.2, W * 0.2, 120));
        tz = Math.max(56, Math.min(H * 0.16, W * 0.22, 100));
        railX = [W * 0.24, W * 0.5, W * 0.76]; by = H * 0.82;
        park.style.setProperty("--bz", `${bz}px`); park.style.setProperty("--tz", `${tz}px`);
        rails.forEach((r, i) => { r.style.left = `${railX[i]}px`; posts[i].style.left = `${railX[i]}px`; });
      }

      // ---------- Hopping between rails ----------
      let rail = 1, bx = null, stunUntil = 0;
      function go(r) {
        r = Math.max(0, Math.min(2, rail + Math.sign(r - rail)));   // one rail at a time
        if (done || ctx.ended || r === rail || performance.now() < stunUntil) return;
        rail = r;
        bd.classList.remove("hop"); void bd.offsetWidth; bd.classList.add("hop");
        sweep(500, 900, 0.1, "triangle", 0.06);   // hop
      }
      let sx = null;
      park.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        const r = park.getBoundingClientRect();
        sx = e.clientX;
        const x = e.clientX - r.left;
        go(x < W / 3 ? 0 : x < (W * 2) / 3 ? 1 : 2);
      });
      park.addEventListener("pointermove", (e) => { if (sx == null) return; const dx = e.clientX - sx; if (Math.abs(dx) > 30) { go(rail + (dx < 0 ? -1 : 1)); sx = e.clientX; } });
      park.addEventListener("pointerup", () => { sx = null; });
      function onKey(e) {
        if (e.key === "ArrowLeft") { e.preventDefault(); go(rail - 1); } else if (e.key === "ArrowRight") { e.preventDefault(); go(rail + 1); }
        else if (e.key >= "1" && e.key <= "3") go(+e.key - 1);
        else if (e.key === " ") { e.preventDefault(); ctx.say(C.prompt); }
      }
      document.addEventListener("keydown", onKey);

      // ---------- Signs: waves of two (one right, one wrong) on two of the three rails ----------
      const toks = [];
      const cross = 3.2 / pace, gap = 1.9 / pace;
      function wave() {
        const row = C.rows[rowI++ % C.rows.length];
        const pair = [row.find((o) => o.right), ctx.pick(row.filter((o) => !o.right))];
        // The right sign usually comes on a rail you're NOT on, so you have to hop.
        const others = ctx.shuffle([0, 1, 2].filter((r) => r !== rail));
        const rr = Math.random() < 0.75 ? others[0] : rail;
        const wr = ctx.pick([0, 1, 2].filter((r) => r !== rr));
        [[pair[0], rr], [pair[1], wr]].forEach(([o, r]) => {
          const el = document.createElement("div");
          el.className = "rgd-tok";
          el.innerHTML = '<div class="rgd-tin"><span class="rgd-sign"></span></div>';
          const sg = el.querySelector(".rgd-sign");
          sg.textContent = o.text;
          sg.style.fontSize = `${o.kind === "word" ? Math.min(tz * 0.34, (tz * 1.15) / ([...o.text].length * 0.62)) : tz * 0.4}px`;
          park.insertBefore(el, bd);
          toks.push({ o, el, y: -tz, rail: r, judged: false });
        });
      }

      let hits = 0, done = false, started = false, last = null, nextAt = 0, scroll = 0;
      function frame(ts) {
        const dt = last == null ? 0 : Math.min(50, ts - last) / 1000;
        last = ts;
        const now = performance.now();
        const stunned = now < stunUntil;
        const v = ((by + tz) / cross) * (stunned ? 0.25 : 1);
        if (started && !done && !stunned && now >= nextAt) { wave(); nextAt = now + gap * 1000; }
        if (started && !done) scroll += v * dt;
        ground.style.backgroundPositionY = `${scroll}px, ${20 + scroll}px, ${scroll % 600}px`;
        edges.forEach((e) => { e.style.backgroundPositionY = `${scroll}px`; });
        posts.forEach((p) => { p.style.backgroundPositionY = `${scroll}px`; });
        const want = railX[rail];
        bx = bx == null ? want : bx + (want - bx) * Math.min(1, dt * 14);
        bd.style.transform = `translate(${bx - bz * 0.55}px, ${by - bz * 0.25}px)`;
        for (let i = toks.length - 1; i >= 0; i--) {
          const t = toks[i];
          if (started && !done) t.y += v * dt;
          t.el.style.transform = `translate(${railX[t.rail] - tz / 2}px, ${t.y - tz / 2}px)`;
          if (!t.judged && t.y >= by - bz * 0.3) judge(t);
          if (t.y > H + tz) { t.el.remove(); toks.splice(i, 1); }
        }
        if (!ctx.ended || toks.length) ctx.raf(frame);
      }
      function judge(t) {
        t.judged = true;
        if (done || ctx.ended || t.rail !== rail || Math.abs(bx - railX[rail]) > W * 0.12) return;
        t.el.classList.add("gone");
        if (t.o.right) grab(t); else crash(t);
      }
      function grab(t) {
        [0, 0.08, 0.16].forEach((d, i) => tone(660 + i * 220, 0.1, "triangle", 0.1, d));
        word(TEXT.yay[hits % TEXT.yay.length], false, railX[rail], by - bz);
        ctx.confetti(fx, railX[rail], by - bz * 0.6, { count: 20 });
        if (t.o.kind === "pic") ctx.say(t.o.spoken);
        hitPips[hits].classList.add("on");
        hits++;
        if (hits >= GOAL) { done = true; ctx.win(); ctx.confetti(fx, railX[rail], by - bz, { count: 90 }); ctx.say(C.answer); }
      }
      // A wrong sign turns into a barrier: CRASH! The board tumbles and can't hop for a second.
      function crash(t) {
        const b = document.createElement("div");
        b.className = "rgd-bar"; b.textContent = "🚧"; b.style.fontSize = `${tz * 0.8}px`;
        b.style.left = `${railX[rail] - tz * 0.4}px`; b.style.top = `${by - bz * 1.1}px`;
        fx.appendChild(b);
        b.animate([{ transform: "scale(.5)" }, { transform: "scale(1.2)", offset: 0.2 }, { transform: `translate(${(Math.random() < 0.5 ? -1 : 1) * tz}px, ${-tz}px) rotate(220deg)`, opacity: 0 }], { duration: 900, fill: "forwards" });
        ctx.later(() => b.remove(), 920);
        stunUntil = performance.now() + STUN;
        bd.classList.remove("crash", "hop"); void bd.offsetWidth; bd.classList.add("crash");
        ctx.later(() => bd.classList.remove("crash"), STUN);
        noise(0.35, "lowpass", 1200, 200, 0.35); tone(140, 0.25, "square", 0.08, 0.05);   // CRASH
        word(TEXT.crash, true, railX[rail], by - bz);
        if (t.o.kind === "pic") ctx.say(t.o.spoken);
      }
      function word(text, bad, x, y) {
        const w = document.createElement("div");
        w.className = "rgd-word" + (bad ? " bad" : "");
        w.textContent = text;
        w.style.left = `${Math.max(70, Math.min(W - 70, x))}px`; w.style.top = `${Math.max(26, y)}px`;
        fx.appendChild(w);
        ctx.later(() => w.remove(), 1000);
      }

      ctx.onTimeout(() => { done = true; toks.forEach((t) => { if (t.o.right && !t.judged) t.el.classList.add("right"); }); ctx.say(C.answer); });

      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(park);
      ctx.say(C.prompt);
      const rev = ctx.reveal(card);
      ctx.later(() => { started = true; nextAt = performance.now(); }, (rev || 0) + 200);
      ctx.raf(frame);

      // Tutorial: hop onto the rail of each right sign as it comes (and off the rail of a wrong one).
      ctx.tutorial(C.target, async (f) => {
        const railAt = (r) => () => { const rr = ctx.root.getBoundingClientRect(), p = park.getBoundingClientRect(); return { x: p.left - rr.left + railX[r], y: p.top - rr.top + H * 0.4 }; };
        await f.point(card, 800);
        while (!done) {
          const ok = await f.until(() => toks.some((x) => !x.judged && x.y > -tz / 2), 9000);
          if (!ok || done) break;
          const live = toks.filter((x) => !x.judged);
          const good = live.find((x) => x.o.right);
          const bad = live.filter((x) => !x.o.right).map((x) => x.rail);
          const want = good ? good.rail : [0, 1, 2].find((r) => !bad.includes(r));
          while (want !== rail && !done) { await f.tapNow(railAt(rail + Math.sign(want - rail))); await f.until(() => false, 350); }
          await f.until(() => live.every((x) => x.judged) || done, 5000);
          if (good) await f.step();
        }
      });
      return () => { done = true; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
