// SAUSAGE CHOP — a spelling game (2026-12-26, for the Cosy Cottage; the first spelling game with SLICING). A string of googly-eyed
// letter sausages hangs in the kitchen, with some that don't belong at the ends: M-C-A-T-P. The card shows the picture and a box
// for each letter (sight words: the word, faintly). SWIPE through a letter that doesn't belong and that sausage falls off: a greedy
// cat catches it. Swipe through a letter of the word: OUCH! (✕, 3 lose). 3 words win. Words have up to 4 letters.
// Any direction counts, the sausage under the finger lights up, and close to the edge of the word the extra letter always
// gets the cut (you, 2026-12-26: it wasn't clear where to slice, and the last letter's cut hit the one before it).
(function () {
  const TEXT = {
    name: { en: "Sausage Chop" }, icon: "🍢",
    howTo: (list) => ({ en: {
      steps: [list.type === "hfw" ? ["👀", "Look at the word on the card."] : ["👂", "Listen to the word, like \"cat\"."], ["🔍", "Find it in the sausages: m-C-A-T-p. Which ones don't belong?"], ["🔪", "Swipe right through those letters to slice them off! Make 3 words to win!"]],
      tips: ["Tap the card to hear the word again.", "Don't slice the word! OUCH! Three and you lose."],
    } }),
    instruction: { en: "SLICE OFF THE\nEXTRA LETTERS!" }, swipe: "SWIPE!", chop: ["CHOP!", "SNIP!", "WHACK!"], ouch: "OUCH!", yum: ["SIZZLE!", "TASTY!"], win: "SAUSAGE PARTY!",
  };
  const NEED = 3, EDGE = 0.28; // (EDGE: how far into the word, in sausages, still counts as the extra one next to it)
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
  .sch-tr { position:absolute; width:16px; height:16px; margin:-8px; background:#fff; border-radius:50%; z-index:9; pointer-events:none; animation:sch-tr .28s linear forwards; } @keyframes sch-tr { to { transform:scale(.1); opacity:0; } }
  .sch-s.touch .meat { background:linear-gradient(90deg, #ffd0bd, #ff9a7d); }
  @keyframes sch-sway { from { transform:rotate(-2.5deg); } to { transform:rotate(2.5deg); } } @keyframes sch-ow { from { transform:translateX(-7%); } to { transform:translateX(7%); } } @keyframes sch-dance { from { transform:translateY(0) rotate(-6deg); } to { transform:translateY(-12%) rotate(6deg); } }
  @keyframes sch-nom { to { transform:scale(1.07, .9); } } @keyframes sch-cut { from { transform:scaleY(.2); } 40% { transform:scaleY(1.1); opacity:1; } to { opacity:0; } }
  `;
  registerMicrogame({
    id: "sausage-chop", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    skill: "spell", contentTypes: ["cvc", "hfw", "sounds", "vocab"], duration: 20000, hardBonusMs: 3000, input: "slice", tutorial: true,
    start(ctx) {
      const { mk, EYES, spell } = window.WordKit, { tone, sweep, noise } = ctx.sfx, speed = ctx.speed || 1, sayOf = (it) => it.say || it.text;
      const S = spell.items(ctx, NEED), k = window.WordKit.shell(ctx, { id: "sch", css: CSS, need: S.length, misses: 3 });
      mk("sch-rail", k.stage); mk("sch-floor", k.stage);
      const cat = mk("sch-cat", k.stage, `<div class="in"><div class="ear l"></div><div class="ear r"></div><div class="head"></div>${EYES}<div class="nose"></div><div class="mouth"></div></div>`);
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
          const w0 = seq.join(""), real = (a.length && spell.real(a[a.length - 1] + w0)) || (b.length && (/[sey]/.test(b[0]) || spell.real(w0 + b[0])));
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
      // Which sausage is at x? Near the edge of the word, the extra one next to it gets the benefit of the doubt.
      function which(x, y) {
        const p = (x - X(0)) / sw + 0.5, len = str.length, end = pre + seq.length; if (p < -0.2 || p > len + 0.2 || Math.abs(y - my) > sh * 0.56) return -1;
        const i = Math.max(0, Math.min(len - 1, Math.floor(p)));
        return i === pre && pre > 0 && p - i < EDGE ? i - 1 : i === end - 1 && end < len && i + 1 - p < EDGE ? i + 1 : i;
      }
      const isWord = (i) => i >= pre && i < pre + seq.length;
      function chop(i) {
        if (busy || done || ctx.ended) return;
        const line = mk("sch-cut", k.stage); line.style.cssText = `left:${X(i)}px;top:${my - sh * 0.7}px;height:${sh * 1.4}px`; ctx.later(() => line.remove(), 300); noise(0.12, "highpass", 3000, 6000, 0.25);
        busy = true; ctx.pauseTimer(6000);
        if (isWord(i)) { ouch(i + 0.5); return; }
        const off = str.splice(i, 1); if (i < pre) pre--;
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
      // The finger must travel far enough inside ONE sausage (further for a letter of the word, so brushing it is fine). One cut per swipe.
      const touch = (s) => { if (st && st.on !== s) { if (st.on) st.on.el.classList.remove("touch"); st.on = s; st.in = 0; if (s) s.el.classList.add("touch"); } };
      k.stage.addEventListener("pointerdown", (e) => {
        e.preventDefault(); if (st) return; const p = k.xy(e.clientX, e.clientY); st = { id: e.pointerId, x: p.x, y: p.y, far: 0, in: 0, on: null, used: false };
        try { k.stage.setPointerCapture(e.pointerId); } catch (err) { /* the tutorial's finger isn't a real pointer */ }
      });
      k.stage.addEventListener("pointermove", (e) => {
        if (!st || e.pointerId !== st.id) return;
        const p = k.xy(e.clientX, e.clientY), d = Math.hypot(p.x - st.x, p.y - st.y), m = Math.max(1, Math.ceil(d / 6)), x0 = st.x, y0 = st.y; st.far += d; st.x = p.x; st.y = p.y;
        const t = mk("sch-tr", k.stage); t.style.left = `${p.x}px`; t.style.top = `${p.y}px`; ctx.later(() => t.remove(), 280);
        for (let q = 1; q <= m && !st.used && !busy && !done; q++) { // (in small steps: a fast swipe jumps)
          const i = which(x0 + (p.x - x0) * q / m, y0 + (p.y - y0) * q / m); touch(i < 0 ? null : str[i]); if (i < 0) continue;
          st.in += d / m; if (st.in >= sw * (isWord(i) ? 1.1 : 0.7)) { st.used = true; touch(null); chop(i); }
        }
      });
      const up = (e) => { if (!st || e.pointerId !== st.id) return; if (!st.used && !busy && !done && (st.far < 14 || st.on)) k.word(TEXT.swipe); touch(null); st = null; };
      k.stage.addEventListener("pointerup", up); k.stage.addEventListener("pointercancel", up);
      k.card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!done) ctx.say(sayOf(S[n])); });
      const stop = k.fit(size);
      ctx.onTimeout(() => { done = true; reveal(); });
      deal(); ctx.reveal(k.card);
      ctx.tutorial(S, async (f) => {
        const spot = (i, up) => () => { const g = ctx.root.getBoundingClientRect(), r = k.stage.getBoundingClientRect(); return { x: r.left - g.left + k.stage.clientLeft + X(i), y: r.top - g.top + k.stage.clientTop + my + sh * (up ? -0.75 : 0.75) }; };
        for (let w = 0; w < S.length && !done; w++) {
          await f.until(() => !busy && n === w, 5000); await f.point(k.card, 500);
          for (let t = 0; t < 4 && k.hits <= w && !done; t++) {
            await f.until(() => !busy, 2000); if (str.length === seq.length) break;
            const i = pre ? 0 : str.length - 1; await f.slice(spot(i, true), spot(i, false), 320); await wait0(f);
          }
          await f.until(() => k.hits > w, 2500); await f.step();
        }
      });
      const wait0 = (f) => f.until(() => !busy || done, 1500);
      return () => { done = true; stop(); };
    },
  });
})();
