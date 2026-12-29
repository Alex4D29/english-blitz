// SLEEPING GIANT (2026-12-27): a letter tracing game (js/tracer.js). A giant snores on his back, seen from above. Draw the
// letter on his belly with a marker: he giggles and twitches in his sleep. Letter finished: he wakes up, sees his tummy,
// roars, and you run away. 3 giants.
(function () {
  const TEXT = {
    name: { en: "Sleeping Giant" }, icon: "😴", instruction: { en: "DRAW ON THE\nGIANT!" },
    howTo: { en: { steps: [["😴", "Shhh! The giant is asleep."], ["🖍️", "Draw the letter on his belly: drag along the dotted lines. It tickles!"], ["🏃", "Finish the letter and he wakes up. RUN! Do 3 giants."]], tips: window.Tracer.tips } },
    hee: ["HEE HEE!", "TEE HEE!", "HA HA!", "HEE HEE!"], huh: "HUH?", roar: ["MY TUMMY!!", "WHO DID THIS?!", "HEYYY!!"], win: "RUN AWAY!",
  };
  const LOOK = [["#ffcf9f", "#3aa655", "#7a4a21", "#d9541e"], ["#b9e08a", "#7a4fe0", "#444a8a", "#2b2b2b"], ["#9fd8f2", "#e8a21c", "#8a3a5a", "#f2f2f2"]]; // skin, shirt, trousers, hair
  const CSS = `
  .slg .wk-stage { background:radial-gradient(circle, #5cb84a 0 3px, #0000 4px) 0 0 / 46px 40px, #7fd162; }
  .slg-in { position:absolute; inset:0; } .slg-in > svg.gi { position:absolute; inset:0; width:100%; height:100%; overflow:visible; } .slg-in.zz { animation:slg-zz 1.5s ease-in-out infinite alternate; } .slg-in.jig { animation:slg-jig .09s linear infinite alternate; } .slg-in.mad { animation:slg-mad .07s linear infinite alternate; }
  .slg-foot { transform-box:fill-box; transform-origin:0 50%; } .jig .slg-foot { animation:slg-foot .1s linear infinite alternate; }
  .slg-arm { transform-origin:0 0; } .jig .slg-arm, .mad .slg-arm { animation:slg-arm .12s linear infinite alternate; } .slg .trc-face:not(.scream) .mo { top:82%; }
  .slg-z { position:absolute; z-index:6; font-size:34px; color:#fff; -webkit-text-stroke:2px #111; paint-order:stroke fill; pointer-events:none; animation:slg-z 1.6s ease-out forwards; }
  .slg-pen { position:absolute; width:26px; height:104px; margin:-2px 0 0 -13px; transform:rotate(-28deg); transform-origin:50% 2px; }
  .slg-me { position:absolute; z-index:9; pointer-events:none; }
  @keyframes slg-zz { to { transform:scale(1.018); } } @keyframes slg-jig { from { transform:translate(-3px, 2px); } to { transform:translate(3px, -2px); } } @keyframes slg-mad { from { transform:translateX(-8px); } to { transform:translateX(8px); } } @keyframes slg-arm { from { transform:rotate(-5deg); } to { transform:rotate(6deg); } } @keyframes slg-foot { to { transform:rotate(12deg); } }
  @keyframes slg-z { from { transform:scale(.4); opacity:1; } to { transform:translate(-40px, -90px) scale(1.4) rotate(-20deg); opacity:0; } }
  `;
  const PEN = '<svg viewBox="0 0 26 104"><g stroke="#111" stroke-width="3" stroke-linejoin="round"><path d="M10 2 h6 l3 14 h-12z" fill="#2b1b6b"/><path d="M4 16 h18 v10 h-18z" fill="#fff"/><rect x="2" y="26" width="22" height="74" rx="6" fill="#5a3fd6"/></g></svg>';
  registerMicrogame({
    id: "sleeping-giant", name: TEXT.name, icon: TEXT.icon, howTo: TEXT.howTo, instruction: TEXT.instruction, ...window.Tracer.base,
    start(ctx) {
      return window.Tracer.start(ctx, "slg", CSS, (a) => {
        const { mk, host, k } = a, { tone, sweep, noise } = ctx.sfx; let L = LOOK[0], last = 0, laugh = 0, hee = 0, asleep = false, head = { x: 0, y: 0, r: 60 };
        const inn = mk("slg-in", host, '<svg class="gi"></svg>'), pic = inn.firstChild, face = a.face(inn, "sleep"), me = mk("slg-me", k.stage), MZ = 74; me.appendChild(window.Mascot.el(MZ));
        const home = () => ({ x: k.W * 0.02 + 4, y: k.H - MZ - 12 });
        (function snore() { ctx.later(snore, 1500); if (!asleep || ctx.ended) return; noise(0.7, "lowpass", 160, 420, 0.16); const z = mk("slg-z", k.stage); z.textContent = "Z"; z.style.left = `${head.x}px`; z.style.top = `${head.y - head.r * 0.8}px`; ctx.later(() => z.remove(), 1600); })();
        const wake = () => { asleep = false; };
        return {
          mount: inn, w: 13, tool: `<div class="slg-pen">${PEN}</div>`, guide: ["#0000", "#8a5a3a"], layers: () => [{ c: "#2b1b6b", w: 13 }, { c: "#5a48b8", w: 3, off: -2.5 }],
          layout(W, H) {
            const wide = W > H * 1.05, S = '" stroke="#111" stroke-width="5" stroke-linejoin="round"'; pic.setAttribute("viewBox", `0 0 ${W} ${H}`); let cx = W / 2, cy = H / 2, rx, ry, box, g = "";
            const foot = (x, y, r, rot, flip) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(1 ${flip ? -1 : 1})"><g class="slg-foot"><ellipse rx="${r}" ry="${r * 0.62}" fill="${L[0]}${S}/>${[-0.4, -0.18, 0.06, 0.3].map((q, i) => `<circle cx="${r * (0.95 - Math.abs(q) * 0.3)}" cy="${r * q * 1.2}" r="${r * (i ? 0.15 : 0.24)}" fill="${L[0]}${S}/>`).join("")}</g></g>`;
            // an arm flung up beside his head: from the shoulder (x, y) to the hand (hx, hy); up = which side the thumb is on (always the side by his head: he's on his back, palms up)
            const arm = (x, y, hx, hy, t, up) => {
              const len = Math.hypot(hx - x, hy - y), rot = Math.atan2(hy - y, hx - x) * 180 / Math.PI, line = (d, c, w) => `<path d="${d}" fill="none" stroke="#111" stroke-width="${w + 10}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
              const tips = [[1.05, -0.5], [1.25, 0], [1.05, 0.5], [0.1, 0.95 * up]].map(([q, v]) => `M${len} 0 L${len + t * q} ${t * v}`).join(" ");
              return `<g transform="translate(${x} ${y}) rotate(${rot})"><g class="slg-arm"><circle cx="${len}" r="${t * 0.62}" stroke="#111" stroke-width="10"/>${line(tips, L[0], t * 0.36)}${line(`M0 0 H${len}`, L[0], t * 0.8)}<circle cx="${len}" r="${t * 0.62}" fill="${L[0]}"/>${line(`M0 0 H${len * 0.36}`, L[1], t * 1.2)}</g></g>`;
            };
            const leg = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="${L[2]}${S}/>`;
            if (wide) {
              const r = Math.min(H * 0.18, W * 0.115), t = r * 0.52, fx = W - r * 0.72; ry = H * 0.47; rx = Math.min(W * 0.31, H * 0.64); cx = W * 0.5 + r * 0.2; head = { x: Math.max(r * 1.3, cx - rx - r * 0.72), y: H * 0.5, r };
              const sx = cx - rx * 0.85, lx = cx + rx * 0.5;
              g = `${[-1, 1].map((q) => leg(lx, cy + q * ry * 0.4 - ry * 0.27, fx - lx, ry * 0.54) + foot(fx, cy + q * ry * 0.4, r * 0.52, q * 12, q < 0)).join("")}${arm(sx, cy - ry * 0.66, head.x, H * 0.11, t, -1)}${arm(sx, cy + ry * 0.66, head.x + r * 0.45, H * 0.89, t, 1)}<rect x="${cx - rx * 1.08}" y="${cy - ry * 0.8}" width="${rx * 1.1}" height="${ry * 1.6}" rx="${ry * 0.36}" fill="${L[1]}${S}/>`;
              box = { x: cx, y: cy, w: rx * 1.4, h: ry * 1.62 };
            } else {
              const r = Math.min(W * 0.17, H * 0.125), t = r * 0.56, fy = H - r * 0.72; rx = W * 0.45; ry = Math.min(H * 0.31, W * 0.62); cy = r * 1.95 + ry; head = { x: cx, y: r * 1.25, r };
              const ly = cy + ry * 0.6;
              g = `${[-1, 1].map((q) => leg(cx + q * rx * 0.38 - rx * 0.27, ly, rx * 0.54, Math.max(10, fy - ly)) + foot(cx + q * rx * 0.38, fy, r * 0.52, 90 - q * 12, q > 0)).join("")}${[-1, 1].map((q) => arm(cx + q * rx * 0.74, cy - ry * 0.7, cx + q * Math.min(W / 2 - t * 1.3, r * 2.1), r * 0.95, t, q < 0 ? 1 : -1)).join("")}<rect x="${cx - rx * 0.88}" y="${cy - ry * 1.06}" width="${rx * 1.76}" height="${ry * 1.1}" rx="${ry * 0.36}" fill="${L[1]}${S}/>`;
              box = { x: cx, y: cy, w: rx * 1.6, h: ry * 1.55 };
            }
            const r = head.r, hx = head.x, hy = head.y;
            let hair = ""; for (let i = 0; i < 13; i++) { const t = Math.PI * (0.85 + i / 12 * 1.3); hair += `<circle cx="${hx + Math.cos(t) * r * 0.95}" cy="${hy + Math.sin(t) * r * 0.95}" r="${r * 0.24}" fill="${L[3]}${S}/>`; }
            const ears = [-1, 1].map((q) => `<circle cx="${hx + q * r * 0.98}" cy="${hy + r * 0.12}" r="${r * 0.2}" fill="${L[0]}${S}/>`).join("");
            pic.innerHTML = `${g}${hair}${ears}<circle cx="${hx}" cy="${hy}" r="${r}" fill="${L[0]}${S}/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${L[0]}${S}/><ellipse cx="${cx - rx * 0.3}" cy="${cy - ry * 0.55}" rx="${rx * 0.3}" ry="${ry * 0.14}" fill="#fff5"/><circle cx="${hx}" cy="${hy + r * 0.25}" r="${r * 0.14}" fill="#ff9d8a${S}/>`;
            face.style.setProperty("--fw", `${r * 1.35}px`); face.style.transform = `translate(${hx}px, ${hy + r * 0.12}px)`; const h = home(); me.style.transform = `translate(${h.x}px, ${h.y}px)`;
            return box;
          },
          paint(x, y, p) {
            const t = performance.now(); if (t - last > 70) { last = t; tone(700 + Math.random() * 260, 0.04, "sine", 0.05); }
            if (p > 0.22 + laugh * 0.27 && t - hee > 800) { hee = t; inn.classList.add("jig"); a.word(TEXT.hee[laugh % 4], head.x + 30, head.y - head.r * 1.25); [0, 1, 2, 3].forEach((i) => tone(330 - i * 25, 0.08, "square", 0.08, i * 0.11)); laugh++; ctx.later(() => inn.classList.remove("jig"), 520); }
          },
          next(n) {
            L = LOOK[n % 3]; laugh = 0; asleep = true; inn.className = "slg-in zz"; face.className = "trc-face sleep"; me.getAnimations().forEach((q) => q.cancel()); window.Mascot.mood(me.firstChild, "");
            host.animate([{ transform: `translateX(${k.W * 1.1}px)` }, { transform: "none" }], { duration: 500, easing: "ease-out" }); return 520;
          },
          done(n, end) {
            wake(); inn.className = "slg-in"; const { W, H } = k, h = home(), say = (s, bad) => a.word(s, W / 2, H * 0.24, bad);
            ctx.later(() => { face.className = "trc-face"; say(TEXT.huh); tone(300, 0.12, "square", 0.1); tone(450, 0.2, "square", 0.1, 0.13); }, 350);
            ctx.later(() => { face.className = "trc-face angry scream"; inn.classList.add("mad"); say(TEXT.roar[n % 3], true); sweep(170, 60, 0.8, "sawtooth", 0.2); noise(0.8, "lowpass", 900, 200, 0.4);
              me.animate([{ transform: `translate(${h.x}px, ${h.y}px)` }, { transform: `translate(${W * 0.3}px, ${h.y - 26}px) rotate(-8deg)`, offset: 0.25 }, { transform: `translate(${W * 0.55}px, ${h.y}px) rotate(8deg)`, offset: 0.5 }, { transform: `translate(${W * 0.8}px, ${h.y - 26}px) rotate(-8deg)`, offset: 0.75 }, { transform: `translate(${W + 90}px, ${h.y}px)` }], { duration: 1200, fill: "forwards" }); [0, 1, 2, 3, 4, 5, 6].forEach((i) => tone(500 + (i % 2) * 180, 0.06, "triangle", 0.1, i * 0.14)); }, 1150);
            if (end) ctx.later(() => a.word(TEXT.win, W / 2, H * 0.6), 1700); return end ? 2800 : 2400;
          },
          timeout() { wake(); face.className = "trc-face angry"; },
        };
      });
    },
  });
})();
