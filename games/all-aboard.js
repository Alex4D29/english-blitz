// ALL ABOARD — load everyone who matches onto the boat (Claude's idea, 2026-12-23, for Splashy Sea).
// A googly-eyed ferry waits at the dock and shouts what it wants ("B! All aboard!"; it's on the card too). A little
// crowd waits on the dock. Tap everyone who matches to hop aboard (tap someone on the boat and they hop off again).
// You don't know how many there are: check the whole crowd, and when nobody's left behind, ring the 🔔.
//   ABC      B: big B and little b (among look-alikes)
//   PHONICS  B: every picture that starts with B
//   CVC / SOUNDS / VOCAB   cat: the picture 🐱 and the word "cat"
//   SIGHT    the: every "the" (among look-alikes)
// All aboard: TOOT TOOT!, off it sails. Someone left behind (WAIT FOR ME!) or a wrong one on board: the boat sinks
// (GLUG GLUG!, ✕) and everyone swims back. 2 trips win, 2 sinkings lose.
(function () {
  const TEXT = {
    name: { en: "All Aboard!" },
    icon: "🛳️",
    howTo: (list) => ({ en: {
      steps: [
        ["👂", list.type === "phonics" ? "The boat wants everything that starts with a letter, like B." : list.type === "letter" ? "The boat wants a letter, like B. Find the big ones AND the little ones!"
          : list.type === "hfw" ? "The boat wants a word, like \"the\". Find them all!" : "The boat wants a word, like \"cat\". Find the pictures AND the words!"],
        ["👆", "Tap everyone who matches. They hop on the boat!"],
        ["🔔", "Is that everyone? Ring the bell! 2 trips win!"],
      ],
      tips: ["Tapped a wrong one? Tap it again and it hops off.", "If someone is left behind, or a wrong one is on board, the boat sinks! Two and you lose.", "Tap the card to hear it again."],
    } }),
    instruction: { en: "ALL\nABOARD!" },
    toot: "TOOT TOOT!", glug: "GLUG GLUG!", few: "WAIT FOR ME!", wrong: "OOPS!", win: "AHOY!",
    bell: "Ring the bell", go: "GO!",
  };
  const NEED = 2, MISSES = 2, SEATS = 6;
  const CSS = `
  .abd { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding:4px 0 6px; }
  .abd-top { flex:none; display:flex; align-items:center; gap:12px; min-height:62px; }
  .abd-card { display:flex; align-items:center; gap:10px; padding:2px 16px; background:#fff; color:#111; border:5px solid #111; border-radius:14px; box-shadow:0 5px 0 #111; font-size:36px; line-height:1.3; cursor:pointer; white-space:nowrap; touch-action:manipulation; }
  .abd-pips { display:flex; flex-direction:column; gap:4px; }
  .abd-row { display:flex; gap:5px; }
  .abd-pip { width:22px; height:22px; border:3px solid #111; border-radius:50%; background:#fff; font-size:12px; line-height:1; display:flex; align-items:center; justify-content:center; }
  .abd-pip.on { background:#7fe0ff; } .abd-pip.on::after { content:"⚓"; }
  .abd-pip.miss { background:#444; } .abd-pip.miss::after { content:"✕"; color:#fff; font-weight:900; }
  .abd-sea { position:relative; flex:1; min-height:0; width:100%; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111; background:linear-gradient(#a5e8ff 0 26%, #35aee0 26%, #1b7fc0); }
  .abd-sun { position:absolute; right:7%; top:4%; width:48px; height:48px; background:#ffd400; border:4px solid #111; border-radius:50%; }
  .abd-wave { position:absolute; left:-40px; right:-40px; height:12px; pointer-events:none; background:radial-gradient(circle at 15px 14px, transparent 12px, rgba(255,255,255,.85) 13px 16px, transparent 17px) 0 0 / 30px 12px repeat-x; animation:abd-wave 2.6s linear infinite; }
  .abd-front { position:absolute; left:0; right:0; top:51%; height:14%; background:linear-gradient(rgba(53,174,224,.94), rgba(35,143,204,.96)); z-index:3; pointer-events:none; }
  /* the ferry */
  .abd-boat { position:absolute; left:50%; top:9%; width:var(--bw); height:46%; margin-left:calc(var(--bw) * -.5); z-index:2; }
  .abd-bob { position:absolute; inset:0; animation:abd-bob 1.5s ease-in-out infinite alternate; transform-origin:50% 90%; }
  .abd-hull { position:absolute; left:0; right:0; bottom:0; height:46%; background:linear-gradient(#ff4d6d 0 62%, #fff 62% 74%, #1b3f8f 74%); border:5px solid #111; border-radius:10px 10px 46% 46% / 10px 10px 100% 100%; }
  .abd-cab { position:absolute; right:7%; bottom:44%; width:21%; height:50%; background:#fff; border:5px solid #111; border-radius:10px 10px 0 0; }
  .abd-fun { position:absolute; right:13%; bottom:92%; width:9%; height:20%; background:linear-gradient(#111 0 30%, #ffb300 30%); border:4px solid #111; }
  .abd-hull .eye { position:absolute; top:8%; width:9%; aspect-ratio:1; background:#fff; border:4px solid #111; border-radius:50%; z-index:2; } .abd-hull .eye.l { left:38%; } .abd-hull .eye.r { left:50%; width:8%; top:12%; }
  .abd-hull .eye i { position:absolute; left:26%; top:26%; width:50%; aspect-ratio:1; background:#111; border-radius:50%; animation:abd-look 1.6s ease-in-out infinite; }
  .abd-hull .mouth { position:absolute; left:42%; width:12%; top:44%; height:14%; background:#5a0f1e; border:3px solid #111; border-radius:0 0 99px 99px; z-index:2; }
  .abd-boat.talk .mouth { animation:abd-talk .16s linear infinite alternate; }
  .abd-boat.sad .mouth { border-radius:99px 99px 0 0; }
  .abd-seats { position:absolute; left:4%; right:30%; bottom:44%; height:0; }
  /* the dock */
  .abd-dock { position:absolute; left:0; right:0; bottom:0; height:37%; z-index:4; border-top:6px solid #111; background:repeating-linear-gradient(90deg, #c98d4e 0 54px, #8a5628 54px 58px); }
  .abd-guy { position:absolute; left:0; top:0; width:var(--gw); height:calc(var(--gz) * 1.18); margin:calc(var(--gz) * -.59) 0 0 calc(var(--gw) * -.5); padding:0; border:none; background:none; font:inherit; color:#111; z-index:6; cursor:pointer; touch-action:manipulation; }
  .abd-guy .tag { position:absolute; left:4%; right:4%; top:0; height:84%; display:flex; align-items:center; justify-content:center; background:#fff; border:4px solid #111; border-radius:28%; font-size:calc(var(--gz) * .5); line-height:1; z-index:1; }
  .abd-guy .leg { position:absolute; bottom:0; width:9%; height:20%; background:#111; } .abd-guy .leg.l { left:28%; } .abd-guy .leg.r { right:28%; }
  .abd-guy .leg::after { content:""; position:absolute; left:-60%; bottom:0; width:220%; height:40%; background:#111; border-radius:99px 99px 0 0; }
  .abd-guy .in { position:absolute; inset:0; animation:abd-sway 1s ease-in-out infinite alternate; animation-delay:var(--dl); transform-origin:50% 100%; }
  .abd-guy.on .tag { background:#fff3b0; }
  .abd-guy.good .tag { box-shadow:0 0 0 5px #fff, 0 0 0 11px #00d36b; } .abd-guy.dim { opacity:.35; }
  .abd-bell { position:absolute; right:2%; top:27%; z-index:7; width:clamp(66px, 15%, 104px); aspect-ratio:1; padding:0; display:flex; flex-direction:column; align-items:center; justify-content:center; background:#1fd65f; border:5px solid #111; border-radius:50%; box-shadow:0 6px 0 #111; font:inherit; font-size:1.3rem; line-height:1; color:#111; cursor:pointer; touch-action:manipulation; }
  .abd-bell span { font-size:1.7em; } .abd-bell:disabled { background:#c9c9c9; opacity:.75; }
  .abd-bell:not(:disabled) { animation:abd-ring 1s ease-in-out infinite; }
  .abd-word { position:absolute; left:50%; top:32%; z-index:9; font-size:2.4rem; color:#ffe95c; -webkit-text-stroke:2px #111; paint-order:stroke fill; text-shadow:0 4px 0 #111; white-space:nowrap; pointer-events:none; animation:abd-word 1.1s ease-out forwards; }
  .abd-word.bad { color:#ff7b7b; }
  .abd-bub { position:absolute; width:18px; height:18px; border:3px solid #fff; border-radius:50%; z-index:5; pointer-events:none; animation:abd-bub .9s ease-out forwards; }
  @media (max-width: 480px) { .abd-top { padding-left:42px; } .abd-card { font-size:30px; } }
  .abd-guy.on .in { scale:var(--sc); }
  @keyframes abd-wave { to { transform:translateX(30px); } }
  @keyframes abd-bob { from { transform:rotate(-1.4deg); } to { transform:rotate(1.4deg) translateY(4px); } }
  @keyframes abd-look { 0%, 100% { transform:translate(-20%, 0); } 50% { transform:translate(20%, -14%); } }
  @keyframes abd-talk { to { transform:scaleY(1.9); } }
  @keyframes abd-sway { from { transform:rotate(-4deg); } to { transform:rotate(4deg); } }
  @keyframes abd-ring { 0%, 100% { transform:scale(1); } 50% { transform:scale(1.08); } }
  @keyframes abd-bub { to { transform:translateY(-70px); opacity:0; } }
  @keyframes abd-word { from { transform:translate(-50%, -50%) scale(.4) rotate(-5deg); } 25% { transform:translate(-50%, -50%) scale(1.12) rotate(-5deg); opacity:1; } 80% { opacity:1; } to { transform:translate(-50%, -90%) rotate(-5deg); opacity:0; } }
  @media (prefers-reduced-motion: reduce) { .abd * { animation:none !important; } .abd-word { transform:translate(-50%, -50%); } }
  `;
  function injectCss() {
    if (document.getElementById("abd-css")) return;
    const s = document.createElement("style"); s.id = "abd-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  registerMicrogame({
    id: "all-aboard",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 22000,
    hardBonusMs: 3000, // (a lot of taps for HARD's clock)
    input: "tap",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1, type = ctx.list.type;
      const { tone, sweep, noise } = ctx.sfx;
      const nameOf = (it) => it.say || it.text.toUpperCase();
      const others = Math.max(2, (speed >= 1.5 ? 5 : 4) - (window.Core.fewer ? 2 : 0)); // how many in the crowd are wrong

      // The trips: { item, label, prompt, right: [{ text, kind, spoken }], wrong: [...] }, 2 to 4 right ones.
      const counts = ctx.shuffle([2, 3, speed >= 1.75 ? 4 : 3]);
      const isIL = (a, b) => [a, b].map((x) => x.toUpperCase()).sort().join("") === "IL";
      function trips() {
        const cycle = (arr, n) => Array.from({ length: n }, (_, i) => arr[i % arr.length]);
        if (type === "phonics") {
          return ctx.items.filter((it) => ctx.phonics.pics(it).length >= 2).slice(0, NEED).map((it) => {
            const set = ctx.phonics.set(it, counts.pop(), others), as = (p) => ({ text: p.emoji, kind: "pic", spoken: p.word });
            return { item: it, label: it.text.toUpperCase(), prompt: nameOf(it), right: set.right.map(as), wrong: set.wrong.map(as) };
          });
        }
        if (type === "letter") { // both cases, starting with either; never I with l
          return ctx.items.slice(0, NEED).map((it) => {
            const both = (o) => ctx.shuffle([o.text.toUpperCase(), o.text.toLowerCase()]).map((t) => ({ text: t, kind: "letter", spoken: nameOf(o) }));
            const no = [...ctx.lowerLookalikes(it).slice(0, 2), ...ctx.pickOptions(it, others + 3)].filter((o, i, a) => o !== it && !isIL(o.text, it.text) && a.indexOf(o) === i);
            return { item: it, label: it.text.toUpperCase(), prompt: nameOf(it), right: cycle(both(it), counts.pop()), wrong: no.slice(0, others).map((o) => both(o)[0]) };
          });
        }
        const word = (o) => ({ text: o.text, kind: "word", spoken: o.say || o.text });
        if (type === "hfw") {
          return ctx.items.slice(0, NEED).map((it) => ({ item: it, label: it.text, prompt: it.say || it.text, right: cycle([word(it)], counts.pop()),
            wrong: ctx.pickOptions(it, others + 1).filter((o) => o !== it).slice(0, others).map(word) }));
        }
        const pool = ctx.items.filter((it) => it.emoji && !it.text.includes(" "));
        const forms = (o) => { const pic = { text: o.emoji, kind: "pic", spoken: o.say || o.text }; return [pic, o.text.length > 7 ? pic : word(o)]; }; // (long words are too small to read on a sign)
        return pool.slice(0, NEED).map((it) => {
          const no = [...ctx.pickOptions(it, 12), ...ctx.shuffle(pool.slice())].filter((o, i, a) => o !== it && o.emoji && o.emoji !== it.emoji && !o.text.includes(" ") && a.indexOf(o) === i);
          return { item: it, label: it.text, prompt: it.say || it.text, right: cycle(forms(it), counts.pop()), wrong: no.slice(0, others).map((o, i) => forms(o)[i % 2]) };
        });
      }
      const T = trips();

      const wrap = document.createElement("div");
      wrap.className = "abd";
      const pip = '<span class="abd-pip"></span>';
      wrap.innerHTML = '<div class="abd-top"><div class="abd-card"><span class="w"></span></div><div class="abd-pips">' +
        `<div class="abd-row hits">${pip.repeat(NEED)}</div><div class="abd-row misses">${pip.repeat(MISSES)}</div></div></div>` +
        '<div class="abd-sea"><div class="abd-sun"></div><div class="abd-wave" style="top:27%"></div>' +
        '<div class="abd-boat"><div class="abd-bob"><div class="abd-fun"></div><div class="abd-cab"></div><div class="abd-seats"></div><div class="abd-hull"><div class="eye l"><i></i></div><div class="eye r"><i></i></div><div class="mouth"></div></div></div></div>' +
        `<div class="abd-front"><div class="abd-wave" style="top:0"></div></div><div class="abd-dock"></div><button class="abd-bell" aria-label="${TEXT.bell}"><span>🔔</span>${TEXT.go}</button></div>`;
      ctx.root.appendChild(wrap);
      const $ = (s) => wrap.querySelector(s);
      const card = $(".abd-card"), sea = $(".abd-sea"), boat = $(".abd-boat"), bell = $(".abd-bell");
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
        // With words in the crowd everyone gets a wide sign (and shrinks a little on the boat, where seats are close).
        const bw = Math.min(W * 0.72, H * 1.05), gw = crowd.some((g) => g.o.kind === "word") ? Math.max(gz, Math.min(W / per * 0.92, gz * 1.9)) : gz;
        sea.style.setProperty("--gw", `${gw}px`); sea.style.setProperty("--sc", Math.min(1, bw * 0.2 / gw));
        sea.style.setProperty("--gz", `${gz}px`); sea.style.setProperty("--bw", `${Math.min(W * 0.72, H * 1.05)}px`);
        place();
      }
      function deal() {
        const t = T[k];
        card.querySelector(".w").textContent = t.label;
        crowd.forEach((g) => g.el.remove());
        aboard = [];
        crowd = ctx.shuffle([...t.right.map((o) => ({ o, right: true })), ...t.wrong.map((o) => ({ o, right: false }))]).map((g, i) => {
          const el = document.createElement("button");
          el.className = "abd-guy";
          el.style.setProperty("--dl", `${-(i * 0.23)}s`);
          el.innerHTML = '<div class="in"><div class="leg l"></div><div class="leg r"></div><div class="tag"></div></div>';
          const tag = el.querySelector(".tag");
          tag.textContent = g.o.text;
          if (g.o.kind === "word") tag.style.fontSize = `min(calc(var(--gz) * .46), calc(var(--gw) * ${(1.16 / g.o.text.length).toFixed(3)}))`;
          el.setAttribute("aria-label", g.o.text);
          sea.appendChild(el);
          const me = { ...g, el, i };
          el.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(me); });
          return me;
        });
        bell.disabled = true;
        layout();
      }
      function shout(ms = 0) {
        ctx.later(() => { if (ctx.ended) return; boat.classList.add("talk"); ctx.say(`${T[k].prompt}! All aboard!`); }, ms);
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
          ctx.say(g.o.spoken);
        }
        bell.disabled = !aboard.length;
        place(300);
      }
      function ring() {
        if (done || busy || ctx.ended || !aboard.length) return;
        busy = true; bell.disabled = true;
        [0, 0.16].forEach((t) => { tone(1568, 0.3, "triangle", 0.14, t); tone(2093, 0.25, "sine", 0.08, t); });
        const ok = crowd.every((g) => g.right === aboard.includes(g));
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
        together([[0, 0], [-W * 0.05, 0], [W * 1.1, 0]], 1500, "ease-in");
        if (last) { done = true; ctx.win(); return; }
        ctx.pauseTimer(2500);
        ctx.later(() => {
          if (done || ctx.ended) return;
          boat.getAnimations().forEach((a) => a.cancel());
          k++; deal();
          boat.animate([{ transform: `translateX(${-W}px)` }, { transform: "none" }], { duration: 650, easing: "ease-out" });
          shout(500);
          ctx.later(() => { busy = false; }, 650);
        }, 1650);
      }
      function sink() {
        const bad = aboard.some((g) => !g.right);
        misses++;
        $(".misses").children[misses - 1].classList.add("miss");
        boat.classList.add("sad");
        word(bad ? TEXT.wrong : TEXT.few, true);
        sweep(500, 70, 0.9, "sine", 0.18); [0.3, 0.45, 0.6, 0.75].forEach((d, i) => sweep(200 + i * 40, 420 + i * 50, 0.09, "sine", 0.14, d));
        together([[0, 0], [0, -H * 0.02], [0, H * 0.5]], 1000, "ease-in");
        if (!bad) crowd.filter((g) => g.right && !aboard.includes(g)).forEach((g) => g.el.querySelector(".in").animate([{ transform: "none" }, { transform: "translateY(-35%)" }, { transform: "none" }], { duration: 330, iterations: 3 })); // (left behind, jumping up and down)
        for (let i = 0; i < 8; i++) ctx.later(() => { const b = document.createElement("div"); b.className = "abd-bub"; b.style.left = `${W * (0.3 + Math.random() * 0.4)}px`; b.style.top = `${H * 0.56}px`; sea.appendChild(b); ctx.later(() => b.remove(), 900); }, 350 + i * 90);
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
        crowd.forEach((g) => { g.el.getAnimations().forEach((a) => a.cancel()); });
        aboard = []; place();
        crowd.forEach((g) => g.el.classList.add(g.right ? "good" : "dim"));
        ctx.say(T[k].prompt);
      }
      function word(text, bad) {
        const e = document.createElement("div");
        e.className = "abd-word" + (bad ? " bad" : ""); e.textContent = text;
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
          for (let n = 0; n < T[r].right.length && !done; n++) {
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
