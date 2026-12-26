// SAUSAGE CHOP — a spelling game (2026-12-26, for the Cosy Cottage; the first spelling game with SLICING). A string of googly-eyed
// letter sausages hangs in the kitchen, with some that don't belong at the ends: M-C-A-T-P. The card shows the picture and a box
// for each letter (sight words: the word, faintly). SWIPE down (or up) through the string to chop the extra ones off: a greedy
// cat catches them. Through an extra sausage or through the string beside it both count, and the ones outside it go too.
// Chop into the word: OUCH!, it springs back together (✕, 3 lose). 3 words win. Words have up to 4 letters.
(function () {
  const TEXT = {
    name: { en: "Sausage Chop" }, icon: "🍢",
    howTo: (list) => ({ en: {
      steps: [list.type === "hfw" ? ["👀", "Look at the word on the card."] : ["👂", "Listen to the word, like \"cat\"."], ["🔍", "Find it in the sausages: m-C-A-T-p. Which ones don't belong?"], ["🔪", "Swipe down to chop off the extra ones! Make 3 words to win!"]],
      tips: ["Tap the card to hear the word again.", "Don't chop the word! OUCH! Three and you lose."],
    } }),
    instruction: { en: "CHOP OFF THE\nEXTRA LETTERS!" }, swipe: "SWIPE!", chop: ["CHOP!", "SNIP!", "WHACK!"], ouch: "OUCH!", yum: ["SIZZLE!", "TASTY!"], win: "SAUSAGE PARTY!",
  };
  const NEED = 3;
  const MORE = "that chat what flat spat brat than then when them scan plan clan span swan slap clap trap snap wrap flap snag flag brag drag stag slam gram cram tram clam bran fled shed sled open spin skin chin thin twin spit quit slit twit knit grid skid slid flip slip clip trip chip ship whip drip skip twig swig brig stop chop shop drop crop flop slot spot shot plot knot trot clog frog flog blog smog spun stun shut glut slug plug drug chug snug club stub grub scum drum plum glum scud stud spud pant cart mart part band land hand sand camp lamp damp ramp want pink wink link sink wind find mint hint lint tint fist list mist bent sent tent went dent rent melt felt belt pelt lend send bend mend tend cold hold gold bold fold told host post most lost cost bust dust just must rust hung sung rung bunk dunk hunk junk sunk bump dump hump jump lump pump farm harm warm bark dark mark park barn cork fork form dorm bush push rush hush mush such much rich wish dish fish with bath path math moth both king ring sing wing sang rang bang hang fang song long gong tank bank sank rank thank mask task cast fast last past vast mast colt bolt half calf hall ball call tall wall fall mall bell sell tell well yell fell bill fill hill kill mill pill till will doll roll full pull bull dull mass pass boss loss moss toss miss kiss less mess loft soft lift gift sift left theft raft daft fact pact duct duck luck suck tuck buck back pack sack rack tack lack neck deck peck pick kick lick sick tick wick rock sock lock dock mock window grain brain drain strain chair hair stair scar start stark cart card yard bone boat coat moat float bloat crown brown frown clown town gown down owl howl fowl growl beef been seed feed need weed seek seem bees teen free".split(" ");
  let known = null; const KNOWN = () => known || (known = new Set([...MORE, ...(window.WORD_LISTS || []).flatMap((l) => l.items.map((i) => i.text.toLowerCase()))]));
  const CSS = `
  .sch .wk-stage { background:repeating-linear-gradient(90deg, rgba(255,255,255,.35) 0 4px, transparent 4px 90px), repeating-linear-gradient(0deg, rgba(255,255,255,.35) 0 4px, transparent 4px 90px), #7fd0c4; }
  .sch-rail { position:absolute; left:0; right:0; top:var(--ry); height:14px; background:#b8c2cf; border:4px solid #111; border-left:0; border-right:0; box-sizing:border-box; }
  .sch-floor { position:absolute; left:0; right:0; bottom:0; height:calc(var(--cz) * .42); background:#e2a55e; border-top:6px solid #111; }
  .sch-s { position:absolute; left:0; top:0; width:var(--sw); height:var(--sh); margin:calc(var(--sh) * -.5) 0 0 calc(var(--sw) * -.5); transition:transform .22s cubic-bezier(.3,1.4,.5,1); z-index:4; pointer-events:none; }
  .sch-s.fall { transition:none; z-index:6; } .sch-s .in { position:absolute; inset:0; transform-origin:50% 0; animation:sch-sway 1.3s ease-in-out infinite alternate; animation-delay:var(--dl); }
  .sch-s .hook { position:absolute; left:50%; bottom:98%; width:5px; margin-left:-2.5px; height:var(--hk); background:#111; }
  .sch-s .link { position:absolute; left:-14%; width:28%; top:46%; height:10%; background:#a8432c; border:4px solid #111; border-radius:99px; box-sizing:border-box; z-index:-1; } .sch-s.first .link { visibility:hidden; }
  .sch-s .meat { position:absolute; inset:0 7%; box-sizing:border-box; background:linear-gradient(90deg, #f0876a, #d9593d); border:5px solid #111; border-radius:99px; display:flex; align-items:center; justify-content:center; padding-top:30%; font-size:calc(var(--sw) * .72); line-height:1; color:#fff; -webkit-text-stroke:.1em #111; paint-order:stroke fill; }
  .sch-s .wk-eye { width:30%; top:9%; border-width:3px; } .sch-s .wk-eye.l { left:19%; } .sch-s .wk-eye.r { right:19%; width:25%; top:11%; }
  .sch-s.ow .in { animation:sch-ow .1s linear infinite alternate; } .sch-s.ow .wk-eye { transform:scale(1.35); } .sch-s.dance .in { animation:sch-dance .26s ease-in-out infinite alternate; } .sch-s.glow .meat { box-shadow:0 0 0 7px #00d36b; }
  .sch-cat { position:absolute; left:50%; bottom:0; width:var(--cz); height:var(--cz); margin-left:calc(var(--cz) * -.5); z-index:3; transition:transform .25s; pointer-events:none; } .sch-cat div { position:absolute; box-sizing:border-box; } .sch-cat .in { inset:0; transform-origin:50% 100%; }
  .sch-cat .ear { top:4%; width:28%; height:36%; background:#ff9a3d; border:5px solid #111; border-radius:20% 80% 10% 10%; } .sch-cat .ear.l { left:10%; transform:rotate(-8deg); } .sch-cat .ear.r { right:10%; border-radius:80% 20% 10% 10%; transform:rotate(8deg); }
  .sch-cat .head { left:5%; right:5%; top:20%; bottom:-14%; background:linear-gradient(90deg, #ff9a3d 0 44%, #e87a1a 44% 48%, #ff9a3d 48% 52%, #e87a1a 52% 56%, #ff9a3d 56%); border:5px solid #111; border-radius:48%; }
  .sch-cat .wk-eye { width:25%; top:26%; } .sch-cat .wk-eye.l { left:21%; } .sch-cat .wk-eye.r { right:21%; width:21%; top:28%; } .sch-cat .wk-eye i { top:8%; animation:none; }
  .sch-cat .nose { left:45%; width:10%; top:52%; height:7%; background:#ff5d86; border:3px solid #111; border-radius:40% 40% 60% 60%; } .sch-cat .mouth { left:30%; width:40%; top:60%; height:16%; background:#7a1022; border:5px solid #111; border-radius:20% 20% 60% 60%; transition:height .12s, top .12s; overflow:hidden; } .sch-cat .mouth::after { content:""; position:absolute; left:18%; right:18%; bottom:-20%; height:62%; background:#ff7d9c; border-radius:50%; }
  .sch-cat.open .mouth { top:50%; height:40%; } .sch-cat.open .nose { top:44%; } .sch-cat.nom .in { animation:sch-nom .16s ease-in-out 3 alternate; }
  .sch-cut { position:absolute; width:9px; margin-left:-4.5px; background:linear-gradient(transparent, #fff 20% 80%, transparent); box-shadow:0 0 14px #fff; border-radius:50%; z-index:9; pointer-events:none; animation:sch-cut .28s ease-out forwards; }
  .sch-kn { position:absolute; left:0; top:0; font-size:calc(var(--sw) * .8); line-height:1; margin:-1em 0 0 -.1em; z-index:10; pointer-events:none; visibility:hidden; }
  @keyframes sch-sway { from { transform:rotate(-2.5deg); } to { transform:rotate(2.5deg); } } @keyframes sch-ow { from { transform:translateX(-7%); } to { transform:translateX(7%); } } @keyframes sch-dance { from { transform:translateY(0) rotate(-6deg); } to { transform:translateY(-12%) rotate(6deg); } }
  @keyframes sch-nom { to { transform:scale(1.07, .9); } } @keyframes sch-cut { from { transform:scaleY(.2); } 40% { transform:scaleY(1.1); opacity:1; } to { opacity:0; } }
  `;
  registerMicrogame({
    id: "sausage-chop", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    skill: "spell", contentTypes: ["cvc", "hfw", "sounds", "vocab"], duration: 16000, hardBonusMs: 3000, input: "slice", tutorial: true,
    start(ctx) {
      const { mk, EYES, spell } = window.WordKit, { tone, sweep, noise } = ctx.sfx, speed = ctx.speed || 1, sayOf = (it) => it.say || it.text;
      const S = spell.items(ctx, NEED), k = window.WordKit.shell(ctx, { id: "sch", css: CSS, need: S.length, misses: 3 });
      mk("sch-rail", k.stage); mk("sch-floor", k.stage);
      const cat = mk("sch-cat", k.stage, `<div class="in"><div class="ear l"></div><div class="ear r"></div><div class="head"></div>${EYES}<div class="nose"></div><div class="mouth"></div></div>`), knife = mk("sch-kn", k.stage); knife.textContent = "🔪";
      let n = 0, done = false, busy = true, slots = [], seq = [], str = [], pre = 0, sw = 80, sh = 130, cz = 160, my = 150, st = null; // str: the sausages still on the string; the first `pre` of them are extra
      const X = (i) => k.W / 2 + (i - (str.length - 1) / 2) * sw;
      const put = (s, x, y, more = "") => { s.x = x; s.y = y; s.el.style.transform = `translate(${x}px, ${y}px)${more}`; };
      const lay = () => str.forEach((s, i) => { s.el.classList.toggle("first", !i); put(s, X(i), my); });
      function size() {
        const m = Math.max(5, seq.length + 2, str.length); sw = Math.min((k.W - 24) / m, k.H * 0.24, 130); sh = Math.min(sw * 1.75, k.H * 0.44); cz = Math.min(k.H * 0.36, k.W * 0.42, 230); my = k.H * 0.1 + sh / 2 + 16;
        k.vars({ "--sw": sw, "--sh": sh, "--cz": cz, "--ry": k.H * 0.04, "--hk": k.H * 0.06 + 8 }); lay();
      }
      // How many extra sausages before and after the word: 1, then 2 (one each end); more from 1.5×. Never a rude word by accident,
      // and never another real word (key + s, kit + e).
      function extras(w) {
        const total = Math.max(1, (w ? 2 : 1) + (speed >= 1.5 ? 1 : 0) - (window.Core.fewer ? 1 : 0)), left = total === 1 ? (Math.random() < 0.5 ? 1 : 0) : total === 2 ? 1 : 1 + (Math.random() < 0.5 ? 1 : 0);
        for (let t = 0; t < 30; t++) {
          const l = ctx.shuffle(spell.wrong(ctx, seq[0], seq, total + 4, speed >= 1.5)).slice(0, total), a = l.slice(0, left), b = l.slice(left);
          const w0 = seq.join(""), real = (a.length && KNOWN().has(a[a.length - 1] + w0)) || (b.length && (/[sey]/.test(b[0]) || KNOWN().has(w0 + b[0])));
          if (!real && !spell.rude([...a, ...seq, ...b].join(""), w0)) return { a, b };
        }
        return { a: ["z"], b: [] };
      }
      function deal() {
        const it = S[n]; k.stage.querySelectorAll(".sch-s").forEach((e) => e.remove());
        seq = it.text.split(""); slots = spell.boxes(k.card, it, ctx.list.type === "hfw"); slots[0].classList.remove("now");
        const { a, b } = extras(n); pre = a.length;
        str = [...a, ...seq, ...b].map((l, i) => { const el = mk("sch-s", k.stage, `<div class="in"><div class="hook"></div><div class="link"></div><div class="meat"></div>${EYES}</div>`); el.querySelector(".meat").textContent = l; el.style.setProperty("--dl", `${-i * 0.3}s`); return { el, l }; });
        size(); busy = false; ctx.pauseTimer(0); ctx.say(sayOf(it));
      }
      // Chopped at x. Through a sausage's middle: that sausage; near its edge: the string between two.
      function chop(x) {
        const p = (x - X(0)) / sw + 0.5, len = str.length, end = pre + seq.length; // (p: 0 = the left end, 1 = between the 1st and 2nd…)
        if (p < 0.05 || p > len - 0.05 || busy || done || ctx.ended) return;
        const edge = Math.round(p), onEdge = Math.abs(p - edge) < 0.18, i = Math.floor(p);
        const line = mk("sch-cut", k.stage); line.style.cssText = `left:${x}px;top:${my - sh * 0.7}px;height:${sh * 1.4}px`; ctx.later(() => line.remove(), 300); noise(0.12, "highpass", 3000, 6000, 0.25);
        let L = 0, R = 0; // (how many go from each end)
        if (onEdge) { if (edge <= 0 || edge >= len) return; if (edge <= pre) L = edge; else if (edge >= end) R = len - edge; }
        else if (i < pre) L = i + 1; else if (i >= end) R = len - i;
        busy = true; ctx.pauseTimer(6000);
        if (!L && !R) { ouch(onEdge ? edge : i + 0.5); return; }
        const off = L ? str.splice(0, L) : str.splice(len - R, R); pre -= L;
        k.word(TEXT.chop[Math.floor(Math.random() * 3)]); feed(off);
        const word = str.length === seq.length;
        ctx.later(() => { if (done || ctx.ended) return; lay(); if (!word) ctx.later(() => { if (!done) { busy = false; ctx.pauseTimer(0); } }, 240); }, 200);
        if (word) { if (n + 1 >= S.length) { done = true; ctx.freezeTimer(); } ctx.later(made, 650); }
      }
      function feed(off) { // down they go, into the cat
        const cx = off.reduce((a, s) => a + s.x, 0) / off.length; cat.style.transform = `translateX(${(cx - k.W / 2) * 0.9}px)`; cat.classList.add("open"); sweep(700, 180, 0.4, "sine", 0.12);
        off.forEach((s, i) => { s.el.classList.add("fall"); s.el.querySelector(".hook").remove(); const to = k.W / 2 + (cx - k.W / 2) * 0.9;
          s.el.animate([{ transform: `translate(${s.x}px, ${s.y}px)` }, { transform: `translate(${(s.x + to) / 2}px, ${s.y - sh * 0.2}px) rotate(60deg)`, offset: 0.35 }, { transform: `translate(${to}px, ${k.H - cz * 0.3}px) rotate(220deg) scale(.3)` }], { duration: 460 + i * 70, easing: "ease-in", fill: "forwards" }); ctx.later(() => s.el.remove(), 450 + i * 70); });
        ctx.later(() => { cat.classList.remove("open"); cat.classList.add("nom"); [0, 0.12, 0.24].forEach((d) => noise(0.06, "lowpass", 900, 300, 0.35, d)); ctx.later(() => cat.classList.remove("nom"), 500); }, 540);
      }
      function ouch(at) {
        const last = k.miss(); k.word(TEXT.ouch, true); sweep(900, 300, 0.3, "square", 0.09); str.forEach((s, i) => { s.el.classList.add("ow"); put(s, X(i) + (i + 0.5 < at + 0.01 ? -1 : 1) * sw * 0.16, my); });
        if (last) { done = true; ctx.lose(); ctx.later(() => { str.forEach((s) => s.el.classList.remove("ow")); lay(); reveal(); }, 600); return; }
        ctx.later(() => { if (ctx.ended) return; str.forEach((s) => s.el.classList.remove("ow")); lay(); busy = false; ctx.pauseTimer(0); }, 750);
      }
      function made() {
        const over = done; k.hit(); spell.show(slots, seq); str.forEach((s) => s.el.classList.add("dance")); ctx.say(sayOf(S[n]) + "!"); noise(0.5, "highpass", 4000, 6000, 0.08); [523, 659, 784].forEach((f, i) => tone(f, 0.12, "triangle", 0.09, 0.1 + i * 0.09));
        if (over) { k.word(TEXT.win); k.party(); k.win(1500); return; }
        k.word(TEXT.yum[n % 2]); ctx.later(() => { if (done || ctx.ended) return; n++; cat.style.transform = ""; deal(); }, 1300);
      }
      function reveal() { spell.show(slots, seq); str.slice(pre, pre + seq.length).forEach((s) => s.el.classList.add("glow")); ctx.later(() => ctx.say(sayOf(S[n])), 500); }
      // A chop: half the string's height, up or down, in one go. One chop per swipe through it.
      const inBand = (y) => Math.max(my - sh * 0.5, Math.min(my + sh * 0.5, y));
      k.stage.addEventListener("pointerdown", (e) => {
        e.preventDefault(); if (st) return; const p = k.xy(e.clientX, e.clientY); st = { id: e.pointerId, x0: p.x, y0: inBand(p.y), x: p.x, y: p.y, far: 0, used: false };
        try { k.stage.setPointerCapture(e.pointerId); } catch (err) { /* the tutorial's finger isn't a real pointer */ }
        knife.style.visibility = "visible"; knife.style.transform = `translate(${p.x}px, ${p.y}px)`;
      });
      k.stage.addEventListener("pointermove", (e) => {
        if (!st || e.pointerId !== st.id) return;
        const p = k.xy(e.clientX, e.clientY), y = inBand(p.y), out = Math.abs(p.y - my) >= sh * 0.5; st.far += Math.hypot(p.x - st.x, p.y - st.y);
        // (outside the string, or while it's busy, the swipe starts afresh; the x is where it crosses the band)
        if (!st.used && !busy && Math.abs(y - st.y0) >= sh * 0.5) { const f = p.y === st.y ? 1 : Math.max(0, Math.min(1, (my - st.y) / (p.y - st.y))); st.used = true; chop(st.y === p.y ? p.x : out ? st.x + (p.x - st.x) * f : (st.x0 + p.x) / 2); }
        else if (out || busy) { st.x0 = p.x; st.y0 = y; if (out) st.used = false; }
        st.x = p.x; st.y = p.y; knife.style.transform = `translate(${p.x}px, ${p.y}px)`;
      });
      const up = (e) => { if (!st || e.pointerId !== st.id) return; if (st.far < 14 && !busy && !done) k.word(TEXT.swipe); st = null; knife.style.visibility = "hidden"; };
      k.stage.addEventListener("pointerup", up); k.stage.addEventListener("pointercancel", up);
      k.card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!done) ctx.say(sayOf(S[n])); });
      const stop = k.fit(size);
      ctx.onTimeout(() => { done = true; reveal(); });
      deal(); ctx.reveal(k.card);
      ctx.tutorial(S, async (f) => {
        const spot = (i, up) => () => { const g = ctx.root.getBoundingClientRect(), r = k.stage.getBoundingClientRect(); return { x: r.left - g.left + k.stage.clientLeft + X(0) + (i - 0.5) * sw, y: r.top - g.top + k.stage.clientTop + my + sh * (up ? -0.75 : 0.75) }; };
        for (let w = 0; w < S.length && !done; w++) {
          await f.until(() => !busy && n === w, 5000); await f.point(k.card, 500);
          for (let t = 0; t < 4 && k.hits <= w && !done; t++) {
            await f.until(() => !busy, 2000); if (str.length === seq.length) break;
            const i = pre || pre + seq.length; await f.slice(spot(i, true), spot(i, false), 320); await wait0(f);
          }
          await f.until(() => k.hits > w, 2500); await f.step();
        }
      });
      const wait0 = (f) => f.until(() => !busy || done, 1500);
      return () => { done = true; stop(); };
    },
  });
})();
