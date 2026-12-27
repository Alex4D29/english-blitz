// POLICE SKETCH (2026-12-27): freehand writing (js/tracer.js, `free`) by SOUND, for the phonics list. Blitz has been robbed ("He stole my
// pizza!") and says what the thief's name starts like: a picture (goat), never the letter. Draw the letter on the police
// easel, BIG or little: it becomes the WANTED poster, and the culprit strolls past looking exactly like the drawing, plus a
// moustache: whistle, cage, GOTCHA!. Surely another letter: an innocent one walks by, NOT ME!, then the dots. Out of time: he gets away.
(function () {
  const TEXT = {
    name: { en: "Police Sketch" }, icon: "🚔", instruction: { en: "DRAW THE\nTHIEF!" },
    howTo: { en: { steps: [["😭", "Somebody has been robbed! The thief is a letter."], ["👂", "Look at the picture and listen. What letter does it START with?"], ["✍️", "Draw that letter on the easel, BIG or little. The police catch the thief! Catch 3."]], tips: ["Say the word slowly. What's the first sound?", "Messy is fine! If the game can't read it, dots appear to help.", "Tap the card to hear the word again."] } },
    go: "YOUR TURN!", watch: "WATCH ME!", part: "ONE MORE LINE!", dot: "ADD THE DOT!", dots: "LIKE THIS!", like: "STARTS LIKE", stole: (e) => `HE STOLE<br>MY ${e}!`, wanted: "WANTED", gotcha: ["GOTCHA!", "GOT HIM!", "GOTCHA!"], not: (l) => `I'M ${l}!`, not2: "NOT ME!", party: "CASE CLOSED!", away: "HEE HEE HEE!",
  };
  const LOOT = [["🍕", "pizza"], ["🥪", "sandwich"], ["🍩", "donut"], ["🧦", "socks"], ["🩲", "underpants"]], COL = ["#ff5c5c", "#2fb8ff", "#8a5cf0"];
  const CSS = `
  .psk .wk-stage { background:linear-gradient(#0000 78%, #0003), repeating-linear-gradient(0deg, #0000 0 60px, #0001 60px 64px), #a9c6d8; } .psk-floor { position:absolute; left:0; right:0; bottom:0; height:20%; background:repeating-linear-gradient(90deg, #d9b98a 0 90px, #cdab7b 90px 180px); border-top:5px solid #111; }
  .psk-line { position:absolute; left:0; right:0; border-top:3px dashed #fff8; } .psk .wk-card span { font-size:44px; line-height:1.1; } .psk .wk-card.wait span { visibility:hidden; }
  .psk-legs { position:absolute; } .psk-legs svg { width:100%; height:100%; overflow:visible; }
  .psk-paper { position:absolute; box-sizing:border-box; background:#fffdf3; border:5px solid #111; border-radius:8px; box-shadow:0 8px 0 #0005; transition:background .3s; } .psk-paper b { position:absolute; left:0; right:0; top:1.5%; text-align:center; font-weight:inherit; font-size:var(--wf); line-height:1.1; color:#e8173c; letter-spacing:.06em; visibility:hidden; } .psk-paper.on { background:#ffe9b0; box-shadow:inset 0 0 0 9px #e8173c, 0 8px 0 #0005; } .psk-paper.on b { visibility:visible; animation:psk-stamp .25s cubic-bezier(.2,1.8,.4,1); } .psk.party .psk-paper { opacity:0; }
  .psk-man { position:absolute; left:0; top:0; z-index:5; pointer-events:none; } .psk-cop svg { width:100%; height:100%; overflow:visible; } .psk-cop .in { position:absolute; inset:0; transform-origin:50% 100%; } .psk-cop.yay .in { animation:psk-hop .24s ease-in-out infinite alternate; } .psk-cop .wk-eye { width:21%; top:33%; border-width:calc(var(--cz) * .028); } .psk-cop .wk-eye.l { left:27%; } .psk-cop .wk-eye.r { left:51%; width:18%; top:35%; }
  .psk-cage { position:absolute; left:0; top:0; z-index:9; box-sizing:border-box; border:6px solid #111; border-radius:12px 12px 4px 4px; background:repeating-linear-gradient(90deg, #5b6470 0 7px, #0000 7px 26px); pointer-events:none; } .psk-loot { position:absolute; left:0; top:0; z-index:8; pointer-events:none; line-height:1; }
  @keyframes psk-stamp { from { transform:scale(2.6); opacity:0; } } @keyframes psk-hop { from { transform:rotate(-5deg); } to { transform:rotate(5deg) translateY(-9%); } }
  `;
  const COP = `<svg viewBox="0 0 160 190"><g stroke="#111" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M22 190 Q18 116 54 108 H106 Q142 116 138 190Z" fill="#33479a"/><path d="M80 112 V188"/><circle cx="92" cy="136" r="4" fill="#ffd23f" stroke-width="3"/><circle cx="92" cy="160" r="4" fill="#ffd23f" stroke-width="3"/><path d="M50 130 l5 10 11 1 -8 8 2 11 -10 -5 -10 5 2 -11 -8 -8 11 -1Z" fill="#ffd23f" stroke-width="3"/><ellipse cx="80" cy="78" rx="50" ry="46" fill="#ffd9ae"/><path d="M24 50 Q20 8 80 6 Q140 8 136 50Z" fill="#33479a"/><path d="M18 52 Q80 34 142 52 Q80 66 18 52Z" fill="#111"/><circle cx="80" cy="27" r="9" fill="#ffd23f" stroke-width="4"/><path d="M80 98 Q62 88 40 100 Q52 116 80 106 Q108 116 120 100 Q98 88 80 98Z" fill="#8a5a2a" stroke-width="4"/><circle cx="80" cy="90" r="11" fill="#f08a8a" stroke-width="4"/></g></svg>`;
  const STACHE = '<path d="M0 -13 Q-14 -24 -34 -12 Q-42 -6 -46 -16 Q-46 4 -26 2 Q-10 2 0 -6 Q10 2 26 2 Q46 4 46 -16 Q42 -6 34 -12 Q14 -24 0 -13Z" fill="#2a1a10" stroke="#111" stroke-width="3" stroke-linejoin="round"/>';
  registerMicrogame({
    id: "police-sketch", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base, contentTypes: ["phonics"], duration: 48000, hardBonusMs: 8000,
    start(ctx) {
      // Words whose first sound isn't the letter's usual one (giraffe, shark) would be an unfair clue
      const pics = (it) => window.Core.startPics(it).filter((p) => !/^(sh|ch|th|ph|wh|kn|wr|ge|gi|gy|ce|ci|cy)/i.test(p.word) && p.emoji !== "❓"); // (and ❓, question, next to the ? in the bubble is no clue at all)
      return window.Tracer.start(ctx, "psk", CSS, (a) => {
        const { mk, host, k } = a, { tone, sweep, noise, slam } = ctx.sfx, back = mk("", null, '<div class="psk-line" style="top:22%"></div><div class="psk-line" style="top:42%"></div><div class="psk-line" style="top:62%"></div><div class="psk-floor"></div><div class="psk-legs"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M22 0 L6 100 M78 0 L94 100 M50 0 V92" stroke="#111" stroke-width="7"/><path d="M22 0 L6 100 M78 0 L94 100 M50 0 V92" stroke="#b07a3f" stroke-width="4"/></svg></div>'), legs = back.children[4], paper = mk("psk-paper", host, `<b>${TEXT.wanted}</b>`), says = window.Alive.talk(a), caught = []; k.stage.insertBefore(back, host);
        const cop = mk("psk-man psk-cop", k.stage, `<div class="in">${COP}${window.WordKit.EYES}</div>`), sad = mk("psk-man", k.stage), hero = window.Mascot.el("var(--cz)", "blitz"), clue = {}; sad.appendChild(hero); let L = null, loot = LOOT[0], turn = 0, last = 0; const wide = () => k.W > k.H * 1.05, mood = (m) => window.Mascot.mood(hero, m);
        const pic = (p) => clue[p.it.text] || (clue[p.it.text] = ctx.pick(pics(p.it).length ? pics(p.it) : [{ word: p.it.word || p.it.text, emoji: p.it.emoji || "❓" }]));
        const bub = (t, big) => says(t, L.vx + L.cz / 2, L.vy, Math.max(17, Math.min(big ? 44 : 30, L.cz * (big ? 0.26 : 0.17)))), tell = (p) => ctx.say(`He starts like ${pic(p).word}!`);
        const whistle = () => { [0, 0.16, 0.32].forEach((d) => tone(2100, 0.12, "square", 0.05, d)); };
        const home = (i) => (wide() ? { x: k.W * [0.79, 0.87, 0.95][i], y: k.H * 0.99, z: Math.min(k.W * 0.07, k.H * 0.16) } : { x: k.W * [0.42, 0.52, 0.62][i], y: k.H * 0.99, z: Math.min(k.W * 0.1, k.H * 0.08) }), jail = (m, i, ms) => { const q = home(i); m.hop(q.x, q.y, q.z, ms); };
        // The drawing becomes the poster; then the very same letter, with a moustache and the loot, strolls in and is caught
        function arrest(n, color, eg) {
          const lines = a.drawing(), post = window.Alive.creature(a, lines, color, { front: STACHE }), z = L.cz * 1.05, floor = k.H * 0.965, stop = k.W * (wide() ? 0.52 : 0.56); a.inkEl.innerHTML = ""; says(""); paper.classList.add("on"); slam();
          const me = window.Alive.creature(a, lines, color, { front: STACHE }), lt = mk("psk-loot", k.stage, `${loot[0]}\u2060`), s = z / Math.max(me.w, me.h), x1 = stop - me.w * s / 2, y = floor - me.h * s - z * 0.1; lt.style.fontSize = `${z * 0.42}px`; me.el.classList.add("walk"); me.el.style.zIndex = 8; me.put(-me.w * s - 40, y, s);
          const at = (x) => `translate(${x + me.w * s * 0.9}px, ${y + me.h * s * 0.4}px)`; lt.style.transform = at(-999);
          ctx.later(() => { const x0 = -me.w * s - 60; [0, 0.25, 0.5, 0.75].forEach((d) => tone(196 + d * 80, 0.1, "triangle", 0.12, d)); a.anim(1000, (t) => { const x = x0 + (x1 - x0) * t; me.put(x, y, s); lt.style.transform = at(x); }, () => { me.el.classList.replace("walk", "idle"); }); }, 650);
          const cage = mk("psk-cage", k.stage), cw = Math.max(me.w * s, z * 0.7) + 40, ch = me.h * s + z * 0.35; cage.style.cssText = `width:${cw}px; height:${ch}px; transform:translate(-999px, 0);`;
          const hide = (o) => { if (!wide()) caught.forEach((m) => { m.el.style.transition = "opacity .25s"; m.el.style.opacity = o; }); }; // (on a phone the cage lands where the caught ones wait)
          ctx.later(() => hide(0), 1300); ctx.later(() => hide(1), 3300);
          ctx.later(() => { whistle(); cop.classList.add("yay"); cage.style.transform = `translate(${stop - cw / 2}px, ${floor - ch}px)`; cage.animate([{ transform: `translate(${stop - cw / 2}px, ${-ch}px)` }, { transform: cage.style.transform }], { duration: 230, easing: "ease-in" }); }, 1680);
          ctx.later(() => { slam(); me.el.classList.add("sad"); a.word(TEXT.gotcha[n % 3], stop, floor - ch - 30); mood("cheer"); lt.animate([{ transform: lt.style.transform }, { transform: `translate(${(lt.dataset.x = L.vx + L.cz * 0.5)}px, ${L.vy - 90}px)`, offset: 0.5 }, { transform: `translate(${L.vx + L.cz * 0.6}px, ${L.vy + L.cz * 0.4}px)` }], { duration: 600, fill: "forwards" }); [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, "square", 0.08, 0.15 + i * 0.09)); }, 1920);
          ctx.later(() => { cage.remove(); lt.remove(); post.el.remove(); cop.classList.remove("yay"); if (eg) me.el.remove(); else { caught.push(me); jail(me, caught.length - 1, 380); } }, 3150); return 3560;
        }
        return {
          free: true, w: 13, tool: `<div style="position:absolute;width:34px;height:112px;margin:-2px 0 0 -17px;transform:rotate(-26deg);transform-origin:50% 2px">${window.Alive.pen("#4a4a55")}</div>`, guide: ["#0000", "#7d8794"], layers: () => [{ c: "#33343c", w: 12 }, { c: "#8b8d99", w: 3, off: -2.4, o: 0.7 }],
          card: (p, label, w) => `<small>${w ? label : TEXT.like}</small><span>${pic(p).emoji}</span>`, hear: tell, name: (p) => `${p.sound}! ${p.sound} for ${pic(p).word}!`, check: (own, p) => window.Scribble.either(own, p.key),
          asks(b, name, l, i) {
            const p = a.cur, id = ++turn; bub(TEXT.stole(`${loot[0]}\u2060`)); ctx.say(i < 0 ? `Watch me! He starts like ${pic(p).word}!` : `${i ? "" : "Your turn! "}He stole my ${loot[1]}! He starts like ${pic(p).word}!`); if (!i) a.word(TEXT.go, a.box.x, k.H * 0.4);
            ctx.later(() => { if (id === turn && a.cur === p && !a.done) bub(`${pic(p).emoji}<b>?</b>`, true); }, 1500);
          },
          helps(kind) { turn++; const dot = kind === "part" && "ij".includes(a.cur.key) && a.cur.strokes[0].done; bub(TEXT[dot ? "dot" : kind]); ctx.say(dot ? "Add the dot!" : kind === "part" ? "One more line!" : `Like this! ${a.cur.sound} for ${pic(a.cur).word}!`); },
          layout(W, H) {
            const w = wide(), pw = w ? Math.min(W * 0.46, H * 0.98) : W * 0.92, ph = w ? H * 0.84 : H * 0.62, x = w ? W * 0.51 - pw / 2 : (W - pw) / 2, y = H * 0.025, cz = w ? Math.min(W * 0.2, H * 0.4) : Math.min(W * 0.27, H * 0.17); L = { cz, vx: W * 0.015, vy: H * 0.97 - cz }; k.stage.style.setProperty("--cz", `${cz}px`);
            paper.style.cssText = `left:${x}px; top:${y}px; width:${pw}px; height:${ph}px; --wf:${Math.min(pw * 0.12, ph * 0.13)}px;`; legs.style.cssText = `left:${x + pw * 0.06}px; top:${y + ph - 6}px; width:${pw * 0.88}px; height:${H * 0.97 - y - ph}px;`; sad.style.transform = `translate(${L.vx}px, ${L.vy}px)`; cop.style.cssText = `width:${cz * 0.95}px; height:${cz * 1.13}px; transform:translate(${W * 0.985 - cz * 0.95}px, ${H * (w ? 0.76 : 0.97) - cz * 1.13}px);`;
            caught.forEach((m, i) => jail(m, i, 1)); return { x: x + pw / 2, y: y + ph * 0.57, w: pw * 0.66, h: ph * 0.62 };
          },
          paint() { const t = performance.now(); if (t - last < 60) return; last = t; noise(0.06, "highpass", 2600 + Math.random() * 900, 1800, 0.08); },
          next(n) { loot = LOOT[(n + (ctx.demo ? 0 : 1) + (a.seed = a.seed || Math.floor(Math.random() * LOOT.length))) % LOOT.length]; paper.classList.remove("on"); mood("sad"); paper.animate([{ transform: `translateY(${-k.H}px)` }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(.2,1.2,.4,1)" }); [440, 415, 392].forEach((f, i) => tone(f, 0.18, "triangle", 0.1, i * 0.16)); return 440; },
          intro() { turn++; return arrest(0, "#ffb02e", true); },
          done(n, end) {
            turn++; const ms = arrest(n, COL[n % 3]); if (!end) return ms;
            ctx.later(() => { k.wrap.classList.add("party"); cop.classList.add("yay"); a.word(TEXT.party, k.W / 2, k.H * 0.14); const w = wide(), z = w ? Math.min(k.W * 0.16, k.H * 0.4) : Math.min(k.W * 0.28, k.H * 0.24), f = w ? k.H * 0.72 : k.H * 0.55; caught.forEach((m, i) => { const cx = k.W * (caught.length < 2 ? 0.5 : w ? 0.32 + 0.18 * i : 0.19 + 0.31 * i), c = mk("psk-cage", k.stage); m.hop(cx, f, z, 420); c.style.cssText = `width:${z * 1.12}px; height:${z * 1.25}px; transform:translate(${cx - z * 0.56}px, ${f - z * 1.2}px);`; c.animate([{ translate: `0 ${-k.H}px` }, { translate: "0 0" }], { duration: 300, delay: 420 + i * 120, easing: "ease-in", fill: "backwards" }); ctx.later(slam, 720 + i * 120); }); whistle(); }, 3400); return 5400;
          },
          wrong(other) {
            turn++; const me = window.Alive.creature(a, a.drawing(), "#a9b36a"), z = L.cz * 1.05, nm = (ctx.items.find((it) => it.text.toUpperCase() === other.toUpperCase()) || {}).say || other.toUpperCase(); a.inkEl.innerHTML = ""; says(""); me.hop(k.W * 0.5, k.H * 0.965, z, 420); me.el.style.zIndex = 8; sweep(300, 600, 0.2, "square", 0.08); me.el.classList.add("idle");
            ctx.later(() => { a.word(TEXT.not(other), k.W / 2, k.H * 0.35); ctx.say(`I'm ${nm}! Not me!`); }, 500); ctx.later(() => { a.word(TEXT.not2, k.W / 2, k.H * 0.5, true); me.el.classList.replace("idle", "rasp"); noise(0.3, "lowpass", 380, 160, 0.4); }, 1300);
            ctx.later(() => { me.el.classList.replace("rasp", "walk"); me.el.animate([{ transform: me.css() }, { transform: `translate(${k.W + 60}px, ${me.y}px) scale(${me.s})` }], { duration: 650, fill: "forwards" }); }, 2000); ctx.later(() => me.el.remove(), 2680); return 2700;
          },
          // He gets away
          timeout() {
            turn++; says(""); a.inkEl.innerHTML = ""; const lines = a.route(), me = window.Alive.creature(a, lines, "#444a5c", { front: STACHE }), z = L.cz * 1.2, s = z / Math.max(me.w, me.h), y = k.H * 0.95 - me.h * s; me.el.classList.add("walk"); me.el.style.zIndex = 8; me.put(-200, y, s); me.el.animate([{ transform: me.css() }, { transform: `translate(${k.W + 40}px, ${y}px) scale(${s})` }], { duration: 1300, fill: "forwards" }); a.word(TEXT.away, k.W / 2, k.H * 0.13, true); [523, 659, 523, 659].forEach((f, i) => tone(f, 0.1, "square", 0.08, i * 0.12)); mood("sad");
          },
        };
      }, { use: (it) => pics(it).length > 0, eg: ["S", "m", "B", "t", "F"] });
    },
  });
})();
