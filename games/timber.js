// TIMBER! (2026-12-29): a rhythm game (`choiceSteps`, 3 rounds) with sawing. Tall trees stand in a wood, each with an answer nailed
// to its trunk. Saw back and forth across the right one: TIMBER! it crashes down, and a surprised squirrel floats down on a
// leaf. Saw a wrong one and a beehive falls out: BZZZZ! the bees chase you (✕, 2 lose). A tap shows SAW! (`WordKit.rub`).
(function () {
  const NEED = 3, SAW = 8, WRONG = 2.2, TAP = 0.3; // (in trunk widths of sawing; lifting off a wrong tree forgets it)
  const TEXT = {
    name: { en: "Timber!" }, icon: "🌲", instruction: { en: "SAW THE\nRIGHT TREE!" },
    howTo: (list) => ({ en: {
      steps: [
        list.type === "hfw" ? ["👂", "Listen to the word, like \"the\". It's on the card too."] : ["👀", "Look at the card. Find it on a tree."],
        ["🪚", "Put your finger on that tree and saw: side to side, side to side!"],
        ["🌲", "TIMBER! Saw down 3 trees to win."],
      ],
      tips: ["Keep sawing until it falls.", "A wrong tree is full of bees! Two of those and you lose.", "Tap the card to hear it again."],
    } }),
    fall: ["TIMBER!", "CRASH!", "TIMBER!"], saw: "SAW!", saySaw: "Saw, saw, saw!", bees: "BZZZZ!", win: "WOOD YOU BELIEVE IT!",
  };
  const K = 'stroke="#111" stroke-width="6" stroke-linejoin="round"';
  const TOP = `<svg viewBox="0 0 200 330" preserveAspectRatio="none"><path d="M66 130 H134 L138 330 H62Z" fill="#a8682f" ${K}/><path d="M80 300 V250 M120 316 V286 M76 170 V156" stroke="#7a4a22" stroke-width="6" stroke-linecap="round"/><path d="M100 4 L148 62 H128 L176 116 H146 L192 170 H8 L54 116 H24 L72 62 H52Z" fill="var(--c)" ${K}/><path d="M60 146 h26 M110 92 h22 M86 48 h16" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".4"/></svg>`;
  const STUMP = `<svg viewBox="0 0 200 60" preserveAspectRatio="none"><path d="M62 0 H138 L142 30 L156 58 H44 L58 30Z" fill="#a8682f" ${K}/><ellipse class="face" cx="100" cy="9" rx="38" ry="7" fill="#f3c987" ${K}/></svg>`;
  const SAWPIC = `<svg viewBox="0 0 220 90"><path d="M8 26 H160 V58 L150 70 L140 58 L130 70 L120 58 L110 70 L100 58 L90 70 L80 58 L70 70 L60 58 L50 70 L40 58 L30 70 L20 58 L8 58Z" fill="#dfe6ee" ${K}/><path d="M156 14 H196 Q214 14 214 32 V58 Q214 74 198 74 H156Z M174 34 V54 H194 V34Z" fill="#ff5d3d" fill-rule="evenodd" ${K}/></svg>`;
  const SQUIRREL = `<svg viewBox="0 0 160 170"><g ${K}><path d="M14 140 Q80 180 148 132 Q120 112 80 120 Q36 112 14 140Z" fill="#8fd64f"/><path d="M106 118 Q152 100 140 54 Q128 22 106 40 Q124 60 104 84Z" fill="#c4682a"/><ellipse cx="78" cy="100" rx="32" ry="34" fill="#e08a42"/><ellipse cx="78" cy="108" rx="17" ry="20" fill="#ffe6c4"/><path d="M48 40 L46 14 L66 30Z M108 40 L110 14 L90 30Z" fill="#e08a42"/><circle cx="78" cy="54" r="34" fill="#e08a42"/></g><ellipse cx="78" cy="74" rx="8" ry="9" fill="#7a1022" stroke="#111" stroke-width="4"/></svg>`;
  const BEE = `<svg viewBox="0 0 60 44"><g stroke="#111" stroke-width="4"><ellipse cx="26" cy="12" rx="10" ry="11" fill="#e4f6ff"/><ellipse cx="40" cy="12" rx="9" ry="10" fill="#e4f6ff"/><ellipse cx="32" cy="28" rx="23" ry="14" fill="#ffd400"/><path d="M26 15 V41 M38 15 V41" stroke-width="6"/></g><circle cx="15" cy="26" r="5" fill="#fff" stroke="#111" stroke-width="2.5"/><circle cx="14" cy="26" r="2"/></svg>`;
  const CSS = `
  .tmb .wk-stage { background:linear-gradient(#a9e4ff 0 70%, #111 70% 70.8%, #7cc957 70.8%); }
  .tmb-t { transform-origin:50% 100%; position:absolute; left:0; top:0; width:var(--tw); height:var(--th); margin:calc(var(--th) * -1) 0 0 calc(var(--tw) * -.5); z-index:3; pointer-events:none; } .tmb-t svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
  .tmb-t .face { opacity:0; } .tmb-t.down .face { opacity:1; } .tmb-t .stump { position:absolute; left:0; right:0; bottom:0; height:17%; } .tmb-t .up { position:absolute; left:0; right:0; top:0; height:85%; transform-origin:50% 100%; z-index:2; } .tmb-t .up .in { position:absolute; inset:0; transform-origin:50% 100%; animation:tmb-sway 2.2s ease-in-out infinite alternate; animation-delay:var(--dl); }
  .tmb-t .wk-eye { width:calc(var(--tw) * .17); top:27%; } .tmb-t .wk-eye.l { left:32%; } .tmb-t .wk-eye.r { right:32%; }
  .tmb-t .sgn { position:absolute; left:50%; top:66%; width:var(--sw); height:var(--sh); margin:calc(var(--sh) * -.5) 0 0 calc(var(--sw) * -.5); box-sizing:border-box; background:#fff6df; color:#111; border:5px solid #111; border-radius:10px; display:flex; align-items:center; justify-content:center; line-height:1; white-space:nowrap; box-shadow:0 4px 0 rgba(0,0,0,.35); }
  .tmb-t .kerf { position:absolute; left:32%; bottom:-1%; width:calc(36% * var(--p, 0)); height:9px; background:#111; border-radius:6px; }
  .tmb-t.rub .up .in { animation:tmb-shake .1s linear infinite alternate; } .tmb-t.rub .wk-eye { transform:scale(1.3); } .tmb-t.off { opacity:.45; } .tmb-t.right .sgn { background:#7dffb3; box-shadow:0 0 0 7px #00a854; }
  .tmb-saw { position:absolute; left:0; top:0; visibility:hidden; z-index:9; pointer-events:none; } .tmb-saw svg { position:absolute; width:var(--saw); left:calc(var(--saw) * -.38); top:calc(var(--saw) * -.2); overflow:visible; }
  .tmb-dust { position:absolute; width:10px; height:10px; margin:-5px; background:#f3c987; border:2px solid #111; border-radius:3px; z-index:5; pointer-events:none; }
  .tmb-sq { position:absolute; left:0; top:0; width:calc(var(--tw) * .62); max-width:130px; z-index:7; pointer-events:none; } .tmb-sq svg { width:100%; overflow:visible; } .tmb-sq .wk-eye { width:24%; top:18%; border-width:3px; } .tmb-sq .wk-eye.l { left:26%; } .tmb-sq .wk-eye.r { right:27%; }
  .tmb-me { position:absolute; left:0; top:0; margin:calc(var(--yz) * -1) 0 0 calc(var(--yz) * -.5); z-index:6; pointer-events:none; } .tmb-hive { position:absolute; width:calc(var(--tw) * .34); aspect-ratio:.9; margin-left:calc(var(--tw) * -.17); background:repeating-linear-gradient(#f0b83a 0 10px, #c98a1f 10px 14px); border:5px solid #111; border-radius:50% 50% 42% 42%; z-index:6; } .tmb-bee { position:absolute; left:0; top:0; width:34px; z-index:8; pointer-events:none; }
  .tmb .wk-rub > b { top:-66px; }
  @keyframes tmb-sway { from { transform:rotate(-1.2deg); } to { transform:rotate(1.2deg); } } @keyframes tmb-shake { from { transform:translateX(-1.5%); } to { transform:translateX(1.5%); } }
  `;
  registerMicrogame({
    id: "timber", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"], duration: 28000, hardBonusMs: 5000, input: "drag", tutorial: true,
    start(ctx) {
      const { mk, EYES, label } = window.WordKit, { tone, sweep, noise } = ctx.sfx, N = (ctx.speed || 1) >= 1.75 ? 4 : 3, M = window.Mascot;
      const S = ctx.choiceSteps(NEED, N, { lowercase: true }), k = window.WordKit.shell(ctx, { id: "tmb", css: CSS, need: NEED, misses: 2 }), wordy = S.some((s) => s.row.some((o) => o.kind === "word"));
      window.Core.scenery(k.stage, [["cloud", 16, 18, 18], ["cloud", 78, 13, 14], ["hills", 50, 71, 100, { h: 24, c: "#9fdc85" }], ["pine", 6, 72, 15], ["pine", 33, 71, 12], ["pine", 67, 71, 12], ["pine", 95, 72, 15], ["cabin", 50, 72, 15, { wide: true }]]);
      const meBox = mk("tmb-me", k.stage), me = M.el("var(--yz)"); meBox.appendChild(me); const saw = mk("tmb-saw", k.stage, SAWPIC), hint = window.WordKit.rubHint(k, "tmb-saw", SAWPIC);
      k.stage.lastChild.insertAdjacentHTML("beforeend", `<b>${TEXT.saw}</b>`);
      let ts = [], tw = 150, th = 300, mz = 80, trunk = 60, foot = 300, knows = false, dusted = 0;
      const home = () => { meBox.style.transform = `translate(${mz * 0.62}px, ${k.H - 4}px)`; };
      function layout() {
        tw = Math.min(k.W / N, k.H * 0.62, 320); th = k.H * 0.86; trunk = tw * 0.4; foot = k.H * 0.9; mz = Math.min(k.H * 0.19, k.W * 0.17, 110);
        const sw = wordy ? Math.min(tw * 0.92, 210) : Math.min(tw * 0.5, th * 0.24), sh = wordy ? Math.min(sw * 0.42, th * 0.2) : sw;
        k.vars({ "--tw": tw, "--th": th, "--sw": sw, "--sh": sh, "--yz": mz, "--saw": Math.min(tw * 0.8, 170) });
        ts.forEach((t) => { t.x = (t.i + 0.5) * k.W / N; t.el.style.transform = `translate(${t.x}px, ${foot}px)`; label(t.sgn, t.o, sw - 16, sh - 12); }); home();
      }
      const b = window.WordKit.beat(ctx, k, S, {
        deal(n) {
          ts.forEach((t) => t.el.remove()); k.stage.querySelectorAll(".tmb-sq").forEach((e) => e.remove()); M.mood(me, null);
          ts = ctx.shuffle(S[n].row.slice()).map((o, i) => {
            const el = mk("tmb-t", k.stage, `<div class="stump">${STUMP}</div><div class="up"><div class="in">${TOP}${EYES}<div class="sgn"></div><div class="kerf"></div></div></div>`);
            el.style.setProperty("--c", ["#3f9d5a", "#57b04a", "#2f8f78", "#6aa83a"][(i + n) % 4]); el.style.setProperty("--dl", `${-i * 0.8}s`); el.setAttribute("aria-label", o.spoken); return { el, o, i, p: 0, sgn: el.querySelector(".sgn"), up: el.querySelector(".up") };
          }); if (k.W) layout();
          if (k.W) ts.forEach((t) => t.el.animate(["1, 0", "1, 1.06", "1, 1"].map((s) => ({ transform: `translate(${t.x}px, ${foot}px) scale(${s})` })), { duration: 340, delay: t.i * 60, easing: "ease-out", fill: "backwards" }));
        },
        reveal() { letGo(); hint.hide(); ts.forEach((t) => t.el.classList.add(t.o.right ? "right" : "off")); M.mood(me, "sad"); },
      });
      const bar = (t) => t.el.style.setProperty("--p", Math.min(1, t.p / SAW));
      const letGo = window.WordKit.rub(k, { tool: saw, size: () => trunk, tap: TAP, can: b.free, at: (x, y) => ts.find((t) => !t.off && Math.abs(x - t.x) < tw * 0.42 && y > k.H * 0.22),
        enter: (t) => t.el.classList.add("rub"), leave: (t) => { t.el.classList.remove("rub"); if (!t.o.right) { t.p = 0; bar(t); } },
        on(t, w, x, y, tapped) {
          if (tapped) { hint.show(t.x, foot - th * 0.2, Math.max(90, trunk * 1.7)); if (!ctx.demo) ctx.say(TEXT.saySaw); } else if (w > 0.03) hint.hide();
          t.p += w; bar(t); const now = performance.now();
          if (now - dusted > 110) { dusted = now; noise(0.09, "bandpass", 1100 + Math.random() * 500, 700, 0.3); const d = mk("tmb-dust", k.stage); d.style.left = `${t.x}px`; d.style.top = `${foot - th * 0.15}px`; d.animate([{ transform: "none" }, { transform: `translate(${(Math.random() - 0.5) * tw}px, ${-20 - Math.random() * 30}px)`, offset: 0.4 }, { transform: `translate(${(Math.random() - 0.5) * tw * 1.4}px, 30px)`, opacity: 0 }], { duration: 480 }); ctx.later(() => d.remove(), 480); }
          if (t.o.right ? t.p >= SAW : t.p >= WRONG) { b.lock(); knows = true; letGo(); hint.hide(); if (t.o.kind === "pic") ctx.say(t.o.spoken); if (t.o.right) good(t); else bad(t); }
        } });
      function good(t) {
        const d = t.x < k.W / 2 ? 1 : -1; t.el.style.zIndex = 6; t.el.classList.add("down"); M.mood(me, "cheer"); k.word(TEXT.fall[b.n % 3]); sweep(260, 90, 0.6, "sawtooth", 0.09);
        t.up.animate([{ transform: "none" }, { transform: `rotate(${-d * 4}deg)`, offset: 0.2 }, { transform: `rotate(${d * 90}deg)`, offset: 0.75, easing: "ease-out" }, { transform: `rotate(${d * 86}deg)`, offset: 0.85 }, { transform: `rotate(${d * 90}deg)` }], { duration: 850, easing: "ease-in", fill: "forwards" });
        ctx.later(() => { noise(0.4, "lowpass", 700, 60, 0.8); k.stage.animate([{ translate: "0 0" }, { translate: "0 9px" }, { translate: "0 -6px" }, { translate: "0 0" }], { duration: 260 }); }, 640);
        const q = mk("tmb-sq", k.stage, SQUIRREL + EYES), qw = q.offsetWidth, y0 = k.H * 0.16, y1 = foot - th * 0.17 - q.offsetHeight, X = (f) => t.x - qw / 2 + f * tw * 0.22;
        q.animate([{ transform: `translate(${X(0)}px, ${y0}px)` }, { transform: `translate(${X(-1)}px, ${y0 + (y1 - y0) * 0.33}px) rotate(-12deg)` }, { transform: `translate(${X(1)}px, ${y0 + (y1 - y0) * 0.67}px) rotate(12deg)` }, { transform: `translate(${X(0)}px, ${y1}px)` }], { duration: 1250, delay: 200, easing: "ease-in-out", fill: "both" }); sweep(1300, 600, 0.9, "sine", 0.07, 0.4); [523, 659, 784].forEach((f, i) => tone(f, 0.12, "triangle", 0.09, 1.1 + i * 0.08));
        if (b.right(1700, 2300)) ctx.later(() => { k.word(TEXT.win); k.party(); }, 1350);
      }
      function bad(t) {
        const h = mk("tmb-hive", k.stage), top = k.H * 0.3, down = foot - tw * 0.38; h.style.left = `${t.x}px`; h.style.top = "0"; h.animate([{ transform: `translateY(${top}px)` }, { transform: `translateY(${down}px)`, offset: 0.8 }, { transform: `translateY(${down}px) scale(1.2, .7)` }], { duration: 380, easing: "ease-in", fill: "forwards" }); k.word(TEXT.bees, true); M.mood(me, "sad");
        noise(0.15, "lowpass", 500, 90, 0.6, 0.35); for (let i = 0; i < 9; i++) sweep(190 + (i % 3) * 25, 240, 0.16, "sawtooth", 0.05, 0.35 + i * 0.13);
        const far = k.W - mz * 0.6, y = k.H - 4; meBox.animate([{ transform: `translate(${mz * 0.62}px, ${y}px)` }, { transform: `translate(${mz * 0.62}px, ${y}px)`, offset: 0.24 }, { transform: `translate(${far}px, ${y}px)`, offset: 0.62 }, { transform: `translate(${mz * 0.62}px, ${y}px)` }], { duration: 1700 });
        const bees = Array.from({ length: 7 }, (_, i) => { const e = mk("tmb-bee", k.stage, BEE), r = (s) => (Math.sin(i * 7 + s) * mz * 0.5); e.animate([{ transform: `translate(${t.x}px, ${down}px) scale(.2)` }, { transform: `translate(${mz * 0.9 + r(1)}px, ${y - mz + r(2)}px)`, offset: 0.3 }, { transform: `translate(${far - mz * 0.8 + r(3)}px, ${y - mz + r(4)}px)`, offset: 0.66 }, { transform: `translate(${mz + r(5)}px, ${y - mz + r(6)}px)`, offset: 0.95 }, { transform: `translate(${k.W * (i / 6)}px, -60px)` }], { duration: 1750, delay: 300, fill: "both" }); return e; });
        b.wrong(2000, () => { h.remove(); bees.forEach((e) => e.remove()); M.mood(me, null); t.off = true; t.el.classList.add("off"); });
      }
      const stop = b.start(layout); if (!knows && !ctx.demo) ctx.later(() => { if (!knows && b.free()) hint.show(k.W / 2, k.H - 32, Math.min(k.W * 0.5, 240)); }, 1700);
      b.teach(async (f) => { const t = ts.find((q) => q.o.right), at = (d) => () => { const g = ctx.root.getBoundingClientRect(), r = k.stage.getBoundingClientRect(); return { x: r.left - g.left + k.stage.clientLeft + t.x + d * trunk * 0.62, y: r.top - g.top + k.stage.clientTop + foot - th * 0.2 }; }; for (let q = 0; q < 3 && b.free(); q++) await f.path([at(-1), at(1), at(-1), at(1), at(-1), at(1), at(-1)], 210); });
      return stop;
    },
  });
})();
