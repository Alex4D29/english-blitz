// POST OFFICE — a quick-sort game (Claude's idea, named by the teacher; groups from `ctx.sortSets`). Two delivery
// vans wait at the bottom, one each side, each with a label (B and D; -at and -ig…). Parcels come down the belt one
// at a time, each with a letter, picture or word. Flick the parcel left or right (or tap a van, or ← →): the right
// van catches it (BEEP BEEP!); a wrong van HONKs and spits it back onto the belt, ✕. Sort every parcel to win:
// the vans drive off. 3 honks lose. Great for b/d, B/V, L/R.
(function () {
  const TEXT = {
    name: { en: "Post Office" },
    icon: "📦",
    howTo: { en: {
      steps: [
        ["🚚", "Look at the two vans. Each one takes a different letter."],
        ["📦", "A parcel comes down. Flick it to the van it belongs in (or tap the van)."],
        ["✅", "Sort all the parcels!"],
      ],
      tips: ["The wrong van HONKS and spits the parcel back. Three honks and it's over.", "Arrow keys work too.", "When the game speeds up, there are more parcels."],
    } },
    instruction: { en: "SORT THE\nPARCELS!" },
    vanLabel: (t) => `Van for ${t}`,
    beep: ["BEEP BEEP!", "THANKS!", "IN YOU GO!"],
    honk: "HONK!",
    bye: "DELIVERY TIME!",
  };
  const MISSES = 3;

  // The sorting room (2026-12-28): a shelf of parcels, a clock, and a silly postie who waves at a BEEP and gasps at a HONK
  const SHELF = '<svg class="pst-shelf" viewBox="0 0 360 330" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><rect x="6" y="6" width="348" height="322" fill="#8a5528"/><rect x="20" y="20" width="320" height="294" fill="#c98f55"/><rect x="34" y="50" width="78" height="62" fill="#c98a4b"/><path d="M73 50 v62" stroke="#e0b86a" stroke-width="9"/><path d="M130 112 v-44 h60 v44 Z M130 68 l30 26 l30 -26" fill="#fff"/><rect x="208" y="32" width="54" height="80" fill="#ff8fb0"/><path d="M235 32 v80" stroke="#fff" stroke-width="9"/><rect x="272" y="62" width="58" height="50" fill="#7ecbff"/><path d="M301 62 v50" stroke="#fff" stroke-width="9"/><rect x="30" y="138" width="54" height="72" fill="#8fe3a0"/><path d="M57 138 v72" stroke="#fff" stroke-width="9"/><rect x="98" y="146" width="96" height="64" fill="#c98a4b"/><path d="M146 146 v64" stroke="#e0b86a" stroke-width="9"/><g stroke-width="3"><circle cx="135" cy="176" r="11" fill="#fff"/><circle cx="157" cy="175" r="8.8" fill="#fff"/></g><g fill="#111" stroke="none"><circle cx="136" cy="177" r="4.95"/><circle cx="157" cy="176" r="4.4"/></g><path d="M214 210 v-70 a14 14 0 0 1 28 0 v70 Z M250 210 v-56 a14 14 0 0 1 28 0 v56 Z M286 210 v-76 a14 14 0 0 1 28 0 v76 Z" fill="#ffd400"/><rect x="32" y="236" width="104" height="76" fill="#e8a860"/><path d="M84 236 v76" stroke="#e8173c" stroke-width="9"/><rect x="150" y="258" width="60" height="54" fill="#c04dd9"/><path d="M180 258 v54" stroke="#fff" stroke-width="9"/><path d="M226 312 v-46 h100 v46 Z M226 266 l50 30 l50 -30" fill="#fff"/><path d="M306 276 h12 v12 h-12 Z" fill="#e8173c" stroke-width="2"/><path d="M14 116 H346 M14 214 H346" stroke-width="16"/><path d="M14 116 H346 M14 214 H346" stroke="#a8683a" stroke-width="8"/></g></svg>';
  const POSTIE = '<svg class="pst-man" viewBox="0 0 240 340" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g stroke="#111" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M90 300 v30 h-26 M150 300 v30 h26" fill="none" stroke-width="13"/><g class="pst-wave"><path d="M196 196 Q234 170 222 122" fill="none" stroke-width="32"/><path d="M196 196 Q234 170 222 122" fill="none" stroke="#1e6bff" stroke-width="22"/><circle cx="222" cy="110" r="17" fill="#7ed957"/></g><path d="M46 304 Q34 172 120 166 Q206 172 194 304 Z" fill="#1e6bff"/><path d="M120 170 v132" /><circle cx="134" cy="216" r="5" fill="#ffd400"/><circle cx="134" cy="246" r="5" fill="#ffd400"/><path d="M62 186 L176 262" stroke-width="14"/><path d="M62 186 L176 262" stroke="#a8683a" stroke-width="6"/><path d="M130 248 h84 v58 q0 10 -10 10 h-64 q-10 0 -10 -10 Z" fill="#a8683a"/><path d="M130 248 h84 l-42 34 Z" fill="#c98a4b"/><path d="M148 248 l-6 -26 h34 l4 26 M182 248 l8 -20 l22 8 l-6 12" fill="#fff"/><path d="M50 200 Q18 230 46 262" fill="none" stroke-width="32"/><path d="M50 200 Q18 230 46 262" fill="none" stroke="#1e6bff" stroke-width="22"/><circle cx="50" cy="268" r="17" fill="#7ed957"/><g class="pst-mhead"><ellipse cx="120" cy="116" rx="66" ry="64" fill="#7ed957"/><path d="M56 88 Q58 30 120 30 Q182 30 184 88 Z" fill="#e8173c"/><path d="M50 90 Q120 66 200 92 Q214 106 190 106 Q120 82 50 90 Z" fill="#222"/><rect x="104" y="48" width="32" height="22" rx="3" fill="#fff"/><path d="M104 48 l16 13 l16 -13" fill="none" stroke-width="3"/><circle cx="96" cy="116" r="21" fill="#fff"/><circle cx="142" cy="114" r="17" fill="#fff"/><g class="pst-mpup" fill="#111" stroke="none"><circle cx="96" cy="122" r="9"/><circle cx="142" cy="120" r="7"/></g><path class="pst-msm" d="M92 148 Q120 178 148 148 Z" fill="#5a0f1e"/><path class="pst-moh" d="M106 156 q14 -14 28 0 q4 18 -14 18 q-18 0 -14 -18 Z" fill="#5a0f1e"/><circle cx="120" cy="138" r="12" fill="#ff8fb0"/></g></g></svg>';

  const CSS = `
  .pst { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; gap:6px; padding-bottom:6px; }
  .pst-top { flex:none; display:flex; gap:12px; align-items:center; min-height:28px; }
  .pst-left { font-size:1.1rem; padding:2px 10px; background:#fff; border:3px solid #111; border-radius:99px; }
  .pst-pips { display:flex; gap:5px; }
  .pst-pip { width:24px; height:24px; border:3px solid #111; border-radius:50%; background:#fff; }
  .pst-pip.x { background:#ff5a6e; } .pst-pip.x::after { content:"✕"; display:block; text-align:center; color:#fff; font-weight:900; font-size:14px; line-height:18px; }
  .pst-room { position:relative; flex:1; min-height:0; width:100%; max-width:1200px; overflow:hidden; border:5px solid #111; border-radius:16px; box-shadow:0 7px 0 #111;
    background:linear-gradient(180deg, transparent 0 60%, #111 60% 60.7%, #e8173c 60.7% 62%, #111 62% 62.7%, #9aa3b5 62.7%), repeating-linear-gradient(90deg, #ffe9c2 0 46px, #ffdfa8 46px 92px); touch-action:none; }
  /* Yellow parking lines for the vans */
  .pst-room::before { content:""; position:absolute; left:0; right:0; top:62.7%; bottom:0; background:repeating-linear-gradient(100deg, transparent 0 70px, rgba(255,212,0,.55) 70px 80px); }
  .pst-shelf { position:absolute; left:2%; top:3%; width:35%; height:57%; }
  .pst-man { position:absolute; right:4%; top:5%; width:30%; height:60%; overflow:visible; }
  .pst-man .pst-moh, .pst-man.no .pst-msm { display:none; } .pst-man.no .pst-moh { display:inline; }
  .pst-man .pst-wave { transform-origin:196px 196px; } .pst-man.yay .pst-wave { animation:pst-wave .16s ease-in-out infinite alternate; }
  .pst-man.yay { animation:pst-hop .22s ease-in-out 4 alternate; } .pst-man.no .pst-mhead { animation:pst-gasp .1s linear 6 alternate; }
  .pst-man .pst-mpup { animation:pst-peer 2.4s steps(3) infinite alternate; }
  @keyframes pst-wave { from { transform:rotate(-18deg); } to { transform:rotate(16deg); } }
  @keyframes pst-gasp { from { transform:translateX(-5px); } to { transform:translateX(5px); } }
  @keyframes pst-peer { from { transform:translateX(-7px); } to { transform:translateX(4px); } }
  .pst-belt { position:absolute; left:50%; top:0; width:var(--pz); height:62%; margin-left:calc(var(--pz) / -2); background:repeating-linear-gradient(0deg, #444 0 16px, #555 16px 32px);
    border-left:5px solid #111; border-right:5px solid #111; animation:pst-belt .6s linear infinite; }
  /* Big bouncing arrows from the parcel down to each van, in the van's colour (the teacher: make it clearer the parcels go in the vans) */
  .pst-arrow { position:absolute; top:62.5%; z-index:2; font-size:clamp(2.6rem, 9vw, 4rem); line-height:1; font-weight:900; color:var(--c); -webkit-text-stroke:3px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 rgba(0,0,0,.3); animation:pst-point .55s ease-in-out infinite alternate; pointer-events:none; }
  .pst-arrow.l { left:27%; --dx:-10px; } .pst-arrow.r { right:27%; --dx:10px; }
  .pst-room.wide .pst-arrow { top:65%; font-size:5.4rem; } .pst-room.wide .pst-arrow.l { left:34.5%; } .pst-room.wide .pst-arrow.r { right:34.5%; }
  .pst-arrow.hide { opacity:0; transition:opacity .2s; }
  @keyframes pst-point { from { translate:0 0; } to { translate:var(--dx) 10px; } }
  /* A parcel (--pz): a brown box with tape and a label */
  .pst-parcel { position:absolute; left:50%; top:0; width:var(--pz); height:calc(var(--pz) * .86); margin-left:calc(var(--pz) / -2); z-index:4; pointer-events:none;
    background:linear-gradient(90deg, transparent 44%, #e0b86a 44% 56%, transparent 56%), #c98a4b; border:4px solid #111; border-radius:8px; box-shadow:0 5px 0 rgba(0,0,0,.3);
    display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; }
  .pst-parcel b { padding:2px 8px; background:#fff; border:3px solid #111; border-radius:8px; font-weight:900; color:#111; line-height:1.1; white-space:nowrap; }
  .pst-parcel i { font-style:normal; line-height:1; }
  /* A van (--vz): a red body with a label on the side, a windscreen, wheels, a little face */
  .pst-van { position:absolute; bottom:4%; width:var(--vz); height:calc(var(--vz) * .7); z-index:3; cursor:pointer; touch-action:none; }
  .pst-van > * { position:absolute; box-sizing:border-box; pointer-events:none; }
  .pst-van.l { left:3%; } .pst-van.r { right:3%; }
  .pst-body { left:0; right:30%; top:0; bottom:18%; background:var(--c); border:4px solid #111; border-radius:10px 4px 6px 6px; }
  .pst-cab { right:0; width:36%; top:14%; bottom:18%; background:var(--c); border:4px solid #111; border-radius:4px 22px 8px 4px; }
  .pst-van.l .pst-body { left:30%; right:0; border-radius:4px 10px 6px 6px; } .pst-van.l .pst-cab { left:0; right:auto; border-radius:22px 4px 4px 8px; }
  /* The van's silly face on its cab: googly eyes in the windscreen, a big toothy grin, eyebrows that only show when it's cross */
  .pst-win { right:3%; width:30%; top:20%; height:30%; background:#bfe9ff; border:3px solid #111; border-radius:6px 16px 6px 6px; z-index:2; }
  .pst-van.l .pst-win { left:3%; right:auto; border-radius:16px 6px 6px 6px; }
  .pst-eye { top:22%; width:13%; aspect-ratio:1; background:#fff; border:3px solid #111; border-radius:50%; z-index:3; overflow:hidden; }
  .pst-eye.a { right:18%; } .pst-eye.b { right:4%; width:11%; top:25%; }
  .pst-van.l .pst-eye.a { left:4%; right:auto; width:11%; top:25%; } .pst-van.l .pst-eye.b { left:18%; right:auto; width:13%; top:22%; }
  .pst-eye i { position:absolute; left:28%; top:30%; width:46%; aspect-ratio:1; background:#111; border-radius:50%; animation:pst-roll 1.1s ease-in-out infinite alternate; }
  .pst-grin { right:6%; width:24%; top:56%; height:14%; z-index:3; background:#5a0f1e; border:3px solid #111; border-radius:10% 10% 50% 50% / 14% 14% 86% 86%; overflow:hidden; }
  .pst-van.l .pst-grin { left:6%; right:auto; }
  .pst-grin::before { content:""; position:absolute; left:8%; right:8%; top:0; height:34%; background:repeating-linear-gradient(90deg, #fff 0 22%, #ddd 22% 25%); }
  .pst-brow { top:16%; width:13%; height:5%; background:#111; border-radius:99px; z-index:4; opacity:0; transition:opacity .1s; }
  .pst-brow.a { right:18%; transform:rotate(18deg); } .pst-brow.b { right:4%; transform:rotate(-18deg); }
  .pst-van.l .pst-brow.a { left:4%; right:auto; transform:rotate(18deg); } .pst-van.l .pst-brow.b { left:18%; right:auto; transform:rotate(-18deg); }
  .pst-van.honk .pst-brow { opacity:1; }
  .pst-van.honk .pst-grin { border-radius:50%; width:14%; right:11%; } .pst-van.l.honk .pst-grin { left:11%; }
  .pst-van.hop .pst-eye i { height:18%; top:44%; border-radius:99px; animation:none; }   /* happy squinty eyes */
  @keyframes pst-roll { from { transform:translate(-25%, -15%); } to { transform:translate(25%, 15%); } }
  .pst-wheel { bottom:0; width:24%; aspect-ratio:1; background:radial-gradient(circle, #bbb 0 25%, #222 27%); border:3px solid #111; border-radius:50%; }
  .pst-wheel.a { left:10%; } .pst-wheel.b { right:10%; }
  .pst-tag { left:8%; right:38%; top:12%; bottom:30%; background:#fff; border:3px solid #111; border-radius:8px; display:flex; align-items:center; justify-content:center;
    font-weight:900; color:#111; line-height:1; white-space:nowrap; z-index:2; }
  .pst-van.l .pst-tag { left:38%; right:8%; }
  .pst-van.hop { animation:pst-hop .25s ease-in-out 2 alternate; }
  .pst-van.honk { animation:pst-shake .08s linear 6 alternate; }
  .pst-van.go { transition:transform 1s ease-in; }
  .pst-fx { position:absolute; inset:0; pointer-events:none; z-index:8; overflow:visible; }
  .pst-word { position:absolute; transform:translate(-50%, -50%) rotate(-8deg); font-size:1.9rem; color:#ffd400; -webkit-text-stroke:2px #111; paint-order:stroke fill;
    text-shadow:0 4px 0 #111; white-space:nowrap; animation:pst-word 1s ease-out forwards; }
  .pst-word.bad { color:#ff5a6e; }
  @keyframes pst-belt { to { background-position:0 32px; } }
  @keyframes pst-nudge { to { translate:-8px 0; } }
  @keyframes pst-hop { to { translate:0 -10%; } }
  @keyframes pst-shake { from { rotate:-4deg; } to { rotate:4deg; } }
  @keyframes pst-word { from { opacity:1; scale:.5; } 25% { scale:1.15; } 75% { opacity:1; } to { opacity:0; translate:0 -40px; } }
  @media (prefers-reduced-motion: reduce) { .pst-man, .pst-man *, .pst-belt, .pst-arrow, .pst-van.hop, .pst-van.honk, .pst-word { animation:none !important; } }
  `;
  function injectCss() { if (document.getElementById("pst-css")) return; const s = document.createElement("style"); s.id = "pst-css"; s.textContent = CSS; document.head.appendChild(s); }

  registerMicrogame({
    id: "post-office",
    name: TEXT.name,
    icon: TEXT.icon,
    howTo: TEXT.howTo,
    instruction: TEXT.instruction,
    contentTypes: ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"],
    duration: 18000,
    input: "slice",
    tutorial: true,

    start(ctx) {
      injectCss();
      const speed = ctx.speed || 1;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const { tone, sweep, noise } = ctx.sfx;
      const G = ctx.sortSets(speed >= 1.5 ? 8 : 6);
      const queue = G.items.slice();

      const wrap = document.createElement("div");
      wrap.className = "pst";
      wrap.innerHTML = `<div class="pst-top"><span class="pst-left">📦 <b>${queue.length}</b></span><div class="pst-pips">${'<span class="pst-pip"></span>'.repeat(MISSES)}</div></div>`;
      const room = document.createElement("div");
      room.className = "pst-room";
      room.innerHTML = SHELF + POSTIE + '<div class="pst-belt"></div><div class="pst-arrow l" style="--c:#e8173c">⬋</div><div class="pst-arrow r" style="--c:#3d8bfd">⬊</div>';
      const vans = G.bins.map((b, i) => {
        const el = document.createElement("div");
        el.className = `pst-van ${i ? "r" : "l"}`;
        el.style.setProperty("--c", i ? "#3d8bfd" : "#e8173c");
        el.setAttribute("aria-label", TEXT.vanLabel(b.say));
        el.innerHTML = '<div class="pst-body"></div><div class="pst-cab"></div><div class="pst-win"></div><div class="pst-eye a"><i></i></div><div class="pst-eye b"><i></i></div>' +
          '<div class="pst-brow a"></div><div class="pst-brow b"></div><div class="pst-grin"></div><div class="pst-wheel a"></div><div class="pst-wheel b"></div><div class="pst-tag"></div>';
        el.querySelector(".pst-tag").textContent = b.text;
        room.appendChild(el);
        el.addEventListener("pointerdown", (e) => { e.preventDefault(); e.stopPropagation(); send(i); });
        return el;
      });
      const man = room.querySelector(".pst-man");
      let manN = 0;
      const manAct = (cls, ms) => { const n = ++manN; man.classList.remove("yay", "no"); void man.getBoundingClientRect(); man.classList.add(cls); ctx.later(() => { if (n === manN) man.classList.remove(cls); }, ms); };
      const parcel = document.createElement("div");
      parcel.className = "pst-parcel";
      const fx = document.createElement("div");
      fx.className = "pst-fx";
      room.append(parcel, fx);
      wrap.appendChild(room);
      ctx.root.appendChild(wrap);
      const leftEl = wrap.querySelector(".pst-left b"), missPips = wrap.querySelector(".pst-pips").children;

      let W = 0, H = 0, pz = 90, vz = 150;
      function layout() {
        W = room.clientWidth; H = room.clientHeight;
        pz = Math.max(70, Math.min(W * 0.24, H * 0.32, 190));
        vz = Math.max(110, Math.min(W * 0.38, H * 0.5, 320));
        room.classList.toggle("wide", W > 700);
        room.style.setProperty("--pz", `${pz}px`); room.style.setProperty("--vz", `${vz}px`);
        vans.forEach((v, i) => { const tag = v.querySelector(".pst-tag"); tag.style.fontSize = `${Math.min(vz * 0.2, (vz * 0.44) / window.Core.textW(G.bins[i].text, tag))}px`; });
        if (cur) dress();
        if (cur && !busy) parcel.style.transform = `translateY(${restY()}px)`;
      }
      const restY = () => H * 0.62 - pz * 0.86 - 10;

      // ---------- Parcels ----------
      let cur = null, done = false, busy = true, missN = 0, sorted = 0;
      function dress() {
        const b = parcel.querySelector("b"), i = parcel.querySelector("i");
        b.textContent = cur.text;
        b.style.fontSize = `${cur.kind === "pic" ? pz * 0.36 : Math.min(pz * 0.34, (pz * 0.7) / window.Core.textW(cur.text, b))}px`;
        i.textContent = cur.kind === "word" && cur.pic ? cur.pic : "";
        i.style.fontSize = `${pz * 0.22}px`;
      }
      function next() {
        cur = queue.shift();
        if (!cur) return;
        parcel.innerHTML = "<b></b><i></i>";
        dress();
        parcel.style.opacity = "1";
        parcel.animate([{ transform: `translateY(${-pz}px)` }, { transform: `translateY(${restY()}px)` }], { duration: reduceMotion ? 1 : 450, easing: "ease-out", fill: "forwards" });
        tone(330, 0.05, "triangle", 0.05);
        ctx.later(() => { busy = false; ctx.pauseTimer(0); if (cur && cur.kind !== "letter") ctx.say(cur.spoken); }, reduceMotion ? 10 : 460);
      }
      // Into a van (i: 0 left, 1 right).
      function send(i) {
        if (done || busy || ctx.ended || !cur) return;
        busy = true; ctx.pauseTimer(6000);
        const v = vans[i], vr = v.getBoundingClientRect(), rr = room.getBoundingClientRect();
        const dx = vr.left - rr.left + vr.width / 2 - W / 2, dy = vr.top - rr.top + vr.height * 0.3 - restY() - pz * 0.4;
        const fly = parcel.animate([{ transform: `translateY(${restY()}px)` }, { transform: `translate(${dx * 0.6}px, ${restY() - pz * 0.4}px) rotate(${i ? 20 : -20}deg)`, offset: 0.4 },
          { transform: `translate(${dx}px, ${restY() + dy}px) scale(.5) rotate(${i ? 40 : -40}deg)` }], { duration: reduceMotion ? 1 : 420, easing: "ease-in", fill: "forwards" });
        sweep(500, 900, 0.15, "triangle", 0.06);
        ctx.later(() => { void fly; if (cur.bin === i) caught(v); else honk(v, dx, dy, i); }, reduceMotion ? 10 : 430);
      }
      function caught(v) {
        parcel.style.opacity = "0"; manAct("yay", 900);
        v.classList.remove("hop"); void v.offsetWidth; v.classList.add("hop");
        tone(880, 0.07, "square", 0.07); tone(880, 0.07, "square", 0.07, 0.12);   // beep beep
        word(TEXT.beep[sorted % TEXT.beep.length], false, v === vans[0] ? W * 0.22 : W * 0.78, H * 0.5);
        sorted++;
        leftEl.textContent = queue.length;
        if (!queue.length) { done = true; ctx.win(); driveOff(); return; }
        ctx.later(next, 200);
      }
      function honk(v, dx, dy, i) {
        v.classList.remove("honk"); void v.offsetWidth; v.classList.add("honk");
        manAct("no", 900);
        sweep(260, 220, 0.35, "sawtooth", 0.12); tone(330, 0.3, "square", 0.06);   // HONK
        word(TEXT.honk, true, i ? W * 0.78 : W * 0.22, H * 0.5);
        if (cur.kind !== "letter") ctx.say(cur.spoken);
        missPips[missN].classList.add("x");
        missN++;
        // Spat back out onto the belt.
        parcel.animate([{ transform: `translate(${dx}px, ${restY() + dy}px) scale(.5)` }, { transform: `translate(${dx * 0.5}px, ${restY() - pz * 0.6}px) rotate(${i ? -30 : 30}deg)`, offset: 0.5 }, { transform: `translateY(${restY()}px)` }],
          { duration: reduceMotion ? 1 : 500, easing: "ease-out", fill: "forwards" });
        if (missN >= MISSES) { done = true; ctx.lose(); ctx.later(showAnswer, 520); return; }
        ctx.later(() => { busy = false; ctx.pauseTimer(0); }, 520);
      }
      function driveOff() {
        [523, 659, 784, 1047].forEach((f, k) => tone(f, 0.12, "triangle", 0.1, 0.2 + k * 0.08));
        word(TEXT.bye, false, W / 2, H * 0.3);
        ctx.confetti(fx, W / 2, H * 0.4, { count: 80 });
        manAct("yay", 4000);
        vans.forEach((v, k) => ctx.later(() => { v.classList.add("go"); v.style.transform = `translateX(${k ? W : -W}px)`; }, 500));
      }
      function showAnswer() { if (cur) { vans[cur.bin].classList.add("hop"); word("👉", false, cur.bin ? W * 0.62 : W * 0.38, H * 0.45); } }
      function word(text, bad, x, y) {
        const w = document.createElement("div");
        w.className = "pst-word" + (bad ? " bad" : "");
        w.textContent = text;
        w.style.left = `${Math.max(80, Math.min(W - 80, x))}px`; w.style.top = `${Math.max(26, y)}px`;
        fx.appendChild(w);
        ctx.later(() => w.remove(), 1000);
      }

      // ---------- Flicking ----------
      let start = null;
      room.addEventListener("pointerdown", (e) => { e.preventDefault(); start = { x: e.clientX, y: e.clientY }; });
      room.addEventListener("pointermove", (e) => {
        if (!start) return;
        const dx = e.clientX - start.x;
        if (Math.abs(dx) > 30) { start = null; send(dx < 0 ? 0 : 1); }
      });
      room.addEventListener("pointerup", () => { start = null; });
      function onKey(e) {
        if (e.key === "ArrowLeft") { e.preventDefault(); send(0); } else if (e.key === "ArrowRight") { e.preventDefault(); send(1); }
        else if (e.key === " ") { e.preventDefault(); if (cur) ctx.say(cur.spoken); }
      }
      document.addEventListener("keydown", onKey);

      ctx.onTimeout(() => { done = true; showAnswer(); });

      layout();
      const ro = new ResizeObserver(layout);
      ro.observe(room);
      ctx.say(`${G.bins[0].say}, ${G.bins[1].say}`);
      ctx.later(next, 300);
      ctx.later(() => ctx.hint({ x: room.offsetLeft + W * 0.5, y: room.offsetTop + H * 0.72 }, { x: room.offsetLeft + W * 0.26, y: room.offsetTop + H * 0.72 }, { small: true }), 900);

      // Tutorial: tap the right van for each parcel.
      ctx.tutorial(null, async (f) => {   // (no single answer item: the child's round gets a new pair of groups anyway)
        for (let n = 0; n < G.items.length && !done; n++) {
          await f.until(() => !busy && cur, 3000);
          const c = cur;
          await f.tap(vans[c.bin]);
          await f.until(() => cur !== c || done, 2000);
          await f.step();
        }
      });
      return () => { done = true; ro.disconnect(); document.removeEventListener("keydown", onKey); };
    },
  });
})();
