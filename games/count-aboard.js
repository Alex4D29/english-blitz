// COUNT ABOARD — count them onto the boat (Claude's idea, 2026-12-23, for Splashy Sea: no other game teaches numbers
// of things, "one duck, three ducks").
// A googly-eyed ferry waits at the dock and shouts what it wants: "Three ducks!" (the card shows 3 ducks). A little
// crowd waits on the dock. Tap the right ones to hop aboard: the voice counts them, "one, two, three". Tap someone on
// the boat and they hop off again. When it's right, ring the 🔔.
//   ABC      3 B: the letter B, three times (among look-alikes)
//   PHONICS  3 B: three pictures that start with B
//   SOUNDS / VOCAB   3 ducks (only words you can count: see COUNTING below for sheep, mice…)
// Exactly right: TOOT TOOT!, off it sails. Too many, too few or the wrong ones: the boat sinks (GLUG GLUG!, ✕) and
// everyone swims back. 2 trips win, 2 sinkings lose.
(function () {
  const TEXT = {
    name: { en: "Count Aboard!" },
    icon: "⛴️",
    howTo: (list) => ({ en: {
      steps: [
        ["👂", list.type === "phonics" ? "The boat wants 3 things that start with a letter, like B." : list.type === "letter" ? "The boat wants some letters, like 3 B." : "The boat shouts what it wants, like \"three ducks\"."],
        ["👆", "Tap them to hop on the boat. Count them: one, two, three!"],
        ["🔔", "Just right? Press the big GO! button. 2 trips win!"],
      ],
      tips: ["Too many? Tap one on the boat and it hops off again.", "If it isn't right when you press GO!, the boat sinks! Two and you lose.", "Tap the card to hear it again."],
    } }),
    instruction: { en: "COUNT\nTHEM!" },
    toot: "TOOT TOOT!", glug: "GLUG GLUG!", many: "TOO MANY!", few: "MORE!", wrong: "OOPS!", win: "AHOY!",
    bell: "Ring the bell", go: "GO!",
  };
  const NEED = 2, MISSES = 2, SEATS = 6;
  const NUM = ["zero", "one", "two", "three", "four", "five", "six"];
  // `plurals`: the ones that don't just add s / es / ies. `not`: SOUNDS and VOCAB words you can't count, that are
  // already plural, or that aren't things.
  const COUNTING = {
    plurals: { sheep: "sheep", fish: "fish", mouse: "mice", tomato: "tomatoes", wolf: "wolves", scarf: "scarves", tooth: "teeth", "ice cream": "ice creams" },
    not: ["chips", "wink", "drink", "feet", "sleep", "rain", "paint", "soap", "corn", "cheese", "grapes", "three", "storm", "bath",
      "scissors", "paper", "bread", "rice", "milk", "juice", "noodles", "sushi", "socks", "shoes", "jeans", "shorts", "gloves", "glasses", "boots",
      "eyes", "ears", "hands", "mum", "dad", "family", "twins", "TV", "sunny", "rainy", "cloudy", "snowy", "windy", "stormy", "foggy", "lightning"],
  };
  const CSS = `
  .cnt { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding:4px 0 6px; }
  .cnt-top { flex:none; display:flex; align-items:center; gap:12px; min-height:62px; }
  .cnt-card { display:flex; align-items:center; gap:10px; padding:2px 16px; background:#fff; color:#111; border:5px solid #111; border-radius:14px; box-shadow:0 5px 0 #111; font-size:36px; line-height:1.3; cursor:pointer; white-space:nowrap; touch-action:manipulation; }
  .cnt-card .n { color:#e8173c; font-size:1.2em; line-height:1; }
  .cnt-pips { display:flex; flex-direction:column; gap:4px; }
  .cnt-row { display:flex; gap:5px; }
  .cnt-pip { width:22px; height:22px; border:3px solid #111; border-radius:50%; background:#fff; font-size:12px; line-height:1; display:flex; align-items:center; justify-content:center; }
  .cnt-pip.on { background:#7fe0ff; } .cnt-pip.on::after { content:"⚓"; }
  .cnt-pip.miss { background:#444; } .cnt-pip.miss::after { content:"✕"; color:#fff; font-weight:900; }
  .cnt-sea { position:relative; flex:1; min-height:0; width:100%; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111; background:linear-gradient(#a5e8ff 0 26%, #35aee0 26%, #1b7fc0); }
  .cnt-sun { position:absolute; left:4%; top:4%; width:48px; height:48px; background:#ffd400; border:4px solid #111; border-radius:50%; }
  .cnt-wave { position:absolute; left:-40px; right:-40px; height:12px; pointer-events:none; background:radial-gradient(circle at 15px 14px, transparent 12px, rgba(255,255,255,.85) 13px 16px, transparent 17px) 0 0 / 30px 12px repeat-x; animation:cnt-wave 2.6s linear infinite; }
  .cnt-front { position:absolute; left:0; right:0; top:51%; height:14%; background:linear-gradient(rgba(53,174,224,.94), rgba(35,143,204,.96)); z-index:3; pointer-events:none; }
  /* the ferry */
  .cnt-boat { position:absolute; left:50%; top:9%; width:var(--bw); height:46%; margin-left:calc(var(--bw) * -.5); z-index:2; }
  .cnt-bob { position:absolute; inset:0; animation:cnt-bob 1.5s ease-in-out infinite alternate; transform-origin:50% 90%; }
  .cnt-hull { position:absolute; left:0; right:0; bottom:0; height:46%; background:linear-gradient(#ff4d6d 0 62%, #fff 62% 74%, #1b3f8f 74%); border:5px solid #111; border-radius:10px 10px 46% 46% / 10px 10px 100% 100%; }
  .cnt-cab { position:absolute; right:7%; bottom:44%; width:21%; height:50%; background:#fff; border:5px solid #111; border-radius:10px 10px 0 0; }
  .cnt-fun { position:absolute; right:13%; bottom:92%; width:9%; height:20%; background:linear-gradient(#111 0 30%, #ffb300 30%); border:4px solid #111; }
  .cnt-hull .eye { position:absolute; top:8%; width:9%; aspect-ratio:1; background:#fff; border:4px solid #111; border-radius:50%; z-index:2; } .cnt-hull .eye.l { left:38%; } .cnt-hull .eye.r { left:50%; width:8%; top:12%; }
  .cnt-hull .eye i { position:absolute; left:26%; top:26%; width:50%; aspect-ratio:1; background:#111; border-radius:50%; animation:cnt-look 1.6s ease-in-out infinite; }
  .cnt-hull .mouth { position:absolute; left:42%; width:12%; top:44%; height:14%; background:#5a0f1e; border:3px solid #111; border-radius:0 0 99px 99px; z-index:2; }
  .cnt-boat.talk .mouth { animation:cnt-talk .16s linear infinite alternate; }
  .cnt-boat.sad .mouth { border-radius:99px 99px 0 0; }
  .cnt-seats { position:absolute; left:4%; right:30%; bottom:44%; height:0; }
  /* the dock */
  .cnt-dock { position:absolute; left:0; right:0; bottom:0; height:37%; z-index:4; border-top:6px solid #111; background:repeating-linear-gradient(90deg, #c98d4e 0 54px, #8a5628 54px 58px); }
  .cnt-guy { position:absolute; left:0; top:0; width:var(--gz); height:calc(var(--gz) * 1.18); margin:calc(var(--gz) * -.59) 0 0 calc(var(--gz) * -.5); padding:0; border:none; background:none; font:inherit; color:#111; z-index:6; cursor:pointer; touch-action:manipulation; }
  .cnt-guy .tag { position:absolute; left:4%; right:4%; top:0; height:84%; display:flex; align-items:center; justify-content:center; background:#fff; border:4px solid #111; border-radius:28%; font-size:calc(var(--gz) * .5); line-height:1; z-index:1; }
  .cnt-guy .leg { position:absolute; bottom:0; width:9%; height:20%; background:#111; } .cnt-guy .leg.l { left:28%; } .cnt-guy .leg.r { right:28%; }
  .cnt-guy .leg::after { content:""; position:absolute; left:-60%; bottom:0; width:220%; height:40%; background:#111; border-radius:99px 99px 0 0; }
  .cnt-guy .in { position:absolute; inset:0; animation:cnt-sway 1s ease-in-out infinite alternate; animation-delay:var(--dl); transform-origin:50% 100%; }
  .cnt-guy.on .tag { background:#fff3b0; }
  .cnt-guy.good .tag { box-shadow:0 0 0 5px #fff, 0 0 0 11px #00d36b; } .cnt-guy.dim { opacity:.35; }
  .cnt-guy em { position:absolute; left:50%; top:-10%; transform:translate(-50%, -100%); font-style:normal; font-size:calc(var(--gz) * .5); line-height:1; color:#ffe95c; -webkit-text-stroke:2px #111; paint-order:stroke fill; pointer-events:none; animation:cnt-num .8s ease-out forwards; }
  .cnt-bell { position:absolute; right:1.5%; top:5%; z-index:7; width:clamp(80px, 21%, 136px); aspect-ratio:1; padding:0; display:flex; flex-direction:column; align-items:center; justify-content:center; background:#1fd65f; border:5px solid #111; border-radius:50%; box-shadow:0 6px 0 #111; font:inherit; font-size:clamp(1.5rem, 5vw, 2.5rem); line-height:1; color:#111; cursor:pointer; touch-action:manipulation; }
  .cnt-bell span { font-size:1.05em; } .cnt-bell:disabled { background:#c9c9c9; opacity:.6; transform:scale(.72); }
  .cnt-bell:not(:disabled) { animation:cnt-ring .8s ease-in-out infinite; }
  .cnt-word { position:absolute; left:50%; top:32%; z-index:9; font-size:2.4rem; color:#ffe95c; -webkit-text-stroke:2px #111; paint-order:stroke fill; text-shadow:0 4px 0 #111; white-space:nowrap; pointer-events:none; animation:cnt-word 1.1s ease-out forwards; }
  .cnt-word.bad { color:#ff7b7b; }
  .cnt-bub { position:absolute; width:18px; height:18px; border:3px solid #fff; border-radius:50%; z-index:5; pointer-events:none; animation:cnt-bub .9s ease-out forwards; }
  @media (max-width: 480px) { .cnt-top { padding-left:42px; } .cnt-card { font-size:30px; } }
  @keyframes cnt-wave { to { transform:translateX(30px); } }
  @keyframes cnt-bob { from { transform:rotate(-1.4deg); } to { transform:rotate(1.4deg) translateY(4px); } }
  @keyframes cnt-look { 0%, 100% { transform:translate(-20%, 0); } 50% { transform:translate(20%, -14%); } }
  @keyframes cnt-talk { to { transform:scaleY(1.9); } }
  @keyframes cnt-sway { from { transform:rotate(-4deg); } to { transform:rotate(4deg); } }
  @keyframes cnt-num { from { transform:translate(-50%, -60%) scale(.3); } 30% { transform:translate(-50%, -100%) scale(1.2); } 75% { opacity:1; } to { transform:translate(-50%, -140%); opacity:0; } }
  @keyframes cnt-ring { 0%, 100% { transform:scale(.96); box-shadow:0 6px 0 #111, 0 0 0 5px #ffd400; } 50% { transform:scale(1.08); box-shadow:0 6px 0 #111, 0 0 0 13px rgba(255,212,0,.75); } }
  @keyframes cnt-bub { to { transform:translateY(-70px); opacity:0; } }
  @keyframes cnt-word { from { transform:translate(-50%, -50%) scale(.4) rotate(-5deg); } 25% { transform:translate(-50%, -50%) scale(1.12) rotate(-5deg); opacity:1; } 80% { opacity:1; } to { transform:translate(-50%, -90%) rotate(-5deg); opacity:0; } }
  @media (prefers-reduced-motion: reduce) { .cnt * { animation:none !important; } .cnt-word { transform:translate(-50%, -50%); } }
  `;
  function injectCss() {
    if (document.getElementById("cnt-css")) return;
    const s = document.createElement("style"); s.id = "cnt-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  // "duck" → "ducks", "box" → "boxes", "baby" → "babies", "mouse" → "mice" (the odd ones are in COUNTING)
  function plural(w) {
    const odd = COUNTING.plurals[w];
    if (odd) return odd;
    if (/(s|x|z|ch|sh)$/.test(w)) return `${w}es`;
    if (/[^aeiou]y$/.test(w)) return `${w.slice(0, -1)}ies`;
    return `${w}s`;
  }

  registerMicrogame({
    id: "count-aboard",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "sounds", "vocab"],
    duration: 24000,
    hardBonusMs: 3000, // (a lot of taps for HARD's clock)
    input: "tap",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1, type = ctx.list.type;
      const { tone, sweep, noise } = ctx.sfx;
      const nameOf = (it) => it.say || it.text.toUpperCase();
      const max = speed >= 1.75 ? 5 : 4;
      const others = Math.max(2, (speed >= 1.5 ? 4 : 3) - (window.Core.fewer ? 1 : 0)); // how many in the crowd are wrong

      // The trips: { item, n, label, prompt, right: [{ text, spoken }], wrong: [...] }. There's always at least one
      // more of the right kind than the boat wants, so you have to count (phonics too: 4 pictures, wants 2 or 3).
      const counts = ctx.shuffle([2, 3, max]).slice(0, NEED);
      function trips() {
        if (type === "phonics") {
          return ctx.items.filter((it) => ctx.phonics.pics(it).length >= 3).slice(0, NEED).map((it) => {
            const set = ctx.phonics.set(it, 4, others), n = Math.min(counts.pop(), set.right.length - 1, 3);
            const as = (p) => ({ text: p.emoji, spoken: p.word });
            return { item: it, n, label: it.text.toUpperCase(), prompt: `${NUM[n]} things that start with ${nameOf(it)}!`, right: set.right.map(as), wrong: set.wrong.map(as) };
          });
        }
        if (type === "letter") {
          return ctx.items.slice(0, NEED).map((it) => {
            const n = counts.pop(), no = ctx.pickOptions(it, others + 1).filter((o) => o !== it);
            return { item: it, n, label: it.text, prompt: `${NUM[n]} ${nameOf(it)}!`, right: Array(n + 1).fill({ text: it.text, spoken: "" }),
              wrong: Array.from({ length: others }, (_, i) => ({ text: no[i % no.length].text, spoken: nameOf(no[i % no.length]) })) };
          });
        }
        const can = ctx.items.filter((it) => it.emoji && !COUNTING.not.includes(it.text));
        return can.slice(0, NEED).map((it) => {
          const n = counts.pop(), no = ctx.shuffle(can.filter((o) => o !== it && o.emoji !== it.emoji)).slice(0, 2);
          return { item: it, n, label: plural(it.text), prompt: `${NUM[n]} ${plural(it.text)}!`, right: Array(n + 1).fill({ text: it.emoji, spoken: "" }),
            wrong: Array.from({ length: others }, (_, i) => ({ text: no[i % no.length].emoji, spoken: no[i % no.length].text })) };
        });
      }
      const T = trips();

      const wrap = document.createElement("div");
      wrap.className = "cnt";
      const pip = '<span class="cnt-pip"></span>';
      wrap.innerHTML = '<div class="cnt-top"><div class="cnt-card"><span class="n"></span><span class="w"></span></div><div class="cnt-pips">' +
        `<div class="cnt-row hits">${pip.repeat(NEED)}</div><div class="cnt-row misses">${pip.repeat(MISSES)}</div></div></div>` +
        '<div class="cnt-sea"><div class="cnt-sun"></div><div class="cnt-wave" style="top:27%"></div>' +
        '<div class="cnt-boat"><div class="cnt-bob"><div class="cnt-fun"></div><div class="cnt-cab"></div><div class="cnt-seats"></div><div class="cnt-hull"><div class="eye l"><i></i></div><div class="eye r"><i></i></div><div class="mouth"></div></div></div></div>' +
        `<div class="cnt-front"><div class="cnt-wave" style="top:0"></div></div><div class="cnt-dock"></div><button class="cnt-bell" aria-label="${TEXT.bell}"><span>🔔</span>${TEXT.go}</button></div>`;
      ctx.root.appendChild(wrap);
      const $ = (s) => wrap.querySelector(s);
      const card = $(".cnt-card"), sea = $(".cnt-sea"), boat = $(".cnt-boat"), bell = $(".cnt-bell");
      window.Core.scenery(sea, [["cloud", 24, 13, 18], ["cloud", 62, 11, 14], ["island", 13, 27, 22], ["sail", 76, 28, 9, { wide: true }]]);
      let k = 0, misses = 0, done = false, busy = false, crowd = [], aboard = [], W = 0, H = 0, gz = 70;

      // ---------- Where everyone stands ----------
      function home(g) {
        const n = crowd.length, per = W > 480 ? Math.min(n, 5) : 4, rows = Math.ceil(n / per), r = Math.floor(g.i / per);
        const inRow = Math.min(per, n - r * per), c = g.i % per;
        return { x: W * (0.5 + (c - (inRow - 1) / 2) / per * 0.94), y: H * (0.655 + (r + 0.5) * (0.335 / rows)) };
      }
      function seat(i) { // SEATS places in two rows on the deck, clear of the cabin
        const bw = Math.min(W * 0.72, H * 1.05), c = i % 3, r = Math.floor(i / 3);
        return { x: W / 2 - bw / 2 + bw * (0.15 + c * 0.19 + r * 0.05), y: H * (0.09 + 0.46 * 0.56) - gz * (0.42 + r * 0.5) };
      }
      function put(g, p, ms, hop) {
        const from = g.p || p; g.p = p;
        g.el.style.transform = `translate(${p.x}px, ${p.y}px)`;
        if (ms) g.el.animate([{ transform: `translate(${from.x}px, ${from.y}px)` }, { transform: `translate(${(from.x + p.x) / 2}px, ${Math.min(from.y, p.y) - hop}px)`, offset: 0.5 }, { transform: `translate(${p.x}px, ${p.y}px)` }], { duration: ms, easing: "ease-in-out" });
      }
      function place(ms = 0) {
        crowd.forEach((g) => { const i = aboard.indexOf(g); g.el.classList.toggle("on", i >= 0); g.el.style.zIndex = i >= 0 ? 2 + (i < 3 ? 1 : 0) : 6; const p = i >= 0 ? seat(i) : home(g); if (!g.p || g.p.x !== p.x || g.p.y !== p.y) put(g, p, ms, H * 0.08); });
      }
      function layout() {
        W = sea.clientWidth; H = sea.clientHeight;
        const per = W > 480 ? 5 : 4, rows = Math.ceil(Math.max(1, crowd.length) / per);
        gz = Math.max(46, Math.min(W / per * 0.8, H * 0.335 / rows / 1.2, 104));
        sea.style.setProperty("--gz", `${gz}px`); sea.style.setProperty("--bw", `${Math.min(W * 0.72, H * 1.05)}px`);
        place();
      }
      function deal() {
        const t = T[k];
        card.querySelector(".n").textContent = t.n; card.querySelector(".w").textContent = t.label;
        crowd.forEach((g) => g.el.remove());
        aboard = [];
        crowd = ctx.shuffle([...t.right.map((o) => ({ o, right: true })), ...t.wrong.map((o) => ({ o, right: false }))]).map((g, i) => {
          const el = document.createElement("button");
          el.className = "cnt-guy";
          el.style.setProperty("--dl", `${-(i * 0.23)}s`);
          el.innerHTML = '<div class="in"><div class="leg l"></div><div class="leg r"></div><div class="tag"></div></div>';
          el.querySelector(".tag").textContent = g.o.text;
          el.setAttribute("aria-label", g.o.spoken || t.label);
          sea.appendChild(el);
          const me = { ...g, el, i };
          el.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(me); });
          return me;
        });
        bell.disabled = true;
        layout();
      }
      function shout(ms = 0) {
        ctx.later(() => { if (ctx.ended) return; boat.classList.add("talk"); ctx.say(T[k].prompt); }, ms);
        ctx.later(() => boat.classList.remove("talk"), ms + 1100);
      }

      // ---------- Playing ----------
      function tap(g) {
        if (done || busy || ctx.ended) return;
        const i = aboard.indexOf(g);
        if (i >= 0) { aboard.splice(i, 1); tone(330, 0.1, "triangle", 0.1); tone(247, 0.12, "triangle", 0.1, 0.08); }
        else {
          if (aboard.length >= SEATS) { g.el.animate([{ translate: "0" }, { translate: "-7px" }, { translate: "7px" }, { translate: "0" }], { duration: 250 }); tone(140, 0.12, "square", 0.08); return; }
          aboard.push(g);
          const f = [392, 440, 494, 523, 587, 659][aboard.length - 1];
          sweep(f * 0.7, f * 1.3, 0.16, "sine", 0.16);
          const n = document.createElement("em"); n.textContent = aboard.length; g.el.appendChild(n); ctx.later(() => n.remove(), 850);
          ctx.say(`${NUM[aboard.length]}!`); // it counts everyone aboard, right or wrong
        }
        bell.disabled = !aboard.length;
        place(300);
      }
      function ring() {
        if (done || busy || ctx.ended || !aboard.length) return;
        busy = true; bell.disabled = true;
        ctx.pauseTimer(6000); // the clock stops while it plays out (until you can tap again)
        [0, 0.16].forEach((t) => { tone(1568, 0.3, "triangle", 0.14, t); tone(2093, 0.25, "sine", 0.08, t); });
        const t = T[k], ok = aboard.length === t.n && aboard.every((g) => g.right);
        ctx.later(() => (ok ? sail() : sink()), 420);
      }
      function together(fr, ms, easing) { // the boat and everyone on it move as one
        boat.animate(fr.map((f) => ({ transform: `translate(${f[0]}px, ${f[1]}px)` })), { duration: ms, easing, fill: "forwards" });
        aboard.forEach((g) => g.el.animate(fr.map((f) => ({ transform: `translate(${g.p.x + f[0]}px, ${g.p.y + f[1]}px)` })), { duration: ms, easing, fill: "forwards" }));
      }
      function sail() {
        const last = k + 1 >= T.length;
        $(".hits").children[k].classList.add("on");
        [0, 0.28].forEach((d) => { tone(233, 0.22, "sawtooth", 0.1, d); tone(294, 0.22, "sawtooth", 0.08, d); });
        word(last ? TEXT.win : TEXT.toot);
        ctx.confetti(sea, W / 2, H * 0.3, { count: last ? 90 : 40 });
        ctx.say(T[k].prompt);
        together([[0, 0], [W * 0.05, 0], [-W * 1.1, 0]], 1500, "ease-in");
        if (last) { done = true; ctx.win(); return; }
        ctx.pauseTimer(2500);
        ctx.later(() => {
          if (done || ctx.ended) return;
          boat.getAnimations().forEach((a) => a.cancel());
          k++; deal();
          boat.animate([{ transform: `translateX(${W}px)` }, { transform: "none" }], { duration: 650, easing: "ease-out" });
          shout(500);
          ctx.later(() => { busy = false; }, 650);
        }, 1650);
      }
      function sink() {
        const t = T[k], bad = aboard.some((g) => !g.right);
        misses++;
        $(".misses").children[misses - 1].classList.add("miss");
        boat.classList.add("sad");
        word(bad ? TEXT.wrong : aboard.length > t.n ? TEXT.many : TEXT.few, true);
        sweep(500, 70, 0.9, "sine", 0.18); [0.3, 0.45, 0.6, 0.75].forEach((d, i) => sweep(200 + i * 40, 420 + i * 50, 0.09, "sine", 0.14, d));
        together([[0, 0], [0, -H * 0.02], [0, H * 0.5]], 1000, "ease-in");
        for (let i = 0; i < 8; i++) ctx.later(() => { const b = document.createElement("div"); b.className = "cnt-bub"; b.style.left = `${W * (0.3 + Math.random() * 0.4)}px`; b.style.top = `${H * 0.56}px`; sea.appendChild(b); ctx.later(() => b.remove(), 900); }, 350 + i * 90);
        if (misses >= MISSES) { done = true; ctx.lose(); ctx.later(reveal, 1050); return; }
        ctx.pauseTimer(2100);
        ctx.later(() => word(TEXT.glug, true), 650);
        ctx.later(() => { // up it pops again; everyone swims back to the dock
          if (done || ctx.ended) return;
          [boat, ...crowd.map((g) => g.el)].forEach((e) => e.getAnimations().forEach((a) => a.cancel()));
          boat.classList.remove("sad");
          boat.animate([{ transform: `translateY(${H * 0.5}px)` }, { transform: "translateY(-12px)", offset: 0.7 }, { transform: "none" }], { duration: 600, easing: "ease-out" });
          aboard = []; place(450); shout(500);
          ctx.later(() => { busy = false; }, 600);
        }, 1400);
      }
      function reveal() { // show who should have been on
        let left = T[k].n;
        crowd.forEach((g) => { g.el.getAnimations().forEach((a) => a.cancel()); });
        aboard = []; place();
        crowd.forEach((g) => g.el.classList.add(g.right && left-- > 0 ? "good" : "dim"));
        ctx.say(T[k].prompt);
      }
      function word(text, bad) {
        const e = document.createElement("div");
        e.className = "cnt-word" + (bad ? " bad" : ""); e.textContent = text;
        sea.appendChild(e); ctx.later(() => e.remove(), 1100);
      }
      card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!done) shout(); });
      bell.addEventListener("pointerdown", (e) => { e.preventDefault(); ring(); });
      function onKey(e) {
        const i = parseInt(e.key, 10) - 1;
        if (i >= 0 && i < crowd.length) { e.preventDefault(); tap(crowd[i]); } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ring(); }
      }
      document.addEventListener("keydown", onKey);
      ctx.onTimeout(() => { done = true; boat.classList.add("sad"); reveal(); });

      deal();
      const ro = new ResizeObserver(layout); ro.observe(sea);
      shout();
      ctx.reveal(card);
      ctx.tutorial(T.map((t) => t.item), async (f) => {
        for (let r = 0; r < T.length && !done; r++) {
          await f.until(() => !busy && k === r, 5000);
          await f.point(card, 800);
          for (let n = 0; n < T[r].n && !done; n++) {
            const g = crowd.find((x) => x.right && !aboard.includes(x));
            await f.tap(g.el);
            await f.until(() => aboard.length > n, 1500);
          }
          await f.tap(bell);
          await f.until(() => k > r || done, 4500);
          await f.step();
        }
      });
      return () => { done = true; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
