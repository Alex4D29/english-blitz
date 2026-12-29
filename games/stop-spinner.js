// STOP THE SPINNER — a silly living ARROW (googly eyes on its hub) spins round a wheel of options like a
// clock hand. The card at the top shows the target (tap it to hear it again). Tap the big red STOP button
// (or anywhere on the wheel) to freeze the arrow: if it's pointing at the right plate, you win that step.
// It's a rhythm game (`choiceSteps`): 3 stops, each with a NEW target, and a beat between them.
// One mistake is allowed (the arrow gets dizzy, ✕); the second loses. Faster speeds spin it faster and add plates.
(function () {
  const TEXT = {
    name: { en: "Stop the Spinner" },
    icon: "🎡",
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card at the top. It shows a letter, a word or a picture."],
        ["🎡", "The arrow spins round the wheel. Watch the plates!"],
        ["🛑", "Tap STOP when the arrow points at the right one. Stop 3 times!"],
      ],
      tips: [
        "Tap the card to hear it again.",
        "A wrong stop makes the arrow dizzy. Two wrong stops and you lose.",
        "When the game speeds up, the arrow spins faster and there are more plates.",
      ],
    } }),
    instruction: { en: "STOP THE\nSPINNER!" },
    stop: "STOP!",
    good: ["NICE!", "WOW!", "YES!"],
    bad: "OOPS!",
    plate: (t) => `Stop on ${t}`,
  };
  const NEED = 3, MISSES = 2, BEAT_MS = 800;
  const COLORS = ["#ff5a6e", "#4dabff", "#ffd400", "#3ddc84", "#b04dff", "#ff9a3c"];

  // A TV quiz show (2026-12-28): curtains, stars, lights, and a silly host with huge hair who cheers or gasps
  const SHOW = `<svg class="spn-show" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="1000" height="600" fill="#4b2a9b"/><g fill="#5d39b5">${[...Array(9)].map((_, i) => `<path d="M500 300 L${-260 + i * 190} -60 h95 Z"/>`).join("")}</g>
    <g stroke="#111" stroke-width="5" stroke-linejoin="round"><path d="M-10 468 H1010 V610 H-10 Z" fill="#e8913a"/><path d="M-10 510 H1010 M-10 560 H1010 M200 468 L150 610 M400 468 L380 610 M600 468 L620 610 M800 468 L850 610" stroke="#b8691f" fill="none"/><path d="M-10 468 H1010" fill="none"/>
    <g fill="#ffd400">${[[190, 150, 1], [310, 70, 0.7], [690, 84, 0.7], [820, 170, 1], [250, 330, 0.6], [760, 340, 0.6]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -30 L8 -9 L30 -8 L13 6 L18 28 L0 15 L-18 28 L-13 6 L-30 -8 L-8 -9 Z"/>`).join("")}</g>
    <path d="M-10 -10 H120 Q130 200 70 330 Q110 420 96 500 H-10 Z M1010 -10 H880 Q870 200 930 330 Q890 420 904 500 H1010 Z" fill="#e8173c"/><path d="M30 -10 Q40 200 20 330 L26 500 M76 -10 Q84 190 46 330 L62 500 M970 -10 Q960 200 980 330 L974 500 M924 -10 Q916 190 954 330 L938 500" fill="none" stroke="#a50f29"/><path d="M-10 322 Q40 344 78 318 V344 Q40 366 -10 346 Z M1010 322 Q960 344 922 318 V344 Q960 366 1010 346 Z" fill="#ffd400"/>
    <path d="M-10 -10 H1010 V34 ${[...Array(10)].map((_, i) => `Q${960 - i * 102} 78 ${908 - i * 102} 34`).join(" ")} Z" fill="#e8173c"/></g></svg>`;
  const HOST = `<svg viewBox="0 0 240 400" aria-hidden="true"><g stroke="#111" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
    <path d="M86 340 V384 M154 340 V384" stroke-width="30"/><path d="M86 340 V380 M154 340 V380" stroke="#1b2a6b" stroke-width="18"/><path d="M60 392 Q60 372 92 374 V392 Z M180 392 Q180 372 148 374 V392 Z" fill="#fff"/>
    <g class="spn-harm l"><path d="M66 246 Q24 262 20 306" fill="none" stroke-width="34"/><path d="M66 246 Q24 262 20 306" fill="none" stroke="#ffd400" stroke-width="22"/><circle cx="20" cy="312" r="17" fill="#ff7ac0"/></g>
    <path d="M52 236 Q120 196 188 236 L196 350 H44 Z" fill="#ffd400"/><path d="M96 214 L120 300 L144 214 Z" fill="#fff"/><path d="M120 226 l-28 -15 v30 Z M120 226 l28 -15 v30 Z" fill="#e8173c"/>
    <path d="M30 100 Q-6 60 40 44 Q40 4 88 18 Q120 -14 152 18 Q200 4 200 44 Q246 60 210 100 Z" fill="#2fc4ff"/><ellipse cx="120" cy="136" rx="78" ry="76" fill="#ff7ac0"/><path d="M44 116 Q60 66 120 74 Q180 66 196 116 Q160 90 120 100 Q80 90 44 116 Z" fill="#2fc4ff"/>
    <circle cx="92" cy="132" r="25" fill="#fff"/><circle cx="150" cy="130" r="21" fill="#fff"/><g class="spn-hpup" fill="#111" stroke="none"><circle cx="97" cy="136" r="11"/><circle cx="148" cy="134" r="9"/></g>
    <path class="spn-hgrin" d="M74 166 Q120 186 166 166 Q160 208 120 208 Q80 208 74 166 Z" fill="#fff"/><path class="spn-hgrin" d="M97 173 V203 M120 177 V208 M143 173 V203" fill="none" stroke-width="3"/><ellipse class="spn-hgasp" cx="120" cy="184" rx="17" ry="21" fill="#5a0f1e"/>
    <g class="spn-harm r"><path d="M176 246 Q226 236 214 184" fill="none" stroke-width="34"/><path d="M176 246 Q226 236 214 184" fill="none" stroke="#ffd400" stroke-width="22"/><path d="M212 184 L196 152" stroke-width="14"/><circle cx="192" cy="144" r="15" fill="#777"/><circle cx="214" cy="184" r="17" fill="#ff7ac0"/></g></g></svg>`;
  const BULBS = `<svg class="spn-bulbs" viewBox="0 0 100 100" aria-hidden="true">${[...Array(20)].map((_, i) => { const a = i * Math.PI / 10; return `<circle cx="${(50 + 48.6 * Math.sin(a)).toFixed(2)}" cy="${(50 - 48.6 * Math.cos(a)).toFixed(2)}" r="1.5"/>`; }).join("")}</svg>`;

  const CSS = `
  .spn-show { position:absolute; inset:0; width:100%; height:100%; }
  .spn-host { position:absolute; bottom:1%; pointer-events:none; transform-origin:50% 100%; } .spn-host svg { display:block; width:100%; height:100%; overflow:visible; }
  .spn-hgasp { opacity:0; } .spn-host.gasp .spn-hgasp { opacity:1; } .spn-host.gasp .spn-hgrin { opacity:0; }
  .spn-hpup { animation:spn-look 2.6s steps(3) infinite alternate; }
  .spn-harm { transform-box:fill-box; transition:transform .2s cubic-bezier(.2,1.6,.4,1); } .spn-harm.l { transform-origin:100% 0; }
  .spn-host.yay { animation:spn-hosthop .3s ease-in-out 4 alternate; } .spn-host.yay .spn-harm.l { transform:rotate(105deg); }
  @keyframes spn-look { from { transform:translateX(-6px); } to { transform:translateX(8px); } }
  @keyframes spn-hosthop { to { transform:translateY(-6%) rotate(3deg); } }
  .spn-stand { position:absolute; bottom:0; pointer-events:none; background:#1b2a6b; border:5px solid #111; border-bottom:none; clip-path:polygon(36% 0, 64% 0, 100% 100%, 0 100%); }
  .spn-bulbs { position:absolute; inset:-6px; z-index:2; pointer-events:none; overflow:visible; } .spn-bulbs circle { fill:#fff6b0; stroke:#111; stroke-width:.5; }
  .spn-wheel.hop .spn-bulbs circle:nth-child(odd) { fill:#ff5ad0; }
  .spn { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding:4px 0 8px; }
  .spn-top { flex:none; display:flex; align-items:center; gap:14px; min-height:64px; }
  .spn-card { min-width:88px; max-width:60vw; padding:2px 14px; background:#fff; color:#111; border:5px solid #111; border-radius:14px; box-shadow:0 5px 0 #111;
    font-size:44px; line-height:1.2; text-align:center; cursor:pointer; white-space:nowrap; touch-action:manipulation; }
  .spn-card.next { animation:spn-next .45s cubic-bezier(.2,1.8,.4,1); }
  .spn-pips { display:flex; flex-direction:column; gap:4px; }
  .spn-row { display:flex; gap:5px; }
  .spn-pip { width:22px; height:22px; border:3px solid #111; border-radius:50%; background:#fff; display:flex; align-items:center; justify-content:center; font-size:12px; line-height:1; }
  .spn-pip.on { background:#ffd400; } .spn-pip.on::after { content:"⭐"; }
  .spn-pip.miss { background:#444; } .spn-pip.miss::after { content:"✕"; color:#fff; font-weight:900; }
  .spn-stage { position:relative; flex:1; min-height:0; width:100%; box-sizing:border-box; overflow:hidden; border:5px solid #111; border-radius:16px; display:flex; align-items:center; justify-content:center; }
  .spn-wheel { position:relative; width:var(--ws); height:var(--ws); border-radius:50%; border:6px solid #111; box-shadow:0 7px 0 #111; overflow:visible; background:#ffb000; }
  .spn-wheel.shake { animation:spn-shake .3s linear 2; }
  .spn-disc { position:absolute; inset:2.6%; border:4px solid #111; border-radius:50%; overflow:hidden; }
  .spn-plate { position:absolute; left:50%; top:50%; width:var(--pw); height:var(--pw); margin:calc(var(--pw) * -.5) 0 0 calc(var(--pw) * -.5); z-index:3;
    background:#fff; color:#111; border:5px solid #111; border-radius:50%; box-shadow:0 4px 0 #111; display:flex; align-items:center; justify-content:center;
    font-size:calc(var(--pw) * .55); line-height:1; white-space:nowrap; cursor:pointer; touch-action:manipulation; padding:0; font-family:inherit; }
  .spn-plate.word { border-radius:22px; width:calc(var(--pw) * 1.5); margin-left:calc(var(--pw) * -.75); }
  .spn-plate.in { animation:spn-in .3s cubic-bezier(.2,1.6,.4,1) both; }
  .spn-plate.right { background:#7dff9a; box-shadow:0 0 0 5px #fff, 0 0 0 10px #00b86b; animation:spn-wiggle .4s ease-in-out 3; }
  .spn-plate.bad { background:#ff8a99; }
  .spn-plate.dim { opacity:.45; }
  /* the arrow: a shaft and a head, turning about the hub; the eyes sit on the hub and don't turn */
  .spn-arrow { position:absolute; left:50%; top:50%; width:0; height:0; z-index:4; pointer-events:none; }
  .spn-shaft { position:absolute; left:calc(var(--aw) * -.5); bottom:0; width:var(--aw); height:var(--al); background:#ff2e3b; border:4px solid #111; border-bottom:none; border-radius:8px 8px 0 0; }
  .spn-head { position:absolute; left:calc(var(--aw) * -1.2); bottom:calc(var(--al) - 2px); width:0; height:0; border-left:calc(var(--aw) * 1.2) solid transparent;
    border-right:calc(var(--aw) * 1.2) solid transparent; border-bottom:calc(var(--aw) * 2.2) solid #111; }
  .spn-head::after { content:""; position:absolute; left:calc(var(--aw) * -.95); top:calc(var(--aw) * .35); border-left:calc(var(--aw) * .95) solid transparent;
    border-right:calc(var(--aw) * .95) solid transparent; border-bottom:calc(var(--aw) * 1.7) solid #ff2e3b; }
  .spn-hub { position:absolute; left:50%; top:50%; width:calc(var(--aw) * 3.4); height:calc(var(--aw) * 3.4); margin:calc(var(--aw) * -1.7) 0 0 calc(var(--aw) * -1.7); z-index:5;
    background:#ff2e3b; border:5px solid #111; border-radius:50%; pointer-events:none; }
  .spn-wheel.hop { animation:spn-hop .4s cubic-bezier(.2,1.6,.4,1) 3; }
  .spn-face { position:absolute; inset:0; z-index:1; pointer-events:none; }
  .spn-eye { position:absolute; top:24%; width:20%; aspect-ratio:1; background:#fff; border:5px solid #111; border-radius:50%; }
  .spn-eye.l { left:21%; } .spn-eye.r { right:21%; top:27%; width:17%; }
  .spn-eye i { position:absolute; left:28%; top:30%; width:46%; aspect-ratio:1; background:#111; border-radius:50%; animation:spn-goggle 1.1s ease-in-out infinite; }
  .spn-mouth { position:absolute; left:30%; top:66%; width:40%; height:15%; background:#5a0f1e; border:5px solid #111; border-radius:0 0 99px 99px; overflow:hidden; }
  .spn-mouth::after { content:""; position:absolute; left:34%; bottom:-10%; width:32%; height:70%; background:#ff7a9c; border:3px solid #111; border-radius:50%; }
  .spn-wheel.sad .spn-mouth { border-radius:99px 99px 0 0; height:11%; top:70%; } .spn-wheel.sad .spn-mouth::after { display:none; }
  .spn-wheel.sad .spn-eye i { animation:none; left:36%; top:48%; }
  .spn-me { position:absolute; z-index:7; pointer-events:none; width:var(--mez); height:var(--mez); right:var(--mer, 10px); bottom:calc(var(--stz) + 26px); }
  .spn-me.press { animation:spn-press .25s ease-out; }
  @keyframes spn-press { 40% { transform:translate(10px, 8px) scale(.94); } }
  .spn-stop { position:absolute; right:var(--str, 10px); bottom:14px; z-index:8; width:var(--stz); height:var(--stz); box-sizing:border-box;
    border-radius:50%; border:6px solid #111; background:#ff2e3b; color:#fff; font:inherit; font-size:max(18px, calc(var(--stz) * .19)); line-height:1; box-shadow:0 7px 0 #111; cursor:pointer; touch-action:manipulation;
    animation:spn-pulse .8s ease-in-out infinite alternate; }
  .spn-stop:active { transform:translateY(5px); box-shadow:0 2px 0 #111; }
  .spn-fx { position:absolute; inset:0; pointer-events:none; z-index:9; overflow:visible; }
  .spn-word { position:absolute; transform:translate(-50%, -50%) rotate(-8deg); font-size:2.2rem; color:#ffd400; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:spn-word .9s ease-out forwards; }
  .spn-word.bad { color:#ff4d6d; }
  @keyframes spn-next { 0% { transform:scale(.4); } 60% { transform:scale(1.25); } 100% { transform:none; } }
  @keyframes spn-shake { 25% { transform:translate(-6px, 3px); } 75% { transform:translate(6px, -3px); } }
  @keyframes spn-in { from { scale:.3; opacity:0; } }
  @keyframes spn-wiggle { 25% { rotate:-6deg; } 75% { rotate:6deg; } }
  @keyframes spn-hop { 50% { transform:translateY(-14%); } }
  @keyframes spn-goggle { 0%, 100% { transform:translate(-16%, 0); } 50% { transform:translate(16%, -12%); } }
  @keyframes spn-pulse { to { scale:1.07; } }
  @keyframes spn-word { from { opacity:1; transform:translate(-50%, -50%) rotate(-8deg) scale(.5); } 25% { transform:translate(-50%, -60%) rotate(-8deg) scale(1.15); }
    75% { opacity:1; } to { opacity:0; transform:translate(-50%, -100%) rotate(-8deg); } }
  @media (prefers-reduced-motion: reduce) { .spn-card.next, .spn-plate.in, .spn-word, .spn-wheel.shake, .spn-stop, .spn-eye i, .spn-hpup, .spn-host { animation:none !important; } }
  `;
  function injectCss() {
    if (document.getElementById("spn-css")) return;
    const s = document.createElement("style"); s.id = "spn-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  registerMicrogame({
    id: "stop-spinner",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 17000,       // 3 stops (the beats between them don't count)
    input: "tap",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      const { tone, sweep } = ctx.sfx;
      const N = speed >= 2 ? 5 : speed >= 1.5 ? 4 : 3;
      const S = ctx.choiceSteps(NEED, N, { lowercase: true });
      let C = S[0];
      const revMs = 3800 / (0.6 + 0.4 * speed); // one full turn

      const wrap = document.createElement("div");
      wrap.className = "spn";
      const top = document.createElement("div");
      top.className = "spn-top";
      const card = document.createElement("div");
      card.className = "spn-card";
      const pips = document.createElement("div");
      pips.className = "spn-pips";
      pips.innerHTML = `<div class="spn-row hits">${'<span class="spn-pip"></span>'.repeat(NEED)}</div><div class="spn-row misses">${'<span class="spn-pip"></span>'.repeat(MISSES)}</div>`;
      top.append(card, pips);
      const stage = document.createElement("div");
      stage.className = "spn-stage";
      const wheel = document.createElement("div");
      wheel.className = "spn-wheel";
      const disc = document.createElement("div");
      disc.className = "spn-disc";
      const arrow = document.createElement("div");
      arrow.className = "spn-arrow";
      arrow.innerHTML = '<div class="spn-shaft"></div><div class="spn-head"></div>';
      const hub = document.createElement("div");
      hub.className = "spn-hub";
      const face = document.createElement("div");
      face.className = "spn-face";
      face.innerHTML = '<div class="spn-eye l"><i></i></div><div class="spn-eye r"><i></i></div><div class="spn-mouth"></div>';
      const me = document.createElement("div");
      me.className = "spn-me";
      const mascot = window.Mascot ? window.Mascot.el("var(--mez)") : document.createElement("div");
      me.appendChild(mascot);
      const fx = document.createElement("div");
      fx.className = "spn-fx";
      const stopBtn = document.createElement("button");
      stopBtn.className = "spn-stop";
      stopBtn.textContent = TEXT.stop;
      stopBtn.setAttribute("aria-label", "Stop");
      wheel.append(disc, face, arrow, hub);
      wheel.insertAdjacentHTML("beforeend", BULBS);
      stage.innerHTML = `${SHOW}<div class="spn-stand"></div><div class="spn-host">${HOST}</div>`;
      const stand = stage.querySelector(".spn-stand"), host = stage.querySelector(".spn-host");
      let hostN = 0;
      const act = (cls, ms) => { const n = ++hostN; host.classList.remove("yay", "gasp"); void host.offsetWidth; host.classList.add(cls); ctx.later(() => { if (n === hostN) host.classList.remove(cls); }, ms); };
      stage.append(wheel, me, stopBtn);
      wrap.append(top, stage, fx);
      ctx.root.appendChild(wrap);

      // ---------- Layout ----------
      let WS = 300, plates = [];
      function layout() {
        const h = stage.clientHeight;
        const stz0 = Math.max(76, Math.min(Math.min(stage.clientHeight, stage.clientWidth) * 0.3, 120));
        // Wide screen: the wheel in the middle, a BIG STOP and your character right beside it (as big as the host).
        // Otherwise a narrow column on the right: character above STOP, clear of the wheel.
        const side = (stage.clientWidth - Math.min(h - 34, 560)) / 2, wide = side >= 170;
        const colW = wide ? 0 : Math.max(stz0, Math.min(stz0 * 1.1, 120)) + 20;
        stage.style.paddingRight = `${colW}px`;
        const w = stage.clientWidth - colW;
        WS = Math.max(150, Math.min(h - 34, w - 24, 560));
        const stW = WS * 0.62, free = (w - WS) / 2;
        stand.style.cssText = `left:${w / 2 - stW / 2}px; width:${stW}px; height:${h / 2}px;`;
        // the host stands in the space beside the wheel (none on a phone)
        const hh = Math.min(h * 0.74, (free - 14) / 0.6);
        host.style.cssText = free < 100 ? "display:none" : `height:${hh}px; width:${hh * 0.6}px; left:${(free - hh * 0.6) / 2}px;`;
        const pw = Math.max(46, Math.min(WS * (N > 3 ? 0.22 : 0.26), 110));
        const aw = Math.max(8, WS * 0.028);
        wheel.style.setProperty("--ws", `${WS}px`);
        stage.style.setProperty("--ws", `${WS}px`);
        const stz = wide ? Math.min(side - 36, h * 0.38, 230) : Math.max(76, Math.min(WS * 0.3, 120));
        const mez = wide ? Math.min(side - 36, h - stz - 70, 230) : Math.max(70, Math.min(stz * 1.1, 120));
        stage.style.setProperty("--stz", `${stz}px`);
        stage.style.setProperty("--mez", `${mez}px`);
        stage.style.setProperty("--str", `${wide ? (side - stz) / 2 : 10}px`);
        stage.style.setProperty("--mer", `${wide ? (side - mez) / 2 : 10}px`);
        wheel.style.setProperty("--pw", `${pw}px`);
        wheel.style.setProperty("--aw", `${aw}px`);
        wheel.style.setProperty("--al", `${WS * 0.5 - pw * 0.8 - aw * 2.2}px`);
        const rad = WS * 0.5 - pw * 0.7;
        plates.forEach((p) => {
          const a = (p.i * 360) / N * Math.PI / 180;
          p.el.style.transform = `translate(${Math.sin(a) * rad}px, ${-Math.cos(a) * rad}px)`;
        });
      }
      function paintDisc() {
        // conic-gradient starts at the top, clockwise: shift by half a sector so sector i is centred on i*360/N
        disc.style.background = `conic-gradient(from ${-180 / N}deg, ${[...Array(N)].map((_, i) => {
          const a0 = (i * 360) / N, a1 = ((i + 1) * 360) / N;
          return `${COLORS[i % COLORS.length]} ${a0}deg ${a1}deg`;
        }).join(", ")})`;
      }
      function dealPlates(anim) {
        plates.forEach((p) => p.el.remove());
        const order = ctx.shuffle(C.row.slice());
        plates = order.map((opt, i) => {
          const el = document.createElement("button");
          el.className = "spn-plate" + (opt.kind === "word" ? " word" : "") + (anim ? " in" : "");
          el.textContent = opt.text;
          el.setAttribute("aria-label", TEXT.plate(opt.spoken));
          if (opt.kind === "word") el.style.fontSize = `calc(var(--pw) * ${Math.min(0.4, 1.1 / Math.max(2, opt.text.length * 0.62))})`;
          wheel.appendChild(el);
          return { opt, el, i };
        });
        layout();
      }

      // ---------- The spin ----------
      let ang = Math.random() * 360, dir = Math.random() < 0.5 ? 1 : -1, spinning = true, last = 0;
      let step = 0, misses = 0, done = false, busy = false;
      const sectorOf = (a) => Math.round((((a % 360) + 360) % 360) / (360 / N)) % N;
      const rightIdx = () => plates.findIndex((p) => p.opt.right);
      const angleDiffToRight = () => {
        const t = (rightIdx() * 360) / N;
        return Math.abs((((ang - t) % 360) + 540) % 360 - 180);
      };
      function frame(t) {
        if (ctx.ended && !spinning) return;
        const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
        last = t;
        if (spinning && !done) {
          ang += dir * (360 / revMs) * dt * 1000;
          arrow.style.transform = `rotate(${ang}deg)`;
        }
        ctx.raf(frame);
      }
      // keep the arrow away from the right plate when a new target comes (so it isn't free)
      function startAngle() {
        const t = (rightIdx() * 360) / N;
        ang = t + 180 / N * 2 + Math.random() * 120;
        arrow.style.transform = `rotate(${ang}deg)`;
      }

      function stop() {
        if (done || busy || ctx.ended || !spinning) return;
        busy = true; ctx.pauseTimer(6000); spinning = false;
        me.classList.remove("press"); void me.offsetWidth; me.classList.add("press");
        const k = sectorOf(ang), p = plates[k];
        const cen = (k * 360) / N, dd = ((((ang - cen) % 360) + 540) % 360) - 180;
        ang = cen + dd * 0.15; // it snaps (almost) onto the plate it is nearest
        arrow.style.transform = `rotate(${ang}deg)`;
        arrow.animate([{ transform: `rotate(${ang + dir * 9}deg)` }, { transform: `rotate(${ang}deg)` }], { duration: 260, easing: "cubic-bezier(.2,1.8,.4,1)" });
        tone(520, 0.05, "square", 0.08);
        if (p.opt.right) good(p); else wrong(p);
      }
      function good(p) {
        p.el.classList.add("right"); act("yay", 1300);
        wheel.classList.add("hop"); ctx.later(() => wheel.classList.remove("hop"), 1300);
        if (window.Mascot) { window.Mascot.mood(mascot, "cheer"); ctx.later(() => window.Mascot.mood(mascot, null), 1200); }
        tone(880, 0.07, "triangle", 0.1); tone(1320, 0.09, "triangle", 0.08, 0.07);
        word(TEXT.good[step % 3], false);
        ctx.confetti(fx, stage.offsetLeft + stage.clientWidth / 2, stage.offsetTop + stage.clientHeight / 2, { count: 30 });
        if (p.opt.kind === "pic") ctx.say(p.opt.spoken);
        pips.querySelector(".hits").children[step].classList.add("on");
        step++;
        if (step >= NEED) {
          done = true; ctx.win();
          [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "triangle", 0.1, 0.2 + i * 0.08));
          ctx.confetti(fx, stage.offsetLeft + stage.clientWidth / 2, stage.offsetTop + stage.clientHeight / 2, { count: 90 });
          ctx.say(C.answer);
          return;
        }
        ctx.later(nextTarget, 650);
      }
      function nextTarget() {
        if (done) return;
        ctx.pauseTimer(BEAT_MS);
        C = S[step];
        showCard(true);
        tone(98, 0.08, "square", 0.1); tone(98, 0.08, "square", 0.1, 0.16);
        ctx.later(() => { if (!done) ctx.say(C.prompt); }, 150);
        dealPlates(true);
        dir = -dir;
        startAngle();
        spinning = true;
        busy = false;
      }
      function wrong(p) {
        p.el.classList.add("bad"); act("gasp", 900);
        wheel.classList.add("sad");
        if (window.Mascot) { window.Mascot.mood(mascot, "sad"); ctx.later(() => window.Mascot.mood(mascot, null), 900); }
        wheel.classList.add("shake");
        sweep(500, 150, 0.3, "sawtooth", 0.08);
        word(TEXT.bad, true);
        misses++;
        pips.querySelector(".misses").children[misses - 1].classList.add("miss");
        if (misses >= MISSES) {
          done = true; ctx.lose();
          ctx.later(showRight, 500); ctx.say(C.answer);
          return;
        }
        ctx.later(() => { wheel.classList.remove("shake"); p.el.classList.remove("bad"); wheel.classList.remove("sad"); spinning = true; busy = false; ctx.pauseTimer(0); }, 700);
      }
      function showRight() { plates.forEach((p) => p.el.classList.add(p.opt.right ? "right" : "dim")); }
      function showCard(anim) {
        card.textContent = C.cardText;
        card.style.fontSize = C.cardText.length > 2 ? `${Math.max(22, Math.min(44, 190 / C.cardText.length))}px` : "";
        if (anim) { card.classList.remove("next"); void card.offsetWidth; card.classList.add("next"); }
      }
      function word(text, bad) {
        const e = document.createElement("div");
        e.className = "spn-word" + (bad ? " bad" : "");
        e.textContent = text;
        e.style.left = `${stage.offsetLeft + stage.clientWidth / 2}px`; e.style.top = `${stage.offsetTop + stage.clientHeight * 0.18}px`;
        fx.appendChild(e);
        ctx.later(() => e.remove(), 900);
      }
      function replay() { if (!done) ctx.say(C.prompt); }

      const go = (e) => { e.preventDefault(); stop(); };
      stopBtn.addEventListener("pointerdown", go);
      wheel.addEventListener("pointerdown", go);
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); replay(); });
      ctx.onTimeout(() => { done = true; spinning = false; wheel.classList.add("sad"); showRight(); ctx.say(C.answer); });
      function onKey(e) {
        if (e.key === " " || e.key === "Enter") { e.preventDefault(); stop(); }
      }
      document.addEventListener("keydown", onKey);

      paintDisc();
      showCard(false);
      dealPlates(false);
      startAngle();
      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(stage);
      ctx.say(C.prompt);
      const holdMs = ctx.reveal(card);
      spinning = false;
      ctx.later(() => { spinning = true; }, holdMs || 0); // the arrow waits while the card is shown big
      ctx.raf(frame);
      ctx.later(() => ctx.hint(stopBtn, null, { small: true }), 200 + (holdMs || 0));

      // Tutorial: point at the card, then tap STOP while the arrow is over the right plate; again for each new target.
      ctx.tutorial(S.map((s) => s.target), async (f) => {
        await f.point(card, 800);
        for (let n = 0; n < NEED && !done; n++) {
          await f.until(() => !busy && step === n && spinning, 4000);
          if (n) await f.point(card, 500);
          await f.until(() => spinning && angleDiffToRight() < 180 / N * 0.35, 9000);
          await f.tapNow(stopBtn);
          await f.until(() => step > n || done, 2000);
          await f.step(); // (a tutorial shows a step or two, then cuts to the child's turn)
        }
      });
      return () => { done = true; spinning = false; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
