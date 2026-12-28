// BUBBLEGUM BLOW — a sequence game (Claude's idea, named by the teacher; like Froggy Hop: a chain of choices,
// one right in each row, `ctx.choiceRows`). Your character chews gum under the card. Each right gumball makes
// them blow the bubble bigger; after the last row the bubble is so big it floats them up and away (WHEEE!).
// A wrong gumball: POP! The bubble bursts all over their face (pink splats, sad), and the round is lost.
(function () {
  const TEXT = {
    name: { en: "Bubblegum Blow" },
    icon: "🫧",
    howTo: { en: {
      steps: [
        ["👀", "Look at the card."],
        ["🍬", "Tap the gumball that matches. The bubble gets BIGGER!"],
        ["🎈", "Keep going until the bubble floats away with you!"],
      ],
      tips: ["A wrong gumball and POP! Gum all over your face.", "Tap the card to hear it again.", "When the game speeds up, the bubble needs one more puff."],
    } },
    instruction: { en: "BLOW THE\nBUBBLE!" },
    cardLabel: "The card. Tap to hear it again.",
    ballLabel: (t) => `Gumball ${t}`,
    puff: ["PUFF!", "BIGGER!", "HUGE!", "MEGA!"],
    pop: "POP!",
    whee: "WHEEE!",
  };
  const BALLS = ["#ff6fb0", "#4dd3ff", "#ffd400", "#8fe36b", "#c38bff"];

  // The sweet shop: a stripy awning, jars of sweets, lollipops, a gumball machine (2026-12-28)
  const SHOP = '<svg class="gum-view" viewBox="0 0 1000 450" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><rect x="40" y="190" width="270" height="13" fill="#a5672f"/><rect x="40" y="310" width="270" height="13" fill="#a5672f"/><rect x="690" y="190" width="270" height="13" fill="#a5672f"/><rect x="56" y="116" width="62" height="74" rx="12" fill="#eafcff"/><circle cx="70" cy="177" r="8" fill="#ff8a1f" stroke-width="2.5"/><circle cx="87" cy="177" r="8" fill="#5fd932" stroke-width="2.5"/><circle cx="104" cy="177" r="8" fill="#ff5a9e" stroke-width="2.5"/><circle cx="70" cy="160" r="8" fill="#ff8a1f" stroke-width="2.5"/><circle cx="87" cy="160" r="8" fill="#5fd932" stroke-width="2.5"/><circle cx="104" cy="160" r="8" fill="#ff5a9e" stroke-width="2.5"/><circle cx="70" cy="143" r="8" fill="#ff8a1f" stroke-width="2.5"/><circle cx="87" cy="143" r="8" fill="#5fd932" stroke-width="2.5"/><circle cx="104" cy="143" r="8" fill="#ff5a9e" stroke-width="2.5"/><rect x="62" y="102" width="50" height="16" rx="5" fill="#ff5a9e"/><rect x="142" y="116" width="62" height="74" rx="12" fill="#eafcff"/><circle cx="156" cy="177" r="8" fill="#4d8dff" stroke-width="2.5"/><circle cx="173" cy="177" r="8" fill="#ffd400" stroke-width="2.5"/><circle cx="190" cy="177" r="8" fill="#b04dff" stroke-width="2.5"/><circle cx="156" cy="160" r="8" fill="#4d8dff" stroke-width="2.5"/><circle cx="173" cy="160" r="8" fill="#ffd400" stroke-width="2.5"/><circle cx="190" cy="160" r="8" fill="#b04dff" stroke-width="2.5"/><circle cx="156" cy="143" r="8" fill="#4d8dff" stroke-width="2.5"/><circle cx="173" cy="143" r="8" fill="#ffd400" stroke-width="2.5"/><circle cx="190" cy="143" r="8" fill="#b04dff" stroke-width="2.5"/><rect x="148" y="102" width="50" height="16" rx="5" fill="#ff5a9e"/><rect x="228" y="116" width="62" height="74" rx="12" fill="#eafcff"/><circle cx="242" cy="177" r="8" fill="#b04dff" stroke-width="2.5"/><circle cx="259" cy="177" r="8" fill="#2ec4b6" stroke-width="2.5"/><circle cx="276" cy="177" r="8" fill="#ff5a6e" stroke-width="2.5"/><circle cx="242" cy="160" r="8" fill="#b04dff" stroke-width="2.5"/><circle cx="259" cy="160" r="8" fill="#2ec4b6" stroke-width="2.5"/><circle cx="276" cy="160" r="8" fill="#ff5a6e" stroke-width="2.5"/><circle cx="242" cy="143" r="8" fill="#b04dff" stroke-width="2.5"/><circle cx="259" cy="143" r="8" fill="#2ec4b6" stroke-width="2.5"/><circle cx="276" cy="143" r="8" fill="#ff5a6e" stroke-width="2.5"/><rect x="234" y="102" width="50" height="16" rx="5" fill="#ff5a9e"/><rect x="56" y="236" width="62" height="74" rx="12" fill="#eafcff"/><circle cx="70" cy="297" r="8" fill="#ff5a9e" stroke-width="2.5"/><circle cx="87" cy="297" r="8" fill="#4d8dff" stroke-width="2.5"/><circle cx="104" cy="297" r="8" fill="#ffd400" stroke-width="2.5"/><circle cx="70" cy="280" r="8" fill="#ff5a9e" stroke-width="2.5"/><circle cx="87" cy="280" r="8" fill="#4d8dff" stroke-width="2.5"/><circle cx="104" cy="280" r="8" fill="#ffd400" stroke-width="2.5"/><circle cx="70" cy="263" r="8" fill="#ff5a9e" stroke-width="2.5"/><circle cx="87" cy="263" r="8" fill="#4d8dff" stroke-width="2.5"/><circle cx="104" cy="263" r="8" fill="#ffd400" stroke-width="2.5"/><rect x="62" y="222" width="50" height="16" rx="5" fill="#ff5a9e"/><rect x="228" y="236" width="62" height="74" rx="12" fill="#eafcff"/><circle cx="242" cy="297" r="8" fill="#ff8a1f" stroke-width="2.5"/><circle cx="259" cy="297" r="8" fill="#5fd932" stroke-width="2.5"/><circle cx="276" cy="297" r="8" fill="#ff8a1f" stroke-width="2.5"/><circle cx="242" cy="280" r="8" fill="#5fd932" stroke-width="2.5"/><circle cx="259" cy="280" r="8" fill="#ff8a1f" stroke-width="2.5"/><circle cx="276" cy="280" r="8" fill="#5fd932" stroke-width="2.5"/><circle cx="242" cy="263" r="8" fill="#ff8a1f" stroke-width="2.5"/><circle cx="259" cy="263" r="8" fill="#5fd932" stroke-width="2.5"/><circle cx="276" cy="263" r="8" fill="#ff8a1f" stroke-width="2.5"/><rect x="234" y="222" width="50" height="16" rx="5" fill="#ff5a9e"/><path d="M172 310 v-54" stroke="#111" stroke-width="9"/><circle cx="172" cy="240" r="26" fill="#4d8dff"/><path d="M172 240 q8 -10 14 2 q0 16 -16 14 q-18 -6 -12 -24 q12 -18 30 -6" fill="none" stroke="#fff" stroke-width="5"/><rect x="706" y="116" width="62" height="74" rx="12" fill="#eafcff"/><circle cx="720" cy="177" r="8" fill="#ffd400" stroke-width="2.5"/><circle cx="737" cy="177" r="8" fill="#b04dff" stroke-width="2.5"/><circle cx="754" cy="177" r="8" fill="#2ec4b6" stroke-width="2.5"/><circle cx="720" cy="160" r="8" fill="#ffd400" stroke-width="2.5"/><circle cx="737" cy="160" r="8" fill="#b04dff" stroke-width="2.5"/><circle cx="754" cy="160" r="8" fill="#2ec4b6" stroke-width="2.5"/><circle cx="720" cy="143" r="8" fill="#ffd400" stroke-width="2.5"/><circle cx="737" cy="143" r="8" fill="#b04dff" stroke-width="2.5"/><circle cx="754" cy="143" r="8" fill="#2ec4b6" stroke-width="2.5"/><rect x="712" y="102" width="50" height="16" rx="5" fill="#ff5a9e"/><path d="M806 190 v-54" stroke="#111" stroke-width="9"/><circle cx="806" cy="120" r="26" fill="#ff5a6e"/><path d="M806 120 q8 -10 14 2 q0 16 -16 14 q-18 -6 -12 -24 q12 -18 30 -6" fill="none" stroke="#fff" stroke-width="5"/><path d="M866 190 v-54" stroke="#111" stroke-width="9"/><circle cx="866" cy="120" r="26" fill="#5fd932"/><path d="M866 120 q8 -10 14 2 q0 16 -16 14 q-18 -6 -12 -24 q12 -18 30 -6" fill="none" stroke="#fff" stroke-width="5"/><g class="gum-mach"><rect x="860" y="330" width="90" height="84" rx="8" fill="#e8173c"/><circle cx="905" cy="272" r="66" fill="#eafcff"/><circle cx="870" cy="300" r="11" fill="#ff8a1f" stroke-width="2.5"/><circle cx="894" cy="308" r="11" fill="#5fd932" stroke-width="2.5"/><circle cx="918" cy="308" r="11" fill="#ff5a9e" stroke-width="2.5"/><circle cx="942" cy="298" r="11" fill="#4d8dff" stroke-width="2.5"/><circle cx="860" cy="278" r="11" fill="#ffd400" stroke-width="2.5"/><circle cx="884" cy="284" r="11" fill="#b04dff" stroke-width="2.5"/><circle cx="908" cy="286" r="11" fill="#2ec4b6" stroke-width="2.5"/><circle cx="932" cy="278" r="11" fill="#ff5a6e" stroke-width="2.5"/><circle cx="950" cy="274" r="11" fill="#ff8a1f" stroke-width="2.5"/><circle cx="874" cy="260" r="11" fill="#5fd932" stroke-width="2.5"/><circle cx="898" cy="262" r="11" fill="#ff5a9e" stroke-width="2.5"/><circle cx="922" cy="258" r="11" fill="#4d8dff" stroke-width="2.5"/><rect x="872" y="196" width="66" height="16" rx="6" fill="#e8173c"/><circle cx="905" cy="362" r="12" fill="#ffd400"/><path d="M886 414 v-20 h38 v20" fill="#111"/><path d="M720 450 V330 q0 -40 34 -40 q34 0 34 36" fill="none" stroke="#111" stroke-width="24"/><path d="M720 450 V330 q0 -40 34 -40 q34 0 34 36" fill="none" stroke="#fff" stroke-width="16"/><path d="M720 450 V330 q0 -40 34 -40 q34 0 34 36" fill="none" stroke="#e8173c" stroke-width="16" stroke-dasharray="16 22" stroke-linecap="butt"/><path d="M846 414 h118 v40 h-118 Z" fill="#a5672f"/></g><path d="M90 450 v-54" stroke="#111" stroke-width="9"/><circle cx="90" cy="380" r="26" fill="#b04dff"/><path d="M90 380 q8 -10 14 2 q0 16 -16 14 q-18 -6 -12 -24 q12 -18 30 -6" fill="none" stroke="#fff" stroke-width="5"/><path d="M150 450 v-54" stroke="#111" stroke-width="9"/><circle cx="150" cy="380" r="26" fill="#ffd400"/><path d="M150 380 q8 -10 14 2 q0 16 -16 14 q-18 -6 -12 -24 q12 -18 30 -6" fill="none" stroke="#fff" stroke-width="5"/><path d="M210 450 v-54" stroke="#111" stroke-width="9"/><circle cx="210" cy="380" r="26" fill="#ff8a1f"/><path d="M210 380 q8 -10 14 2 q0 16 -16 14 q-18 -6 -12 -24 q12 -18 30 -6" fill="none" stroke="#fff" stroke-width="5"/><path d="M0 0 h50 v44 q-25 26 -50 0 Z" fill="#fff"/><path d="M50 0 h50 v44 q-25 26 -50 0 Z" fill="#ff5a9e"/><path d="M100 0 h50 v44 q-25 26 -50 0 Z" fill="#fff"/><path d="M150 0 h50 v44 q-25 26 -50 0 Z" fill="#ff5a9e"/><path d="M200 0 h50 v44 q-25 26 -50 0 Z" fill="#fff"/><path d="M250 0 h50 v44 q-25 26 -50 0 Z" fill="#ff5a9e"/><path d="M300 0 h50 v44 q-25 26 -50 0 Z" fill="#fff"/><path d="M350 0 h50 v44 q-25 26 -50 0 Z" fill="#ff5a9e"/><path d="M400 0 h50 v44 q-25 26 -50 0 Z" fill="#fff"/><path d="M450 0 h50 v44 q-25 26 -50 0 Z" fill="#ff5a9e"/><path d="M500 0 h50 v44 q-25 26 -50 0 Z" fill="#fff"/><path d="M550 0 h50 v44 q-25 26 -50 0 Z" fill="#ff5a9e"/><path d="M600 0 h50 v44 q-25 26 -50 0 Z" fill="#fff"/><path d="M650 0 h50 v44 q-25 26 -50 0 Z" fill="#ff5a9e"/><path d="M700 0 h50 v44 q-25 26 -50 0 Z" fill="#fff"/><path d="M750 0 h50 v44 q-25 26 -50 0 Z" fill="#ff5a9e"/><path d="M800 0 h50 v44 q-25 26 -50 0 Z" fill="#fff"/><path d="M850 0 h50 v44 q-25 26 -50 0 Z" fill="#ff5a9e"/><path d="M900 0 h50 v44 q-25 26 -50 0 Z" fill="#fff"/><path d="M950 0 h50 v44 q-25 26 -50 0 Z" fill="#ff5a9e"/></g></svg>';

  const CSS = `
  .gum-view { position:absolute; left:0; top:0; width:100%; height:calc(100% - var(--kz) - 30px); pointer-events:none; }
  .gum { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding-bottom:6px; }
  .gum-card { flex:none; min-width:120px; padding:4px 16px; background:#fff; border:5px solid #111; border-radius:16px; box-shadow:0 5px 0 #111; font:inherit; color:#111;
    font-size:clamp(2rem, 9vw, 3.2rem); line-height:1.05; cursor:pointer; touch-action:manipulation; display:flex; align-items:center; gap:6px; white-space:nowrap; }
  .gum-card .spk { font-size:.45em; }
  .gum-stage { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:radial-gradient(circle at 50% 40%, #fff3fa 0 30%, #ffd1e8 70%); }
  .gum-stage::before { content:""; position:absolute; inset:0; background:radial-gradient(circle, rgba(255,111,176,.25) 0 6px, transparent 7px) 0 0 / 46px 46px; }
  .gum-steps { position:absolute; left:10px; top:10px; display:flex; flex-direction:column-reverse; gap:5px; z-index:3; }
  .gum-step { width:22px; height:22px; border:3px solid #111; border-radius:50%; background:#fff; }
  .gum-step.on { background:#ff6fb0; } .gum-step.now { box-shadow:0 0 0 4px #ffd400; }
  /* You (--gmz), and the bubble at your mouth */
  .gum-me { position:absolute; left:50%; top:var(--my); width:var(--gmz); height:var(--gmz); margin-left:calc(var(--gmz) / -2); z-index:2; }
  .gum-bub { position:absolute; left:50%; top:64%; width:calc(var(--gmz) * 1.2); aspect-ratio:1; margin:calc(var(--gmz) * -.6) 0 0 calc(var(--gmz) * -.6); z-index:6; border-radius:50%;
    border:4px solid #111; background:radial-gradient(circle at 32% 28%, #fff 0 9%, rgba(255,255,255,0) 10%), radial-gradient(circle at 50% 50%, #ffb3d6 0 55%, #ff6fb0 100%);
    opacity:.93; transform:scale(var(--bs, .08)); transition:transform .35s cubic-bezier(.2,1.6,.4,1); pointer-events:none; }
  .gum-bub.wobble { animation:gum-wob .5s ease-in-out infinite alternate; }
  .gum-splat { position:absolute; z-index:7; background:#ff6fb0; border:3px solid #111; border-radius:46% 54% 40% 60% / 50% 40% 60% 50%; pointer-events:none; }
  .gum-me.fly { z-index:5; }
  /* The gumballs (--kz) on the counter */
  .gum-tray { position:absolute; left:0; right:0; bottom:0; height:calc(var(--kz) + 30px); display:flex; align-items:center; justify-content:center; gap:12px; z-index:3;
    background:linear-gradient(#c9874a, #a86a35); border-top:5px solid #111; }
  .gum-ball { width:var(--kz); height:var(--kz); padding:0; border:4px solid #111; border-radius:50%; font:inherit; color:#111; cursor:pointer; touch-action:manipulation;
    background:radial-gradient(circle at 30% 28%, rgba(255,255,255,.85) 0 10%, transparent 11%), var(--c); box-shadow:0 5px 0 #111; display:flex; align-items:center; justify-content:center;
    animation:gum-in .3s cubic-bezier(.2,1.6,.4,1) both; }
  .gum-ball > span { padding:1px 5px; background:#fff; border:3px solid #111; border-radius:9px; font-size:calc(var(--kz) * .36); line-height:1.1; white-space:nowrap; }
  .gum-ball:active { transform:translateY(3px); box-shadow:0 2px 0 #111; }
  .gum-ball.right { box-shadow:0 0 0 5px #fff, 0 0 0 10px #00b86b; } .gum-ball.dim { opacity:.35; } .gum-ball.bad { filter:grayscale(.8); }
  .gum-fx { position:absolute; inset:0; pointer-events:none; z-index:9; overflow:visible; }
  .gum-word { position:absolute; transform:translate(-50%, -50%) rotate(-8deg); font-size:2.1rem; color:#ff6fb0; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:gum-word 1s ease-out forwards; }
  .gum-rival { position:absolute; right:3%; bottom:calc(var(--kz) + 40px); width:var(--rz); height:var(--rz); z-index:2; pointer-events:none; }
  .gum-rival .bx-boss { position:absolute; left:0; top:0; }
  .gum-rbub { position:absolute; left:50%; top:-10%; width:60%; aspect-ratio:1; margin-left:-30%; border-radius:50%; border:3px solid #111; opacity:0; transform-origin:50% 100%;
    background:radial-gradient(circle at 32% 28%, #fff 0 9%, rgba(255,255,255,0) 10%), #ff9ccc; }
  .gum-rbub.puff { animation:gum-rpuff 1.2s ease-out forwards; }
  .gum-rbub.huge { animation:gum-rhuge 1.6s ease-in forwards; }
  @keyframes gum-rpuff { 0% { opacity:1; transform:scale(.1); } 70% { opacity:1; transform:scale(1); } 85% { opacity:1; transform:scale(1.25); } 100% { opacity:0; transform:scale(1.7); } }
  @keyframes gum-rhuge { 0% { opacity:1; transform:scale(.2); } 50% { opacity:1; transform:scale(1.6); } 100% { opacity:1; transform:translateY(-260%) scale(1.8); } }
  @keyframes gum-wob { from { scale:1 1; } to { scale:1.04 .96; } }
  @keyframes gum-in { from { scale:.4; opacity:0; } }
  @keyframes gum-word { from { opacity:1; scale:.5; } 25% { scale:1.15; } 75% { opacity:1; } to { opacity:0; translate:0 -40px; } }
  @media (prefers-reduced-motion: reduce) { .gum-bub, .gum-ball, .gum-word { animation:none !important; transition:none !important; } }
  `;
  function injectCss() { if (document.getElementById("gum-css")) return; const s = document.createElement("style"); s.id = "gum-css"; s.textContent = CSS; document.head.appendChild(s); }

  registerMicrogame({
    id: "bubblegum-blow",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 10000,
    input: "tap",
    tutorial: true,
    bossRival: true, // showdown: the boss blows gum bubbles of its own

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { tone, sweep, noise } = ctx.sfx;
      const R = speed >= 1.5 ? 4 : 3, N = speed >= 2 ? 4 : 3;
      const C = ctx.choiceRows(R, N, { lowercase: true });

      const wrap = document.createElement("div");
      wrap.className = "gum";
      const card = document.createElement("button");
      card.className = "gum-card";
      card.setAttribute("aria-label", TEXT.cardLabel);
      card.innerHTML = '<span class="ct"></span>';
      card.firstChild.textContent = C.cardText;
      if (ctx.canSpeak && !C.listen) card.insertAdjacentHTML("beforeend", '<span class="spk">🔊</span>');
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); replay(); });
      const stage = document.createElement("div");
      stage.className = "gum-stage";
      stage.innerHTML = SHOP + `<div class="gum-steps">${'<span class="gum-step"></span>'.repeat(R)}</div>`;
      const me = document.createElement("div");
      me.className = "gum-me";
      const fig = window.Mascot ? window.Mascot.el("var(--gmz)") : document.createElement("div");
      me.appendChild(fig);
      const bub = document.createElement("div");
      bub.className = "gum-bub wobble";
      me.appendChild(bub);
      const tray = document.createElement("div");
      tray.className = "gum-tray";
      const fx = document.createElement("div");
      fx.className = "gum-fx";
      stage.append(me, tray, fx);
      wrap.append(card, stage);
      ctx.root.appendChild(wrap);
      const stepEls = stage.querySelectorAll(".gum-step");

      let W = 0, H = 0, mz = 120, kz = 70;
      function layout() {
        W = stage.clientWidth; H = stage.clientHeight;
        kz = Math.max(56, Math.min((W - 40) / N - 14, H * 0.2, 96));
        mz = Math.max(80, Math.min((H - kz - 30) * 0.62, W * 0.42, 220));
        stage.style.setProperty("--kz", `${kz}px`); stage.style.setProperty("--gmz", `${mz}px`);
        stage.style.setProperty("--rz", `${Math.max(52, Math.min(W * 0.18, H * 0.2, 84))}px`); // (the showdown boss)
        stage.style.setProperty("--my", `${Math.max(10, (H - kz - 30 - mz) * 0.62)}px`);
        balls.forEach(({ b, o }) => { b.firstChild.style.fontSize = o.kind === "word" ? `${Math.min(kz * 0.32, (kz * 1.1) / ([...o.text].length * 0.62))}px` : ""; });
      }

      let r = 0, done = false, busy = false, balls = [];
      function deal() {
        tray.innerHTML = "";
        stepEls.forEach((s, i) => { s.classList.toggle("on", i < r); s.classList.toggle("now", i === r); });
        balls = ctx.shuffle(C.rows[r].slice()).map((o, i) => {
          const b = document.createElement("button");
          b.className = "gum-ball";
          b.style.setProperty("--c", BALLS[(i + r) % BALLS.length]);
          b.style.animationDelay = `${i * 0.05}s`;
          b.setAttribute("aria-label", TEXT.ballLabel(o.spoken || o.text));
          b.innerHTML = "<span></span>";
          b.firstChild.textContent = o.text;
          b.addEventListener("pointerdown", (e) => { e.preventDefault(); pick(b, o); });
          tray.appendChild(b);
          return { b, o };
        });
        if (W) layout();
      }
      const size = (k) => 0.08 + 0.92 * Math.pow(k / R, 1.1);
      function pick(b, o) {
        if (done || busy || ctx.ended) return;
        if (!o.right) { pop(b); return; }
        busy = true; ctx.pauseTimer(6000);
        r++;
        // Chomp chomp, then a big breath into the bubble.
        if (window.Mascot) window.Mascot.mood(fig, "eat");
        tone(300, 0.05, "square", 0.06); tone(300, 0.05, "square", 0.06, 0.12);
        ctx.later(() => {
          if (window.Mascot) window.Mascot.mood(fig, null);
          bub.style.setProperty("--bs", size(r).toFixed(3));
          sweep(200 + r * 80, 500 + r * 140, 0.35, "sine", 0.1);   // fwoooo
          word(r >= R ? TEXT.puff[3] : TEXT.puff[Math.min(r - 1, 2)], W / 2, H * 0.12);
          if (o.kind === "pic") ctx.say(o.spoken);
          if (r >= R) { done = true; ctx.win(); floatAway(); return; }
          deal();
          busy = false; ctx.pauseTimer(0);
        }, reduceMotion ? 10 : 260);
      }
      // The last puff: the bubble is so big it lifts you up and away.
      function floatAway() {
        stepEls.forEach((s) => { s.classList.add("on"); s.classList.remove("now"); });
        tray.querySelectorAll(".gum-ball").forEach((x) => x.classList.add("dim"));
        if (window.Mascot) window.Mascot.mood(fig, "cheer");
        ctx.later(() => {
          bub.style.setProperty("--bs", "1.25");
          me.classList.add("fly");
          me.animate([{ transform: "translate(0, 0)" }, { transform: `translate(${W * 0.06}px, ${-H * 0.15}px) rotate(-5deg)`, offset: 0.3 }, { transform: `translate(${-W * 0.05}px, ${-H * 1.2}px) rotate(6deg)` }],
            { duration: reduceMotion ? 1 : 1500, easing: "ease-in", fill: "forwards" });
          sweep(400, 1600, 1.2, "triangle", 0.07);
          word(TEXT.whee, W / 2, H * 0.35);
          ctx.confetti(fx, W / 2, H * 0.5, { count: 80 });
          ctx.say(C.answer);
        }, 400);
      }
      // A wrong gumball: POP! Gum all over your face.
      function pop(b) {
        done = true;
        ctx.lose();
        b.classList.add("bad");
        bub.classList.remove("wobble");
        bub.style.transition = "none";
        bub.animate([{ transform: `scale(${size(r) + 0.15})` }, { transform: `scale(${size(r) + 0.45})`, opacity: 0 }], { duration: 160, fill: "forwards" });
        noise(0.08, "highpass", 1500, 3000, 0.5); tone(140, 0.12, "square", 0.12);   // POP
        word(TEXT.pop, W / 2, H * 0.18);
        if (window.Mascot) window.Mascot.mood(fig, "sad");
        // Pink splats stuck all over the face.
        [[22, 18, 0.3], [62, 12, 0.26], [40, 40, 0.34], [12, 52, 0.22], [70, 46, 0.24], [48, 70, 0.2]].forEach(([x, y, s], k) => {
          const g = document.createElement("div");
          g.className = "gum-splat";
          g.style.left = `${x}%`; g.style.top = `${y}%`; g.style.width = `calc(var(--gmz) * ${s})`; g.style.height = `calc(var(--gmz) * ${s * 0.8})`;
          me.appendChild(g);
          g.animate([{ transform: "scale(0)" }, { transform: "scale(1.2)" }, { transform: "scale(1)" }], { duration: reduceMotion ? 1 : 260, delay: k * 30, fill: "backwards" });
        });
        ctx.later(() => { balls.forEach((x) => x.b.classList.add(x.o.right ? "right" : "dim")); ctx.say(C.answer); }, 500);
      }
      function word(text, x, y) {
        const w = document.createElement("div");
        w.className = "gum-word";
        w.textContent = text;
        w.style.left = `${x}px`; w.style.top = `${Math.max(30, y)}px`;
        fx.appendChild(w);
        ctx.later(() => w.remove(), 1000);
      }
      function replay() { if (!done) ctx.say(C.prompt); }

      // Showdown: the boss chews gum at the right edge, blowing little bubbles that pop (its misses); at time up
      // its bubble swells huge and floats it away first.
      const rv = window.Boss && Boss.rival(ctx);
      if (rv) {
        stage.querySelector(".gum-mach").remove();   // (the boss stands there)
        const rb = document.createElement("div");
        rb.className = "gum-rival";
        rb.appendChild(rv.el("var(--rz)"));
        rb.insertAdjacentHTML("beforeend", '<div class="gum-rbub"></div>');
        stage.appendChild(rb);
        const rbub = rb.querySelector(".gum-rbub");
        const go = (c) => { rbub.className = "gum-rbub"; void rbub.offsetWidth; rbub.classList.add(c); };
        rv.tries(3, () => { if (done) return; go("puff"); rv.bubble(ctx.pick(window.Boss.TEXT.miss)); tone(520, 0.08, "triangle", 0.06); });
        rv.onTimeUp(() => { go("huge"); rv.bubble(window.Boss.TEXT.done, 1400); });
      }
      ctx.onTimeout(() => { done = true; if (window.Mascot) window.Mascot.mood(fig, "sad"); balls.forEach((x) => x.b.classList.add(x.o.right ? "right" : "dim")); ctx.say(C.answer); });
      function onKey(e) {
        const i = parseInt(e.key, 10) - 1;
        if (i >= 0 && i < balls.length) { e.preventDefault(); pick(balls[i].b, balls[i].o); }
        else if (e.key === " ") { e.preventDefault(); replay(); }
      }
      document.addEventListener("keydown", onKey);

      deal();
      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(stage);
      ctx.say(C.prompt);
      ctx.reveal(card);

      // Tutorial: point at the card, then tap the right gumball in each row.
      ctx.tutorial(C.target, async (f) => {
        await f.point(card, 900);
        for (let n = 0; n < R && !done; n++) {
          await f.until(() => !busy && r === n, 2000);
          await f.tap(() => (balls.find((x) => x.o.right) || balls[0]).b);
          await f.until(() => r > n || done, 1500);
        }
      });
      return () => { done = true; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
