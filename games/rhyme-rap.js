// RHYME RAP — what rhymes with "cat"? (Claude's idea, 2026-12-23, for the Robot Funfair: no other game teaches rhyming.)
// DJ Robot is on stage with a turntable and your character has the microphone. The robot says a word ("cat!"), then
// each record at the front hops up and says its own ("sun… hat… pig"); the clock waits. Tap the record that RHYMES:
// it flies onto the turntable, the beat drops and you rap it (CAT! HAT! YO!), with the rhyming part in red.
// Every game opens with an example (cat, hat: THEY RHYME!), never one of the game's own rhymes.
// A wrong record goes SCRAAATCH and snaps in two (✕). 3 rhymes win, 2 scratches lose.
// Rhymes come from the word lists: two words rhyme when they're the same from the first vowel on (c-at, h-at; m-oon,
// sp-oon). True for every CVC and SOUNDS word with a picture; not for VOCAB or sight words (to / go), so it doesn't take those.
(function () {
  const TEXT = {
    name: { en: "Rhyme Rap" },
    icon: "🎤",
    howTo: { en: {
      steps: [
        ["👂", "Listen to DJ Robot's word, like \"cat\"."],
        ["💿", "Listen to the records. Which one RHYMES? Cat… hat!"],
        ["👆", "Tap it and rap! Make 3 rhymes to win!"],
      ],
      tips: ["Tap DJ Robot to hear them all again.", "A wrong record goes SCRATCH! Two and you lose."],
    } },
    instruction: { en: "WHAT\nRHYMES?" },
    rhyme: "THEY RHYME!", rhymeSay: "They rhyme!",
    scratch: "SCRAAATCH!", win: "MIC DROP!", yo: ["YO!", "YEAH!", "WOO!"],
  };
  const NEED = 3, MISSES = 2;
  const COLORS = ["#ff2e88", "#1e9bff", "#ffb300", "#1fc65f"];
  const CSS = `
  .rap { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding:4px 0 6px; }
  .rap-top { flex:none; display:flex; align-items:center; gap:12px; min-height:62px; }
  .rap-card { display:flex; align-items:center; gap:8px; padding:2px 14px; background:#fff; color:#111; border:5px solid #111; border-radius:14px; box-shadow:0 5px 0 #111; font-size:38px; line-height:1.25; cursor:pointer; white-space:nowrap; touch-action:manipulation; }
  .rap-pips { display:flex; flex-direction:column; gap:4px; }
  .rap-row { display:flex; gap:5px; }
  .rap-pip { width:22px; height:22px; border:3px solid #111; border-radius:50%; background:#fff; font-size:12px; line-height:1; display:flex; align-items:center; justify-content:center; }
  .rap-pip.on { background:#ffe95c; } .rap-pip.on::after { content:"♪"; color:#111; font-weight:900; }
  .rap-pip.miss { background:#444; } .rap-pip.miss::after { content:"✕"; color:#fff; font-weight:900; }
  .rap-stage { position:relative; flex:1; min-height:0; width:100%; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111; background:linear-gradient(#3b1a6e 0 56%, #7a4fe0 56% 58%, #5a37b0 58%); }
  .rap-beam { position:absolute; top:-10%; width:26%; height:80%; background:linear-gradient(rgba(255,240,150,.5), transparent); clip-path:polygon(42% 0, 58% 0, 100% 100%, 0 100%); transform-origin:50% 0; animation:rap-beam 2.4s ease-in-out infinite alternate; }
  .rap-beam.a { left:4%; } .rap-beam.b { right:4%; animation-delay:-1.2s; background:linear-gradient(rgba(255,120,200,.5), transparent); }
  .rap-stage.party .rap-beam { animation-duration:.3s; }
  .rap-spk { position:absolute; bottom:44%; width:13%; height:34%; background:#2a2a33; border:4px solid #111; border-radius:8px; }
  .rap-spk::before, .rap-spk::after { content:""; position:absolute; left:14%; width:72%; aspect-ratio:1; border-radius:50%; background:radial-gradient(circle, #111 0 26%, #888 28% 40%, #444 42%); border:3px solid #111; box-sizing:border-box; }
  .rap-spk::before { top:8%; } .rap-spk::after { bottom:8%; }
  .rap-spk.l { left:2%; } .rap-spk.r { right:2%; }
  .rap-stage.party .rap-spk { animation:rap-thump .25s ease-in-out infinite alternate; }
  .rap-dj { position:absolute; left:50%; bottom:56%; width:var(--dj); height:calc(var(--dj) * .92); margin-left:calc(var(--dj) * -.5); cursor:pointer; touch-action:manipulation; animation:rap-nod .6s ease-in-out infinite alternate; transform-origin:50% 100%; }
  .rap-dj .head { position:absolute; left:14%; right:14%; top:16%; bottom:0; background:#8fd3e8; border:5px solid #111; border-radius:20% 20% 12% 12%; }
  .rap-dj .ant { position:absolute; left:calc(50% - 3px); top:4%; width:6px; height:14%; background:#111; } .rap-dj .ant::before { content:""; position:absolute; left:-6px; top:-9px; width:12px; height:12px; background:#ff4d6d; border:3px solid #111; border-radius:50%; }
  .rap-dj .band { position:absolute; left:6%; right:6%; top:10%; height:44%; border:9px solid #111; border-bottom:none; border-radius:99px 99px 0 0; }
  .rap-dj .can { position:absolute; top:36%; width:17%; height:34%; background:#ff2e88; border:4px solid #111; border-radius:12px; } .rap-dj .can.l { left:2%; } .rap-dj .can.r { right:2%; }
  .rap-dj .eye { position:absolute; top:33%; width:22%; aspect-ratio:1; background:#fff; border:4px solid #111; border-radius:50%; } .rap-dj .eye.l { left:25%; } .rap-dj .eye.r { left:52%; width:19%; top:35%; }
  .rap-dj .eye i { position:absolute; left:26%; top:28%; width:48%; aspect-ratio:1; background:#111; border-radius:50%; animation:rap-look 1.3s ease-in-out infinite; }
  .rap-dj .mouth { position:absolute; left:32%; width:36%; top:67%; height:14%; background:repeating-linear-gradient(90deg, #fff 0 8px, #111 8px 11px); border:4px solid #111; border-radius:6px; }
  .rap-dj.talk .mouth { animation:rap-talk .14s linear infinite alternate; }
  .rap-dj.sad .mouth { transform:scaleY(.4); } .rap-dj.sad .eye i { top:52%; animation:none; }
  .rap-me { position:absolute; left:15%; bottom:41%; z-index:3; }
  .rap-stage.party .rap-me { animation:rap-hop .25s ease-in-out infinite alternate; }
  .rap-mic { position:absolute; right:-10%; top:40%; font-size:calc(var(--mz) * .34); line-height:1; transform:rotate(-20deg) scaleX(-1); }
  .rap-desk { position:absolute; left:31%; right:31%; bottom:38%; height:20%; background:#ffb300; border:5px solid #111; border-radius:12px; z-index:2; }
  .rap-deck { position:absolute; left:50%; bottom:43%; width:var(--tt); height:calc(var(--tt) * .5); margin-left:calc(var(--tt) * -.5); background:#222; border:4px solid #111; border-radius:50%; z-index:3; box-shadow:0 5px 0 #111; }
  .rap-deck::after { content:""; position:absolute; left:46%; top:42%; width:8%; height:16%; background:#ddd; border-radius:50%; }
  .rap-shelf { position:absolute; left:0; right:0; bottom:0; height:37%; display:flex; align-items:center; justify-content:space-evenly; z-index:4; }
  .rap-rec { position:relative; width:var(--rz); height:var(--rz); padding:0; border:4px solid #111; border-radius:50%; cursor:pointer; touch-action:manipulation; font:inherit;
    background:repeating-radial-gradient(circle, #1b1b22 0 5px, #34343f 5px 7px); box-shadow:0 6px 0 rgba(0,0,0,.45); }
  .rap-rec .lab { position:absolute; inset:15%; border:5px solid var(--c); border-radius:50%; background:#fff; display:flex; align-items:center; justify-content:center; font-size:calc(var(--rz) * .36); line-height:1; }
  .rap-rec.in { animation:rap-in .35s cubic-bezier(.2,1.6,.4,1) both; animation-delay:var(--dl); }
  .rap-rec.hey { animation:rap-hey .5s ease-in-out; box-shadow:0 0 0 7px #ffe95c; z-index:2; }
  .rap-rec.off { opacity:.3; filter:grayscale(1); pointer-events:none; }
  .rap-rec.right { box-shadow:0 0 0 6px #fff, 0 0 0 13px #00d36b; }
  .rap-fly { position:absolute; z-index:6; margin:0; pointer-events:none; }
  .rap-fly.spin .lab { animation:rap-spin .7s linear infinite; }
  .rap-half { position:absolute; z-index:6; pointer-events:none; }
  .rap-say { position:absolute; left:50%; top:32%; z-index:8; display:flex; gap:12px; pointer-events:none; transform:translate(-50%, -50%); }
  .rap-say span { padding:2px 14px; background:#fff; color:#111; border:5px solid #111; border-radius:16px; font-size:clamp(1.7rem, 7vw, 2.9rem); line-height:1.2; animation:rap-pop .3s cubic-bezier(.2,1.8,.4,1) both; animation-delay:var(--dl); }
  .rap-say b { color:#e8173c; font-weight:inherit; }
  .rap-eg { position:absolute; inset:0; z-index:20; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4%; border:5px solid #111; border-radius:16px; background:radial-gradient(circle at 50% 45%, #7a4fe0, #3b1a6e 75%); transition:opacity .25s; }
  .rap-eg .pair { display:flex; gap:5%; justify-content:center; width:100%; }
  .rap-eg .pair div { width:min(40%, 230px); box-sizing:border-box; padding:10px 6px 12px; text-align:center; background:#fff; color:#111; border:6px solid #111; border-radius:22px; box-shadow:0 7px 0 #111; font-size:clamp(2rem, 9vw, 3.6rem); line-height:1.1; visibility:hidden; }
  .rap-eg .pair div.on { visibility:visible; animation:rap-pop .3s cubic-bezier(.2,1.8,.4,1) both; }
  .rap-eg .pair i { display:block; font-style:normal; font-size:1.9em; line-height:1.15; }
  .rap-eg b { font-weight:inherit; }
  .rap-eg.yes b { color:#e8173c; display:inline-block; animation:rap-thump2 .4s ease-in-out infinite alternate; }
  .rap-eg p { margin:0; font-size:clamp(1.8rem, 7vw, 3rem); line-height:1.2; color:#ffe95c; -webkit-text-stroke:2px #111; paint-order:stroke fill; text-shadow:0 4px 0 #111; visibility:hidden; }
  .rap-eg.yes p { visibility:visible; animation:rap-pop .3s cubic-bezier(.2,1.8,.4,1) both; }
  @media (max-height:480px) { .rap-eg .pair div { font-size:1.7rem; padding:4px; width:min(30%, 150px); } .rap-eg p { font-size:1.6rem; } }
  .rap-word { position:absolute; left:50%; top:50%; z-index:9; font-size:2.4rem; color:#ffe95c; -webkit-text-stroke:2px #111; paint-order:stroke fill; text-shadow:0 4px 0 #111; white-space:nowrap; pointer-events:none; animation:rap-word 1s ease-out forwards; }
  .rap-word.bad { color:#ff6b6b; }
  @media (max-width: 480px) { .rap-top { padding-left:42px; } .rap-card { font-size:29px; padding:4px 9px; } }
  @keyframes rap-beam { from { transform:rotate(-14deg); } to { transform:rotate(14deg); } }
  @keyframes rap-thump2 { to { transform:scale(1.18); } }
  @keyframes rap-thump { to { transform:scale(1.07); } }
  @keyframes rap-nod { from { transform:rotate(-3deg); } to { transform:rotate(3deg) translateY(4%); } }
  @keyframes rap-look { 0%, 100% { transform:translate(-18%, 0); } 50% { transform:translate(18%, -12%); } }
  @keyframes rap-talk { to { transform:scaleY(1.8); } }
  @keyframes rap-hop { to { transform:translateY(-14%) rotate(6deg); } }
  @keyframes rap-in { from { transform:translateY(130%) rotate(-120deg); } }
  @keyframes rap-hey { 40% { transform:translateY(-14%) scale(1.14); } }
  @keyframes rap-spin { to { transform:rotate(360deg); } }
  @keyframes rap-pop { from { transform:scale(0); } }
  @keyframes rap-word { from { transform:translate(-50%, -50%) scale(.4) rotate(-6deg); } 25% { transform:translate(-50%, -50%) scale(1.12) rotate(-6deg); opacity:1; } 80% { opacity:1; } to { transform:translate(-50%, -90%) rotate(-6deg); opacity:0; } }
  @media (prefers-reduced-motion: reduce) { .rap * { animation:none !important; } .rap-word { transform:translate(-50%, -50%); } }
  `;
  function injectCss() {
    if (document.getElementById("rap-css")) return;
    const s = document.createElement("style"); s.id = "rap-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  const cut = (w) => Math.max(0, w.search(/[aeiou]/)); // where the rhyme starts: c|at, sp|oon
  const tail = (w) => w.slice(cut(w));

  registerMicrogame({
    id: "rhyme-rap",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["cvc", "sounds"],
    duration: 14000,
    input: "tap",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      const { tone, sweep, noise } = ctx.sfx;
      let N = speed >= 1.75 ? 4 : 3;
      if (window.Core.fewer) N = Math.max(2, N - 1);
      const words = ctx.items.filter((it) => it.emoji && /^[a-z]+$/.test(it.text));
      const sayOf = (it) => it.say || it.text;

      // The steps: a word, one that rhymes with it, and some that don't (one starts with the same letter when
      // there is one: for "cat", "cap" sounds close but doesn't rhyme).
      const S = [], usedTails = new Set();
      for (const it of words) {
        if (S.length >= NEED) break;
        const t = tail(it.text), pals = words.filter((o) => o !== it && tail(o.text) === t && o.emoji !== it.emoji);
        if (!pals.length || usedTails.has(t)) continue;
        usedTails.add(t);
        const right = ctx.pick(pals), no = ctx.shuffle(words.filter((o) => tail(o.text) !== t && o.emoji !== right.emoji && o.emoji !== it.emoji));
        const near = no.find((o) => o.text[0] === it.text[0]);
        const wrong = [...new Set([near, ...no].filter(Boolean))].slice(0, N - 1);
        S.push({ it, right, row: ctx.shuffle([right, ...wrong]) });
      }

      const wrap = document.createElement("div");
      wrap.className = "rap";
      const pip = '<span class="rap-pip"></span>';
      wrap.innerHTML = '<div class="rap-top"><div class="rap-card"><span class="p"></span><span class="w"></span></div><div class="rap-pips">' +
        `<div class="rap-row hits">${pip.repeat(NEED)}</div><div class="rap-row misses">${pip.repeat(MISSES)}</div></div></div>` +
        '<div class="rap-stage"><div class="rap-beam a"></div><div class="rap-beam b"></div><div class="rap-spk l"></div><div class="rap-spk r"></div>' +
        '<div class="rap-dj"><div class="ant"></div><div class="band"></div><div class="head"></div><div class="can l"></div><div class="can r"></div><div class="eye l"><i></i></div><div class="eye r"><i></i></div><div class="mouth"></div></div>' +
        '<div class="rap-me"></div><div class="rap-desk"></div><div class="rap-deck"></div><div class="rap-shelf"></div></div>';
      ctx.root.appendChild(wrap);
      const $ = (s) => wrap.querySelector(s);
      const card = $(".rap-card"), stage = $(".rap-stage"), dj = $(".rap-dj"), shelf = $(".rap-shelf"), deck = $(".rap-deck"), meBox = $(".rap-me");
      let k = 0, misses = 0, done = false, busy = true, recs = [], token = 0, W = 0, H = 0, rz = 100, me = null;

      function layout() {
        W = stage.clientWidth; H = stage.clientHeight;
        rz = Math.max(64, Math.min(W / N - 14, H * 0.33, 170));
        const v = { "--rz": rz, "--dj": Math.min(W * 0.32, H * 0.34), "--tt": Math.min(W * 0.32, H * 0.36), "--mz": Math.min(W * 0.2, H * 0.24) };
        for (const key in v) stage.style.setProperty(key, `${v[key]}px`);
        meBox.innerHTML = "";
        me = window.Mascot.el(Math.round(v["--mz"]));
        const mic = document.createElement("div"); mic.className = "rap-mic"; mic.textContent = "🎤";
        meBox.append(me, mic);
      }
      function deal() {
        const s = S[k];
        card.querySelector(".p").textContent = s.it.emoji; card.querySelector(".w").textContent = s.it.text;
        shelf.innerHTML = "";
        recs = s.row.map((o, i) => {
          const el = document.createElement("button");
          el.className = "rap-rec in";
          el.style.setProperty("--c", COLORS[i]); el.style.setProperty("--dl", `${i * 70}ms`);
          el.setAttribute("aria-label", o.text);
          const lab = document.createElement("div"); lab.className = "lab"; lab.textContent = o.emoji; el.appendChild(lab);
          el.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(i); });
          shelf.appendChild(el);
          return { el, o };
        });
      }
      // DJ Robot says the word, then each record says its own. The clock waits; you can tap as soon as it has said them.
      const GAP = 950;
      function introduce(wait = 0) {
        const mine = ++token, s = S[k], left = recs.filter((r) => !r.out);
        busy = true;
        const total = wait + GAP * (left.length + 1);
        ctx.pauseTimer(total);
        const ok = () => mine === token && !done && !ctx.ended;
        ctx.later(() => { if (!ok()) return; dj.classList.add("talk"); ctx.say(`${sayOf(s.it)}!`); }, wait);
        left.forEach((r, i) => ctx.later(() => {
          if (!ok()) return;
          dj.classList.remove("talk");
          recs.forEach((x) => x.el.classList.remove("hey"));
          r.el.classList.remove("in"); void r.el.offsetWidth; r.el.classList.add("hey");
          tone(520 + i * 90, 0.08, "triangle", 0.06);
          ctx.say(sayOf(r.o));
        }, wait + GAP * (i + 1)));
        ctx.later(() => { if (!ok()) return; recs.forEach((r) => r.el.classList.remove("hey")); busy = false; }, total);
      }
      // The example first: two words that rhyme, one after the other, then the part that's the same turns red. Returns its length.
      function example() {
        const all = ctx.shuffle(words.filter((o) => !usedTails.has(tail(o.text))));
        const a = all.find((o) => all.some((x) => x.text !== o.text && x.emoji !== o.emoji && tail(x.text) === tail(o.text)));
        if (!a) return 0;
        const b = all.find((x) => x.text !== a.text && x.emoji !== a.emoji && tail(x.text) === tail(a.text));
        const eg = document.createElement("div");
        eg.className = "rap-eg";
        eg.innerHTML = '<div class="pair"></div><p></p>';
        eg.querySelector("p").textContent = TEXT.rhyme;
        const boxes = [a, b].map((o) => {
          const d = document.createElement("div"), i = document.createElement("i"), t = document.createElement("b");
          i.textContent = o.emoji; t.textContent = tail(o.text);
          d.append(i, o.text.slice(0, cut(o.text)), t); eg.firstChild.appendChild(d);
          return d;
        });
        wrap.appendChild(eg);
        [a, b].forEach((o, i) => ctx.later(() => { boxes[i].classList.add("on"); tone(520 + i * 130, 0.1, "triangle", 0.08); ctx.say(sayOf(o)); }, 150 + i * 950));
        ctx.later(() => { eg.classList.add("yes"); [523, 659, 784].forEach((f, i) => tone(f, 0.12, "triangle", 0.08, i * 0.08)); ctx.say(TEXT.rhymeSay); }, 2100);
        ctx.later(() => { eg.style.opacity = "0"; }, 3750);
        ctx.later(() => eg.remove(), 4000);
        return 4000;
      }
      const boxIn = (el) => { const r = el.getBoundingClientRect(), g = stage.getBoundingClientRect(); return { x: r.left - g.left - stage.clientLeft, y: r.top - g.top - stage.clientTop, w: r.width, h: r.height }; };

      function tap(i) {
        const r = recs[i];
        if (done || busy || ctx.ended || !r || r.out) return;
        busy = true; token++;
        ctx.pauseTimer(6000); // the clock stops while it plays out (until you can tap again)
        if (r.o === S[k].right) rap(r); else scratch(r);
      }
      function rap(r) {
        const s = S[k], from = boxIn(r.el), to = boxIn(deck), last = k + 1 >= S.length;
        const fly = r.el.cloneNode(true);
        fly.className = "rap-rec rap-fly spin";
        fly.style.left = `${to.x + to.w / 2 - from.w / 2}px`; fly.style.top = `${to.y + to.h / 2 - from.h / 2}px`;
        const end = "scale(.92, .5)";
        fly.style.transform = end;
        stage.appendChild(fly);
        fly.animate([{ transform: `translate(${from.x + from.w / 2 - to.x - to.w / 2}px, ${from.y + from.h / 2 - to.y - to.h / 2}px)` }, { transform: end }], { duration: 260, easing: "ease-in" });
        r.el.style.visibility = "hidden";
        $(".hits").children[k].classList.add("on");
        // The beat drops: boom, tss, boom-boom, tss
        ctx.later(() => {
          stage.classList.add("party"); if (me) window.Mascot.mood(me, "cheer");
          [0, 0.5, 0.75].forEach((t) => sweep(150, 45, 0.18, "sine", 0.35, t));
          [0.25, 1].forEach((t) => noise(0.14, "highpass", 2500, 5000, 0.2, t));
          [0, 0.125, 0.375, 0.5, 0.75, 0.875].forEach((t, i) => tone([196, 196, 233, 262, 233, 196][i], 0.1, "square", 0.05, t));
          const line = document.createElement("div");
          line.className = "rap-say";
          [s.it.text, r.o.text].forEach((w, i) => {
            const sp = document.createElement("span"), b = document.createElement("b");
            sp.style.setProperty("--dl", `${i * 420}ms`);
            b.textContent = tail(w); sp.append(w.slice(0, cut(w)), b); line.appendChild(sp);
          });
          stage.appendChild(line);
          ctx.say(`${sayOf(s.it)}, ${sayOf(r.o)}!`);
          ctx.confetti(stage, W / 2, H * 0.4, { count: last ? 90 : 30 });
          ctx.later(() => word(last ? TEXT.win : TEXT.yo[k % TEXT.yo.length]), 850);
          if (last) { done = true; ctx.win(); return; }
          ctx.pauseTimer(1900);
          ctx.later(() => {
            if (done || ctx.ended) return;
            fly.remove(); line.remove(); stage.classList.remove("party"); window.Mascot.mood(me, null);
            k++; deal(); introduce(350);
          }, 1800);
        }, 260);
      }
      function scratch(r) {
        r.out = true; misses++;
        $(".misses").children[misses - 1].classList.add("miss");
        sweep(1400, 200, 0.16, "sawtooth", 0.14); sweep(300, 1500, 0.14, "sawtooth", 0.12, 0.17); noise(0.35, "bandpass", 3000, 600, 0.35);
        word(TEXT.scratch, true);
        dj.classList.add("sad");
        const b = boxIn(r.el);
        [["polygon(0 0, 52% 0, 44% 50%, 54% 100%, 0 100%)", -1], ["polygon(52% 0, 100% 0, 100% 100%, 54% 100%, 44% 50%)", 1]].forEach(([clip, d]) => {
          const h = document.createElement("div"); h.className = "rap-half";
          h.style.left = `${b.x}px`; h.style.top = `${b.y}px`;
          const c = r.el.cloneNode(true); c.className = "rap-rec"; c.style.clipPath = clip; h.appendChild(c); stage.appendChild(h);
          h.animate([{ transform: "none" }, { transform: `translate(${d * 34}px, -30px) rotate(${d * 24}deg)`, offset: 0.35 }, { transform: `translate(${d * 70}px, ${H * 0.5}px) rotate(${d * 90}deg)` }], { duration: 800, easing: "ease-in", fill: "forwards" });
          ctx.later(() => h.remove(), 820);
        });
        r.el.style.visibility = "hidden";
        if (misses >= MISSES) { done = true; ctx.lose(); reveal(); return; }
        ctx.later(() => { if (done || ctx.ended) return; dj.classList.remove("sad"); introduce(0); }, 900);
      }
      function reveal() {
        const s = S[k], r = recs.find((x) => x.o === s.right);
        if (r) r.el.classList.add("right");
        if (me) window.Mascot.mood(me, "sad");
        ctx.later(() => ctx.say(`${sayOf(s.it)}, ${sayOf(s.right)}!`), 300);
      }
      function word(text, bad) {
        const e = document.createElement("div");
        e.className = "rap-word" + (bad ? " bad" : ""); e.textContent = text;
        stage.appendChild(e); ctx.later(() => e.remove(), 1000);
      }
      const again = (e) => { e.preventDefault(); if (!done && !busy) introduce(0); };
      card.addEventListener("pointerdown", again); dj.addEventListener("pointerdown", again);
      function onKey(e) { const i = parseInt(e.key, 10) - 1; if (i >= 0 && i < recs.length) { e.preventDefault(); tap(i); } }
      document.addEventListener("keydown", onKey);
      ctx.onTimeout(() => { done = true; token++; dj.classList.add("sad"); reveal(); });

      deal(); layout();
      const ro = new ResizeObserver(layout); ro.observe(stage);
      const egMs = example();
      ctx.pauseTimer(egMs + 200);
      ctx.later(() => { if (!done) introduce(ctx.reveal(card) + 100); }, egMs);
      ctx.tutorial(S.map((s) => s.it), async (f) => {
        for (let r = 0; r < S.length && !done; r++) {
          await f.until(() => !busy && k === r, 14000);
          await f.point(card, 500);
          await f.tap(recs.find((x) => x.o === S[r].right).el);
          await f.until(() => k > r || done, 5000);
          await f.step();
        }
      });
      return () => { done = true; token++; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
