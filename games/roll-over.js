// ROLL OVER! — which one doesn't rhyme? (2026-12-25, for the Toy Nursery; like the song "Ten in the Bed".)
// Sleepy monsters are squashed into one bed, each with a picture on its pyjamas. One after the other they open an eye
// and say their word ("cat… hat… dog… bat"); the clock waits. All of them RHYME except one: tap it and it rolls over,
// out of the bed and onto the floor (BONK!), and the others say their rhyme with the matching part in red.
// Tap one that does rhyme and it wakes up crying (WAAAH!, ✕). 3 beds win, and your character hops into the last gap;
// 2 cries lose. Every game opens with an example (js/rhyme.js), never one of the game's own rhymes.
// The odd one out sounds quite different at first (cat, hat, bat… dog); from 1.5× it's a near miss (cat, hat, bat… cap).
// The LITTLE ONE (2026-12-25, your idea) stands at the foot of the bed, wide awake, like in the song: "Roll over!" So they
// all roll over and one falls out. At the end the little one says "Good night!"
(function () {
  const TEXT = {
    name: { en: "Roll Over!" },
    icon: "🛏️",
    howTo: { en: {
      steps: [
        ["👂", "Listen to the sleepy monsters. Cat… hat… dog… bat!"],
        ["🤔", "They all RHYME, except one. Which one?"],
        ["👆", "Tap it and it rolls out of bed! Do 3 beds to win!"],
      ],
      tips: ["Tap the card at the top to hear them all again.", "Wake up the wrong one and it cries! Two and you lose."],
    } },
    instruction: { en: "WHO DOESN'T\nRHYME?" },
    card: "WHO DOESN'T RHYME?", ask: "Who doesn't rhyme?",
    bonk: "BONK!", cry: "WAAAH!", win: "GOOD NIGHT!", roll: "Roll over!", rollBig: "ROLL OVER!", night: "Good night!",
  };
  const NEED = 3, MISSES = 2, GAP = 950;
  const COLORS = ["#ff8fb8", "#7cc8ff", "#ffc94d", "#8fdc7a"];
  const CSS = `
  .rov { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding:4px 0 6px; }
  .rov-top { flex:none; display:flex; align-items:center; gap:12px; min-height:62px; }
  .rov-card { display:flex; align-items:center; gap:8px; padding:6px 14px; background:#fff; color:#111; border:5px solid #111; border-radius:14px; box-shadow:0 5px 0 #111; font:inherit; font-size:clamp(17px, 4.4vw, 26px); line-height:1.2; cursor:pointer; touch-action:manipulation; }
  .rov-pips { display:flex; flex-direction:column; gap:4px; }
  .rov-row { display:flex; gap:5px; }
  .rov-pip { width:22px; height:22px; border:3px solid #111; border-radius:50%; background:#fff; font-size:12px; line-height:1; display:flex; align-items:center; justify-content:center; box-sizing:border-box; color:#111; }
  .rov-pip.on { background:#ffe95c; } .rov-pip.on::after { content:"★"; }
  .rov-pip.miss { background:#444; } .rov-pip.miss::after { content:"✕"; color:#fff; font-weight:900; }
  .rov-stage { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; box-sizing:border-box; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111; background:linear-gradient(#2c3e80 0 78%, #8a5a3a 78%); }
  .rov-win { position:absolute; left:4%; top:4%; width:min(17%, 130px); aspect-ratio:1; background:radial-gradient(circle at 66% 34%, #fff6c4 0 17%, transparent 18%), radial-gradient(circle at 24% 70%, #fff 0 3%, transparent 4%), radial-gradient(circle at 40% 24%, #fff 0 3%, transparent 4%), #101a45; border:5px solid #111; border-radius:12px; outline:5px solid #c98d5a; outline-offset:-10px; }
  .rov-bed { position:absolute; left:50%; bottom:var(--bb); width:var(--bw); height:var(--bh); margin-left:calc(var(--bw) * -.5); }
  .rov-bed .hb { position:absolute; left:-2%; right:-2%; top:0; bottom:0; background:#b5713d; border:5px solid #111; border-radius:40px 40px 8px 8px; }
  .rov-bed .sheet { position:absolute; left:1%; right:1%; top:15%; bottom:8%; background:#f4f0ff; border:4px solid #111; border-radius:18px; }
  .rov-bed .quilt { position:absolute; left:-1%; right:-1%; top:58%; bottom:2%; border:5px solid #111; border-radius:14px; background:repeating-linear-gradient(45deg, #6a5ae0 0 22px, #7f70f0 22px 44px); }
  .rov-bed .quilt::before { content:""; position:absolute; left:0; right:0; top:0; height:16%; background:#fff; border-bottom:4px solid #111; border-radius:8px 8px 0 0; }
  .rov-pil { position:absolute; top:19%; width:calc(var(--cw) * .94); height:30%; margin-left:calc(var(--cw) * -.47); background:#fff; border:4px solid #111; border-radius:22px; box-sizing:border-box; }
  .rov-z { position:absolute; left:0; top:20%; width:var(--cw); height:76%; margin-left:calc(var(--cw) * -.5); padding:0; border:0; background:none; font:inherit; color:#111; cursor:pointer; touch-action:manipulation; z-index:2; transition:left .45s cubic-bezier(.3,1.5,.5,1); }
  .rov-in { position:absolute; left:50%; top:0; width:var(--sz); height:calc(var(--sz) * 1.72); margin-left:calc(var(--sz) * -.5); animation:rov-snore 1.5s ease-in-out infinite alternate; transform-origin:50% 100%; }
  .rov-head { position:absolute; inset:0 0 auto; height:var(--sz); box-sizing:border-box; background:var(--c); border:5px solid #111; border-radius:50% 50% 46% 46%; }
  .rov-cap { position:absolute; left:8%; top:-15%; width:84%; height:36%; background:#fff; border:4px solid #111; border-radius:50% 50% 12px 12px; box-sizing:border-box; background:repeating-linear-gradient(90deg, #fff 0 9px, #ff5a6e 9px 18px); }
  .rov-cap::after { content:""; position:absolute; right:-14%; top:-14%; width:24%; aspect-ratio:1; background:#fff; border:4px solid #111; border-radius:50%; }
  .rov-eye { position:absolute; top:36%; width:27%; aspect-ratio:1; box-sizing:border-box; border:0 solid #111; border-bottom:5px solid #111; border-radius:50%; } .rov-eye.l { left:18%; } .rov-eye.r { right:18%; }
  .rov-eye i { display:none; position:absolute; left:28%; top:30%; width:46%; aspect-ratio:1; background:#111; border-radius:50%; }
  .hey .rov-eye, .cry .rov-eye, .out .rov-eye { background:#fff; border:4px solid #111; } .hey .rov-eye i, .cry .rov-eye i, .out .rov-eye i { display:block; }
  .hey .rov-eye.l { transform:scale(1.25); }
  .rov-mouth { position:absolute; left:40%; top:69%; width:20%; height:12%; background:#5a0f1e; border:3px solid #111; border-radius:50%; box-sizing:border-box; }
  .hey .rov-mouth { height:20%; width:28%; left:36%; } .cry .rov-mouth { left:27%; width:46%; height:25%; top:65%; border-radius:50% 50% 20% 20%; }
  .cry .rov-head::before, .cry .rov-head::after { content:""; position:absolute; top:58%; width:13%; height:46%; background:#6fd0ff; border:3px solid #111; border-radius:0 0 99px 99px; animation:rov-tear .3s linear infinite alternate; z-index:1; } .cry .rov-head::before { left:16%; } .cry .rov-head::after { right:16%; }
  .rov-pic { position:absolute; left:50%; bottom:0; width:calc(var(--sz) * .82); height:calc(var(--sz) * .82); margin-left:calc(var(--sz) * -.41); box-sizing:border-box; display:flex; align-items:center; justify-content:center; background:#fff; border:5px solid var(--c); outline:4px solid #111; border-radius:20px; font-size:calc(var(--sz) * .5); line-height:1; }
  .rov-lab { position:absolute; left:50%; bottom:-7%; transform:translateX(-50%); padding:0 10px; background:#fff; border:4px solid #111; border-radius:12px; font-size:clamp(1.2rem, calc(var(--sz) * .3), 2.4rem); line-height:1.2; z-index:3; animation:rov-pop .3s both; }
  .rov-lab b { color:#e8173c; font-weight:inherit; }
  .rov-z.hey { z-index:4; } .rov-z.hey .rov-in { animation:rov-hey .5s ease-in-out; } .rov-z.hey .rov-pic { box-shadow:0 0 0 12px #ffe95c; }
  .rov-z.cry .rov-in { animation:rov-shake .12s linear infinite alternate; }
  .rov-z.off { pointer-events:none; } .rov-z.off .rov-pic { filter:grayscale(1); opacity:.55; }
  .rov-z.out { z-index:9; pointer-events:none; } .rov-z.out .rov-in { animation:none; transform-origin:50% 50%; }
  .rov-z.right .rov-pic { box-shadow:0 0 0 12px #00d36b; }
  .rov-kid { position:absolute; bottom:2.5%; width:var(--ls); height:calc(var(--ls) * 1.4); margin-left:calc(var(--ls) * -.5); z-index:1; pointer-events:none; } /* (in front of the quilt, but never over a picture) */
  .rov-kid div { position:absolute; box-sizing:border-box; } .rov-kid .j { inset:0; animation:rov-snore 1.1s ease-in-out infinite alternate; transform-origin:50% 100%; }
  .rov-kid .foot { bottom:0; width:30%; height:11%; background:#fff; border:3px solid #111; border-radius:50%; } .rov-kid .foot.l { left:18%; } .rov-kid .foot.r { right:18%; }
  .rov-kid .body { left:17%; right:17%; bottom:5%; height:42%; background:repeating-linear-gradient(#fff 0 7px, #36c5b0 7px 14px); border:4px solid #111; border-radius:44% 44% 30% 30%; }
  .rov-kid .arm { width:15%; height:32%; bottom:20%; background:#c79bff; border:3px solid #111; border-radius:99px; transform-origin:50% 90%; } .rov-kid .arm.l { left:7%; transform:rotate(-150deg); } .rov-kid .arm.r { right:7%; transform:rotate(150deg); }
  .rov-kid .face { left:2%; right:2%; top:10%; height:56%; background:#c79bff; border:4px solid #111; border-radius:50% 50% 46% 46%; }
  .rov-kid .cap { left:12%; right:12%; top:0; height:24%; background:repeating-linear-gradient(90deg, #fff 0 7px, #2f8fff 7px 14px); border:4px solid #111; border-radius:50% 50% 10px 10px; } .rov-kid .cap::after { content:""; position:absolute; right:-16%; top:-10%; width:26%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; }
  .rov-kid .e { top:25%; width:33%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; } .rov-kid .e.l { left:15%; } .rov-kid .e.r { right:17%; width:27%; } .rov-kid .e::after { content:""; position:absolute; left:28%; top:12%; width:50%; aspect-ratio:1; background:#111; border-radius:50%; } /* (looking up at the bed) */
  .rov-kid .m { left:35%; width:30%; top:50%; height:7%; background:#7a1022; border:3px solid #111; border-radius:10% 10% 60% 60%; }
  .rov-kid.talk .j { animation:rov-jump .24s ease-in-out infinite alternate; } .rov-kid.talk .m { height:15%; animation:rov-talk .13s linear infinite alternate; } .rov-kid.talk .arm.l { transform:rotate(-24deg); } .rov-kid.talk .arm.r { transform:rotate(24deg); }
  .rov-kid.night .e { background:none; border-color:transparent transparent #111; } .rov-kid.night .e::after { display:none; }
  .rov-say { position:absolute; z-index:11; left:50%; translate:-50% 0; bottom:calc(2.5% + var(--ls) * 1.55); padding:4px 16px 6px; background:#fff; color:#111; border:5px solid #111; border-radius:20px; font-size:clamp(1.5rem, 6vw, 2.8rem); line-height:1.15; white-space:nowrap; pointer-events:none; animation:rov-pop .2s cubic-bezier(.2,1.8,.4,1) both; }
  .rov-say::after { content:""; position:absolute; left:50%; bottom:-15px; margin-left:-10px; width:20px; height:20px; background:#fff; border:solid #111; border-width:0 5px 5px 0; transform:rotate(45deg); box-sizing:border-box; }
  .rov-me { position:absolute; z-index:3; pointer-events:none; }
  .rov-word { position:absolute; left:50%; top:16%; z-index:12; font-size:clamp(2rem, 8vw, 3.4rem); color:#ffe95c; -webkit-text-stroke:2px #111; paint-order:stroke fill; text-shadow:0 4px 0 #111; white-space:nowrap; pointer-events:none; animation:rov-word 1.1s ease-out forwards; }
  .rov-word.bad { color:#8fdcff; }
  .rov-zz { position:absolute; right:-6%; top:-28%; font-size:calc(var(--sz) * .26); color:#fff; animation:rov-zz 1.8s ease-in-out infinite; } .hey .rov-zz, .cry .rov-zz, .out .rov-zz { display:none; }
  @media (max-width:480px) { .rov-top { padding-left:42px; gap:8px; } .rov-card { padding:5px 9px; } }
  @keyframes rov-jump { to { transform:translateY(-13%); } } @keyframes rov-talk { to { height:6%; } }
  @keyframes rov-snore { to { transform:translateY(-3%) scaleY(1.025); } }
  @keyframes rov-hey { 40% { transform:translateY(-10%) scale(1.12); } }
  @keyframes rov-shake { from { transform:translateX(-4px) rotate(-3deg); } to { transform:translateX(4px) rotate(3deg); } }
  @keyframes rov-tear { to { height:62%; } }
  @keyframes rov-pop { from { scale:0; } }
  @keyframes rov-zz { from { opacity:0; transform:translate(-30%, 40%) scale(.5); } 50% { opacity:1; } to { opacity:0; transform:translate(20%, -50%) scale(1.2); } }
  @keyframes rov-word { from { transform:translate(-50%, -50%) scale(.4) rotate(-6deg); } 25% { transform:translate(-50%, -50%) scale(1.12) rotate(-6deg); opacity:1; } 80% { opacity:1; } to { transform:translate(-50%, -90%) rotate(-6deg); opacity:0; } }
  @media (prefers-reduced-motion: reduce) { .rov * { animation:none !important; } .rov-word { transform:translate(-50%, -50%); } }
  `;
  function injectCss() {
    if (document.getElementById("rov-css")) return;
    const s = document.createElement("style"); s.id = "rov-css"; s.textContent = CSS; document.head.appendChild(s);
  }

  registerMicrogame({
    id: "roll-over",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    skill: "rhyme",
    contentTypes: ["cvc", "sounds"],
    duration: 14000, // (the listening and the rolling don't count)
    input: "tap",
    tutorial: true,

    start(ctx) {
      injectCss();
      const { tail, sayOf, mark } = window.Rhymes;
      const speed = ctx.speed || 1;
      const { tone, sweep, noise } = ctx.sfx;
      const N = window.Core.fewer ? 3 : 4; // in the bed: N - 1 that rhyme, and the odd one out
      const words = window.Rhymes.words(ctx.items);

      // The beds: a rhyme with enough words, and one word that doesn't belong.
      const vowel = (w) => (w.match(/[aeiou]/) || [""])[0];
      const S = [], usedTails = new Set();
      for (const it of words) {
        if (S.length >= NEED) break;
        const t = tail(it.text);
        if (usedTails.has(t)) continue;
        const fam = [it, ...ctx.shuffle(words.filter((o) => o !== it && tail(o.text) === t))].filter((o, i, a) => a.findIndex((x) => x.emoji === o.emoji) === i);
        if (fam.length < N - 1) continue;
        usedTails.add(t);
        const others = ctx.shuffle(words.filter((o) => tail(o.text) !== t && !fam.some((x) => x.emoji === o.emoji)));
        const near = (o) => vowel(o.text) === vowel(it.text);
        const odd = others.find((o) => near(o) === (speed >= 1.5)) || others[0];
        S.push({ odd, row: ctx.shuffle([...fam.slice(0, N - 1), odd]) });
      }

      const wrap = document.createElement("div");
      wrap.className = "rov";
      const pip = '<span class="rov-pip"></span>';
      wrap.innerHTML = '<div class="rov-top"><button class="rov-card"><span>🔊</span><span class="t"></span></button><div class="rov-pips">' +
        `<div class="rov-row hits">${pip.repeat(S.length)}</div><div class="rov-row misses">${pip.repeat(MISSES)}</div></div></div>` +
        '<div class="rov-stage"><div class="rov-win"></div><div class="rov-bed"><div class="hb"></div><div class="sheet"></div><div class="pils"></div><div class="quilt"></div></div>' +
        '<div class="rov-kid"><div class="j"><div class="foot l"></div><div class="foot r"></div><div class="arm l"></div><div class="arm r"></div><div class="body"></div><div class="face"></div><div class="cap"></div><div class="e l"></div><div class="e r"></div><div class="m"></div></div></div></div>';
      ctx.root.appendChild(wrap);
      const $ = (s) => wrap.querySelector(s);
      const card = $(".rov-card"), stage = $(".rov-stage"), bed = $(".rov-bed"), pils = $(".pils"), kid = $(".rov-kid");
      $(".rov-card .t").textContent = TEXT.card;
      let k = 0, misses = 0, done = false, busy = true, zs = [], token = 0, W = 0, H = 0, bw = 0, bh = 0, sz = 80, me = null;

      const xOf = (slot) => ((slot + 0.5) / N) * bw;
      function layout() {
        W = stage.clientWidth; H = stage.clientHeight;
        bw = Math.min(W * 0.92, H * 1.75); bh = Math.min(H * 0.76, bw * 0.68);
        sz = Math.min((bw / N) * 0.86, bh * 0.41);
        // The little one stands between two pictures; where that's too tight (a phone, Versus) the bed moves up to make room.
        const gap = bw / N - sz * 0.82, tight = gap < 74, ls = tight ? Math.min(78, H * 0.15) : Math.min(gap * 1.08, 120);
        const bb = tight ? Math.max(H * 0.11, Math.min(ls * 1.3, (H - bh) * 0.7)) : H * 0.11;
        kid.style.left = `${(W - bw) / 2 + bw / N * Math.floor(N / 2)}px`;
        for (const [key, v] of Object.entries({ "--ls": ls, "--bb": bb, "--bw": bw, "--bh": bh, "--cw": bw / N, "--sz": sz })) stage.style.setProperty(key, `${v}px`);
        [...pils.children].forEach((p, i) => { p.style.left = `${xOf(i)}px`; });
        zs.forEach((z) => { z.el.style.left = `${xOf(z.slot)}px`; });
        if (me) me.style.left = `${xOf(me.slot) - sz / 2}px`;
      }
      function deal() {
        zs.forEach((z) => z.el.remove());
        zs = S[k].row.map((o, i) => {
          const el = document.createElement("button");
          el.className = "rov-z"; el.style.setProperty("--c", COLORS[(i + k) % COLORS.length]);
          el.setAttribute("aria-label", o.text);
          el.innerHTML = '<div class="rov-in"><div class="rov-head"><div class="rov-eye l"><i></i></div><div class="rov-eye r"><i></i></div><div class="rov-mouth"></div></div><div class="rov-cap"></div><div class="rov-zz">z</div><div class="rov-pic"></div></div>';
          el.querySelector(".rov-pic").textContent = o.emoji;
          el.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(i); });
          bed.appendChild(el);
          return { el, o, slot: i, off: false };
        });
        layout();
      }
      // They open an eye and say their words in turn. The clock waits until they've finished.
      function introduce(wait = 0) {
        const mine = ++token, ok = () => mine === token && !done && !ctx.ended;
        busy = true;
        const total = wait + GAP * zs.length;
        ctx.pauseTimer(total);
        zs.forEach((z, i) => ctx.later(() => {
          if (!ok()) return;
          zs.forEach((x) => x.el.classList.remove("hey"));
          z.el.classList.add("hey");
          tone(420 + i * 70, 0.08, "triangle", 0.06);
          ctx.say(sayOf(z.o));
        }, wait + GAP * i));
        ctx.later(() => { if (!ok()) return; zs.forEach((z) => z.el.classList.remove("hey")); busy = false; }, total);
      }

      function tap(i) {
        const z = zs[i];
        if (done || busy || ctx.ended || !z || z.off) return;
        busy = true; token++;
        ctx.pauseTimer(6000); // the clock stops while it plays out (until you can tap again)
        if (z.o === S[k].odd) rollOut(z); else cry(z);
      }
      // The little one jumps up and down and says it, in a squeaky voice.
      function little(text, spoken, ms) {
        const b = document.createElement("div"); b.className = "rov-say"; b.textContent = text; stage.appendChild(b);
        kid.classList.add("talk"); ctx.say(spoken, { pitch: 1.8 });
        ctx.later(() => { b.remove(); kid.classList.remove("talk"); }, ms);
      }
      function rollOut(z) { // "Roll over!" … so they all rolled over, and one fell out
        little(TEXT.rollBig, TEXT.roll, 1050); z.el.classList.add("hey");
        ctx.later(() => { z.el.classList.remove("hey"); roll(z); }, 550);
      }
      function roll(z) {
        const last = k + 1 >= S.length, stay = zs.filter((x) => x !== z);
        z.el.classList.add("out");
        // Up, over the side it's nearest to, and down onto the floor in front of the bed.
        const dir = z.slot >= N / 2 ? 1 : -1, bx = (W - bw) / 2;
        const dx = (dir > 0 ? W - sz * 0.62 : sz * 0.62) - (bx + xOf(z.slot)), dy = bh * 0.2;
        const land = `translate(${dx}px, ${dy}px) rotate(${dir * 720 + dir * 14}deg) scale(.8)`;
        const inn = z.el.querySelector(".rov-in");
        inn.style.transform = land;
        inn.animate([{ transform: "none" }, { transform: `translate(${dx * 0.45}px, ${-bh * 0.24}px) rotate(${dir * 330}deg)`, offset: 0.5 }, { transform: land }], { duration: 720, easing: "ease-in" });
        sweep(300, 900, 0.35, "triangle", 0.1); sweep(900, 180, 0.35, "triangle", 0.1, 0.36);
        stay.forEach((x) => x.el.querySelector(".rov-in").animate([{ transform: "none" }, { transform: `rotate(${dir * 26}deg)`, offset: 0.45 }, { transform: `rotate(${dir * -7}deg)`, offset: 0.8 }, { transform: "none" }], { duration: 700, easing: "ease-in-out" }));
        $(".hits").children[k].classList.add("on");
        ctx.later(() => {
          noise(0.18, "lowpass", 500, 90, 0.5); tone(80, 0.2, "sine", 0.3);
          word(TEXT.bonk);
          stage.animate([{ transform: "translateY(0)" }, { transform: "translateY(7px)" }, { transform: "translateY(-3px)" }, { transform: "none" }], { duration: 240 });
        }, 700);
        // The ones left say their rhyme
        ctx.later(() => {
          stay.forEach((x, i) => ctx.later(() => {
            const lab = document.createElement("div"); lab.className = "rov-lab"; mark(lab, x.o.text);
            x.el.querySelector(".rov-in").appendChild(lab);
            tone(523 + i * 130, 0.12, "triangle", 0.09);
          }, i * 420));
          ctx.say(stay.map((x) => sayOf(x.o)).join(", ") + "!");
        }, 1250);
        if (last) {
          done = true; ctx.freezeTimer(); // (the win waits until the rhyme has been said and the gap is filled)
          ctx.later(() => climbIn(z.slot), 3100);
          ctx.later(() => ctx.win(), 4500);
          return;
        }
        ctx.later(() => { if (done || ctx.ended) return; k++; deal(); introduce(450); }, 3100);
      }
      // The last bed: your character gets the empty place.
      function climbIn(slot) {
        me = window.Mascot.el(Math.round(sz * 1.15));
        me.classList.add("rov-me"); me.slot = slot; me.style.top = "20%"; me.style.left = `${xOf(slot) - sz * 0.575}px`;
        bed.appendChild(me);
        me.animate([{ transform: `translateY(${-bh}px)` }, { transform: "translateY(8%)", offset: 0.7 }, { transform: "none" }], { duration: 480, easing: "ease-in" });
        window.Mascot.mood(me, "cheer");
        ctx.later(() => { little(TEXT.win, TEXT.night, 5000); kid.classList.add("night"); }, 420);
        ctx.confetti(stage, W / 2, H * 0.35, { count: 90 });
        [784, 659, 523].forEach((f, i) => tone(f, 0.2, "triangle", 0.09, 0.1 + i * 0.16));
      }
      function cry(z) {
        z.off = true; misses++;
        z.el.classList.add("cry", "off");
        $(".misses").children[misses - 1].classList.add("miss");
        [0, 0.26].forEach((t) => { sweep(620, 880, 0.12, "sawtooth", 0.09, t); sweep(880, 420, 0.13, "sawtooth", 0.09, t + 0.12); });
        word(TEXT.cry, true);
        if (misses >= MISSES) { done = true; ctx.lose(); reveal(); return; }
        ctx.later(() => { if (done || ctx.ended) return; z.el.classList.remove("cry"); introduce(0); }, 1000);
      }
      function reveal() {
        const s = S[k], z = zs.find((x) => x.o === s.odd);
        zs.forEach((x) => x.el.classList.remove("hey"));
        if (z) z.el.classList.add("right", "hey");
        ctx.later(() => ctx.say(`${sayOf(s.odd)}!`), 400);
      }
      function word(text, bad) {
        const e = document.createElement("div");
        e.className = "rov-word" + (bad ? " bad" : ""); e.textContent = text;
        stage.appendChild(e); ctx.later(() => e.remove(), 1100);
      }
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!done && !busy) introduce(0); });
      function onKey(e) { const i = parseInt(e.key, 10) - 1; if (i >= 0 && i < zs.length) { e.preventDefault(); tap(i); } }
      document.addEventListener("keydown", onKey);
      ctx.onTimeout(() => { done = true; token++; reveal(); });

      for (let i = 0; i < N; i++) { const p = document.createElement("div"); p.className = "rov-pil"; pils.appendChild(p); }
      deal();
      const ro = new ResizeObserver(layout); ro.observe(stage);
      const egMs = window.Rhymes.example(ctx, wrap, words, usedTails);
      ctx.pauseTimer(egMs + 1500);
      ctx.later(() => { if (!done) { ctx.say(TEXT.ask); introduce(1300); } }, egMs);
      ctx.tutorial(S.map((s) => s.odd), async (f) => {
        for (let r = 0; r < S.length && !done; r++) {
          await f.until(() => !busy && k === r, 14000);
          await f.tap(zs.find((x) => x.o === S[r].odd).el);
          await f.until(() => k > r || done, 5000);
          await f.step();
        }
      });
      return () => { done = true; token++; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
