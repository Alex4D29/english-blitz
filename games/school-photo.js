// MONSTER SCHOOL PHOTO — a spelling game (2026-12-26, for the Toy Nursery; the first UNSCRAMBLING one; your pick over a washing line).
// Googly-eyed monsters line up for the class photo with a letter sign each, but they're in the wrong order: T-C-A. Drag one onto
// another (or tap one, then the other) and they swap. When it spells the word: CHEEEESE!, FLASH!, and they all pull silly faces.
// Nothing loses but the clock, and then the photo is a disaster: one's picking its nose, one's facing the wrong way, one has fallen over.
// 2 words (3 was too many: you, 2026-12-26): the first is one swap away, then more. Signs are green in the right place and red in
// the wrong one (not on HARD). 3 or 4 letters.
(function () {
  const TEXT = {
    name: { en: "Monster School Photo" }, icon: "📸",
    howTo: (list) => ({ en: {
      steps: [list.type === "hfw" ? ["👀", "Look at the word on the card."] : ["👂", "Listen to the word, like \"cat\"."], ["👾", "The monsters are in the wrong order: t, c, a!"], ["👆", "Drag a monster onto another one to swap them. Spell the word and say CHEESE!"]],
      tips: ["Tap the card to hear the word again.", "Green sign: the right place! Red sign: the wrong place!", "Be quick, or the photo will be a disaster!"],
    } }),
    instruction: { en: "SWAP THE\nMONSTERS!" }, cheese: "CHEEEESE!", cheeseSay: "Cheese!", win: "WHAT A PHOTO!", oops: "OH NO!",
  };
  const NEED = 2, COL = ["#ff6b6b", "#4db8ff", "#7ed957", "#c58bff", "#ffb52e", "#ff8fd0"];
  const CSS = `
  .pho .wk-stage { background:linear-gradient(#bfe3c6 0 66%, #111 66% 67.2%, #c98d55 67.2%); }
  .pho-board { position:absolute; left:8%; right:8%; top:4%; height:34%; background:#2f6b4f; border:9px solid #a8703a; border-radius:10px; box-shadow:0 0 0 4px #111; }
  .pho-m { position:absolute; left:0; top:0; width:1em; height:1.3em; margin:-.65em 0 0 -.5em; font-size:var(--mz); cursor:grab; transition:transform .28s cubic-bezier(.3,1.4,.5,1); z-index:3; } .pho-m.held { transition:none; z-index:9; cursor:grabbing; }
  .pho-m .in { position:absolute; inset:0; transform-origin:50% 100%; animation:pho-idle .8s ease-in-out infinite alternate; animation-delay:var(--dl); } .pho-m .in div { position:absolute; box-sizing:border-box; }
  .pho-m .foot { bottom:0; width:.2em; height:.12em; background:var(--c); border:5px solid #111; border-radius:50% 50% 20% 20%; } .pho-m .foot.l { left:24%; } .pho-m .foot.r { right:24%; }
  .pho-m .bod { left:12%; right:12%; top:16%; bottom:5%; background:var(--c); border:5px solid #111; border-radius:46% 46% 34% 34%; }
  .pho-m .top.horn { top:7%; width:.15em; height:.22em; background:#fff3c4; border:5px solid #111; border-radius:80% 20% 0 0; } .pho-m .top.horn.l { left:23%; } .pho-m .top.horn.r { right:23%; border-radius:20% 80% 0 0; }
  .pho-m .top.ball { top:3%; width:.06em; height:.2em; background:#111; } .pho-m .top.ball.l { left:35%; } .pho-m .top.ball.r { right:35%; } .pho-m .top.ball::before { content:""; position:absolute; left:50%; top:-.06em; width:.13em; height:.13em; margin-left:-.065em; background:var(--c); border:4px solid #111; border-radius:50%; box-sizing:border-box; }
  .pho-m .top.ear { top:10%; width:.25em; height:.25em; background:var(--c); border:5px solid #111; border-radius:50%; } .pho-m .top.ear.l { left:11%; } .pho-m .top.ear.r { right:11%; }
  .pho-m .wk-eye { width:.23em; top:23%; height:auto; z-index:3; } .pho-m .wk-eye.l { left:26%; } .pho-m .wk-eye.r { right:26%; width:.19em; top:24.5%; }
  .pho-m .mouth { left:32%; width:36%; top:42%; height:9%; background:#7a1022; border:4px solid #111; border-radius:10% 10% 99px 99px; z-index:3; overflow:hidden; } .pho-m .tongue { left:42%; width:20%; top:48%; height:17%; background:#ff7d9c; border:4px solid #111; border-radius:20% 20% 99px 99px; z-index:6; visibility:hidden; }
  .pho-m .sign { left:17%; right:17%; top:55%; height:36%; background:#fff; border:5px solid #111; border-radius:.06em; z-index:5; display:flex; align-items:center; justify-content:center; color:#111; } .pho-m .sign span { font-size:.42em; line-height:1; } .pho-m.good .sign { background:#5dff94; } .pho-m.bad .sign { background:#ff9c9c; }
  .pho-m .paw { top:66%; width:.14em; height:.14em; background:var(--c); border:4px solid #111; border-radius:50%; z-index:6; } .pho-m .paw.l { left:9%; } .pho-m .paw.r { right:9%; }
  .pho-m.held .in { animation:pho-kick .14s linear infinite alternate; } .pho-m.sel .sign, .pho-m.aim .sign { box-shadow:0 0 0 8px #ffe95c; }
  .pho-m.silly .tongue { visibility:visible; } .pho-m.silly .mouth { height:14%; } .pho-m.silly .wk-eye i { animation:none; left:46%; top:34%; } .pho-m.silly .wk-eye.r i { left:4%; } .pho-m.silly .wk-eye { transform:scale(1.18); } .pho-m.silly .in { animation:pho-silly .28s ease-in-out infinite alternate; }
  .pho-m.nose .paw.r { top:37%; right:40%; z-index:8; } .pho-m.nose .in { animation:none; } .pho-m.nose .wk-eye i { animation:none; left:46%; top:44%; } .pho-m.nose .wk-eye.r i { left:8%; }
  .pho-m.back .in { animation:none; } .pho-m.back .wk-eye, .pho-m.back .mouth, .pho-m.back .sign, .pho-m.back .paw { visibility:hidden; } .pho-m.back .tail { visibility:visible; } .pho-m .tail { left:40%; width:20%; top:74%; height:13%; background:#fff; border:4px solid #111; border-radius:50%; z-index:6; visibility:hidden; }
  .pho-m.flop .in { animation:none; transform:translateY(-6%) rotate(-84deg); transition:transform .3s ease-in; }
  .pho-cam { position:absolute; left:50%; bottom:-4px; width:var(--cz); height:calc(var(--cz) * .72); margin-left:calc(var(--cz) * -.5); z-index:10; pointer-events:none; } .pho-cam div { position:absolute; box-sizing:border-box; } .pho-cam .box { inset:22% 0 0; background:#3b3b46; border:5px solid #111; border-radius:14px 14px 0 0; } .pho-cam .bulb { left:8%; width:26%; top:0; height:26%; background:#fff3b8; border:5px solid #111; border-radius:8px 8px 0 0; } .pho-cam .lens { left:31%; width:38%; aspect-ratio:1; top:32%; background:#fff; border:6px solid #111; border-radius:50%; } .pho-cam .lens i { position:absolute; left:24%; top:24%; width:52%; aspect-ratio:1; background:#111; border-radius:50%; animation:wk-look 1.2s ease-in-out infinite; } .pho-cam.snap { animation:pho-snap .2s ease-out; }
  .pho-flash { position:absolute; inset:0; background:#fff; z-index:20; pointer-events:none; animation:pho-flash .55s ease-out forwards; }
  .pho-print { position:absolute; inset:0; z-index:12; pointer-events:none; border:clamp(12px, 2.4vw, 26px) solid #fff; border-bottom-width:clamp(46px, 8vw, 78px); box-shadow:inset 0 0 0 4px #111; animation:pho-print .3s ease-out; } .pho-print > span { position:absolute; left:0; right:0; top:100%; height:clamp(46px, 8vw, 78px); display:flex; align-items:center; justify-content:center; gap:.3em; font-size:clamp(26px, 5vw, 48px); line-height:1; color:#111; }
  @keyframes pho-idle { from { transform:scale(1); } to { transform:scale(1.02, .97); } } @keyframes pho-kick { from { transform:rotate(-6deg); } to { transform:rotate(6deg); } } @keyframes pho-silly { from { transform:rotate(-7deg); } to { transform:rotate(7deg) translateY(-3%); } } @keyframes pho-snap { 50% { transform:scale(1.15, .85); } } @keyframes pho-flash { from { opacity:1; } to { opacity:0; } } @keyframes pho-print { from { transform:scale(1.12); } }
  `;
  registerMicrogame({
    id: "school-photo", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    skill: "spell", contentTypes: ["cvc", "hfw", "sounds", "vocab"], duration: 22000, hardBonusMs: 5000, input: "drag", tutorial: true,
    start(ctx) {
      const { mk, EYES, spell, drag } = window.WordKit, { tone, sweep, noise } = ctx.sfx, sayOf = (it) => it.say || it.text, easy = (ctx.speed || 1) < 2;
      const fit = ctx.items.filter((it) => it.text.length > 2 && new Set(it.text).size > 1), S = spell.items(Object.assign(Object.create(ctx), { items: fit.length >= NEED ? fit : ctx.items }), NEED); // (no 2-letter words: one swap and it's over)
      const k = window.WordKit.shell(ctx, { id: "pho", css: CSS, need: S.length, misses: 0 });
      mk("pho-board", k.stage); const cam = mk("pho-cam", k.stage, '<div class="bulb"></div><div class="box"></div><div class="lens"><i></i></div>');
      window.Core.scenery(k.stage.querySelector(".pho-board"), [["chalk", 50, 96, 100, { h: 92, fit: true }]]);
      let n = 0, done = false, busy = true, row = [], seq = [], slots = [], mz = 160, my = 200, sel = null;
      const X = (i) => k.W / 2 + (i - (row.length - 1) / 2) * Math.min((k.W - 60) / row.length, mz * 1.12);
      const put = (m, x, y) => { m.el.style.transform = `translate(${x}px, ${y}px)`; };
      const lay = () => row.forEach((m, i) => { if (!m.held) put(m, X(i), my); m.el.classList.toggle("good", easy && m.l === seq[i]); m.el.classList.toggle("bad", easy && !done && m.l !== seq[i]); });
      const size = () => { mz = Math.min((k.W - 60) / Math.max(3, row.length) * 0.96, k.H * 0.56, 330); const cz = Math.min(k.H * 0.2, 130); my = Math.max(mz * 0.68, (k.H - cz * 0.6) * 0.52); k.vars({ "--mz": mz, "--cz": cz }); lay(); };
      const stop = k.fit(() => { if (row.length) size(); });
      const spelt = () => row.every((m, i) => m.l === seq[i]);
      // Muddled: exactly two in the wrong place (one swap) for the first word, more after that. Not a real word or a rude one if it can be helped.
      function muddle(w, more) {
        let best = null, top = -1;
        for (let t = 0; t < 80; t++) {
          const o = ctx.shuffle(w.split("")), off = o.filter((l, i) => l !== w[i]).length, s = o.join(""); if (!off || spell.rude(s, w)) continue;
          const score = (more ? off > 2 : off === 2) * 2 + !spell.real(s); if (score > top) { top = score; best = o; }
        }
        return best || w.split("").reverse();
      }
      function deal() {
        const it = S[n]; row.forEach((m) => m.el.remove()); k.stage.querySelectorAll(".pho-print").forEach((e) => e.remove()); sel = null;
        seq = it.text.split(""); slots = spell.boxes(k.card, it, ctx.list.type === "hfw"); slots[0].classList.remove("now"); const cols = ctx.shuffle(COL.slice()), tops = ctx.shuffle(["horn", "ball", "ear"]);
        row = muddle(it.text, n > 0).map((l, i) => {
          const t = tops[i % 3], el = mk("pho-m", k.stage, `<div class="in"><div class="foot l"></div><div class="foot r"></div><div class="top ${t} l"></div><div class="top ${t} r"></div><div class="bod"></div>${EYES}<div class="mouth"></div><div class="tongue"></div><div class="tail"></div><div class="sign"><span></span></div><div class="paw l"></div><div class="paw r"></div></div>`), m = { el, l };
          el.querySelector(".sign span").textContent = l; el.setAttribute("aria-label", l); el.style.setProperty("--c", cols[i % 6]); el.style.setProperty("--dl", `${-i * 0.3}s`);
          const near = (x, y) => { let j = 0; row.forEach((_, q) => { if (Math.abs(X(q) - x) < Math.abs(X(j) - x)) j = q; }); return Math.abs(y - my) < mz * 1.1 ? j : -1; };
          const drop = () => { m.held = false; el.classList.remove("held"); row.forEach((q) => q.el.classList.remove("aim")); };
          drag(k, el, { can: () => !busy && !done && !ctx.ended && !row.some((q) => q.held), start: () => { m.held = true; el.classList.add("held"); tone(420, 0.06, "square", 0.05); },
            move: (x, y) => { put(m, x, y); const j = near(x, y); row.forEach((q, i2) => q.el.classList.toggle("aim", i2 === j && q !== m)); }, cancel: () => { drop(); lay(); },
            end: (x, y, moved) => {
              drop(); if (busy || done || ctx.ended) { lay(); return; }
              if (!moved) { // tap one, then the other
                if (sel && sel !== m) { const o = sel; pick(null); swap(row.indexOf(o), row.indexOf(m)); } else { pick(sel === m ? null : m); lay(); } return;
              }
              pick(null); const j = near(x, y), i2 = row.indexOf(m); if (j >= 0 && j !== i2) swap(i2, j); else lay();
            } });
          return m;
        });
        size(); if (!n) { busy = false; ctx.pauseTimer(0); ctx.say(sayOf(it)); return; }
        // The next word: big in the middle first, like at the start (as in Letter Swap Wizard), and the clock waits.
        const ms = ctx.showAgain(k.card); ctx.pauseTimer(ms + 200); ctx.say(sayOf(it)); ctx.later(() => { if (!done && !ctx.ended) { busy = false; ctx.pauseTimer(0); } }, ms);
      }
      function pick(m) { if (sel) sel.el.classList.remove("sel"); sel = m; if (m) m.el.classList.add("sel"); }
      function swap(i, j) {
        [row[i], row[j]] = [row[j], row[i]]; lay(); sweep(300, 640, 0.14, "sine", 0.12); noise(0.1, "bandpass", 900, 1800, 0.12, 0.05);
        if (!spelt()) return;
        busy = true; const last = n + 1 >= S.length; if (last) { done = true; ctx.freezeTimer(); } else ctx.pauseTimer(6000);
        ctx.later(() => { k.word(TEXT.cheese); ctx.say(TEXT.cheeseSay); }, 260);
        ctx.later(() => {
          row.forEach((m) => { m.el.classList.remove("good"); m.el.classList.add("silly"); }); snap(false); spell.show(slots, seq); k.hit(); [523, 659, 784].forEach((f, q) => tone(f, 0.12, "triangle", 0.09, 0.15 + q * 0.09)); ctx.later(() => ctx.say(sayOf(S[n]) + "!"), 250);
          if (last) { ctx.later(() => { k.word(TEXT.win); k.party(); }, 300); k.win(1900); return; }
          ctx.later(() => { if (done || ctx.ended) return; n++; deal(); }, 1700);
        }, 1050);
      }
      // FLASH! The scene becomes a printed photo with the word under it.
      function snap(bad) {
        cam.classList.add("snap"); ctx.later(() => cam.classList.remove("snap"), 220); const fl = mk("pho-flash", k.stage); ctx.later(() => fl.remove(), 560); noise(0.08, "highpass", 3000, 6000, 0.3); tone(1900, 0.04, "square", 0.08, 0.06);
        const cap = mk("", mk("pho-print", k.stage)), it = S[n]; cap.outerHTML = "<span></span>"; const c = k.stage.querySelector(".pho-print > span");
        if (it.emoji) { const e = document.createElement("i"); e.style.fontStyle = "normal"; e.textContent = it.emoji; c.appendChild(e); } c.append(it.text); if (bad) k.word(TEXT.oops, true);
      }
      ctx.onTimeout(() => {
        if (done) return; done = true; busy = true; pick(null); row.forEach((m) => { m.held = false; m.el.classList.remove("held", "aim", "good"); });
        ["nose", "back", "flop"].forEach((c, i) => { if (row[i]) row[i].el.classList.add(c); }); lay(); snap(true); spell.show(slots, seq); ctx.later(() => ctx.say(sayOf(S[n])), 500);
      });
      k.card.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!done) ctx.say(sayOf(S[n])); });
      deal(); ctx.reveal(k.card);
      ctx.tutorial(S, async (f) => {
        for (let w = 0; w < S.length && !done; w++) {
          await f.until(() => !busy && n === w, 5000); await f.point(k.card, 500);
          for (let t = 0; t < 6 && k.hits <= w && !busy && !done; t++) {
            const i = row.findIndex((m, q) => m.l !== seq[q]); if (i < 0) break;
            const j = row.findIndex((m, q) => q !== i && m.l === seq[i] && m.l !== seq[q]); await f.drag(row[j].el, row[i].el, 800);
          }
          await f.until(() => k.hits > w, 3000); await f.step();
        }
      });
      return () => { done = true; stop(); };
    },
  });
})();
