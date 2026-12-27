// MONSTER MAKER (2026-12-27): the first freehand writing game (js/tracer.js, `free`; the checker is js/scribble.js). The card shows
// a letter, the child draws it alone on a big sheet of paper, and their own drawing comes ALIVE: eyes, arms, legs, a grin; it
// says its name and hops off the page. A mad scientist asks for each letter ("BIG A!"), watches, and pulls his big lever
// to zap it to life; he shows how it works first (tracer's intro). Can't tell what it is: the dots appear to trace. Surely another letter: that one comes
// alive, says who it is, blows a raspberry and runs off, then the dots. Nothing is ever "wrong". 3 monsters: a party.
(function () {
  const TEXT = {
    ask: (big, l) => `${big ? "BIG" : "little"} ${l}!`, part: "ONE MORE LINE!", dot: "ADD THE DOT!", dots: "LIKE THIS!", watch: "WATCH ME!", go: "YOUR TURN!",
    name: { en: "Monster Maker" }, icon: "🖍️", instruction: { en: "DRAW THE\nLETTER!" },
    howTo: { en: { steps: [["👀", "Look at the letter on the card."], ["🖍️", "Draw it on the paper, all by yourself. BIG means a capital letter, little means a small one."], ["⚡", "The mad scientist brings it to life! Make 3 monsters for a monster party."]], tips: ["Messy is fine! If the game can't read it, dots appear to help.", "Tap the sponge to rub it out and start again.", "Tap the card to hear the letter again."] } },
    alive: ["IT'S ALIVE!", "HELLO!", "ROAAAR!"], not: (l) => `I'M ${l}!`, pfft: "PFFFT!", party: "MONSTER PARTY!",
  };
  const COL = ["#ff5c5c", "#2fb8ff", "#7ed321"];
  const CSS = `
  .mmk .wk-stage { background:repeating-linear-gradient(90deg, #6a4fc9 0 46px, #6147bd 46px 92px); } .mmk-floor { position:absolute; left:0; right:0; bottom:0; height:26%; background:#3b2a7a; border-top:5px solid #111; }
  .mmk-paper { position:absolute; box-sizing:border-box; background:repeating-linear-gradient(#0000 0 46px, #cfe6ff 46px 49px), #fffef6; border:5px solid #111; border-radius:10px; box-shadow:0 9px 0 #0005; transition:opacity .3s, transform .3s; } .mmk-paper::before { content:""; position:absolute; left:50%; top:-14px; width:90px; height:28px; margin-left:-45px; background:#ffe27acc; transform:rotate(-3deg); } .mmk.party .mmk-paper { opacity:0; transform:translateY(60px) scale(.8); }
  .mmk-pen { position:absolute; width:34px; height:112px; margin:-2px 0 0 -17px; transform:rotate(-26deg); transform-origin:50% 2px; }
  .mmk-mon { position:absolute; left:0; top:0; z-index:6; pointer-events:none; transform-origin:0 0; } .mmk-mon .in { position:absolute; inset:0; transform-origin:50% 100%; } .mmk-mon svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
  .mmk-mon .wk-eye { border-width:calc(var(--lw) * .13); animation:mmk-pop .35s cubic-bezier(.3, 2.2, .5, 1) backwards; } .mmk-mon .limb { animation:mmk-in .3s ease-out backwards; } .mmk-mon.dance .in { animation:mmk-dance .3s ease-in-out infinite alternate; } .mmk-mon.idle .in { animation:mmk-idle .7s ease-in-out infinite alternate; } .mmk-mon.rasp .in { animation:mmk-rasp .07s linear infinite alternate; }
  .mmk-sci { position:absolute; left:0; top:0; z-index:3; pointer-events:none; width:var(--cz); height:calc(var(--cz) * 1.45); } .mmk-sci .in { position:absolute; inset:0; transform-origin:50% 100%; animation:mmk-idle .8s ease-in-out infinite alternate; } .mmk-sci svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; }
  .mmk-sci .wk-eye { width:27%; top:27%; border-width:calc(var(--cz) * .035); border-color:#c98a1c; outline:3px solid #111; } .mmk-sci .wk-eye.l { left:19%; } .mmk-sci .wk-eye.r { left:47%; width:31%; top:25%; }
  .mmk-sci .lever { transform-box:view-box; transform-origin:176px 262px; transform:rotate(-24deg); transition:transform .16s cubic-bezier(.4, 0, .4, 1.6); } .mmk-sci.pull .lever { transform:rotate(48deg); } .mmk-sci .mo2, .mmk-sci.pull .mo1, .mmk-sci.eek .mo1 { display:none; } .mmk-sci:is(.pull, .eek) .mo2 { display:block; } .mmk-sci:is(.pull, .yay) .in { animation:mmk-dance .22s ease-in-out infinite alternate; } .mmk-sci.eek .in { animation:mmk-rasp .07s linear infinite alternate; } .mmk-sci .hair { transform-box:fill-box; transform-origin:50% 100%; transition:transform .12s; } .mmk-sci:is(.pull, .eek) .hair { transform:scale(1.12, 1.4); }
  .mmk-bub { position:absolute; left:0; top:0; z-index:16; pointer-events:none; padding:5px 14px 7px; background:#fff; color:#111; border:5px solid #111; border-radius:20px; white-space:nowrap; font-size:var(--bf); line-height:1.15; } .mmk-bub::after { content:""; z-index:-1; position:absolute; left:var(--tail, 24px); bottom:-17px; width:20px; height:20px; background:#fff; border:solid #111; border-width:0 5px 5px 0; transform:rotate(45deg) translate(-4px, -4px); } .mmk-bub b { color:#e8173c; font-weight:inherit; }
  .mmk-bolt { position:absolute; inset:0; z-index:14; width:100%; height:100%; pointer-events:none; }
  .mmk-flash { position:absolute; inset:0; z-index:5; background:#fff; opacity:0; pointer-events:none; } .mmk-disco { position:absolute; inset:-60%; z-index:0; opacity:0; background:repeating-conic-gradient(#ff5c93 0 20deg, #ffd23f 0 40deg, #35d0ff 0 60deg, #7ed321 0 80deg); } .mmk.party .mmk-disco { opacity:.55; animation:mmk-spin 5s linear infinite; }
  @keyframes mmk-pop { from { scale:0; } } @keyframes mmk-in { from { opacity:0; } } @keyframes mmk-dance { from { transform:rotate(-11deg) scale(1.04, .95); } to { transform:rotate(11deg) scale(.97, 1.06) translateY(-9%); } } @keyframes mmk-idle { to { transform:scale(1.03, .96); } } @keyframes mmk-rasp { from { transform:translateX(-4%); } to { transform:translateX(4%) scale(1.05); } } @keyframes mmk-spin { to { transform:rotate(360deg); } }
  `;
  const PEN = (c) => `<svg viewBox="0 0 34 112"><g stroke="#111" stroke-width="4" stroke-linejoin="round"><path d="M12 14 L17 2 L22 14 L27 24 H7Z" fill="${c}"/><rect x="5" y="22" width="24" height="86" rx="5" fill="${c}"/><path d="M5 38 H29 M5 94 H29"/></g></svg>`;
  // The mad scientist: wild white hair, goggles, a lab coat, rubber gloves, one hand on a big lever
  const SCI = `<svg viewBox="0 0 200 290"><g stroke="#111" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><g class="hair"><path d="M36 92 L4 84 L26 64 L4 40 L36 40 L32 8 L62 28 L82 -4 L100 26 L126 -2 L134 32 L166 14 L158 46 L192 48 L168 70 L190 92 L156 94Z" fill="#fff"/></g>
    <path d="M44 160 Q24 220 26 288 H150 Q154 220 138 160Z" fill="#fff"/><path d="M74 160 L92 196 L110 160Z" fill="#7ed321"/><path d="M92 196 V288"/><circle cx="106" cy="222" r="3" fill="#111"/><circle cx="106" cy="250" r="3" fill="#111"/><path d="M44 178 Q8 206 22 246" stroke-width="28"/><path d="M44 178 Q8 206 22 246" stroke="#fff" stroke-width="17"/><circle cx="24" cy="252" r="16" fill="#e0399b"/>
    <path d="M36 84 Q36 36 96 36 Q158 36 158 90 Q158 168 96 168 Q38 168 36 84Z" fill="#b6e36a"/><path d="M36 92 H158" stroke-width="12"/><ellipse cx="99" cy="118" rx="12" ry="9" fill="#8cc63f"/><g class="mo1"><path d="M66 132 Q98 144 134 130 Q126 160 98 160 Q72 160 66 132Z" fill="#5a1020"/><path d="M76 136 L82 145 L90 138 L98 147 L106 139 L114 145 L122 135" fill="#fff" stroke-width="3"/></g><g class="mo2"><ellipse cx="99" cy="146" rx="25" ry="19" fill="#5a1020"/><ellipse cx="99" cy="157" rx="14" ry="7" fill="#ff7d95" stroke="none"/></g>
    <rect x="146" y="256" width="60" height="32" rx="6" fill="#8f98a3"/><g class="lever"><path d="M176 262 V196" stroke-width="13"/><path d="M176 262 V196" stroke="#cfd8de" stroke-width="5"/><circle cx="176" cy="188" r="15" fill="#ff3b3b"/></g><path d="M138 178 Q158 182 170 196" stroke-width="28"/><path d="M138 178 Q158 182 170 196" stroke="#fff" stroke-width="17"/><circle cx="173" cy="204" r="15" fill="#e0399b"/></g></svg>`;
  const f1 = (v) => Math.round(v * 10) / 10;
  registerMicrogame({
    id: "monster-maker", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base, duration: 42000, hardBonusMs: 8000,
    start(ctx) {
      return window.Tracer.start(ctx, "mmk", CSS, (a) => {
        const { mk, host, k } = a, { tone, sweep, noise } = ctx.sfx, back = mk("", null, '<div class="mmk-disco"></div><div class="mmk-floor"></div>'), paper = mk("mmk-paper", host), flash = mk("mmk-flash", k.stage), pals = [], sci = mk("mmk-sci", k.stage, `<div class="in">${SCI}${window.WordKit.EYES}</div>`), bub = mk("mmk-bub", k.stage); let col = COL[0], last = 0, me0 = { x: 0, y: 0, z: 100 }, mood = 0;
        const feel = (m, ms) => { sci.className = `mmk-sci ${m}`; clearTimeout(mood); if (ms) mood = ctx.later(() => { sci.className = "mmk-sci"; }, ms); };
        // His speech bubble, over his head
        const says = (html, big) => { bub.innerHTML = html; bub.style.setProperty("--bf", `${Math.max(17, Math.min(big ? 44 : 30, me0.z * (big ? 0.24 : 0.17)))}px`); const w = bub.offsetWidth, x = Math.max(4, Math.min(k.W - w - 6, me0.x + me0.z / 2 - w / 2)), y = Math.max(4, me0.y - bub.offsetHeight - 16); bub.style.setProperty("--tail", `${Math.max(12, Math.min(w - 40, me0.x + me0.z * 0.45 - x))}px`); bub.style.transform = `translate(${x}px, ${y}px)`; bub.animate([{ scale: 0.5 }, { scale: 1.1, offset: 0.6 }, { scale: 1 }], { duration: 300 }); };
        // The lever: lightning from his machine to the drawing
        const lever = () => { feel("pull", 1500); ctx.sfx.slam(); const x0 = me0.x + me0.z * 0.9, y0 = me0.y + me0.z * 1.15, d = [0, 1, 2].map(() => { let p = `M${x0} ${y0}`; for (let i = 1; i < 7; i++) p += `L${x0 + (a.box.x - x0) * i / 6 + (i < 6 ? (Math.random() - 0.5) * 70 : 0)} ${y0 + (a.box.y - y0) * i / 6 + (i < 6 ? (Math.random() - 0.5) * 70 : 0)}`; return p; }).join(""); const b = mk("", k.stage, `<svg class="mmk-bolt" fill="none" stroke-linejoin="round"><path d="${d}" stroke="#35d0ff" stroke-width="11" opacity=".7"/><path d="${d}" stroke="#fff" stroke-width="4"/></svg>`); b.firstChild.animate([{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }, { opacity: 0 }], { duration: 420, fill: "forwards" }); ctx.later(() => b.remove(), 430); }; k.stage.insertBefore(back, host);
        // The child's own lines, come alive: thick and coloured, eyes on the top, a grin in the middle, arms at the sides, legs below
        function creature(lines, color) {
          const lw = Math.max(16, a.box.s * 15), P = lines.flat(), X = P.map((p) => p[0]), Y = P.map((p) => p[1]), x0 = Math.min(...X) - lw / 2, x1 = Math.max(...X) + lw / 2, y0 = Math.min(...Y) - lw / 2, y1 = Math.max(...Y) + lw / 2, w = x1 - x0, h = y1 - y0;
          const L = lines.map((l) => l.map(([x, y]) => [f1(x - x0), f1(y - y0)])), Q = L.flat(), d = L.map((l) => (l.length === 1 ? `M${l[0]}h.1` : `M${l.join("L")}`)).join(""), min = (f) => Q.reduce((m, p) => (f(p) < f(m) ? p : m));
          const top = Q.filter((p) => p[1] < lw / 2 + h * 0.14), l = Math.min(...top.map((p) => p[0])), r = Math.max(...top.map((p) => p[0])), ez = lw * 1.25, apart = r - l > ez * 2.2, mid = (l + r) / 2, eyes = apart ? [l, r] : [mid - ez * 0.52, mid + ez * 0.52], ey = lw * 0.25;
          const low = Q.filter((p) => p[1] > h - lw / 2 - h * 0.1), a0 = Math.min(...low.map((p) => p[0])), b0 = Math.max(...low.map((p) => p[0])), legs = b0 - a0 > lw * 1.6 ? [a0, b0] : [(a0 + b0) / 2 - lw * 0.55, (a0 + b0) / 2 + lw * 0.55], far = (p) => eyes.every((e) => Math.hypot(p[0] - e, p[1] - ey) > ez * 0.95);
          const open = Q.filter(far), m = (open.length ? open : Q).reduce((q, p) => (Math.hypot(p[0] - w / 2, p[1] - h * 0.6) < Math.hypot(q[0] - w / 2, q[1] - h * 0.6) ? p : q)), side = (s) => min((p) => p[0] * s + Math.abs(p[1] - h * 0.55) * 0.35), al = side(1), ar = side(-1), g = lw * 0.95;
          const arm = ([x, y], s) => `M${x} ${y}q${s * g * 0.9} ${g * 0.4} ${s * g * 1.25} ${-g * 0.9}`, limb = `${arm(al, -1)}${arm(ar, 1)}${legs.map((x) => `M${f1(x)} ${f1(h - lw * 0.6)}v${f1(g * 1.25)}`).join("")}`;
          const el = mk("mmk-mon", k.stage, `<div class="in"><svg viewBox="0 0 ${f1(w)} ${f1(h)}" fill="none" stroke-linecap="round" stroke-linejoin="round"><g class="limb"><path d="${limb}" stroke="#111" stroke-width="${lw * 0.42}"/><path d="${limb}" stroke="${color}" stroke-width="${lw * 0.2}"/>${legs.map((x, i) => `<ellipse cx="${f1(x + (i ? 1 : -1) * lw * 0.16)}" cy="${f1(h + lw * 0.62)}" rx="${lw * 0.42}" ry="${lw * 0.24}" fill="#111"/>`).join("")}</g>
            <path d="${d}" stroke="#111" stroke-width="${lw + 10}"/><path d="${d}" stroke="${color}" stroke-width="${lw}"/><path d="${d}" stroke="#fff" opacity=".35" stroke-width="${lw * 0.2}" transform="translate(${-lw * 0.18} ${-lw * 0.18})"/>
            <g transform="translate(${m}) scale(${lw / 30})"><path class="mouth" d="M-17 -7 Q0 -2 17 -7 Q15 15 0 16 Q-15 15 -17 -7Z" fill="#5a1020" stroke="#111" stroke-width="3.5"/><path d="M-7 10 Q0 3 8 10 Q2 15 -7 10Z" fill="#ff7d95"/><path d="M-8 -5 L-5 2 L-1 -4Z" fill="#fff"/></g></svg>${eyes.map((x, i) => `<div class="wk-eye" style="left:${f1(x - ez / 2)}px; top:${f1(ey - ez * (i ? 0.62 : 0.5))}px; width:${f1(ez * (i ? 1.12 : 1))}px; animation-delay:${i * 90}ms"><i></i></div>`).join("")}</div>`);
          el.style.width = `${w}px`; el.style.height = `${h}px`; el.style.setProperty("--lw", `${lw}px`);
          const o = { el, w, h, x: x0, y: y0, s: 1, put(x, y, s) { Object.assign(o, { x, y, s }); el.style.transform = o.css(); }, css: () => `translate(${f1(o.x)}px, ${f1(o.y)}px) scale(${o.s.toFixed(3)})`,
            // Hop so that its feet are at (cx, floor), z px big
            hop(cx, floor, z, ms) { const from = o.css(), s = z / Math.max(w, h + lw * 0.9), fx = o.x, fy = o.y; o.put(cx - w * s / 2, floor - (h + lw * 0.9) * s, s); el.animate([{ transform: from }, { transform: `translate(${f1((fx + o.x) / 2)}px, ${f1(Math.min(fy, o.y) - 50)}px) scale(${((1 + s) / 2).toFixed(3)})`, offset: 0.5 }, { transform: o.css() }], { duration: ms, easing: "ease-in-out" }); } }; o.put(x0, y0, 1); return o;
        }
        const wide = () => k.W > k.H * 1.05, home = (i) => (wide() ? { x: k.W * 0.9, y: k.H * [0.95, 0.63, 0.31][i], z: Math.min(k.W * 0.15, k.H * 0.27) } : { x: k.W * [0.5, 0.7, 0.9][i], y: k.H * 0.975, z: Math.min(k.W * 0.2, k.H * 0.16) });
        const zap = () => { flash.animate([{ opacity: 0.95 }, { opacity: 0.1 }, { opacity: 0.8 }, { opacity: 0 }], { duration: 420 }); k.stage.animate([{ transform: "translate(-5px, 3px)" }, { transform: "translate(5px, -3px)" }, { transform: "none" }], { duration: 140, iterations: 2 }); noise(0.35, "highpass", 1200, 5000, 0.35); sweep(120, 1400, 0.3, "sawtooth", 0.12); };
        return {
          free: true, w: 13, asks(big, name, l, i) { says(i < 0 ? TEXT.watch : `<b>${TEXT.ask(big, l)}</b>`, i >= 0); ctx.say(i < 0 ? "Watch me!" : i ? `Now draw a ${name}!` : `Your turn! Draw a ${name}!`); if (!i) a.word(TEXT.go, k.W / 2, k.H * 0.45); },
          helps(kind) { const dot = kind === "part" && "ij".includes(a.cur.key) && a.cur.strokes[0].done; says(TEXT[dot ? "dot" : kind]); ctx.say(dot ? "Add the dot!" : kind === "part" ? "One more line!" : `Like this! ${a.cur.name}`); }, get tool() { return `<div class="mmk-pen">${PEN(col)}</div>`; }, guide: ["#0000", "#7a68c9"], layers: () => [{ c: col, w: 13 }, { c: "#fff", w: 2.4, off: -2.6, o: 0.45 }],
          layout(W, H) {
            const big = wide(), pw = big ? Math.min(W * 0.56, H * 1.15) : W * 0.93, ph = big ? H * 0.93 : H * 0.66, x = big ? W * 0.52 - pw / 2 : (W - pw) / 2, y = big ? H * 0.035 : H * 0.025; const cz = big ? Math.min(W * 0.2, H * 0.44) : Math.min(W * 0.3, H * 0.175); me0 = { z: cz, x: W * 0.015, y: H * 0.985 - cz * 1.45 }; sci.style.cssText = `--cz:${cz}px; transform:translate(${me0.x}px, ${me0.y}px);`; paper.style.cssText = `left:${x}px; top:${y}px; width:${pw}px; height:${ph}px;`;
            pals.forEach((p, i) => { const q = home(i); p.hop(q.x, q.y, q.z, 1); }); return { x: x + pw / 2, y: y + ph * 0.52, w: pw * 0.72, h: ph * 0.76 };
          },
          paint() { const t = performance.now(); if (t - last < 60) return; last = t; noise(0.06, "bandpass", 2100 + Math.random() * 900, 1500, 0.09); },
          next(n) { col = COL[n % 3]; const pen = k.stage.querySelector(".mmk-pen"); if (pen) pen.innerHTML = PEN(col); paper.animate([{ transform: `translateY(${-k.H}px) rotate(-6deg)` }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(.2,1.2,.4,1)" }); return 400; },
          // The example: zap, it's alive, and it runs off
          intro() {
            lever(); const lines = a.drawing(); ctx.later(() => { const me = creature(lines, "#ffb02e"); a.inkEl.innerHTML = ""; zap(); me.el.classList.add("dance"); says(TEXT.alive[0]); ctx.say("It's alive!"); [330, 440, 554, 659].forEach((f, i) => tone(f, 0.12, "square", 0.09, i * 0.13));
              ctx.later(() => { me.el.animate([{ transform: me.css() }, { transform: `translate(${k.W + 60}px, ${me.y - 30}px)` }], { duration: 420, easing: "ease-in", fill: "forwards" }); }, 1250); ctx.later(() => me.el.remove(), 1690); }, 260); return 2000;
          },
          // He pulls the lever, and then:
          done(n, end) { lever(); bub.style.transform = "translate(-999px, 0)"; ctx.later(() => this.wake(n, end), 260); return end ? 4860 : 2560; },
          wake(n, end) {
            const lines = a.drawing(), me = creature(lines, col), { W, H } = k; pals.push(me); a.inkEl.innerHTML = ""; zap(); me.el.classList.add("idle");
            ctx.later(() => { me.el.classList.replace("idle", "dance"); a.word(TEXT.alive[n % 3], W / 2, H * 0.1); [330, 440, 554, 659].forEach((f, i) => tone(f, 0.12, "square", 0.09, i * 0.13)); }, 480);
            ctx.later(() => { const q = home(n); me.hop(q.x, q.y, q.z, 480); ctx.sfx.sweep(300, 800, 0.3, "sine", 0.14); }, 1700);
            ctx.later(() => me.el.classList.replace("dance", "idle"), 2200); if (!end) return;
            ctx.later(() => {
              k.wrap.classList.add("party"); feel("yay"); a.word(TEXT.party, W / 2, H * 0.12); const big = wide(), z = big ? Math.min(W * 0.27, H * 0.52) : Math.min(W * 0.42, H * 0.33); pals.forEach((p, i) => { if (pals.length < 2) p.hop(W / 2, H * 0.88, z, 450); else if (big) p.hop(W * (0.35 + 0.25 * i), H * 0.88, Math.min(W * 0.23, z), 450); else p.hop(W * [0.26, 0.74, 0.7][i], H * [0.52, 0.52, 0.93][i], z, 450); p.el.classList.replace("idle", "dance"); p.el.querySelector(".in").style.animationDelay = `${-i * 0.15}s`; });
              [523, 523, 659, 784, 659, 784, 1047, 784, 1047].forEach((f, i) => { tone(f, 0.12, "square", 0.08, i * 0.2); noise(0.05, "lowpass", 200, 80, 0.5, i * 0.2); });
            }, 2250);
          },
          wrong(other) {
            const me = creature(a.drawing(), "#a9b36a"), { W, H } = k; feel("eek", 1900); a.inkEl.innerHTML = ""; ctx.sfx.sweep(200, 500, 0.2, "square", 0.1); me.el.classList.add("idle"); const name = (ctx.items.find((it) => it.text.toUpperCase() === other.toUpperCase()) || {}).say || other.toUpperCase();
            ctx.later(() => { a.word(TEXT.not(other), W / 2, H * 0.1); ctx.say(`I'm ${name}!`); }, 350);
            ctx.later(() => { me.el.classList.replace("idle", "rasp"); a.word(TEXT.pfft, W / 2, H * 0.5, true); noise(0.6, "lowpass", 380, 160, 0.45); tone(92, 0.55, "sawtooth", 0.14); }, 1400);
            ctx.later(() => { me.el.animate([{ transform: me.css() }, { transform: `translate(${W + 60}px, ${me.y - 20}px)` }], { duration: 420, easing: "ease-in", fill: "forwards" }); }, 2050); ctx.later(() => me.el.remove(), 2480); return 2500;
          },
        };
      });
    },
  });
})();
