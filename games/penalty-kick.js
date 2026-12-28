// PENALTY KICK — a listening game. An announcer monster with a 📣 says the target (ABC "B for ball",
// phonics just "B", CVC/HFW the word) and a 🔊 bubble replays it; the target is never shown. Each of
// the goal's four corners has a sign: a letter (ABC), a picture (phonics: the one that starts with the
// letter), or a word (CVC, HFW). A silly goalkeeper monster sways in the goal; your player (a
// googly-eyed monster) waits by the ⚽. Tap a corner (or flick the ball towards one) to shoot. Right:
// the keeper dives the wrong way, the ball bulges the net, GOAL!, your player jumps for joy. Wrong: the
// keeper dives and catches it, then gloats (HA HA!, tongue out, a little dance) while your player cries;
// the right corner glows. 3 goals win, each with a new target (2026-12-28: it was over after one kick); the first
// save costs a 🧤 (kick again, that corner is out), the second loses. The clock is held from each kick until the
// ball is back on the spot. Faster speeds: the keeper sways faster and wider.
(function () {
  const TEXT = {
    name: { en: "Penalty Kick" },
    icon: "⚽\u2060",
    howTo: (list) => {
      const what = list.type === "phonics" ? "a picture that starts with that letter"
        : list.type === "letter" ? "that letter" : "that word";
      return { en: {
        steps: [
          ["👂", list.type === "phonics" ? "Listen to the letter, like \"B\"." : list.type === "letter" ? "Listen to the letter, like \"B for ball\"." : "Listen to the word, like \"cat\"."],
          ["🥅", `Find the corner of the goal with ${what}.`],
          ["⚽\u2060", "Tap it to kick the ball there. GOAL! Score 3 to win."],
        ],
        tips: [
          "Tap the monster or its 🔊 bubble to hear it again.",
          "You can also flick the ball towards a corner.",
          "A wrong corner: the keeper catches it and laughs. Two saves and it's over.",
        ],
      } };
    },
    instruction: { en: "SCORE A\nGOAL!" },
    hearLabel: "Hear it again",
    cornerLabel: (t) => `Kick to ${t}`,
    goal: "GOAL!",
    haha: "HA HA!",
    walHaha: "PHWEEET! HA HA!", // Coach Walrus in goal
    saved: "SAVED!",
    answer: (spoken, word) => (word ? `${spoken} for ${word}` : spoken),
  };

  const GOALS = 3, SAVES = 2;
  // The stand behind the goal: rows of googly-eyed fans down to the advertising boards at y = b
  const FANS = ["#ff8a1f", "#5fd932", "#ff5a9e", "#4d8dff", "#ffd400", "#b04dff", "#2ec4b6", "#ff5a6e"];
  function crowd(W, b) {
    const d = Math.max(34, Math.min(W / 16, 62)), ad = d * 0.55, top = b - ad, rows = Math.ceil(top / (d * 0.72)) + 1;
    let s = "";
    for (let j = rows - 1; j >= 0; j--) {
      const y = top - j * d * 0.72;
      s += `<rect x="-10" y="${(y - d * 0.1).toFixed(0)}" width="${W + 20}" height="${(d * 0.9).toFixed(0)}" fill="${j % 2 ? "#4a5170" : "#565e80"}" stroke="none"/>`;
      for (let i = -1, x = (j % 2 ? 0 : d * 0.5); x < W + d; x += d, i++) {
        const c = FANS[(i * 3 + j * 5 + 40) % FANS.length], e = d * 0.13, u = (i * 7 + j * 3) % 5;
        s += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})">${u === 0 ? `<path d="M${-d * 0.3} ${-d * 0.2} L${-d * 0.42} ${-d * 0.52} M${d * 0.3} ${-d * 0.2} L${d * 0.42} ${-d * 0.52}" stroke-width="${d * 0.12}"/>` : ""}` +
          `<ellipse rx="${d * 0.36}" ry="${d * 0.44}" fill="${c}"/>${u === 2 ? `<path d="M${-d * 0.3} ${-d * 0.22} Q0 ${-d * 0.7} ${d * 0.3} ${-d * 0.22} Z" fill="#e8173c"/>` : ""}` +
          `<circle cx="${-e}" cy="${-d * 0.12}" r="${e}" fill="#fff"/><circle cx="${e}" cy="${-d * 0.12}" r="${e * 0.85}" fill="#fff"/><circle cx="${-e * 0.8}" cy="${-d * 0.1}" r="${e * 0.42}" fill="#111" stroke="none"/><circle cx="${e}" cy="${-d * 0.1}" r="${e * 0.36}" fill="#111" stroke="none"/></g>`;
      }
    }
    const n = Math.max(2, Math.round(W / 260)), w = W / n;
    return `<g stroke="#111" stroke-width="2.5" stroke-linejoin="round"><g class="pen-fans">${s}</g><rect x="-10" y="-10" width="${W + 20}" height="${top + 10}" fill="rgba(30,34,80,.28)" stroke="none"/>` +
      [...Array(n)].map((_, i) => `<rect x="${i * w}" y="${top}" width="${w}" height="${ad}" fill="${["#e8173c", "#1e6bff", "#ffd400"][i % 3]}" stroke-width="4"/><path d="M${i * w + w * 0.2} ${top + ad * 0.5} h${w * 0.6}" stroke="${i % 3 === 2 ? "#111" : "#fff"}" stroke-width="${ad * 0.24}" stroke-dasharray="${w * 0.09} ${w * 0.05}"/>`).join("") + "</g>";
  }

  const CSS = `
  .pen-bar { flex:none; display:flex; align-items:center; gap:18px; }
  .pen-pips { display:flex; flex-direction:column; gap:4px; } .pen-pips div { display:flex; gap:4px; }
  .pen-pip { width:26px; height:26px; border:3px solid #111; border-radius:50%; background:#fff; display:flex; align-items:center; justify-content:center; font-size:15px; line-height:1; box-sizing:border-box; }
  .pen-pip.on { background:#7ff08a; } .pen-pip.on::after { content:"⚽"; } .pen-pip.x { background:#ff8fa3; } .pen-pip.x::after { content:"🧤"; }
  .pen-crowd { position:absolute; left:0; top:0; width:100%; pointer-events:none; } .pen-crowd.yay .pen-fans { animation:pen-fans .22s ease-in-out 6 alternate; }
  @keyframes pen-fans { to { transform:translateY(-9px); } }
  .pen-corner.out { opacity:.3; box-shadow:none; }
  .pen { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding-bottom:8px; }
  /* The announcer: a green monster with a megaphone and a 🔊 bubble */
  .pen-top { flex:none; display:flex; align-items:center; gap:10px; padding:0; border:0; background:none; font:inherit; cursor:pointer; touch-action:manipulation; }
  .pen-ann { position:relative; width:64px; height:60px; }
  .pen-abody { position:absolute; inset:8px 6px 0; background:#5fd932; border:4px solid #111; border-radius:50% 50% 40% 40%; }
  .pen-aeye { position:absolute; top:6px; width:22px; height:22px; background:#fff; border:3px solid #111; border-radius:50%; z-index:1; }
  .pen-aeye.l { left:10px; } .pen-aeye.r { right:12px; width:18px; height:18px; top:9px; }
  .pen-aeye i { position:absolute; left:6px; top:6px; width:9px; height:9px; background:#111; border-radius:50%; animation:pen-goggle 1.1s ease-in-out infinite; }
  .pen-amouth { position:absolute; left:20px; right:20px; top:34px; height:14px; background:#6b1020; border:3px solid #111; border-radius:50%; z-index:1; animation:pen-talk .25s steps(2) infinite; }
  .pen-mega { position:absolute; right:-14px; top:26px; font-size:26px; transform:rotate(-15deg); z-index:2; }
  .pen-bubble { position:relative; height:56px; min-width:84px; padding:0 18px; background:#fff; border:5px solid #111; border-radius:28px; box-shadow:0 5px 0 #111;
    display:flex; align-items:center; justify-content:center; font-size:1.8rem; }
  .pen-bubble::before { content:""; position:absolute; left:-14px; top:50%; margin-top:-8px; border:8px solid transparent; border-right:12px solid #111; }

  /* The pitch: green stripes, the goal at the top, the penalty spot below */
  .pen-pitch { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:repeating-linear-gradient(180deg, #4cbf3a 0 34px, #43b032 34px 68px); touch-action:none; }
  .pen-fx { position:absolute; inset:0; pointer-events:none; overflow:visible; z-index:9; }
  .pen-goal { position:absolute; border:9px solid #fff; border-bottom:0; border-radius:6px 6px 0 0; box-shadow:0 0 0 3px #111, inset 0 0 0 3px #111;
    background-color:rgba(24,74,50,.9); background-image:repeating-linear-gradient(45deg, transparent 0 12px, rgba(255,255,255,.55) 12px 14px),
    repeating-linear-gradient(-45deg, transparent 0 12px, rgba(255,255,255,.55) 12px 14px); }
  .pen-goal.bulge { animation:pen-bulge .35s ease-out; }
  .pen-line { position:absolute; left:0; right:0; height:4px; background:rgba(255,255,255,.8); }
  .pen-spot { position:absolute; width:14px; height:8px; margin:-4px 0 0 -7px; background:#fff; border-radius:50%; }
  .pen-corner { position:absolute; transform:translate(-50%, -50%); min-width:var(--cs); height:calc(var(--cs) * .82); padding:0 6px; background:#fff; color:#111;
    border:4px solid #111; border-radius:12px; box-shadow:0 4px 0 #111; font:inherit; font-size:calc(var(--cs) * .48); line-height:1; display:flex; align-items:center;
    justify-content:center; white-space:nowrap; cursor:pointer; touch-action:manipulation; z-index:3; }
  .pen-corner.pic { font-size:calc(var(--cs) * .5); }
  .pen-corner.right { background:#b8ffcf; box-shadow:0 0 0 5px #fff, 0 0 0 10px #00b86b; animation:pen-wiggle .4s ease-in-out 3; }
  .pen-corner.dim { opacity:.45; }
  .pen-corner.hit { transform:translate(-50%, -50%) scale(1.15); }

  /* The goalkeeper: a purple monster with big white gloves. Anchor: feet centre. --kz is its height. */
  .pen-keeper { position:absolute; left:0; top:0; width:calc(var(--kz) * .8); height:var(--kz); margin:calc(var(--kz) * -1) 0 0 calc(var(--kz) * -.4); z-index:4;
    pointer-events:none; transform-origin:50% 80%; will-change:transform; }
  .pen-kbody { position:absolute; left:14%; right:14%; top:16%; bottom:12%; background:#9c6bff; border:4px solid #111; border-radius:46% 46% 36% 36%;
    background-image:linear-gradient(180deg, transparent 58%, #ffd400 58% 70%, transparent 70%); }
  .pen-keye { position:absolute; top:24%; width:24%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; z-index:1; }
  .pen-keye.l { left:22%; } .pen-keye.r { right:22%; width:20%; top:27%; }
  .pen-keye i { position:absolute; left:28%; top:30%; width:46%; aspect-ratio:1; background:#111; border-radius:50%; animation:pen-goggle 1s ease-in-out infinite; }
  .pen-kmouth { position:absolute; left:30%; right:30%; top:46%; height:12%; z-index:1; background:#6b1020; border:3px solid #111; border-radius:4px 4px 999px 999px; overflow:hidden; }
  .pen-kmouth::after { content:""; position:absolute; left:24%; right:24%; bottom:-30%; height:70%; background:#ff6f91; border-radius:50%; }
  .pen-glove { position:absolute; top:18%; width:30%; aspect-ratio:1; background:#fff; border:4px solid #111; border-radius:50% 50% 40% 40%; z-index:3; transition:left .12s, right .12s, top .12s; }
  /* A save: the ball sits in the keeper's hands (drawn inside the keeper, under its gloves), and the gloves close round it */
  .pen-kball { position:absolute; left:50%; top:2%; display:none; transform:translateX(-50%); font-size:calc(var(--kz) * .42); line-height:1; z-index:2; }
  .pen-keeper.holding .pen-kball { display:block; }
  .pen-keeper.holding .pen-glove.l { left:6%; top:6%; } .pen-keeper.holding .pen-glove.r { right:6%; top:6%; }
  .pen-keeper.holding.gloat .pen-kball { top:-34%; }   /* held up over its head */
  .pen-keeper.holding.gloat .pen-glove.l { left:4%; top:-26%; } .pen-keeper.holding.gloat .pen-glove.r { right:4%; top:-26%; }
  .pen-impact { position:absolute; width:calc(var(--kz) * 1.1); height:calc(var(--kz) * 1.1); transform:translate(-50%, -50%) scale(.3); z-index:8; pointer-events:none;
    background:#fff; border:4px solid #111; clip-path:polygon(50% 0, 60% 32%, 92% 18%, 70% 46%, 100% 56%, 68% 64%, 82% 96%, 54% 74%, 40% 100%, 36% 70%, 6% 86%, 26% 56%, 0 38%, 32% 34%, 18% 6%, 44% 26%);
    animation:pen-impact .45s ease-out forwards; }
  .pen-glove.l { left:-12%; transform:rotate(-20deg); } .pen-glove.r { right:-12%; transform:rotate(20deg); }
  .pen-kleg { position:absolute; bottom:0; width:18%; height:16%; background:#111; border-radius:6px; }
  .pen-kleg.l { left:26%; } .pen-kleg.r { right:26%; }
  .pen-keeper.gloat .pen-kmouth { height:20%; top:44%; }
  .pen-keeper.gloat .pen-kmouth::after { height:110%; bottom:-60%; }   /* tongue out */
  .pen-keeper.gloat { animation:pen-dance .3s ease-in-out infinite alternate; }
  .pen-keeper.flop .pen-keye i { animation:pen-dizzy .45s linear infinite; }
  .pen-keeper.flop .pen-kmouth { left:40%; right:40%; height:10%; top:50%; border-radius:50%; }

  /* Coach Walrus (his stage 1, bossArt): he IS the goalkeeper; a save lands in his tummy, and he gloats with it */
  .pen-wal { position:absolute; left:-12.5%; bottom:0; }
  .pen-keeper.wal .pen-kball { top:48%; z-index:3; font-size:calc(var(--kz) * .34); }
  .pen-keeper.wal.holding.gloat .pen-kball { top:48%; }

  /* Your player: an orange monster beside the ball. Anchor: feet centre. --pz is its height. */
  .pen-player { position:absolute; left:0; top:0; width:calc(var(--pz) * .8); height:var(--pz); margin:calc(var(--pz) * -1) 0 0 calc(var(--pz) * -.4); z-index:5; pointer-events:none; }
  .pen-pbody { position:absolute; left:10%; right:10%; top:6%; bottom:16%; background:#ff8a1f; border:4px solid #111; border-radius:48% 48% 40% 40%;
    background-image:linear-gradient(180deg, transparent 62%, #1e6bff 62%); }
  .pen-peye { position:absolute; top:16%; width:30%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; z-index:1; }
  .pen-peye.l { left:14%; } .pen-peye.r { right:14%; width:25%; top:19%; }
  .pen-peye i { position:absolute; left:28%; top:30%; width:46%; aspect-ratio:1; background:#111; border-radius:50%; animation:pen-goggle 1.2s ease-in-out infinite; }
  .pen-pmouth { position:absolute; left:28%; right:28%; top:46%; height:14%; z-index:1; background:#6b1020; border:3px solid #111; border-radius:4px 4px 999px 999px; }
  .pen-pleg { position:absolute; bottom:0; width:20%; height:22%; background:#ff8a1f; border:4px solid #111; border-radius:6px 6px 10px 10px; transform-origin:50% 0; }
  .pen-pleg.l { left:22%; } .pen-pleg.r { right:22%; }
  .pen-player.kick .pen-pleg.r { animation:pen-kick .25s ease-out; }
  .pen-player.yay { animation:pen-jump .4s cubic-bezier(.2,1.6,.4,1) 3; }
  .pen-player.yay .pen-pmouth { height:22%; }
  .pen-player.cry .pen-pmouth { border-radius:999px 999px 4px 4px; height:10%; top:50%; }
  .pen-player.cry .pen-peye i { top:52%; }
  .pen-tear { position:absolute; font-size:calc(var(--pz) * .2); z-index:6; pointer-events:none; animation:pen-tear .7s ease-in forwards; }

  .pen-ball { position:absolute; left:0; top:0; font-size:var(--bz); line-height:1; z-index:6; pointer-events:none; will-change:transform; }
  .pen-word { position:absolute; transform:translate(-50%, -50%) rotate(-8deg); z-index:10; pointer-events:none; font-size:2.6rem; color:#ffd400; -webkit-text-stroke:3px #111;
    paint-order:stroke fill; text-shadow:0 5px 0 #111; white-space:nowrap; animation:pen-pop .35s cubic-bezier(.2,1.8,.4,1) both; }
  .pen-word.bad { color:#ff4d6d; font-size:2rem; }
  .pen-word.saved { color:#ff4d6d; font-size:3.2rem; z-index:11; }   /* big and right over the goal, so a save is unmistakable */

  @keyframes pen-goggle { 0%, 100% { transform:translate(-16%, 0); } 50% { transform:translate(16%, -12%); } }
  @keyframes pen-talk { 50% { transform:scaleY(.4); } }
  @keyframes pen-dizzy { from { transform:rotate(0) translate(30%); } to { transform:rotate(360deg) translate(30%); } }
  @keyframes pen-bulge { 40% { transform:scale(1.04, 1.06); } }
  @keyframes pen-wiggle { 25% { rotate:-6deg; } 75% { rotate:6deg; } }
  @keyframes pen-kick { 50% { transform:rotate(-70deg); } }
  @keyframes pen-jump { 50% { translate:0 -30%; } }
  @keyframes pen-dance { from { rotate:-10deg; } to { rotate:10deg; } }
  @keyframes pen-tear { from { opacity:1; transform:translateY(0); } to { opacity:0; transform:translateY(40px); } }
  @keyframes pen-pop { from { transform:translate(-50%, -50%) rotate(-8deg) scale(.2); } }
  @keyframes pen-impact { 50% { transform:translate(-50%, -50%) scale(1.1); opacity:1; } to { transform:translate(-50%, -50%) scale(1.3); opacity:0; } }
  @media (prefers-reduced-motion: reduce) {
    .pen-crowd.yay .pen-fans, .pen-aeye i, .pen-keye i, .pen-peye i, .pen-amouth, .pen-goal.bulge, .pen-corner.right, .pen-keeper.gloat, .pen-player.yay, .pen-word { animation:none !important; }
  }`;

  function injectCss() {
    if (document.getElementById("pen-css")) return;
    const style = document.createElement("style");
    style.id = "pen-css";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  registerMicrogame({
    id: "penalty-kick",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 18000, // 3 goals (from each kick until the ball is back on the spot doesn't count)
    hardBonusMs: 3000,
    input: "tap",
    tutorial: true, // has a ctx.tutorial script
    listening: true, // the target is only ever spoken: left out when listening games are off (Settings)
    bossArt: ["walrus"], // Boss Battle: Coach Walrus's stage 1 (he's the goalkeeper)

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      const type = ctx.list.type;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { tone, sweep, noise } = ctx.sfx;
      const letterName = (it) => it.say || it.text.toUpperCase();
      const walrus = !!(window.Boss && window.Boss.fighting(ctx) === "walrus");

      // ---------- Content: four options, one per corner; a new target each round, all made now (Versus) ----------
      function makeRound(target) {
        let prompt, answer, opts;
        if (type === "phonics") {
          const letter = ctx.phonics.pics(target).length ? target : ctx.items.find((it) => ctx.phonics.pics(it).length) || target;
          target = letter;
          const set = ctx.phonics.set(letter, 1, 3);
          const right = set.right[0];
          prompt = letterName(letter);
          answer = TEXT.answer(letterName(letter), right.word);
          opts = [right, ...set.wrong].map((p) => ({ text: p.emoji, kind: "pic", right: p === right, spoken: p.word }));
        } else if (type === "letter") {
          prompt = answer = TEXT.answer(letterName(target), target.word);
          opts = ctx.pickOptions(target, 4).map((o) => ({ text: o.text.toUpperCase(), kind: "letter", right: o === target, spoken: letterName(o) }));
        } else {
          const ok = (it) => it.text.length <= 6;
          if (!ok(target)) target = ctx.items.find(ok) || target;
          prompt = answer = target.say || target.text;
          opts = ctx.pickOptions(target, 6).filter((o) => o === target || ok(o)).slice(0, 4)
            .map((o) => ({ text: o.text, kind: "word", right: o === target, spoken: o.say || o.text }));
          if (!opts.some((o) => o.right)) opts[0] = { text: target.text, kind: "word", right: true, spoken: prompt };
        }
        return { target, prompt, answer, opts: ctx.shuffle(opts) };
      }
      const rounds = ctx.choiceSteps(GOALS, 2).map((s) => makeRound(s.target));
      let goals = 0, saves = 0, { prompt, answer, opts } = rounds[0];

      // ---------- DOM ----------
      const wrap = document.createElement("div");
      wrap.className = "pen";
      const top = document.createElement("button");
      top.className = "pen-top";
      top.setAttribute("aria-label", TEXT.hearLabel);
      top.innerHTML = '<div class="pen-ann"><div class="pen-abody"></div><div class="pen-aeye l"><i></i></div><div class="pen-aeye r"><i></i></div>' +
        '<div class="pen-amouth"></div><div class="pen-mega">📣</div></div><div class="pen-bubble">🔊</div>';
      top.addEventListener("pointerdown", (e) => { e.preventDefault(); replay(); });
      const pitch = document.createElement("div");
      pitch.className = "pen-pitch";
      pitch.innerHTML = '<svg class="pen-crowd" aria-hidden="true"></svg><div class="pen-line"></div><div class="pen-goal"></div><div class="pen-spot"></div><div class="pen-fx"></div>';
      const goalEl = pitch.querySelector(".pen-goal"), line = pitch.querySelector(".pen-line"), spot = pitch.querySelector(".pen-spot"), fx = pitch.querySelector(".pen-fx");
      const keeper = document.createElement("div");
      keeper.className = "pen-keeper";
      keeper.innerHTML = '<div class="pen-kleg l"></div><div class="pen-kleg r"></div><div class="pen-kbody"></div><div class="pen-keye l"><i></i></div><div class="pen-keye r"><i></i></div>' +
        '<div class="pen-kmouth"></div><div class="pen-kball">⚽\u2060</div><div class="pen-glove l"></div><div class="pen-glove r"></div>';
      // Coach Walrus in goal instead of the purple keeper.
      let wb = null;
      if (walrus) {
        keeper.classList.add("wal");
        keeper.innerHTML = '<div class="pen-kball">⚽\u2060</div>';
        wb = window.Boss.el("walrus", "var(--kz)");
        wb.classList.add("pen-wal");
        keeper.prepend(wb);
      }
      const walMood = (m) => { if (wb) window.Boss.setMood(wb, m); };
      const player = document.createElement("div");
      player.className = "pen-player";
      player.innerHTML = '<div class="pen-pleg l"></div><div class="pen-pleg r"></div><div class="pen-pbody"></div><div class="pen-peye l"><i></i></div><div class="pen-peye r"><i></i></div><div class="pen-pmouth"></div>';
      const ball = document.createElement("div");
      ball.className = "pen-ball";
      ball.textContent = "⚽\u2060";
      pitch.append(keeper, player, ball);
      const bar = document.createElement("div");
      bar.className = "pen-bar";
      const pips = document.createElement("div");
      pips.className = "pen-pips";
      pips.innerHTML = `<div>${'<span class="pen-pip"></span>'.repeat(GOALS)}</div><div>${'<span class="pen-pip"></span>'.repeat(SAVES)}</div>`;
      const goalPips = pips.children[0].children, savePips = pips.children[1].children;
      bar.append(top, pips);
      const stand = pitch.querySelector(".pen-crowd");
      wrap.append(bar, pitch);
      ctx.root.appendChild(wrap);

      const corners = opts.map((o, i) => {
        const b = document.createElement("button");
        b.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); kick(c); });
        b.addEventListener("click", (e) => { if (e.detail === 0) kick(c); });
        pitch.appendChild(b);
        const c = { el: b, o, i, x: 0, y: 0, out: false }; // i: 0 top-left, 1 top-right, 2 bottom-left, 3 bottom-right
        return c;
      });

      function sign() { // the round's options go on the corners
        corners.forEach((c, i) => {
          c.o = opts[i]; c.out = false;
          c.el.className = "pen-corner" + (c.o.kind === "pic" ? " pic" : "");
          c.el.style.fontSize = "";
          c.el.textContent = c.o.text;
          c.el.setAttribute("aria-label", TEXT.cornerLabel(c.o.spoken));
        });
      }
      sign();

      // ---------- Layout ----------
      let W = 0, H = 0, gx = 0, gy = 0, gw = 0, gh = 0, cs = 60, kz = 80, pz = 70, bz = 44, spotX = 0, spotY = 0;
      function layout() {
        W = pitch.clientWidth; H = pitch.clientHeight;
        gw = Math.min(W * 0.92, H, 760); gh = Math.min(gw * 0.5, H * 0.5);
        gx = (W - gw) / 2; gy = Math.max(10, H * 0.05);
        Object.assign(goalEl.style, { left: `${gx}px`, top: `${gy}px`, width: `${gw}px`, height: `${gh}px` });
        line.style.top = `${gy + gh}px`;
        if (stand.dataset.k !== `${W}x${H}`) {
          stand.dataset.k = `${W}x${H}`;
          stand.setAttribute("viewBox", `0 0 ${W} ${gy + gh}`);
          stand.style.height = `${gy + gh}px`;
          stand.innerHTML = crowd(W, gy + gh);
        }
        cs = Math.max(48, Math.min(gw * 0.2, gh * 0.4, 110));
        kz = Math.min(gh * 0.8, 155); pz = Math.max(60, Math.min(H * 0.24, 145)); bz = Math.max(48, Math.min(H * 0.15, 92));
        pitch.style.setProperty("--cs", `${cs}px`);
        pitch.style.setProperty("--kz", `${kz}px`);
        pitch.style.setProperty("--pz", `${pz}px`);
        pitch.style.setProperty("--bz", `${bz}px`);
        spotX = W / 2; spotY = Math.min(H - pz * 0.3, gy + gh + (H - gy - gh) * 0.62);
        spot.style.left = `${spotX}px`; spot.style.top = `${spotY}px`;
        corners.forEach((c) => {
          c.x = gx + gw * (c.i % 2 ? 0.83 : 0.17);
          c.y = gy + gh * (c.i < 2 ? 0.27 : 0.7);
          c.el.style.left = `${c.x}px`; c.el.style.top = `${c.y}px`;
          if (c.o.kind === "word") c.el.style.fontSize = `${Math.min(cs * 0.44, (cs * 1.5) / (c.o.text.length * 0.6))}px`;
        });
        player.style.transform = `translate(${(spotX - pz * 0.55).toFixed(1)}px, ${(spotY + pz * 0.22).toFixed(1)}px)`;
        if (!kicked) setBall(spotX, spotY, 1, 0);
      }
      function setBall(x, y, s, r) {
        ball.style.transform = `translate(${(x - bz * 0.55).toFixed(1)}px, ${(y - bz * 0.9).toFixed(1)}px) scale(${s.toFixed(3)}) rotate(${r.toFixed(0)}deg)`;
      }
      // The keeper sways in the goal mouth until the kick, then dives.
      let kx = 0, ky = 0, dive = null;
      const swayAmp = () => gw * (0.1 + 0.06 * (speed - 1));
      function placeKeeper(now) {
        if (dive) {
          const k = Math.min(1, (now - dive.t0) / dive.ms), e = 1 - (1 - k) * (1 - k);
          const x = dive.fx + (dive.tx - dive.fx) * e, y = dive.fy + (dive.ty - dive.fy) * e;
          keeper.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(dive.rot * e).toFixed(0)}deg)`;
          kx = x; ky = y;
          return;
        }
        kx = W / 2 + (reduceMotion ? 0 : Math.sin(now * 0.002 * (0.8 + 0.4 * speed)) * swayAmp());
        ky = gy + gh;
        keeper.style.transform = `translate(${kx.toFixed(1)}px, ${ky.toFixed(1)}px)`;
      }

      // ---------- The kick ----------
      let done = false, kicked = false;
      function kick(c) {
        if (done || kicked || ctx.ended || c.out) return;
        kicked = true;
        const right = c.o.right;
        if (right) goalPips[goals++].classList.add("on"); else savePips[saves++].classList.add("x");
        done = goals >= GOALS || saves >= SAVES;
        if (!done) ctx.pauseTimer(8000); // (held until the ball is back on the spot)
        else if (right) ctx.win(); else ctx.lose();
        corners.forEach((x) => { x.el.disabled = true; });
        c.el.classList.add("hit");
        player.classList.add("kick");
        noise(0.08, "lowpass", 900, 200, 0.6); tone(120, 0.08, "sine", 0.3); // THUMP
        // The keeper dives: to the kicked corner on a wrong kick, the other way on a right one.
        const to = right ? corners.filter((x) => x.i % 2 !== c.i % 2)[c.i < 2 ? 1 : 0] || corners.find((x) => x !== c) : c;
        const side = to.i % 2 ? 1 : -1;
        dive = { t0: performance.now(), ms: reduceMotion ? 1 : 380, fx: kx, fy: ky,
          tx: to.x - side * kz * 0.05, ty: to.y + kz * (to.i < 2 ? 0.75 : 0.55), rot: side * (to.i < 2 ? 70 : 85) };
        // A goal flies into the corner. A save never reaches the net: it flies into the keeper's hands,
        // where they'll be at the end of its dive (the keeper turns about a point 20% up from its feet,
        // and its hands are 57% of its height above that).
        const th = (dive.rot * Math.PI) / 180;
        const hands = { x: dive.tx + Math.sin(th) * kz * 0.57, y: dive.ty - kz * 0.2 - Math.cos(th) * kz * 0.57 };
        const from = { x: spotX, y: spotY }, aim = right ? { x: c.x, y: c.y + cs * 0.1 } : hands;
        const t0 = performance.now(), ms = reduceMotion ? 1 : 460;
        (function fly(now) {
          const k = Math.min(1, (now - t0) / ms);
          const x = from.x + (aim.x - from.x) * k, y = from.y + (aim.y - from.y) * k - Math.sin(k * Math.PI) * H * 0.08;
          setBall(x, y, 1 - 0.3 * k, k * 720);
          if (k < 1) { ctx.raf(fly); return; }
          if (right) goal(c); else saved(c, aim);
        })(t0);
      }

      function goal(c) {
        goalEl.classList.add("bulge");
        keeper.classList.add("flop");
        if (wb) { walMood("hurt"); ctx.later(() => walMood("cry"), 700); }
        player.classList.remove("kick");
        player.classList.add("yay");
        say(TEXT.goal, W / 2, gy + gh * 0.5, false);
        noise(0.9, "bandpass", 1200, 800, 0.35); // the crowd roars
        [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.14, "square", 0.07, 0.1 + i * 0.08));
        ctx.confetti(fx, c.x, c.y, { count: done ? 90 : 45 });
        stand.classList.remove("yay"); void stand.getBoundingClientRect(); stand.classList.add("yay");
        ctx.say(answer);
        if (!done) ctx.later(() => { ({ prompt, answer, opts } = rounds[goals]); sign(); again(); }, 1500);
      }
      // The ball goes back on the spot and everyone's ready for the next kick.
      function again() {
        if (done || ctx.ended) return;
        fx.querySelectorAll(".pen-word").forEach((w) => w.remove());
        goalEl.classList.remove("bulge");
        keeper.classList.remove("flop", "holding", "gloat");
        keeper.style.transition = "";
        walMood(null);
        player.classList.remove("kick", "yay", "cry");
        dive = null;
        ball.style.visibility = "";
        if (!reduceMotion) ball.animate([{ opacity: 0, translate: "0 -30px" }, { opacity: 1, translate: "0 0" }], { duration: 220, easing: "ease-out" });
        corners.forEach((x) => { x.el.disabled = x.out; x.el.classList.remove("hit"); x.el.classList.toggle("out", x.out); });
        kicked = false;
        layout();
        if (!running) { running = true; ctx.raf(frame); }
        ctx.pauseTimer(0);
        ctx.say(prompt);
      }

      function saved(c, at) {
        // Caught, nowhere near the net: an impact burst, SAVED!, and the ball is now in the keeper's
        // hands (drawn inside the keeper, with the gloves closing round it).
        tone(160, 0.1, "square", 0.14); noise(0.12, "lowpass", 1500, 300, 0.5); // glove THUD
        ball.style.visibility = "hidden";
        keeper.classList.add("holding");
        const burst = document.createElement("div");
        burst.className = "pen-impact";
        burst.style.left = `${at.x}px`; burst.style.top = `${at.y}px`;
        fx.appendChild(burst);
        ctx.later(() => burst.remove(), 500);
        say(TEXT.saved, W / 2, gy + gh * 0.55, true, "saved");
        ctx.later(() => {
          // Back on its feet to gloat: HA HA!, tongue out, a little dance.
          dive = null;
          keeper.style.transition = reduceMotion ? "" : "transform .25s ease-out";
          keeper.classList.add("gloat");
          kx = W / 2; ky = gy + gh;
          keeper.style.transform = `translate(${kx}px, ${ky}px)`; // (it holds the ball up over its head)
          say(wb ? TEXT.walHaha : TEXT.haha, W / 2 + kz * 0.6, gy + gh * 0.1, true);
          if (wb) { walMood("laugh"); sweep(2200, 2600, 0.4, "square", 0.05); } // PHWEEET
          [0, 0.18, 0.36].forEach((t) => { tone(330, 0.1, "square", 0.08, t); tone(262, 0.1, "square", 0.06, t + 0.09); }); // ha-ha-ha
          player.classList.remove("kick");
          player.classList.add("cry");
          sweep(400, 200, 0.6, "triangle", 0.1, 0.2); // waah
          tears();
        }, reduceMotion ? 10 : 420);
        if (done) ctx.later(() => { showRight(); ctx.say(answer); }, reduceMotion ? 20 : 800);
        else { c.out = true; ctx.later(again, 1700); } // the same target again, without that corner
      }
      function tears() {
        const r = player.getBoundingClientRect(), p = pitch.getBoundingClientRect();
        [0.28, 0.66].forEach((fxp, k) => [0, 1, 2].forEach((n) => ctx.later(() => {
          const t = document.createElement("div");
          t.className = "pen-tear";
          t.textContent = "💧";
          t.style.left = `${r.left - p.left + r.width * fxp}px`;
          t.style.top = `${r.top - p.top + r.height * 0.32}px`;
          fx.appendChild(t);
          ctx.later(() => t.remove(), 800);
        }, n * 260 + k * 120)));
      }
      function say(text, x, y, bad, extra) {
        const w = document.createElement("div");
        w.className = "pen-word" + (bad ? " bad" : "") + (extra ? ` ${extra}` : "");
        w.textContent = text;
        w.style.left = `${Math.max(70, Math.min(W - 70, x))}px`; w.style.top = `${y}px`;
        fx.appendChild(w);
      }
      function showRight() { corners.forEach((c) => c.el.classList.add(c.o.right ? "right" : "dim")); }
      function replay() { if (!done && !kicked) ctx.say(prompt); }

      // ---------- Flick the ball towards a corner ----------
      let flick = null;
      pitch.addEventListener("pointerdown", (e) => {
        if (done || kicked) return;
        e.preventDefault();
        flick = { id: e.pointerId, x: e.clientX, y: e.clientY };
      });
      pitch.addEventListener("pointerup", (e) => {
        if (!flick || e.pointerId !== flick.id) return;
        const dx = e.clientX - flick.x, dy = e.clientY - flick.y, f0 = flick;
        flick = null;
        if (dy > -30 || Math.abs(dy) < Math.abs(dx) * 0.4) return; // not an upward flick
        // Follow the flick line up to each corner's height, and take the nearest corner there.
        const p = pitch.getBoundingClientRect(), sx = f0.x - p.left, sy = f0.y - p.top;
        const best = corners.filter((c) => !c.out).sort((a, b) => {
          const at = (c) => Math.abs(sx + (dx / -dy) * (sy - c.y) - c.x) + (Math.hypot(dx, dy) > H * 0.35 ? (c.i < 2 ? 0 : 20) : (c.i < 2 ? 20 : 0));
          return at(a) - at(b);
        })[0];
        kick(best);
      });
      pitch.addEventListener("pointercancel", () => { flick = null; });

      ctx.onTimeout(() => { done = true; walMood("laugh"); corners.forEach((c) => { c.el.disabled = true; }); showRight(); ctx.say(answer); });
      function onKey(e) {
        const i = parseInt(e.key, 10) - 1;
        if (i >= 0 && i < 4) { e.preventDefault(); kick(corners[i]); }
        else if (e.key === " ") { e.preventDefault(); replay(); }
      }
      document.addEventListener("keydown", onKey);

      let running = true;
      function frame(now) {
        running = false;
        if (keeper.classList.contains("gloat")) return; // standing still to gloat (again() starts it off once more)
        placeKeeper(now);
        if (!ctx.ended || dive) { running = true; ctx.raf(frame); }
      }
      layout();
      placeKeeper(performance.now());
      ctx.raf(frame);
      const ro = new ResizeObserver(() => { layout(); });
      ro.observe(pitch);

      ctx.say(prompt);

      // Tutorial: point at the announcer (listen!), then at the right corner, and kick it there.
      ctx.tutorial(rounds.map((q) => q.target), async (f) => {
        for (let n = 0; n < GOALS && !done; n++) {
          await f.until(() => !kicked && goals === n, 4000);
          const c = corners.find((x) => x.o.right);
          await f.point(top, n ? 500 : 1000);
          await f.point(c.el, 700);
          await f.tap(c.el);
          await f.until(() => goals > n || done, 1000);
          await f.step(); // (a tutorial shows a step or two, then cuts to the child's turn)
        }
      });

      return () => { done = true; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
