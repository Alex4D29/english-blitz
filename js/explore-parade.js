// 🥁 ALPHABET PARADE (2026-12-15, ABC Town): a googly-eyed parade drum on every ABC Town screen. Tap it and the
// parade opens: the A–Z letter characters march in a row along a street (A B _ D E), one missing (a dashed "?").
// Three letters wait at the side; drag one into the gap (or tap it).
//  · The right one: it hops in, then the drum goes and each letter hops and is said in turn ("A, B, C, D, E!"),
//    and the whole parade marches off; the next one marches in.
//  · A wrong one: it shakes its head, "That's G! What comes after B?", and hops back. No losing.
// The missing letter is always one of this screen's letters (the A–E screen: A, B, C, D or E), in any place in the
// row (first: "What comes before B?"). The shelf shows the screen's letters, ✔ once you've filled that gap.
// Saved per player: wwe.explore.parade = ["C", …].
(function () {
  "use strict";
  const X = window.Explore;
  if (!X || !X.PLACES.abc) return;
  const C = () => window.Core;
  const KEY = "wwe.explore.parade";
  const H = X.H;
  const AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  // One drum on every ABC Town screen: a free patch of grass.
  const DRUMS = [
    { s: 0, x: 34, y: 38, letters: "ABCDE" },
    { s: 1, x: 66, y: 36, letters: "FGHIJ" },
    { s: 2, x: 8, y: 52, letters: "KLMN" },
    { s: 3, x: 91, y: 50, letters: "OPQR" },
    { s: 4, x: 7, y: 52, letters: "STUV" },
    { s: 5, x: 5, y: 52, letters: "WXYZ" }, // (by the pine, clear of the babies hiding behind W)
  ];

  const load = () => { const v = C().storage.get(KEY, []); return Array.isArray(v) ? v : []; };
  const keep = (L) => { const v = load(); if (v.includes(L)) return false; v.push(L); C().storage.set(KEY, v); return true; };
  const letters = () => (window.WORD_LISTS || []).find((l) => l.id === "letters-az") || { items: [] };
  const sayOf = (L) => { const it = letters().items.find((x) => x.text === L); return (it && it.say) || L; };
  const charOf = (L) => window.Mascot.CHARS.find((c) => c.letter === L && c.unlock !== "town");
  const rnd = (n) => Math.floor(Math.random() * n);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // The drum standing in town
  const mini = () => `<svg viewBox="0 -8 100 108" aria-hidden="true"><g stroke="#333" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <path d="M30 4L22 -6M70 4L78 -6" stroke="#8d6e63" stroke-width="5"/><circle cx="22" cy="-6" r="5" fill="#fff"/><circle cx="78" cy="-6" r="5" fill="#fff"/>
    <path d="M14 18V80A36 11 0 0 0 86 80V18Z" fill="#e53935"/>
    <path d="M14 30L32 70L50 30L68 70L86 30" fill="none" stroke="#ffd54f" stroke-width="4"/>
    <ellipse cx="50" cy="18" rx="36" ry="11" fill="#fff8e1"/><path d="M14 74A36 11 0 0 0 86 74V82A36 11 0 0 1 14 82Z" fill="#c62828"/>
    ${H.eyes(36, 46, 9, 64, 45, 8)}
    <path d="M38 60Q50 70 62 60" fill="#fff" stroke-width="3"/>
  </g></svg>`;

  function open(d) {
    const root = document.getElementById("explore");
    if (!root || root.querySelector(".ap")) return;
    const LEN = innerWidth < 640 ? 4 : 5;
    const sz = () => Math.min(innerWidth * (LEN === 5 ? 0.12 : 0.15), innerHeight * 0.2, 130);
    let busy = false, gapL = null, run = [], tries = 0;
    const box = document.createElement("div"); box.className = "dm ap";
    box.innerHTML = `<div class="dm-in ap-in">
      <div class="ap-head">🥁 ALPHABET PARADE! 🎺</div>
      <div class="ap-street"><div class="ap-row"></div></div>
      <div class="ap-side"><span class="ap-ask">?</span><div class="ap-tray"></div></div>
      <div class="dm-shelf">${[...d.letters].map((L) => `<button class="dm-slot" data-l="${L}"><span class="dm-pic ap-shelfl">${L}</span></button>`).join("")}<span class="dm-count"></span></div>
      <button class="dm-x" aria-label="close">✕</button></div>`;
    const $ = (s) => box.querySelector(s), $$ = (s) => [...box.querySelectorAll(s)];
    const row = $(".ap-row"), tray = $(".ap-tray");
    const bump = (el, c) => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };
    const pal = (L) => {
      const c = charOf(L), w = document.createElement("span"); w.className = "ap-pal"; w.dataset.l = L;
      w.appendChild(window.Mascot.el(sz(), c ? c.id : undefined));
      return w;
    };

    function shelf() {
      const f = load();
      $$(".dm-slot").forEach((s) => s.classList.toggle("got", f.includes(s.dataset.l)));
      $(".dm-count").textContent = `${[...d.letters].filter((L) => f.includes(L)).length} / ${d.letters.length}`;
    }
    const question = () => {
      const k = run.indexOf(gapL);
      return k > 0 ? `What comes after ${sayOf(run[k - 1])}?` : `What comes before ${sayOf(run[k + 1])}?`;
    };
    const chant = (withGap) => run.map((L) => (L === gapL && !withGap ? "who?" : sayOf(L))).join(", ");

    // A new parade marches in
    function deal(L) {
      gapL = L || (() => { const f = load(), left = [...d.letters].filter((x) => !f.includes(x)); const pool = left.length ? left : [...d.letters]; return pool[rnd(pool.length)]; })();
      const g = AZ.indexOf(gapL);
      const start = Math.max(0, Math.min(26 - LEN, g - rnd(LEN)));
      run = [...AZ.slice(start, start + LEN)];
      tries = 0;
      row.innerHTML = "";
      run.forEach((x, k) => {
        if (x === gapL) { const s = document.createElement("span"); s.className = "ap-gap"; s.innerHTML = "<b>?</b>"; s.style.width = `${sz()}px`; s.style.height = `${sz() * 1.05}px`; row.appendChild(s); return; }
        const p = pal(x); p.style.animationDelay = `${k * 0.08}s`; row.appendChild(p);
        p.addEventListener("click", () => { C().say(sayOf(x)); bump(p, "hop"); });
      });
      row.classList.remove("off");
      bump(row, "march");
      // the choices: the right one and two letters near it that aren't in the parade
      const near = [];
      for (let k = 1; near.length < 6 && k < 26; k++) [start - k, start + LEN - 1 + k].forEach((i) => { if (i >= 0 && i < 26) near.push(AZ[i]); });
      const wrong = shuffle(near.slice(0, 4)).slice(0, 2);
      tray.innerHTML = "";
      shuffle([gapL, ...wrong]).forEach((x) => {
        const p = pal(x); p.classList.add("ap-pick");
        tray.appendChild(p);
        drag(p);
      });
      C().sfx.tone(196, 0.08, "square", 0.05); C().sfx.tone(196, 0.08, "square", 0.05, 0.16); C().sfx.tone(262, 0.15, "square", 0.05, 0.32);
      setTimeout(() => { if (box.isConnected) C().say(`${chant(false)}. ${question()}`); }, 700);
    }

    // Drag a letter into the gap, or just tap it
    function drag(p) {
      let st = null;
      p.addEventListener("pointerdown", (e) => {
        if (busy) return;
        e.preventDefault();
        st = { x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
        try { p.setPointerCapture(e.pointerId); } catch (_) {}
        p.classList.add("held");
      });
      p.addEventListener("pointermove", (e) => {
        if (!st || e.pointerId !== st.id) return;
        const dx = e.clientX - st.x, dy = e.clientY - st.y;
        if (Math.hypot(dx, dy) > 10) st.moved = true;
        p.style.translate = `${dx}px ${dy}px`;
        const g = $(".ap-gap"); if (g) g.classList.toggle("near", over(e, g));
      });
      const end = (e) => {
        if (!st || e.pointerId !== st.id) return;
        const moved = st.moved; st = null;
        p.classList.remove("held");
        const g = $(".ap-gap");
        if (g) g.classList.remove("near");
        if (!moved || (g && over(e, g))) put(p);
        else { p.style.translate = ""; C().say(sayOf(p.dataset.l)); }
      };
      p.addEventListener("pointerup", end);
      p.addEventListener("pointercancel", (e) => { if (st && e.pointerId === st.id) { st = null; p.classList.remove("held"); p.style.translate = ""; } });
    }
    const over = (e, g) => { const r = g.getBoundingClientRect(), m = r.width * 0.45; return e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m; };

    function put(p) {
      if (busy) return;
      const L = p.dataset.l, g = $(".ap-gap");
      if (!g) return;
      // fly to the gap
      const a = p.getBoundingClientRect(), b = g.getBoundingClientRect();
      const cur = (p.style.translate || "0px 0px").split(" ").map(parseFloat);
      p.style.transition = "translate .35s cubic-bezier(.3,1.3,.5,1)";
      p.style.translate = `${cur[0] + b.left + b.width / 2 - (a.left + a.width / 2)}px ${cur[1] + b.bottom - a.bottom}px`;
      busy = true;
      if (L === gapL) setTimeout(() => right(p, g), 380);
      else setTimeout(() => wrongOne(p), 380);
    }
    function right(p, g) {
      const L = gapL;
      g.replaceWith(Object.assign(pal(L), { className: "ap-pal ap-pop" }));
      p.remove();
      $$(".ap-pick").forEach((x) => x.classList.add("gone"));
      C().sfx.tone(523, 0.1, "triangle", 0.1); C().sfx.tone(784, 0.16, "triangle", 0.1, 0.1);
      const isNew = keep(L);
      // 🥁 the roll call: each one hops as it's said
      const pals = $$(".ap-row .ap-pal");
      setTimeout(() => {
        if (!box.isConnected) return;
        C().say(`${chant(true)}!`);
        pals.forEach((x, k) => setTimeout(() => {
          bump(x, "call"); window.Mascot.mood(x.firstChild, "cheer");
          C().sfx.tone(k % 2 ? 147 : 110, 0.12, "sine", 0.3); C().sfx.noise && C().sfx.noise(0.05, 0.05);
        }, k * 520));
      }, 350);
      const done = 350 + pals.length * 520 + 300;
      setTimeout(() => {
        if (!box.isConnected) return;
        if (isNew) { shelf(); const s = $(`.dm-slot[data-l="${L}"]`); if (s) bump(s, "just"); }
        C().sfx.fanfare();
        const con = document.createElement("div"); con.className = "ap-conf";
        con.innerHTML = [...Array(14)].map((_, k) => `<i style="--x:${rnd(100)}%;--d:${(k % 5) * 0.08}s">${["🎉", "🎊", "⭐", "🎈"][k % 4]}</i>`).join("");
        $(".ap-street").appendChild(con);
        if (isNew && [...d.letters].every((x) => load().includes(x))) setTimeout(() => C().say("You did the whole parade! Hooray!"), 900);
      }, done);
      setTimeout(() => { if (box.isConnected) bump(row, "off"); }, done + 1100);
      setTimeout(() => { if (!box.isConnected) return; busy = false; $$(".ap-conf").forEach((c) => c.remove()); deal(); }, done + 2100);
    }
    function wrongOne(p) {
      const L = p.dataset.l;
      tries++;
      bump(p, "no");
      C().say(`That's ${sayOf(L)}! ${question()}`);
      C().sfx.tone(220, 0.12, "square", 0.05); C().sfx.tone(180, 0.18, "square", 0.05, 0.12);
      setTimeout(() => {
        p.style.transition = "translate .4s ease-out"; p.style.translate = "";
        setTimeout(() => { p.style.transition = ""; busy = false; }, 420);
        if (tries >= 2) { const r = $$(".ap-pick").find((x) => x.dataset.l === gapL); if (r) r.classList.add("glow"); }
      }, 700);
    }

    $(".dm-x").addEventListener("click", () => box.remove());
    box.addEventListener("click", (e) => { e.stopPropagation(); if (e.target === box) box.remove(); });
    $(".ap-ask").addEventListener("click", () => C().say(`${chant(false)}. ${question()}`));
    $$(".dm-slot").forEach((s) => s.addEventListener("click", () => { if (busy) return; C().say(sayOf(s.dataset.l)); deal(s.dataset.l); }));
    root.appendChild(box);
    shelf();
    deal();
  }

  DRUMS.forEach((d) => X.PLACES.abc.critters.push({ s: d.s, x: d.x, y: d.y, k: 1.3, art: mini(), still: true, cls: "ap-drum", bub: ["PARADE!"], sfx: "bongo", tap: () => open(d) }));
  window.AlphabetParade = { DRUMS, open };

  const css = document.createElement("style");
  css.textContent = `
#explore .ap-in{width:min(94vw,1000px);padding-top:calc(var(--u)*1.4)}
#explore .ap-head{text-align:center;font-family:"Dash A",Arial Black,sans-serif;font-weight:900;font-size:clamp(20px,calc(var(--u)*4.4),44px);color:#ff7043;-webkit-text-stroke:1.5px #333}
#explore .ap-street{position:relative;margin-top:calc(var(--u)*1);padding:calc(var(--u)*5) calc(var(--u)*1) calc(var(--u)*1.2);border:4px solid #333;border-radius:18px;overflow:hidden;
  background:linear-gradient(#90caf9 0 45%,#a5d6a7 45% 62%,#bdbdbd 62% 100%)}
#explore .ap-street::before{content:"";position:absolute;left:0;right:0;top:4%;height:12%;background:repeating-linear-gradient(90deg,#e53935 0 30px,#ffeb3b 30px 60px,#43a047 60px 90px,#1e88e5 90px 120px);
  clip-path:polygon(0 0,100% 0,100% 30%,0 30%);opacity:.9}
#explore .ap-street::after{content:"";position:absolute;left:0;right:0;bottom:10%;height:4px;background:repeating-linear-gradient(90deg,#fff 0 26px,transparent 26px 50px)}
#explore .ap-row{position:relative;z-index:1;display:flex;justify-content:center;align-items:flex-end;gap:calc(var(--u)*1.6)}
#explore .ap-row.march{animation:apIn .9s cubic-bezier(.3,1.2,.5,1)}
@keyframes apIn{from{transform:translateX(-110%)}}
#explore .ap-row.off{animation:apOff 1s ease-in forwards}
@keyframes apOff{to{transform:translateX(120%)}}
#explore .ap-pal{display:block;position:relative;flex:0 0 auto;cursor:pointer;touch-action:none}
#explore .ap-row .ap-pal{animation:apStep .5s ease-in-out infinite alternate}
@keyframes apStep{from{transform:translateY(0) rotate(-3deg)}to{transform:translateY(-6%) rotate(3deg)}}
#explore .ap-pal.hop,#explore .ap-pal.call{animation:apHop .45s ease-out}
@keyframes apHop{40%{transform:translateY(-28%) scale(1.12)}}
#explore .ap-pal.ap-pop{animation:apPop .5s cubic-bezier(.3,1.7,.5,1)}
@keyframes apPop{from{transform:scale(.4)}}
#explore .ap-gap{flex:0 0 auto;box-sizing:border-box;border:5px dashed #fff;border-radius:22px;background:rgba(255,255,255,.35);display:flex;align-items:center;justify-content:center;animation:apGap 1s ease-in-out infinite alternate}
#explore .ap-gap b{font-family:"Dash A",Arial Black,sans-serif;font-size:calc(var(--u)*8);color:#fff;-webkit-text-stroke:2px #333}
#explore .ap-gap.near{background:rgba(255,235,59,.7);border-color:#ffeb3b;transform:scale(1.1)}
@keyframes apGap{to{background:rgba(255,255,255,.6)}}
#explore .ap-side{display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*3);margin-top:calc(var(--u)*1.6)}
#explore .ap-ask{width:calc(var(--u)*8);height:calc(var(--u)*8);border-radius:50%;border:4px solid #333;background:#ffeb3b;display:flex;align-items:center;justify-content:center;
  font-family:"Dash A",Arial Black,sans-serif;font-weight:900;font-size:calc(var(--u)*5);cursor:pointer;flex:0 0 auto}
#explore .ap-tray{display:flex;gap:calc(var(--u)*3);padding:calc(var(--u)*1) calc(var(--u)*2);background:#d7a86e;border:4px solid #333;border-radius:18px}
#explore .ap-pick{z-index:5}
#explore .ap-pick.held{z-index:10;scale:1.1}
#explore .ap-pick.no{animation:apNo .5s}
@keyframes apNo{20%{transform:rotate(-12deg)}40%{transform:rotate(12deg)}60%{transform:rotate(-8deg)}80%{transform:rotate(8deg)}}
#explore .ap-pick.glow{filter:drop-shadow(0 0 10px #ffeb3b) drop-shadow(0 0 4px #ffeb3b);animation:apGlow .7s ease-in-out infinite alternate}
@keyframes apGlow{to{transform:scale(1.08)}}
#explore .ap-pick.gone{transition:opacity .3s,scale .3s;opacity:0;scale:.3;pointer-events:none}
#explore .ap-shelfl{font-family:"Dash A",Arial Black,sans-serif;font-weight:900;filter:none;opacity:.25}
#explore .dm-slot.got .ap-shelfl{opacity:1;color:#e53935}
#explore .ap-conf{position:absolute;inset:0;pointer-events:none;z-index:3}
#explore .ap-conf i{position:absolute;left:var(--x);top:-10%;font-style:normal;font-size:calc(var(--u)*4);animation:apFall 1.4s ease-in var(--d) forwards}
@keyframes apFall{to{transform:translateY(900%) rotate(360deg)}}
`;
  document.head.appendChild(css);
})();
