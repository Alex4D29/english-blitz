// SLING SMASH — the teacher's idea, "Angry Birds inspired", our own look: your character sits in a big
// wooden slingshot on the left; on the right, three towers of wooden blocks, each with an answer sign on
// top. Pull back (drag anywhere, the further the stronger), let go, and you fly in an arc. Hit the right
// tower (the sign or the blocks under it) and it crashes down: win. A wrong tower crashes down too, with no
// penalty except the shot. 3 shots; after the third miss the round is lost.
// Dots show where you'll fly while you pull (kids are 5). One target (the card); choiceRows(1, 3).
(function () {
  const TEXT = {
    name: { en: "Sling Smash" },
    icon: "🧱",
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\"."] : ["👀", "Look at the card at the top."],
        ["👈", "Pull back, then let go: you fly out of the slingshot!"],
        ["🧱", "Hit the tower with the same one and knock it down!"],
      ],
      tips: [
        "You get 3 shots. Knocking down a wrong tower just uses up a shot.",
        "The dots show where you'll fly. Pull further to fly further.",
        "Tap the card to hear it again.",
      ],
    } }),
    instruction: { en: "KNOCK IT\nDOWN!" },
    cardLabel: "Hear it again",
    crash: "CRASH!",
    oops: "OOPS!",
    miss: "MISSED!",
    // Crabby Boss's stage 2 (Boss Battle, bossArt): knock down his sandcastles
    crabHaha: "HA HA! SNIP SNAP!",
    crabNo: "MY CASTLE!",
  };
  const SHOTS = 3;
  const DT = 1 / 120;

  const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 0 V-44 H9 V0 Z" fill="#a8713a"/><path d="M0 -140 Q46 -130 40 -92 Q62 -52 24 -40 H-24 Q-62 -52 -40 -92 Q-46 -130 0 -140 Z" fill="#5cba63"/></g>`;
  const LAND = `<svg class="sls-land" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M-10 510 V330 L120 210 L230 310 L350 190 L500 330 L640 220 L760 320 L880 210 L1010 320 V510 Z" fill="#b9c8ee"/><path d="M90 238 L120 210 L148 236 L130 246 L118 236 L104 250 Z M318 222 L350 190 L384 222 L362 232 L350 220 L336 236 Z M850 238 L880 210 L910 236 L892 246 L880 234 L866 250 Z" fill="#fff"/>
    <path d="M-10 510 V380 Q160 310 330 372 T680 368 T1010 360 V510 Z" fill="#a4dd8c"/><g fill="#d9cfe6"><path d="M428 372 V268 H452 V284 H470 V268 H494 V284 H512 V268 H536 V372 Z"/><path d="M404 372 V244 H438 V372 Z M526 372 V244 H560 V372 Z"/></g><path d="M396 246 L421 200 L446 246 Z M518 246 L543 200 L568 246 Z" fill="#ff7a8a"/><path d="M466 372 V334 Q482 312 498 334 V372 Z" fill="#8a5a2b"/><path d="M421 200 V178 L444 186 L421 194 M543 200 V178 L566 186 L543 194" fill="#ffd400"/>
    <path d="M-10 510 V440 Q240 392 480 432 T1010 420 V510 Z" fill="#86cf6c"/>${tree(300, 440, 0.8)}${tree(620, 436, 0.7)}${tree(950, 440, 0.95)}${tree(30, 452, 0.9)}
    <g transform="translate(40 92) scale(.8)"><path d="M196 96 Q150 90 150 46 Q152 0 196 -4 Q240 0 242 46 Q242 90 196 96 Z" fill="#ff9a3c"/><path d="M196 96 Q172 60 176 20 Q184 0 196 -4 Q208 0 216 20 Q220 60 196 96 Z" fill="#fff"/><path d="M178 92 L184 118 M214 92 L208 118" /><path d="M180 118 H212 L208 140 H184 Z" fill="#a8713a"/></g></g></svg>`;
  const CSS = `
  .sls-land { position:absolute; left:0; right:0; bottom:13%; width:100%; height:80%; opacity:.72; pointer-events:none; } .sls-stage.crab .sls-land { display:none; }
  .sls { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:8px; padding-bottom:8px; }
  .sls-top { flex:none; display:flex; align-items:center; gap:14px; }
  .sls-card { min-width:84px; height:72px; padding:0 18px; border-radius:18px; font:inherit; font-size:2.6rem; line-height:1; background:#fff; color:#111;
    border:5px solid #111; box-shadow:0 6px 0 #111; display:flex; align-items:center; justify-content:center; gap:8px; cursor:pointer; touch-action:manipulation; }
  .sls-card .spk { font-size:1.3rem; opacity:.6; }
  .sls-shots { display:flex; gap:4px; align-items:flex-end; }
  .sls-shot { transition:opacity .3s, filter .3s; }
  .sls-shot.used { opacity:.25; filter:grayscale(1); }
  .sls-stage { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:linear-gradient(180deg, #7fd3ff 0%, #c7efff 70%); touch-action:none; cursor:grab; }
  .sls-cloud { position:absolute; width:90px; height:30px; background:#fff; border-radius:30px; opacity:.85; pointer-events:none; }
  .sls-cloud::before, .sls-cloud::after { content:""; position:absolute; background:#fff; border-radius:50%; }
  .sls-cloud::before { width:44px; height:44px; left:14px; top:-20px; } .sls-cloud::after { width:34px; height:34px; left:46px; top:-13px; }
  .sls-ground { position:absolute; left:0; right:0; bottom:0; background:#6cc04a; border-top:5px solid #111; pointer-events:none;
    background-image:radial-gradient(circle, #8fd66a 3px, transparent 4px); background-size:22px 22px; }
  .sls-svg { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; overflow:visible; }
  /* the slingshot: a post and two arms, drawn as rounded wooden bars */
  .sls-fork { position:absolute; left:0; top:0; pointer-events:none; }
  .sls-wood { position:absolute; background:linear-gradient(90deg, #8a4b1d, #c27a3a 45%, #8a4b1d); border:4px solid #111; border-radius:10px; }
  .sls-me { position:absolute; left:0; top:0; z-index:5; pointer-events:none; will-change:transform; }
  .sls-spin { transform-origin:50% 50%; }
  .sls-me .ms { margin:calc(var(--mz) * -.5) 0 0 calc(var(--mz) * -.5); }
  .sls-tower { position:absolute; left:0; top:0; pointer-events:none; }
  .sls-block { position:absolute; border:4px solid #111; border-radius:6px; background:linear-gradient(180deg, #e8a85c, #c9803a);
    box-shadow:inset 0 -5px 0 rgba(0,0,0,.18); }
  .sls-block::after { content:""; position:absolute; left:12%; right:12%; top:40%; height:3px; background:rgba(90,45,10,.35); border-radius:2px; }
  .sls-sign { position:absolute; display:flex; align-items:center; justify-content:center; background:#fff; color:#111; border:5px solid #111; border-radius:12px;
    box-shadow:0 4px 0 #111; line-height:1; white-space:nowrap; }
  .sls-sign.right { background:#7dff9a; box-shadow:0 0 0 5px #fff, 0 0 0 10px #00b86b; }
  .sls-sign.glow { animation:sls-glow .7s ease-in-out infinite alternate; }
  .sls-sign.down { opacity:.55; }
  .sls-dot { fill:#fff; stroke:#111; stroke-width:2; }
  .sls-fx { position:absolute; inset:0; pointer-events:none; z-index:8; overflow:visible; }
  .sls-puff { position:absolute; font-size:44px; line-height:1; margin:-22px 0 0 -22px; animation:sls-puff .6s ease-out forwards; }
  .sls-word { position:absolute; left:50%; top:22%; transform:translate(-50%, -50%) rotate(-8deg); font-size:2.4rem; color:#ffd400; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; pointer-events:none; animation:sls-word 1.4s ease-out forwards; }
  .sls-word.meh { color:#fff; }
  /* Crabby Boss (his stage 2): a beach, the towers are sandcastles, and he stands guard on the right */
  .sls-stage.crab { background:linear-gradient(180deg, #8fdcff 0%, #d4f3ff 72%); }
  .sls-stage.crab::before { content:""; position:absolute; left:0; right:0; bottom:14%; height:7%; background:#3fb6e8; border-top:4px solid #fff; pointer-events:none; }
  .sls-stage.crab .sls-ground { background:#f2cf7f; background-image:radial-gradient(circle, #e2b35c 3px, transparent 4px); background-size:22px 22px; }
  .sls-stage.crab .sls-block { background:linear-gradient(180deg, #f7d58a, #e2ae55); }
  .sls-stage.crab .sls-block::after { background:rgba(150,95,30,.35); }
  .sls-crab { position:absolute; left:0; top:0; z-index:4; pointer-events:none; }
  .sls-cbub { position:absolute; left:50%; bottom:100%; transform:translateX(-50%); padding:3px 10px; background:#fff; border:3px solid #111; border-radius:12px;
    font-size:1.1rem; white-space:nowrap; animation:sls-cbub .3s cubic-bezier(.2,1.8,.4,1) both; }
  @keyframes sls-cbub { from { transform:translateX(-50%) scale(.2); } }
  @keyframes sls-glow { from { box-shadow:0 0 0 4px #fff, 0 0 0 8px #00b86b; } to { box-shadow:0 0 0 7px #fff, 0 0 0 14px #00b86b; } }
  @keyframes sls-puff { from { transform:scale(.4); opacity:1; } to { transform:scale(1.8); opacity:0; } }
  @keyframes sls-word { from { opacity:1; transform:translate(-50%, -50%) rotate(-8deg) scale(.5); } 20% { transform:translate(-50%, -60%) rotate(-8deg) scale(1.15); }
    80% { opacity:1; } to { opacity:0; transform:translate(-50%, -90%) rotate(-8deg); } }
  @media (prefers-reduced-motion: reduce) { .sls-word, .sls-puff, .sls-sign.glow { animation:none !important; } }
  `;
  function injectCss() {
    if (document.getElementById("sls-css")) return;
    const s = document.createElement("style"); s.id = "sls-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  registerMicrogame({
    id: "sling-smash",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 20000,   // 3 shots, each a pull, a flight and a crash
    input: "drag",
    tutorial: true,
    bossArt: ["crab"], // Boss Battle: Crabby Boss's stage 2 (the towers are his sandcastles)

    start(ctx) {
      injectCss();
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { tone, sweep, noise } = ctx.sfx;
      const C = ctx.choiceRows(1, 3, { lowercase: true });
      const opts = C.rows[0];
      const heights = ctx.shuffle([1, 2, 3]);   // blocks under each sign: towers of different heights
      const crab = !!(window.Boss && window.Boss.fighting(ctx) === "crab");

      // ---------- Build ----------
      const wrap = document.createElement("div");
      wrap.className = "sls";
      const top = document.createElement("div");
      top.className = "sls-top";
      const card = document.createElement("button");
      card.className = "sls-card";
      card.setAttribute("aria-label", TEXT.cardLabel);
      card.innerHTML = '<span class="ct"></span>';
      card.firstChild.textContent = C.cardText;
      if (ctx.canSpeak && !C.listen) card.insertAdjacentHTML("beforeend", '<span class="spk">🔊</span>');
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); replay(); });
      const shotsBox = document.createElement("div");
      shotsBox.className = "sls-shots";
      const shotIcons = [];
      for (let i = 0; i < SHOTS; i++) {
        const m = window.Mascot.el("34px");
        m.classList.add("sls-shot");
        shotsBox.appendChild(m);
        shotIcons.push(m);
      }
      top.append(card, shotsBox);

      const stage = document.createElement("div");
      stage.className = "sls-stage";
      stage.innerHTML = LAND + '<div class="sls-cloud" style="left:30%;top:12%"></div><div class="sls-cloud" style="left:68%;top:22%;transform:scale(.7)"></div>';
      const ground = document.createElement("div"); ground.className = "sls-ground";
      const NS = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(NS, "svg"); svg.setAttribute("class", "sls-svg");
      const dotsG = document.createElementNS(NS, "g");
      const bandBack = document.createElementNS(NS, "path");
      const bandFront = document.createElementNS(NS, "path");
      [bandBack, bandFront].forEach((b) => { b.setAttribute("fill", "none"); b.setAttribute("stroke", "#3b2414"); b.setAttribute("stroke-width", "7"); b.setAttribute("stroke-linecap", "round"); });
      svg.append(dotsG, bandBack);
      const svgFront = document.createElementNS(NS, "svg"); svgFront.setAttribute("class", "sls-svg"); svgFront.style.zIndex = "6";
      svgFront.appendChild(bandFront);
      const fork = document.createElement("div"); fork.className = "sls-fork";
      const post = document.createElement("div"), armL = document.createElement("div"), armR = document.createElement("div");
      [post, armL, armR].forEach((p) => { p.className = "sls-wood"; fork.appendChild(p); });
      const meBox = document.createElement("div"); meBox.className = "sls-me";
      const spin = document.createElement("div"); spin.className = "sls-spin";
      const me = window.Mascot.el("var(--slz)");
      spin.appendChild(me); meBox.appendChild(spin);
      const fx = document.createElement("div"); fx.className = "sls-fx";

      const towers = opts.map((item, i) => {
        const t = document.createElement("div"); t.className = "sls-tower";
        const blocks = [];
        for (let b = 0; b < heights[i]; b++) { const bl = document.createElement("div"); bl.className = "sls-block"; t.appendChild(bl); blocks.push(bl); }
        const sign = document.createElement("div"); sign.className = "sls-sign";
        sign.textContent = item.text;
        t.appendChild(sign);
        return { el: t, blocks, sign, item, n: heights[i], down: false, x: 0, rect: null };
      });
      // Crabby Boss stands guard beside his sandcastles, on the right.
      let cb = null, cbox = null;
      if (crab) {
        stage.classList.add("crab");
        cbox = document.createElement("div"); cbox.className = "sls-crab";
        cb = window.Boss.el("crab", "var(--cbz)");
        cbox.appendChild(cb);
      }
      const crabMood = (m) => { if (cb) window.Boss.setMood(cb, m); };
      function crabSays(text) {
        if (!cbox) return;
        cbox.querySelector(".sls-cbub")?.remove();
        const b = document.createElement("div"); b.className = "sls-cbub"; b.textContent = text;
        cbox.appendChild(b);
        ctx.later(() => b.remove(), 1600);
      }
      stage.append(ground, svg, fork, ...towers.map((t) => t.el), ...(cbox ? [cbox] : []), meBox, svgFront, fx);
      wrap.append(top, stage);
      ctx.root.appendChild(wrap);

      // ---------- Layout ----------
      let W = 0, H = 0, gy = 0, mz = 60, r = 24, anchor = { x: 0, y: 0 }, armTip = 12, R = 100, g = 900, vMax = 900;
      let shots = SHOTS, done = false, flying = false, pulling = null, pos = { x: 0, y: 0 };
      function layout() {
        W = stage.clientWidth; H = stage.clientHeight;
        gy = H * 0.86;
        ground.style.height = `${H - gy}px`;
        mz = Math.max(50, Math.min(H * 0.2, W * 0.16, 110));
        r = mz * 0.42;
        stage.style.setProperty("--slz", `${mz}px`);
        anchor = { x: Math.max(mz * 0.9, W * 0.14), y: gy - Math.min(H * 0.3, mz * 2.1) };
        armTip = mz * 0.42;
        R = Math.min(W * 0.2, H * 0.28, 150);
        g = H * 1.7;
        vMax = Math.sqrt(g * W * 1.05);
        // the slingshot: post from the ground up, two arms spreading to the tips beside the anchor
        const pw = Math.max(16, mz * 0.28), forkY = anchor.y + mz * 0.55;
        post.style.cssText = `left:${anchor.x - pw / 2}px;top:${forkY}px;width:${pw}px;height:${gy - forkY + 4}px;`;
        const armH = forkY - anchor.y + pw * 0.6;
        armL.style.cssText = `left:${anchor.x - pw / 2}px;top:${anchor.y}px;width:${pw}px;height:${armH}px;transform-origin:50% 100%;transform:rotate(-24deg);`;
        armR.style.cssText = `left:${anchor.x - pw / 2}px;top:${anchor.y}px;width:${pw}px;height:${armH}px;transform-origin:50% 100%;transform:rotate(24deg);`;
        // the towers
        const bw = Math.max(46, Math.min(W * 0.13, H * 0.17, 100));
        const sw = Math.max(bw * 1.25, Math.min(W * 0.18, bw * 1.6)), sh = bw * 0.8, bh = Math.min(bw * 0.55, (gy - H * 0.3 - sh) / 3);
        const xs = crab ? [0.42, 0.57, 0.72] : [0.52, 0.71, 0.9];   // (closer together with Crabby on the right)
        towers.forEach((t, i) => {
          t.x = W * xs[i] - (i === 2 ? Math.max(0, W * xs[2] + sw / 2 + 6 - W) : 0);
          t.blocks.forEach((bl, b) => { bl.style.cssText = `left:${t.x - bw / 2}px;top:${gy - (b + 1) * bh}px;width:${bw}px;height:${bh}px;`; });
          const st = gy - t.n * bh - sh;
          if (!t.down) t.sign.style.cssText = `left:${t.x - sw / 2}px;top:${st}px;width:${sw}px;height:${sh}px;` +
            `font-size:${Math.min(sh * 0.78, (sw * 0.86) / (Math.max(1, t.item.text.length) * 0.6))}px;`;
          if (t.item.kind === "pic") t.sign.style.fontSize = `${sh * 0.66}px`;
          t.rect = { l: t.x - sw / 2, r: t.x + sw / 2, t: st, b: gy };
        });
        if (cbox) {
          const cbz = Math.max(70, Math.min(W * 0.19, H * 0.36, 170));
          stage.style.setProperty("--cbz", `${cbz}px`);
          cbox.style.transform = `translate(${W - cbz - 6}px, ${gy - cbz * 0.9}px)`;   // feet on the sand
        }
        if (!flying) place(pulling ? pulled(pulling.v) : anchor);
        drawBands();
      }
      function place(p) { pos = p; meBox.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`; }
      function drawBands() {
        const back = flying ? null : pos;
        const L = { x: anchor.x - armTip * 1.05, y: anchor.y + 4 }, Rr = { x: anchor.x + armTip * 1.05, y: anchor.y + 4 };
        const p = back || anchor;
        bandBack.setAttribute("d", `M${Rr.x},${Rr.y} L${p.x},${p.y + r * 0.3}`);
        bandFront.setAttribute("d", `M${L.x},${L.y} L${p.x},${p.y + r * 0.3}`);
      }

      // ---------- Physics ----------
      // pull: the drag vector (from the press to the finger), clamped to R. Launch is the opposite way.
      function clampPull(dx, dy) { const d = Math.hypot(dx, dy); const k = d > R ? R / d : 1; return { x: dx * k, y: dy * k }; }
      // (a big downward pull is full power, but you stay sitting just above the ground)
      const PULL_GAIN = 1.5;   // a short finger drag is a long pull: little hands, and the screen edge, come fast
      function pulled(v) { return { x: anchor.x + v.x, y: Math.min(anchor.y + v.y, gy - r * 1.15) }; }
      function launchVel(v) { const s = vMax / R; return { vx: -v.x * s, vy: -v.y * s }; }
      function hitTower(p, rad) {
        for (const t of towers) {
          if (t.down) continue;
          const q = t.rect, cx = Math.max(q.l, Math.min(p.x, q.r)), cy = Math.max(q.t, Math.min(p.y, q.b));
          if (Math.hypot(p.x - cx, p.y - cy) < rad) return t;
        }
        return null;
      }
      // One physics step; returns "tower", "ground", "gone" or null.
      function step(s) {
        s.vy += g * DT; s.x += s.vx * DT; s.y += s.vy * DT;
        if (!s.hit) { const t = hitTower(s, r * 1.05); if (t) { s.hit = t; return "tower"; } }
        if (s.y + r >= gy) return "ground";
        if (s.x > W + r * 2 || s.x < -r * 2 || s.y > H + r * 2) return "gone";
        return null;
      }
      // Where would this pull go? (preview dots, and the tutorial's aim)
      function predict(v, maxT) {
        const s = { ...pulled(v), ...launchVel(v) }, pts = [];
        for (let i = 0; i * DT < maxT; i++) {
          const e = step(s);
          if (i % 7 === 0) pts.push({ x: s.x, y: s.y });
          if (e) return { pts, hit: e === "tower" ? s.hit : null };
        }
        return { pts, hit: null };
      }
      function drawDots(v) {
        dotsG.textContent = "";
        if (!v || Math.hypot(v.x, v.y) < 12) return;
        predict(v, 0.75).pts.forEach((p, i) => {
          const c = document.createElementNS(NS, "circle");
          c.setAttribute("cx", p.x.toFixed(1)); c.setAttribute("cy", p.y.toFixed(1)); c.setAttribute("r", Math.max(3, 7 - i * 0.25).toFixed(1));
          c.setAttribute("class", "sls-dot");
          dotsG.appendChild(c);
        });
      }

      // ---------- Input: drag anywhere in the stage pulls the band ----------
      function down(e) {
        if (done || flying || ctx.ended || shots <= 0 || pulling) return;
        e.preventDefault();
        try { stage.setPointerCapture(e.pointerId); } catch (_) { /* demo pointer */ }
        pulling = { id: e.pointerId, x0: e.clientX, y0: e.clientY, v: { x: 0, y: 0 } };
        tone(300, 0.05, "triangle", 0.05);
      }
      function move(e) {
        if (!pulling || e.pointerId !== pulling.id) return;
        pulling.v = clampPull((e.clientX - pulling.x0) * PULL_GAIN, (e.clientY - pulling.y0) * PULL_GAIN);
        if (pulling.v.x > 0) pulling.v.x *= 0.3;   // pulling forward makes no sense: keep it behind the sling
        place(pulled(pulling.v));
        drawBands();
        drawDots(pulling.v);
      }
      function up(e) {
        if (!pulling || e.pointerId !== pulling.id) return;
        const v = pulling.v;
        pulling = null;
        dotsG.textContent = "";
        if (done || ctx.ended || Math.hypot(v.x, v.y) < R * 0.18) { place(anchor); drawBands(); return; }   // too small a pull: snap back
        fire(v);
      }
      stage.addEventListener("pointerdown", down);
      stage.addEventListener("pointermove", move);
      stage.addEventListener("pointerup", up);
      stage.addEventListener("pointercancel", up);

      // ---------- A shot ----------
      function fire(v) {
        flying = true; ctx.pauseTimer(6000); // the clock waits until you're back in the slingshot
        shots--;
        shotIcons[SHOTS - 1 - shots].classList.add("used");
        sweep(220, 900, 0.18, "square", 0.08);   // thwang
        const s = { x: pos.x, y: pos.y, ...launchVel(v), hit: null };
        let acc = 0, last = performance.now(), ang = 0, bounces = 0, crashed = null;
        drawBands();
        bandBack.setAttribute("d", ""); bandFront.setAttribute("d", "");
        const restBands = () => ctx.later(() => drawBandsRest(), 120);
        restBands();
        (function go(now) {
          if (done && !crashed) return;
          acc += Math.min(0.05, (now - last) / 1000); last = now;
          let end = null;
          while (acc >= DT && !end) {
            acc -= DT;
            const e = step(s);
            if (e === "tower") {
              crashed = s.hit;
              topple(s.hit, s.vx);
              s.vx = -s.vx * 0.25; s.vy *= 0.3;
            } else if (e === "ground") {
              s.y = gy - r;
              if (Math.abs(s.vy) < 120 || bounces >= 2) end = "rest";
              else { s.vy = -s.vy * 0.35; s.vx *= 0.55; bounces++; tone(180, 0.05, "sine", 0.06); }
            } else if (e === "gone") end = "gone";
          }
          ang += s.vx * 0.02 * (reduceMotion ? 0 : 1);
          place({ x: s.x, y: s.y });
          spin.style.transform = `rotate(${end ? 0 : ang.toFixed(0)}deg)`;
          if (!end) { ctx.raf(go); return; }
          landed(crashed, end);
        })(last);
      }
      function drawBandsRest() {
        const L = { x: anchor.x - armTip * 1.05, y: anchor.y + 4 }, Rr = { x: anchor.x + armTip * 1.05, y: anchor.y + 4 };
        bandBack.setAttribute("d", `M${Rr.x},${Rr.y} L${anchor.x},${anchor.y + r * 0.3}`);
        bandFront.setAttribute("d", `M${L.x},${L.y} L${anchor.x},${anchor.y + r * 0.3}`);
      }
      // The tower crashes down: every block and the sign tumble away and land on the ground.
      function topple(t, vx) {
        t.down = true;
        const dir = vx >= 0 ? 1 : -1;
        noise(0.35, "lowpass", 1400, 200, 0.5); tone(140, 0.12, "square", 0.08); tone(110, 0.15, "square", 0.07, 0.08);   // wooden CRASH
        const puff = document.createElement("div");
        puff.className = "sls-puff"; puff.textContent = "💥";
        puff.style.left = `${pos.x}px`; puff.style.top = `${pos.y}px`;
        fx.appendChild(puff);
        const parts = [...t.blocks, t.sign];
        parts.forEach((p, i) => {
          const b = p.getBoundingClientRect(), sb = stage.getBoundingClientRect();
          const fall = gy - (b.bottom - sb.top);
          const dx = dir * (20 + i * 22 + Math.random() * 30);
          const rot = dir * (60 + Math.random() * 60) * (p === t.sign ? 0.25 : 1);   // the sign stays readable
          p.animate([{ transform: "none" }, { transform: `translate(${dx * 0.6}px, ${-20 - i * 6}px) rotate(${rot * 0.5}deg)`, offset: 0.3 },
            { transform: `translate(${dx}px, ${fall}px) rotate(${rot}deg)` }],
          { duration: reduceMotion ? 1 : 650 + i * 60, easing: "ease-in", fill: "forwards" });
        });
        if (t.item.right) win(t);
        else {
          t.sign.classList.add("down");
          if (cb) { crabMood("laugh"); crabSays(TEXT.crabHaha); ctx.later(() => { if (!done) crabMood(null); }, 1200); }
        }
      }
      function landed(crashed, end) {
        if (done) return;
        if (crashed && !crashed.item.right) { word(TEXT.oops, true); sweep(500, 300, 0.2, "triangle", 0.06); }
        else if (!crashed) word(TEXT.miss, true);
        if (shots <= 0) { ctx.later(lost, 500); return; }
        ctx.later(reload, end === "gone" ? 250 : 600);
      }
      function reload() {
        if (done || ctx.ended) return;
        // pop back into the slingshot
        const from = { ...pos }, t0 = performance.now(), ms = reduceMotion ? 1 : 420;
        sweep(300, 700, 0.15, "square", 0.06);
        (function go(now) {
          const k = Math.min(1, (now - t0) / ms);
          place({ x: from.x + (anchor.x - from.x) * k, y: from.y + (anchor.y - from.y) * k - Math.sin(k * Math.PI) * H * 0.25 });
          if (k < 1) { ctx.raf(go); return; }
          flying = false; ctx.pauseTimer(0);
          drawBands();
        })(t0);
      }
      function win(t) {
        done = true;
        ctx.freezeTimer();
        ctx.win();
        t.sign.classList.add("right");
        word(TEXT.crash, false);
        window.Mascot.mood(me, "cheer");
        if (cb) {
          // His own castle-shell crumbles too, and he cries.
          crabMood("hurt"); crabSays(TEXT.crabNo);
          const cas = cb.querySelector(".bx-castle"), flag = cb.querySelector(".bx-flag");
          ctx.later(() => [cas, flag].forEach((x) => x && x.animate([{ transform: "none", opacity: 1 }, { transform: "scale(1.1, .15) translateY(40%)", opacity: 0.2 }], { duration: 600, easing: "ease-in", fill: "forwards" })), 300);
          ctx.later(() => crabMood("cry"), 800);
        }
        [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "triangle", 0.1, 0.15 + i * 0.08));
        ctx.later(() => ctx.confetti(fx, t.x, gy - H * 0.2, { count: 90 }), 250);
        ctx.later(() => ctx.say(C.answer), 300);
      }
      function showRight() { towers.forEach((t) => { if (t.item.right && !t.down) t.sign.classList.add("right", "glow"); }); }
      function lost() {
        if (done) return;
        done = true;
        ctx.lose();
        window.Mascot.mood(me, "sad");
        if (cb) { crabMood("laugh"); crabSays(TEXT.crabHaha); }
        showRight();
        ctx.say(C.answer);
      }
      function word(text, meh) {
        const w = document.createElement("div");
        w.className = "sls-word" + (meh ? " meh" : "");
        w.textContent = text;
        fx.appendChild(w);
        ctx.later(() => w.remove(), 1500);
      }
      function replay() { if (!done) ctx.say(C.prompt); }

      ctx.onTimeout(() => { done = true; pulling = null; dotsG.textContent = ""; window.Mascot.mood(me, "sad"); if (cb) { crabMood("laugh"); crabSays(TEXT.crabHaha); } showRight(); ctx.say(C.answer); });
      function onKey(e) { if (e.key === " ") { e.preventDefault(); replay(); } }
      document.addEventListener("keydown", onKey);

      layout();
      place(anchor);
      drawBands();
      const ro = new ResizeObserver(() => { if (!flying) layout(); });
      ro.observe(stage);
      ctx.say(C.prompt);
      ctx.reveal(card);
      // root coordinates of a stage point (the hint and the tutorial finger work in root px)
      const toRoot = (p) => { const a = stage.getBoundingClientRect(), b = ctx.root.getBoundingClientRect(); return { x: p.x + a.left - b.left + 5, y: p.y + a.top - b.top + 5 }; };
      ctx.later(() => { if (!done) ctx.hint(toRoot(anchor), toRoot({ x: anchor.x - R * 0.7, y: anchor.y + R * 0.4 })); }, 80);

      // Tutorial: point at the card, then pull back along a line that hits the right tower.
      function aim() {
        const right = towers.find((t) => t.item.right);
        let best = null;
        for (let a = 15; a <= 75 && !best; a += 2) {
          for (let k = 0.3; k <= 1.001; k += 0.02) {
            const rad = (a * Math.PI) / 180, v = { x: -Math.cos(rad) * R * k, y: Math.sin(rad) * R * k };
            if (predict(v, 4).hit === right) { best = v; break; }
          }
        }
        return best || { x: -R * 0.8, y: R * 0.5 };
      }
      ctx.tutorial(C.target, async (f) => {
        await f.point(card, 800);
        while (!done) {
          await f.until(() => !flying || done, 4000);
          if (done) break;
          const v = aim();
          await f.drag(toRoot(anchor), toRoot({ x: anchor.x + v.x / PULL_GAIN, y: anchor.y + v.y / PULL_GAIN }), 900, 400);
          await f.until(() => done || !flying, 4000);
        }
        await f.until(() => done, 3000);
      });
      return () => { done = true; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
