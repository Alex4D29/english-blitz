// SNOWBALL FIGHT — a rhythm game (`choiceSteps`, 3 rounds; Claude's idea, 2026-12-22, for Frosty Peaks). A row of
// googly-eyed snowmen peeks over a snow wall across the field, each holding up a sign with an answer; the card shows
// the target. Tap a snowman: your character (behind its own little wall at the front) throws a snowball in an arc.
// The right one: SPLAT, its head flies off (BONK!), and the row builds itself again with a new target. A wrong one:
// it laughs (HA HA!), ducks behind the wall and throws one straight back at YOU: a big splat of snow on the screen
// that slides down and melts (✕). 3 bonks win; 2 splats lose.
(function () {
  const TEXT = {
    name: { en: "Snowball Fight" },
    icon: "☃️",
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find it on a snowman's sign."],
        ["👆", "Tap that snowman. You throw a snowball at it!"],
        ["☃️", "BONK! Its head flies off. Hit 3 right snowmen to win."],
      ],
      tips: [
        "Every round has a new card.",
        "Hit a wrong snowman and it throws one back: SPLAT! Two splats and you lose.",
        "Tap the card to hear it again.",
      ],
    } }),
    instruction: { en: "SNOWBALL\nFIGHT!" },
    bonk: ["BONK!", "SPLAT!", "GOT HIM!"], haha: "HA HA!", splat: "SPLAT!", win: "YOU WIN!",
  };
  const NEED = 3, MISSES = 2, BEAT_MS = 800;
  const HATS = [["#e8323c", "#ffffff"], ["#1e6bff", "#ffd400"], ["#00b86b", "#ffffff"], ["#9c4dff", "#ff9ad5"], ["#ff8a1f", "#111111"]];
  const CSS = `
  .sbf { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding:4px 0 6px; }
  .sbf-top { flex:none; display:flex; align-items:center; gap:12px; min-height:60px; }
  .sbf-card { min-width:84px; padding:2px 14px; background:#fff; color:#111; border:5px solid #111; border-radius:14px; box-shadow:0 5px 0 #111; font-size:40px; line-height:1.2; text-align:center; cursor:pointer; white-space:nowrap; touch-action:manipulation; }
  .sbf-card.next { animation:sbf-next .45s cubic-bezier(.2,1.8,.4,1); }
  .sbf-pips { display:flex; flex-direction:column; gap:4px; }
  .sbf-row2 { display:flex; gap:5px; }
  .sbf-pip { width:22px; height:22px; border:3px solid #111; border-radius:50%; background:#fff; font-size:12px; line-height:1; display:flex; align-items:center; justify-content:center; }
  .sbf-pip.on { background:#bfe6ff; } .sbf-pip.on::after { content:"☃️"; }
  .sbf-pip.miss { background:#444; } .sbf-pip.miss::after { content:"✕"; color:#fff; font-weight:900; }
  .sbf-scene { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:linear-gradient(#9fd8ff 0 34%, #eaf6ff 34% 100%); }
  .sbf-scene.shake { animation:sbf-shake .35s linear; }
  .sbf-hill { position:absolute; left:-10%; right:-10%; top:24%; height:24%; background:#fff; border-radius:50% 50% 0 0 / 100% 100% 0 0; border-top:5px solid #111; }
  .sbf-tree { position:absolute; top:14%; width:0; height:0; border-left:22px solid transparent; border-right:22px solid transparent; border-bottom:52px solid #2f8a4a; }
  .sbf-tree::after { content:""; position:absolute; left:-12px; top:12px; border-left:12px solid transparent; border-right:12px solid transparent; border-bottom:16px solid #fff; }
  .sbf-flake { position:absolute; top:-6%; color:#fff; font-size:14px; text-shadow:0 0 2px #7ab; animation:sbf-fall linear infinite; pointer-events:none; }
  /* the far snow wall the snowmen hide behind */
  .sbf-wall { position:absolute; left:2%; right:2%; top:56%; height:16%; background:linear-gradient(#ffffff, #d6ecff); border:5px solid #111; border-radius:30px 30px 10px 10px; z-index:3; }
  .sbf-wall::before { content:""; position:absolute; left:6%; right:6%; top:36%; height:8px; border-radius:4px; background:#b9dcf6; box-shadow:0 18px 0 #b9dcf6; }
  .sbf-row { position:absolute; left:2%; right:2%; top:0; bottom:44%; display:flex; justify-content:space-around; align-items:flex-end; z-index:2; pointer-events:none; }
  .sbf-man { position:relative; width:var(--sw); height:calc(var(--sw) * 1.5); background:none; border:none; padding:0; cursor:pointer; touch-action:manipulation; font:inherit; pointer-events:auto; }
  .sbf-man .sway { position:absolute; inset:0; animation:sbf-sway 2.2s ease-in-out infinite; animation-delay:var(--dl); transform-origin:50% 100%; }
  .sbf-man.in .sway { animation:sbf-up .45s cubic-bezier(.2,1.5,.4,1) both, sbf-sway 2.2s ease-in-out .45s infinite; }
  .sbf-man .bod { position:absolute; left:6%; right:6%; bottom:-14%; height:66%; background:radial-gradient(circle at 35% 30%, #fff 55%, #dbeeff); border:5px solid #111; border-radius:50%; }
  .sbf-man .head { position:absolute; left:20%; right:20%; top:6%; height:42%; z-index:2; }
  .sbf-man .head .ball { position:absolute; inset:0; background:radial-gradient(circle at 35% 30%, #fff 55%, #dbeeff); border:5px solid #111; border-radius:50%; }
  .sbf-man .hat { position:absolute; left:4%; right:4%; top:-24%; height:40%; background:var(--h1); border:4px solid #111; border-radius:50% 50% 8px 8px / 80% 80% 8px 8px; z-index:2; }
  .sbf-man .hat::before { content:""; position:absolute; left:-8%; right:-8%; bottom:-6px; height:12px; background:var(--h2); border:4px solid #111; border-radius:6px; }
  .sbf-man .hat::after { content:""; position:absolute; left:38%; top:-28%; width:26%; aspect-ratio:1; background:var(--h2); border:4px solid #111; border-radius:50%; }
  .sbf-man .eye { position:absolute; top:30%; width:28%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; z-index:3; }
  .sbf-man .eye.l { left:14%; } .sbf-man .eye.r { left:56%; width:24%; top:34%; }
  .sbf-man .eye i { position:absolute; left:26%; top:28%; width:48%; aspect-ratio:1; background:#111; border-radius:50%; animation:sbf-goggle 1.3s ease-in-out infinite; }
  .sbf-man .nose { position:absolute; left:46%; top:52%; width:0; height:0; border-top:7px solid transparent; border-bottom:7px solid transparent; border-left:calc(var(--sw) * .32) solid #ff8a1f; z-index:3; filter:drop-shadow(0 0 1px #111) drop-shadow(0 0 1px #111); }
  .sbf-man .mouth { position:absolute; left:28%; top:72%; width:40%; height:12%; background:#5a0f1e; border:3px solid #111; border-radius:0 0 99px 99px; z-index:3; transition:height .1s; }
  .sbf-man .arm { position:absolute; top:52%; width:34%; height:6px; background:#6b4a1f; border:2px solid #111; border-radius:3px; z-index:1; }
  .sbf-man .arm.l { left:-16%; transform:rotate(-30deg); } .sbf-man .arm.r { right:-16%; transform:rotate(30deg); }
  .sbf-man .sign { position:absolute; left:-4%; right:-4%; bottom:-4%; height:34%; background:#fff; border:4px solid #111; border-radius:10px; box-shadow:0 4px 0 #111; display:flex; align-items:center; justify-content:center;
    font-size:calc(var(--sw) * .34); line-height:1; color:#111; white-space:nowrap; z-index:4; }
  .sbf-man.laugh .mouth { height:22%; border-radius:0 0 50% 50%; }
  .sbf-man.laugh .sway { animation:sbf-laugh .16s linear 5; }
  .sbf-man.duck .sway { animation:sbf-duck .35s ease-in forwards; }
  .sbf-man.bonked .head { animation:sbf-off .7s ease-in forwards; }
  .sbf-man.bonked .sign { animation:sbf-drop .5s ease-in .25s forwards; }
  .sbf-man.right .sign { box-shadow:0 0 0 5px #fff, 0 0 0 10px #00b86b; }
  .sbf-man.dim { opacity:.4; }
  /* you, behind your own little wall */
  .sbf-me { position:absolute; left:50%; bottom:2%; z-index:5; pointer-events:none; }
  .sbf-me .ms { margin-left:calc(var(--mez) * -.5); }
  .sbf-mywall { position:absolute; left:50%; bottom:-3%; width:calc(var(--mez) * 2.1); height:calc(var(--mez) * .55); margin-left:calc(var(--mez) * -1.05); background:linear-gradient(#ffffff, #d6ecff);
    border:5px solid #111; border-radius:24px 24px 0 0; z-index:6; }
  .sbf-pile { position:absolute; bottom:calc(var(--mez) * .42); left:calc(50% + var(--mez) * .6); width:calc(var(--mez) * .6); height:calc(var(--mez) * .5); z-index:7; }
  .sbf-pile i { position:absolute; width:calc(var(--mez) * .28); aspect-ratio:1; background:radial-gradient(circle at 35% 30%, #fff 50%, #cfe6ff); border:3px solid #111; border-radius:50%; }
  .sbf-pile i:nth-child(1) { left:0; bottom:0; } .sbf-pile i:nth-child(2) { left:46%; bottom:0; } .sbf-pile i:nth-child(3) { left:23%; bottom:44%; }
  .sbf-ball { position:absolute; left:0; top:0; width:var(--bz); height:var(--bz); margin:calc(var(--bz) * -.5) 0 0 calc(var(--bz) * -.5); background:radial-gradient(circle at 35% 30%, #fff 50%, #cfe6ff);
    border:4px solid #111; border-radius:50%; z-index:8; pointer-events:none; }
  .sbf-poof { position:absolute; z-index:9; width:90px; height:90px; margin:-45px 0 0 -45px; pointer-events:none; animation:sbf-poof .5s ease-out forwards; }
  .sbf-poof i { position:absolute; left:50%; top:50%; width:22px; height:22px; margin:-11px; background:#fff; border:3px solid #111; border-radius:50%; transform:rotate(var(--a)) translateX(30px); }
  /* the snowball that hits YOU: a big splat on the glass */
  .sbf-glass { position:absolute; z-index:10; width:var(--gz); height:var(--gz); margin:calc(var(--gz) * -.5) 0 0 calc(var(--gz) * -.5); pointer-events:none; }
  .sbf-glass .blob { position:absolute; inset:14%; background:#fff; border:5px solid #111; border-radius:46% 54% 50% 50% / 52% 44% 56% 48%; box-shadow:inset -8px -10px 0 #d6ecff; }
  .sbf-glass .drip { position:absolute; width:16%; height:34%; background:#fff; border:4px solid #111; border-top:none; border-radius:0 0 99px 99px; top:72%; z-index:1; }
  .sbf-glass .blob::after { content:""; position:absolute; left:20%; top:18%; width:18%; height:12%; background:#fff; border-radius:50%; box-shadow:0 0 0 3px #eaf6ff; }
  .sbf-glass.hit { animation:sbf-glass 1.5s ease-in forwards; }
  .sbf-fx { position:absolute; inset:0; pointer-events:none; z-index:11; }
  .sbf-word { position:absolute; left:50%; top:22%; transform:translate(-50%, -50%) rotate(-8deg); font-size:2.3rem; color:#bfe6ff; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:sbf-word 1s ease-out forwards; }
  .sbf-word.bad { color:#ff4d6d; }
  @keyframes sbf-next { 0% { transform:scale(.4); } 60% { transform:scale(1.25); } 100% { transform:none; } }
  @keyframes sbf-sway { 0%, 100% { transform:rotate(-3deg); } 50% { transform:rotate(3deg) translateY(-3%); } }
  @keyframes sbf-up { from { transform:translateY(80%); } }
  @keyframes sbf-laugh { 50% { transform:translateY(-6%) rotate(4deg); } }
  @keyframes sbf-duck { to { transform:translateY(60%); opacity:0; } }
  @keyframes sbf-off { 30% { transform:translate(10%, -60%) rotate(40deg); } to { transform:translate(90%, 260%) rotate(260deg); opacity:0; } }
  @keyframes sbf-drop { to { transform:translateY(160%) rotate(12deg); opacity:0; } }
  @keyframes sbf-goggle { 0%, 100% { transform:translate(-16%, 0); } 50% { transform:translate(16%, -12%); } }
  @keyframes sbf-fall { to { transform:translate(30px, 115cqh); } }
  @keyframes sbf-poof { from { transform:scale(.4); opacity:1; } to { transform:scale(1.5); opacity:0; } }
  @keyframes sbf-glass { 0% { transform:scale(.2); } 12% { transform:scale(1.1); } 20% { transform:scale(1); opacity:1; } 80% { opacity:1; } to { transform:translateY(40%) scaleY(1.2); opacity:0; } }
  @keyframes sbf-shake { 20% { transform:translate(-7px, 3px); } 40% { transform:translate(6px, -3px); } 60% { transform:translate(-5px, 2px); } 80% { transform:translate(4px, -2px); } }
  @keyframes sbf-word { from { opacity:1; transform:translate(-50%, -50%) rotate(-8deg) scale(.5); } 25% { transform:translate(-50%, -60%) rotate(-8deg) scale(1.15); }
    75% { opacity:1; } to { opacity:0; transform:translate(-50%, -110%) rotate(-8deg); } }
  @media (prefers-reduced-motion: reduce) { .sbf-word, .sbf-man .sway, .sbf-man .eye i, .sbf-flake, .sbf-card.next, .sbf-scene.shake, .sbf-poof { animation:none !important; } }
  `;
  function injectCss() {
    if (document.getElementById("sbf-css")) return;
    const s = document.createElement("style"); s.id = "sbf-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  registerMicrogame({
    id: "snowball-fight",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 15000,       // 3 bonks (the beats between them don't count)
    input: "tap",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { tone, sweep, noise } = ctx.sfx;
      const N = speed >= 1.75 ? 4 : 3;
      const S = ctx.choiceSteps(NEED, N, { lowercase: true });
      let C = S[0];

      const wrap = document.createElement("div");
      wrap.className = "sbf";
      wrap.innerHTML = '<div class="sbf-top"><div class="sbf-card"></div><div class="sbf-pips">' +
        `<div class="sbf-row2 hits">${'<span class="sbf-pip"></span>'.repeat(NEED)}</div><div class="sbf-row2 misses">${'<span class="sbf-pip"></span>'.repeat(MISSES)}</div></div></div>` +
        '<div class="sbf-scene"><div class="sbf-hill"></div><div class="sbf-wall"></div><div class="sbf-row"></div><div class="sbf-me"></div><div class="sbf-mywall"></div>' +
        '<div class="sbf-pile"><i></i><i></i><i></i></div><div class="sbf-fx"></div></div>';
      ctx.root.appendChild(wrap);
      const card = wrap.querySelector(".sbf-card"), pips = wrap.querySelector(".sbf-pips"), scene = wrap.querySelector(".sbf-scene");
      window.Core.scenery(scene, [["peaks", 50, 36, 100, { h: 24 }], ["cloud", 26, 10, 14], ["cloud", 70, 12, 18], ["cabin", 93, 37, 18, { wide: true }], ["pine", 5, 46, 16, { wide: true }]]);
      const row = wrap.querySelector(".sbf-row"), meBox = wrap.querySelector(".sbf-me"), fx = wrap.querySelector(".sbf-fx");
      scene.style.containerType = "size";
      [31, 64].forEach((x) => { const t = document.createElement("div"); t.className = "sbf-tree"; t.style.left = `${x}%`; scene.insertBefore(t, scene.firstChild); });
      if (!reduceMotion) for (let k = 0; k < 10; k++) {
        const f = document.createElement("div"); f.className = "sbf-flake"; f.textContent = "❄";
        f.style.left = `${Math.random() * 95}%`; f.style.animationDuration = `${4 + Math.random() * 4}s`; f.style.animationDelay = `${-Math.random() * 8}s`;
        scene.insertBefore(f, scene.firstChild);
      }
      const me = window.Mascot.el("var(--mez)");
      meBox.appendChild(me);

      let men = [];
      let step = 0, misses = 0, done = false, busy = false;

      function showCard(anim) {
        card.textContent = C.cardText;
        card.style.fontSize = C.cardText.length > 2 ? `${Math.max(22, Math.min(40, 170 / C.cardText.length))}px` : "";
        if (anim) { card.classList.remove("next"); void card.offsetWidth; card.classList.add("next"); }
      }
      function deal(anim) {
        row.textContent = "";
        const order = ctx.shuffle(C.row.slice());
        const hats = ctx.shuffle(HATS.slice());
        men = order.map((o, i) => {
          const el = document.createElement("button");
          el.className = "sbf-man" + (anim ? " in" : "");
          el.style.setProperty("--h1", hats[i % hats.length][0]); el.style.setProperty("--h2", hats[i % hats.length][1]);
          el.style.setProperty("--dl", `${-Math.random() * 2}s`);
          el.setAttribute("aria-label", o.spoken);
          el.innerHTML = '<div class="sway"><div class="arm l"></div><div class="arm r"></div><div class="bod"></div>' +
            '<div class="head"><div class="ball"></div><div class="hat"></div><div class="eye l"><i></i></div><div class="eye r"><i></i></div><div class="nose"></div><div class="mouth"></div></div>' +
            '<div class="sign"></div></div>';
          const sign = el.querySelector(".sign");
          sign.textContent = o.text;
          if (o.kind === "word") sign.style.fontSize = `calc(var(--sw) * ${Math.min(0.32, 0.8 / Math.max(2, o.text.length * 0.6))})`;
          row.appendChild(el);
          const m = { o, el, gone: false };
          el.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(m); });
          return m;
        });
      }

      let W = 0, H = 0;
      function layout() {
        W = scene.clientWidth; H = scene.clientHeight;
        const sw = Math.max(60, Math.min(W / (N + 0.6) - 8, H * 0.34, 140));
        scene.style.setProperty("--sw", `${sw}px`);
        scene.style.setProperty("--mez", `${Math.max(56, Math.min(W * 0.2, H * 0.26, 110))}px`);
        scene.style.setProperty("--bz", `${Math.max(24, Math.min(W * 0.06, 40))}px`);
        scene.style.setProperty("--gz", `${Math.max(150, Math.min(W * 0.5, H * 0.75))}px`);
      }
      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(scene);

      function centreOf(el) {
        const s = scene.getBoundingClientRect(), r = el.getBoundingClientRect();
        return { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 };
      }
      // A snowball in an arc from a to b; calls back when it lands.
      function throwBall(a, b, ms, big, then) {
        const ball = document.createElement("div");
        ball.className = "sbf-ball";
        scene.appendChild(ball);
        const peak = Math.min(a.y, b.y) - H * 0.22;
        const frames = [];
        for (let k = 0; k <= 10; k++) {
          const t = k / 10, x = a.x + (b.x - a.x) * t, y = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * peak + t * t * b.y;
          frames.push({ transform: `translate(${x}px, ${y}px) scale(${big ? 1 + t * 3 : 1 - t * 0.3}) rotate(${t * 360}deg)` });
        }
        if (reduceMotion) ball.remove(), ctx.later(then, 60);
        else { ball.animate(frames, { duration: ms, easing: "linear", fill: "forwards" }); ctx.later(() => { ball.remove(); then(); }, ms); }
        sweep(700, 300, ms / 1000, "triangle", 0.05);
      }
      function poof(p) {
        const e = document.createElement("div");
        e.className = "sbf-poof";
        e.style.left = `${p.x}px`; e.style.top = `${p.y}px`;
        for (let k = 0; k < 7; k++) { const i = document.createElement("i"); i.style.setProperty("--a", `${k * 51}deg`); e.appendChild(i); }
        fx.appendChild(e); ctx.later(() => e.remove(), 520);
        noise(0.18, "lowpass", 1800, 400, 0.35);
      }

      function tap(m) {
        if (done || busy || ctx.ended || m.gone) return;
        busy = true;
        ctx.pauseTimer(6000); // the clock stops while it plays out (until you can tap again)
        if (m.o.kind === "pic") ctx.say(m.o.spoken);
        window.Mascot.mood(me, "heave");
        ctx.later(() => window.Mascot.mood(me, null), 300);
        const a = centreOf(me), head = centreOf(m.el.querySelector(".head"));
        throwBall({ x: a.x, y: a.y - H * 0.05 }, head, 480, false, () => {
          poof(head);
          if (m.o.right) bonk(m); else haha(m);
        });
      }
      // the right one: its head flies off
      function bonk(m) {
        m.gone = true;
        m.el.classList.add("bonked");
        tone(160, 0.08, "square", 0.12); tone(520, 0.1, "square", 0.08, 0.08);
        word(TEXT.bonk[step % TEXT.bonk.length], false);
        window.Mascot.mood(me, "cheer");
        pips.querySelector(".hits").children[step].classList.add("on");
        const c = centreOf(m.el);
        ctx.confetti(fx, c.x, c.y, { count: 30 });
        step++;
        if (step >= NEED) { win(); return; }
        ctx.later(nextTarget, 900);
      }
      function nextTarget() {
        if (done) return;
        ctx.pauseTimer(BEAT_MS);
        C = S[step];
        showCard(true);
        window.Mascot.mood(me, null);
        tone(98, 0.08, "square", 0.1); tone(98, 0.08, "square", 0.1, 0.16);
        ctx.later(() => { if (!done) ctx.say(C.prompt); }, 150);
        deal(true);
        busy = false;
      }
      // a wrong one: it laughs, throws one back at you, and ducks
      function haha(m) {
        m.gone = true;
        m.el.classList.add("laugh");
        word(TEXT.haha, true);
        [330, 392, 330, 392].forEach((f, i) => tone(f, 0.07, "square", 0.06, i * 0.1));
        ctx.later(() => {
          const from = centreOf(m.el.querySelector(".head"));
          const to = { x: W * (0.3 + Math.random() * 0.4), y: H * (0.35 + Math.random() * 0.25) };
          throwBall(from, to, 420, true, () => {
            const g = document.createElement("div");
            g.className = "sbf-glass hit";
            g.innerHTML = '<div class="drip" style="left:30%"></div><div class="drip" style="left:58%;height:24%"></div><div class="blob"></div>';
            g.style.left = `${to.x}px`; g.style.top = `${to.y}px`;
            fx.appendChild(g); ctx.later(() => g.remove(), 1550);
            noise(0.35, "lowpass", 1200, 150, 0.5); sweep(260, 60, 0.35, "sawtooth", 0.1);
            scene.classList.add("shake"); ctx.later(() => scene.classList.remove("shake"), 380);
            window.Mascot.mood(me, "sad");
            word(TEXT.splat, true);
            m.el.classList.remove("laugh"); m.el.classList.add("duck");
            misses++;
            pips.querySelector(".misses").children[misses - 1].classList.add("miss");
            if (misses >= MISSES) { done = true; ctx.lose(); ctx.later(showRight, 400); ctx.say(C.answer); return; }
            ctx.later(() => { window.Mascot.mood(me, null); busy = false; ctx.pauseTimer(0); }, 600);
          });
        }, 650);
      }
      function win() {
        if (done) return;
        done = true;
        [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "triangle", 0.1, i * 0.08));
        ctx.later(() => word(TEXT.win, false), 500);
        const c = centreOf(me);
        ctx.confetti(fx, c.x, c.y - 40, { count: 90 });
        ctx.say(C.answer);
        ctx.win();
      }
      function showRight() { men.forEach((m) => { if (!m.gone || m.o.right) m.el.classList.add(m.o.right ? "right" : "dim"); if (m.o.right) m.el.classList.remove("duck", "bonked"); }); }
      function word(text, bad) {
        const e = document.createElement("div");
        e.className = "sbf-word" + (bad ? " bad" : "");
        e.textContent = text;
        fx.appendChild(e);
        ctx.later(() => e.remove(), 1000);
      }
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); if (!done) ctx.say(C.prompt); });
      ctx.onTimeout(() => { done = true; window.Mascot.mood(me, "sad"); showRight(); ctx.say(C.answer); });
      function onKey(e) {
        const i = parseInt(e.key, 10) - 1;
        if (i >= 0 && i < men.length) { e.preventDefault(); tap(men[i]); }
      }
      document.addEventListener("keydown", onKey);

      showCard(false);
      deal(false);
      ctx.say(C.prompt);
      ctx.reveal(card);
      // Tutorial: point at the card, then hit the right snowman; again for each new target.
      ctx.tutorial(S.map((s) => s.target), async (f) => {
        await f.point(card, 800);
        for (let k = 0; k < NEED && !done; k++) {
          await f.until(() => !busy && step === k, 5000);
          if (k) await f.point(card, 500);
          const m = men.find((x) => x.o.right);
          await f.tap(m.el);
          await f.until(() => step > k || done, 3000);
          await f.step();
        }
      });
      return () => { done = true; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
