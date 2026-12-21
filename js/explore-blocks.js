// 🧱 The block machine in Sound Sands (2026-12-14, your idea, the second kind of word machine after 3 Letter Lake's
// dials). It stands on the sh / ch / th screen. Tap it and it opens big: a googly-eyed machine with two slots in
// its front, a BROWN slot for the start of the word and a BLUE slot for the end, and a tray of toy blocks below:
// brown START blocks (SH, CH, TH, F) and blue END blocks (IP, ELL, ICK…). Drag a block into its slot, or just tap
// it (it jumps into its slot, swapping out what was there); tap a block in a slot to take it out. (Rebuilt the same
// day: the first version stacked the blocks in a tower that tipped over, which you found clumsy.) With both slots
// full the machine reads the word: picture words pop out (🚢 ship), real words with no picture get ✨, and a
// made-up word makes the blocks rattle in their slots ("Silly word!"). A block dropped on the wrong slot, or
// anywhere else, slides back to the tray. The special sound is red on its block.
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
  const BROWN = "#d7a86e", BLUE = "#90caf9";

  // The little machine standing in the town (what you tap): a googly-eyed box with a brown and a blue block in its slots
  const mini = (m) => `<svg viewBox="0 -6 100 106" aria-hidden="true"><g stroke="#333" stroke-width="2.5" stroke-linejoin="round">
    <path d="M50 14V4" /><circle cx="50" cy="2" r="4" fill="#ffeb3b"/>
    <rect x="4" y="14" width="92" height="76" rx="12" fill="${m.color}"/>${H.eyes(32, 28, 9, 66, 28, 10)}
    <rect x="12" y="44" width="36" height="32" rx="5" fill="${BROWN}"/><text x="30" y="67" font-size="17" font-weight="900" text-anchor="middle" stroke="none" fill="#b71c1c" font-family="'Dash A',Arial Black,sans-serif">SH</text>
    <rect x="52" y="44" width="36" height="32" rx="5" fill="${BLUE}"/><text x="70" y="67" font-size="17" font-weight="900" text-anchor="middle" stroke="none" fill="#333" font-family="'Dash A',Arial Black,sans-serif">IP</text>
    <path d="M16 90V98M84 90V98" stroke-width="5"/></g></svg>`;

  // ---------- The big machine ----------
  function open(m) {
    const root = document.getElementById("explore");
    if (!root || root.querySelector(".bm")) return;
    const pics = picsOf(m);
    const slot = { st: null, en: null };
    let busy = false, readT = 0;
    const box = document.createElement("div"); box.className = "bm";
    const blk = (t, k) => `<button class="bm-blk ${k}" data-t="${t}" data-k="${k}"><span>${red(t)}</span></button>`;
    box.innerHTML = `<div class="bm-in" style="--mc:${m.color}">
      <div class="bm-row">
        <div class="bm-body"><div class="dm-top"><div class="dm-bulb"></div><span class="dm-eye"><i></i></span><span class="dm-eye r"><i></i></span></div>
          <div class="bm-slots"><button class="bm-slot st" data-k="st" aria-label="start"></button><button class="bm-slot en" data-k="en" aria-label="end"></button></div>
          <span class="bm-mouth"></span></div>
        <button class="bm-go" aria-label="go"><span>GO!</span></button>
        <div class="bm-out"><div class="bm-plate"></div></div>
      </div>
      <div class="bm-tray"><div class="bm-grp">${m.starts.map((t) => blk(t, "st")).join("")}</div><div class="bm-grp">${m.ends.map((t) => blk(t, "en")).join("")}</div></div>
      <div class="dm-shelf">${pics.map((w) => `<button class="dm-slot" data-w="${w}"><span class="dm-pic">${picOf(m, w)}</span></button>`).join("")}<span class="dm-count"></span></div>
      <button class="dm-x" aria-label="close">✕</button></div>`;
    const $ = (s) => box.querySelector(s), $$ = (s) => [...box.querySelectorAll(s)];
    const inn = $(".bm-in"), out = $(".bm-plate"), slots = { st: $(".bm-slot.st"), en: $(".bm-slot.en") };
    const clearOut = () => { out.innerHTML = ""; $(".bm-out").className = "bm-out"; inn.classList.remove("happy", "sneeze"); };

    function draw(k, pop) {
      const el = slots[k], t = slot[k];
      el.innerHTML = t ? `<span class="bm-in-blk ${k}${pop ? " pop" : ""}"><span>${red(t)}</span></span>` : "";
      el.classList.toggle("full", !!t);
      $$(".bm-blk").forEach((x) => x.classList.toggle("on", x.dataset.t === slot[x.dataset.k]));
    }
    function shelf() {
      const f = found(m), want = Q() ? Q().wanted(m.id) : [];
      $$(".dm-slot").forEach((s) => {
        s.classList.toggle("got", f.has(s.dataset.w));
        const q = want.find((x) => x.word === s.dataset.w); s.classList.toggle("want", !!q); if (q) s.dataset.flag = q.flag;
      });
      $(".dm-count").textContent = `${pics.filter((w) => f.has(w)).length} / ${pics.length}`;
    }
    // Put a block in its slot (swapping out what was there) / take it out
    function put(t, k) {
      if (busy) return;
      clearTimeout(readT); clearOut();
      slot[k] = t; draw(k, true);
      C().sfx.tone(k === "st" ? 240 : 320, 0.08, "square", 0.06);
      C().sfx.tone(110, 0.1, "sine", 0.25, 0.06); // (clunk)
      ready();
    }
    function takeOut(k) {
      if (busy || !slot[k]) return;
      clearTimeout(readT); clearOut();
      slot[k] = null; draw(k); ready();
      C().sfx.sweep(500, 300, 0.12, "triangle", 0.05);
    }
    // The GO button glows once both slots are full
    const ready = () => $(".bm-go").classList.toggle("ready", !!(slot.st && slot.en));
    // GO! pressed: with both slots full the machine reads the word; with one empty, that slot shakes
    function read() {
      if (busy) return;
      const go = $(".bm-go"); go.classList.remove("press"); void go.offsetWidth; go.classList.add("press");
      if (!slot.st || !slot.en) {
        ["st", "en"].filter((k) => !slot[k]).forEach((k) => { slots[k].classList.remove("no"); void slots[k].offsetWidth; slots[k].classList.add("no"); });
        C().sfx.tone(180, 0.15, "square", 0.05);
        C().say(!slot.st && !slot.en ? "Put in a brown block and a blue block!" : !slot.st ? "Put in a brown block!" : "Put in a blue block!");
        return;
      }
      busy = true;
      inn.classList.remove("chug"); void inn.offsetWidth; inn.classList.add("chug");
      [0, 1, 2, 3].forEach((j) => C().sfx.tone(120 + (j % 2) * 40, 0.12, "square", 0.05, j * 0.16));
      setTimeout(() => {
        inn.classList.remove("chug");
        const w = slot.st + slot.en, o = $(".bm-out"), pic = picOf(m, w);
        if (pic) {
          const isNew = keep(m, w);
          if (Q() && Q().made(m.id, w, o)) shelf();
          if (window.Backpack) window.Backpack.put(w, pic, o); // into your 🎒 (js/explore-quests.js)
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
        } else { // a made-up word: the blocks rattle in their slots
          out.innerHTML = `<span class="dm-big">🤪</span><span class="dm-word silly">${red(w)}?</span>`;
          o.className = "bm-out puff"; inn.classList.add("sneeze");
          [300, 200, 140].forEach((f, j) => C().sfx.tone(f, 0.12, "square", 0.05, j * 0.14));
          C().say("Oops! Silly word!");
        }
        setTimeout(() => { busy = false; }, 500);
      }, 750);
    }
    function allDone() {
      C().sfx.fanfare();
      C().say("Wow! You made them all!");
      const c = document.createElement("div"); c.className = "dm-party";
      c.innerHTML = [...Array(18).keys()].map((k) => `<i style="--x:${(k * 37) % 100}%;--d:${(k % 6) * 0.12}s">${["🎉", "⭐", "🧱"][k % 3]}</i>`).join("");
      inn.appendChild(c); setTimeout(() => c.remove(), 2600);
    }

    // ✋ Drag a block from the tray (a tap without moving just puts it in)
    $$(".bm-blk").forEach((b) => b.addEventListener("pointerdown", (e) => {
      if (busy) return;
      e.preventDefault();
      const t = b.dataset.t, k = b.dataset.k, x0 = e.clientX, y0 = e.clientY;
      let ghost = null;
      const move = (ev) => {
        if (!ghost && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 10) return;
        if (!ghost) {
          const r = b.getBoundingClientRect();
          ghost = b.cloneNode(true); ghost.className = `bm-blk ${k} bm-ghost`;
          ghost.style.width = `${r.width}px`; ghost.style.height = `${r.height}px`;
          box.appendChild(ghost); b.classList.add("lift");
        }
        ghost.style.left = `${ev.clientX}px`; ghost.style.top = `${ev.clientY}px`;
        Object.entries(slots).forEach(([sk, el]) => el.classList.toggle("hover", sk === k && hit(el, ev)));
      };
      const hit = (el, ev) => { const r = el.getBoundingClientRect(), pad = r.width * 0.35; return ev.clientX > r.left - pad && ev.clientX < r.right + pad && ev.clientY > r.top - pad && ev.clientY < r.bottom + pad; };
      const up = (ev) => {
        document.removeEventListener("pointermove", move); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up);
        b.classList.remove("lift"); Object.values(slots).forEach((el) => el.classList.remove("hover"));
        if (!ghost) return put(t, k); // a tap
        if (hit(slots[k], ev)) { ghost.remove(); return put(t, k); }
        // dropped somewhere else (or on the other colour's slot): it slides back to the tray
        if (hit(slots[k === "st" ? "en" : "st"], ev)) { C().sfx.tone(180, 0.12, "square", 0.05); const other = slots[k === "st" ? "en" : "st"]; other.classList.remove("no"); void other.offsetWidth; other.classList.add("no"); }
        const r = b.getBoundingClientRect();
        ghost.style.transition = "left .3s ease-in, top .3s ease-in";
        ghost.style.left = `${r.left + r.width / 2}px`; ghost.style.top = `${r.top + r.height / 2}px`;
        setTimeout(() => ghost.remove(), 320);
      };
      document.addEventListener("pointermove", move); document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
    }));
    Object.entries(slots).forEach(([k, el]) => el.addEventListener("click", () => takeOut(k)));
    $(".bm-go").addEventListener("click", read);
    $(".dm-x").addEventListener("click", () => { clearTimeout(readT); box.remove(); });
    $$(".dm-slot").forEach((s) => s.addEventListener("click", () => {
      if (busy) return;
      const w = s.dataset.w;
      if (!s.classList.contains("got")) { C().say("What can it be?"); s.classList.remove("no"); void s.offsetWidth; s.classList.add("no"); return; }
      const st = m.starts.find((t) => w.startsWith(t) && m.ends.includes(w.slice(t.length)));
      clearTimeout(readT); clearOut();
      slot.st = st; slot.en = w.slice(st.length); draw("st", true); draw("en", true); ready();
      out.innerHTML = `<span class="dm-big">${picOf(m, w)}</span><span class="dm-word">${red(w)}</span>`;
      $(".bm-out").className = "bm-out pop"; inn.classList.add("happy");
      C().say(w);
    }));
    box.addEventListener("click", (e) => { e.stopPropagation(); if (e.target === box) { clearTimeout(readT); box.remove(); } });
    draw("st"); draw("en"); shelf();
    root.appendChild(box);
    const asked = Q() ? Q().wanted(m.id)[0] : null;
    C().say(asked ? `Make a ${asked.word} for the ${asked.folk}! Put the blocks in!` : "The block machine! Put a brown block and a blue block in, then press GO!");
  }

  MACHINES.forEach((m) => X.PLACES.sands.critters.push({ s: m.s, x: m.x, y: m.y, k: 1.6, art: mini(m), still: true, cls: `dm-mini dm-${m.id}`, tap: () => open(m) }));

  // (the eyes, bulb, shelf, ✕, NEW!, the picture and the party reuse the dial machine's CSS: js/explore-dials.js)
  const css = document.createElement("style");
  const U = "min(.9vw,1.25vh)";
  css.textContent = `
#explore .bm{position:absolute;inset:0;z-index:985;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;--u:${U};touch-action:none}
#explore .bm button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#explore .bm-in{position:relative;width:min(94vw,1100px);background:#fff3e0;border:6px solid #333;border-radius:32px;padding:calc(var(--u)*2) calc(var(--u)*3) calc(var(--u)*2.4);box-shadow:0 10px 0 rgba(0,0,0,.25);animation:dmIn .35s cubic-bezier(.3,1.5,.5,1)}
#explore .bm-in.chug .dm-bulb{animation:dmBlink .18s steps(2) infinite}
#explore .bm-row{display:flex;align-items:center;gap:calc(var(--u)*3);margin-top:calc(var(--u)*7.5)}
#explore .bm-body{position:relative;flex:0 0 auto;background:var(--mc);border:6px solid #333;border-radius:28px;padding:calc(var(--u)*2.4) calc(var(--u)*3) calc(var(--u)*6)}
#explore .bm-in.chug .bm-body{animation:dmChug .16s linear infinite}
#explore .bm-slots{display:flex;gap:calc(var(--u)*2)}
#explore .bm-slot{position:relative;width:calc(var(--u)*15);height:calc(var(--u)*15);border:5px dashed;border-radius:16px;padding:0;display:flex;align-items:center;justify-content:center}
#explore .bm-slot.st{border-color:#6d4c41;background:#f3e3cf}
#explore .bm-slot.en{border-color:#1565c0;background:#e3f2fd}
#explore .bm-slot.full{border-style:solid;border-color:#333}
#explore .bm-slot.hover{transform:scale(1.08);box-shadow:0 0 0 6px #fff}
#explore .bm-slot.no{animation:dmNo .35s}
#explore .bm-in-blk{position:absolute;inset:4px;border-radius:10px;display:flex;align-items:center;justify-content:center;box-shadow:inset -6px -6px 0 rgba(0,0,0,.15)}
#explore .bm-in-blk.st{background:${BROWN}}#explore .bm-in-blk.en{background:${BLUE}}
#explore .bm-in-blk.pop{animation:bmPop .3s cubic-bezier(.3,1.6,.5,1)}
@keyframes bmPop{from{transform:scale(.5)}}
#explore .bm-in.sneeze .bm-in-blk{animation:bmRattle .1s linear 6 alternate}
#explore .bm-in.sneeze .bm-in-blk.en{animation-delay:.05s}
@keyframes bmRattle{from{transform:translateY(-6%) rotate(-6deg)}to{transform:translateY(4%) rotate(6deg)}}
#explore .bm-in.sneeze .dm-eye i{animation:none;transform:scale(.4)}
#explore .bm-in-blk span,#explore .bm-blk span{font-family:'Dash A',Arial Black,Arial Rounded MT Bold,sans-serif;font-weight:900;color:#333;line-height:1;white-space:nowrap;letter-spacing:-.02em}
#explore .bm-in-blk span{font-size:calc(var(--u)*5.2)}
#explore .bm .vw{color:#c62828}
#explore .bm-mouth{position:absolute;left:50%;bottom:calc(var(--u)*1.6);width:calc(var(--u)*7);height:calc(var(--u)*2.4);transform:translateX(-50%);border:4px solid #333;border-top:0;border-radius:0 0 40px 40px;transition:height .2s,background .2s}
#explore .bm-in.happy .bm-mouth{height:calc(var(--u)*3.8);background:#7a1a2a}
#explore .bm .bm-go{flex:0 0 auto;width:calc(var(--u)*13);height:calc(var(--u)*13);border-radius:50%;border:6px solid #333;background:radial-gradient(circle at 35% 30%,#ff8a80,#d50000 65%);box-shadow:0 8px 0 #7f0000;padding:0;transition:transform .1s,box-shadow .1s}
#explore .bm-go span{font-family:'Dash A',Arial Black,sans-serif;font-weight:900;font-size:calc(var(--u)*3.6);color:#fff;-webkit-text-stroke:1px #333}
#explore .bm-go:not(.ready){filter:saturate(.35) brightness(1.1)}
#explore .bm-go.ready{animation:bmGo .8s ease-in-out infinite alternate}
@keyframes bmGo{to{transform:scale(1.1);box-shadow:0 8px 0 #7f0000,0 0 0 10px rgba(255,235,59,.7)}}
#explore .bm .bm-go.press{animation:bmPress .25s}
@keyframes bmPress{40%{transform:translateY(7px);box-shadow:0 1px 0 #7f0000}}
#explore .bm-out{flex:1;min-width:0;height:calc(var(--u)*30);display:flex;align-items:center;justify-content:center;background:#fff;border:5px dashed #bbb;border-radius:24px;position:relative}
#explore .bm-plate{display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*1)}
#explore .bm-out.pop .dm-big{animation:dmPop .5s cubic-bezier(.3,1.7,.5,1)}
#explore .bm-out.puff .dm-big{animation:dmPuff 1s ease-out forwards}
#explore .bm-tray{display:flex;justify-content:center;gap:calc(var(--u)*4);margin-top:calc(var(--u)*2.4)}
#explore .bm-grp{display:flex;gap:calc(var(--u)*1)}
#explore .bm-blk{width:calc(var(--u)*8.6);height:calc(var(--u)*8.6);border:4px solid #333;border-radius:10px;padding:0;display:flex;align-items:center;justify-content:center;box-shadow:inset -4px -4px 0 rgba(0,0,0,.15),0 4px 0 rgba(0,0,0,.25);touch-action:none;user-select:none;-webkit-user-select:none}
#explore .bm-blk.st{background:${BROWN}}#explore .bm-blk.en{background:${BLUE}}
#explore .bm-blk span{font-size:calc(var(--u)*3)}
#explore .bm-blk.on{outline:4px solid #fff;outline-offset:-9px}
#explore .bm-blk.lift{opacity:.35}
#explore .bm-ghost{position:fixed;z-index:999;transform:translate(-50%,-50%) scale(1.25);pointer-events:none;box-shadow:0 10px 18px rgba(0,0,0,.35)}
`;
  document.head.appendChild(css);
  window.BlockMachines = { MACHINES, open };
})();
