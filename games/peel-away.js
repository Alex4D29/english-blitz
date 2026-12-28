// PEEL AWAY — a rhythm game (`choiceSteps`, 3 rounds). A bunch of silly googly-eyed bananas stands on a table, each with
// an answer on its belly; the card shows the target. Tap a banana to PEEL it: the right one reveals a yummy banana that
// the monkey gobbles (YUM!, then a new target); a wrong one reveals a BOMB that goes BOOM (✕; that bomb is gone).
// 3 right peels win; 2 booms lose.
(function () {
  const TEXT = {
    name: { en: "Peel Away" },
    icon: "🍌",
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find it on a banana."],
        ["👆", "Tap the banana that matches. Peel it!"],
        ["🐵", "A yummy banana? The monkey eats it! A bomb? BOOM! Peel 3 right ones."],
      ],
      tips: [
        "Every round has a new card.",
        "A bomb gives you a ✕. Two ✕ and you lose.",
        "Tap the card to hear it again.",
      ],
    } }),
    instruction: { en: "PEEL THE\nRIGHT ONE!" },
    yum: ["YUM!", "GULP!", "BURP!"], boom: "BOOM!", win: "YUMMY!",
  };
  const NEED = 3, MISSES = 2, BEAT_MS = 800;
  const PEELS = ["#ffe45e", "#ffd400", "#ffec7a", "#ffcf3a", "#fff08a"];
  // A banana farm (2026-12-28): banana trees, a volcano, a hut, and a proper big monkey sitting in front of the table
  const TREE = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${f ? -s : s} ${s})"><path d="M-16 0 Q-8 -120 10 -226 L36 -222 Q20 -110 22 0 Z" fill="#a9743c"/><path d="M-9 -50 Q6 -42 20 -50 M-4 -100 Q10 -92 24 -100 M2 -150 Q16 -142 30 -150" fill="none"/><path d="M24 -226 Q-40 -330 -140 -262 Q-60 -262 24 -226 Z M24 -226 Q-30 -260 -110 -186 Q-40 -200 24 -226 Z" fill="#2f9e44"/><path d="M24 -226 Q60 -340 170 -290 Q90 -270 24 -226 Z M24 -226 Q90 -270 150 -196 Q80 -214 24 -226 Z M24 -226 Q-10 -330 40 -372 Q66 -300 24 -226 Z" fill="#46c25c"/><g fill="#ffd400"><path d="M30 -222 Q34 -170 62 -168 Q48 -192 50 -222 Z M22 -220 Q14 -166 38 -156 Q32 -186 40 -218 Z M12 -220 Q-10 -178 8 -158 Q12 -190 28 -218 Z"/></g></g>`;
  const FARM = `<svg class="pel-farm" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><rect width="1000" height="560" fill="#8fd3ff"/><g stroke="#111" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><circle cx="820" cy="76" r="44" fill="#ffd400"/><path d="M330 300 L450 110 Q490 128 530 110 L660 300 Z" fill="#a58bbd"/><path d="M450 110 Q490 128 530 110 L546 134 Q520 176 500 142 Q480 180 462 146 Q444 162 436 132 Z" fill="#ff6b3d"/><g fill="#fff"><path d="M470 80 q-26 -4 -20 -26 q10 -24 38 -14 q20 -24 44 -4 q26 2 18 28 q-6 18 -30 14 q-26 14 -50 2 Z"/><path d="M150 84 q-24 -2 -18 -22 q10 -20 34 -10 q18 -20 40 -2 q24 2 16 22 q-6 14 -26 12 Z"/></g>
    <path d="M-10 270 Q200 210 420 262 T1010 240 V600 H-10 Z" fill="#7ed56f"/><path d="M-10 318 Q300 280 600 312 T1010 300 V600 H-10 Z" fill="#5bbf5b"/>${TREE(66, 330, 0.95, false)}${TREE(940, 330, 0.95, true)}${TREE(268, 292, 0.55, true)}${TREE(726, 292, 0.55, false)}</g></svg>`;
  const MONKEY = `<svg viewBox="0 0 320 320" aria-hidden="true"><g stroke="#111" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M226 292 Q318 300 300 230 Q288 196 264 218" fill="none" stroke-width="24"/><path d="M226 292 Q318 300 300 230 Q288 196 264 218" fill="none" stroke="#8a5a2b" stroke-width="13"/>
    <path d="M90 330 Q74 206 160 204 Q246 206 230 330 Z" fill="#8a5a2b"/><ellipse cx="160" cy="284" rx="44" ry="50" fill="#f2cf9a"/>
    <g class="pel-arm l"><path d="M100 246 Q46 250 38 196" fill="none" stroke-width="36"/><path d="M100 246 Q46 250 38 196" fill="none" stroke="#8a5a2b" stroke-width="24"/><circle cx="38" cy="190" r="20" fill="#f2cf9a"/></g><g class="pel-arm r"><path d="M220 246 Q274 250 282 196" fill="none" stroke-width="36"/><path d="M220 246 Q274 250 282 196" fill="none" stroke="#8a5a2b" stroke-width="24"/><circle cx="282" cy="190" r="20" fill="#f2cf9a"/></g>
    <circle cx="62" cy="106" r="32" fill="#8a5a2b"/><circle cx="62" cy="106" r="17" fill="#f2cf9a"/><circle cx="258" cy="106" r="32" fill="#8a5a2b"/><circle cx="258" cy="106" r="17" fill="#f2cf9a"/><path d="M146 26 Q140 2 124 4 M160 24 Q164 -4 182 0" fill="none"/><ellipse cx="160" cy="116" rx="94" ry="96" fill="#8a5a2b"/><path d="M160 70 Q190 40 222 78 Q242 112 226 140 Q232 200 160 202 Q88 200 94 140 Q78 112 98 78 Q130 40 160 70 Z" fill="#f2cf9a"/>
    <circle cx="128" cy="102" r="27" fill="#fff"/><circle cx="190" cy="100" r="22" fill="#fff"/><g class="pel-pup" fill="#111" stroke="none"><circle cx="131" cy="98" r="12"/><circle cx="189" cy="96" r="10"/></g><path d="M151 131 h2 M167 131 h2" stroke-width="7"/>
    <path class="m-grin" d="M112 148 Q160 164 208 148 Q202 190 160 190 Q118 190 112 148 Z" fill="#5a0f1e"/><path class="m-grin" d="M136 184 Q160 164 184 184 Q160 194 136 184 Z" fill="#ff7a9c" stroke-width="3"/><ellipse class="m-open" cx="160" cy="166" rx="38" ry="30" fill="#5a0f1e"/><path class="m-sad" d="M124 180 Q160 146 196 180" fill="none"/></g></svg>`;
  const CRATE = `<svg class="pel-prop l" viewBox="0 0 260 220" aria-hidden="true"><g stroke="#111" stroke-width="5" stroke-linejoin="round"><g fill="#ffd400"><path d="M40 110 Q30 40 74 26 Q72 70 92 112 Z M84 110 Q86 30 128 18 Q118 66 136 112 Z M130 110 Q140 36 186 32 Q168 72 180 112 Z"/><path d="M168 112 Q196 50 226 62 Q210 84 214 112 Z" fill="#ffe45e"/></g><path d="M20 106 H236 L226 206 H30 Z" fill="#c98a45"/><path d="M23 138 H233 M26 172 H230 M60 106 V206 M196 106 V206" fill="none"/></g></svg>
    <svg class="pel-prop r" viewBox="0 0 260 220" aria-hidden="true"><g stroke="#111" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M40 206 Q66 160 60 120 M40 206 Q30 150 12 132 M40 206 Q90 176 108 150" fill="none" stroke-width="12"/><path d="M40 206 Q66 160 60 120 M40 206 Q30 150 12 132 M40 206 Q90 176 108 150" fill="none" stroke="#2f9e44" stroke-width="5"/><g fill="#ff5a8a"><circle cx="60" cy="112" r="20"/><circle cx="16" cy="126" r="15"/><circle cx="112" cy="144" r="17"/></g><g fill="#ffd400"><circle cx="60" cy="112" r="7"/><circle cx="16" cy="126" r="5"/><circle cx="112" cy="144" r="6"/></g><path d="M150 200 Q170 160 200 152 L206 140 L218 152 Q240 170 250 206 Q232 184 222 180 Q222 200 210 208 Q206 186 200 180 Q176 186 150 200 Z" fill="#ffd400"/></g></svg>`;
  const CSS = `
  .pel-prop { position:absolute; bottom:2%; height:30%; z-index:4; pointer-events:none; } .pel-prop.l { left:9%; } .pel-prop.r { right:9%; } .pel-scene.slim .pel-prop { display:none; }
  .pel-farm { position:absolute; left:0; top:0; width:100%; height:100%; }
  .pel-legs { position:absolute; left:4%; right:4%; top:62%; bottom:0; } .pel-legs i { position:absolute; top:0; height:52%; background:#8f5a26; border:5px solid #111; box-sizing:border-box; width:26px; } .pel-legs i:last-child { right:0; }
  .pel-monkey svg { display:block; width:100%; height:100%; overflow:visible; }
  .pel-monkey .m-open, .pel-monkey .m-sad { opacity:0; }
  .pel-monkey:is(.chomp, .scared) .m-open { opacity:1; } .pel-monkey.sad .m-sad { opacity:1; } .pel-monkey:is(.chomp, .scared, .sad) .m-grin { opacity:0; }
  .pel-monkey.sad .m-open { opacity:0; }
  .pel-monkey .pel-arm { transform-box:fill-box; transition:transform .18s cubic-bezier(.2,1.6,.4,1); } .pel-monkey .pel-arm.l { transform-origin:100% 100%; } .pel-monkey .pel-arm.r { transform-origin:0 100%; }
  .pel-monkey:is(.chomp, .hop, .scared) .pel-arm.l { transform:rotate(24deg) translateY(-12px); } .pel-monkey:is(.chomp, .hop, .scared) .pel-arm.r { transform:rotate(-24deg) translateY(-12px); }
  .pel-monkey.sad .pel-pup { transform:translateY(8px); }
  .pel { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding:4px 0 6px; }
  .pel-top { flex:none; display:flex; align-items:center; gap:12px; min-height:60px; }
  .pel-card { min-width:84px; padding:2px 14px; background:#fff; color:#111; border:5px solid #111; border-radius:14px; box-shadow:0 5px 0 #111; font-size:40px; line-height:1.2; text-align:center; cursor:pointer; white-space:nowrap; touch-action:manipulation; }
  .pel-card.next { animation:pel-next .45s cubic-bezier(.2,1.8,.4,1); }
  .pel-pips { display:flex; flex-direction:column; gap:4px; }
  .pel-row2 { display:flex; gap:5px; }
  .pel-pip { width:22px; height:22px; border:3px solid #111; border-radius:50%; background:#fff; font-size:12px; line-height:1; display:flex; align-items:center; justify-content:center; }
  .pel-pip.on { background:#ffd400; } .pel-pip.on::after { content:"🍌"; }
  .pel-pip.miss { background:#444; } .pel-pip.miss::after { content:"✕"; color:#fff; font-weight:900; }
  .pel-scene { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:#5bbf5b; }
  .pel-scene.shake { animation:pel-shake .35s linear; }
  .pel-table { position:absolute; left:1.5%; right:1.5%; top:47%; height:16%; border:5px solid #111; border-radius:12px; background:linear-gradient(#111 0 0) 0 66%/100% 5px no-repeat, linear-gradient(#e0a85e 0 64%, #a86a30 64% 100%); }
  .pel-row { position:absolute; left:0; right:0; top:0; height:54%; display:flex; justify-content:space-around; align-items:flex-end; z-index:3; }
  .pel-nana { position:relative; width:var(--bw); height:calc(var(--bw) * 1.55); background:none; border:none; padding:0; cursor:pointer; touch-action:manipulation; font:inherit; transform-origin:50% 100%; }
  .pel-nana.in { animation:pel-in .35s cubic-bezier(.2,1.6,.4,1) both; }
  .pel-nana .skin { position:absolute; left:14%; right:14%; top:0; bottom:0; background:var(--pc); border:5px solid #111; border-radius:50% 50% 46% 46% / 34% 34% 66% 66%; z-index:2; }
  .pel-nana .stalk { position:absolute; left:42%; width:16%; top:-7%; height:11%; background:#6b4a1f; border:4px solid #111; border-radius:5px; z-index:3; }
  .pel-nana .plate { position:absolute; left:6%; right:6%; top:52%; height:34%; background:#fff; border:4px solid #111; border-radius:12px; display:flex; align-items:center; justify-content:center;
    font-size:calc(var(--bw) * .34); line-height:1; color:#111; white-space:nowrap; z-index:4; }
  .pel-nana .eye { position:absolute; top:18%; width:22%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; z-index:4; }
  .pel-nana .eye.l { left:26%; } .pel-nana .eye.r { left:54%; width:18%; top:20%; }
  .pel-nana .eye i { position:absolute; left:28%; top:30%; width:46%; aspect-ratio:1; background:#111; border-radius:50%; animation:pel-goggle 1.2s ease-in-out infinite; }
  .pel-nana .mouth { position:absolute; left:38%; top:36%; width:24%; height:6%; background:#5a0f1e; border:3px solid #111; border-radius:0 0 99px 99px; z-index:4; }
  /* peeling: the skin splits into two flaps that fall away, the plate and face go, and the inside pops up */
  .pel-nana .flap { display:none; position:absolute; top:0; bottom:0; width:22%; background:var(--pc); border:5px solid #111; z-index:5; }
  .pel-nana .flap.l { left:14%; border-radius:60% 0 0 40% / 40% 0 0 60%; transform-origin:0 100%; }
  .pel-nana .flap.r { right:14%; border-radius:0 60% 40% 0 / 0 40% 60% 0; transform-origin:100% 100%; }
  .pel-nana .core { display:none; position:absolute; left:14%; right:14%; top:8%; bottom:0; z-index:1; align-items:center; justify-content:center; font-size:calc(var(--bw) * .9); line-height:1; }
  .pel-nana.peeled .skin, .pel-nana.peeled .plate, .pel-nana.peeled .eye, .pel-nana.peeled .mouth, .pel-nana.peeled .stalk { animation:pel-vanish .12s ease-out .12s forwards; }
  .pel-nana.peeled .flap { display:block; }
  .pel-nana.peeled .flap.l { animation:pel-flap-l .5s ease-in forwards; } .pel-nana.peeled .flap.r { animation:pel-flap-r .5s ease-in forwards; }
  .pel-nana.peeled .core { display:flex; animation:pel-reveal .35s cubic-bezier(.2,1.8,.4,1) .1s both; }
  .pel-bomb { position:relative; width:78%; aspect-ratio:1; border-radius:50%; background:#222; border:5px solid #111; box-shadow:inset -8px -8px 0 rgba(255,255,255,.12); }
  .pel-bomb::before { content:""; position:absolute; left:38%; top:-14%; width:24%; height:18%; background:#777; border:4px solid #111; border-radius:4px 4px 0 0; }
  .pel-bomb::after { content:"✨"; position:absolute; left:50%; top:-40%; font-size:calc(var(--bw) * .3); animation:pel-fizz .2s linear infinite alternate; }
  .pel-bomb .eye { position:absolute; top:26%; width:26%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; }
  .pel-bomb .eye.l { left:16%; } .pel-bomb .eye.r { left:52%; width:22%; top:30%; }
  .pel-bomb .eye i { position:absolute; left:34%; top:34%; width:40%; aspect-ratio:1; background:#111; border-radius:50%; }
  .pel-bomb .mouth { position:absolute; left:36%; top:64%; width:28%; height:14%; background:#5a0f1e; border:3px solid #111; border-radius:99px 99px 0 0; }
  .pel-nana.lit .core { animation:pel-fuse .12s linear infinite alternate; }
  .pel-nana.boom { animation:pel-bye .3s ease-in forwards; }
  .pel-nana.right .skin { box-shadow:0 0 0 5px #fff, 0 0 0 10px #00b86b; }
  .pel-nana.dim { opacity:.4; }
  .pel-boom { position:absolute; z-index:8; font-size:calc(var(--bw) * 1.5); line-height:1; transform:translate(-50%, -50%); pointer-events:none; animation:pel-boom .55s ease-out forwards; }
  .pel-flash { position:absolute; inset:0; z-index:7; background:#fff; opacity:0; pointer-events:none; }
  .pel-flash.go { animation:pel-flash .35s ease-out; }
  .pel-monkey { position:absolute; left:50%; bottom:-3%; width:var(--mz); height:var(--mz); margin-left:calc(var(--mz) * -.5); z-index:4; pointer-events:none; }
  .pel-monkey.hop { animation:pel-hop .4s cubic-bezier(.2,1.6,.4,1) 3; }
  .pel-monkey.scared { animation:pel-shake .35s linear; }
  .pel-fx { position:absolute; inset:0; pointer-events:none; z-index:9; }
  .pel-word { position:absolute; left:50%; top:20%; transform:translate(-50%, -50%) rotate(-8deg); font-size:2.3rem; color:#ffd400; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:pel-word 1s ease-out forwards; }
  .pel-word.bad { color:#ff4d6d; }
  @keyframes pel-next { 0% { transform:scale(.4); } 60% { transform:scale(1.25); } 100% { transform:none; } }
  @keyframes pel-in { from { scale:.3; opacity:0; } }
  @keyframes pel-goggle { 0%, 100% { transform:translate(-16%, 0); } 50% { transform:translate(16%, -12%); } }
  @keyframes pel-vanish { to { opacity:0; } }
  @keyframes pel-flap-l { to { transform:translate(-90%, 40%) rotate(-70deg); opacity:0; } }
  @keyframes pel-flap-r { to { transform:translate(90%, 40%) rotate(70deg); opacity:0; } }
  @keyframes pel-reveal { from { transform:scale(.3); opacity:0; } }
  @keyframes pel-fizz { to { transform:translate(-50%, 4px) scale(1.25); } from { transform:translate(-50%, 0); } }
  @keyframes pel-fuse { from { transform:translateX(-3px) scale(1); } to { transform:translateX(3px) scale(1.12); } }
  @keyframes pel-bye { to { opacity:0; transform:scale(.4); } }
  @keyframes pel-boom { from { opacity:1; transform:translate(-50%, -50%) scale(.3); } 40% { transform:translate(-50%, -50%) scale(1.3); } to { opacity:0; transform:translate(-50%, -50%) scale(1.7); } }
  @keyframes pel-flash { 0% { opacity:.85; } to { opacity:0; } }
  @keyframes pel-shake { 20% { transform:translate(-7px, 3px); } 40% { transform:translate(6px, -3px); } 60% { transform:translate(-5px, 2px); } 80% { transform:translate(4px, -2px); } }
  @keyframes pel-hop { 50% { transform:translateY(-14%); } }
  @keyframes pel-word { from { opacity:1; transform:translate(-50%, -50%) rotate(-8deg) scale(.5); } 25% { transform:translate(-50%, -60%) rotate(-8deg) scale(1.15); }
    75% { opacity:1; } to { opacity:0; transform:translate(-50%, -110%) rotate(-8deg); } }
  @media (prefers-reduced-motion: reduce) { .pel-word, .pel-nana.in, .pel-nana.lit .core, .pel-scene.shake, .pel-monkey.hop, .pel-monkey.scared, .pel-nana .eye i, .pel-card.next, .pel-bomb::after { animation:none !important; } }
  `;
  function injectCss() {
    if (document.getElementById("pel-css")) return;
    const s = document.createElement("style"); s.id = "pel-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  const BOMB = '<div class="pel-bomb"><div class="eye l"><i></i></div><div class="eye r"><i></i></div><div class="mouth"></div></div>';

  registerMicrogame({
    id: "peel-away",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 12000,       // 3 peels (the beats between them don't count)
    input: "tap",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      const { tone, sweep, noise } = ctx.sfx;
      const N = speed >= 1.75 ? 5 : 4;
      const S = ctx.choiceSteps(NEED, N, { lowercase: true });
      let C = S[0];

      const wrap = document.createElement("div");
      wrap.className = "pel";
      const top = document.createElement("div");
      top.className = "pel-top";
      const card = document.createElement("div");
      card.className = "pel-card";
      const pips = document.createElement("div");
      pips.className = "pel-pips";
      pips.innerHTML = `<div class="pel-row2 hits">${'<span class="pel-pip"></span>'.repeat(NEED)}</div><div class="pel-row2 misses">${'<span class="pel-pip"></span>'.repeat(MISSES)}</div>`;
      top.append(card, pips);
      const scene = document.createElement("div");
      scene.className = "pel-scene";
      const table = document.createElement("div");
      table.className = "pel-table";
      const row = document.createElement("div");
      row.className = "pel-row";
      const monkey = document.createElement("div");
      monkey.className = "pel-monkey";
      monkey.innerHTML = MONKEY;
      const flash = document.createElement("div");
      flash.className = "pel-flash";
      const fx = document.createElement("div");
      fx.className = "pel-fx";
      scene.append(table, row, monkey, flash, fx);
      scene.insertAdjacentHTML("afterbegin", FARM + CRATE + '<div class="pel-legs"><i></i><i></i></div>');
      wrap.append(top, scene);
      ctx.root.appendChild(wrap);

      let nanas = [];
      let step = 0, misses = 0, done = false, busy = false;

      function showCard(anim) {
        card.textContent = C.cardText;
        card.style.fontSize = C.cardText.length > 2 ? `${Math.max(22, Math.min(40, 170 / C.cardText.length))}px` : "";
        if (anim) { card.classList.remove("next"); void card.offsetWidth; card.classList.add("next"); }
      }
      function deal(anim) {
        row.textContent = "";
        const order = ctx.shuffle(C.row.slice());
        nanas = order.map((o, i) => {
          const el = document.createElement("button");
          el.className = "pel-nana" + (anim ? " in" : "");
          el.style.setProperty("--pc", PEELS[i % PEELS.length]);
          el.setAttribute("aria-label", o.spoken);
          el.innerHTML = '<div class="core"></div><div class="stalk"></div><div class="skin"></div><div class="flap l"></div><div class="flap r"></div>' +
            '<div class="eye l"><i></i></div><div class="eye r"><i></i></div><div class="mouth"></div><div class="plate"></div>';
          const plate = el.querySelector(".plate");
          plate.textContent = o.text;
          if (o.kind === "word") plate.style.fontSize = `calc(var(--bw) * ${Math.min(0.3, 0.7 / Math.max(2, o.text.length * 0.6))})`;
          el.querySelector(".core").innerHTML = o.right ? "🍌" : BOMB;
          row.appendChild(el);
          const n = { o, el, gone: false, peeled: false };
          el.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(n); });
          return n;
        });
      }

      let W = 0, H = 0;
      function layout() {
        W = scene.clientWidth; H = scene.clientHeight; scene.classList.toggle("slim", W < 640);
        const bw = Math.max(54, Math.min(W / N - 10, H * 0.31, 190));
        scene.style.setProperty("--bw", `${bw}px`);
        scene.style.setProperty("--mz", `${Math.max(80, Math.min(W * 0.44, H * 0.42, 280))}px`);
      }
      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(scene);

      function tap(n) {
        if (done || busy || ctx.ended || n.gone) return;
        busy = true; ctx.pauseTimer(6000);
        n.peeled = true;
        n.el.classList.add("peeled");
        noise(0.08, "highpass", 3000, 6000, 0.25); tone(300, 0.05, "square", 0.06);
        if (n.o.kind === "pic") ctx.say(n.o.spoken);
        ctx.later(() => (n.o.right ? yummy(n) : bomb(n)), 520);
      }
      function centreOf(el) {
        const s = scene.getBoundingClientRect(), r = el.getBoundingClientRect();
        return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 };
      }
      // the right one: the yummy banana flies to the monkey's mouth
      function yummy(n) {
        const core = n.el.querySelector(".core");
        const cr = core.getBoundingClientRect(), mr = monkey.getBoundingClientRect();
        const dx = mr.left + mr.width / 2 - (cr.left + cr.width / 2), dy = mr.top + mr.height * 0.52 - (cr.top + cr.height / 2);
        n.el.style.zIndex = 6;
        monkey.classList.add("chomp");
        core.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 20}px) scale(.8) rotate(-20deg)`, opacity: 1, offset: 0.5 }, { transform: `translate(${dx}px, ${dy}px) scale(.25) rotate(-40deg)`, opacity: 0.2 }],
          { duration: 460, easing: "ease-in", fill: "forwards" });
        ctx.later(() => {
          n.gone = true; n.el.style.visibility = "hidden";
          tone(180, 0.08, "square", 0.1); tone(140, 0.1, "square", 0.1, 0.1);
          word(TEXT.yum[step % 3], false);
          monkey.classList.remove("chomp");
          pips.querySelector(".hits").children[step].classList.add("on");
          const c = centreOf(monkey);
          ctx.confetti(fx, c.x, c.y, { count: 30 });
          step++;
          if (step >= NEED) { win(); return; }
          ctx.later(nextTarget, 500);
        }, 480);
      }
      function nextTarget() {
        if (done) return;
        ctx.pauseTimer(BEAT_MS);
        C = S[step];
        showCard(true);
        tone(98, 0.08, "square", 0.1); tone(98, 0.08, "square", 0.1, 0.16);
        ctx.later(() => { if (!done) ctx.say(C.prompt); }, 150);
        deal(true);
        busy = false;
      }
      // a wrong one: a bomb! it fizzes, shakes, then goes BOOM
      function bomb(n) {
        n.el.classList.add("lit");
        sweep(300, 900, 0.5, "sawtooth", 0.05);
        ctx.later(() => {
          n.gone = true;
          const c = centreOf(n.el);
          n.el.classList.remove("lit");
          n.el.classList.add("boom");
          const b = document.createElement("div");
          b.className = "pel-boom"; b.textContent = "💥";
          b.style.left = `${c.x}px`; b.style.top = `${c.y}px`;
          fx.appendChild(b); ctx.later(() => b.remove(), 600);
          flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go");
          scene.classList.add("shake"); ctx.later(() => scene.classList.remove("shake"), 380);
          monkey.classList.add("scared"); ctx.later(() => monkey.classList.remove("scared"), 400);
          noise(0.4, "lowpass", 1200, 100, 0.4); sweep(220, 40, 0.4, "sawtooth", 0.14);
          word(TEXT.boom, true);
          misses++;
          pips.querySelector(".misses").children[misses - 1].classList.add("miss");
          if (misses >= MISSES) {
            done = true; monkey.classList.add("sad"); ctx.lose();
            ctx.later(showRight, 500); ctx.say(C.answer);
            return;
          }
          ctx.later(() => { n.el.style.visibility = "hidden"; busy = false; ctx.pauseTimer(0); }, 350);
        }, 650);
      }
      function win() {
        if (done) return;
        done = true;
        monkey.classList.add("hop");
        [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "triangle", 0.1, i * 0.08));
        word(TEXT.win, false);
        const c = centreOf(monkey);
        ctx.confetti(fx, c.x, c.y, { count: 90 });
        ctx.say(C.answer);
        ctx.win();
      }
      function showRight() { nanas.forEach((n) => { if (!n.gone) n.el.classList.add(n.o.right ? "right" : "dim"); }); }
      function word(text, bad) {
        const e = document.createElement("div");
        e.className = "pel-word" + (bad ? " bad" : "");
        e.textContent = text;
        fx.appendChild(e);
        ctx.later(() => e.remove(), 1000);
      }
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); if (!done) ctx.say(C.prompt); });
      ctx.onTimeout(() => { done = true; monkey.classList.add("sad"); showRight(); ctx.say(C.answer); });
      function onKey(e) {
        const i = parseInt(e.key, 10) - 1;
        if (i >= 0 && i < nanas.length) { e.preventDefault(); tap(nanas[i]); }
      }
      document.addEventListener("keydown", onKey);

      showCard(false);
      deal(false);
      ctx.say(C.prompt);
      ctx.reveal(card);
      // Tutorial: point at the card, then peel the right banana; again for each new target.
      ctx.tutorial(S.map((s) => s.target), async (f) => {
        await f.point(card, 800);
        for (let k = 0; k < NEED && !done; k++) {
          await f.until(() => !busy && step === k, 5000);
          if (k) await f.point(card, 500);
          const n = nanas.find((x) => x.o.right);
          await f.tap(n.el);
          await f.until(() => step > k || done, 3000);
          await f.step();
        }
      });
      return () => { done = true; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
