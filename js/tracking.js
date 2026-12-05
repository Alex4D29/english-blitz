// 📊 TRACKING (2026-12-05, your design): every round's answer is logged per player, and the games lean
// towards what each child doesn't know yet, with enough easy wins mixed in to keep them feeling good.
//
// Data: Core.storage "wwe.track" (per player, in PER_PLAYER) = { [list type]: { [item text]: rec } },
// rec = { r: "1101…" (last RECENT results, 1 = right, newest last), n: tries, ok: right, t: last ms }.
// List types are the raw ones (letter, phonics, cvc, hfw, sounds, vocab), so ABC and PHONICS are kept apart.
//
// Which item a round is about comes from the game's own ctx.tutorial(answer, …) call (every game makes it).
// Tiers (from the last RECENT tries): new (never seen) · weak (<50%) · close (50–80%, or fewer than
// MIN_TRIES tries) · known (>80% with at least MIN_TRIES tries).
//
// Picking (order): the frame's shuffled items are re-ordered so the front (where games take targets)
// mixes about WEIGHTS: 60% weak/close, 25% new, 15% known. After MISS_STREAK misses in a row, the next
// target is a known one (a confidence boost). Tune WEIGHTS here when balancing.
(function () {
  "use strict";
  const KEY = "wwe.track";
  const RECENT = 10, MIN_TRIES = 3, MISS_STREAK = 2;
  const WEIGHTS = { weak: 60, fresh: 25, known: 15 };
  const TYPES = ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"];
  const S = () => window.Core.storage;

  let missStreak = 0;               // this session, across games
  const lastTarget = {};            // list type → text of the last round's target (not straight away again)

  const load = () => S().get(KEY, {}) || {};
  function loadFor(playerId) {      // another player's data (the Tracking screen)
    try { return JSON.parse(S().raw.get(`${KEY}@${playerId}`)) || {}; } catch (err) { return {}; }
  }

  function stats(rec) {
    if (!rec || !rec.n) return { tier: "new", pct: 0, recentN: 0, recentOk: 0 };
    const r = rec.r || "";
    const recentOk = [...r].filter((c) => c === "1").length, recentN = r.length;
    const pct = recentN ? recentOk / recentN : 0;
    const tier = pct < 0.5 ? "weak" : pct > 0.8 && rec.n >= MIN_TRIES ? "known" : "close";
    return { tier, pct, recentN, recentOk };
  }

  // A round's result: `answer` is what the game passed to ctx.tutorial (an item or an array of items).
  function record(list, answer, won) {
    try {
      if (!list || !TYPES.includes(list.type)) return;
      const valid = new Set((list.items || []).map((it) => it.text));
      const texts = [...new Set([].concat(answer || []).map((a) => a && a.text).filter((t) => t && valid.has(t)))];
      if (!texts.length) return;
      const all = load();
      const d = all[list.type] || (all[list.type] = {});
      const now = Date.now();
      texts.forEach((t) => {
        const rec = d[t] || (d[t] = { r: "", n: 0, ok: 0, t: 0 });
        rec.r = (rec.r + (won ? "1" : "0")).slice(-RECENT);
        rec.n++; if (won) rec.ok++;
        rec.t = now;
      });
      S().set(KEY, all);
      missStreak = won ? 0 : missStreak + 1;
      lastTarget[list.type] = texts[0];
    } catch (err) {
      console.error("tracking:", err);
    }
  }

  // Re-order a round's (already shuffled) items: weighted picks from weak / new / known buckets.
  function order(list, items) {
    try {
      if (!list || !TYPES.includes(list.type)) return items;
      const d = load()[list.type] || {};
      const b = { weak: [], fresh: [], known: [] };
      items.forEach((it) => {
        const tier = stats(d[it.text]).tier;
        b[tier === "new" ? "fresh" : tier === "known" ? "known" : "weak"].push(it);
      });
      if (!b.weak.length && !b.known.length) return items; // nothing tracked yet: plain shuffle
      // the last target goes to the back of its bucket, so the same one doesn't come up twice running
      const last = lastTarget[list.type];
      Object.values(b).forEach((arr) => {
        const i = arr.findIndex((it) => it.text === last);
        if (i >= 0 && arr.length > 1) arr.push(arr.splice(i, 1)[0]);
      });
      const out = [];
      const roll = () => {
        const keys = Object.keys(b).filter((k) => b[k].length);
        let x = Math.random() * keys.reduce((s, k) => s + WEIGHTS[k], 0);
        for (const k of keys) { x -= WEIGHTS[k]; if (x < 0) return k; }
        return keys[keys.length - 1];
      };
      if (missStreak >= MISS_STREAK && b.known.length) out.push(b.known.shift()); // confidence boost
      while (b.weak.length || b.fresh.length || b.known.length) out.push(b[roll()].shift());
      return out;
    } catch (err) {
      console.error("tracking order:", err);
      return items;
    }
  }

  // ---------- The 📊 TRACKING screen ----------
  const CSS = `
  .trk-card { width:min(100%, 640px); display:flex; flex-direction:column; gap:12px; }
  .trk-row { display:flex; flex-wrap:wrap; gap:8px; justify-content:center; }
  .trk-chip { padding:8px 14px; border:4px solid #111; border-radius:999px; background:#fff; box-shadow:0 4px 0 #111; font-size:1rem; touch-action:manipulation; }
  .trk-chip.on { background:#ffe066; }
  .trk-chip:active { transform:translateY(3px); box-shadow:0 1px 0 #111; }
  .trk-sum { text-align:center; font-size:1.05rem; line-height:1.4; }
  .trk-sum b { white-space:nowrap; }
  .trk-legend { display:flex; flex-wrap:wrap; gap:6px 14px; justify-content:center; font-size:.85rem; color:#333; }
  .trk-legend i { display:inline-block; width:14px; height:14px; border:2px solid #111; border-radius:4px; vertical-align:-2px; margin-right:4px; }
  .trk-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(64px, 1fr)); gap:8px; }
  .trk-tile { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; min-height:64px; padding:4px; border:3px solid #111; border-radius:12px;
    box-shadow:0 3px 0 #111; font-size:1.05rem; line-height:1.05; overflow-wrap:anywhere; text-align:center; touch-action:manipulation; }
  .trk-tile .em { font-size:1.3rem; }
  .trk-tile.sel { outline:4px solid #2e7dff; outline-offset:2px; }
  .trk-new { background:#f1f1f1; color:#777; }
  .trk-weak { background:#ff6b6b; }
  .trk-close { background:#ffd23f; }
  .trk-known { background:#3ee07a; }
  .trk-detail { min-height:2.8em; padding:8px 12px; border:3px dashed #111; border-radius:12px; background:#fff; text-align:center; font-size:1rem; line-height:1.35; }
  .trk-empty { text-align:center; color:#555; font-size:1rem; }
  `;
  let cssDone = false;
  const view = { player: null, type: "letter", sel: null };

  function ago(t) {
    const T = TEXT.tracking, m = Math.floor((Date.now() - t) / 60000);
    if (m < 1) return T.justNow;
    if (m < 60) return T.minsAgo(m);
    const h = Math.floor(m / 60);
    if (h < 24) return T.hoursAgo(h);
    return T.daysAgo(Math.floor(h / 24));
  }

  function render(root) {
    if (!cssDone) { cssDone = true; const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); }
    const T = TEXT.tracking;
    const players = (window.Players && Players.list()) || [];
    if (!view.player || !players.some((p) => p.id === view.player)) view.player = (window.Players && Players.active() || players[0] || {}).id || null;
    const lists = (window.WORD_LISTS || []).filter((l) => TYPES.includes(l.type));
    const types = TYPES.filter((t) => lists.some((l) => l.type === t));
    if (!types.includes(view.type)) view.type = types[0];
    const list = lists.find((l) => l.type === view.type);
    const d = (view.player ? loadFor(view.player) : load())[view.type] || {};

    root.innerHTML = "";
    const card = document.createElement("div"); card.className = "card trk-card";
    const chipRow = (arr, cur, label, pick) => {
      const row = document.createElement("div"); row.className = "trk-row";
      arr.forEach((x) => {
        const b = document.createElement("button"); b.className = "trk-chip" + (x.id === cur ? " on" : "");
        b.textContent = label(x);
        b.addEventListener("click", () => { pick(x.id); view.sel = null; render(root); });
        row.appendChild(b);
      });
      return row;
    };
    if (players.length > 1) card.appendChild(chipRow(players, view.player, (p) => `👤 ${p.name}`, (id) => { view.player = id; }));
    card.appendChild(chipRow(types.map((t) => ({ id: t })), view.type, (x) => (TEXT.content[x.id] || {}).name || x.id, (id) => { view.type = id; }));

    const items = (list && list.items) || [];
    const count = { new: 0, weak: 0, close: 0, known: 0 };
    const tiles = items.map((it) => { const s = stats(d[it.text]); count[s.tier]++; return { it, s }; });
    const sum = document.createElement("p"); sum.className = "trk-sum";
    sum.innerHTML = `<b>🟢 ${count.known} ${T.known}</b> · <b>🟡 ${count.close} ${T.close}</b> · <b>🔴 ${count.weak} ${T.weak}</b> · <b>⚪ ${count.new} ${T.fresh}</b>`;
    card.appendChild(sum);

    const legend = document.createElement("div"); legend.className = "trk-legend";
    legend.innerHTML = T.legend.map(([cls, txt]) => `<span><i class="trk-${cls}"></i>${txt}</span>`).join("");
    card.appendChild(legend);

    const detail = document.createElement("div"); detail.className = "trk-detail";
    const showDetail = (it) => {
      const rec = d[it.text], s = stats(rec);
      detail.textContent = !rec ? T.notSeen(it.text) : T.detail(it.text, rec.ok, rec.n, s.recentOk, s.recentN, ago(rec.t));
    };
    detail.textContent = T.tapHint;

    const grid = document.createElement("div"); grid.className = "trk-grid";
    tiles.forEach(({ it, s }) => {
      const b = document.createElement("button");
      b.className = `trk-tile trk-${s.tier}` + (view.sel === it.text ? " sel" : "");
      const em = it.emoji && (view.type === "vocab" || view.type === "sounds" || view.type === "cvc") ? `<span class="em">${it.emoji}</span>` : "";
      b.innerHTML = `${em}<span></span>`;
      b.lastChild.textContent = it.text;
      b.addEventListener("click", () => {
        view.sel = it.text;
        grid.querySelectorAll(".sel").forEach((x) => x.classList.remove("sel"));
        b.classList.add("sel");
        showDetail(it);
      });
      grid.appendChild(b);
    });
    if (view.sel) { const it = items.find((x) => x.text === view.sel); if (it) showDetail(it); }
    card.appendChild(detail);
    if (!count.weak && !count.close && !count.known) {
      const p = document.createElement("p"); p.className = "trk-empty"; p.textContent = T.empty; card.appendChild(p);
    }
    card.appendChild(grid);
    root.appendChild(card);
  }

  window.Tracking = { record, order, stats, render, WEIGHTS };
})();
