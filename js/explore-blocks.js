// 🧱 The block machine in Sound Sands (2026-12-14, your idea: "the stackable block type", the second kind of word
// machine after 3 Letter Lake's dials). It stands on the sh / ch / th screen. Tap it and it opens big: a tray of
// toy blocks, orange START blocks (SH, CH, TH, F) and blue END blocks (IP, ELL, ICK…). Tap a block and it drops
// onto the machine; a start block always goes under (an end block already there hops up). With two blocks on,
// the tower wobbles and TIPS OVER to the right, so the word lies left to right the way we read it (SH·IP), and
// out pops the picture (🚢 ship). A real word with no picture gets ✨; a made-up one makes the blocks tumble
// ("Silly word!"). The special sound is red on its block. Tap any block to change it: the tower stands back up.
// The shelf shows every picture it can make, as shadows until made (saved per player: wwe.explore.blocks).
// Quests can ask for its words like the dial machines (window.ExploreQuests: wanted / made, machine id "sh").
(function () {
  "use strict";
  const X = window.Explore;
  if (!X || !X.PLACES.sands) return;
  const C = () => window.Core;
  const KEY = "wwe.explore.blocks";
  const H = X.H;
  const Q = () => window.ExploreQuests;

  // One machine so far. starts/ends: the blocks; pics: words it makes with a picture (the SOUNDS list's own
  // picture when it has one); real: real words with no picture (✨, said, never "silly"). Every start+end pair
  // was checked for rude words.
  const MACHINES = [
    { id: "sh", s: 0, x: 69, y: 87, color: "#ffb300", starts: ["sh", "ch", "th", "f"], ends: ["ip", "ell", "ick", "in", "ish", "op", "umb"],
      pics: { ship: "", shell: "", shop: "🏪", chip: "🍟", chick: "", chop: "🪓", thumb: "", fish: "", fin: "🦈" },
      real: ["shin", "chin", "thin", "thick", "fell"] },
  ];
  const listPic = (w) => { const l = (window.WORD_LISTS || []).find((x) => x.id === "sounds"); const it = l && l.items.find((i) => i.text === w); return it && it.emoji; };
  const picOf = (m, w) => (w in m.pics ? m.pics[w] || listPic(w) || "✨" : null);
  const picsOf = (m) => Object.keys(m.pics);

  const load = () => { const v = C().storage.get(KEY, {}); return v && typeof v === "object" ? v : {}; };
  const found = (m) => new Set(load()[m.id] || []);
  function keep(m, w) { const v = load(), f = new Set(v[m.id] || []); if (f.has(w)) return false; f.add(w); v[m.id] = [...f]; C().storage.set(KEY, v); return true; }

  // The special sound in red: SH, I·SH, TH·UMB…
  const red = (t) => String(t).toUpperCase().replace(/SH|CH|TH/, (s) => `<b class="vw">${s}</b>`);

  // The little machine standing in the town (what you tap): a googly-eyed toy box with a tower of two blocks
  const mini = (m) => `<svg viewBox="0 -6 100 106" aria-hidden="true"><g stroke="#333" stroke-width="2.5" stroke-linejoin="round">
    <rect x="30" y="2" width="30" height="28" rx="4" fill="#90caf9"/><text x="45" y="23" font-size="15" font-weight="900" text-anchor="middle" stroke="none" fill="#333" font-family="'Dash A',Arial Black,sans-serif">IP</text>
    <rect x="30" y="30" width="30" height="28" rx="4" fill="#ffcc80"/><text x="45" y="51" font-size="15" font-weight="900" text-anchor="middle" stroke="none" fill="#e53935" font-family="'Dash A',Arial Black,sans-serif">SH</text>
    <rect x="6" y="58" width="88" height="34" rx="10" fill="${m.color}"/>${H.eyes(30, 72, 8, 58, 72, 9)}<path d="M38 82Q46 89 54 82" fill="none"/>
    <circle cx="84" cy="70" r="6" fill="#e53935"/><path d="M14 92V98M86 92V98" stroke-width="5"/></g></svg>`;

  // ---------- The big machine ----------
  function open(m) {
    const root = document.getElementById("explore");
    if (!root || root.querySelector(".bm")) return;
    const pics = picsOf(m);
    let a = null, b = null, busy = false, tipT = 0;
    const box = document.createElement("div"); box.className = "bm";
    const blk = (t, k) => `<button class="bm-blk ${k}" data-t="${t}"><span>${red(t)}</span></button>`;
    box.innerHTML = `<div class="bm-in" style="--mc:${m.color}">
      <div class="bm-row">
        <div class="bm-stage">
          <div class="bm-tower"><div class="bm-sb st"><span></span></div><div class="bm-sb en"><span></span></div></div>
          <div class="bm-body"><span class="bm-eye"><i></i></span><span class="bm-eye r"><i></i></span><span class="bm-mouth"></span></div>
        </div>
        <div class="bm-out"><div class="bm-plate"></div></div>
      </div>
      <div class="bm-tray"><div class="bm-grp">${m.starts.map((t) => blk(t, "st")).join("")}</div><div class="bm-grp">${m.ends.map((t) => blk(t, "en")).join("")}</div></div>
      <div class="dm-shelf">${pics.map((w) => `<button class="dm-slot" data-w="${w}"><span class="dm-pic">${picOf(m, w)}</span></button>`).join("")}<span class="dm-count"></span></div>
      <button class="dm-x" aria-label="close">✕</button></div>`;
    const $ = (s) => box.querySelector(s), $$ = (s) => [...box.querySelectorAll(s)];
    const tower = $(".bm-tower"), inn = $(".bm-in"), out = $(".bm-plate"), sbA = $(".bm-sb.st"), sbB = $(".bm-sb.en");
    const clearOut = () => { out.innerHTML = ""; $(".bm-out").className = "bm-out"; };

    // Where the blocks sit: the start block at the bottom, the end block on top of it (or at the bottom alone)
    function layout(drop) {
      sbA.hidden = !a; sbB.hidden = !b;
      if (a) sbA.querySelector("span").innerHTML = red(a);
      if (b) sbB.querySelector("span").innerHTML = red(b);
      sbA.style.setProperty("--lv", 0); sbB.style.setProperty("--lv", a ? 1 : 0);
      if (drop) { drop.classList.remove("drop"); void drop.offsetWidth; drop.classList.add("drop"); }
      $$(".bm-blk").forEach((x) => x.classList.toggle("on", x.dataset.t === a || x.dataset.t === b));
    }
    function shelf() {
      const f = found(m), want = Q() ? Q().wanted(m.id) : [];
      $$(".dm-slot").forEach((s) => {
        s.classList.toggle("got", f.has(s.dataset.w));
        const q = want.find((x) => x.word === s.dataset.w); s.classList.toggle("want", !!q); if (q) s.dataset.flag = q.flag;
      });
      $(".dm-count").textContent = `${pics.filter((w) => f.has(w)).length} / ${pics.length}`;
    }
    function place(t, kind) {
      if (busy) return;
      clearTimeout(tipT);
      const standUp = tower.classList.contains("tip");
      tower.classList.remove("tip", "silly"); inn.classList.remove("happy");
      clearOut();
      if (kind === "st") a = t; else b = t;
      C().sfx.tone(kind === "st" ? 220 : 300, 0.09, "square", 0.06, 0.12);
      C().sfx.tone(90, 0.12, "sine", 0.25, 0.16); // (the thud as it lands)
      const go = () => { layout(kind === "st" ? sbA : sbB); if (a && b) tipT = setTimeout(tip, 750); };
      if (standUp) setTimeout(go, 380); else go();
    }
    // Wobble, tip over to the right, and see what we made
    function tip() {
      if (!a || !b || busy) return;
      busy = true;
      tower.classList.remove("wob"); void tower.offsetWidth; tower.classList.add("wob");
      [0, 1, 2].forEach((j) => C().sfx.tone(160 + j * 30, 0.08, "triangle", 0.06, j * 0.12));
      setTimeout(() => {
        tower.classList.remove("wob"); tower.classList.add("tip");
        C().sfx.sweep(500, 140, 0.35, "triangle", 0.06);
        C().sfx.tone(80, 0.15, "sine", 0.3, 0.45);
      }, 450);
      setTimeout(() => {
        const w = a + b, o = $(".bm-out"), pic = picOf(m, w);
        if (pic) {
          const isNew = keep(m, w);
          if (Q() && Q().made(m.id, w, o)) shelf();
          out.innerHTML = `<span class="dm-big">${pic}</span><span class="dm-word">${red(w)}</span>${isNew ? `<span class="dm-new">NEW!</span>` : ""}`;
          o.className = "bm-out pop"; inn.classList.add("happy");
          C().say(w); C().sfx.happy();
          if (isNew) {
            shelf();
            const s = $(`.dm-slot[data-w="${w}"]`); if (s) { s.classList.remove("just"); void s.offsetWidth; s.classList.add("just"); }
            if (pics.every((x) => found(m).has(x))) setTimeout(allDone, 1300);
          }
        } else if (m.real.includes(w)) {
          out.innerHTML = `<span class="dm-big">✨</span><span class="dm-word">${red(w)}</span>`;
          o.className = "bm-out pop"; inn.classList.add("happy");
          C().say(w);
          [660, 880, 1100].forEach((f, j) => C().sfx.tone(f, 0.1, "triangle", 0.08, j * 0.08));
        } else { // a made-up word: the blocks tumble about, then the tower stands back up for another go
          out.innerHTML = `<span class="dm-big">🤪</span><span class="dm-word silly">${red(w)}?</span>`;
          o.className = "bm-out puff";
          tower.classList.add("silly");
          [300, 200, 140].forEach((f, j) => C().sfx.tone(f, 0.12, "square", 0.05, j * 0.14));
          C().say("Oops! Silly word!");
          setTimeout(() => { if (box.isConnected && tower.classList.contains("silly")) tower.classList.remove("tip", "silly"); }, 1700);
        }
        setTimeout(() => { busy = false; }, 500);
      }, 1150);
    }
    function allDone() {
      C().sfx.fanfare();
      C().say("Wow! You made them all!");
      const c = document.createElement("div"); c.className = "dm-party";
      c.innerHTML = [...Array(18).keys()].map((k) => `<i style="--x:${(k * 37) % 100}%;--d:${(k % 6) * 0.12}s">${["🎉", "⭐", "🧱"][k % 3]}</i>`).join("");
      inn.appendChild(c); setTimeout(() => c.remove(), 2600);
    }

    $$(".bm-blk").forEach((x) => x.addEventListener("click", () => place(x.dataset.t, x.classList.contains("st") ? "st" : "en")));
    $(".dm-x").addEventListener("click", () => { clearTimeout(tipT); box.remove(); });
    $$(".dm-slot").forEach((s) => s.addEventListener("click", () => {
      if (busy) return;
      const w = s.dataset.w;
      if (!s.classList.contains("got")) { C().say("What can it be?"); s.classList.remove("no"); void s.offsetWidth; s.classList.add("no"); return; }
      const st = m.starts.find((t) => w.startsWith(t) && m.ends.includes(w.slice(t.length)));
      clearTimeout(tipT); tower.classList.remove("silly"); tower.classList.add("tip"); inn.classList.add("happy");
      a = st; b = w.slice(st.length); layout();
      out.innerHTML = `<span class="dm-big">${picOf(m, w)}</span><span class="dm-word">${red(w)}</span>`;
      $(".bm-out").className = "bm-out pop";
      C().say(w);
    }));
    box.addEventListener("click", (e) => { e.stopPropagation(); if (e.target === box) { clearTimeout(tipT); box.remove(); } });
    layout(); shelf();
    root.appendChild(box);
    const asked = Q() ? Q().wanted(m.id)[0] : null;
    C().say(asked ? `Make a ${asked.word} for the ${asked.folk}! Stack two blocks!` : "The block machine! Stack two blocks and make a word!");
  }

  MACHINES.forEach((m) => X.PLACES.sands.critters.push({ s: m.s, x: m.x, y: m.y, k: 1.6, art: mini(m), still: true, cls: `dm-mini dm-${m.id}`, tap: () => open(m) }));

  // (the shelf, ✕, NEW!, the picture and the party reuse the dial machine's CSS: js/explore-dials.js)
  const css = document.createElement("style");
  const U = "min(.9vw,1.25vh)";
  css.textContent = `
#explore .bm{position:absolute;inset:0;z-index:985;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;--u:${U}}
#explore .bm button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#explore .bm-in{position:relative;width:min(94vw,1100px);background:#fff3e0;border:6px solid #333;border-radius:32px;padding:calc(var(--u)*2) calc(var(--u)*3) calc(var(--u)*2.4);box-shadow:0 10px 0 rgba(0,0,0,.25);animation:dmIn .35s cubic-bezier(.3,1.5,.5,1)}
#explore .bm-row{display:flex;align-items:flex-end;gap:calc(var(--u)*3)}
#explore .bm-stage{--b:calc(var(--u)*12);position:relative;flex:0 0 auto;width:calc(var(--b)*3.6);height:calc(var(--b)*2 + var(--u)*13)}
#explore .bm-body{position:absolute;left:0;right:0;bottom:0;height:calc(var(--u)*12);background:var(--mc);border:6px solid #333;border-radius:20px;display:flex;align-items:center;justify-content:center;gap:calc(var(--u)*5);box-shadow:inset 0 -8px 0 rgba(0,0,0,.12)}
#explore .bm-eye{position:relative;width:calc(var(--u)*6.5);height:calc(var(--u)*6.5);background:#fff;border:4px solid #333;border-radius:50%;margin-bottom:calc(var(--u)*2)}
#explore .bm-eye.r{width:calc(var(--u)*7.5);height:calc(var(--u)*7.5)}
#explore .bm-eye i{position:absolute;left:30%;top:34%;width:44%;height:44%;background:#222;border-radius:50%;animation:dmLook 3.2s ease-in-out infinite}
#explore .bm-eye.r i{animation-delay:-.4s}
#explore .bm-mouth{position:absolute;left:50%;bottom:calc(var(--u)*1.4);width:calc(var(--u)*6);height:calc(var(--u)*2.2);transform:translateX(-50%);border:4px solid #333;border-top:0;border-radius:0 0 40px 40px;transition:height .2s,background .2s}
#explore .bm-in.happy .bm-mouth{height:calc(var(--u)*3.6);background:#7a1a2a}
#explore .bm-tower{position:absolute;left:calc(var(--u)*3);bottom:calc(var(--u)*12 - 6px);width:var(--b);height:calc(var(--b)*2);transform-origin:100% 100%;transition:transform .55s cubic-bezier(.5,0,.6,1.35)}
#explore .bm-tower.tip{transform:rotate(90deg)}
#explore .bm-sb{position:absolute;left:0;bottom:calc(var(--b) * var(--lv,0));width:var(--b);height:var(--b);box-sizing:border-box;border:5px solid #333;border-radius:12px;display:flex;align-items:center;justify-content:center;transition:bottom .3s cubic-bezier(.3,1.6,.5,1);box-shadow:inset -6px -6px 0 rgba(0,0,0,.15)}
#explore .bm-sb.st{background:#ffcc80}#explore .bm-sb.en{background:#90caf9}
#explore .bm-sb span,#explore .bm-blk span{font-family:'Dash A',Arial Black,Arial Rounded MT Bold,sans-serif;font-weight:900;color:#333;line-height:1;white-space:nowrap}
#explore .bm-sb span{font-size:calc(var(--u)*4.1);letter-spacing:-.02em;transition:transform .55s cubic-bezier(.5,0,.6,1.35)}
#explore .bm-tower.tip .bm-sb span{transform:rotate(-90deg)}
#explore .bm-sb .vw,#explore .bm-blk .vw,#explore .bm .dm-word .vw{color:#d50000}
#explore .bm-sb.drop{animation:bmDrop .35s cubic-bezier(.4,0,.6,1)}
@keyframes bmDrop{from{transform:translateY(-220%);opacity:.3}80%{transform:translateY(4%) scaleY(.9)}}
#explore .bm-tower.wob{animation:bmWob .45s ease-in-out}
@keyframes bmWob{25%{transform:rotate(-5deg)}60%{transform:rotate(6deg)}}
#explore .bm-tower.silly .bm-sb{animation:bmTumble .9s ease-in-out}
#explore .bm-tower.silly .bm-sb.en{animation-delay:.1s}
@keyframes bmTumble{30%{transform:translate(-30%,-10%) rotate(-25deg)}60%{transform:translate(20%,-4%) rotate(18deg)}}
#explore .bm-out{flex:1;min-width:0;height:calc(var(--u)*34);display:flex;align-items:center;justify-content:center;background:#fff;border:5px dashed #bbb;border-radius:24px;position:relative}
#explore .bm-plate{display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*1)}
#explore .bm-out.pop .dm-big{animation:dmPop .5s cubic-bezier(.3,1.7,.5,1)}
#explore .bm-out.puff .dm-big{animation:dmPuff 1s ease-out forwards}
#explore .bm-tray{display:flex;justify-content:center;gap:calc(var(--u)*4);margin-top:calc(var(--u)*2.4)}
#explore .bm-grp{display:flex;gap:calc(var(--u)*1)}
#explore .bm-blk{width:calc(var(--u)*8.4);height:calc(var(--u)*8.4);border:4px solid #333;border-radius:10px;padding:0;display:flex;align-items:center;justify-content:center;box-shadow:inset -4px -4px 0 rgba(0,0,0,.15),0 4px 0 rgba(0,0,0,.25)}
#explore .bm-blk.st{background:#ffcc80}#explore .bm-blk.en{background:#90caf9}
#explore .bm-blk span{font-size:calc(var(--u)*2.9);letter-spacing:-.03em}
#explore .bm-blk:active{transform:translateY(3px);box-shadow:inset -4px -4px 0 rgba(0,0,0,.15)}
#explore .bm-blk.on{outline:4px solid #fff;outline-offset:-9px}
`;
  document.head.appendChild(css);
  window.BlockMachines = { MACHINES, open };
})();
