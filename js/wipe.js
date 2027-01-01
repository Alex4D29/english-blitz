// 💨 The DASH WIPE and the menu button sounds (2026-12-23).
//
// Going from one screen to another, your character dashes across pulling a big coloured sheet behind them;
// the screen changes while it's covered, then the sheet flies off the other side. BACK buttons go the other way.
//
// Nothing else needs to know about it: a real tap on one of the buttons listed below is caught before the
// button's own code sees it, the sheet covers the screen, then the button is clicked for real (b.click(), which
// isn't a "trusted" tap, so it goes straight through). Test scripts that call .click() skip the wipe.
// To wipe round something that isn't a button: Wipe.run(() => { …change the screen… }, back).
//
// Reduced motion (an iPad setting): no wipe, the screen just changes.
(function () {
  const C = window.Core;
  const IN_MS = 480, HOLD_MS = 70, OUT_MS = 400;
  const COLORS = ["#ff2e88", "#1e6bff", "#1fd65f", "#ff8a00", "#9c4dff"];
  let busy = false, turn = 0, layer = null, primed = false;

  const css = document.createElement("style");
  css.textContent = `
    .wipe { position:fixed; inset:0; z-index:99999; overflow:hidden; touch-action:none; }
    .wipe-in { position:absolute; top:0; bottom:0; left:-35vw; width:170vw; will-change:transform; }
    .wipe-in i { position:absolute; inset:-2px 0; transform:skewX(-14deg); border:solid #111; border-width:0 8px; }
    .wipe-in i.a { background:#ffd400; }
    .wipe-in i.b { inset:-2px 7vw; background:var(--c); }
    .wipe-in u { position:absolute; height:10px; border-radius:9px; background:rgba(255,255,255,.55); }
    .wipe-me { position:absolute; top:50%; margin-top:calc(var(--mz) * -.5); width:var(--mz); height:var(--mz); }
    .wipe-me.fwd { right:calc(var(--mz) * -.55); }
    .wipe-me.back { left:calc(var(--mz) * -.55); }
    .wipe-me > div { animation:wipe-run .16s ease-in-out infinite alternate; }
    @keyframes wipe-run { from { transform:translateY(6%) rotate(-7deg); } to { transform:translateY(-8%) rotate(7deg); } }`;
  document.head.appendChild(css);

  const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function build(back) {
    const el = document.createElement("div");
    el.className = "wipe";
    el.setAttribute("aria-hidden", "true");
    const sheet = document.createElement("div");
    sheet.className = "wipe-in";
    sheet.style.setProperty("--c", COLORS[turn++ % COLORS.length]);
    sheet.innerHTML = '<i class="a"></i><i class="b"></i>' +
      [[14, 30, 26], [27, 48, 18], [70, 26, 30], [83, 52, 20]].map(([y, x, w]) => `<u style="top:${y}%;left:${x}%;width:${w}%"></u>`).join("");
    if (window.Mascot) {
      const size = Math.round(Math.min(innerWidth, innerHeight) * 0.34);
      const me = document.createElement("div");
      me.className = `wipe-me ${back ? "back" : "fwd"}`;
      me.style.setProperty("--mz", `${size}px`);
      const run = document.createElement("div"); // (the running bounce is on its own layer)
      const m = window.Mascot.el(size);
      window.Mascot.mood(m, "cheer");
      run.appendChild(m); me.appendChild(run); sheet.appendChild(me);
    }
    el.appendChild(sheet);
    return { el, sheet };
  }

  function run(change, back = false) {
    if (busy) return;
    if (reduce() || !document.body.animate) { change(); return; }
    busy = true;
    const { el, sheet } = build(back);
    layer = el;
    document.body.appendChild(el);
    const d = back ? 1 : -1, far = 158; // vw: far enough that your character starts off the screen too
    const move = (from, to, ms, easing) => sheet.animate([{ transform: `translateX(${from}vw)` }, { transform: `translateX(${to}vw)` }], { duration: ms, easing, fill: "both" });
    move(d * far, 0, IN_MS, "cubic-bezier(.35,.35,.6,1)");
    C.sfx.noise(0.4, "bandpass", 500, 2600, 0.16);
    [0, 0.09, 0.18, 0.27].forEach((t, i) => C.sfx.tone(i % 2 ? 300 : 240, 0.05, "triangle", 0.09, t)); // little running feet
    // (timers, not animation events: those stall in a throttled tab, and the sheet must never get stuck)
    setTimeout(() => {
      try { change(); } catch (err) { console.error("wipe:", err); }
      setTimeout(() => {
        move(0, -d * far, OUT_MS, "cubic-bezier(.5,0,.8,.6)");
        setTimeout(() => { el.remove(); layer = null; busy = false; }, OUT_MS);
      }, HOLD_MS);
    }, IN_MS);
  }

  // ---------- Button sounds ----------
  // A bouncy "bloop": up for going on, down for going back. The pitch changes a little each time.
  function pop(back) {
    const k = 0.94 + Math.random() * 0.12;
    if (back) { C.sfx.sweep(620 * k, 300 * k, 0.12, "sine", 0.2); C.sfx.tone(260 * k, 0.07, "triangle", 0.07, 0.07); }
    else { C.sfx.sweep(340 * k, 760 * k, 0.1, "sine", 0.2); C.sfx.tone(1040 * k, 0.09, "triangle", 0.08, 0.07); }
  }

  // Which buttons change the whole screen.
  const NEXT = ".mode-btn, #settingsBtn, #trackingBtn, #wordsEditBtn, #contentGoBtn, #watchYes, #watchNo, #howtoPlayBtn, #howtoWatchBtn, #practiceGrid button";
  const BACK = "#contentBackBtn, #practiceBackBtn, #howtoBackBtn, #backBtn, #trackingBackBtn, #wordsDoneBtn, #quitBtn, #menuBtn, #helpBtn, #explore .ex-x, #adventure .ad-x";
  const POP = ".chunky, .player-chip, .aw-isle, .ow-loc, .ad-node:not(.locked)"; // (a sound, but no wipe)
  // Buttons that only open a pop-up this time: no wipe.
  function staysHere(b) {
    if (b.closest("#practiceGrid") && (b.dataset.boss || b.dataset.group)) return true; // (👀 WATCH FIRST? first)
    if (b.matches("#funBtn, #challengeBtn, #practiceBtn, #adventureBtn, #bossBtn")) return !!window.Mascot && !window.Mascot.chosen(); // (CHOOSE YOUR CHARACTER! first)
    if (b.id === "contentGoBtn") return !["practice", "versus", "coop", "adventure"].includes(window.FrameAPI.pendingMode()); // (👀 WATCH FIRST? first)
    return false;
  }
  // iPad only lets the voice start inside a tap, and the button's own code now runs a moment after it.
  function primeVoice() {
    if (primed || !("speechSynthesis" in window)) return;
    primed = true;
    try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); } catch (err) { console.error("wipe voice:", err); }
  }

  document.addEventListener("click", (e) => {
    if (!e.isTrusted) return;
    const b = e.target.closest && e.target.closest("button");
    if (!b || b.disabled) return;
    if (busy) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    const back = b.matches(BACK), next = !back && b.matches(NEXT);
    if (!back && !next && !b.matches(POP)) return;
    C.unlock();
    pop(back);
    if (!(back || next) || reduce() || staysHere(b)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    primeVoice();
    run(() => b.click(), back);
  }, true);

  window.Wipe = { run, pop, busy: () => busy };
})();
