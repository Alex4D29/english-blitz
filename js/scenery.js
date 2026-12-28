// SCENERY: still, silent props that stand behind a game (2026-12-28), so a plain background becomes a place.
//   Core.scenery(el, items)   el: the game's stage (positioned). Call it once; the props go behind everything in el.
//   items: [art, x, y, size, opts]   x: the prop's middle, y: its FEET (bottom), both in % of the stage, so give y the
//     game's own ground line and it stands there on any screen. size: its width in % of the stage's SHORT side.
//   opts: h: stretch it, size % of the stage's WIDTH by h % of its height (hills); with fit: true it isn't stretched, just fitted into that box · hang: y is its TOP instead
//         flip · o: opacity · wide: only on a stage 640 px or wider (not phones or Versus halves)
// Props never move, never take taps, and must never look like an answer.
(function () {
  const K = 'stroke="#111" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  const eyes = (x, y, r = 7) => `<g ${K} stroke-width="3"><circle cx="${x - r}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + r + 1}" cy="${y + 1}" r="${r - 1}" fill="#fff"/></g><circle cx="${x - r + 1}" cy="${y + 1}" r="${r * 0.42}"/><circle cx="${x + r}" cy="${y + 2}" r="${r * 0.42}"/>`;
  // name: [width, height, svg] (feet at the bottom of the box)
  const A = {
    cloud: [120, 60, `<path d="M20 56a18 18 0 0 1 2-36a26 26 0 0 1 48-8a20 20 0 0 1 30 14a15 15 0 0 1 2 30z" fill="#fff"/>`],
    hills: [400, 100, `<path d="M0 100V60Q60 10 130 50Q200 90 260 40Q330 -4 400 54V100z" fill="var(--c, #8fd67a)"/>`],
    peaks: [400, 100, `<path d="M0 100V70L60 18L110 62L170 6L240 74L300 26L350 60L400 34V100z" fill="#a9bfe6"/><path d="M60 18L38 37l14-3 9 8 9-9 10 3zM170 6l-25 24 16-3 9 10 10-10 14 5zM300 26l-22 22 14-4 8 8 9-8 12 2z" fill="#fff"/>`],
    skyline: [400, 100, `<path d="M0 100V50H30V26H66V60H90V14H124V44H150V66H186V30H222V8H250V54H284V36H320V64H346V22H378V48H400V100z" fill="var(--c, #93b8d6)"/><path d="M38 36h8v8h-8zM52 36h8v8h-8zM38 54h8v8h-8zM98 24h8v8h-8zM110 24h8v8h-8zM98 42h8v8h-8zM194 40h8v8h-8zM208 40h8v8h-8zM230 20h8v8h-8zM230 38h8v8h-8zM292 46h8v8h-8zM306 46h8v8h-8zM354 32h8v8h-8zM354 50h8v8h-8z" fill="#fff" opacity=".6"/>`],
    pine: [80, 110, `<path d="M34 90h12v20H34z" fill="#7a4a22" ${K}/><path d="M40 4L62 38H52L70 66H56L76 94H4L24 66H10L28 38H18z" fill="#3b8f5a" ${K}/><path d="M40 4L54 26l-9-3-5 6-6-6-8 3z" fill="#fff"/>`],
    tree: [100, 120, `<path d="M42 74h16l4 46H38z" fill="#8a5628" ${K}/><path d="M22 82a22 22 0 0 1-6-40a26 26 0 0 1 34-34a26 26 0 0 1 34 34a22 22 0 0 1-6 40z" fill="var(--c, #4fae4a)" ${K}/>`],
    palm: [110, 140, `<path d="M50 140Q62 90 54 44h12Q76 92 68 140z" fill="#b98246" ${K}/><g fill="#3fae4a" ${K}><path d="M60 44Q30 20 6 50Q34 40 60 44z"/><path d="M60 44Q90 18 106 52Q84 40 60 44z"/><path d="M60 44Q40 0 14 16Q44 20 60 44z"/><path d="M60 44Q76 0 100 14Q74 22 60 44z"/></g>`],
    island: [160, 90, `<path d="M8 90Q30 58 80 60Q134 60 152 90z" fill="#ffe3a1" ${K}/><path d="M76 66Q86 44 78 26h8Q96 46 88 66z" fill="#b98246" ${K}/><g fill="#3fae4a" ${K}><path d="M82 28Q60 12 44 34Q64 26 82 28z"/><path d="M82 28Q104 10 120 34Q100 26 82 28z"/><path d="M82 28Q74 2 56 6Q74 12 82 28z"/></g>`],
    sail: [90, 100, `<path d="M42 72V6L10 66z" fill="#fff" ${K}/><path d="M48 72V16L78 66z" fill="#ff8a5c" ${K}/><path d="M6 74H84L72 98H20z" fill="#c0392b" ${K}/>`],
    castle: [110, 80, `<path d="M8 80V34h10v8h8v-8h10v18h8V14h8v8h8v-8h8v38h8V34h10v8h8v-8h8V80z" fill="#f2cd7c" ${K}/><path d="M46 80V66a9 9 0 0 1 18 0v14z" fill="#8a5628" ${K}/><path d="M56 14V2l14 5-14 5" fill="#ff4d6d" ${K} stroke-width="3"/>`],
    star5: [70, 66, `<path d="M35 5l8 20 22 1-17 14 6 21-19-12-19 12 6-21L5 26l22-1z" fill="#ff9a5c" ${K}/>${eyes(35, 32, 5)}`],
    coral: [90, 90, `<path d="M38 90V58Q14 60 12 32q0-8 7-8t7 8q0 12 12 12V16q0-9 8-9t8 9v38q14 0 14-14q0-8 7-8t7 8q0 28-28 30v20z" fill="var(--c, #ff7fa8)" ${K}/>`],
    weed: [50, 110, `<path d="M10 110Q0 84 12 62T10 14Q28 40 22 64T26 110z" fill="#2f9a5a" ${K}/><path d="M28 110Q24 90 34 74T36 40Q50 62 44 80T42 110z" fill="#45b56c" ${K}/>`],
    rock: [100, 50, `<path d="M4 50Q8 20 32 18Q44 0 64 12Q92 16 96 50z" fill="#7f8ba8" ${K}/><path d="M28 30q8-6 16-3M66 26q8 1 12 7" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>`],
    chest: [90, 70, `<path d="M8 34Q8 6 45 6T82 34z" fill="#a8682f" ${K}/><path d="M12 34h66l-6-8H18z" fill="#ffd400"/><path d="M8 34H82V70H8z" fill="#c98549" ${K}/><path d="M38 34h14v14H38z" fill="#ffd400" ${K} stroke-width="3"/>`],
    igloo: [110, 64, `<path d="M4 64Q4 6 50 6T96 64z" fill="#eaf6ff" ${K}/><path d="M12 42h76M22 24h56M34 24v18M62 24v18M50 8v16" stroke="#9cc6e8" stroke-width="3"/><path d="M62 64V46a18 18 0 0 1 42 0v18z" fill="#cfe6fb" ${K}/><path d="M72 64V50a11 11 0 0 1 22 0v14z" fill="#1c2340"/>`],
    cabin: [120, 100, `<path d="M84 10h14v30H84z" fill="#a8574a" ${K}/><path d="M16 48H104V100H16z" fill="#a8682f" ${K}/><path d="M16 64H104M16 82H104" stroke="#7a4a22" stroke-width="3"/><path d="M4 54L60 12l56 42z" fill="#fff" ${K}/><path d="M30 62h22v20H30z" fill="#ffe27a" ${K}/><path d="M68 66h20v34H68z" fill="#5a3a1e" ${K}/>`],
    house: [120, 110, `<path d="M16 50H104V110H16z" fill="var(--c, #ffd6a0)" ${K}/><path d="M4 54L60 8l56 46z" fill="#d9604a" ${K}/><path d="M28 64h22v20H28z" fill="#a9e6ff" ${K}/><path d="M68 70h22v40H68z" fill="#7a4a22" ${K}/>`],
    kennel: [90, 80, `<path d="M12 36H78V80H12z" fill="#c98549" ${K}/><path d="M4 40L45 6l41 34z" fill="#e8323c" ${K}/><path d="M30 80V60a15 15 0 0 1 30 0v20z" fill="#3a2414" ${K}/>`],
    fence: [160, 50, `<path d="M0 20h160v7H0zM0 36h160v7H0z" fill="#fff" ${K} stroke-width="3"/><path d="M8 50V12l8-8 8 8v38zM48 50V12l8-8 8 8v38zM88 50V12l8-8 8 8v38zM128 50V12l8-8 8 8v38z" fill="#fff" ${K} stroke-width="3"/>`],
    flowers: [80, 40, `<path d="M14 40V20M40 40V14M64 40V22M26 40q-2-10-8-12M52 40q2-10 8-12" stroke="#2f8a3a" stroke-width="4" fill="none" stroke-linecap="round"/><g ${K} stroke-width="3"><circle cx="14" cy="14" r="9" fill="#ff8fc0"/><circle cx="40" cy="10" r="9" fill="#fff"/><circle cx="64" cy="16" r="9" fill="#c79bff"/></g><g fill="#ffd400"><circle cx="14" cy="14" r="3.5"/><circle cx="40" cy="10" r="3.5"/><circle cx="64" cy="16" r="3.5"/></g>`],
    hay: [100, 60, `<path d="M4 14Q4 4 14 4H86Q96 4 96 14V60H4z" fill="#f0c752" ${K}/><path d="M28 4v56M72 4v56" stroke="#b5713d" stroke-width="5"/><path d="M40 20l12 5M46 40l12-4M12 32l8 5M80 24l9-4M82 46l8 3" stroke="#c99a2e" stroke-width="3" stroke-linecap="round"/>`],
    reeds: [90, 120, `<path d="M20 120Q14 70 22 30M46 120Q48 60 42 14M70 120Q64 80 74 40" fill="none" stroke="#2f7d46" stroke-width="6" stroke-linecap="round"/><path d="M8 120Q4 90 0 74M58 120Q62 92 58 72M34 120Q32 90 36 70" fill="none" stroke="#45a35c" stroke-width="6" stroke-linecap="round"/><g fill="#8a5628" ${K}><rect x="15" y="20" width="13" height="34" rx="6"/><rect x="35" y="6" width="13" height="36" rx="6"/><rect x="67" y="32" width="13" height="32" rx="6"/></g>`],
    crane: [140, 200, `<path d="M36 200V30h16v170zM8 30H136v12H8z" fill="#ffc93b" ${K}/><path d="M36 60l16 18-16 18 16 18-16 18 16 18-16 18 16 14M44 30V8L128 30M44 8L12 30" fill="none" ${K}/><path d="M10 42h18v18H10z" fill="#8a94a6" ${K}/><path d="M118 42v44M112 86q6 14 13 3" fill="none" ${K}/>`],
    cone: [50, 56, `<path d="M20 6h10l12 42H8z" fill="#ff8a1f" ${K}/><path d="M15 24h20l3 10H12z" fill="#fff"/><path d="M3 48h44v8H3z" fill="#ff8a1f" ${K}/>`],
    moonwin: [100, 120, `<path d="M8 120V50a42 42 0 0 1 84 0v70z" fill="#141b4d" ${K} stroke-width="6"/><circle cx="58" cy="50" r="17" fill="#fff3b0"/><circle cx="66" cy="45" r="15" fill="#141b4d"/><path d="M26 74l2 4 4 2-4 2-2 4-2-4-4-2 4-2zM74 86l2 3 3 2-3 2-2 3-2-3-3-2 3-2z" fill="#fff"/><path d="M50 8v112M8 66h84" stroke="#111" stroke-width="5"/>`],
    daywin: [110, 100, `<path d="M5 5H105V95H5z" fill="#bfeaff" ${K} stroke-width="6"/><path d="M8 92V74q24-18 46-4t48-4v26z" fill="#8fd67a"/><path d="M55 5v90M5 48h100" stroke="#fff" stroke-width="7"/><path d="M5 5H105V95H5z" fill="none" ${K} stroke-width="6"/>`],
    potions: [130, 80, `<g ${K}><path d="M18 60V40l-0-14h12v14l8 20q0 6-6 6H16q-6 0-6-6z" fill="#7dff9a"/><path d="M52 66V34h26v32z" fill="#ff8fd0"/><path d="M57 24h16v10H57z" fill="#c98549"/><circle cx="104" cy="50" r="16" fill="#6fd0ff"/><path d="M98 22h12v14H98z" fill="#6fd0ff"/><path d="M2 66H128v12H2z" fill="#8a5628"/></g>${eyes(65, 48, 5)}`],
    books: [130, 70, `<g ${K}><path d="M8 14h16v42H8z" fill="#ff6b6b"/><path d="M24 8h14v48H24z" fill="#6bb8ff"/><path d="M38 18h18v38H38z" fill="#ffd45c"/><path d="M60 56l12-42 15 4-12 42z" fill="#8fe08a"/><path d="M92 20h16v36H92zM108 10h14v46h-14z" fill="#c79bff"/><path d="M2 56H128v12H2z" fill="#8a5628"/></g>`],
    pans: [130, 90, `<path d="M4 6H126v9H4z" fill="#8a94a6" ${K}/><g ${K}><path d="M24 15v26M64 15v22M104 15v26" fill="none" stroke-width="6"/><circle cx="24" cy="56" r="17" fill="#59627a"/><path d="M46 38h36v26q0 10-10 10H56q-10 0-10-10z" fill="#ff8a5c"/><circle cx="104" cy="56" r="17" fill="#c8d2e0"/></g>`],
    lamp: [60, 110, `<path d="M30 0v26" ${K}/><path d="M18 26h24v9H18zM18 86h24v9H18z" fill="#111"/><path d="M18 35Q-2 60 18 86H42Q62 60 42 35z" fill="var(--c, #ff6a4d)" ${K}/><path d="M30 35v51M20 36q-8 24 0 49M40 36q8 24 0 49" fill="none" stroke="#111" stroke-width="2" opacity=".4"/><path d="M30 95v14" ${K} stroke="#ffd400"/>`],
    arch: [110, 150, `<path d="M6 150V74Q6 48 30 38Q50 28 55 6Q60 28 80 38Q104 48 104 74V150z" fill="#17104a" stroke="#e0ae3c" stroke-width="8" stroke-linejoin="round"/><circle cx="66" cy="68" r="14" fill="#fff3b0"/><circle cx="73" cy="64" r="12" fill="#17104a"/><path d="M12 150v-22h12v-10l9-10 9 10v10h16v-18q12-16 24 0v18h14v22z" fill="#3d2a86"/><path d="M34 84l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="#fff"/>`],
    web: [100, 100, `<g fill="none" stroke="#fff" stroke-width="2.5" opacity=".55"><path d="M0 0L96 20M0 0L74 62M0 0L22 94M34 7Q30 20 27 23Q14 28 8 33M62 13Q56 36 49 41Q28 54 15 62M88 18Q78 50 69 58Q42 76 20 86"/></g>`],
    neon: [80, 120, `<g fill="none" stroke="var(--c, #ff6fd0)" stroke-width="6" stroke-linejoin="round"><path d="M40 8a14 14 0 0 1 13 19q-5 11 2 24q14 30 3 61H22q-11-31 3-61q7-13 2-24A14 14 0 0 1 40 8z"/><path d="M27 38h26M26 47h28"/></g>`],
    neonstar: [80, 76, `<path d="M40 6l10 23 25 2-19 16 6 24-22-13-22 13 6-24L5 31l25-2z" fill="none" stroke="var(--c, #ffe95c)" stroke-width="6" stroke-linejoin="round"/>`],
    bunting: [400, 60, `<path d="M0 4Q100 40 200 6T400 4" fill="none" stroke="#111" stroke-width="4"/><g ${K} stroke-width="3"><path d="M24 13l28 8-20 26z" fill="#ff4d6d"/><path d="M74 24l30 1-17 26z" fill="#ffd400"/><path d="M126 23l28-7-6 32z" fill="#5cd6ff"/><path d="M224 5l28 8-20 27z" fill="#7dff9a"/><path d="M274 17l30 3-17 26z" fill="#ff8fd0"/><path d="M328 19l28-6-8 31z" fill="#ffd400"/></g>`],
    chalk: [300, 100, `<g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".5"><circle cx="40" cy="34" r="15"/><path d="M40 8v5M40 55v5M14 34h5M61 34h5M22 16l4 4M58 16l-4 4M22 52l4-4M58 52l-4-4M35 31v2M45 31v2M34 39q6 6 12 0"/><path d="M236 62V36l22-18 22 18v26zM252 62V48h12v14M120 24q12-14 24 0q12-14 24 0q0 18-24 34q-24-16-24-34z"/></g>`],
  };
  window.Core.scenery = function (el, items) {
    const box = document.createElement("div"); box.className = "scenery"; box.setAttribute("aria-hidden", "true");
    box.style.cssText = "position:absolute;inset:0;overflow:hidden;pointer-events:none;";
    const ps = items.map(([name, x, y, size, o = {}]) => {
      const [w, h, svg] = A[name], d = document.createElement("div");
      d.style.cssText = `position:absolute;left:${x}%;top:${y}%;${o.c ? `--c:${o.c};` : ""}${o.o ? `opacity:${o.o};` : ""}transform:translate(-50%, ${o.hang ? 0 : -100}%)${o.flip ? " scaleX(-1)" : ""};`;
      d.innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="${o.h && !o.fit ? "none" : "xMidYMax meet"}" style="display:block;width:100%;height:100%">${svg}</svg>`;
      box.appendChild(d); return { d, r: h / w, size, o };
    });
    el.insertBefore(box, el.firstChild);
    const fit = () => {
      const W = el.clientWidth, H = el.clientHeight, m = Math.min(W, H); if (!m) return;
      ps.forEach(({ d, r, size, o }) => { const w = (o.h ? W : m) * size / 100; d.style.width = `${w}px`; d.style.height = `${o.h ? H * o.h / 100 : w * r}px`; d.style.display = o.wide && W < 640 ? "none" : ""; });
    };
    fit(); new ResizeObserver(fit).observe(el); // (it goes when the stage does)
    return box;
  };
})();
