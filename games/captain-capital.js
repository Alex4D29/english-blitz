// CAPTAIN CAPITAL (2026-12-27): freehand writing (js/tracer.js, `free`): the BIG letter for a little one. A little letter (the ABC Town
// characters) is in trouble on a city rooftop at night: dangling off the edge, chased by a giant chicken, or caught in a UFO's
// beam. HELP! Write its BIG letter on the searchlight: it bursts out in a cape and saves the day. The little letter again: a
// tiny hero in a cape that's far too big, TOO LITTLE!. Any other letter: WRONG HERO!. Then the dots. The card never shows the answer.
(function () {
  const TEXT = {
    name: { en: "Captain Capital" }, icon: "🦸", instruction: { en: "WRITE THE\nBIG LETTER!" },
    howTo: { en: { steps: [["🆘", "A little letter is in trouble!"], ["✍️", "Write its BIG letter on the searchlight, all by yourself."], ["🦸", "Captain Capital saves the day! Save 3 little letters."]], tips: ["Write the BIG letter. A little one is too small to be the hero!", "Messy is fine! If the game can't read it, dots appear to help.", "Tap the card to hear the letter again."] } },
    go: "YOUR TURN!", watch: "WATCH ME!", part: "ONE MORE LINE!", dot: "ADD THE DOT!", dots: "LIKE THIS!", help: "HELP!", hero: (l) => `CAPTAIN ${l}!`, saved: ["SAVED!", "KA-POW!", "ZOOM!"], small: "TOO LITTLE!", wrong: "WRONG HERO!", party: "HOORAY FOR THE HEROES!", late: "OH NO!",
  };
  // Between letters (your idea, 2026-12-27): the "a?" card shows big in the searchlight for a moment, then flies up to its place at the
  // top, while the next little letter fades in on the roof and the last hero flies home. SHOW: the whole of it, ms.
  const SHOW = 1500;
  const COL = ["#2f8bff", "#19b05a", "#ff8a1f"];
  const CSS = `
  .cap .wk-stage { background:linear-gradient(#15164a, #4b2f86 70%, #8a4a9a); } .cap-stars { position:absolute; inset:0; background:radial-gradient(circle, #fff 0 1.6px, #0000 2.4px) 0 0 / 90px 74px, radial-gradient(circle, #ffe9a0 0 1.4px, #0000 2.2px) 40px 30px / 120px 96px; opacity:.7; }
  .cap-city { position:absolute; left:0; right:0; bottom:0; height:30%; background:repeating-linear-gradient(90deg, #0b0c2c 0 70px, #0000 70px 84px, #0f1038 84px 190px, #0000 190px 200px); opacity:.85; }
  .cap-beam { position:absolute; left:0; top:0; width:100%; height:100%; } .cap-lamp { position:absolute; box-sizing:border-box; border-radius:50%; background:radial-gradient(circle, #fffde0, #ffe874 78%, #ffd23f); border:6px solid #111; box-shadow:0 0 50px 14px #ffe87488; transition:opacity .3s; } .cap.party .cap-lamp, .cap.party .cap-beam { opacity:0; }
  .cap-roof { position:absolute; box-sizing:border-box; background:repeating-linear-gradient(0deg, #0000 0 34px, #0004 34px 38px), repeating-linear-gradient(90deg, #ffd96b 0 20px, #6a3f56 20px 46px); border:5px solid #111; } .cap-roof::before { content:""; position:absolute; left:-5%; right:-5%; top:-5px; height:26px; background:#a5637f; border:5px solid #111; border-radius:5px; }
  .cap-kid { position:absolute; left:0; top:0; z-index:7; pointer-events:none; transform-origin:0 0; width:var(--kz); height:var(--kz); } .cap-kid .sw { position:absolute; inset:0; transform-origin:50% 0; } .cap-kid.hang .sw { animation:cap-hang .5s ease-in-out infinite alternate; } .cap-kid.run .sw { animation:cap-run .16s ease-in-out infinite alternate; } .cap-kid.up .sw { animation:cap-up .8s ease-in-out infinite alternate; }
  .cap-bad { position:absolute; left:0; top:0; z-index:6; pointer-events:none; line-height:1; font-size:calc(var(--kz) * 1.5); } .cap-bad b { display:block; font-weight:400; } .cap-bad.chick b { animation:cap-run .18s ease-in-out infinite alternate; } .cap-bad.ufo b { animation:cap-up .9s ease-in-out infinite alternate; }
  .cap-ray { position:absolute; left:0; top:0; z-index:5; pointer-events:none; clip-path:polygon(36% 0, 64% 0, 100% 100%, 0 100%); background:linear-gradient(#b6ff6acc, #b6ff6a22); }
  .cape { transform-box:fill-box; transform-origin:50% 0; animation:cap-cape .22s ease-in-out infinite alternate; }
  @keyframes cap-hang { from { transform:rotate(-16deg); } to { transform:rotate(16deg); } } @keyframes cap-run { from { transform:rotate(-7deg); } to { transform:rotate(7deg) translateY(-7%); } } @keyframes cap-up { from { transform:translateY(6%) rotate(-7deg); } to { transform:translateY(-10%) rotate(9deg); } } @keyframes cap-cape { from { transform:skewX(-7deg); } to { transform:skewX(9deg) scaleY(1.06); } }
  `;
  const cape = (big) => (w, h, lw) => { const e = big ? 0.75 : 0.22; return `<path class="cape" d="M${w * 0.16} ${h * 0.14}Q${-w * e * 0.9} ${h * 0.6} ${-w * e} ${h * (big ? 1.25 : 1)}Q${w * 0.1} ${h * (big ? 1.12 : 0.9)} ${w * 0.5} ${h * (big ? 1.28 : 1.02)}Q${w * 0.9} ${h * (big ? 1.12 : 0.9)} ${w * (1 + e)} ${h * (big ? 1.25 : 1)}Q${w * (1 + e * 0.9)} ${h * 0.6} ${w * 0.84} ${h * 0.14}Z" fill="#e8173c" stroke="#111" stroke-width="${lw * 0.2}"/>`; };
  registerMicrogame({
    id: "captain-capital", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base, duration: 45000, hardBonusMs: 8000,
    start(ctx) {
      return window.Tracer.start(ctx, "cap", CSS, (a) => {
        const { mk, host, k } = a, { tone, sweep, noise, slam } = ctx.sfx, back = mk("", null, '<div class="cap-stars"></div><div class="cap-city"></div><svg class="cap-beam"></svg><div class="cap-roof"></div>'), beam = back.children[2], roof = back.children[3], lamp = mk("cap-lamp", host), says = window.Alive.talk(a), saved = []; k.stage.insertBefore(back, host);
        let L = null, kid = null, bad = null, ray = null, act = 0, t0 = performance.now(), last = 0, live = false, turn = 0, fly = null; const wide = () => k.W > k.H * 1.05;
        const mood = (m) => window.Mascot.mood(kid.ms, m), bub = (t, big) => says(t, L.x + L.w / 2, L.floor - L.kz * (act === 2 ? 3.05 : act ? 1.55 : 1.2), Math.max(17, Math.min(34, L.kz * (big ? 0.3 : 0.24)))), put = (e, x, y, s = 1, f = 1) => { e.style.transform = `translate(${x}px, ${y}px) scale(${s * f}, ${s})`; };
        // The trouble goes on until the hero comes
        function stir() {
          if (!live || !L || !kid) return; const t = (performance.now() - t0) / 1000, { x, w, floor, kz } = L;
          if (act === 0) { kid.x = x + w - kz * 0.42; kid.y = floor - kz * 0.12; put(kid.el, kid.x, kid.y); }
          else if (act === 1) { const p = (t * 0.42) % 2, q = p < 1 ? p : 2 - p, dir = p < 1 ? 1 : -1; kid.x = x + kz * 0.1 + (w - kz * 1.2) * q; kid.y = floor - kz; put(kid.el, kid.x, kid.y); const bx = kid.x + kz / 2 - dir * kz * 1.25; bad.x = Math.max(x - kz * 0.7, Math.min(x + w - kz * 0.8, bx - kz * 0.75)); bad.y = floor - kz * 1.42; bad.firstChild.style.scale = `${-dir} 1`; bad.style.transform = `translate(${bad.x}px, ${bad.y}px)`; }
          else { kid.x = x + w / 2 - kz / 2; kid.y = floor - kz * 1.35 + Math.sin(t * 2) * kz * 0.12; put(kid.el, kid.x, kid.y); bad.x = x + w / 2 - kz * 0.75; bad.y = floor - kz * 3.15; bad.style.transform = `translate(${bad.x}px, ${bad.y}px)`; ray.style.cssText = `width:${kz * 1.9}px;height:${kz * 2.1}px;transform:translate(${x + w / 2 - kz * 0.95}px, ${floor - kz * 2.1}px)`; }
        }
        (function loop() { stir(); ctx.raf(loop); })();
        const clear = () => { [kid && kid.el, bad, ray].forEach((e) => e && e.remove()); kid = bad = ray = null; live = false; };
        const home = (i) => (wide() ? { x: k.W * 0.93, y: k.H * [0.97, 0.66, 0.35][i], z: Math.min(k.W * 0.075, k.H * 0.18) } : { x: k.W * [0.69, 0.81, 0.93][i], y: k.H * 0.985, z: Math.min(k.W * 0.12, k.H * 0.09) }), stand = (p, i, ms) => { const q = home(i); if (ms < 2 && performance.now() < p.fly) return; p.fly = performance.now() + ms; p.me.hop(q.x, q.y, q.z, ms); };
        const zoom = () => { sweep(200, 1500, 0.4, "sawtooth", 0.1); noise(0.4, "bandpass", 600, 3000, 0.3); };
        // The hero bursts out of the light, sees to the trouble and carries the little one off
        function rescue(n, color, eg) {
          const me = window.Alive.creature(a, a.drawing(), color, { back: cape(false) }), { x, w, floor, kz } = L, kd = kid, bd = bad, ry = ray, z = kz * 1.7; a.inkEl.innerHTML = ""; says(""); lamp.animate([{ filter: "brightness(2.4)" }, { filter: "none" }], { duration: 500 }); slam(); me.el.classList.add("idle");
          k.card.innerHTML = k.card.innerHTML.replace("?", a.cur.key); a.word(TEXT.hero(a.cur.key), k.W * (wide() ? 0.6 : 0.5), k.H * 0.1); [392, 523, 659, 784].forEach((f, i) => tone(f, 0.16, "square", 0.09, 0.1 + i * 0.1));
          ctx.later(() => { zoom(); me.hop(x + w / 2, floor - kz * 0.1, z, 480); }, 950);
          ctx.later(() => {
            live = false; a.word(TEXT.saved[n % 3], x + w / 2, floor - kz * 2.2); slam(); mood("cheer"); kd.el.className = "cap-kid"; if (ry) ry.remove(); me.el.classList.replace("idle", "dance");
            if (bd) { bd.animate([{ transform: bd.style.transform }, { transform: `translate(${bd.x - k.W * 0.3}px, ${-k.H * 0.5}px) rotate(-900deg)` }], { duration: 750, easing: "ease-out", fill: "forwards" }); for (let i = 0; i < 9; i++) a.bit({ x: bd.x + kz * 0.7, y: bd.y + kz * 0.7, size: 26, text: act === 1 ? "🪶" : "⭐\u2060", dx: (Math.random() - 0.5) * 260, dy: -100, fall: 150, ms: 900 }); sweep(900, 200, 0.6, "square", 0.07); }
            const from = kd.el.style.transform; kd.x = x + w / 2 - kz * 0.5; kd.y = floor - kz * 0.1 - z - kz * 0.72; put(kd.el, kd.x, kd.y); kd.el.animate([{ transform: from }, { transform: kd.el.style.transform }], { duration: 300, easing: "ease-out" });
          }, 1480);
          ctx.later(() => { if (kid === kd) kid = bad = ray = null; zoom(); kd.el.animate([{ transform: kd.el.style.transform }, { transform: `translate(${kd.x + k.W * 0.12}px, ${-k.H * 0.6}px)` }], { duration: 520, easing: "ease-in", fill: "forwards" }); if (eg) me.el.animate([{ transform: me.css() }, { transform: `translate(${me.x + k.W * 0.12}px, ${-k.H * 0.6 + kz}px) scale(${me.s})` }], { duration: 520, easing: "ease-in", fill: "forwards" }); else { const p = { me }; saved.push(p); stand(p, saved.length - 1, 520); me.el.classList.replace("dance", "idle"); } }, 2500);
          ctx.later(() => { kd.el.remove(); if (bd) bd.remove(); if (eg) me.el.remove(); }, 3050); return 2700; // (the next card comes as this one flies off)
        }
        // The card, big in the light, then up to the top
        function showCard() {
          const c = k.card, q = c.getBoundingClientRect(), l = lamp.getBoundingClientRect(); if (!q.width) return;
          const at = (z) => `translate(${l.left + l.width / 2 - q.left - q.width / 2}px, ${l.top + l.height / 2 - q.top - q.height / 2}px) scale(${Math.min(l.width * 0.6 / q.width, l.height * 0.56 / q.height) * z})`, id = turn;
          c.style.position = "relative"; c.style.zIndex = 20; c.style.pointerEvents = "none"; /* (touches go through it to the light) */ if (fly) fly.cancel();
          fly = c.animate([{ transform: at(0.3), opacity: 0 }, { transform: at(1.08), opacity: 1, offset: 0.14 }, { transform: at(1), offset: 0.22 }, { transform: at(1), offset: 0.7, easing: "ease-in-out" }, { transform: "none" }], { duration: SHOW });
          ctx.later(() => { if (id === turn) c.style.pointerEvents = ""; }, SHOW); ctx.later(() => { if (id === turn && live) sweep(500, 1100, 0.3, "triangle", 0.08); }, SHOW * 0.7);
        }
        return {
          free: true, w: 13, tool: `<div style="position:absolute;width:34px;height:112px;margin:-2px 0 0 -17px;transform:rotate(-26deg);transform-origin:50% 2px">${window.Alive.pen("#3b46d6")}</div>`, guide: ["#0000", "#8a6a00"], layers: () => [{ c: "#1a1c5c", w: 13 }, { c: "#7f8cff", w: 2.4, off: -2.6, o: 0.8 }],
          card: (p, label) => `<small>${label}</small><span>${p.key.toLowerCase()}${a.done ? p.key : "?"}</span>`, hear: (p) => ctx.say(a.done ? `Captain ${p.sound || p.key}!` : `Write Big ${p.sound || p.key}!`), name: (p) => `Captain ${p.sound}!`, check: (own, p) => window.Scribble.sized(own, p.key),
          asks(b, name, l, i) { const id = turn; says(""); ctx.later(() => { if (id === turn && live) bub(i < 0 ? TEXT.watch : `${TEXT.help} <b>BIG ${l.toLowerCase()}?</b>`, i >= 0); }, SHOW * 0.8); ctx.say(i < 0 ? "Help! Watch me!" : `${i ? "" : "Your turn! "}Help! Write ${name}!`); if (!i) ctx.later(() => { if (id === turn && live) a.word(TEXT.go, a.box.x, k.H * 0.4); }, SHOW); },
          helps(kind) { bub(TEXT[kind]); ctx.say(kind === "part" ? "One more line!" : `Like this! ${a.cur.name}`); },
          layout(W, H) {
            const w = wide(), d = w ? Math.min(W * 0.52, H * 0.94) : 0, lw = w ? d : W * 0.95, lh = w ? d : H * 0.6, cx = w ? W * 0.61 : W / 2, cy = w ? H * 0.49 : H * 0.315, rw = w ? W * 0.27 : W * 0.44, kz = w ? Math.min(W * 0.12, H * 0.22) : Math.min(W * 0.19, H * 0.105); L = { x: W * 0.035, w: rw, floor: H * (w ? 0.76 : 0.9), kz };
            lamp.style.cssText = `left:${cx - lw / 2}px; top:${cy - lh / 2}px; width:${lw}px; height:${lh}px;`; roof.style.cssText = `left:${L.x}px; top:${L.floor}px; width:${rw}px; height:${H - L.floor + 10}px;`; k.stage.style.setProperty("--kz", `${kz}px`); beam.setAttribute("viewBox", `0 0 ${W} ${H}`); beam.innerHTML = `<path d="M${W * 0.5 - 16} ${H} L${cx - lw * 0.42} ${cy + lh * 0.1} L${cx + lw * 0.42} ${cy + lh * 0.1} L${W * 0.5 + 16} ${H}Z" fill="#ffe874" opacity=".28"/>`;
            saved.forEach((p, i) => stand(p, i, 1)); stir(); return { x: cx, y: cy, w: lw * 0.6, h: lh * 0.66 };
          },
          paint() { const t = performance.now(); if (t - last < 60) return; last = t; noise(0.06, "bandpass", 1500 + Math.random() * 700, 1200, 0.09); },
          next(n, eg) {
            clear(); turn++; act = eg ? 0 : (n + 1) % 3; const el = mk(`cap-kid ${["hang", "run", "up"][act]}`, k.stage, '<div class="sw"></div>'), ms = window.Alive.pal(a.cur.key.toLowerCase(), "var(--kz)"); el.firstChild.appendChild(ms); kid = { el, ms, x: 0, y: 0 }; mood("sad"); if (act) bad = mk(`cap-bad ${act === 1 ? "chick" : "ufo"}`, k.stage, `<b>${act === 1 ? "🐓" : "🛸"}</b>`); if (act === 2) ray = mk("cap-ray", k.stage);
            t0 = performance.now(); live = true; stir(); [kid.el, bad, ray].forEach((e) => e && e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500 })); tone(660, 0.1, "triangle", 0.12); tone(990, 0.12, "triangle", 0.1, 0.08); ctx.later(showCard, 0); return SHOW;
          },
          hurry() { if (!live || performance.now() - t0 < 300) return false; if (fly && fly.currentTime < SHOW * 0.7) fly.currentTime = SHOW * 0.7; return true; }, // (an eager child: the card goes up at once)
          intro() { return rescue(0, "#ffb02e", true); },
          done(n, end) {
            const ms = rescue(n, COL[n % 3]); if (!end) return ms;
            ctx.later(() => { k.wrap.classList.add("party"); a.word(TEXT.party, k.W / 2, k.H * 0.12); const w = wide(), z = w ? Math.min(k.W * 0.22, k.H * 0.55) : Math.min(k.W * 0.4, k.H * 0.28); saved.forEach((p, i) => { if (saved.length < 2) p.me.hop(k.W / 2, k.H * 0.85, z, 450); else if (w) p.me.hop(k.W * (0.42 + 0.23 * i), k.H * 0.86, z * 0.9, 450); else p.me.hop(k.W * [0.27, 0.73, 0.74][i], k.H * [0.5, 0.5, 0.9][i], z, 450); p.me.el.classList.replace("idle", "dance"); }); [523, 523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.14, "square", 0.09, i * 0.15)); }, 3150); return 5500;
          },
          wrong(other) {
            const same = other.toLowerCase() === a.cur.key.toLowerCase(), me = window.Alive.creature(a, a.drawing(), same ? "#9fb0c8" : "#a9b36a", { back: cape(same) }); a.inkEl.innerHTML = ""; says(""); me.el.classList.add("idle"); sweep(300, 700, 0.3, "square", 0.08); if (same) me.hop(a.box.x, a.box.y + a.box.h * 0.3, Math.max(a.box.w, a.box.h) * 0.62, 300);
            ctx.later(() => { a.word(same ? TEXT.small : TEXT.wrong, a.box.x, k.H * 0.12, true); ctx.say(same ? "Too little!" : "Wrong hero!"); me.el.classList.replace("idle", "rasp"); me.el.classList.add("sad"); sweep(420, 160, 0.6, "sawtooth", 0.1); }, 750);
            ctx.later(() => { me.el.animate([{ transform: me.css() }, { transform: `translate(${me.x + (same ? 0 : k.W * 0.3)}px, ${k.H + 90}px) scale(${me.s}) rotate(40deg)` }], { duration: 520, easing: "cubic-bezier(.5,-.4,.8,.6)", fill: "forwards" }); sweep(1000, 200, 0.5, "sine", 0.12); }, 1900); ctx.later(() => me.el.remove(), 2450); return 2480;
          },
          timeout() { says(""); k.card.innerHTML = k.card.innerHTML.replace("?", a.cur.key); a.word(TEXT.late, L.x + L.w / 2, L.floor - L.kz * 2, true); sweep(700, 160, 0.9, "triangle", 0.12); },
        };
      }, { size: "big", use: (it) => it.text.toUpperCase() !== "L" /* a little l looks just like a big I */, first: (it) => "ABDEFGHMNQRT".includes(it.text.toUpperCase()), eg: ["R", "E", "H", "T", "B"] });
    },
  });
})();
