// MOUSE TRAP — a wire cage hangs on a rope above a piece of cheese. A card at the top shows the target
// and the voice says it. Mice scurry in one at a time (random order), each holding up a little sign,
// stop to nibble the cheese for a moment, then run off the other side. Press the big red button (or
// Space, or tap the trap) to drop the cage. Catch the right mouse: it sits in the cage looking shocked,
// confetti, cheering. Catch a wrong one: it cries in the cage and the round is lost. Slam on nothing:
// the cage lifts back up (it only costs time). The order repeats (reshuffled) until time runs out, so
// a missed target comes round again; it's never the very first mouse.
// Three mice to catch (2026-12-27: one was over quickly), each with a new target; a caught one goes into a
// little cage by the card. The first wrong mouse only costs a ✕ (it runs off crying), the second loses. The
// clock stops while a mouse is being dealt with. The right mouse comes within the first 2 or 3, so there's
// not much waiting. It all happens in a kitchen.
//
// Letter list: the signs are letters (look-alikes). Phonics: the card is a letter, the signs are
// pictures, one starts with it. CVC: the card is a word, the signs are pictures. HFW: the card is 🔊,
// the signs are words. Faster speeds: mice scurry and nibble faster, 4 wrong mice from 1.5× (3 before).
(function () {
  const TEXT = {
    name: { en: "Mouse Trap" },
    icon: "🪤",
    howTo: (list) => {
      const what = {
        letter: ["🔤", "Look at the card, like \"B\". Wait for the mouse with B!"],
        phonics: ["🔤", "Look at the letter, like \"B\". Wait for the mouse with a picture that starts with it: ball, bee…"],
        cvc: ["📝", "Look at the word, like \"cat\". Wait for the mouse with the cat picture!"],
        hfw: ["👂", "Listen to the word, like \"the\". Wait for the mouse with that word!"],
      }[list.type] || ["👀", "Look at the card."];
      return { en: {
        steps: [
          ["🧀", "Mice come one by one to eat the cheese."],
          what,
          ["🔴", "When it's eating the cheese, press the red button to catch it! Catch 3."],
        ],
        tips: [
          "Tap the card to hear it again.",
          "Catch two wrong mice and you lose. If the trap catches nothing, it opens again.",
          "Missed it? It will come back!",
          "When the game speeds up, the mice are faster.",
        ],
      } };
    },
    instruction: { en: "CATCH THE\nMOUSE!" },
    listen: "🔊",
    answer: (letter, word) => `${letter} for ${word}`,
    cardLabel: "Hear it again",
    buttonLabel: "Drop the trap",
  };

  const ROUNDS = 3, MISSES = 2;
  const KITCHEN = '<svg class="mt-room" viewBox="0 0 1000 430" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="1000" height="430" fill="#ffe7a8"/>' +
    '<g stroke="#f6d27c" stroke-width="3">' + [...Array(20)].map((_, i) => `<path d="M${i * 54} 0 V430"/>`).join("") + [...Array(8)].map((_, i) => `<path d="M0 ${i * 54 + 20} H1000"/>`).join("") + '</g>' +
    '<g stroke="#111" stroke-width="6" stroke-linejoin="round"><rect x="70" y="120" width="150" height="320" rx="14" fill="#bfeaf5"/><path d="M70 230 H220 M92 165 V205 M92 260 V320" fill="none" stroke-linecap="round"/>' +
    '<rect x="235" y="300" width="190" height="140" fill="#4fb3a5"/><path d="M330 300 V440" /><rect x="225" y="284" width="210" height="18" fill="#fff"/><circle cx="314" cy="350" r="5"/><circle cx="346" cy="350" r="5"/>' +
    '<rect x="585" y="300" width="190" height="140" fill="#f4f4f4"/><rect x="605" y="345" width="150" height="70" rx="8" fill="#444"/><rect x="575" y="284" width="210" height="18" fill="#888"/><circle cx="625" cy="323" r="7" fill="#e8173c"/><circle cx="655" cy="323" r="7" fill="#e8173c"/><circle cx="735" cy="323" r="7" fill="#e8173c"/>' +
    '<rect x="640" y="236" width="90" height="48" rx="6" fill="#ff7043"/><path d="M632 236 H738 M685 236 V224 M622 255 H640 M730 255 H748" stroke-width="9" stroke-linecap="round"/>' +
    '<g transform="translate(0 62)"><rect x="250" y="60" width="150" height="120" rx="6" fill="#9be3ff"/><path d="M325 60 V180 M250 120 H400"/><path d="M240 56 H410 V80 Q396 98 382 80 Q368 98 354 80 Q340 98 325 80 Q311 98 297 80 Q283 98 268 80 Q254 98 240 80 Z" fill="#ff8fb0"/>' +
    '<rect x="600" y="60" width="170" height="100" fill="#4fb3a5"/><path d="M685 60 V160"/><circle cx="672" cy="112" r="5"/><circle cx="698" cy="112" r="5"/></g>' +
    '<rect x="810" y="205" width="150" height="12" fill="#b9793f"/><rect x="825" y="165" width="34" height="40" rx="5" fill="#ff8a00"/><rect x="868" y="155" width="34" height="50" rx="5" fill="#8a2be2"/><rect x="911" y="172" width="34" height="33" rx="5" fill="#1fd65f"/></g>' +
    '<g fill="#fff" stroke="#111" stroke-width="3"><circle cx="838" cy="180" r="6"/><circle cx="850" cy="181" r="5"/><circle cx="880" cy="174" r="6"/><circle cx="893" cy="175" r="5"/></g></svg>';
  const MOUSE_TINTS = ["#b9b9c4", "#c9a98b", "#9fa6b2", "#d6c3b0", "#a99c8d"];

  const CSS = `
  .mt { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:8px; padding-bottom:12px; }
  .mt-card { flex:none; position:relative; min-width:84px; height:74px; padding:0 18px; border-radius:18px; font:inherit; font-size:2.6rem; line-height:1;
    background:#fff; color:#111; border:5px solid #111; box-shadow:0 6px 0 #111; display:flex; align-items:center; justify-content:center; gap:8px;
    cursor:pointer; touch-action:manipulation; animation:mt-in .3s cubic-bezier(.2,1.8,.4,1) both; }
  .mt-card .spk { font-size:1.3rem; opacity:.6; }
  .mt-top { flex:none; display:flex; align-items:center; gap:14px; }
  .mt-pips { display:flex; gap:6px; align-items:center; }
  /* little cages: each fills with the mouse you caught */
  .mt-jail { position:relative; width:58px; height:52px; box-sizing:border-box; border:4px dashed rgba(0,0,0,.45); border-radius:12px 12px 4px 4px; background:rgba(255,255,255,.4); --ms:44px; }
  .mt-jail.on { border:4px solid #111; background:#ffe7a8; animation:mt-in .35s cubic-bezier(.2,1.8,.4,1); }
  .mt-jail.on::after { content:""; position:absolute; inset:0; background:repeating-linear-gradient(90deg, transparent 0 9px, #5d6875 9px 12px); }
  .mt-jail .mt-body { inset:auto auto 1px 3px; width:36px; height:32px; }
  .mt-jail .mt-body * { border-width:2px !important; }
  .mt-miss { width:30px; height:30px; box-sizing:border-box; border:3px dashed rgba(0,0,0,.45); border-radius:50%; background:rgba(255,255,255,.4); color:#fff; font-size:17px; line-height:1; display:flex; align-items:center; justify-content:center; }
  .mt-miss.on { background:#e8173c; border:3px solid #111; }
  .mt-card.next { animation:mt-next .45s cubic-bezier(.2,1.8,.4,1); }
  @keyframes mt-next { 0% { transform:scale(.4); } 60% { transform:scale(1.25); } 100% { transform:none; } }
  .mt-room { position:absolute; left:0; top:0; width:100%; height:72%; }
  .mt-scene { border:5px solid #111; border-radius:18px; box-sizing:border-box; position:relative; flex:1; min-height:0; width:100%; overflow:hidden; cursor:pointer; touch-action:manipulation; }
  .mt-floor { position:absolute; left:0; right:0; bottom:0; height:28%; background:repeating-linear-gradient(90deg, #b5773e 0 64px, #a86c36 64px 68px);
    border-top:6px solid #111; }
  .mt-hole { position:absolute; bottom:28%; width:12%; aspect-ratio:1/1.1; background:#2a1a10; border:5px solid #111; border-bottom:0;
    border-radius:50% 50% 0 0; }
  .mt-hole.l { left:-2%; } .mt-hole.r { right:-2%; }
  .mt-cheese { position:absolute; left:50%; bottom:calc(28% - 6px); transform:translateX(-50%); font-size:calc(var(--ms) * .62); line-height:1; z-index:1; }
  .mt-rope { position:absolute; left:50%; top:0; width:5px; margin-left:-2.5px; background:#6b4a2b; border-left:1px solid #111; border-right:1px solid #111; z-index:3; }
  .mt-cage { position:absolute; left:50%; width:var(--cw); height:var(--chh); margin-left:calc(var(--cw) * -.5); z-index:4;
    transition:transform .12s cubic-bezier(.6,0,1,1); }
  .mt-cage.up { transition:transform .45s cubic-bezier(.2,.8,.3,1); }
  .mt-bars { position:absolute; inset:0; border:6px solid #111; border-radius:16px 16px 4px 4px;
    background:repeating-linear-gradient(90deg, transparent 0 14px, #8d98a6 14px 19px, #111 19px 21px); }
  .mt-bars::before { content:""; position:absolute; left:-6px; right:-6px; top:-6px; height:18%; background:#c33; border:6px solid #111; border-radius:16px 16px 6px 6px; }
  .mt-bars::after { content:""; position:absolute; left:50%; top:-26px; width:30px; height:24px; margin-left:-15px; border:6px solid #111; border-bottom:0; border-radius:16px 16px 0 0; }
  .mt-btn { flex:none; width:clamp(96px, 28vw, 130px); height:clamp(96px, 28vw, 130px); border-radius:50%; font:inherit; font-size:3.4rem; line-height:1; color:#fff;
    background:radial-gradient(circle at 38% 32%, #ff8a8a 0 12%, #ff2e2e 28%, #c40000 80%); border:7px solid #111; box-shadow:0 10px 0 #111, inset 0 -8px 0 rgba(0,0,0,.25);
    cursor:pointer; touch-action:manipulation; -webkit-text-stroke:2px #111; paint-order:stroke fill; animation:mt-pulse 1s ease-in-out infinite; }
  .mt-btn:active, .mt-btn.press { transform:translateY(8px); box-shadow:0 2px 0 #111, inset 0 -4px 0 rgba(0,0,0,.25); animation:none; }
  .mt-btn:disabled { filter:grayscale(.6) brightness(.85); animation:none; cursor:default; }
  .mt-fx { position:absolute; inset:0; pointer-events:none; overflow:visible; z-index:6; }

  /* A mouse: --ms is its size. Facing right by default; .left flips the body (not the sign). */
  .mt-m { position:absolute; left:0; bottom:calc(28% - 4px); width:var(--ms); height:var(--ms); margin-left:calc(var(--ms) * -.5); z-index:2; will-change:transform; }
  .mt-body { position:absolute; inset:30% 0 0 0; }
  .mt-m.left .mt-body { transform:scaleX(-1); }
  .mt-m.walk .mt-body { animation:mt-scurry .14s ease-in-out infinite alternate; }
  .mt-m.nibble .mt-body { animation:mt-nibble .22s ease-in-out infinite alternate; }
  .mt-torso { position:absolute; left:10%; right:14%; top:28%; bottom:4%; background:var(--mc); border:4px solid #111; border-radius:55% 70% 40% 45% / 60% 70% 40% 40%; }
  .mt-head { position:absolute; right:-12%; top:0%; width:62%; height:72%; background:var(--mc); border:4px solid #111; border-radius:45% 60% 55% 50%; }
  .mt-ear { position:absolute; top:-40%; left:46%; width:54%; height:60%; transform:rotate(20deg); background:#ffb3c7; border:4px solid #111; border-radius:50%; box-shadow:inset 0 0 0 5px var(--mc); }
  .mt-eye { position:absolute; top:14%; width:30%; height:34%; background:#fff; border:3px solid #111; border-radius:50%; overflow:hidden; }
  .mt-eye::after { content:""; position:absolute; left:38%; top:30%; width:46%; height:46%; background:#111; border-radius:50%; animation:mt-roll 1.6s ease-in-out infinite alternate; }
  .mt-eye.a { left:30%; } .mt-eye.b { left:60%; top:8%; width:36%; height:40%; }
  .mt-eye.b::after { animation-delay:-.7s; }
  .mt-nose { position:absolute; right:-10%; top:44%; width:22%; height:20%; background:#ff5c8a; border:3px solid #111; border-radius:50%; }
  .mt-cheek { position:absolute; left:26%; top:56%; width:20%; height:14%; background:#ff8fb0; border-radius:50%; opacity:.8; }
  .mt-mouth { position:absolute; left:40%; top:58%; width:50%; height:34%; background:#7a1530; border:3px solid #111; border-top-width:4px; border-radius:10% 10% 60% 60%; overflow:hidden; }
  .mt-mouth::before { content:""; position:absolute; left:24%; top:0; width:48%; height:46%; background-color:#fff; border:2px solid #111; border-top:0; border-radius:0 0 3px 3px;
    background-image:linear-gradient(90deg, transparent 47%, #111 47% 53%, transparent 53%); }
  .mt-tail { position:absolute; left:-26%; top:52%; width:40%; height:30%; border:4px solid #111; border-color:#111 transparent transparent transparent; border-radius:50%; transform:rotate(-20deg); }
  .mt-feet { position:absolute; left:28%; right:30%; bottom:-6%; height:10%; border-left:8px solid #111; border-right:8px solid #111; }
  .mt-sign { position:absolute; left:50%; bottom:68%; transform:translateX(-50%); min-width:calc(var(--ms) * .7); height:calc(var(--ms) * .56); padding:0 6px;
    background:#fff; border:4px solid #111; border-radius:10px; display:flex; align-items:center; justify-content:center; color:#111;
    font-size:calc(var(--ms) * .4); line-height:1; white-space:nowrap; box-shadow:0 4px 0 rgba(0,0,0,.3); }
  .mt-sign::after { content:""; position:absolute; left:50%; top:100%; width:4px; height:calc(var(--ms) * .12); margin-left:-2px; background:#111; }
  .mt-sign.pic { font-size:calc(var(--ms) * .4); }
  .mt-sign.pic { height:auto; padding:3px 6px; } .mt-sign.pic .pic-img { width:1.75em; height:1.75em; } /* (pictures bigger: they were tiny on the signs) */
  .mt-m.caught.right .mt-eye::after { width:24%; height:24%; left:38%; top:38%; animation:none; }
  .mt-m.caught.right .mt-mouth { border-radius:50%; width:26%; left:52%; }
  /* Crying in the cage: googly eyes stay round, pupils droop to the bottom; a small sad frown (no open mouth) */
  .mt-m.caught.wrong .mt-eye::after { left:30%; top:52%; animation:none; }
  .mt-m.caught.wrong .mt-mouth { left:46%; width:34%; top:66%; height:14%; background:none; border:0; border-top:4px solid #111; border-radius:50% 50% 0 0; }
  .mt-m.caught.wrong .mt-mouth::before { display:none; }
  .mt-m.answer .mt-sign { box-shadow:0 0 0 5px #fff, 0 0 0 9px #00b86b; }
  .mt-tear { position:absolute; font-size:1.1rem; animation:mt-tear .6s ease-in infinite; }
  .mt-pop { position:absolute; transform:translate(-50%, -100%) rotate(-5deg); padding:3px 12px; background:#fff; border:4px solid #111; border-radius:99px;
    box-shadow:0 4px 0 #111; font-size:1.4rem; white-space:nowrap; animation:mt-in .25s cubic-bezier(.2,1.8,.4,1); }

  @keyframes mt-in { from { transform:scale(.5); opacity:0; } }
  @keyframes mt-pulse { 50% { transform:scale(1.05); } }
  @keyframes mt-scurry { from { transform:translateY(0) rotate(-3deg); } to { transform:translateY(-6%) rotate(3deg); } }
  @keyframes mt-nibble { from { transform:rotate(0); } to { transform:rotate(6deg) translateY(4%); } }
  @keyframes mt-roll { from { transform:translate(-40%,-25%); } to { transform:translate(10%,15%); } }
  @keyframes mt-tear { from { transform:translateY(0); opacity:1; } to { transform:translateY(150%); opacity:0; } }
  .mt-m.left.walk .mt-body { animation-name:mt-scurry-l; } .mt-m.left.nibble .mt-body { animation-name:mt-nibble-l; }
  @keyframes mt-scurry-l { from { transform:scaleX(-1) translateY(0) rotate(-3deg); } to { transform:scaleX(-1) translateY(-6%) rotate(3deg); } }
  @keyframes mt-nibble-l { from { transform:scaleX(-1) rotate(0); } to { transform:scaleX(-1) rotate(6deg) translateY(4%); } }
  @media (prefers-reduced-motion: reduce) {
    .mt-jail.on, .mt-card.next, .mt-card, .mt-btn, .mt-m .mt-body, .mt-tear, .mt-pop { animation:none !important; }
  }`;

  function injectCss() {
    if (document.getElementById("mt-css")) return;
    const style = document.createElement("style");
    style.id = "mt-css";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  registerMicrogame({
    id: "mouse-trap",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 24000,      // 3 mice (the bits after each catch don't count)
    hardBonusMs: 4000,    // the mice have to come round, however fast they run
    input: "tap",
    tutorial: true, // has a ctx.tutorial script

    start(ctx) {
      injectCss();
      const type = ctx.list.type;
      const speed = ctx.speed || 1;
      const nWrong = speed >= 1.5 ? 4 : 3;
      const pace = 0.6 + 0.4 * speed;
      const letterName = (it) => it.say || it.text.toUpperCase();
      const { tone, sweep, noise } = ctx.sfx;

      // ---------- Content ----------
      function makeRound(first) { // answerItem: the list item it's about (tutorial)
      const items = [first, ...ctx.items.filter((it) => it !== first)];
      let cardText, prompt, answer, signs, answerItem;
      if (type === "phonics") {
        const letter = items.find((it) => ctx.phonics.pics(it).length) || items[0];
        answerItem = letter;
        const set = ctx.phonics.set(letter, 1, nWrong);
        const right = set.right[0];
        cardText = letter.text.toUpperCase();
        prompt = letterName(letter);
        answer = TEXT.answer(letterName(letter), right.word);
        signs = [right, ...set.wrong].map((p) => ({ text: p.emoji, kind: "pic", right: p === right }));
      } else if (type === "cvc") {
        const pool = items.filter((it) => it.emoji);
        const target = pool[0];
        answerItem = target;
        const picks = [];
        for (const o of [...ctx.pickOptions(target, 12), ...ctx.shuffle(pool.slice())]) {
          if (picks.length >= nWrong) break;
          if (o !== target && o.emoji && o.emoji !== target.emoji && !picks.includes(o)) picks.push(o);
        }
        cardText = target.text;
        prompt = answer = target.say || target.text;
        signs = [target, ...picks].map((o) => ({ text: o.emoji, kind: "pic", right: o === target }));
      } else if (type === "hfw") {
        const target = items[0];
        answerItem = target;
        cardText = ctx.canSpeak ? TEXT.listen : target.text;
        prompt = answer = target.say || target.text;
        const others = ctx.pickOptions(target, nWrong + 2).filter((o) => o !== target).slice(0, nWrong);
        signs = [target, ...others].map((o) => ({ text: o.text, kind: "word", right: o === target }));
      } else {
        const target = items[0];
        answerItem = target;
        cardText = target.text;
        prompt = letterName(target);
        answer = target.word ? TEXT.answer(letterName(target), target.word) : prompt;
        const others = ctx.pickOptions(target, nWrong + 2).filter((o) => o !== target && o.text !== target.text).slice(0, nWrong);
        signs = [target, ...others].map((o) => ({ text: o.text, kind: "letter", right: o === target }));
      }
      return { cardText, prompt, answer, signs, answerItem };
      }
      // Every round is made now, so the two halves of Versus get the same ones.
      const rounds = ctx.choiceSteps(ROUNDS, 2).map((s) => makeRound(s.target));
      let round = 0, misses = 0;
      let { cardText, prompt, answer, signs } = rounds[0];

      // ---------- DOM ----------
      const wrap = document.createElement("div");
      wrap.className = "mt";
      const card = document.createElement("button");
      card.className = "mt-card";
      card.setAttribute("aria-label", TEXT.cardLabel);
      function showCard() {
        card.innerHTML = '<span class="ct"></span>';
        card.firstChild.textContent = cardText;
        if (ctx.canSpeak && cardText !== TEXT.listen) card.insertAdjacentHTML("beforeend", '<span class="spk">🔊</span>');
      }
      showCard();
      const top = document.createElement("div");
      top.className = "mt-top";
      const pips = document.createElement("div");
      pips.className = "mt-pips";
      pips.innerHTML = '<div class="mt-jail"></div>'.repeat(ROUNDS) + '<div class="mt-miss"></div>'.repeat(MISSES);
      top.append(card, pips);
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); replay(); });
      card.addEventListener("click", (e) => { if (e.detail === 0) replay(); });
      const scene = document.createElement("div");
      scene.className = "mt-scene";
      scene.innerHTML = KITCHEN + '<div class="mt-floor"></div><div class="mt-hole l"></div><div class="mt-hole r"></div><div class="mt-cheese">🧀</div>' +
        '<div class="mt-rope"></div><div class="mt-cage"><div class="mt-bars"></div></div><div class="mt-fx"></div>';
      const cage = scene.querySelector(".mt-cage");
      const rope = scene.querySelector(".mt-rope");
      const fx = scene.querySelector(".mt-fx");
      const btn = document.createElement("button");
      btn.className = "mt-btn";
      btn.textContent = "🪤";
      btn.setAttribute("aria-label", TEXT.buttonLabel);
      btn.addEventListener("pointerdown", (e) => { e.preventDefault(); snap(); });
      btn.addEventListener("click", (e) => { if (e.detail === 0) snap(); });
      scene.addEventListener("pointerdown", (e) => { e.preventDefault(); snap(); }); // tapping the trap works too
      wrap.append(top, scene, btn);
      ctx.root.appendChild(wrap);

      // ---------- Layout ----------
      let W = 0, H = 0, ms = 60, cw = 100, chh = 90, floorY = 0, cageUpY = 0, cageDownY = 0;
      function layout() {
        W = scene.clientWidth; H = scene.clientHeight;
        floorY = H * 0.72;
        // Mice as big as fit: the raised cage has to clear a mouse and its sign (about 1.4 mouse heights).
        ms = Math.max(40, Math.min(W * 0.25, H * 0.28, (floorY - 8) / (1.3 + 1.4)));
        cw = ms * 1.9; chh = ms * 1.3;
        scene.style.setProperty("--ms", `${ms}px`);
        scene.style.setProperty("--cw", `${cw}px`);
        scene.style.setProperty("--chh", `${chh}px`);
        cageDownY = floorY - chh + 4;
        cageUpY = Math.max(4, cageDownY - ms * 1.4);  // high enough for a mouse and its sign to pass under
        cage.style.top = "0px";
        if (!cageDown) cage.style.transform = `translateY(${cageUpY}px)`;
        rope.style.height = `${Math.max(0, (cageDown ? cageDownY : cageUpY) - 20)}px`;
        mice.forEach((m) => { if (m.kind === "word") m.signEl.style.fontSize = `${Math.min(ms * 0.36, (ms * 1.6) / (m.sign.text.length * 0.62))}px`; });
      }

      // ---------- Mice ----------
      // Each mouse: enters from one side, nibbles at the cheese (centre), leaves by the other side.
      const walkS = 1.0 / pace, nibbleS = 1.4 / pace;
      const mice = [];
      function makeMouse(sign) {
        const el = document.createElement("div");
        el.className = "mt-m walk";
        el.style.setProperty("--mc", ctx.pick(MOUSE_TINTS));
        el.innerHTML = '<div class="mt-body"><div class="mt-tail"></div><div class="mt-torso"></div><div class="mt-feet"></div>' +
          '<div class="mt-head"><div class="mt-ear"></div><div class="mt-cheek"></div><div class="mt-mouth"></div><div class="mt-eye a"></div><div class="mt-eye b"></div><div class="mt-nose"></div></div></div><div class="mt-sign"></div>';
        const s = el.querySelector(".mt-sign");
        s.textContent = sign.text;
        if (sign.kind === "pic") s.classList.add("pic");
        scene.insertBefore(el, cage);
        const fromLeft = Math.random() < 0.5;
        if (!fromLeft) el.classList.add("left");
        const m = { el, signEl: s, sign, kind: sign.kind, fromLeft, t0: performance.now(), x: 0, phase: "walk", caught: false };
        if (sign.kind === "word") s.style.fontSize = `${Math.min(ms * 0.36, (ms * 1.6) / (sign.text.length * 0.62))}px`;
        mice.push(m);
        squeak();
        return m;
      }
      // The order: the target is never first, and the list reshuffles when it runs out.
      // The first time round it comes 2nd or 3rd, later 1st or 2nd (3 rounds: nobody wants to wait long).
      // (Made now, not as the mice come, so the two halves of Versus get them in the same order.)
      const order = (q, k, n) => {
        const wrong = ctx.shuffle(q.signs.filter((s) => !s.right)), at = (!k && !n ? 1 : 0) + (Math.random() < 0.5 ? 0 : 1);
        return [...wrong.slice(0, at), q.signs.find((s) => s.right), ...wrong.slice(at)];
      };
      const orders = rounds.map((q, k) => [0, 1, 2, 3, 4, 5].map((n) => order(q, k, n)));
      let queue = [];
      function nextSign() {
        if (!queue.length) queue = orders[round].shift() || order(rounds[round], round, 1);
        return queue.shift();
      }
      const edge = () => -ms * 0.8, far = () => W + ms * 0.8;
      function mousePos(m, now) {
        const t = (now - m.t0) / 1000;
        const a = m.fromLeft ? edge() : far(), b = m.fromLeft ? far() : edge(), c = W / 2;
        if (t < walkS) return { x: a + (c - a) * (t / walkS), phase: "walk" };
        if (t < walkS + nibbleS) return { x: c, phase: "nibble" };
        const k = (t - walkS - nibbleS) / walkS;
        return { x: c + (b - c) * Math.min(1, k), phase: k >= 1 ? "gone" : "walk" };
      }

      // ---------- Loop ----------
      let done = false, busy = false, cageDown = false, busyUntil = 0, nextSpawn = performance.now() + 250;
      layout();
      function frame(now) {
        if (!done && !busy && now >= nextSpawn) {
          makeMouse(nextSign());
          nextSpawn = now + (walkS + nibbleS) * 1000; // the next one comes in as this one leaves
        }
        for (const m of mice) {
          if (m.caught || m.phase === "gone") continue;
          const p = mousePos(m, now);
          m.x = p.x;
          if (p.phase !== m.phase) {
            m.phase = p.phase;
            m.el.classList.toggle("walk", p.phase === "walk");
            m.el.classList.toggle("nibble", p.phase === "nibble");
            if (p.phase === "nibble") tone(1500, 0.04, "square", 0.04);
            if (p.phase === "gone") m.el.remove();
          }
          m.el.style.transform = `translateX(${m.x.toFixed(1)}px)`;
        }
        if (!done) ctx.raf(frame);
      }
      ctx.raf(frame);
      const ro = new ResizeObserver(layout);
      ro.observe(scene);

      // ---------- The trap ----------
      function snap() {
        if (done || busy || ctx.ended || cageDown || performance.now() < busyUntil) return;
        cageDown = true;
        btn.classList.add("press");
        cage.classList.remove("up");
        cage.style.transform = `translateY(${cageDownY}px)`;
        rope.style.height = `${Math.max(0, cageDownY - 20)}px`;
        noise(0.08, "lowpass", 2000, 400, 0.6, 0.1); // SLAM
        tone(110, 0.12, "square", 0.15, 0.1);
        // Who's under it? Any mouse whose middle is inside the cage.
        const under = mice.filter((m) => !m.caught && m.phase !== "gone" && Math.abs(m.x - W / 2) < cw * 0.42)
          .sort((a, b) => Math.abs(a.x - W / 2) - Math.abs(b.x - W / 2))[0];
        ctx.later(() => {
          if (under) caught(under);
          else empty();
        }, 120);
      }

      function popText(text, x, y) {
        const p = document.createElement("div");
        p.className = "mt-pop";
        p.textContent = text;
        p.style.left = `${x}px`; p.style.top = `${y}px`;
        fx.appendChild(p);
        return p;
      }

      function caught(m) {
        busy = true;
        ctx.pauseTimer(8000); // the clock stops until the next mouse can come
        m.caught = true;
        m.x = W / 2;
        m.el.style.transform = `translateX(${m.x}px)`;
        m.el.classList.remove("walk", "nibble");
        m.el.classList.add("caught");
        btn.disabled = true;
        // Everyone else scatters.
        mice.forEach((o) => { if (o !== m && o.phase !== "gone") { o.el.classList.add("walk"); o.el.style.transition = "transform .5s ease-in"; o.el.style.transform = `translateX(${o.x < W / 2 ? edge() : far()}px)`; o.phase = "gone"; ctx.later(() => o.el.remove(), 520); } });
        if (m.sign.right) {
          m.el.classList.add("right");
          const k = round, last = k === ROUNDS - 1;
          if (last) { done = true; ctx.win(); }
          // It goes into its little cage by the card.
          ctx.later(() => {
            const j = pips.querySelectorAll(".mt-jail")[k];
            j.style.setProperty("--mc", m.el.style.getPropertyValue("--mc"));
            j.appendChild(m.el.querySelector(".mt-body").cloneNode(true));
            j.classList.add("on");
            tone(700, 0.06, "square", 0.08); tone(1050, 0.08, "square", 0.08, 0.07);
          }, last ? 350 : 800);
          if (!last) ctx.later(() => { m.el.remove(); nextRound(); }, 1300);
          popText("GOTCHA!", W / 2, cageDownY - 14);
          [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.1, "triangle", 0.12, i * 0.07));
          ctx.confetti(fx, W / 2, cageDownY + chh * 0.4);
          ctx.say(answer);
        } else {
          m.el.classList.add("wrong");
          const pip = pips.querySelectorAll(".mt-miss")[misses++];
          pip.classList.add("on");
          pip.textContent = "✕";
          if (misses >= MISSES) { done = true; ctx.lose(); }
          [0.1, 0.4].forEach((d) => sweep(900, 600, 0.25, "sine", 0.08, d)); // sad squeaks
          ["💧", "💧"].forEach((s, i) => {
            const t = document.createElement("div");
            t.className = "mt-tear";
            t.textContent = s;
            t.style.left = `${W / 2 + (i ? ms * 0.25 : -ms * 0.05)}px`;
            t.style.top = `${floorY - ms * 0.55}px`;
            t.style.animationDelay = `${i * 0.3}s`;
            fx.appendChild(t);
          });
          if (done) { ctx.later(() => { showRight(); ctx.say(answer); }, 500); return; }
          // One more chance: the cage opens and it runs off crying.
          ctx.later(() => {
            fx.textContent = "";
            openCage();
            m.el.classList.add("walk");
            m.el.style.transition = "transform .6s ease-in";
            m.el.style.transform = `translateX(${m.fromLeft ? far() : edge()}px)`;
            sweep(1400, 700, 0.5, "sine", 0.06);
            ctx.later(() => { m.el.remove(); m.phase = "gone"; }, 620);
            again();
          }, 1000);
        }
      }

      function again() {
        queue = [];
        ctx.say(prompt);
        nextSpawn = performance.now() + 500;
        busy = false;
        btn.disabled = false;
        ctx.pauseTimer(0);
      }
      function nextRound() {
        if (done) return;
        round++;
        ({ cardText, prompt, answer, signs } = rounds[round]);
        fx.textContent = "";
        openCage();
        showCard();
        card.classList.remove("next");
        void card.offsetWidth;
        card.classList.add("next");
        again();
      }
      function openCage() {
        cageDown = false;
        btn.classList.remove("press");
        cage.classList.add("up");
        cage.style.transform = `translateY(${cageUpY}px)`;
        rope.style.height = `${Math.max(0, cageUpY - 20)}px`;
        sweep(200, 500, 0.3, "sine", 0.06);
      }

      function empty() {
        // Nothing caught: a "clunk", then the cage lifts back up.
        sweep(300, 200, 0.15, "triangle", 0.1);
        busyUntil = performance.now() + 750;
        ctx.later(() => {
          if (!done) openCage();
        }, 450);
      }

      // The right mouse pops out of its hole with its sign glowing, so the answer is seen.
      function showRight() {
        const r = signs.find((s) => s.right);
        const m = makeMouse(r);
        m.el.classList.add("answer");
        m.el.classList.remove("walk");
        m.x = m.fromLeft ? ms * 0.8 : W - ms * 0.8;
        m.caught = true; // freeze it there
        m.el.style.transform = `translateX(${m.x}px)`;
      }

      const squeak = () => { tone(2200 + Math.random() * 600, 0.04, "sine", 0.05); tone(2600 + Math.random() * 600, 0.05, "sine", 0.05, 0.06); };

      function replay() { if (!done) ctx.say(prompt); }

      ctx.onTimeout(() => {
        done = true;
        btn.disabled = true;
        mice.forEach((m) => { if (!m.caught && m.phase !== "gone") m.el.classList.remove("walk", "nibble"); });
        const live = mice.find((m) => !m.caught && m.phase !== "gone" && m.sign.right);
        if (live) live.el.classList.add("answer");
        else showRight();
        ctx.say(answer);
      });

      function onKey(e) {
        if (e.key === " " || e.key === "Enter") { e.preventDefault(); snap(); }
      }
      document.addEventListener("keydown", onKey);

      ctx.say(prompt);
      // Show the target big in the middle for a moment before play starts (ctx.reveal).
      nextSpawn = performance.now() + 250 + ctx.reveal(card); // the first mouse waits for it


      // Tutorial: point at the card, wait by the button, and press it when the right mouse is under the cage.
      ctx.tutorial(rounds.map((q) => q.answerItem), async (f) => {
        await f.point(card);
        await f.move(btn, 500);
        const under = () => !busy && !cageDown && mice.find((m) => !m.caught && m.phase !== "gone" && m.sign.right && Math.abs(m.x - W / 2) < cw * 0.12);
        for (let k = 0; k < ROUNDS && !done; k++) {
          for (let n = 0; n < 3 && round === k && !done; n++) {
            if (!(await f.until(under, 12000))) break;
            await f.tapNow(btn);
            await f.until(() => round > k || done, 1800);
          }
          await f.step();
        }
      });

      return function cleanup() {
        done = true;
        ro.disconnect();
        document.removeEventListener("keydown", onKey);
      };
    },
  });
})();
