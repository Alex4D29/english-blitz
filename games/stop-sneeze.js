// STOP THE SNEEZE — a monster is about to sneeze ("Ah… ah… AH…"). It wears a sign with what it needs,
// and tissues at the bottom carry answers. Drag the right tissue onto its nose (or just tap it) to
// block the sneeze: the tissue covers the nose, a muffled "choo", phew. A wrong tissue, or running out
// of time, and it's ACHOO! all over the screen (green spray, shake), then the right tissue glows.
//
// Letter list: the sign is a capital (A) and the tissues are lowercase (a, e, o), look-alikes first.
// I and l are never together. Phonics: the sign is a letter, the tissues carry pictures, one starts
// with it ("A for apple"). CVC: the sign shows the picture (when there is one) and the word with its
// vowel missing (c _ t), the voice says "cat", and the tissues carry vowels. HFW: the sign is 🔊, the
// voice says the word, the tissues carry words.
// Each sneeze builds over whatever time is left (stages at 35%, 60%, 82%), so it lands when time runs out.
// Three sneezes (2026-12-27: one was over in a moment), each one bigger, with a new sign each time. One wrong
// tissue is allowed: ACHOO!, the classmates get slimed, that tissue is gone, and it builds up again. The second
// loses. The clock stops while you can't drag. It all happens in a classroom.
// Faster speeds: 4 tissues from 1.5×.
(function () {
  const TEXT = {
    name: { en: "Stop the Sneeze" },
    icon: "🤧",
    howTo: (list) => {
      const what = {
        letter: ["🔠", "The monster has a big letter, like \"A\". It needs the small letter: a!"],
        phonics: ["🔤", "The monster has a letter, like \"A\". It needs a picture that starts with it: apple!"],
        cvc: ["📝", "The monster's word is missing a letter, like \"c _ t\". Listen: \"cat\". Which letter is missing?"],
        hfw: ["👂", "Listen to the word the monster needs, like \"the\"."],
      }[list.type] || ["👀", "Look at the monster's sign."];
      return { en: {
        steps: [
          ["🤧", "Oh no! The monster is going to sneeze!"],
          what,
          ["🧻", "Drag the right tissue to its nose (or tap it) to stop the sneeze! Stop 3 sneezes to win."],
        ],
        tips: [
          "Tap the monster to hear it again.",
          "A wrong tissue and… ACHOO! Two of those and you lose. Too slow, and it sneezes too.",
          "When the game speeds up, there are more tissues.",
        ],
      } };
    },
    instruction: { en: "STOP THE\nSNEEZE!" },
    listen: "🔊",
    ah: ["Ah…", "Ah… ah…", "AH… AH…"],
    achoo: ["ACHOO!", "ACHOOO!", "ACHOOOO!"],
    choo: ["choo…", "CHOO!", "CHOOOO!"],
    phew: "😌",
    answer: (letter, word) => `${letter} for ${word}`,
    monsterLabel: "Hear it again",
    tissueLabel: (s) => `Tissue ${s}`,
  };

  const MONSTER_COLORS = ["#ff8a00", "#8a2be2", "#00b86b", "#1e6bff", "#ff2e88"];
  const TISSUE_INK = ["#e8173c", "#1e6bff", "#00a35a", "#8a2be2"];
  const SNOT = "#9be22d";
  const ROUNDS = 3, MISSES = 2;
  // No letters on the blackboard: they'd look like a clue.
  const ROOM = '<svg class="sn-room" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="1000" height="600" fill="#ffe9b8"/>' +
    '<path d="M0 60 H1000" stroke="#f7d58c" stroke-width="22"/><g stroke="#111" stroke-width="6" stroke-linejoin="round"><rect x="215" y="70" width="570" height="270" rx="8" fill="#b9793f"/><rect x="235" y="90" width="530" height="230" fill="#2f7d5b"/>' +
    '<rect x="40" y="90" width="130" height="150" fill="#a8e4ff"/><path d="M105 90 V240 M40 165 H170" fill="none"/><circle cx="900" cy="135" r="50" fill="#fff"/><path d="M900 135 V102 M900 135 L922 147" fill="none" stroke-linecap="round"/></g>' +
    '<g fill="none" stroke="#e8fff4" stroke-width="5" stroke-linecap="round" opacity=".85"><circle cx="300" cy="150" r="24"/><path d="M300 112 v-10 M300 188 v10 M262 150 h-10 M338 150 h10 M273 123 l-7 -7 M327 177 l7 7 M327 123 l7 -7 M273 177 l-7 7"/>' +
    '<path d="M670 290 v-50 l35 -28 l35 28 v50 Z M695 290 v-26 h20 v26 M262 290 q14 -34 28 0 q14 -34 28 0"/></g>' +
    '<g stroke="#111" stroke-width="5"><rect x="840" y="250" width="120" height="12" fill="#b9793f"/><rect x="852" y="205" width="16" height="45" fill="#e8173c"/><rect x="870" y="196" width="18" height="54" fill="#1e6bff"/><rect x="890" y="210" width="15" height="40" fill="#ffd400"/></g>' +
    '<rect y="430" width="1000" height="170" fill="#d99a5b"/><path d="M0 430 H1000" stroke="#111" stroke-width="6"/><path d="M0 485 H1000 M0 545 H1000" stroke="#b97a3e" stroke-width="4"/></svg>';
  const KID = '<div class="in"><div class="hair"></div><div class="face"><i class="e l"></i><i class="e r"></i><b></b></div></div><div class="desk"></div>';
  const VOWELS = ["a", "e", "i", "o", "u"];

  const CSS = `
  .sn { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; overflow:hidden; }
  .sn { border:5px solid #111; border-radius:18px; box-sizing:border-box; }
  .sn-room { position:absolute; inset:0; width:100%; height:100%; }
  .sn-pips { position:absolute; left:10px; top:10px; z-index:6; display:flex; flex-direction:column; gap:5px; }
  .sn-pips div { display:flex; gap:5px; }
  .sn-pip { width:32px; height:32px; box-sizing:border-box; border:3px dashed rgba(0,0,0,.45); border-radius:50%; background:rgba(255,255,255,.6); display:flex; align-items:center; justify-content:center; font-size:18px; line-height:1; color:#fff; }
  .sn-pip.on { background:#ffe14d; border:3px solid #111; } .sn-pip.miss { background:#e8173c; border:3px solid #111; }
  /* the classmates: more worried with every sneeze */
  .sn-kid { --k:min(17cqw, 27cqh); position:absolute; bottom:1%; width:var(--k); height:calc(var(--k) * 1.15); font-size:var(--k); }
  .sn-kid.k0 { left:3cqw; --kc:#ffb14d; --hc:#5a2d1a; } .sn-kid.k1 { right:3cqw; --kc:#8fd6ff; --hc:#e8173c; }
  .sn-kid.k2 { left:20cqw; --kc:#ff9fce; --hc:#222; } .sn-kid.k3 { right:20cqw; --kc:#b8ef7a; --hc:#8a2be2; }
  @container (max-aspect-ratio: 13/10) { .sn-kid.k2, .sn-kid.k3 { display:none; } }
  .sn-kid .in { position:absolute; inset:0 0 .25em; transform-origin:50% 100%; transition:transform .3s, translate .3s; animation:sn-kid 1.3s ease-in-out infinite alternate; }
  .sn-kid .face { position:absolute; left:.12em; top:.12em; width:.76em; height:.76em; border-radius:46%; background:var(--kc); border:.045em solid #111; box-sizing:border-box; transition:background .2s; }
  .sn-kid .hair { position:absolute; left:.18em; top:0; width:.64em; height:.34em; border-radius:60% 60% 20% 20%; background:var(--hc); border:.045em solid #111; box-sizing:border-box; }
  .sn-kid .e { position:absolute; top:22%; width:32%; height:32%; border-radius:50%; background:#fff; border:.035em solid #111; box-sizing:border-box; }
  .sn-kid .e.l { left:14%; } .sn-kid .e.r { right:14%; }
  .sn-kid .e::after { content:""; position:absolute; left:32%; top:32%; width:38%; height:38%; border-radius:50%; background:#111; }
  .sn-kid b { position:absolute; left:38%; top:64%; width:24%; height:10%; background:#3a0010; border-radius:99px; transition:all .2s; }
  .sn-kid .desk { position:absolute; left:-.04em; right:-.04em; bottom:0; height:.42em; background:#9a5a28; border:.045em solid #111; border-radius:.06em; box-sizing:border-box; }
  .sn-stage.w1 .sn-kid b, .sn-stage.w2 .sn-kid b { height:20%; top:60%; }
  .sn-stage.w1 .sn-kid .in { translate:0 8%; } .sn-stage.w2 .sn-kid .in { translate:0 22%; animation-duration:.16s; }
  .sn-stage.slimed .sn-kid .face { background:${SNOT}; } .sn-stage.slimed .sn-kid .in { translate:0 0; animation:none; transform:rotate(-14deg); }
  .sn-stage.slimed .sn-kid.k1 .in, .sn-stage.slimed .sn-kid.k3 .in { transform:rotate(14deg); }
  .sn-stage.yay .sn-kid .in { translate:0 0; animation:sn-yay .3s ease-in-out infinite alternate; } .sn-stage.yay .sn-kid b { height:20%; border-radius:0 0 99px 99px; }
  @keyframes sn-kid { from { transform:rotate(-4deg); } to { transform:rotate(4deg); } }
  @keyframes sn-yay { to { transform:translateY(-22%); } }
  .sn-mon.boom { animation:sn-boom .75s cubic-bezier(.3,.6,.4,1); }
  @keyframes sn-boom { 20% { transform:scale(1.18, .78); } 55% { transform:translateY(-24%) rotate(9deg) scale(.94, 1.12); } 85% { transform:scale(1.1, .9); } }
  .sn-sign.swap { animation:sn-sign .4s cubic-bezier(.2,1.8,.4,1); }
  @keyframes sn-sign { from { transform:translateX(-50%) rotate(-3deg) scale(.2); } }
  .sn-tissue.in { animation:sn-in .35s cubic-bezier(.2,1.6,.4,1) both; }
  @keyframes sn-in { from { translate:0 130%; } }
  .sn.shake { animation:sn-shake .4s linear; }
  .sn-stage { position:relative; flex:1; min-height:0; width:100%; display:flex; align-items:center; justify-content:center; container-type:size; }
  .sn-mon { --S:min(72vw, 40vh); position:relative; width:var(--S); height:calc(var(--S) * 1.05); font-size:var(--S); cursor:pointer;
    touch-action:manipulation; transform-origin:50% 90%; transition:transform .5s ease-out; }
  @supports (width:1cqw) { .sn-mon { --S:min(74cqw, 80cqh); } }
  .sn-head { position:absolute; left:.07em; top:.04em; width:.86em; height:.86em; border-radius:50% 50% 46% 46%; background:var(--mc);
    border:.028em solid #111; box-shadow:inset -.06em -.05em 0 rgba(0,0,0,.18), 0 .03em 0 #111; }
  .sn-ear { position:absolute; top:.02em; width:.2em; height:.24em; background:var(--mc); border:.028em solid #111; border-radius:50% 50% 30% 30%; }
  .sn-ear.l { left:.1em; transform:rotate(-24deg); } .sn-ear.r { right:.1em; transform:rotate(24deg); }
  .sn-eye { position:absolute; top:.22em; width:.17em; height:.17em; border-radius:50%; background:#fff; border:.02em solid #111; overflow:hidden; transition:height .2s, top .2s; }
  .sn-eye::after { content:""; position:absolute; left:30%; top:30%; width:44%; height:44%; border-radius:50%; background:#111; }
  .sn-eye.l { left:.24em; } .sn-eye.r { right:.24em; }
  .sn-nose { position:absolute; left:50%; top:.33em; width:.3em; height:.25em; margin-left:-.15em; border-radius:50% 50% 46% 46%; background:#ff5c6c;
    border:.022em solid #111; box-shadow:inset -.04em -.03em 0 rgba(0,0,0,.2); z-index:2; }
  .sn-nose::before { content:""; position:absolute; left:20%; top:16%; width:26%; height:22%; border-radius:50%; background:rgba(255,255,255,.7); }
  .sn-nose::after { content:""; position:absolute; left:24%; right:24%; bottom:14%; height:16%;   /* nostrils */
    background:radial-gradient(circle at 20% 50%, #7a1020 0 28%, transparent 30%), radial-gradient(circle at 80% 50%, #7a1020 0 28%, transparent 30%); }
  .sn-snot { position:absolute; left:.44em; top:.53em; width:.14em; height:.14em; border-radius:50%; z-index:3; transform-origin:25% 0; transform:scale(0);
    background:radial-gradient(circle at 34% 34%, rgba(255,255,255,.95) 0 14%, rgba(196,245,92,.78) 16%); border:.012em solid #4c7a00; pointer-events:none; }
  .sn-mouth { position:absolute; left:50%; top:.64em; width:.2em; height:.07em; margin-left:-.1em; background:#3a0010; border:.018em solid #111;
    border-radius:0 0 .1em .1em; transition:all .25s; }
  .sn-sign { position:absolute; left:50%; bottom:0; min-width:.5em; height:.3em; transform:translateX(-50%) rotate(-3deg); padding:0 .05em;
    background:#fff; border:.025em solid #111; border-radius:.05em; box-shadow:0 .025em 0 #111; display:flex; align-items:center; justify-content:center;
    gap:.03em; color:#111; font-size:1em; line-height:1; white-space:nowrap; z-index:3; }
  .sn-sign .big { font-size:.24em; }
  .sn-sign .pic { font-size:.17em; }
  .sn-sign .word { font-size:.14em; letter-spacing:.04em; }
  .sn-sign .blank { display:inline-block; min-width:.7em; border-bottom:.12em solid #111; color:#00a35a; text-align:center; }
  .sn-bubble { position:absolute; left:-.06em; top:-.1em; padding:.25em .5em; background:#fff; border:4px solid #111; border-radius:.6em;
    box-shadow:0 4px 0 #111; font-size:.075em; line-height:1.1; white-space:nowrap; color:#111; transform:rotate(-6deg); display:none; z-index:4; }
  .sn-bubble.show { display:block; animation:sn-pop .25s cubic-bezier(.2,1.8,.4,1); }
  .sn-bubble.big { font-size:.17em; padding:.1em .3em; left:50%; top:-.14em; transform:translateX(-50%) rotate(-6deg); color:${SNOT}; -webkit-text-stroke:2px #111; paint-order:stroke fill; }

  .sn-mon.ah1 .sn-nose { animation:sn-twitch .5s ease-in-out infinite; }
  .sn-mon.ah2 { transform:rotate(-5deg); }
  .sn-mon.ah2 .sn-nose { animation:sn-twitch .3s ease-in-out infinite; }
  .sn-mon.ah2 .sn-eye { height:.1em; top:.25em; }
  .sn-mon.ah2 .sn-mouth { height:.11em; border-radius:50%; }
  .sn-mon.ah3 { transform:rotate(-10deg) translateY(-2%); }
  .sn-mon.ah3 .sn-nose { animation:sn-twitch .16s ease-in-out infinite; }
  .sn-mon.ah3 .sn-eye { height:.04em; top:.28em; }
  .sn-mon.ah3 .sn-mouth { height:.15em; width:.16em; margin-left:-.08em; border-radius:50%; }
  .sn-mon.achoo { transform:rotate(8deg) scale(1.08); transition:transform .12s ease-in; }
  .sn-mon.achoo .sn-eye { height:.03em; top:.28em; }
  .sn-mon.achoo .sn-mouth { height:.18em; width:.26em; margin-left:-.13em; border-radius:40% 40% 50% 50%; }
  .sn-mon.covered { transform:scale(.96, 1.04); transition:transform .15s; }
  .sn-mon.happy { transform:none; }
  .sn-mon.happy .sn-eye { height:.06em; top:.27em; border-radius:.1em .1em 0 0; }
  .sn-mon.happy .sn-eye::after { display:none; }
  .sn-mon.happy .sn-mouth { height:.06em; border-radius:0 0 .12em .12em; }

  .sn-tray { flex:none; position:relative; z-index:5; display:flex; gap:12px; justify-content:center; width:100%; padding:6px 12px 14px; }
  .sn-tissue { --t:min(calc((100vw - 60px) / var(--n)), 112px); position:relative; width:var(--t); height:calc(var(--t) * .95); padding:0; margin:0;
    border:0; background:none; font:inherit; color:var(--ink); cursor:grab; touch-action:none; will-change:transform; z-index:1; }
  .sn-tray.wide { gap:8px; padding-left:8px; padding-right:8px; }
  .sn-tissue.wide { --t:min(calc((100vw - 16px - (var(--n) - 1) * 8px) / var(--n)), 160px); height:calc(var(--t) * .78); }
  .sn-tissue.wide .sn-paper::before { width:26%; margin-left:-13%; }
  .sn-tissue.wide .sn-ttxt { inset:20% 6% 6% 6%; }
  .sn-tissue.drag { z-index:10; cursor:grabbing; }
  .sn-tissue.fly { transition:transform .28s cubic-bezier(.3,.7,.4,1); z-index:10; }
  .sn-tissue.back { transition:transform .25s cubic-bezier(.2,1.4,.4,1); }
  .sn-paper { position:absolute; inset:12% 0 0 0; background:#fff; border:5px solid #111; border-radius:10px 10px 14px 14px;
    box-shadow:0 6px 0 #111, inset 0 -8px 0 #e3f1ff; }
  .sn-paper::before { content:""; position:absolute; left:50%; top:-24%; width:36%; height:36%; margin-left:-18%; background:#fff;
    border:5px solid #111; border-bottom:0; border-radius:50% 50% 0 0 / 80% 80% 0 0; }
  .sn-ttxt { position:absolute; inset:16% 4% 4% 4%; display:flex; align-items:center; justify-content:center; font-size:calc(var(--t) * .52);
    line-height:1; white-space:nowrap; }
  .sn-ttxt.pic { font-size:calc(var(--t) * .46); }
  .sn-tissue.right .sn-paper { background:#d6ffe2; box-shadow:0 0 0 6px #00b86b, 0 6px 0 #111; }
  .sn-tissue.right { animation:sn-wiggle .4s ease-in-out 3; }
  .sn-tissue.dim { opacity:.4; }
  .sn-tissue.blown { transition:transform .6s ease-in, opacity .6s; opacity:0; }

  .sn-fx { position:absolute; inset:0; pointer-events:none; z-index:20; overflow:hidden; }
  .sn-drop { position:absolute; border-radius:50% 50% 50% 50% / 60% 60% 40% 40%; background:${SNOT}; border:4px solid #111; }
  .sn-puff { position:absolute; font-size:1.8rem; transform:translate(-50%, -50%); animation:sn-puff .6s ease-out forwards; }

  @keyframes sn-shake { 10%, 50%, 90% { transform:translate(-6px, 3px); } 30%, 70% { transform:translate(6px, -3px); } }
  @keyframes sn-twitch { 50% { transform:scale(1.15, .9) translateY(4%); } }
  @keyframes sn-pop { from { transform:scale(.3); } }
  @keyframes sn-wiggle { 25% { transform:rotate(-7deg) scale(1.06); } 75% { transform:rotate(7deg) scale(1.06); } }
  @keyframes sn-puff { to { transform:translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(1.4); opacity:0; } }
  @media (prefers-reduced-motion: reduce) {
    .sn-kid .in, .sn-mon.boom, .sn-sign.swap, .sn-tissue.in, .sn.shake, .sn-mon .sn-nose, .sn-tissue.right, .sn-bubble.show, .sn-puff { animation:none !important; }
  }`;

  function injectCss() {
    if (document.getElementById("sn-css")) return;
    const style = document.createElement("style");
    style.id = "sn-css";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  registerMicrogame({
    id: "stop-sneeze",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 18000,      // 3 sneezes (the bits where you can't drag don't count)
    input: "drag",
    tutorial: true, // has a ctx.tutorial script

    start(ctx) {
      injectCss();
      const type = ctx.list.type;
      const speed = ctx.speed || 1;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const n = speed >= 1.5 ? 4 : 3;
      const letterName = (it) => it.say || it.text.toUpperCase();
      const { sweep, noise, tone } = ctx.sfx;

      // ---------- Content ----------
      // sign: HTML for the monster's sign. tissues: [{ text, kind, right }]. fill: the CVC blank's letter.
      const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
      // answerItem: the list item it's about (tutorial).
      function makeRound(first, k) {
      const items = [first, ...ctx.items.filter((it) => it !== first)];
      let sign, prompt, answer, tissues, fill = null, answerItem = null;
      if (type === "phonics") {
        const letter = items.find((it) => ctx.phonics.pics(it).length) || items[0];
        answerItem = letter;
        const set = ctx.phonics.set(letter, 1, n - 1);
        const right = set.right[0];
        sign = `<span class="big">${esc(letter.text.toUpperCase())}</span>`;
        prompt = letterName(letter);
        answer = TEXT.answer(letterName(letter), right.word);
        tissues = [right, ...set.wrong].map((p) => ({ text: p.emoji, kind: "pic", right: p === right }));
      } else if (type === "cvc" && ctx.list.sounds) {
        // SOUNDS: the special sound is the blank (sh_ip → sh; magic e: c_ke → a), from the shared gap picker.
        const st = gaps[k];
        answerItem = st.target;
        fill = st.answer;
        const before = esc(st.cells.slice(0, st.gap).join("")), after = esc(st.cells.slice(st.gap + 1).join(""));
        sign = (st.pic ? `<span class="pic">${esc(st.pic)}</span>` : "") +
          `<span class="word">${before}<span class="blank">&nbsp;</span>${after}</span>`;
        prompt = answer = st.say;
        tissues = st.options.map((v) => ({ text: v, kind: "letter", right: v === fill }));
      } else if (type === "cvc") {
        const pool = items.filter((it) => /[aeiou]/.test(it.text));
        const target = pool.find((it) => it.emoji) || pool[0] || items[0];
        answerItem = target;
        const vi = target.text.search(/[aeiou]/);
        fill = target.text[vi];
        const before = esc(target.text.slice(0, vi)), after = esc(target.text.slice(vi + 1));
        sign = (target.emoji ? `<span class="pic">${esc(target.emoji)}</span>` : "") +
          `<span class="word">${before}<span class="blank">&nbsp;</span>${after}</span>`;
        prompt = answer = target.say || target.text;
        const others = ctx.shuffle(VOWELS.filter((v) => v !== fill)).slice(0, n - 1);
        tissues = [fill, ...others].map((v) => ({ text: v, kind: "letter", right: v === fill }));
      } else if (type === "hfw") {
        const target = items[0];
        answerItem = target;
        sign = `<span class="big">${esc(ctx.canSpeak ? TEXT.listen : target.text)}</span>`;
        if (!ctx.canSpeak) sign = `<span class="word">${esc(target.text)}</span>`;
        prompt = answer = target.say || target.text;
        const others = ctx.pickOptions(target, n + 1).filter((o) => o !== target).slice(0, n - 1);
        tissues = [target, ...others].map((o) => ({ text: o.text, kind: "word", right: o === target }));
      } else {
        const target = items[0];
        answerItem = target;
        const il = (a, b) => [a, b].map((x) => x.text.toUpperCase()).sort().join("") === "IL";
        const others = ctx.pickOptions(target, n + 2).filter((o) => o !== target && !il(o, target)).slice(0, n - 1);
        sign = `<span class="big">${esc(target.text.toUpperCase())}</span>`;
        prompt = answer = letterName(target);
        tissues = [target, ...others].map((o) => ({ text: o.text.toLowerCase(), kind: "letter", right: o === target }));
      }
      return { sign, prompt, answer, fill, answerItem, tissues: ctx.shuffle(tissues) };
      }
      // Every round is made now, so the two halves of Versus get the same ones.
      const gaps = type === "cvc" && ctx.list.sounds ? ctx.gapSteps(ROUNDS, n) : null;
      const rounds = ctx.choiceSteps(ROUNDS, 2).map((s, k) => makeRound(s.target, k));
      let round = 0, misses = 0;
      let { sign, prompt, answer, fill } = rounds[0];

      // ---------- DOM ----------
      const wrap = document.createElement("div");
      wrap.className = "sn";
      const stage = document.createElement("div");
      stage.className = "sn-stage";
      const mon = document.createElement("div");
      mon.className = "sn-mon";
      mon.setAttribute("role", "button");
      mon.setAttribute("tabindex", "0");
      mon.setAttribute("aria-label", TEXT.monsterLabel);
      mon.style.setProperty("--mc", ctx.pick(MONSTER_COLORS));
      mon.innerHTML = '<div class="sn-ear l"></div><div class="sn-ear r"></div><div class="sn-head">' +
        '<div class="sn-eye l"></div><div class="sn-eye r"></div><div class="sn-nose"></div><div class="sn-snot"></div><div class="sn-mouth"></div></div>' +
        `<div class="sn-sign">${sign}</div><div class="sn-bubble"></div>`;
      const nose = mon.querySelector(".sn-nose");
      const bubble = mon.querySelector(".sn-bubble");
      mon.addEventListener("pointerdown", (e) => { e.preventDefault(); replay(); });
      mon.addEventListener("keydown", (e) => { if (e.key === "Enter") replay(); });
      stage.innerHTML = [0, 1, 2, 3].map((k) => `<div class="sn-kid k${k}">${KID}</div>`).join("");
      stage.appendChild(mon);
      const tray = document.createElement("div");
      tray.className = "sn-tray";
      tray.style.setProperty("--n", n);
      const fx = document.createElement("div");
      fx.className = "sn-fx";
      wrap.innerHTML = `${ROOM}<div class="sn-pips"><div>${'<span class="sn-pip"></span>'.repeat(ROUNDS)}</div><div>${'<span class="sn-pip"></span>'.repeat(MISSES)}</div></div>`;
      const pips = wrap.querySelector(".sn-pips");
      wrap.append(stage, tray, fx);
      ctx.root.appendChild(wrap);

      const deal = (tissues) => tissues.map((t, i) => {
        const b = document.createElement("button");
        b.className = "sn-tissue";
        b.style.setProperty("--ink", t.kind === "word" ? "#111" : TISSUE_INK[i % TISSUE_INK.length]);
        b.setAttribute("aria-label", TEXT.tissueLabel(t.text));
        b.innerHTML = '<div class="sn-paper"></div><div class="sn-ttxt"></div>';
        const txt = b.querySelector(".sn-ttxt");
        txt.textContent = t.text;
        if (t.kind === "pic") txt.classList.add("pic");
        b.snT = t;
        tray.appendChild(b);
        wire(b);
        return b;
      });
      let drag = null, done = false, busy = false;
      let tEls = deal(rounds[0].tissues);
      // Sight words: wider tissues, and one font size for all of them, shrunk until the longest word fits.
      const wordy = rounds[0].tissues.some((t) => t.kind === "word");
      if (wordy) tray.classList.add("wide");
      function fitWords() {
        if (!wordy) return;
        tEls.forEach((b) => b.classList.add("wide"));
        const txts = tEls.map((b) => b.querySelector(".sn-ttxt"));
        const tw = tEls[0].clientWidth;
        if (!tw) return;
        let size = tw * 0.36;
        const over = () => txts.some((x) => x.scrollWidth > x.clientWidth + 1);
        txts.forEach((x) => { x.style.fontSize = `${size}px`; });
        for (let i = 0; i < 30 && over() && size > 10; i++) {
          size *= 0.92;
          txts.forEach((x) => { x.style.fontSize = `${size}px`; });
        }
      }
      fitWords();
      const ro = new ResizeObserver(fitWords);
      ro.observe(tray);

      // ---------- The sneeze builds ----------
      // p goes 0 → 1 over the time left when this sneeze started (the frame's clock, so it stops when that does).
      // Each sneeze is bigger: `G` scales the bubble and the reeling.
      const snot = mon.querySelector(".sn-snot");
      const G = () => [0.8, 1.15, 1.5][round];
      let f0 = 0, stageNo = 0, blast = 0, ph = 0, nextBubble = 0, frozen = false;
      function rebuild() {
        f0 = ctx.timeFrac();
        stageNo = 0;
        nextBubble = 0;
        blast = 0;
        ph = 0;
        frozen = false;
        mon.classList.remove("ah1", "ah2", "ah3", "covered", "happy", "achoo");
        stage.classList.remove("yay", "slimed", "w1", "w2");
        bubble.classList.remove("show");
        mon.style.transition = "none";
      }
      function buildFrame(now) {
        if (done) return;
        ctx.raf(buildFrame);
        if (frozen) return;
        const dt = blast ? Math.min(0.05, (now - blast) / 1000) : 0;
        blast = now;
        const p = Math.max(0, Math.min(1, (ctx.timeFrac() - f0) / Math.max(0.05, 1 - f0)));
        const k = p >= 0.82 ? 3 : p >= 0.6 ? 2 : p >= 0.35 ? 1 : 0;
        if (k > stageNo) {
          stageNo = k;
          mon.classList.remove("ah1", "ah2", "ah3");
          mon.classList.add("ah" + k);
          stage.classList.toggle("w1", k === 1);
          stage.classList.toggle("w2", k > 1);
          say(TEXT.ah[k - 1]);
          noise(0.35 + k * 0.1, "bandpass", 600, 1600 + k * 500, 0.12 + k * 0.06); // breathing in
        }
        if (reduceMotion) return;
        // Snot bubble: two out-and-back-in blows over the first 30%, the second bigger.
        if (p < 0.3) {
          const c = p / 0.3 * 2, s = Math.max(0, Math.sin((c % 1) * Math.PI));
          snot.style.transform = `scale(${(s * (c < 1 ? 0.8 : 1.25) * G() * 1.3).toFixed(3)})`;
          if (Math.floor(c) >= nextBubble) { nextBubble++; sweep(180, 420, 0.8, "sine", 0.08); } // a wet inflate
        } else snot.style.transform = "scale(0)";
        // Reeling: from the start in the later sneezes, further and faster until the end.
        const from = [0.25, 0.12, 0][round], q = Math.max(0, Math.min(1, (p - from) / (1 - from)));
        ph += dt * (0.5 + 3.5 * q) * Math.PI * 2;
        const tilt = -(Math.pow(q, 1.3) * 9) + Math.sin(ph) * (q > 0 ? 1.5 + 5 * q : 0) * G();
        const breathe = 1 + 0.05 * G() * q * Math.max(0, Math.sin(ph * 0.5));
        mon.style.transform = `rotate(${tilt.toFixed(2)}deg) translateY(${(-2 * q).toFixed(2)}%) scale(${(2 - breathe).toFixed(3)}, ${breathe.toFixed(3)})`;
      }
      function stopBuild() {
        frozen = true;
        mon.style.transition = "";
        mon.style.transform = "";
        snot.style.transform = "scale(0)";
      }
      mon.style.transition = "none";
      ctx.raf(buildFrame);

      function say(text, big) {
        bubble.textContent = text;
        bubble.classList.toggle("big", !!big);
        bubble.classList.remove("show");
        void bubble.offsetWidth;
        bubble.classList.add("show");
      }

      // ---------- Dragging (or tapping) a tissue ----------
      function wire(b) {
        b.addEventListener("pointerdown", (e) => {
          if (done || busy || ctx.ended || drag) return;
          e.preventDefault();
          try { b.setPointerCapture(e.pointerId); } catch (err) { /* capture is a nicety */ }
          drag = { b, id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now(), moved: false };
          b.classList.remove("back");
          b.classList.add("drag");
        });
        b.addEventListener("pointermove", (e) => {
          if (!drag || drag.b !== b || e.pointerId !== drag.id) return;
          const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
          if (Math.hypot(dx, dy) > 10) drag.moved = true;
          b.style.transform = `translate(${dx}px, ${dy}px) scale(1.08)`;
        });
        const up = (e) => {
          if (!drag || drag.b !== b || e.pointerId !== drag.id) return;
          const d = drag;
          drag = null;
          b.classList.remove("drag");
          if (done || busy || ctx.ended) return;
          if (!d.moved) { give(b); return; } // a tap sends it to the nose
          const r = mon.querySelector(".sn-head").getBoundingClientRect();
          const pad = 24;
          const onFace = e.clientX > r.left - pad && e.clientX < r.right + pad && e.clientY > r.top - pad && e.clientY < r.bottom + pad;
          if (onFace) give(b);
          else { b.classList.add("back"); b.style.transform = ""; }
        };
        b.addEventListener("pointerup", up);
        b.addEventListener("pointercancel", (e) => { if (drag && drag.b === b) { drag = null; b.classList.remove("drag"); b.classList.add("back"); b.style.transform = ""; } });
        b.addEventListener("click", (e) => { if (e.detail === 0) give(b); }); // keyboard
      }

      // The tissue flies onto the nose, then we see whether it was the right one.
      function give(b) {
        if (done || busy || ctx.ended || b.snGone) return;
        busy = true;
        frozen = true; // freeze mid-sway so the tissue lands where the nose is
        ctx.pauseTimer(8000); // the clock stops until you can drag again
        b.classList.remove("in");
        tEls.forEach((x) => { x.disabled = true; });
        const br = b.getBoundingClientRect(), nr = nose.getBoundingClientRect();
        const cur = new DOMMatrixReadOnly(getComputedStyle(b).transform === "none" ? undefined : getComputedStyle(b).transform);
        const dx = nr.left + nr.width / 2 - (br.left + br.width / 2) + cur.m41;
        const dy = nr.top + nr.height / 2 - (br.top + br.height / 2) + cur.m42 + br.height * 0.15;
        b.classList.remove("back");
        b.classList.add("fly");
        b.style.transform = `translate(${dx}px, ${dy}px) scale(.9)`;
        if (b.snT.right) ctx.later(() => block(b), 280);
        else ctx.later(() => achoo(b), 280);
      }

      function block(b) {
        const k = round, last = k === ROUNDS - 1;
        const pip = pips.children[0].children[k];
        pip.classList.add("on");
        pip.textContent = "🧻";
        if (last) { done = true; ctx.win(); }
        mon.classList.remove("ah1", "ah2", "ah3");
        mon.classList.add("covered");
        const blank = mon.querySelector(".sn-sign .blank");
        if (blank) blank.textContent = fill;
        noise(0.18 + k * 0.12, "lowpass", 500 + k * 300, 200, 0.4 + k * 0.15); // a muffled "choo", bigger each time
        sweep(260, 140, 0.15, "sine", 0.2);
        say(TEXT.choo[k]);
        if (k) { mon.style.transform = ""; mon.classList.remove("covered"); mon.classList.add("boom"); ctx.later(() => mon.classList.remove("boom"), 760); }
        if (last && !reduceMotion) { wrap.classList.remove("shake"); void wrap.offsetWidth; wrap.classList.add("shake"); }
        const at = center(nose);
        if (!reduceMotion) {
          [[-1, -0.3], [1, -0.3], [-1, 0.4], [1, 0.4]].forEach(([sx, sy]) => {
            const p = document.createElement("div");
            p.className = "sn-puff";
            p.textContent = "💨";
            p.style.cssText = `left:${at.x + sx * 40}px;top:${at.y + sy * 20}px;--dx:${sx * 40 * (k + 1)}px;--dy:${sy * 30 * (k + 1)}px;font-size:${1.8 + k * 0.9}rem;` + (sx < 0 ? "transform:translate(-50%,-50%) scaleX(-1);" : "");
            fx.appendChild(p);
          });
        }
        ctx.later(() => {
          stopBuild();
          mon.classList.remove("covered");
          mon.classList.add("happy");
          stage.classList.remove("w1", "w2");
          stage.classList.add("yay");
          say(TEXT.phew);
          ctx.confetti(fx, at.x, at.y - 30);
          tone(1046, 0.08, "triangle", 0.12);
          tone(1318, 0.12, "triangle", 0.12, 0.09);
        }, 320);
        ctx.say(answer);
        if (!last) ctx.later(nextSneeze, 1700);
      }

      function nextSneeze() {
        if (done) return;
        tEls.forEach((x) => x.remove());
        fx.textContent = "";
        round++;
        ({ sign, prompt, answer, fill } = rounds[round]);
        const s = mon.querySelector(".sn-sign");
        s.innerHTML = sign;
        s.classList.remove("swap");
        void s.offsetWidth;
        s.classList.add("swap");
        tEls = deal(rounds[round].tissues);
        tEls.forEach((x, i) => { x.classList.add("in"); x.style.animationDelay = `${i * 0.06}s`; });
        fitWords();
        rebuild();
        ctx.say(prompt);
        ctx.later(() => { tEls.forEach((x) => x.classList.remove("in")); busy = false; ctx.pauseTimer(0); }, 520);
      }

      // ACHOO: the wrong tissue (if any) is blown away and green spray covers the screen.
      function achoo(wrong) {
        if (wrong) {
          const pip = pips.children[1].children[misses++];
          pip.classList.add("miss");
          pip.textContent = "✕";
          wrong.snGone = true;
        }
        const over = !wrong || misses >= MISSES;
        if (over) { done = true; if (wrong) ctx.lose(); }
        busy = true;
        stopBuild();
        tEls.forEach((x) => { x.disabled = true; });
        mon.classList.remove("ah1", "ah2", "ah3");
        mon.classList.add("ah3");
        ctx.later(() => {
          mon.classList.remove("ah3");
          mon.classList.add("achoo");
          say(TEXT.achoo[round], true);
          stage.classList.remove("w1", "w2");
          stage.classList.add("slimed");
          noise(0.6, "lowpass", 3000, 300, 0.9);
          sweep(700, 120, 0.5, "sawtooth", 0.18);
          if (!reduceMotion) { wrap.classList.remove("shake"); void wrap.offsetWidth; wrap.classList.add("shake"); }
          if (wrong) {
            const m = new DOMMatrixReadOnly(getComputedStyle(wrong).transform);
            wrong.classList.remove("fly");
            wrong.classList.add("blown");
            wrong.style.transform = `translate(${m.m41 + 120}px, ${m.m42 + 260}px) rotate(200deg)`;
          }
          spray();
        }, wrong ? 120 : 0);
        if (!over) { // one more chance: wipe the screen, and the sneeze builds up again
          ctx.later(() => [...fx.children].forEach((d) => { d.style.transition = "opacity .35s"; d.style.opacity = "0"; ctx.later(() => d.remove(), 360); }), 1250);
          ctx.later(() => {
            wrong.style.visibility = "hidden";
            tEls.forEach((x) => { x.disabled = x === wrong; });
            rebuild();
            busy = false;
            ctx.pauseTimer(0);
            ctx.say(prompt);
          }, 1650);
          return;
        }
        ctx.later(() => {
          tEls.forEach((x) => { if (x.snT.right) x.classList.add("right"); else if (x !== wrong) x.classList.add("dim"); });
          ctx.say(answer);
        }, 700);
      }

      function spray() {
        const at = center(nose);
        const W = fx.clientWidth, H = fx.clientHeight;
        const count = (reduceMotion ? 8 : 18) + round * (reduceMotion ? 2 : 8);
        for (let i = 0; i < count; i++) {
          const d = document.createElement("div");
          d.className = "sn-drop";
          const s = 18 + Math.random() * 46;
          d.style.cssText = `width:${s}px;height:${s * 1.1}px;left:${at.x - s / 2}px;top:${at.y - s / 2}px;`;
          fx.appendChild(d);
          const tx = Math.random() * W - at.x, ty = (Math.random() * 1.1 - 0.05) * H - at.y;
          if (reduceMotion) { d.style.transform = `translate(${tx}px, ${ty}px)`; continue; }
          d.animate([{ transform: "translate(0,0) scale(.3)" }, { transform: `translate(${tx}px, ${ty}px) scale(1.25, 1)` }],
            { duration: 260 + Math.random() * 220, easing: "cubic-bezier(.2,.7,.4,1)", fill: "forwards" });
        }
      }

      function center(el) {
        const r = el.getBoundingClientRect(), f = fx.getBoundingClientRect();
        return { x: r.left + r.width / 2 - f.left, y: r.top + r.height / 2 - f.top };
      }

      function replay() { if (!done) ctx.say(prompt); }

      ctx.onTimeout(() => { if (!done) achoo(null); });

      // A small finger-only hint: from between the tissues up to the nose.
      ctx.later(() => {
        const g = ctx.root.getBoundingClientRect(), t = tray.getBoundingClientRect();
        ctx.hint({ x: t.left + t.width / 2 - g.left, y: t.top - 26 - g.top }, nose, { noWord: true, scale: 0.6, center: true });
      }, 80);

      function onKey(e) {
        const i = parseInt(e.key, 10) - 1;
        if (i >= 0 && i < tEls.length) { e.preventDefault(); give(tEls[i]); }
        else if (e.key === " ") { e.preventDefault(); replay(); }
      }
      document.addEventListener("keydown", onKey);

      ctx.say(prompt);


      // Tutorial: point at the monster's sign, then drag the right tissue onto its nose.
      ctx.tutorial(rounds.map((q) => q.answerItem), async (f) => {
        for (let k = 0; k < ROUNDS && !done; k++) {
          await f.until(() => !busy && round === k, 5000);
          await f.point(mon.querySelector(".sn-sign") || mon, k ? 600 : 1000);
          await f.drag(tEls.find((x) => x.snT.right), nose, 1000);
          await f.until(() => round > k || done, 4000);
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
