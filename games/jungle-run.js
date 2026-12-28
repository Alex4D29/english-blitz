// JUNGLE RUN — a turn-left-or-right runner (the teacher's idea, a take on the endless-runner genre; "Maze Run" was
// already taken by the tatami maze). Your explorer runs away from you down a stone jungle path, drawn in a canvas in
// perspective. The path ends at a T: a sign on each side. Swipe or tap that way (or tap the sign, or ← →): the right
// way and you whoosh round the corner onto the next path; the wrong way is a dead end: BONK! into the hedge, a dizzy
// second, and the same junction again (signs reshuffled). After 3 right turns the path runs out at a CLIFF: the
// explorer runs straight off, hangs in the air, looks down, looks at you, waves… and drops (whistle, tiny puff far
// below). Only then is the win reported (the clock stops at the last turn).
// 2026-12-12 (your ideas): 5 turns to win (a star game with its own music), and nothing is shown until you reach
// the junction: then a big wooden sign on the hedge shows that junction's target (a NEW one each time,
// ctx.choiceSteps) and the voice says it; tap the big sign to hear it again. Turning a corner, the explorer is
// seen from the side.
(function () {
  const TEXT = {
    name: { en: "Jungle Run" },
    icon: "🏃",
    howTo: { en: {
      steps: [
        ["🪧", "At the end of the path, look at the big sign."],
        ["↔️", "Swipe or tap the way that matches it."],
        ["🏁", "Turn the right way 5 times!"],
      ],
      tips: ["The wrong way has a BOMB! Only one try.", "Tap the big sign to hear it again."],
    } },
    instruction: { en: "RUN AND\nTURN!" },
    cardLabel: "The big sign. Tap to hear it again.",
    turn: ["THIS WAY!", "ZOOM!", "WHEEE!"],
    boom: "BOOM!",
    uhoh: "UH-OH…",
  };
  const STEPS = 5, ZN = 1.2, START = 15, STOP = 3.3, CLIFF_STOP = 2.4, TURN_AT = 0.55, BOMB_STOP = 1.75;

  const CSS = `
  .jr { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding-bottom:6px; }
  .jr-top { flex:none; display:flex; align-items:center; gap:10px; }
  .jr-card { padding:4px 16px; background:#fff; border:5px solid #111; border-radius:16px; box-shadow:0 5px 0 #111; font:inherit; color:#111; font-size:clamp(1.8rem, 8vw, 2.8rem);
    line-height:1.05; cursor:pointer; touch-action:manipulation; display:flex; align-items:center; gap:6px; white-space:nowrap; }
  .jr-card .spk { font-size:.45em; }
  .jr-pips { display:flex; gap:4px; }
  .jr-pip { width:26px; height:26px; border:3px solid #111; border-radius:50%; background:#fff; display:flex; align-items:center; justify-content:center; font-size:14px; line-height:1; }
  .jr-pip.on { background:#7ee07e; } .jr-pip.on::after { content:"✔"; }
  .jr-stage { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:#8fd8ff; touch-action:none; cursor:pointer; }
  .jr-cv { position:absolute; inset:0; width:100%; height:100%; display:block; }
  .jr-clip { position:absolute; left:0; right:0; top:0; bottom:0; overflow:hidden; pointer-events:none; z-index:4; }
  /* The explorer (--rz): seen from behind while running (backpack), turns round to face you at the cliff */
  .jr-run { position:absolute; left:0; top:0; width:var(--rz); height:calc(var(--rz) * 1.2); }
  .jr-in { position:absolute; inset:0; }
  .jr-in > * { position:absolute; box-sizing:border-box; }
  .jr-leg { bottom:0; width:20%; height:30%; background:#ff8a1f; border:4px solid #111; border-radius:40% 40% 50% 50%; }
  .jr-leg.l { left:24%; animation:jr-step .26s ease-in-out infinite alternate; } .jr-leg.r { right:24%; animation:jr-step .26s ease-in-out infinite alternate-reverse; }
  .jr-arm { top:44%; width:18%; height:30%; background:#ff8a1f; border:4px solid #111; border-radius:50%; }
  .jr-arm.l { left:-4%; transform-origin:80% 10%; animation:jr-swing .26s ease-in-out infinite alternate; } .jr-arm.r { right:-4%; transform-origin:20% 10%; animation:jr-swing .26s ease-in-out infinite alternate-reverse; }
  .jr-body { left:6%; right:6%; top:16%; bottom:18%; background:#ff8a1f; border:4px solid #111; border-radius:50%; }
  .jr-pack { left:24%; right:24%; top:42%; height:34%; background:#8a5a2b; border:4px solid #111; border-radius:30%; }
  .jr-pack::after { content:""; position:absolute; left:15%; right:15%; top:20%; height:22%; background:#b07a40; border:3px solid #111; border-radius:6px; }
  .jr-hat { left:-2%; right:-2%; top:6%; height:16%; background:#d8c08a; border:4px solid #111; border-radius:50%; }
  .jr-hat::before { content:""; position:absolute; left:22%; right:22%; bottom:40%; height:180%; background:#d8c08a; border:4px solid #111; border-bottom:none; border-radius:50% 50% 10% 10%; }
  .jr-hat::after { content:""; position:absolute; left:22%; right:22%; bottom:40%; height:30%; background:#7a4b22; }
  .jr-face { left:12%; right:12%; top:26%; height:46%; display:none; }
  .jr-run.front .jr-face { display:block; } .jr-run.front .jr-pack { display:none; }
  .jr-eye { position:absolute; top:0; width:42%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; overflow:hidden; }
  .jr-eye.l { left:2%; } .jr-eye.r { right:6%; width:34%; top:6%; }
  .jr-eye i { position:absolute; left:28%; top:28%; width:46%; aspect-ratio:1; background:#111; border-radius:50%; transition:transform .3s; }
  .jr-run.down .jr-eye i { transform:translateY(55%); }
  .jr-run.look .jr-eye i { transform:translate(0, -10%) scale(.6); }
  .jr-mouth { position:absolute; left:30%; right:30%; top:62%; height:24%; background:#7a1020; border:3px solid #111; border-radius:50%; }
  .jr-run.look .jr-mouth { left:40%; right:40%; }
  .jr-run.stop .jr-leg, .jr-run.stop .jr-arm { animation-duration:.9s; }
  .jr-run.hover .jr-leg, .jr-run.hover .jr-arm { animation-duration:.08s; }
  .jr-run.wave .jr-arm.r { animation:jr-wave .3s ease-in-out infinite alternate; }
  .jr-run.dizzy .jr-in { animation:jr-shake .5s ease-in-out 2; }
  .jr-run.burnt .jr-in { filter:brightness(.35) saturate(.4); }
  .jr-run.sad .jr-leg, .jr-run.sad .jr-arm { animation:none; }
  .jr-sign { position:absolute; z-index:5; display:flex; flex-direction:column; align-items:center; pointer-events:auto; touch-action:none; }
  .jr-plate { padding:4px 12px; background:#fff3cf; border:5px solid #5a3410; border-radius:12px; box-shadow:0 4px 0 #5a3410; font-weight:900; color:#111; line-height:1.1; white-space:nowrap;
    display:flex; align-items:center; gap:6px; }
  .jr-arrow { font-size:.8em; color:#5a3410; }
  .jr-post { width:12px; height:30px; background:#7a4b22; border:3px solid #111; border-top:none; }
  .jr-sign.pop { animation:jr-pop .3s ease-out; }
  .jr-sign.right .jr-plate { box-shadow:0 0 0 4px #fff, 0 0 0 9px #00b86b; }
  .jr-sign.no { filter:grayscale(1); opacity:.6; }
  /* The big wooden sign at the junction, on the hedge: that junction's target */
  .jr-big { position:absolute; left:50%; z-index:5; display:flex; flex-direction:column; align-items:center; transform:translateX(-50%); pointer-events:auto; touch-action:none; cursor:pointer; }
  .jr-big .jr-bplate { padding:6px 22px; background:#c98a4a; border:6px solid #5a3410; border-radius:14px; box-shadow:0 6px 0 #5a3410, inset 0 0 0 4px #e0a868;
    font-weight:900; color:#2a1606; line-height:1.05; white-space:nowrap; display:flex; align-items:center; gap:8px; }
  .jr-big .spk { font-size:.4em; }
  .jr-big .jr-legs { display:flex; justify-content:space-between; width:50%; }
  .jr-big .jr-legs i { width:14px; height:26px; background:#7a4b22; border:3px solid #111; border-top:none; }
  .jr-big.pop { animation:jr-bpop .35s ease-out; }
  @keyframes jr-bpop { from { scale:.3; } 70% { scale:1.15; } to { scale:1; } }
  /* Turning a corner: the explorer from the side (drawn facing right; .l flips it) */
  .jr-run.side.l .jr-in { transform:scaleX(-1); }
  .jr-run.side .jr-body { left:20%; right:20%; }
  .jr-run.side .jr-pack { left:-2%; right:auto; width:34%; top:34%; height:42%; }
  .jr-run.side .jr-face { display:block; left:44%; right:-4%; top:24%; height:44%; }
  .jr-run.side .jr-eye.l, .jr-run.side .jr-arm.l { display:none; }
  .jr-run.side .jr-eye.r { left:28%; right:auto; top:0; width:50%; }
  .jr-run.side .jr-eye i { transform:translateX(35%); }
  .jr-run.side .jr-mouth { left:58%; right:4%; top:64%; height:20%; }
  .jr-run.side .jr-arm.r { right:auto; left:40%; transform-origin:50% 10%; z-index:1; }
  .jr-run.side .jr-leg { left:38%; right:auto; transform-origin:50% 0; animation:jr-stride .2s ease-in-out infinite alternate; }
  .jr-run.side .jr-leg.r { animation-direction:alternate-reverse; }
  .jr-run.side .jr-hat { left:6%; right:-10%; }
  @keyframes jr-stride { from { rotate:-32deg; } to { rotate:32deg; } }
  .jr-fx { position:absolute; inset:0; pointer-events:none; z-index:8; overflow:visible; }
  .jr-word { position:absolute; transform:translate(-50%, -50%) rotate(-8deg); font-size:2rem; color:#7ee07e; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:jr-word 1.1s ease-out forwards; }
  .jr-word.bad { color:#ff6b3d; } .jr-word.big { font-size:2.6rem; color:#fff; animation-duration:1.6s; }
  .jr-bit { position:absolute; line-height:1; pointer-events:none; }
  @keyframes jr-step { from { translate:0 0; } to { translate:0 -22%; } }
  @keyframes jr-swing { from { rotate:-35deg; } to { rotate:35deg; } }
  @keyframes jr-wave { from { rotate:-150deg; } to { rotate:-110deg; } }
  @keyframes jr-shake { 25% { rotate:-14deg; } 75% { rotate:14deg; } }
  @keyframes jr-pop { from { scale:.3; } 70% { scale:1.15; } to { scale:1; } }
  @keyframes jr-word { from { opacity:1; scale:.5; } 25% { scale:1.15; } 75% { opacity:1; } to { opacity:0; translate:0 -40px; } }
  @media (prefers-reduced-motion: reduce) { .jr-in > *, .jr-word, .jr-sign.pop { animation:none !important; } }
  `;
  function injectCss() { if (document.getElementById("jr-css")) return; const s = document.createElement("style"); s.id = "jr-css"; s.textContent = CSS; document.head.appendChild(s); }

  registerMicrogame({
    id: "jungle-run",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 25000,   // 5 junctions (15 s for 3 before); thinking time only: the clock holds still while the explorer runs (runMs)
    input: "tap",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1, pace = 0.6 + 0.4 * speed;
      const { tone, sweep, noise } = ctx.sfx;
      const S = ctx.choiceSteps(STEPS, 2, { lowercase: true });   // a NEW target at each junction (one try each)
      let st = S[0];

      const wrap = document.createElement("div");
      wrap.className = "jr";
      const top = document.createElement("div");
      top.className = "jr-top";
      // The big sign (it only shows at a junction)
      const card = document.createElement("div");
      card.className = "jr-big";
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", TEXT.cardLabel);
      card.innerHTML = '<div class="jr-bplate"><span class="ct"></span></div><div class="jr-legs"><i></i><i></i></div>';
      if (ctx.canSpeak) card.firstChild.insertAdjacentHTML("beforeend", '<span class="spk">🔊</span>');
      card.style.display = "none";
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); ctx.say(st.prompt); });
      const pips = document.createElement("div");
      pips.className = "jr-pips";
      pips.innerHTML = '<span class="jr-pip"></span>'.repeat(STEPS);
      top.append(pips);
      const stage = document.createElement("div");
      stage.className = "jr-stage";
      const cv = document.createElement("canvas");
      cv.className = "jr-cv";
      const clip = document.createElement("div");
      clip.className = "jr-clip";
      const run = document.createElement("div");
      run.className = "jr-run";
      run.innerHTML = '<div class="jr-in"><div class="jr-leg l"></div><div class="jr-leg r"></div><div class="jr-arm l"></div><div class="jr-arm r"></div><div class="jr-body"></div>' +
        '<div class="jr-pack"></div><div class="jr-face"><div class="jr-eye l"><i></i></div><div class="jr-eye r"><i></i></div><div class="jr-mouth"></div></div><div class="jr-hat"></div></div>';
      clip.appendChild(run);
      const signs = [0, 1].map((side) => {
        const s = document.createElement("div");
        s.className = "jr-sign";
        s.innerHTML = `<div class="jr-plate">${side ? "" : '<span class="jr-arrow">◀</span>'}<span class="tx"></span>${side ? '<span class="jr-arrow">▶</span>' : ""}</div><div class="jr-post"></div>`;
        s.style.display = "none";
        s.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); choose(side); });
        return s;
      });
      const fx = document.createElement("div");
      fx.className = "jr-fx";
      stage.append(cv, clip, card, ...signs, fx);
      wrap.append(top, stage);
      ctx.root.appendChild(wrap);
      const g = cv.getContext("2d");

      // How long the explorer takes to run a stretch of path (it moves at 5 × pace units a second)
      const runMs = (dz) => (dz / (5 * pace)) * 1000;
      let W = 0, H = 0, hy = 0, rz = 80, dpr = 1;
      function layout() {
        W = stage.clientWidth; H = stage.clientHeight; hy = H * 0.3;
        dpr = Math.min(2, window.devicePixelRatio || 1);
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
        rz = Math.max(56, Math.min(H * 0.22, W * 0.2, 120));
        stage.style.setProperty("--rz", `${rz}px`);
        const fs = Math.max(22, Math.min(W * 0.075, H * 0.1, 46));
        signs.forEach((s, i) => {
          s.style.fontSize = `${fs}px`;
          s.style[i ? "right" : "left"] = "3%"; s.style[i ? "left" : "right"] = "auto";
          s.style.top = `${H * 0.3}px`;
        });
        card.style.fontSize = `${Math.max(30, Math.min(W * 0.11, H * 0.13, 64))}px`;
        card.style.bottom = `${H - (hy + (H - hy) * (ZN / STOP)) + 4}px`;   // stands where the path meets the cross path
        fitSigns();
      }
      const Y = (z) => hy + (H - hy) * (ZN / z);
      const HW = (z) => W * 0.3 * (ZN / z);

      // ---------- The world ----------
      let phase = "wait", zEnd = START, s = 0, step = 0, opts = null, cliff = false, bomb = false, chosen = -1, runX = 0, runY = 0, runS = 1, fall = 0;
      function deal() {
        st = S[Math.min(step, S.length - 1)];
        const row = st.row;
        card.querySelector(".ct").textContent = st.listen ? st.target.text : st.cardText;
        opts = ctx.shuffle([row.find((o) => o.right), row.find((o) => !o.right)]);
        signs.forEach((sg, i) => {
          sg.querySelector(".tx").textContent = opts[i].text;
          sg.classList.remove("no", "right");
        });
        fitSigns();
      }
      function fitSigns() {
        if (!opts) return;
        signs.forEach((sg, i) => {
          const tx = sg.querySelector(".tx");
          tx.style.fontSize = opts[i].kind === "word" ? `${Math.min(1, 5 / Math.max(3, [...opts[i].text].length))}em` : "1em";
        });
        const ct = card.querySelector(".ct"), n = [...ct.textContent].length;
        ct.style.fontSize = n > 3 ? `${Math.max(0.5, 3.4 / n)}em` : "1em";
      }
      function showSigns(on) {
        [card, ...signs].forEach((sg) => { sg.style.display = on ? "" : "none"; if (on) { sg.classList.remove("pop"); void sg.offsetWidth; sg.classList.add("pop"); } });
        if (on) ctx.say(st.prompt);
      }

      // Little things drawn on the canvas
      function eyes(x, y, r) {
        [[-1.2, 1], [1.2, 0.85]].forEach(([a, k]) => { g.fillStyle = "#fff"; g.strokeStyle = "#111"; g.lineWidth = Math.max(1, r * 0.25); g.beginPath(); g.arc(x + a * r, y, r * k, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#111"; g.beginPath(); g.arc(x + a * r * 0.85, y + r * 0.1, r * k * 0.45, 0, 7); g.fill(); });
      }
      function flower(x, y, r, c) {
        g.fillStyle = c; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.257) * r, y + Math.sin(k * 1.257) * r, r * 0.75, 0, 7); g.fill(); }
        g.fillStyle = "#ffb000"; g.beginPath(); g.arc(x, y, r * 0.55, 0, 7); g.fill();
      }
      function palm(x, y, sc, side) {
        const u = W * 0.05 * sc, tx = x - side * u * 0.8, ty = y - u * 7;
        g.strokeStyle = "#111"; g.lineCap = "round"; g.lineWidth = u * 0.95; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + side * u * 0.6, y - u * 4, tx, ty); g.stroke();
        g.strokeStyle = "#a9743c"; g.lineWidth = u * 0.95 - Math.max(2, 5 * sc); g.stroke();
        g.lineWidth = Math.max(1, 2.5 * sc); g.strokeStyle = "#111";
        [[-3.4, 1.2], [3.4, 1.2], [-2.9, -1.1], [2.9, -1.1], [0, -2.4]].forEach(([a, b], k) => { g.fillStyle = k % 2 ? "#2f9e44" : "#46c25c"; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + a * u * 0.45 - b * u * 0.3, ty + b * u * 0.4 - u * 1.5, tx + a * u, ty + b * u); g.quadraticCurveTo(tx + a * u * 0.5 + (a ? 0 : u), ty + b * u * 0.5 + u * 0.15, tx, ty); g.fill(); g.stroke(); });
        g.fillStyle = "#8a5a2b"; [[-0.35, 0.3], [0.4, 0.35]].forEach(([a, b]) => { g.beginPath(); g.arc(tx + a * u, ty + b * u, u * 0.4, 0, 7); g.fill(); g.stroke(); });
      }

      function draw() {
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        const yEnd = Y(zEnd);
        // sky (down to the cliff edge when there is one)
        const skyB = cliff ? yEnd : hy;
        const sky = g.createLinearGradient(0, 0, 0, skyB);
        sky.addColorStop(0, "#5cc4ff"); sky.addColorStop(1, cliff ? "#dff4ff" : "#c8ecff");
        g.fillStyle = sky; g.fillRect(0, 0, W, skyB + 1);
        if (cliff) {
          // far canyon walls in the haze
          g.fillStyle = "#e3a77a";
          g.beginPath(); g.moveTo(0, hy + 30); g.lineTo(W * 0.1, hy - 10); g.lineTo(W * 0.28, hy - 10); g.lineTo(W * 0.34, hy + 20); g.lineTo(W * 0.6, hy + 25);
          g.lineTo(W * 0.68, hy - 20); g.lineTo(W * 0.9, hy - 20); g.lineTo(W, hy + 10); g.lineTo(W, hy + 60); g.lineTo(0, hy + 60); g.fill();
          g.fillStyle = "rgba(223,244,255,.6)"; g.fillRect(0, hy + 10, W, yEnd - hy);
        } else {
          // a volcano, then distant jungle hills
          g.lineJoin = "round"; g.strokeStyle = "#111"; g.lineWidth = 3;
          const vx = W * 0.5, vw = H * 0.34, vh = H * 0.26;
          g.fillStyle = "#a58bbd"; g.beginPath(); g.moveTo(vx - vw, hy); g.lineTo(vx - vw * 0.22, hy - vh); g.lineTo(vx + vw * 0.22, hy - vh); g.lineTo(vx + vw, hy); g.fill(); g.stroke();
          g.fillStyle = "#ff6b3d"; g.beginPath(); g.moveTo(vx - vw * 0.22, hy - vh); g.lineTo(vx + vw * 0.22, hy - vh); g.lineTo(vx + vw * 0.34, hy - vh * 0.82); g.lineTo(vx + vw * 0.12, hy - vh * 0.68); g.lineTo(vx, hy - vh * 0.84); g.lineTo(vx - vw * 0.16, hy - vh * 0.6); g.lineTo(vx - vw * 0.32, hy - vh * 0.84); g.closePath(); g.fill(); g.stroke();
          g.fillStyle = "#3d9a4f";
          for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(((i * W) / 5 - s * 2) % (W * 1.4) + (s * 2 > 0 ? W * 0.2 : 0), hy, Math.min(W * 0.12, H * 0.13), Math.PI, 0); g.fill(); }
        }
        // jungle floor
        g.fillStyle = "#2f7d3b"; g.fillRect(0, skyB, W, H - skyB);
        // the path, in bands that rush toward you
        const zTop = zEnd;
        const frac = s % 1;
        for (let z = ZN; z < zTop; ) {
          const zi = Math.floor(z + frac) - frac + 1;
          const z2 = Math.min(zTop, Math.max(z + 0.01, zi));
          const odd = Math.floor(z + s) % 2;
          g.fillStyle = odd ? "#b9a68a" : "#a8957a";
          const y1 = Y(z), y2 = Y(z2), w1 = HW(z), w2 = HW(z2);
          g.beginPath(); g.moveTo(W / 2 - w1, y1); g.lineTo(W / 2 + w1, y1); g.lineTo(W / 2 + w2, y2); g.lineTo(W / 2 - w2, y2); g.fill();
          z = z2;
        }
        // path edges
        g.strokeStyle = "#5e4a32"; g.lineWidth = 3;
        if (zTop > ZN) { g.beginPath(); g.moveTo(W / 2 - HW(ZN), Y(ZN)); g.lineTo(W / 2 - HW(zTop), Y(zTop)); g.moveTo(W / 2 + HW(ZN), Y(ZN)); g.lineTo(W / 2 + HW(zTop), Y(zTop)); g.stroke(); }
        if (bomb) {
          // a dead end: hedge right across the path, and a bomb sitting on it
          const yE = Y(zEnd), wh = (H * 0.9 * ZN) / zEnd;
          g.fillStyle = "#1f5e2a"; g.fillRect(0, yE - wh, W, wh);
          g.strokeStyle = "#111"; g.lineWidth = 3; g.strokeRect(-3, yE - wh, W + 6, wh);
          const zb = zEnd - 0.35;
          if (zb > ZN * 0.8) { const sz = W * 0.16 * (ZN / zb); g.font = `${sz}px sans-serif`; g.textAlign = "center"; g.textBaseline = "bottom"; g.fillText("💣", W / 2, Y(zb)); }
        } else if (cliff) {
          g.fillStyle = "#7a5a3a"; g.fillRect(0, yEnd - 3, W, 7);   // the rocky lip
        } else {
          // the T: a cross path, and a hedge wall behind it
          const zB = zEnd + 1.6, yB = Y(zB);
          g.fillStyle = "#b9a68a"; g.fillRect(0, yB, W, yEnd - yB);
          g.strokeStyle = "#5e4a32"; g.beginPath(); g.moveTo(0, yEnd); g.lineTo(W / 2 - HW(zEnd), yEnd); g.moveTo(W / 2 + HW(zEnd), yEnd); g.lineTo(W, yEnd); g.moveTo(0, yB); g.lineTo(W, yB); g.stroke();
          const wh = (H * 0.9 * ZN) / zB;
          g.fillStyle = "#1f5e2a"; g.fillRect(0, yB - wh, W, wh);
          g.fillStyle = "#2c7a37";
          const r = wh * 0.22;
          for (let x = r; x < W + r; x += r * 1.6) for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x + (k % 2) * r * 0.8, yB - wh + r * (0.6 + k * 1.3), r, 0, 7); g.fill(); }
          g.strokeStyle = "#111"; g.lineWidth = 3; g.strokeRect(-3, yB - wh, W + 6, wh);
          // flowers on the hedge, and somebody peeping out
          [0.2, 0.3, 0.68, 0.8].forEach((fx0, i) => flower(W * fx0, yB - wh * (i % 2 ? 0.24 : 0.8), wh * 0.05, ["#ff7ac0", "#ffd400", "#fff", "#ff6b5a"][i]));
          [0.25, 0.75].forEach((fx0) => { const er = wh * 0.09, ex = W * fx0, ey = yB - wh * 0.5; g.fillStyle = "#123d1a"; g.beginPath(); g.ellipse(ex, ey, er * 3, er * 1.6, 0, 0, 7); g.fill(); eyes(ex, ey, er); });
        }
        // bushes and palms along the path, rushing by
        for (let i = 0; i < 12; i++) {
          const z = ZN + ((i * 1.5 - s) % 18 + 18) % 18;
          if (z < ZN + 0.15 || z > zEnd) continue;
          const sc = ZN / z, y = Y(z);
          [-1, 1].forEach((side) => {
            const x = W / 2 + side * (HW(z) + W * 0.08 * sc + 10 * sc);
            if (i % 3 === 1) { palm(W / 2 + side * (HW(z) + W * 0.17 * sc), y, sc, side); return; }
            // a leafy bush: every lump in black first, then in green a little smaller, so it has one outline
            const u = W * 0.05 * sc, lumps = [[-1.2, 0.5, 0.9], [1.2, 0.5, 0.9], [0, -0.3, 1.25], [-0.6, 0.6, 0.9], [0.6, 0.6, 0.9]], ol = Math.max(1, 3 * sc);
            [["#111", ol], [i % 3 ? "#3fae4c" : "#56c35c", 0]].forEach(([c, o]) => { g.fillStyle = c; lumps.forEach(([a, b, r]) => { g.beginPath(); g.arc(x + a * u, y - u * 1.3 + b * u, r * u + o, 0, 7); g.fill(); }); });
            if (i % 4 === 0) eyes(x, y - u * 1.2, u * 0.34); else { flower(x - u * 0.9, y - u, u * 0.24, "#ff7ac0"); flower(x + u * 0.7, y - u * 1.7, u * 0.24, "#ffd400"); }
          });
        }
      }

      // ---------- Choosing ----------
      // Pick a way: run up the path to the junction, turn onto the cross path, whoosh round the corner.
      // Right: the next path. Wrong: a dead-end path with a BOMB on it. One try.
      function choose(side) {
        if (phase !== "choose" || done || ctx.ended) return;
        const o = opts[side];
        if (o.kind === "pic") ctx.say(o.spoken);
        chosen = side;
        signs[1 - side].classList.add("no");
        if (o.right) { pipsEl[step].classList.add("on"); step++; tone(660, 0.1, "triangle", 0.1); tone(990, 0.12, "triangle", 0.1, 0.08); }
        else { ctx.freezeTimer(); tone(300, 0.15, "triangle", 0.08); }
        if (step >= STEPS) ctx.freezeTimer(); else if (o.right) ctx.pauseTimer(runMs(START - TURN_AT + STOP - TURN_AT) + 650);
        run.classList.remove("stop");
        phase = "approach";
      }
      function atJunction() {
        phase = "turn";
        const side = chosen, right = opts[side].right, dir = side ? 1 : -1, last = right && step >= STEPS;
        showSigns(false);
        if (right) word(TEXT.turn[(step - 1) % TEXT.turn.length], false, side ? W * 0.7 : W * 0.3, H * 0.25);
        target.x = W / 2 + dir * W * 0.42;   // along the cross path
        run.classList.remove("stop");
        run.classList.add("side", side ? "r" : "l");   // seen from the side going round the corner
        ctx.later(() => {
          sweep(300, 900, 0.25, "sawtooth", 0.05);   // whoosh round the corner
          cv.animate([{ transform: "none", opacity: 1 }, { transform: `translateX(${-dir * 50}%) scaleX(.6)`, opacity: 0 }], { duration: 220, fill: "forwards" });
          ctx.later(() => {
            zEnd = START; cliff = last; bomb = !right; target.x = W / 2;
            if (right && !last) deal();
            cv.animate([{ transform: `translateX(${dir * 50}%) scaleX(.6)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 240, fill: "forwards" });
            runX = W / 2 - dir * W * 0.3; phase = "run";
            ctx.later(() => run.classList.remove("side", "l", "r"), 420);   // then from behind again, down the new path
          }, 230);
        }, 380);
      }
      function boom() {
        phase = "gag";
        run.classList.remove("side", "l", "r");
        run.classList.add("stop");
        tone(1200, 0.08, "square", 0.04); tone(1200, 0.08, "square", 0.04, 0.25);   // tick... tick...
        ctx.later(() => {
          noise(0.6, "lowpass", 900, 80, 0.5); tone(70, 0.4, "sawtooth", 0.1);   // BOOM
          const y = H * 0.94 - rz * 0.6;
          const b = document.createElement("div");
          b.className = "jr-bit"; b.textContent = "💥"; b.style.fontSize = `${rz * 1.6}px`; b.style.left = `${W / 2}px`; b.style.top = `${y}px`;
          fx.appendChild(b);
          b.animate([{ transform: "translate(-50%,-50%) scale(.2)" }, { transform: "translate(-50%,-50%) scale(1.3)", offset: 0.3 }, { transform: "translate(-50%,-50%) scale(1.6)", opacity: 0 }], { duration: 900, fill: "forwards" });
          word(TEXT.boom, true, W / 2, H * 0.4, true);
          stage.animate([{ translate: "0 0" }, { translate: "-8px 4px" }, { translate: "8px -4px" }, { translate: "0 0" }], { duration: 300, iterations: 2 });
          run.classList.add("burnt", "front", "sad", "dizzy");
          target.y = H * 0.94 - rz * 1.6;
          ctx.later(() => { target.y = null; }, 250);
          ctx.later(() => { done = true; ctx.lose(); ctx.say(st.answer); }, 1100);
        }, 550);
      }
      function stars(x, y) {
        for (let i = 0; i < 4; i++) {
          const b = document.createElement("div");
          b.className = "jr-bit"; b.textContent = "⭐"; b.style.fontSize = `${rz * 0.3}px`;
          b.style.left = `${x}px`; b.style.top = `${y}px`;
          fx.appendChild(b);
          const a = (i / 4) * Math.PI * 2;
          b.animate([{ transform: "translate(-50%,-50%) scale(.3)" }, { transform: `translate(${Math.cos(a) * rz * 0.8 - rz * 0.15}px, ${Math.sin(a) * rz * 0.4 - rz * 0.3}px) scale(1)`, opacity: 0 }], { duration: 900, fill: "forwards" });
          ctx.later(() => b.remove(), 920);
        }
      }

      // ---------- The cliff gag ----------
      function cliffGag() {
        phase = "gag";
        run.classList.remove("side", "l", "r");
        const edge = Y(zEnd);
        // keep running… straight off the edge
        target.y = edge - rz * 0.9; target.s = 0.8;
        ctx.later(() => {
          run.classList.add("hover");
          target.y = edge - rz * 1.15;   // hanging in mid-air, legs still going
          ctx.later(() => {
            run.classList.remove("hover"); run.classList.add("stop", "front", "down");   // turns round… looks down
            word(TEXT.uhoh, true, W / 2, edge - rz * 2);
            tone(300, 0.15, "sine", 0.1); tone(240, 0.25, "sine", 0.1, 0.15);   // gulp
            ctx.later(() => {
              run.classList.remove("down"); run.classList.add("look", "wave", "sad");   // looks at you, waves bye-bye
              ctx.later(() => {
                run.classList.remove("wave");
                clip.style.bottom = `${H - edge}px`;   // so it drops BEHIND the edge
                sweep(1600, 250, 1.0, "sine", 0.1);   // falling whistle
                fall = performance.now();
                ctx.later(() => {
                  const p = document.createElement("div");
                  p.className = "jr-bit"; p.textContent = "💨"; p.style.fontSize = `${rz * 0.35}px`;
                  p.style.left = `${W / 2}px`; p.style.top = `${edge - rz * 0.35}px`;
                  fx.appendChild(p);
                  p.animate([{ transform: "translate(-50%,0) scale(.3)", opacity: 0 }, { transform: "translate(-50%,-30%) scale(1)", opacity: 1 }, { transform: "translate(-50%,-60%) scale(1.3)", opacity: 0 }], { duration: 900, fill: "forwards" });
                  noise(0.15, "lowpass", 300, 100, 0.25);   // tiny thud far below
                  ctx.later(() => { done = true; ctx.win(); ctx.confetti(fx, W / 2, H * 0.3, { count: 90 }); }, 500);
                }, 1100);
              }, 1100);
            }, 900);
          }, 900);
        }, 500 / pace);
      }

      // ---------- Input: tap / swipe left or right ----------
      let sx = null;
      stage.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        sx = e.clientX;
        const r = stage.getBoundingClientRect();
        if (e.clientY - r.top > H * 0.25) choose(e.clientX - r.left < W / 2 ? 0 : 1);
      });
      stage.addEventListener("pointermove", (e) => { if (sx == null) return; const dx = e.clientX - sx; if (Math.abs(dx) > 30) { choose(dx < 0 ? 0 : 1); sx = null; } });
      stage.addEventListener("pointerup", () => { sx = null; });
      function onKey(e) {
        if (e.key === "ArrowLeft") { e.preventDefault(); choose(0); } else if (e.key === "ArrowRight") { e.preventDefault(); choose(1); }
        else if (e.key === " ") { e.preventDefault(); if (phase === "choose") ctx.say(st.prompt); }
      }
      document.addEventListener("keydown", onKey);

      const pipsEl = pips.children;
      const target = { x: null, y: null, s: 1 };
      let done = false, last = null;
      function frame(ts) {
        const dt = last == null ? 0 : Math.min(50, ts - last) / 1000;
        last = ts;
        const v = 5 * pace;
        if (phase === "run") {
          zEnd -= v * dt; s += v * dt;
          const stop = cliff ? CLIFF_STOP : bomb ? BOMB_STOP : STOP;
          if (zEnd <= stop) {
            zEnd = stop;
            if (cliff) cliffGag(); else if (bomb) boom(); else { phase = "choose"; showSigns(true); run.classList.add("stop"); }
          } else run.classList.remove("stop");
        } else if (phase === "approach") {
          zEnd -= v * dt; s += v * dt;
          if (zEnd <= TURN_AT) { zEnd = TURN_AT; atJunction(); }
        }
        draw();
        // the explorer
        const baseY = H * 0.94 - rz * 1.2;
        const tx = target.x == null ? W / 2 : target.x, ty = target.y == null ? baseY : target.y;
        runX += (tx - runX) * Math.min(1, dt * 8);
        if (fall) runY = ty + Math.pow((performance.now() - fall) / 1000, 2) * H * 1.6;
        else runY += (ty - runY) * Math.min(1, dt * 6);
        runS += ((target.s || 1) - runS) * Math.min(1, dt * 5);
        run.style.transform = `translate(${runX - rz / 2}px, ${runY}px) scale(${runS})`;
        if (!ctx.ended) ctx.raf(frame);
      }
      function word(text, bad, x, y, big) {
        const w = document.createElement("div");
        w.className = "jr-word" + (bad ? " bad" : "") + (big ? " big" : "");
        w.textContent = text;
        w.style.left = `${Math.max(80, Math.min(W - 80, x))}px`; w.style.top = `${Math.max(26, y)}px`;
        fx.appendChild(w);
        ctx.later(() => w.remove(), 1600);
      }

      ctx.onTimeout(() => {
        done = true; phase = "end";
        run.classList.add("stop", "sad");
        if (opts) signs.forEach((sg, i) => { if (opts[i].right) sg.classList.add("right"); });
        ctx.say(st.answer);
      });

      layout();
      runX = W / 2; runY = H * 0.94 - rz * 1.2;
      const ro = new ResizeObserver(layout);
      ro.observe(stage);
      deal();
      ctx.later(() => { if (phase === "wait") { phase = "run"; ctx.pauseTimer(runMs(START - STOP)); } }, 400);
      ctx.raf(frame);

      // Tutorial: at each junction, tap the sign on the right side.
      ctx.tutorial(S.map((x) => x.target), async (f) => {
        while (!done && step < STEPS) {
          const ok = await f.until(() => phase === "choose" || done, 9000);
          if (!ok || done) break;
          await f.point(card, 800);
          const side = opts.findIndex((o) => o.right);
          await f.tap(signs[side]);
          await f.until(() => phase !== "choose" || done, 3000);
          await f.step();
        }
      });
      return () => { done = true; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
