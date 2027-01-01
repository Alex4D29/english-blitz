// The shared frame: screens, the round loop (transition → game → feedback),
// the timer bar, lives/progress HUD, results and high score.
// Microgames only render into #game and call ctx.win()/ctx.lose().
//
// Test options: ?game=wire-cut  (only play that game)   ?list=cvc-short-a  (word list)
(function () {
  "use strict";
  const C = window.Core;
  const T = window.TEXT;

  const BASE_MS = 5000;         // time limit for games that don't declare `duration`
  const START_DELAY_MS = 500;
  const SPEEDUP_MS = 1100;
  const ROUND_MS = 700;
  const INSTRUCTION_MS = 1300;  // the game's icon and instruction
  const START_LOCK_MS = 500;    // taps are ignored this long when a game starts, so a child already tapping from the banner doesn't hit an answer by accident
  const REVEAL_MS = 1400;       // ctx.reveal: the target card big in the middle, then back into place (touches locked, clock waiting)
  const COACH_MS = 2400;        // how long ctx.hint's in-game TAP! / DRAG! stays up
  const STAMP_DELAY_MS = 250;   // let the game's own win/lose effect land first
  const FEEDBACK_MS = 1400;
  const SPEECH_WAIT_MS = 2500;  // max extra wait for speech to finish after feedback
  const END_MS = 1500;
  // Tutorial (see runDemo): WATCH! banner → the game plays itself → YOUR TURN! banner → the real round.
  // The teacher found tutorials slow in Challenge, so everything a tutorial controls runs 2× faster
  // (1.5× until 2026-12-05, when they asked for quicker again): these banners, and every glide, pause,
  // drag and swipe of the ghost finger (DEMO_PACE, in demoFinger). The games' own animations keep their
  // normal speed. A small hold-to-skip ⏭ button sits in the bottom-right corner (see skipDemo).
  const DEMO_PACE = 2;
  const WATCH_MS = 650;
  const TURN_MS = 950;
  const DEMO_AFTER_MS = 700;    // after the demo's win, let the game's own celebration play
  const SKIP_SHOW_MS = 1500;    // the ⏭ SKIP button fades in this long into a demo (not at once: kids tap what appears)
  const SKIP_HOLD_MS = 700;     // ...and only skips when held this long (a quick tap just says HOLD ⏭)
  const DEMO_STEPS = 2;         // a tutorial shows this many right answers (f.step()), then cuts to YOUR TURN!
  const DEMO_CUT_MS = 500;      // ...after letting that answer's reaction start (then DEMO_AFTER_MS more, with a happy sound)
  const DEMO_MAX_MS = 24000;    // give up on a demo that never reports (a script that missed)
  const DEMO_POINTER = 4242;    // pointerId of the ghost finger's events
  const TUTORIAL_KEY = "wwe.tutorial";               // localStorage: the last 👀 Watch first? answer
  const STYLE_KEY = "wwe.style";                     // localStorage (per player): 🧸 "fun" or 🔥 "challenge"
  const FUN_MIN_MS = 30000;                          // FUN style: no game shorter than this
  const FUN_RETRY_MIN_MS = 10000;                    // FUN style: a retry gets at least this long
  const FUN_NOPE_MS = 1400;                          // FUN style: let the game's "nope" play before trying again
  const SKILLS_KEY = "wwe.skills";                   // localStorage (per player): { rhyme, spell } true / false once changed in Settings
  const LISTENING_KEY = "wwe.listening";             // localStorage: listening games on/off (Settings)
  const PRACTICE_SPEED_KEY = "wwe.practice.speed";   // localStorage: the Practice difficulty
  const BOSS_KEY = "wwe.boss.beaten";                // localStorage: the bosses beaten so far (Boss Battle)
  const CONTENT_TYPES = ["letter", "phonics", "cvc", "hfw", "sounds", "vocab"];   // content picker order (SOUNDS: sh, ee, magic e; VOCAB: picture words; both played as cvc)
  const DEFAULT_TYPES = ["letter", "phonics"];
  const TYPES_KEY = "wwe.content.v2";                // localStorage: the last ticked types
  const OLD_TYPES_KEY = "wwe.content";               // before PHONICS split off from ABC
  const THEMES = [
    ["#ffd400", "#ffb800"], ["#00d4ff", "#00b4f0"], ["#ff6fb0", "#ff4f9a"],
    ["#7cf04f", "#5fd932"], ["#ff9a1f", "#ff7f00"], ["#b388ff", "#9c6bff"],
  ];

  const params = new URLSearchParams(location.search);
  const onlyGame = params.get("game");
  const listParam = params.get("list"); // skips the content picker

  function loadTypes() {
    let saved = C.storage.get(TYPES_KEY, null);
    if (!Array.isArray(saved)) {
      // ABC used to include the picture games, so anyone who had it ticked gets PHONICS too.
      const old = C.storage.get(OLD_TYPES_KEY, null);
      if (Array.isArray(old)) saved = old.includes("letter") ? [...old, "phonics"] : old;
    }
    const ok = Array.isArray(saved) ? saved.filter((t) => CONTENT_TYPES.includes(t)) : [];
    return ok.length ? ok : [...DEFAULT_TYPES];
  }
  // ⭐ MY WORDS (Word of the Week): the words chosen per list type, and whether it's switched on.
  const MYWORDS_KEY = "wwe.mywords";
  function loadMyWords() {
    const s = C.storage.get(MYWORDS_KEY, null) || {};
    const arr = (a) => (Array.isArray(a) ? a.filter((x) => typeof x === "string") : []);
    return { on: !!s.on, letter: arr(s.letter), cvc: arr(s.cvc), hfw: arr(s.hfw), vocab: arr(s.vocab), sounds: arr(s.sounds) };
  }
  const saveMyWords = () => C.storage.set(MYWORDS_KEY, state.myWords);
  const chosenFor = (type) => state.myWords[type === "phonics" ? "letter" : type] || [];
  const chosenCount = () => ["letter", "cvc", "hfw", "vocab", "sounds"].reduce((n, t) => n + state.myWords[t].length, 0);
  const myWordsOn = () => !listParam && state.myWords.on && chosenCount() > 0;

  const $ = (s) => document.querySelector(s);
  const els = {
    title: $("#title"), settings: $("#settings"), play: $("#play"), results: $("#results"),
    practice: $("#practice"), howto: $("#howto"), content: $("#content"),
    groupBar: $("#groupBar"), contentGrid: $("#contentGrid"), contentGoBtn: $("#contentGoBtn"), contentBackBtn: $("#contentBackBtn"),
    askWatch: $("#askWatch"), watchYes: $("#watchYes"), watchNo: $("#watchNo"),
    askRetry: $("#askRetry"), retryBtn: $("#retryBtn"), skipBtn: $("#skipBtn"),
    swFun: $("#swFun"), swChal: $("#swChal"), styleSwitch: $("#styleSwitch"), styleHint: $("#styleHint"),
    logoMain: $("#logoMain"), logoRunner: $("#logoRunner"), titleDeco: $("#titleDeco"),
    funBtn: $("#funBtn"), challengeBtn: $("#challengeBtn"), practiceBtn: $("#practiceBtn"), versusBtn: $("#versusBtn"), adventureBtn: $("#adventureBtn"), coopBtn: $("#coopBtn"),
    bossBtn: $("#bossBtn"),
    settingsBtn: $("#settingsBtn"), loading: $("#loading"),
    tracking: $("#tracking"), trackingBox: $("#trackingBox"), trackingBtn: $("#trackingBtn"), trackingBackBtn: $("#trackingBackBtn"),
    words: $("#words"), wordsGrid: $("#wordsGrid"), wordsCount: $("#wordsCount"), wordsDoneBtn: $("#wordsDoneBtn"), wordsClearBtn: $("#wordsClearBtn"),
    myWordsNote: $("#myWordsNote"), myWordsBtn: $("#myWordsBtn"), wordsEditBtn: $("#wordsEditBtn"), myWordsSetNote: $("#myWordsSetNote"),
    itemsBtn: $("#itemsBtn"),
    playerBtn: $("#playerBtn"), playersBox: $("#playersBox"), itemBar: $("#itemBar"),
    charBtn: $("#charBtn"), resChar: $("#resChar"), resetCharsBtn: $("#resetCharsBtn"),
    backBtn: $("#backBtn"), quitBtn: $("#quitBtn"), helpBtn: $("#helpBtn"),
    practiceGrid: $("#practiceGrid"), practiceBackBtn: $("#practiceBackBtn"),
    pickerTitle: $("#pickerTitle"), pickerNote: $("#pickerNote"),
    tutorialsBtn: $("#tutorialsBtn"), howtoWatchBtn: $("#howtoWatchBtn"), skipDemoBtn: $("#skipDemoBtn"),
    diffRow: $("#diffRow"),
    howtoIcon: $("#howtoIcon"), howtoName: $("#howtoName"), howtoSteps: $("#howtoSteps"),
    howtoTipsBox: $("#howtoTipsBox"), howtoTips: $("#howtoTips"),
    howtoPlayBtn: $("#howtoPlayBtn"), howtoBackBtn: $("#howtoBackBtn"),
    status: $("#status"), roundPill: $("#roundPill"), bar: $("#bar"), timer: $("#timer"),
    game: $("#game"), banner: $("#banner"), stamp: $("#stamp"),
    resTitle: $("#resTitle"), stars: $("#stars"), resStats: $("#resStats"), record: $("#record"),
    againBtn: $("#againBtn"), menuBtn: $("#menuBtn"), nextBtn: $("#nextBtn"),
  };

  const state = {
    screen: "title",
    mode: null,
    practiceGame: null,         // the game Practice mode is playing
    types: loadTypes(),         // content types ticked on the picker: "letter", "phonics", "cvc", "hfw"
    myWords: loadMyWords(),     // ⭐ MY WORDS: { on, letter: [texts], cvc: [...], hfw: [...] } (Word of the Week)
    pendingMode: null,          // the mode button pressed before the content picker
    tutorial: C.storage.get(TUTORIAL_KEY, true) !== false, // show each game once before it's played (Fun, Challenge)
    seen: new Set(),            // games whose tutorial this run has already shown
    played: new Set(),          // games played this run (no repeats: chooseRound)
    itemNow: null,              // 🎁 the item working on the game about to start (js/items.js)
    boxItem: null,              // the one just out of the ❓ box, for the next game
    itemWait: false,            // an item's pop-up is up: nextRound waits for it
    choice: null,               // the next game, when an item has already picked it
    pendingBox: false,          // ❓ an item box to open before the next round
    forceDemo: null,            // a game id whose tutorial the next round must show (Tutorials menu)
    picker: "practice",         // what the game grid is for: "practice" or "tutorial"
    practiceSpeed: Number(C.storage.get(PRACTICE_SPEED_KEY, 1)) || 1, // Practice difficulty (1, 1.75 or 2.5)
    showdownPick: null,         // an Adventure island's level 7: that boss's SHOWDOWN only (best of 3)
    groupPick: null,            // ▶️ PLAY ALL THESE!: the ids of the group's games (mode "group")
    bossPick: null,           // a boss picked in PICK A GAME (its final battle only); null = the full run
    adv: null,                  // 🗺️ Adventure: the level being played { island, level, games, speed, boss } (js/adventure.js)
    boss: null,                 // Boss Battle: { id, phase: levels | showdown | battle, you, them, stage, hp, hearts, last, done, scened }
    listening: C.storage.get(LISTENING_KEY, true) !== false, // listening games on (Settings)
    style: null,                // 🧸 "fun" / 🔥 "challenge" play style (the player's; asked on startup)
    phase: "idle",              // idle | transition | playing | feedback | over | paused
    round: 0,
    lives: 0,
    speed: 1,
    results: [],
    lastGame: null,
    broken: new Set(),          // games that threw on start; skipped for this session
    theme: 0,
    // current game
    token: 0,                   // bumps whenever a game starts or ends; stale ctx calls are ignored
    reported: true,
    gameActive: false,
    current: null,              // { game, timeLimit, t0, onTimeout }
    cleanup: null,
    timerRaf: 0,
    // tracked timers
    timers: [],                 // frame's own (transitions, feedback)
    gameTimers: [],             // ctx.later
    gameRafs: [],               // ctx.raf
    coach: null,                // the in-game TAP! / DRAG! element (ctx.hint)
  };

  // ---------- Static text ----------
  document.querySelectorAll("[data-text]").forEach((el) => {
    const v = T[el.dataset.text];
    if (typeof v === "string") el.textContent = v;
  });
  document.querySelectorAll("[data-label]").forEach((el) => {
    const v = T[el.dataset.label];
    if (typeof v === "string") el.setAttribute("aria-label", v);
  });

  // ---------- Small helpers ----------
  function guard(label, fn, arg) {
    try { fn(arg); } catch (err) { console.error(`${label}:`, err); }
  }
  function later(fn, ms) {
    state.timers.push(setTimeout(() => guard("frame", fn), ms));
  }
  function showScreen(name) {
    ["title", "settings", "tracking", "content", "words", "practice", "howto", "play", "results"].forEach((n) => { els[n].hidden = n !== name; });
    els.askWatch.hidden = true;
    els.askRetry.hidden = true;
    state.screen = name;
    document.body.classList.toggle("on-title", name === "title"); // (the floating letters behind the title menu)
    if (name !== "play") els[name].scrollTop = 0;
    requestAnimationFrame(updateScrollbar);
    if (name !== "play" && window.Music) Music.play("menu"); // in play, each game starts its own loop (startGame)
  }

  // ---------- A scroll bar you can see ----------
  // iPad Safari hides scroll bars until you scroll, so menu screens that scroll get their own: a track
  // and thumb down the right edge, and a bouncing ⬇️ at the bottom while there's more below (tap it
  // to scroll down a screenful).
  const scrollbar = document.createElement("div");
  scrollbar.className = "scrollbar";
  scrollbar.setAttribute("aria-hidden", "true");
  scrollbar.innerHTML = '<div class="scrollthumb"></div>';
  const scrollHint = document.createElement("button");
  scrollHint.className = "scrollhint";
  scrollHint.textContent = "⬇️";
  scrollHint.setAttribute("aria-label", "Scroll down");
  document.body.append(scrollbar, scrollHint);
  function updateScrollbar() {
    const el = els[state.screen];
    const can = !!el && el.classList.contains("scroll") && !el.hidden && el.scrollHeight > el.clientHeight + 4;
    scrollbar.hidden = !can;
    scrollHint.hidden = !can || el.scrollTop >= el.scrollHeight - el.clientHeight - 24;
    if (!can) return;
    const track = scrollbar.clientHeight, thumbH = Math.max(40, (track * el.clientHeight) / el.scrollHeight);
    const y = ((track - thumbH) * el.scrollTop) / (el.scrollHeight - el.clientHeight);
    const thumb = scrollbar.firstChild;
    thumb.style.height = `${thumbH}px`;
    thumb.style.transform = `translateY(${y.toFixed(1)}px)`;
  }
  document.querySelectorAll(".screen.scroll").forEach((s) => s.addEventListener("scroll", updateScrollbar, { passive: true }));
  window.addEventListener("resize", updateScrollbar);
  scrollHint.addEventListener("click", () => {
    const el = els[state.screen];
    if (el) el.scrollBy({ top: el.clientHeight * 0.7, behavior: "smooth" });
  });
  function restartAnim(el) {
    el.style.animation = "none";
    void el.offsetWidth;
    el.style.animation = "";
  }
  function shout(el, text, cls) {
    const inner = el.querySelector(".shout");
    inner.textContent = text;
    el.className = cls || "";
    el.hidden = false;
    restartAnim(inner);
  }
  function setBar(f) {
    els.bar.style.transform = `scaleX(${Math.max(0, Math.min(1, f))})`;
    els.bar.classList.toggle("mid", f <= 0.6 && f > 0.3);
    els.bar.classList.toggle("low", f <= 0.3);
  }
  // Night (ctx.nightTheme: Rock-a-Bye): a deep navy sunburst for this round only; endGame puts the theme back.
  function setNight() {
    state.night = true;
    document.documentElement.style.setProperty("--bg", "#151a45");
    document.documentElement.style.setProperty("--bg2", "#0d1133");
    document.querySelector('meta[name="theme-color"]').content = "#151a45";
  }
  function setTheme(i) {
    state.theme = i % THEMES.length;
    const [a, b] = THEMES[state.theme];
    document.documentElement.style.setProperty("--bg", a);
    document.documentElement.style.setProperty("--bg2", b);
    document.querySelector('meta[name="theme-color"]').content = a;
  }
  function vibrate(pattern) {
    try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (err) { /* optional */ }
  }

  // ---------- Choosing what to play ----------
  // The lists in play: the ?list= one when given, otherwise one list per type ticked on the content picker.
  function listsInPlay() {
    const lists = window.WORD_LISTS || [];
    if (listParam) return lists.filter((l) => l.id === listParam);
    if (exploreAdv()) { // 🏘️ Explore: every type, about one letter / the lists with the building's vowel or words in them
      const all = CONTENT_TYPES.filter((t) => (t !== "sounds" || state.adv.sound) && (t !== "vocab" || state.adv.group)).map((t) => lists.find((l) => l.type === t)).filter(Boolean); // (SOUNDS only in Sound Sands, VOCAB only in its Vocabulary Village buildings)
      if (state.adv.letter) return all.filter((l) => !state.adv.only || l.type === state.adv.only); // (ABC Town: letters only; Phonics Farm: phonics only)
      const n = (l) => l.items.filter((it) => exploreHit(state.adv, l.type, it.text)).length;
      const two = all.filter((l) => n(l) >= 2);
      return two.length ? two : all.filter((l) => n(l) >= 1);
    }
    // MY WORDS: the types that have chosen words (letters count for ABC and PHONICS).
    if (myWordsOn()) return CONTENT_TYPES.filter((t) => chosenFor(t).length).map((t) => lists.find((l) => l.type === t)).filter(Boolean);
    return CONTENT_TYPES.filter((t) => state.types.includes(t))
      .map((t) => lists.find((l) => l.type === t)).filter(Boolean);
  }
  // 🏘️ What an Explore building's challenge is about: ABC Town a letter (ABC/PHONICS: that letter; CVC: words with
  // it; HFW: words starting with it), 3 Letter Lake a middle vowel (CVC words like c_a_t), Vocabulary Village a word
  // group (numbers, colours…).
  const exploreAdv = () => (state.adv && (state.adv.letter || state.adv.vowel || state.adv.words || state.adv.sound || state.adv.group) ? state.adv : null);
  // (a SOUNDS word → its special sound, "sheep" → "sh")
  const vocabGroup = (t) => { if (!vocabGroup.m) { const l = (window.WORD_LISTS || []).find((x) => x.id === "vocab"); vocabGroup.m = new Map(((l && l.items) || []).map((it) => [it.text.toLowerCase(), it.group])); } return vocabGroup.m.get(t); };
  const soundChunk = (t) => { if (!soundChunk.m) { const l = (window.WORD_LISTS || []).find((x) => x.id === "sounds"); soundChunk.m = new Map(((l && l.items) || []).map((it) => [it.text, it.chunk])); } return soundChunk.m.get(t); };
  function exploreHit(adv, type, text) {
    const t = String(text).toLowerCase();
    if (adv.letter) { const L = adv.letter.toLowerCase(); return type === "hfw" ? t[0] === L : type === "cvc" ? t.includes(L) : t === L; }
    if (adv.vowel) return type === "cvc" && t.length === 3 && t[1] === adv.vowel;
    if (adv.words) return adv.words.includes(t);
    if (adv.group) return type === "vocab" && vocabGroup(t) === adv.group; // 🏡 Vocabulary Village: that topic's picture words (pets, farm…)
    if (adv.sound) return type === "sounds" && soundChunk(t) === adv.sound; // 🏜️ Sound Sands: words with that special sound (sh, ee, a_e…)
    return false;
  }
  function listsFor(game) {
    const types = game.contentTypes || [];
    return listsInPlay().filter((l) => types.includes(l.type));
  }
  // 🎁 Items are on in Endless (Challenge in the code) and Adventure (levels, island bosses, Explore's challenges: what's
  // in the bag) when switched on in Settings.
  const itemsHere = () => !!state.mode && (state.mode.id === "challenge" || !!state.adv) && !!window.Items && window.Items.on();
  // ❓ How often the item box comes (in points): Endless only. Adventure has the shop instead.
  const boxEvery = () => (!state.adv && state.mode.id === "challenge" ? 5 : 0);
  const maxLives = () => state.mode.lives + 2; // (❤️ Extra Heart goes this far past the start)
  const isPractice = () => !!state.mode && state.mode.id === "practice";
  const isBoss = () => !!state.mode && state.mode.id === "boss" && !!state.boss;
  const bossFight = () => isBoss() && state.boss.phase !== "levels"; // the showdown or the final battle
  // Listening games off (Settings): games whose target is only ever spoken are left out everywhere.
  const allowed = (g) => state.listening || !g.listening;
  // 🎤 RHYMING and 🔤 SPELLING games (a game's `skill`: "rhyme" / "spell") in the random mix? Left out in 🧸 FUN and in
  // for 🔥 CHALLENGE, until the switch in Settings is changed (your idea, 2026-12-25). PICK A GAME always has them.
  // A spelling game's ABC and PHONICS versions aren't spelling, so those always stay in.
  const skillOn = (k) => { const v = (C.storage.get(SKILLS_KEY, null) || {})[k]; return typeof v === "boolean" ? v : !funStyle(); };
  function flipSkill(k) {
    const on = !skillOn(k), saved = { ...C.storage.get(SKILLS_KEY, null) };
    if (on === !funStyle()) delete saved[k]; else saved[k] = on; // (back to what the style does anyway: follow it again)
    C.storage.set(SKILLS_KEY, saved);
    return on;
  }
  const inMix = (g, list) => !g.skill || (g.skill === "spell" && ["letter", "phonics"].includes(list.type)) || skillOn(g.skill);
  // Pick the content type first, so each ticked type comes up about equally often,
  // then a game that can use it (never the same game twice in a row when there's a choice).
  // `need(game, list)`: only games that pass (💡 50/50: ones it works in); null when there are none.
  function chooseRound(need) {
    // FUN style's TRY AGAIN: the same game again, straight away (`funRetry`).
    if (state.replay) { const r = state.replay; state.replay = null; return r; }
    const group = state.mode && state.mode.id === "group" ? state.groupPick : null; // ▶️ PLAY ALL THESE!: only that group's games
    const only = isPractice() ? state.practiceGame : group ? null : onlyGame;
    // 🗺️ Adventure: only that island's games (any game, if none of them can use the content in play).
    let island = state.mode && state.mode.id === "adventure" && state.adv ? state.adv.games : null;
    const usable = (g) => (!only || g.id === only) && !state.broken.has(g.id) && allowed(g) && (!island || island.includes(g.id)) && (!group || group.includes(g.id));
    const gamesFor = (list) => C.MICROGAMES.filter((g) => usable(g) && (g.contentTypes || []).includes(list.type) && (only || group || inMix(g, list)) && (!need || need(g, list)));
    let lists = listsInPlay().filter((l) => gamesFor(l).length);
    if (!lists.length && island && !need) { island = null; lists = listsInPlay().filter((l) => gamesFor(l).length); }
    if (!lists.length) return null;
    // Boss Battle: the showdown picks from the games the boss can race in, and each battle stage
    // from its own short list (in order of preference), as long as the content in play suits it.
    if (bossFight()) {
      const b = state.boss, B = window.Boss.BOSSES[b.id];
      // (the showdown prefers games not played yet this run)
      let sd = C.shuffle(window.Boss.SHOWDOWN.filter((id) => id !== state.lastGame));
      // 🗺️ An island's showdown (level 7): that island's own games first, then any others
      if (b.showdownOnly && state.adv) sd = [...sd.filter((id) => state.adv.games.includes(id)), ...sd.filter((id) => !state.adv.games.includes(id))];
      const ids =b.phase === "showdown" ? [...sd.filter((id) => !state.played.has(id)), ...sd.filter((id) => state.played.has(id))] : B.stages[Math.min(2, b.stage)];
      for (const id of ids) {
        const g = C.MICROGAMES.find((x) => x.id === id);
        // (a boss version can take more content than the game itself: `bossContentTypes`, e.g. Feed Me)
        const types = (b.phase === "battle" && g && g.bossContentTypes) || (g && g.contentTypes) || [];
        const ls = g && usable(g) ? listsInPlay().filter((l) => types.includes(l.type) && (!need || need(g, l))) : [];
        if (ls.length) { state.lastGame = g.id; state.played.add(g.id); return { game: g, list: C.pick(ls) }; }
      }
      if (need) return null;
    }
    // No game twice in a run (the teacher: there are enough games now). Endless mode starts over once every game
    // has been played; elsewhere, if the content in play runs out of new games, a repeat is allowed (never the last one).
    const unplayed = (gs) => gs.filter((g) => !state.played.has(g.id));
    let freshLists = lists.filter((l) => unplayed(gamesFor(l)).length);
    if (!freshLists.length && !need && state.mode && state.mode.id === "challenge") { state.played.clear(); freshLists = lists; }
    const list = C.pick(freshLists.length ? freshLists : lists);
    const playable = gamesFor(list);
    let fresh = unplayed(playable);
    if (!fresh.length) fresh = playable.filter((g) => g.id !== state.lastGame);
    const game = C.pick(fresh.length ? fresh : playable);
    state.lastGame = game.id;
    state.played.add(game.id);
    return { game, list };
  }
  // ---------- 🎁 Items: which one works on the next game (js/items.js) ----------
  // 💡 50/50 only does something in games that offer 3 or more answers (data/fifty.js, made by tools/fifty-check.mjs).
  const fiftyFits = (g, l) => ((window.FIFTY || {})[g.id] || []).includes(C.gameType(l.type));
  // Try out choosing without using up the games.
  function peek(fn) {
    const played = new Set(state.played), last = state.lastGame, r = fn();
    state.played = played; state.lastGame = last;
    return r;
  }
  // 🎲 up to 3 different games to pick from.
  const threeGames = () => peek(() => {
    const out = [];
    for (let k = 0; k < 12 && out.length < 3; k++) { const c = chooseRound(); if (c && !out.some((o) => o.game === c.game)) out.push(c); }
    return out;
  });
  // The first item that can work now: the one from the ❓ box, then the bag's in order (the others wait).
  // Returns { id, box, choice | options } and uses it up.
  function readyItem() {
    const all = [...(state.boxItem ? [{ id: state.boxItem, box: true }] : []), ...window.Items.slots().map((id) => ({ id }))];
    for (const it of all) {
      if (it.id === "pick") { // (a boss picks its own games)
        it.options = bossFight() ? [] : threeGames();
        if (it.options.length < 2) continue;
      } else if (!(it.choice = chooseRound(it.id === "fifty" ? fiftyFits : null))) continue;
      if (it.box) state.boxItem = null; else window.Items.take(it.id);
      return it;
    }
    return null;
  }
  // Show it (🎲: the cards to choose from), then nextRound carries on with the game it's for.
  function useItem(it) {
    const go = (choice) => { state.itemWait = false; state.choice = choice; if (state.screen === "play") nextRound(); };
    state.itemWait = true;
    if (it.id === "pick") {
      window.Items.choose(it.options.map((o) => ({ icon: o.game.icon, name: nameFor(o.game) })), (k) => {
        const c = it.options[k];
        state.lastGame = c.game.id; state.played.add(c.game.id);
        go(c);
      });
      return;
    }
    state.itemNow = it.id;
    if (it.box) go(it.choice); else window.Items.show(it.id, () => go(it.choice)); // (the box has shown it already)
  }
  function instructionFor(game, list) {
    const ins = typeof game.instruction === "function" ? game.instruction(list) : game.instruction;
    return (ins && ins.en) || "";
  }
  function nameFor(game) {
    return (game.name && game.name.en) || game.id;
  }
  // { steps: [[icon, text], …], tips: [text, …] } or null if the game has none.
  function howToFor(game, list) {
    const h = typeof game.howTo === "function" ? game.howTo(list) : game.howTo;
    return (h && h.en) || null;
  }
  // Challenge warm-up: the first rounds get a long, fixed time limit at 1×,
  // and the normal speed-ups only start counting after them.
  function warmupRounds() {
    return (state.mode.warmup || []).reduce((n, w) => n + w.games, 0);
  }
  function warmupMsFor(round) {
    let n = 0;
    for (const w of state.mode.warmup || []) {
      n += w.games;
      if (round <= n) return w.ms;
    }
    return 0;
  }
  function speedFor(round) {
    const m = state.mode;
    if (isPractice()) return state.practiceSpeed; // the difficulty chosen on the How to play card
    if (bossFight()) return state.boss.phase === "showdown" ? window.Boss.SPEED.showdown : window.Boss.SPEED.stages[Math.min(2, state.boss.stage)];
    if (!m.speedUpEvery) return 1;
    const r = round - warmupRounds();
    if (r < 1) return 1;
    return Math.min(m.maxSpeed, 1 + Math.floor((r - 1) / m.speedUpEvery) * m.speedStep);
  }

  // ---------- In-game coach (ctx.hint) ----------
  // A big 👆 TAP! / DRAG! shown for a moment over the game itself, where the
  // game points it. It vanishes after COACH_MS or as soon as the player touches.
  // A point is an element, an array of elements (their combined box), or
  // { x, y } in px inside #game. Options:
  //   gap: true      – for an array of answer options: point at the gap between the two options
  //                    nearest the middle, never at one option (a child would take it as "tap this one")
  //   edge: "bottom" – use the bottom edge instead of the middle
  //   small: true    – half size, finger only (no word), for tight spots (Samurai Slice: on the samurai)
  //   noWord: true   – finger only, no TAP!/DRAG! word (Find My Baby, Claw Catch, Feed Me)
  //   scale: n       – shrink the whole hint around its point (Clean the Room, Feed Me, Train Builder, Egg Shuffle)
  //   side: true     – the word sits to the right of the finger, not under it (fits a narrow horizontal gap)
  //   center: true   – the point is the middle of the finger, not the fingertip (to sit it inside a gap)
  function coachPoint(t, opts = {}) {
    if (!t) return null;
    const list = Array.isArray(t) ? t : [t];
    if (!list[0] || !list[0].getBoundingClientRect) return typeof t.x === "number" ? t : null;
    const g = els.game.getBoundingClientRect();
    let rects = list.map((el) => el.getBoundingClientRect()).filter((q) => q.width || q.height);
    if (!rects.length) return null;
    const box = (rs) => {
      const l = Math.min(...rs.map((q) => q.left)), r = Math.max(...rs.map((q) => q.right));
      const top = Math.min(...rs.map((q) => q.top)), b = Math.max(...rs.map((q) => q.bottom));
      return { l, r, top, b, cx: (l + r) / 2, cy: (top + b) / 2 };
    };
    let all = box(rects);
    if (opts.gap && rects.length >= 2) {
      const d = (q) => Math.hypot(q.left + q.width / 2 - all.cx, q.top + q.height / 2 - all.cy);
      const two = rects.slice().sort((p, q) => d(p) - d(q)).slice(0, 2);
      const c = (q) => ({ x: q.left + q.width / 2, y: q.top + q.height / 2 });
      const [p, q] = two.map(c);
      all = { ...box(two), cx: (p.x + q.x) / 2, cy: (p.y + q.y) / 2 };
    }
    return { x: all.cx - g.left, y: (opts.edge === "bottom" ? all.b : all.cy) - g.top };
  }
  function showCoach(game, from, to, opts, later) {
    const kind = game.input;
    if (!T.input[kind]) return;
    const a = coachPoint(from, opts || {});
    const b = kind === "drag" ? coachPoint(to) : null;
    if (!a || (kind === "drag" && !b)) return;
    hideCoach();
    // Near the bottom, the word goes above the fingertip and the finger is kept on screen.
    const H = els.game.clientHeight;
    const low = opts && opts.small ? a.y > H - 60 : a.y > H * 0.62;  // a small hint has room below
    const o = opts || {};
    const sc = o.scale || (o.small ? 0.5 : 1);
    a.y = Math.min(a.y, H - 80 * sc);  // keep the whole finger on screen
    const el = document.createElement("div");
    el.className = "coach " + kind + (low ? " low" : "") + (o.small ? " small" : "") +
      (o.noWord ? " noword" : "") + (o.side ? " side" : "");
    if (o.scale) el.style.transform = `scale(${o.scale})`;
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<div class="coach-move"><span class="coach-icon"></span></div><span class="coach-word"></span>';
    el.querySelector(".coach-icon").textContent = T.inputIcon;
    el.querySelector(".coach-word").textContent = T.input[kind];
    el.style.left = `${Math.round(a.x)}px`;
    el.style.top = `${Math.round(a.y)}px`;
    if (b) {
      el.style.setProperty("--dx", `${Math.round(b.x - a.x)}px`);
      el.style.setProperty("--dy", `${Math.round(b.y - a.y)}px`);
    }
    els.game.appendChild(el);
    if (o.center) { // move up by half the drawn finger, so its middle sits on the point
      const h = el.querySelector(".coach-icon").offsetHeight * sc;
      el.style.top = `${Math.round(Math.min(a.y - h / 2, H - 80 * sc))}px`;
    }
    state.coach = el;
    later(hideCoach, COACH_MS);
  }
  function hideCoach() {
    if (state.coach) state.coach.remove();
    state.coach = null;
  }

  // ---------- HUD ----------
  function renderHud(heartBroke) {
    const m = state.mode;
    if (!m) return;
    els.helpBtn.hidden = !isPractice();
    if (isPractice()) {
      const won = state.results.filter((r) => r.won).length;
      const played = state.results.length;
      els.status.textContent = T.practiceScore(won, played);
      els.status.setAttribute("aria-label", T.practiceScoreLabel(won, played));
      // The difficulty shows where the round number usually is.
      const lv = T.diff.find((d) => d.speed === state.practiceSpeed) || T.diff[0];
      els.roundPill.hidden = false;
      els.roundPill.textContent = `${lv.icon} ${lv.name}`;
    } else if (bossFight()) {
      // Showdown: your wins vs the boss's. Battle: your hearts and the boss's HP.
      const b = state.boss, B = window.Boss.BOSSES[b.id];
      const dots = (n, cls) => [0, 1].map((i) => `<span class="dot${i < n ? ` ${cls}` : ""}"></span>`).join("");
      if (b.phase === "showdown") {
        els.status.innerHTML = `<span class="bs-hud">😀 ${dots(b.you, "win")} <b>VS</b> ${dots(b.them, "miss")} ${B.icon}</span>`;
        els.status.setAttribute("aria-label", T.bossShowdownLabel(b.you, b.them));
      } else {
        const hearts = [...Array(window.Boss.HEARTS)].map((_, i) => (i < b.hearts ? "❤️" : "🖤")).join("");
        const hp = [...Array(window.Boss.HP)].map((_, i) => `<span class="seg${i < b.hp ? "" : " gone"}"></span>`).join("");
        // Two separate chips, well apart: yours (YOU + red hearts) and the boss's (its icon + a bar in its colour).
        els.status.innerHTML = `<span class="bs-hud"><span class="bs-side you"><small>${T.bossYou}</small>${hearts}</span> <b>VS</b> ` +
          `<span class="bs-side boss" style="--hc:${B.color}">${B.icon}${hp}</span></span>`;
        els.status.setAttribute("aria-label", T.bossBattleLabel(b.hearts, b.hp));
      }
      els.roundPill.hidden = true;
    } else if (m.lives) {
      let html = "";
      for (let i = 0; i < Math.max(m.lives, state.lives); i++) { // (❤️ an Extra Heart item can take you past the start)
        const alive = i < state.lives;
        const cls = "heart" + (alive ? "" : " lost") + (heartBroke && i === state.lives ? " broke" : "");
        html += `<span class="${cls}">${alive ? "❤️" : "🖤"}</span>`;
      }
      els.status.innerHTML = html;
      els.status.setAttribute("aria-label", T.livesLabel(state.lives));
      els.roundPill.hidden = false;
      els.roundPill.textContent = T.pointsPill(state.results.filter((r) => r.won).length); // (Endless: points, not rounds)
    } else {
      let html = "";
      for (let i = 0; i < m.totalGames; i++) {
        const r = state.results[i];
        const cls = r ? (r.won ? "win" : "miss") : i === state.round - 1 ? "now" : "";
        html += `<span class="pip ${cls}"></span>`;
      }
      els.status.innerHTML = `<span class="pips">${html}</span>`;
      els.status.setAttribute("aria-label", T.progressLabel(Math.max(1, state.round), m.totalGames));
      els.roundPill.hidden = true; // the pips already show progress
    }
    if (state.phase === "demo") { // the game is playing itself: say so where the round number usually is
      els.roundPill.hidden = false;
      els.roundPill.textContent = T.watchPill;
    }
    els.roundPill.classList.toggle("watch", state.phase === "demo");
    // 🎁 Items (js/items.js): the one working now and what's in the bag (nothing: no tray).
    els.itemBar.hidden = !itemsHere();
    if (itemsHere() && window.Items) window.Items.render();
  }

  // ---------- Round loop ----------
  function endGame() {
    state.token++;
    els.askRetry.hidden = true; // (FUN style's TRY AGAIN / SKIP, if the game is quit while it's up)
    if (state.night) { state.night = false; setTheme(state.theme); } // a night-time game (ctx.nightTheme) is over
    state.reported = true;
    cancelAnimationFrame(state.timerRaf);
    if (state.cleanup) guard("cleanup", state.cleanup);
    state.cleanup = null;
    state.gameTimers.forEach(clearTimeout);
    state.gameRafs.forEach(cancelAnimationFrame);
    state.gameTimers = [];
    state.gameRafs = [];
    if (state.gameActive) C.stopSpeech();
    state.gameActive = false;
    hideSkip();
    state.current = null;
    state.coach = null;
    els.game.innerHTML = "";
    els.game.classList.remove("locked");
    document.body.classList.remove("demo");
    if (state.seat) { state.seat.remove(); state.seat = null; } // Boss Battle: the boss in the corner
  }

  function clearRound() {
    state.timers.forEach(clearTimeout);
    state.timers = [];
    endGame();
    els.banner.hidden = true;
    els.stamp.hidden = true;
    document.body.classList.remove("flash");
  }

  function isOver() {
    const m = state.mode;
    if (isBoss()) return !!state.boss.done;
    return (m.lives && state.lives <= 0) || state.results.length >= m.totalGames;
  }

  function nextRound() {
    if (state.itemWait) return; // (an item's pop-up is up: it calls nextRound itself)
    clearRound();
    if (state.screen !== "play") return;
    if (document.hidden) { state.phase = "paused"; return; }
    if (isBoss() && !state.choice && !state.boss.scened && !isOver()) { // the boss's cut-scenes come before the next round
      const scenes = bossScenes();
      if (scenes.length) return playScenes(scenes);
    }
    if (isBoss()) state.boss.scened = false;
    if (isOver()) return finishRun();
    // ❓ The item box, between rounds (leaving out what would do nothing: ❤️ when full, 💡 with no game for it).
    if (state.pendingBox) { 
      state.pendingBox = false; state.itemWait = true;
      const skip = [];
      if (state.lives >= maxLives()) skip.push("heart");
      if (!peek(() => chooseRound(fiftyFits))) skip.push("fifty");
      if (threeGames().length < 2) skip.push("pick");
      window.Items.box((id) => { state.itemWait = false; if (id !== "heart") state.boxItem = id; if (state.screen === "play") nextRound(); }, skip);
      return;
    }
    // 🎁 An item for this game? It shows itself, then comes back here with the game chosen.
    if (!state.choice && !state.replay && itemsHere()) { const it = readyItem(); if (it) return useItem(it); }

    const choice = state.choice || chooseRound();
    state.choice = null;
    if (!choice) {
      console.error("frame: no playable microgames", { onlyGame, list: listParam, types: state.types });
      return goTitle();
    }
    const { game, list } = choice;
    const quick = !!choice.quick; // (FUN style's TRY AGAIN: no ROUND banner, no tutorial)
    state.round++;
    const speed = speedFor(state.round);
    const speedUp = speed > state.speed && !bossFight(); // boss rounds have their own SHOWDOWN / STAGE banners
    state.speed = speed;
    state.phase = "transition";
    setTheme(state.theme + 1);
    setBar(1);
    renderHud();

    // Tutorial: the first time a run meets a game, it plays itself once before the child's turn.
    const demo = !quick && !!game.tutorial && (state.forceDemo === game.id || (state.tutorial && !isPractice() && !state.seen.has(game.id)));
    state.forceDemo = null;

    let t = 0;
    // The run's music keeps going between rounds and gets a little faster with each SPEED UP (js/music.js).
    if (window.Music && !speedUp) Music.setRate(musicRate(speed));
    if (speedUp) {
      later(() => { shout(els.banner, T.speedUp, "speed"); C.sfx.speedUp(); if (window.Music) Music.setRate(musicRate(speed)); }, t);
      t += SPEEDUP_MS;
    }
    if (!isPractice() && !quick) { // round numbers mean nothing when replaying one game
      // A quick "get ready" jingle plays with the ROUND banner, over the run's loop (which dips for it).
      // Boss Battle: SHOWDOWN n / STAGE n instead of the round number.
      const b = state.boss, BT = window.Boss && window.Boss.TEXT;
      // Endless mode: ONE POINT! / TWO POINTS! after a win, TRY AGAIN! after a miss (GET READY! first).
      const wins = state.results.filter((r) => r.won).length, prev = state.results[state.results.length - 1];
      const endless = state.mode && state.mode.id === "challenge";
      const label = endless && !bossFight() ? (!prev ? T.getReady : prev.won ? T.points(wins) : T.tryAgain)
        : !bossFight() ? T.round(state.round) : b.phase === "showdown" ? BT.showdown(b.you + b.them + 1) : BT.stage(b.stage + 1);
      later(() => {
        // Your character pops up beside ROUND n, cheering (js/mascot.js).
        const bc = els.banner.querySelector(".banner-char");
        bc.innerHTML = "";
        if (window.Mascot) { const m = window.Mascot.el(76); window.Mascot.mood(m, "cheer"); bc.appendChild(m); }
        shout(els.banner, label, "round");
        if (window.Music) Music.jingle(state.round - 1); else C.sfx.whoosh();
      }, t);
      t += ROUND_MS;
    }
    // In the final battle a boss can have its own instruction for each stage (Baby Boss: FIND THE MILK!),
    // or null to keep the game's.
    const bi = bossFight() && state.boss.phase === "battle" && window.Boss.BOSSES[state.boss.id].instruction;
    const bossIns = Array.isArray(bi) ? bi[Math.min(2, state.boss.stage)] : bi;
    later(() => {
      // The game's picture above its title, so non-readers can tell which game is coming.
      els.banner.querySelector(".banner-icon").textContent = game.icon || "";
      shout(els.banner, bossIns || instructionFor(game, list), "instruction");
      restartAnim(els.banner.querySelector(".banner-icon"));
      document.body.classList.add("flash");
      C.sfx.slam();
    }, t);
    t += INSTRUCTION_MS;
    later(() => {
      document.body.classList.remove("flash");
      els.banner.hidden = true;
      if (demo) runDemo(game, list); else startGame(game, list, choice.timeLeft ? { timeLeft: choice.timeLeft } : {});
    }, t);
  }

  // ---------- Music for a run ----------
  // One track plays through a whole streak, so the music doesn't change every few seconds: the boss's in a
  // boss fight, the island's on an Adventure island, else the streak tune. PICK A GAME practice is one game
  // over and over, so it keeps that game's own loop.
  function runTrack(game) {
    if (isPractice()) return game.id;
    if (isBoss()) return `boss-${state.boss.id}`; // (the whole boss run, warm-up levels too: its cut-scenes play it as well)
    if (state.adv && !state.adv.explore && state.adv.island) return `island-${state.adv.island}`;
    return "streak";
  }
  // 1× plays at normal tempo, 2.5× (HARD) about 15% faster.
  // ⭐ Star games (2026-12-12, your call): in Quick Play / Endless / Versus and on Adventure islands, these play
  // their OWN track for that one game (music/<id>.mp3, or Dragon Quest's hand-written theme), then the run's
  // track comes back. A star game with no file yet just keeps the run's track going. Boss runs keep the boss's
  // track, except Business Baby's Rock-a-Bye finale (Bongo Bash), which plays music/lullaby.mp3.
  const STAR_GAMES = new Set(["dragon-quest", "go-kart", "space-blitz", "jungle-run", "dance-off", "monster-boxing", "bongo-bash"]);
  function starTrack(game) {
    if (isPractice()) return null;
    if (isBoss()) return state.boss.id === "baby" && state.boss.phase === "battle" && game.id === "bongo-bash" ? "lullaby" : null;
    return STAR_GAMES.has(game.id) ? game.id : null;
  }
  function playRunMusic(game) {
    const run = runTrack(game), star = starTrack(game);
    Music.play(run);
    if (!star) return;
    Music.has(star).then((ok) => { // (a quick check; the file is remembered after the first time)
      if (!ok || !state.current || state.current.game !== game) return;
      Music.play(star);
      if (star === "lullaby") Music.setRate(1); // a lullaby doesn't speed up
    });
  }
  const musicRate = (speed) => (isPractice() ? 1 : Math.min(1.15, 1 + Math.max(0, speed - 1) * 0.1));

  // ---------- Boss Battle cut-scenes (js/boss.js) ----------
  // What to show before the next round, from what just happened (state.boss.last, set in report).
  // Also moves the run on: levels → showdown → battle, and sets `done` when it's won or lost.
  function bossScenes() {
    const b = state.boss, B = window.Boss.BOSSES[b.id], Bs = window.Boss;
    const env = { later, sfx: C.sfx, say: C.say, confetti: C.confetti };
    const last = b.last;
    b.last = null;
    const out = [];
    if (b.picked && !b.introDone) { // picked from PICK A GAME: it appears, then FINAL BATTLE!
      b.introDone = true;
      out.push((r) => Bs.intro(r, B, env), (r) => Bs.battleStart(r, B, env));
    } else if (b.showdownOnly && !b.introDone) { // 🗺️ an island's showdown: the boss appears, then the first round
      b.introDone = true;
      out.push((r) => Bs.intro(r, B, env));
    } else if (b.phase === "levels" && !b.teased && b.levels > 0 && !state.results.length) {
      // The very start of a run: the boss you'll face is a mystery silhouette (the teacher's idea).
      b.teased = true;
      out.push((r) => Bs.tease(r, B, env));
    } else if (b.phase === "levels" && state.results.length >= b.levels) {
      b.phase = "showdown";
      out.push((r) => Bs.intro(r, B, env));
    } else if (last && last.phase === "showdown") {
      out.push((r) => Bs.score(r, B, b.you, b.them, last.won, env));
      if (b.showdownOnly) { if (b.you >= 2) b.done = "won"; else if (b.them >= 2) b.done = "lost"; } // 🗺️ an island's showdown ends here (no battle, no gloat: the stars decide)
      else if (b.you >= 2) { b.phase = "battle"; out.push((r) => Bs.battleStart(r, B, env)); }
      else if (b.them >= 2) { b.done = "lost"; out.push((r) => Bs.gloat(r, B, env)); }
    } else if (last && last.phase === "battle") {
      if (last.won && b.hp <= 0) { b.done = "won"; const finished = (b.id === "gorilla" && state.lastGame === "tug-of-war") || (b.id === "banana" && state.lastGame === "shield-breaker") || (b.id === "robot" && state.lastGame === "wire-cut") || (b.id === "baby" && state.lastGame === "bongo-bash"); out.push((r) => Bs.defeat(r, B, env, { finished })); } // (the finale game already sliced Banana Boss in two / blew Robot Boss up)
      else if (last.won) out.push((r) => Bs.hit(r, B, b.hp, b.stage + 1, env));
      else {
        out.push((r) => Bs.miss(r, B, b.hp, b.hearts, env));
        if (b.hearts <= 0) { b.done = "lost"; out.push((r) => Bs.gloat(r, B, env)); }
      }
    }
    return out;
  }
  function playScenes(scenes) {
    state.phase = "transition";
    setBar(1);
    renderHud();
    if (window.Music) Music.play(`boss-${state.boss.id}`);
    // One after another; then on to the round (or the end of the run).
    const queue = scenes.slice();
    function next() {
      if (state.screen !== "play") return;
      const s = queue.shift();
      if (!s) { state.boss.scened = true; return nextRound(); }
      els.game.innerHTML = "";
      let ms = 1500;
      try { ms = s(els.game); } catch (err) { console.error("boss scene:", err); }
      later(() => whenQuiet(next), ms); // let the boss finish its line first (it used to be cut off)
    }
    next();
  }

  // ---------- Tutorial ----------
  // WATCH! → the game starts at 1× with touches locked, and its `tutorial(ctx, f)` script drives a
  // ghost finger (f) that points at the prompt and does the right move with real pointer events,
  // so the game's own code wins the round → YOUR TURN! → the real round, with a different answer.
  function runDemo(game, list) {
    state.seen.add(game.id);
    els.banner.querySelector(".banner-icon").textContent = "👀";
    shout(els.banner, T.watch, "watch");
    restartAnim(els.banner.querySelector(".banner-icon"));
    C.sfx.whoosh();
    C.say(T.spoken.watch);
    later(() => {
      els.banner.hidden = true;
      startGame(game, list, { demo: true });
    }, WATCH_MS);
  }

  // ⏭ SKIP: small and grey in the corner, fading in after SKIP_SHOW_MS; it has to be HELD for SKIP_HOLD_MS
  // (the fill shows it), so a child's stray tap does nothing. Skipping ends the demo as if it had finished.
  let skipHold = 0, skipNote = 0;
  function showSkip(ctx) {
    const b = els.skipDemoBtn;
    b.textContent = T.skipDemo;
    b.classList.remove("on", "holding");
    b.hidden = false;
    ctx.later(() => b.classList.add("on"), SKIP_SHOW_MS);
  }
  function hideSkip() {
    clearTimeout(skipHold); clearTimeout(skipNote);
    els.skipDemoBtn.hidden = true;
    els.skipDemoBtn.classList.remove("on", "holding");
  }
  function skipDemo() {
    if (!state.current || !state.current.demo || state.reported) return;
    hideSkip();
    C.stopSpeech();
    report(state.token, false);
  }
  {
    const b = els.skipDemoBtn;
    const release = () => {
      if (!b.classList.contains("holding")) return;
      clearTimeout(skipHold);
      b.classList.remove("holding");
      b.textContent = T.skipDemoHold; // (it needs a hold)
      clearTimeout(skipNote);
      skipNote = setTimeout(() => { b.textContent = T.skipDemo; }, 1500);
    };
    b.addEventListener("pointerdown", (e) => {
      if (!b.classList.contains("on")) return;
      e.preventDefault();
      try { b.setPointerCapture(e.pointerId); } catch (err) { /* (not every browser) */ }
      b.classList.add("holding");
      clearTimeout(skipHold);
      skipHold = setTimeout(skipDemo, SKIP_HOLD_MS);
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((t) => b.addEventListener(t, release));
    b.addEventListener("contextmenu", (e) => e.preventDefault());
    b.addEventListener("click", (e) => { if (e.detail === 0) skipDemo(); }); // keyboard (Enter / Space) skips at once
  }

  function finishDemo(game, list, avoid) {
    endGame();
    state.phase = "transition";
    renderHud();
    setBar(1);
    // A loud, obvious switch: 🙋 YOUR TURN! with a flash and a fanfare.
    els.banner.querySelector(".banner-icon").textContent = "🙋";
    shout(els.banner, T.yourTurn, "turn");
    restartAnim(els.banner.querySelector(".banner-icon"));
    document.body.classList.add("flash");
    C.sfx.speedUp();
    C.say(T.spoken.yourTurn);
    later(() => document.body.classList.remove("flash"), 400);
    later(() => {
      els.banner.hidden = true;
      startGame(game, list, { avoid });
    }, TURN_MS);
  }

  // The ghost finger for one demo round. Targets are an element, { x, y } px inside #game,
  // or a function returning either (read every frame, so the finger follows moving things).
  function demoFinger(ctx, onStep = () => Promise.resolve()) {
    const finger = document.createElement("div");
    finger.className = "demo-finger";
    finger.setAttribute("aria-hidden", "true");
    finger.innerHTML = `<span>${T.inputIcon}</span>`;
    let at = null; // where the fingertip is, px inside #game
    let ring = null, ringOn = null;

    const gameBox = () => els.game.getBoundingClientRect();
    const resolve = (t) => {
      const v = typeof t === "function" ? t() : t;
      if (!v) return null;
      if (v.getBoundingClientRect) {
        const r = v.getBoundingClientRect(), g = gameBox();
        return { x: r.left + r.width / 2 - g.left, y: r.top + r.height / 2 - g.top };
      }
      return typeof v.x === "number" ? { x: v.x, y: v.y } : null;
    };
    const elementOf = (t) => { const v = typeof t === "function" ? t() : t; return v && v.getBoundingClientRect ? v : null; };
    const place = () => {
      if (!at) return;
      if (!finger.isConnected) els.game.appendChild(finger);
      finger.style.left = `${Math.round(at.x)}px`;
      finger.style.top = `${Math.round(at.y)}px`;
    };
    // A glowing ring that hugs an element (and follows it).
    const showRing = (t) => {
      ringOn = t;
      if (!ring) { ring = document.createElement("div"); ring.className = "demo-ring"; ring.setAttribute("aria-hidden", "true"); }
      els.game.appendChild(ring);
      const track = () => {
        if (ringOn !== t || !ring.isConnected) return;
        const el = elementOf(t);
        if (el) {
          const r = el.getBoundingClientRect(), g = gameBox();
          Object.assign(ring.style, {
            left: `${r.left - g.left - 8}px`, top: `${r.top - g.top - 8}px`,
            width: `${r.width + 16}px`, height: `${r.height + 16}px`,
          });
        }
        ctx.raf(track);
      };
      track();
    };
    const hideRing = () => { ringOn = null; if (ring) ring.remove(); };
    const wait = (ms) => new Promise((done) => ctx.later(done, ms / DEMO_PACE));
    // Glide the fingertip to a (possibly moving) target over `ms`.
    const glide = (t, ms) => new Promise((done) => {
      ms /= DEMO_PACE;
      const p0 = at || (() => { const g = gameBox(); return { x: g.width * 0.5, y: g.height + 40 }; })();
      const t0 = performance.now();
      const step = () => {
        const p1 = resolve(t) || p0;
        const k = Math.min(1, (performance.now() - t0) / ms);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; // ease in-out
        at = { x: p0.x + (p1.x - p0.x) * e, y: p0.y + (p1.y - p0.y) * e };
        place();
        if (k < 1) ctx.raf(step); else done();
      };
      step();
    });
    // Real pointer events, so the game reacts exactly as it would to a child. Like a real touch,
    // every event goes to the element the press started on.
    let down = null;
    const fire = (type, el, p) => {
      const g = gameBox();
      el.dispatchEvent(new PointerEvent(type, {
        bubbles: true, cancelable: true, composed: true, pointerId: DEMO_POINTER, pointerType: "touch", isPrimary: true,
        clientX: g.left + p.x, clientY: g.top + p.y, button: 0, buttons: type === "pointerup" ? 0 : 1,
        width: 20, height: 20, pressure: type === "pointerup" ? 0 : 0.5,
      }));
    };
    const hitAt = (p, fallback) => {
      const g = gameBox();
      els.game.classList.remove("locked"); // a locked #game is invisible to elementFromPoint
      finger.hidden = true;
      if (ring) ring.hidden = true;
      const el = document.elementFromPoint(g.left + p.x, g.top + p.y);
      finger.hidden = false;
      if (ring) ring.hidden = false;
      els.game.classList.add("locked");
      return el && els.game.contains(el) && el !== els.game ? el : fallback || el;
    };
    const press = (t) => {
      at = resolve(t) || at;
      place();
      finger.classList.add("press");
      const ripple = document.createElement("div");
      ripple.className = "demo-ripple";
      ripple.style.left = `${at.x}px`;
      ripple.style.top = `${at.y}px`;
      els.game.appendChild(ripple);
      ctx.later(() => ripple.remove(), 500);
      // A named element always gets the press, even if something else is under the fingertip for a
      // moment (a sign mid-flip, a moving target): the demo must never miss what it means to hit.
      const target = elementOf(t);
      down = hitAt(at, target);
      if (target && !(down && target.contains(down))) down = target;
      if (down) fire("pointerdown", down, at);
    };
    const release = () => {
      finger.classList.remove("press");
      if (down) fire("pointerup", down, at);
      down = null;
    };
    // Drag from where the finger is to t over ms, with a pointermove every frame.
    const sweep = (t, ms) => new Promise((done) => {
      ms /= DEMO_PACE;
      const p0 = at, t0 = performance.now();
      const step = () => {
        const p1 = resolve(t) || p0;
        const k = Math.min(1, (performance.now() - t0) / ms);
        const e = k * k * (3 - 2 * k);
        at = { x: p0.x + (p1.x - p0.x) * e, y: p0.y + (p1.y - p0.y) * e };
        place();
        if (down) fire("pointermove", down, at);
        if (k < 1) ctx.raf(step); else done();
      };
      ctx.raf(step);
    });

    return {
      wait,
      // Point at something (the prompt, the answer) with a glowing ring around it.
      async point(t, ms = 1100) {
        await glide(t, 550);
        if (elementOf(t)) showRing(t);
        await wait(ms);
        hideRing();
      },
      async tap(t) {
        if (elementOf(t)) showRing(t);
        await glide(t, 600);
        await wait(250);
        press(t);
        await wait(140);
        release();
        hideRing();
        await wait(300);
      },
      // Drag `from` onto `to` (a tile into a mouth, a letter into a box). `hold`: keep the finger
      // down on `to` that long, still following it (Ghost Hunt's beam on a drifting ghost).
      async drag(from, to, ms = 1000, hold = 150) {
        if (elementOf(from)) showRing(from);
        await glide(from, 600);
        await wait(250);
        press(from);
        hideRing();
        await wait(150);
        await sweep(to, ms);
        await sweep(to, hold);
        release();
        await wait(300);
      },
      // Press at the first point and drag through the rest (tracing a letter, scrubbing a window).
      // `ms` per segment.
      async path(points, ms = 300) {
        if (!points.length) return;
        await glide(points[0], 600);
        await wait(200);
        press(points[0]);
        for (const p of points.slice(1)) await sweep(p, ms);
        release();
        await wait(250);
      },
      // Ride along on a moving target, ringed, until test() is true (or `max` ms): "watch this one".
      async follow(t, test, max = 10000) {
        await glide(t, 450);
        if (elementOf(t)) showRing(t);
        const t0 = performance.now();
        await new Promise((done) => {
          const step = () => {
            const p = resolve(t);
            if (p) { at = p; place(); }
            let ok = false;
            try { ok = !!test(); } catch (err) { ok = false; }
            if (ok || performance.now() - t0 > max) done(); else ctx.raf(step);
          };
          step();
        });
        hideRing();
      },
      // Press right now, where the finger already is (move it there first): for timing (Claw Catch's STOP).
      async tapNow(t) {
        press(t);
        await wait(120);
        release();
      },
      // Glide somewhere without touching (to wait beside the action).
      async move(t, ms = 500) { await glide(t, ms); },
      // Wait until test() is true (checked every frame), or `max` ms. Resolves to whether it happened.
      until(test, max = 8000) {
        return new Promise((done) => {
          const t0 = performance.now();
          const check = () => {
            let ok = false;
            try { ok = !!test(); } catch (err) { ok = false; }
            if (ok) done(true);
            else if (performance.now() - t0 > max) done(false);
            else ctx.raf(check);
          };
          check();
        });
      },
      // A quick swipe from one point to another (Samurai Slice).
      async slice(from, to, ms = 260) {
        await glide(from, 600);
        await wait(300);
        press(from);
        await sweep(to, ms);
        release();
        await wait(300);
      },
      hide() { hideRing(); finger.remove(); },
      // A script calls this after each right answer it has shown. Once the game's `tutorialSteps` (default
      // DEMO_STEPS) have been shown, the demo is cut there (it never resolves, so the script stops) and
      // the child's turn comes: kids only need to see one or two answers, not the whole round.
      step: () => onStep(),
    };
  }

  // ✨ MAGIC GLOW (an item): the game's own tutorial script runs with this stand-in for the ghost finger.
  // It never touches anything: each move sparkles what the finger would have pressed (the right answer,
  // or the button at the right moment in timing games) and waits until the child presses it themselves,
  // then the script carries on to the next step. Pointing and gliding are skipped; `until` waits for real.
  function glowFinger(ctx, alive) {
    const gameBox = () => els.game.getBoundingClientRect();
    const val = (t) => (typeof t === "function" ? t() : t);
    const rings = new Set();
    const rectOf = (t) => {
      const v = val(t);
      if (!v) return null;
      const g = gameBox();
      if (v.getBoundingClientRect) {
        const r = v.getBoundingClientRect();
        if (!r.width && !r.height) return null;
        return { x: r.left - g.left, y: r.top - g.top, w: r.width, h: r.height };
      }
      return typeof v.x === "number" ? { x: v.x - 45, y: v.y - 45, w: 90, h: 90 } : null;
    };
    const glow = (t) => {
      const ring = document.createElement("div");
      ring.className = "glow-ring";
      ring.setAttribute("aria-hidden", "true");
      ring.innerHTML = "<i>✨</i><i>✨</i>";
      els.game.appendChild(ring);
      rings.add(ring);
      const track = () => {
        if (!ring.isConnected) return;
        const r = rectOf(t);
        ring.hidden = !r;
        if (r) Object.assign(ring.style, { left: `${r.x - 8}px`, top: `${r.y - 8}px`, width: `${r.w + 16}px`, height: `${r.h + 16}px` });
        ctx.raf(track);
      };
      track();
      return () => { ring.remove(); rings.delete(ring); };
    };
    // Wait for the child to press (and let go of) the thing, or for the round to end.
    const pressed = (t) => new Promise((done) => {
      let downOn = false, finished = false;
      const inside = (e) => {
        const r = rectOf(t), g = gameBox();
        if (!r) return false;
        const x = e.clientX - g.left, y = e.clientY - g.top, pad = 24;
        const v = val(t);
        return (v && v.contains && v.contains(e.target)) || (x > r.x - pad && x < r.x + r.w + pad && y > r.y - pad && y < r.y + r.h + pad);
      };
      const onDown = (e) => { if (e.pointerId !== DEMO_POINTER && inside(e)) downOn = true; };
      const onUp = () => { if (downOn) finish(); };
      const finish = () => {
        if (finished) return;
        finished = true;
        document.removeEventListener("pointerdown", onDown, true);
        document.removeEventListener("pointerup", onUp, true);
        document.removeEventListener("pointercancel", onUp, true);
        ctx.later(done, 60);
      };
      document.addEventListener("pointerdown", onDown, true);
      document.addEventListener("pointerup", onUp, true);
      document.addEventListener("pointercancel", onUp, true);
      const watch = () => { if (finished) return; if (!alive() || ctx.ended) return finish(); ctx.later(watch, 150); };
      watch();
    });
    const act = async (t, also) => {
      if (!alive() || ctx.ended) return;
      const offs = [glow(t)].concat(also ? [glow(also)] : []);
      await pressed(t);
      offs.forEach((off) => off());
    };
    const wait = (ms) => new Promise((done) => ctx.later(done, ms));
    return {
      wait,
      step: () => Promise.resolve(), // (the child plays the whole round)
      async point() {},
      async move() {},
      tap: (t) => act(t),
      tapNow: (t) => act(t),
      drag: (from, to) => act(from, to),
      path: (points) => act(points[0]),
      slice: (from, to) => {
        const a = rectOf(from), b = rectOf(to);
        const mid = a && b ? { x: (a.x + a.w / 2 + b.x + b.w / 2) / 2, y: (a.y + a.h / 2 + b.y + b.h / 2) / 2 } : from;
        const v = val(from);
        return act(v && v.getBoundingClientRect ? from : mid);
      },
      async follow(t, test, max = 10000) {
        const off = glow(t);
        await this.until(test, max);
        off();
      },
      until(test, max = 8000) {
        return new Promise((done) => {
          const t0 = performance.now();
          const check = () => {
            let ok = false;
            try { ok = !!test(); } catch (err) { ok = false; }
            if (ok) done(true);
            else if (!alive() || performance.now() - t0 > max) done(false);
            else ctx.raf(check);
          };
          check();
        });
      },
      hide() { rings.forEach((r) => r.remove()); rings.clear(); },
    };
  }
  // Start the glow on the game being played.
  function startGlow() {
    const c = state.current;
    if (!c || !c.script || c.glowing || state.reported) return false;
    c.glowing = true;
    const token = state.token, alive = () => token === state.token && !state.reported;
    const f = glowFinger(c.ctx, alive);
    c.ctx.later(async () => {
      try { await c.script.run(f); } catch (err) { console.error(`${c.game.id} magic glow:`, err); }
      f.hide();
    }, Math.max(60, c.t0 - performance.now()));
    return true;
  }

  // ctx.reveal: zoom the target card up to the middle of #game, hold it, then fly it back.
  // It animates the card itself (so the game's own styles stay), on top of its own transform,
  // and a huge spread shadow dims everything else.
  function revealCard(card, later) {
    const g = els.game.getBoundingClientRect(), r = card.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const cs = getComputedStyle(card);
    const base = cs.transform === "none" ? "" : cs.transform;
    const s = Math.max(1, Math.min(3.2, (g.width * 0.62) / r.width, (g.height * 0.42) / r.height));
    const dx = g.left + g.width / 2 - (r.left + r.width / 2);
    const dy = g.top + g.height * 0.45 - (r.top + r.height / 2);
    const big = (k) => `translate(${dx}px, ${dy}px) ${base} scale(${s * k})`;
    const own = cs.boxShadow === "none" ? "" : `, ${cs.boxShadow}`;
    const dim = `0 0 0 200vmax rgba(0, 0, 0, .55)${own}`, clear = `0 0 0 200vmax rgba(0, 0, 0, 0)${own}`;
    if (cs.position === "static") card.style.position = "relative"; // so z-index applies
    card.classList.add("fx-reveal");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const anim = card.animate([
      { transform: big(reduce ? 1 : 0.4), boxShadow: clear, opacity: reduce ? 1 : 0, offset: 0 },
      { transform: big(1.08), boxShadow: dim, opacity: 1, offset: 0.12 },
      { transform: big(1), boxShadow: dim, offset: 0.2 },
      { transform: big(1), boxShadow: dim, offset: 0.72 },
      { transform: base || "none", boxShadow: clear, offset: 1 },
    ], { duration: REVEAL_MS, easing: "ease-in-out" });
    C.sfx.tone(660, 0.1, "triangle", 0.12);
    C.sfx.tone(990, 0.12, "triangle", 0.1, 0.08);
    // Ended on a timer, not the animation's finish event (which stalls in throttled tabs), so the
    // card can never be left big or untappable.
    later(() => { if (anim.playState !== "finished") anim.cancel(); card.classList.remove("fx-reveal"); }, REVEAL_MS + 30);
  }

  // Time used so far in the round, leaving out any pause (ctx.pauseTimer): during a pause it holds still,
  // and once the pause is over its length is added to t0 for good.
  function settlePause(c, now) {
    if (c.pauseTo && now >= c.pauseTo) { c.t0 += c.pauseTo - c.pauseFrom; c.pauseTo = 0; }
  }
  function elapsedOf(c, now) {
    settlePause(c, now);
    return (c.pauseTo ? c.pauseFrom : now) - c.t0;
  }

  // A round's items: shuffled, with one picture picked for items that have several (`pics`), so "A" can be
  // apple, ant or arrow (pickOptions uses these same objects).
  // ⭐ MY WORDS: the chosen words go first, so every target is one of them (games take targets from the
  // front); the rest of the list stays behind them for the wrong answers. C.focus lets choiceSteps reuse
  // the chosen words before it reaches the others. (Versus uses this too.)
  function prepItems(list) {
    let items = C.shuffle(list.items.map((it) => (it.pics && it.pics.length ? { ...it, ...C.pick(it.pics) } : it)));
    // 📊 Tracking: lean towards what this player doesn't know yet, with easy wins mixed in (js/tracking.js)
    if (window.Tracking) items = Tracking.order(list, items);
    C.focus = null;
    if (myWordsOn()) {
      const mine = new Set(chosenFor(list.type));
      if (mine.size) {
        items = [...items.filter((it) => mine.has(it.text)), ...items.filter((it) => !mine.has(it.text))];
        C.focus = mine;
      }
    }
    // 🏘️ Explore: the building's letter / vowel / words go first (exploreHit)
    if (exploreAdv()) {
      const hit = (it) => exploreHit(state.adv, list.type, it.text);
      const mine = items.filter(hit);
      if (mine.length) { items = [...mine, ...items.filter((it) => !hit(it))]; C.focus = new Set(mine.map((it) => it.text)); }
    }
    return items;
  }

  function startGame(game, list, opts = {}) {
    const token = ++state.token;
    const alive = () => token === state.token;
    const demo = !!opts.demo;
    // 🎁 The item for this game. 💡 50/50: fewer answers in it (Core.fewer, read by the shared answer pickers).
    const item = demo ? null : state.itemNow;
    if (!demo) state.itemNow = null;
    const speed = demo ? 1 : state.speed; // demos always play at 1×, so they're easy to follow
    // A boss version of a game can have its own time limit (`bossDuration`: Wire Cut's robot finale needs 3 cuts).
    // (and a showdown game can have its own too: `showdownDuration`, e.g. Archery: kids wait for the power bar)
    const bossDur = !demo && bossFight() && ((state.boss.phase === "battle" && game.bossDuration) || (state.boss.phase === "showdown" && game.showdownDuration));
    const bossEase = !demo && bossFight() ? 1.5 : 1; // boss rounds get 50% more time (the 5-year-olds found them too hard)
    // `hardBonusMs`: extra real time at the top speed (Statue: the guard turns too fast to get anywhere on HARD)
    const paceMs = Math.round((bossDur || game.duration || BASE_MS) * bossEase / speed + (speed >= 2.5 ? game.hardBonusMs || 0 : 0));
    let timeLimit = demo ? Math.max(paceMs, 20000) : Math.max(paceMs, warmupMsFor(state.round));
    // 🧸 FUN play style (the teacher's toddler mode): about 3× the time, never under 30 s (speed-ups still shorten it a
    // little in Endless, with the 30 s floor); a retry after a wrong answer gets the time that was left (`timeLeft`).
    if (!demo && funStyle()) timeLimit = opts.timeLeft || Math.max(timeLimit, paceMs * 3, FUN_MIN_MS);
    state.reported = false;
    state.gameActive = true;
    state.phase = demo ? "demo" : "playing";
    if (window.Music) playRunMusic(game); // one track for the whole run (js/music.js), or a star game's own
    // The clock starts after the start lock, so the lock doesn't eat into the time limit.
    state.current = { game, list, timeLimit, t0: performance.now() + START_LOCK_MS, onTimeout: [], onEnd: [], demo, item };

    // Items with several pictures (`pics`) get one picked at random for this round,
    // so "A" can be apple, ant or arrow. pickOptions uses these same objects.
    let items = prepItems(list);
    // After a demo, the demo's answer goes to the back, so the child's round has a different one
    // (games take their target from the front of ctx.items).
    if (opts.avoid && opts.avoid.size) {
      const keep = items.filter((it) => !opts.avoid.has(it.text)), back = items.filter((it) => opts.avoid.has(it.text));
      // (with MY WORDS, the demo's word only goes behind the other chosen words, not behind the whole list)
      const nMine = C.focus ? keep.filter((it) => C.focus.has(it.text)).length : keep.length;
      items = C.focus && nMine ? [...keep.slice(0, nMine), ...back, ...keep.slice(nMine)] : [...keep, ...back];
    }
    const ctx = {
      root: els.game,
      items,
      list: { id: list.id, type: C.gameType(list.type), sounds: list.type === "sounds", vocab: list.type === "vocab" }, // (SOUNDS plays as cvc)
      speed,
      timeLimit,
      demo,         // true while the game plays itself in the tutorial
      boss: bossFight() ? { id: state.boss.id, phase: state.boss.phase } : null, // Boss Battle (Dance Off shows the robot)
      // Show 👆 TAP! / DRAG! over the game for a moment (see showCoach). Drag games pass a target too.
      // Never during a demo: the ghost finger does the showing.
      hint: (from, to, opts) => { if (alive() && !state.reported && !demo) showCoach(game, from, to, opts, ctx.later); },
      paceMs,       // the normal time limit; only differs from timeLimit in the Challenge warm-up
      // Tutorial script (games with `tutorial: true` call it at the end of start; it does nothing
      // outside a demo). `answer`: the item (or items) this round is about, so the child's round
      // gets a different one. `run(f)`: async, drives the ghost finger: f.point(t), f.tap(t),
      // f.drag(from, to), f.slice(from, to), f.wait(ms). See demoFinger.
      tutorial: (answer, run) => { if (alive()) demoScript = { answer, run }; }, // (kept outside demos too: ✨ Magic Glow runs it)
      // For games with one target shown in a card: call once at the end of start with that card.
      // The card zooms up big in the middle (everything else dimmed), holds, then flies back into
      // place. Touches stay locked and the clock waits until it's done. Returns its length in ms,
      // so the game can hold back anything that would start moving (the first shot, mole, mouse).
      reveal: (card) => {
        if (!alive() || revealMs || !card) return 0;
        revealMs = REVEAL_MS;
        ctx.raf(() => revealCard(card, ctx.later));
        return REVEAL_MS;
      },
      // The same zoom again in the middle of a round, when the target changes. The clock and the taps are the
      // game's job (pauseTimer, its own `busy`). Returns its length in ms.
      showAgain: (card) => { if (!alive() || state.reported || !card) return 0; revealCard(card, ctx.later); return REVEAL_MS; },
      // At least this much time for this round (a long word to spell). Call it in start. A FUN retry keeps the time it had left.
      needTime: (ms) => { const c = state.current; if (alive() && c && !opts.timeLeft) c.timeLimit = Math.max(c.timeLimit, Math.round(ms)); },
      audio: C.audioCtx(),
      canSpeak: C.canSpeak && state.listening, // listening games off (Settings): games show their target instead of only saying it
      get ended() { return !alive() || state.reported; },
      say: (text, o) => { if (alive()) C.say(text, o); },
      sfx: C.sfx,
      win: () => report(token, true),
      lose: () => report(token, false),
      onTimeout: (fn) => { if (alive() && state.current) state.current.onTimeout.push(fn); },
      // Called once with (won, timedOut) when the result is in (Boss.rival uses it for the boss's reaction).
      onEnd: (fn) => { if (alive() && state.current) state.current.onEnd.push(fn); },
      // How far through the time limit we are, 0..1 (0 during the start lock and the reveal; stops at a freeze).
      timeFrac: () => {
        const c = state.current;
        if (!alive() || !c || demo) return 0;
        return Math.max(0, Math.min(1, elapsedOf(c, c.frozenAt || performance.now()) / c.timeLimit));
      },
      // Stop the clock: the player's choice is made and the game is only animating the outcome
      // (Pachinko's falling ball). The game must still call win() or lose() itself.
      // Stop the clock for a beat (ms), then let it carry on: rhythm games use it between targets, while
      // the next one is shown and said. The timer bar holds still meanwhile.
      pauseTimer: (ms) => {
        const c = state.current;
        if (!alive() || state.reported || !c || c.frozenAt || demo) return;
        const now = performance.now();
        settlePause(c, now);
        if (c.pauseTo) c.t0 += now - c.pauseFrom;   // re-paused mid-pause: bank the time already held
        c.pauseFrom = now; c.pauseTo = now + ms;
      },
      // A night-time round (Rock-a-Bye): the whole screen goes dark navy until the round ends.
      nightTheme: () => { if (alive()) setNight(); },
      freezeTimer: () => {
        if (!alive() || state.reported || !state.current || state.current.frozenAt) return;
        state.current.frozenAt = performance.now();
        cancelAnimationFrame(state.timerRaf);
      },
      later: (fn, ms) => {
        if (!alive()) return 0;
        const id = setTimeout(() => { if (alive()) guard(game.id, fn); }, ms);
        state.gameTimers.push(id);
        return id;
      },
      raf: (fn) => {
        if (!alive()) return 0;
        const id = requestAnimationFrame((ts) => { if (alive()) guard(game.id, fn, ts); });
        state.gameRafs.push(id);
        return id;
      },
      // The power bar (js/power.js): press and hold (or tap, tap) to shoot with short / medium / strong power.
      // opts: { parent, press, onRelease(zone, level), onStart, icon }. Cleared with the round (ctx.raf).
      powerBar: (o) => window.PowerBar.create({ raf: ctx.raf, sfx: C.sfx, speed, ended: () => ctx.ended, ...o }),
      confetti: C.confetti,
      shuffle: C.shuffle,
      pick: C.pick,
      pickOptions: (target, n) => C.pickOptions(items, target, n),
      lowerLookalikes: (target) => C.lowerLookalikes(items, target), // letters whose lowercase looks like target's (b → d, p, h)
      // R rows of N options, one right per row (sequence games). See Core.choiceRows.
      choiceRows: (R, N, opts = {}) => C.choiceRows(items, C.gameType(list.type), R, N, { canSpeak: C.canSpeak && state.listening, ...opts }),
      // R steps of N options, each step with a different target (rhythm games). See Core.choiceSteps.
      choiceSteps: (R, N, opts = {}) => C.choiceSteps(items, C.gameType(list.type), R, N, { canSpeak: C.canSpeak && state.listening, ...opts }),
      // N pairs to join with a line (capital → lowercase, letter → picture, word → picture). See Core.matchPairs.
      matchPairs: (N) => C.matchPairs(items, C.gameType(list.type), N),
      // Two groups to sort into (b vs d, B-pictures vs V-pictures, -at vs -ig, t… vs w…), about n items. See Core.sortSets.
      sortSets: (n) => C.sortSets(items, C.gameType(list.type), n),
      // R words (or letter runs) with one letter missing and N letters to choose from (the gap games). See Core.gapSteps.
      gapSteps: (R, N, opts = {}) => C.gapSteps(items, C.gameType(list.type), R, N, { slow: speed < 1.5, ...opts }),
      // Phonics: pictures that start with a letter, and wrong pictures from other letters.
      phonics: {
        pics: C.startPics,                                     // (item) => [{ word, emoji }] starting with item.text
        set: (target, nRight, nWrong) => C.phonicsSet(items, target, nRight, nWrong), // => { right, wrong }
      },
    };

    // Start lock (see START_LOCK_MS): the game is on screen but ignores touches for a moment
    // (longer when it reveals its target). A demo stays locked throughout: only the ghost finger plays.
    els.game.classList.add("locked");

    let demoScript = null, revealMs = 0;
    C.fewer = item === "fifty";
    try {
      state.cleanup = game.start(ctx) || null;
      C.fewer = false;
    } catch (err) {
      C.fewer = false;
      // Skip a broken game without costing a life, and don't pick it again.
      console.error(`${game.id} start:`, err);
      state.broken.add(game.id);
      if (item) state.boxItem = item; // (its item goes to the next one)
      endGame();
      state.round--;
      later(nextRound, 300);
      return;
    }
    const lockMs = Math.max(START_LOCK_MS, revealMs ? revealMs + 60 : 0); // the reveal starts a frame late and ends on a timer
    state.current.t0 = performance.now() + lockMs; // the clock starts once the lock (and reveal) is over
    if (!demo) ctx.later(() => { if (!state.reported) els.game.classList.remove("locked"); }, lockMs);

    if (demo) {
      // The demo's answer (by text) is kept out of the front of the child's round.
      const answers = demoScript ? [].concat(demoScript.answer || []) : [];
      const avoid = new Set(answers.filter(Boolean).map((it) => it.text));
      state.current.finish = () => finishDemo(game, list, avoid);
      if (!demoScript) { // the game has no script after all: straight to the child's turn
        console.error(`${game.id} tutorial: no script`);
        return state.current.finish();
      }
      document.body.classList.add("demo");
      renderHud();
      setBar(1);
      showSkip(ctx);
      let shown = 0;
      const f = demoFinger(ctx, () => {
        if (++shown < (game.tutorialSteps || DEMO_STEPS) || !alive()) return Promise.resolve();
        f.hide();
        ctx.later(() => report(token, true), DEMO_CUT_MS);
        return new Promise(() => {}); // (the script stops here)
      });
      ctx.later(async () => {
        try { await demoScript.run(f); } catch (err) { console.error(`${game.id} tutorial:`, err); }
        if (alive() && !state.reported) ctx.later(() => report(token, false), 3500); // the script missed (or the outcome is still animating)
      }, Math.max(300, revealMs + 150));
      ctx.later(() => report(token, false), DEMO_MAX_MS);
      return; // no clock in a demo
    }
    if (state.reported) return; // the game reported straight away
    state.current.script = demoScript; state.current.ctx = ctx;
    if (item === "glow") startGlow();                                       // ✨ the right answers sparkle
    if (item === "time" && !opts.timeLeft) state.current.timeLimit *= 1.5; // ⏰ 50% more time (a TRY AGAIN keeps what was left of it)
    if (item) renderHud();

    // Boss Battle: in the showdown the game puts the boss into its own scene (`bossRival`: Boss.rival);
    // a game without that gets the boss in the corner with a race bar (a third of the time at a time;
    // full = it got there first). In a battle game that doesn't draw the boss itself (`bossArt`), it
    // watches from the corner: Baby Boss wails until a 🍼 flies to it.
    let seat = null;
    const showdown = bossFight() && state.boss.phase === "showdown";
    if (bossFight() && (showdown ? !game.bossRival : !(game.bossArt && window.Boss.fighting(ctx) && (game.bossArt === true || game.bossArt.includes(window.Boss.fighting(ctx)))))) {
      seat = window.Boss.seat(els.game.parentElement, state.boss.id, state.boss.phase === "showdown", C.sfx);
      state.seat = seat;
    }
    let lastSec = Infinity;
    const tick = () => {
      if (!alive() || state.reported || state.current.frozenAt) return;
      const elapsed = elapsedOf(state.current, performance.now());
      const TL = state.current.timeLimit; // (live: a game can ask for more, ctx.needTime)
      setBar(Math.min(1, 1 - elapsed / TL));
      if (seat) seat.progress(elapsed / TL);
      const secs = Math.ceil((TL - elapsed) / 1000);
      if (secs < lastSec && secs <= 2 && secs > 0) C.sfx.tick();
      lastSec = secs;
      if (elapsed >= TL) { report(token, false, true); return; }
      state.timerRaf = requestAnimationFrame(tick);
    };
    state.timerRaf = requestAnimationFrame(tick);
  }

  function report(token, won, timedOut = false) {
    if (token !== state.token || state.reported || !state.current) return;
    // 🧸 FUN play style: a wrong answer doesn't lose. The game's own silly "nope" plays, then the same game starts again
    // (fresh, with the time that was left); only running out of time loses.
    if (!won && !timedOut && !state.current.demo && !state.current.skipped && funStyle()) return funRetry(token);
    state.reported = true;
    state.phase = "feedback";
    cancelAnimationFrame(state.timerRaf);
    hideCoach();
    if (state.current.demo) { // a demo round: no score, no lives, no stamp
      const finish = state.current.finish;
      if (won) C.sfx.happy();
      later(() => whenQuiet(finish), won ? DEMO_AFTER_MS : 300);
      return;
    }
    // 📊 Tracking: log this round's answer (from the game's ctx.tutorial call) as right or wrong
    if (window.Tracking && !state.current.skipped && state.current.script) Tracking.record(state.current.list, state.current.script.answer, won);
    const { game, timeLimit, t0, onTimeout, onEnd } = state.current;
    const timeMs = Math.max(0, Math.round(Math.min(elapsedOf(state.current, state.current.frozenAt || performance.now()), timeLimit)));
    els.game.classList.add("locked");
    state.results.push({ gameId: game.id, won, timedOut, timeMs, timeLimit, speed: state.speed });
    if (window.Mascot) window.Mascot.played(game.id); // (Zebra: play lots of different games)
    // Boss Battle: keep the showdown score / the battle's HP and hearts (the cut-scenes follow in nextRound).
    const bossRound = bossFight();
    if (bossRound) {
      const b = state.boss;
      b.last = { phase: b.phase, won };
      if (b.phase === "showdown") { if (won) b.you++; else b.them++; }
      else if (won) { b.hp--; b.stage++; }
      else b.hearts--; // (this was once swallowed by the comment above, so a lost stage never cost a heart: the teacher noticed)
      if (state.seat) { if (timedOut) state.seat.progress(1); state.seat.result(won); }
    }
    if (timedOut) {
      setBar(0);
      onTimeout.forEach((fn) => guard(`${game.id} onTimeout`, fn));
    }
    onEnd.forEach((fn) => guard(`${game.id} onEnd`, () => fn(won, timedOut)));

    const skipped = !!state.current.skipped; // FUN style ⏭️ SKIP: no heart lost (a boss round still counts as lost)
    const loseLife = !won && !skipped && state.mode.lives > 0;
    if (loseLife) state.lives--;
    // ❓ An item box every 5 points in Endless (it opens before the next round).
    if (won && itemsHere() && boxEvery() && state.results.filter((r) => r.won).length % boxEvery() === 0) state.pendingBox = true;
    if (won) C.sfx.happy(); else C.sfx.buzz();
    vibrate(won ? 30 : [60, 40, 60]);
    renderHud(loseLife);

    later(() => shout(els.stamp, won ? T.correct : skipped && !bossRound ? T.skipped : timedOut ? (bossRound ? T.bossWinsStamp : T.timeout) : T.wrong, won ? "good" : "bad"), STAMP_DELAY_MS);
    later(() => whenQuiet(nextRound), FEEDBACK_MS);
  }

  // Let the game's last line ("A for apple") finish before the next round cuts it off.
  // Capped, because some browsers leave `speaking` stuck on true.
  function whenQuiet(fn) {
    const until = performance.now() + SPEECH_WAIT_MS;
    const check = () => (C.isSpeaking() && performance.now() < until ? later(check, 100) : fn());
    check();
  }

  function finishRun() {
    state.phase = "over";
    if (isBoss()) {
      const won = state.boss.done === "won";
      els.game.innerHTML = "";
      shout(els.banner, won ? T.bossWin : T.bossLose, "end");
      if (won) C.sfx.fanfare(); else C.sfx.buzz();
      later(showResults, END_MS);
      return;
    }
    const dead = state.mode.lives > 0 && state.lives <= 0;
    shout(els.banner, dead ? T.gameOver : T.finish, "end");
    if (dead) C.sfx.buzz(); else C.sfx.fanfare();
    later(showResults, END_MS);
  }

  // ---------- Results ----------
  function statRow(icon, label, value, extra = "") {
    return `<div class="stat ${extra}"><span class="ico">${icon}</span><span class="lbl">${label}</span><span class="val">${value}</span></div>`;
  }

  function showResults() {
    clearRound();
    state.phase = "idle";
    const m = state.mode;
    const results = state.results;
    const cleared = results.filter((r) => r.won).length;
    const accuracy = window.SCORING.accuracy(results);
    // 🗺️ An Adventure island's boss beaten: the island's own ending (the treasure back, a party, new crew
    // aboard: Adventure.victory) instead of the results screen.
    if (m.id === "boss" && state.adv && state.boss && !state.boss.showdownOnly && state.boss.done === "won" && window.Adventure && window.Adventure.victory) {
      const b = state.boss, beaten = new Set(C.storage.get(BOSS_KEY, []) || []);
      beaten.add(b.id); C.storage.set(BOSS_KEY, [...beaten]);
      window.Adventure.record(state.adv, 3);
      const fresh = window.Mascot ? window.Mascot.checkUnlocks({ mode: "boss", cleared, bossWon: b.id, bossesBeaten: [...beaten] }) : [];
      if (fresh.length) renderCharBtn();
      window.Adventure.victory(state.adv, fresh);
      return;
    }
    showScreen("results");
    els.record.hidden = true;
    els.stars.hidden = true;
    const run = { mode: m.id, cleared }; // what this run did, for character unlocks (js/mascot.js)
    let happyEnd = true;         // your character cheers (or is sad, after a lost boss battle)

    if (m.id === "fun" || m.id === "group") {
      const stars = window.SCORING.stars(cleared, m.totalGames);
      run.stars = stars;
      els.resTitle.textContent = T.funTitle[stars];
      els.stars.hidden = false;
      els.stars.setAttribute("aria-label", T.starsLabel(stars));
      els.stars.innerHTML = [0, 1, 2]
        .map((i) => `<span class="star ${i < stars ? "on" : "off"}" style="animation-delay:${0.3 + i * 0.3}s">★</span>`)
        .join("");
      for (let i = 0; i < stars; i++) later(() => C.sfx.star(i), 300 + i * 300);
      els.resStats.innerHTML =
        statRow("✅", T.stats.cleared, `${cleared} / ${m.totalGames}`) +
        statRow("🎯", T.stats.accuracy, `${accuracy}%`);
      C.say(T.spoken.stars[stars]);
    } else if (m.id === "adventure") {
      // 🗺️ An Adventure level: a star per game won (0 means try again), saved on the player's map.
      const stars = Math.min(3, cleared);
      els.resTitle.textContent = stars ? T.funTitle[stars] : T.advRetry;
      els.stars.hidden = false;
      els.stars.setAttribute("aria-label", T.starsLabel(stars));
      els.stars.innerHTML = [0, 1, 2].map((i) => `<span class="star ${i < stars ? "on" : "off"}" style="animation-delay:${0.3 + i * 0.3}s">★</span>`).join("");
      for (let i = 0; i < stars; i++) later(() => C.sfx.star(i), 300 + i * 300);
      els.resStats.innerHTML = statRow("✅", T.stats.cleared, `${cleared} / ${m.totalGames}`);
      if (state.adv && window.Adventure) window.Adventure.record(state.adv, stars);
      happyEnd = stars > 0;
      C.say(stars ? T.spoken.stars[stars] : T.spoken.advRetry);
    } else if (m.id === "boss" && state.boss.showdownOnly) {
      // 🗺️ An island's showdown (level 7): 3 stars for 2–0, 2 for 2–1, 1 for a lost 1–2 (it still opens the boss), 0 = try again.
      // Beating it doesn't count as beating the boss (no unlocks).
      const b = state.boss, B = window.Boss.BOSSES[b.id], won = b.done === "won";
      const stars = won ? (b.them === 0 ? 3 : 2) : b.you >= 1 ? 1 : 0;
      els.resTitle.textContent = stars ? T.funTitle[stars] : T.advRetry;
      els.stars.hidden = false;
      els.stars.setAttribute("aria-label", T.starsLabel(stars));
      els.stars.innerHTML = [0, 1, 2].map((i) => `<span class="star ${i < stars ? "on" : "off"}" style="animation-delay:${0.3 + i * 0.3}s">★</span>`).join("");
      for (let i = 0; i < stars; i++) later(() => C.sfx.star(i), 300 + i * 300);
      els.resStats.innerHTML = statRow("⚔️", T.stats.showdown, `${b.you} – ${b.them}`);
      if (state.adv && window.Adventure) window.Adventure.record(state.adv, stars);
      happyEnd = stars > 0;
      C.say(stars ? T.spoken.stars[stars] : T.spoken.advRetry);
      void B;
    } else if (m.id === "boss") {
      // Boss Battle: levels cleared, the showdown score, and the collection of bosses beaten so far.
      const b = state.boss, B = window.Boss.BOSSES[b.id], won = b.done === "won";
      const beaten = new Set(C.storage.get(BOSS_KEY, []) || []);
      if (won) { beaten.add(b.id); C.storage.set(BOSS_KEY, [...beaten]); }
      if (won) run.bossWon = b.id;
      if (won && state.adv && window.Adventure) window.Adventure.record(state.adv, 3); // 🗺️ an island's boss beaten
      run.bossesBeaten = [...beaten];
      happyEnd = won;
      const levels = results.slice(0, b.levels).filter((r) => r.won).length;
      els.resTitle.textContent = won ? T.bossResWin(B.name) : T.bossResLose;
      const shelf = window.Boss.IDS.map((id) => (beaten.has(id) ? window.Boss.BOSSES[id].icon : "❔")).join("");
      els.resStats.innerHTML =
        (b.picked ? "" : statRow("✅", T.stats.levels, `${levels} / ${b.levels}`)) +
        (b.you + b.them ? statRow("⚔️", T.stats.showdown, `${b.you} – ${b.them}`) : "") +
        statRow("👑", T.stats.bosses, `<span class="res-bosses">${shelf}</span>`);
      if (won) later(C.sfx.fanfare, 400);
      C.say(won ? T.spoken.bossWin : T.spoken.bossLose);
    } else {
      const score = window.SCORING.speedScore(results);
      run.score = score;
      const best = C.storage.get(m.highScoreKey, null);
      const bestScore = (best && best.score) || 0;
      const isRecord = score > bestScore;
      if (isRecord) C.storage.set(m.highScoreKey, { score, cleared, date: new Date().toISOString() });
      els.resTitle.textContent = T.challengeTitle;
      els.resStats.innerHTML =
        statRow("✅", T.stats.cleared, cleared) +
        statRow("🎯", T.stats.accuracy, `${accuracy}%`) +
        statRow("⚡", T.stats.speed, score) +
        statRow("🏆", T.stats.best, Math.max(score, bestScore), "best");
      if (isRecord) {
        els.record.textContent = T.newRecord;
        els.record.hidden = false;
        restartAnim(els.record);
        later(C.sfx.fanfare, 400);
      }
      C.say(isRecord ? T.spoken.record : T.spoken.done);
    }
    // (🗺️ Adventure: MAP instead of MENU)
    els.menuBtn.innerHTML = state.adv ? `🗺️ <span>${T.map}</span>` : m.id === "group" ? `🎮 <span>${T.practice}</span>` : `🏠 <span>${T.menu}</span>`; // (▶️ PLAY ALL: back to the groups)
    // (🗺️ Adventure: ▶ NEXT once the next level is open; then it's the big pulsing button, not PLAY AGAIN)
    const hasNext = !!(state.adv && window.Adventure && window.Adventure.nextOf(state.adv));
    els.nextBtn.hidden = !hasNext;
    els.againBtn.classList.toggle("hot", !hasNext);
    restartAnim(els.resTitle);
    // Your character at the top: the victory cheer at the end of every run (the teacher asked for it), then any
    // new characters this run unlocked (NEW CHARACTER!).
    els.resChar.innerHTML = "";
    if (window.Mascot) {
      const me = window.Mascot.el(Math.min(96, innerHeight * 0.13));
      window.Mascot.mood(me, happyEnd ? "cheer" : "sad");
      els.resChar.appendChild(me);
      if (happyEnd) later(() => {
        [392, 523, 659, 784].forEach((f, i) => C.sfx.tone(f, 0.12, "square", 0.07, i * 0.09));
        C.sfx.tone(1047, 0.35, "triangle", 0.09, 0.36);
        C.confetti(els.results, els.results.clientWidth / 2, 120, { count: 80 });
      }, 250);
      const fresh = window.Mascot.checkUnlocks(run);
      if (fresh.length) later(() => window.Mascot.celebrate(fresh, renderCharBtn), 2600);
    }
  }

  // ---------- Navigation ----------
  function startMode(id) {
    C.unlock();
    C.say(T.spoken.ready); // also unlocks speech on iOS (must happen inside a tap)
    clearRound();
    const mode = id === "group" ? { ...window.MODES.group, totalGames: state.groupPick.length } : window.MODES[id];
    Object.assign(state, {
      mode, round: 0, lives: mode.lives, speed: 1, results: [], lastGame: null, phase: "transition", seen: new Set(), played: new Set(), itemNow: null, boxItem: null, itemWait: false, choice: null, pendingBox: false,
    });
    if (id === "adventure" && state.adv) state.speed = state.adv.speed || 1; // (later levels on an island are a bit faster)
    // Boss Battle: a random boss waits at the end (?boss=banana|baby|robot picks one, for testing).
    const q = new URLSearchParams(location.search), bossParam = q.get("boss");
    state.boss = id !== "boss" ? null : {
      id: window.Boss.IDS.includes(bossParam) ? bossParam : C.pick(window.Boss.IDS),
      levels: Math.max(0, parseInt(new URLSearchParams(location.search).get("levels"), 10)) || window.Boss.LEVELS, // ?levels=1 for testing
      phase: q.get("phase") === "battle" ? "battle" : "levels", // ?phase=battle&stage=2 starts in the final battle (testing)
      you: 0, them: 0, stage: Math.min(2, Math.max(0, (parseInt(q.get("stage"), 10) || 1) - 1)), hp: 0,  hearts: window.Boss.HEARTS, last: null, done: null, scened: false,
    };
    if (state.boss) state.boss.hp = window.Boss.HP - state.boss.stage; // (a battle started at stage 2 has already lost one)
    if (state.boss && q.get("phase") === "showdown") state.boss.levels = 0; // ?phase=showdown (testing; add &game=fishing for one game)
    // PICK A GAME → BOSS BATTLE: that boss, straight into its final battle (no levels, no showdown).
    if (state.boss && state.bossPick) Object.assign(state.boss, { id: state.bossPick, phase: "battle", stage: q.get("stage") ? state.boss.stage : 0, hp: window.Boss.HP - (q.get("stage") ? state.boss.stage : 0), picked: true }); // (?stage=n for testing)
    // 🗺️ An Adventure island's level 7: that boss, straight into the SHOWDOWN (best of 3, no levels, no battle).
    if (state.boss && state.showdownPick) Object.assign(state.boss, { id: state.showdownPick, phase: "showdown", levels: 0, showdownOnly: true });
    state.showdownPick = null; // (used up, so a later Boss Battle from the title isn't a showdown)
    showScreen("play");
    setBar(1);
    renderHud();
    later(nextRound, START_DELAY_MS);
  }

  function goTitle() {
    clearRound();
    state.adv = null;
    state.phase = "idle";
    setTheme(0);
    showScreen("title");
  }

  // ---------- What to play: tick letters, phonics, CVC words and/or sight words ----------
  // Shown after a mode button. ?list= skips it and plays just that list.
  function chooseContent(modeId) {
    // The first time a player picks a mode, they choose their character first (Versus and Team Up have their own).
    if (!["versus", "coop"].includes(modeId) && window.Mascot && !window.Mascot.chosen()) {
      return window.Mascot.openPicker({ onDone: () => { renderCharBtn(); chooseContent(modeId); } });
    }
    state.pendingMode = modeId;
    if (listParam) return contentGo();
    clearRound();
    state.phase = "idle";
    setTheme(1);
    renderContent();
    showScreen("content");
  }

  // Two columns (2026-12-08): letters and sounds on the left, reading words on the right, split down the middle.
  const CONTENT_COLS = [["contentLeft", ["letter", "phonics", "sounds"]], ["contentRight", ["cvc", "hfw", "vocab"]]];
  function renderContent() {
    const lists = window.WORD_LISTS || [];
    els.contentGrid.innerHTML = "";
    loadStyle();
    renderStyleSwitch();
    const cols = {};
    CONTENT_COLS.forEach(([head, types]) => {
      const col = document.createElement("div");
      col.className = `content-col ${head}`;
      col.innerHTML = '<h2 class="content-head"></h2>';
      col.querySelector("h2").textContent = T[head];
      els.contentGrid.appendChild(col);
      types.forEach((t) => { cols[t] = col; });
    });
    CONTENT_TYPES.filter((t) => lists.some((l) => l.type === t)).forEach((type) => {
      const info = T.content[type];
      const b = document.createElement("button");
      b.className = `content-btn ${type}${info.name.length > 4 ? " long" : ""}`;
      b.setAttribute("aria-pressed", String(state.types.includes(type)));
      b.setAttribute("aria-label", `${info.name}: ${info.label}`);
      b.innerHTML = `<span class="tick" aria-hidden="true">✔</span>
        <span class="what"><span class="nm"></span><span class="lbl"></span></span>
        <span class="sample" aria-hidden="true"></span>`;
      b.querySelector(".nm").textContent = info.name;
      b.querySelector(".lbl").textContent = info.label;
      b.querySelector(".sample").textContent = info.sample;
      b.addEventListener("click", () => toggleType(type, b));
      if (myWordsOn()) { b.classList.add("by-words"); b.disabled = true; } // (MY WORDS decides the types)
      (cols[type] || els.contentGrid).appendChild(b);
    });
    renderMyWordsBox();
  }

  // ---------- ⭐ MY WORDS (Word of the Week) ----------
  // In Settings (the teacher moved it there, so kids don't switch it by accident): a MY WORDS switch and CHOOSE
  // WORDS. While it's on, every target comes from the chosen words; the content picker only shows a note and
  // greys the type toggles (the chosen words decide which types play).
  function renderMyWordsBox() {
    els.myWordsNote.hidden = !myWordsOn();
    els.myWordsNote.textContent = `⭐ ${T.myWordsOn} (${T.wordsCount(chosenCount())})`;
  }
  function renderMyWordsSetting() {
    const on = myWordsOn(), n = chosenCount();
    els.myWordsBtn.setAttribute("aria-pressed", String(on));
    els.myWordsBtn.textContent = on ? T.on : T.off;
    els.myWordsSetNote.textContent = n ? `${T.myWords.label} · ${T.wordsCount(n)}` : T.wordsNone;
  }
  els.myWordsBtn.addEventListener("click", () => {
    C.unlock();
    if (!chosenCount()) { showWords(); return; } // nothing chosen yet: choose some first
    state.myWords.on = !state.myWords.on;
    saveMyWords();
    C.sfx.tone(state.myWords.on ? 660 : 440, 0.08);
    renderMyWordsSetting();
  });
  // 🎁 Items ON/OFF (Settings; iPad-wide)
  els.itemsBtn.addEventListener("click", () => { C.storage.set(window.Items.ON_KEY, !window.Items.on()); C.sfx.tone(window.Items.on() ? 660 : 440, 0.08); renderSettings(); });
  els.wordsEditBtn.addEventListener("click", () => { C.unlock(); showWords(); });
  // The word chooser: every letter, CVC word and sight word as a chip to tick.
  function showWords() {
    const lists = window.WORD_LISTS || [];
    els.wordsGrid.innerHTML = "";
    // QUICK SETS (T.wordsSetGroups): tricky sounds (L vs R…: every letter, CVC word and sight word starting with
    // those letters), word groups (numbers, colours, action words…: named words from any list) and CVC words by
    // vowel. One tap adds the whole set; a tap when it's all in takes it out again.
    const setWords = (s) => ["letter", "cvc", "hfw", "vocab", "sounds"].map((type) => {
      const list = lists.find((l) => l.type === type);
      const fits = (it) => (s.group ? type === "vocab" && it.group === s.group : s.letters ? s.letters.includes(it.text.charAt(0).toUpperCase())
        : s.vowel ? type === "cvc" && it.text.charAt(1) === s.vowel
        : type !== "letter" && s.words.includes(it.text));
      return [type, list ? list.items.filter(fits).map((it) => it.text) : []];
    });
    const setOn = (s) => { const all = setWords(s); return all.some(([, ws]) => ws.length) && all.every(([type, ws]) => ws.every((w) => state.myWords[type].includes(w))); };
    // 📚 VOCAB TOPICS: one quick set per topic (pets, farm…), made from the vocab list's `groups`
    const vl = lists.find((l) => l.type === "vocab");
    const vocabSets = vl && vl.groups ? [{ head: "VOCAB TOPICS (picture words)", sets: vl.groups.map((g) => ({ name: `${g.ico} ${g.name.charAt(0)}${g.name.slice(1).toLowerCase()}`, group: g.id })) }] : [];
    T.wordsSetGroups.concat(vocabSets).forEach((g) => {
      const sh = document.createElement("h2");
      sh.className = "grid-head";
      sh.textContent = g.head;
      const sets = document.createElement("div");
      sets.className = "words-grid sets";
      g.sets.forEach((s) => {
        const b = document.createElement("button");
        b.className = "word-chip set";
        b.textContent = s.name;
        b.setAttribute("aria-pressed", String(setOn(s)));
        b.addEventListener("click", () => {
          const on = setOn(s);
          setWords(s).forEach(([type, ws]) => {
            state.myWords[type] = on ? state.myWords[type].filter((w) => !ws.includes(w)) : [...new Set([...state.myWords[type], ...ws])];
          });
          if (!on) state.myWords.on = true;
          C.sfx.tone(on ? 420 : 700, 0.08);
          saveMyWords();
          const y = els.words.scrollTop;
          showWords();
          els.words.scrollTop = y;
        });
        sets.appendChild(b);
      });
      els.wordsGrid.append(sh, sets);
    });
    ["letter", "cvc", "hfw", "sounds", "vocab"].forEach((type) => {
      const list = lists.find((l) => l.type === type);
      if (!list) return;
      const head = document.createElement("h2");
      head.className = "grid-head";
      head.textContent = T.wordsSections[type];
      const grid = document.createElement("div");
      grid.className = `words-grid ${type}`;
      list.items.forEach((it) => {
        const c = document.createElement("button");
        c.className = "word-chip";
        const on = state.myWords[type].includes(it.text);
        c.setAttribute("aria-pressed", String(on));
        c.textContent = type === "letter" ? `${it.text} ${it.text.toLowerCase()}` : it.text;
        if ((type === "cvc" || type === "vocab" || type === "sounds") && it.emoji) c.insertAdjacentHTML("afterbegin", `<span class="em" aria-hidden="true">${it.emoji}</span>`);
        else if (type === "cvc") c.title = T.wordsNoPic;
        c.addEventListener("click", () => {
          const set = state.myWords[type];
          const i = set.indexOf(it.text);
          if (i >= 0) set.splice(i, 1); else set.push(it.text);
          c.setAttribute("aria-pressed", String(i < 0));
          if (i < 0) { state.myWords.on = true; C.say(it.say || it.text); }
          C.sfx.tone(i < 0 ? 700 : 420, 0.06);
          saveMyWords();
          updateWordsCount();
        });
        grid.appendChild(c);
      });
      els.wordsGrid.append(head, grid);
    });
    updateWordsCount();
    showScreen("words");
  }
  function updateWordsCount() { els.wordsCount.textContent = T.wordsCount(chosenCount()); }
  els.wordsDoneBtn.addEventListener("click", () => { renderSettings(); showScreen("settings"); }); // (back to Settings)
  els.wordsClearBtn.addEventListener("click", () => {
    state.myWords.letter = []; state.myWords.cvc = []; state.myWords.hfw = []; state.myWords.vocab = []; state.myWords.sounds = []; state.myWords.on = false;
    saveMyWords();
    showWords();
  });

  // ---------- 👀 Watch first? (Fun and Challenge, every time PLAY or PLAY AGAIN is pressed) ----------
  // A pop-up with two big buttons: 👀 WATCH FIRST (new games show their tutorial) or 🙈 JUST PLAY.
  // The last choice pulses, and the voice asks, for children who can't read.
  function askWatch(modeId) {
    C.unlock();
    state.askMode = modeId;
    els.watchYes.classList.toggle("hot", state.tutorial);
    els.watchNo.classList.toggle("hot", !state.tutorial);
    els.askWatch.hidden = false;
    restartAnim(els.askWatch.querySelector(".ask-card"));
    C.say(T.spoken.askWatch);
  }
  function answerWatch(yes) {
    if (els.askWatch.hidden) return;
    els.askWatch.hidden = true;
    state.tutorial = yes;
    C.storage.set(TUTORIAL_KEY, yes);
    startMode(state.askMode || "fun");
  }

  function toggleType(type, btn) {
    C.unlock();
    const on = state.types.includes(type);
    if (on && state.types.length === 1) { // at least one stays ticked
      btn.classList.remove("nope");
      void btn.offsetWidth;
      btn.classList.add("nope");
      C.sfx.buzz();
      return;
    }
    state.types = on ? state.types.filter((t) => t !== type) : [...state.types, type];
    btn.setAttribute("aria-pressed", String(!on));
    C.sfx.tone(on ? 440 : 660, 0.08);
    C.storage.set(TYPES_KEY, state.types);
  }

  function contentGo() {
    if (state.pendingMode === "practice") showPractice("practice");
    else if (state.pendingMode === "versus") { clearRound(); window.Versus.open(); }
    else if (state.pendingMode === "coop") { clearRound(); window.Versus.open("coop"); }
    else if (state.pendingMode === "adventure") { clearRound(); window.Adventure.open(); } // (🌍 the world map)
    else askWatch(state.pendingMode || "fun");
  }

  // ---------- Practice: pick a game, read how to play, then play it on repeat ----------
  // The game grid, for Practice (then the How to play card) or for Tutorials (straight to the demo).
  // PICK A GAME / TUTORIALS are grouped by what you DO (2026-12-08), A-Z inside each group, with a row of big
  // emoji buttons at the top that jump to each group. A game missing from here goes in MORE GAMES at the end.
  const GAME_GROUPS = [
    { id: "shoot", ico: "🎯", color: "#ff4d2e", games: ["balloon-pop", "shuriken-toss", "cowboy-shoot", "space-blitz", "beam-knight", "sling-smash", "whack-a-mole", "dragon-quest", "stop-spinner", "snowball-fight", "fire-rescue", "bubble-wrap"] },
    { id: "sports", ico: "🏆", color: "#ff9a1f", games: ["archery", "hoop-shot", "penalty-kick", "baseball-bash", "monster-golf", "belly-flop", "strength-test", "monster-boxing", "tug-of-war", "tennis-rally", "bowling", "sumo-smash"] },
    { id: "slice", ico: "✂️", color: "#9c4dff", games: ["samurai-slice", "shield-breaker", "wire-cut", "ice-sculptor", "cartoon-saw", "laser-rescue", "karate-chop", "timber", "snip-string"] },
    { id: "trace", ico: "👆", color: "#00b86b", games: ["trace-monster", "pumpkin-carver", "yeti-haircut", "sleeping-giant", "choo-choo-letters", "firework-fuse", "cake-squirt", "snake-charmer", "jam-toast", "ant-trail", "robot-wakeup", "crop-circles"] },
    { id: "write", ico: "✏️", color: "#3d6fe0", games: ["monster-maker", "puzzle-runes", "police-sketch", "lower-case-lovers", "captain-capital", "word-doctor", "abracadabra", "spell-book", "wave-goodbye", "three-legged", "tattoo-shop", "waggy-tail"] },
    { id: "rub", ico: "🧽", color: "#0fa3a3", games: ["window-wiper", "fossil-dig", "scratch-sniff", "tickle-tummy", "treasure-dig", "gem-miner", "smelly-teeth", "balloon-hair", "mole-rescue", "carrot-tug"] },
    { id: "run", ico: "🏃", color: "#1e6bff", games: ["skateboard-dash", "ninja-rooftops", "penguin-slide", "rail-grind", "jungle-run", "chicken-flap", "dolphin-dive", "go-kart", "surfs-up"] },
    { id: "hop", ico: "🐸", color: "#3fb54a", games: ["froggy-hop", "monkey-swing", "spider-swing", "lake-leap", "track-switch", "bunny-burrow", "maze-run", "sack-man", "shopping-sweep", "snake-snack", "vacuum-monster"] },
    { id: "rhythm", ico: "🎵", color: "#ff2e88", games: ["dance-off", "bongo-bash", "conga-line", "chicken-choir", "chicken-banana", "six-seven-seesaw", "piano-cat", "dj-sloth", "musical-chairs", "monster-band"] },
    { id: "rhyme", ico: "🎤", color: "#e0399b", games: ["rhyme-rap", "roll-over", "silly-soup", "rhyme-bubbles", "splash-slides", "muddy-pups", "rhyme-smoothie", "duck-shoot", "hungry-frog", "dino-twins"] },
    { id: "spell", ico: "🔤", color: "#2f9e44", games: ["star-path", "toilet-paper", "letter-swap", "spelling-sheep", "ketchup-splat", "sausage-chop", "pie-fight", "genie-lamp", "school-photo", "wrecking-ball"] },
    { id: "build", ico: "🔧", color: "#d9822b", games: ["train-builder", "robot-repair", "rocket-fix", "bridge-builder", "dangerous-dentist", "snowman", "bubblegum-blow", "igloo-builder"] },
    { id: "food", ico: "🍕", color: "#e8590c", games: ["burger-stack", "pizza-chef", "ice-cream-tower", "cookie-cutter", "party-cake", "peel-away", "lunch-lady", "feed-me", "polly-crackers", "sushi-train"] },
    { id: "match", ico: "🔗", color: "#00b8c4", games: ["spaghetti-slurp", "plug-it-in", "flying-kites", "post-office", "recycling-robot", "clean-room", "find-my-baby", "smelly-socks", "doorbell-dash", "stop-sneeze", "count-aboard"] },
    { id: "sneak", ico: "🤫", color: "#4a5a78", games: ["statue", "laser-spy", "box-sneak", "sneaky-thief", "mouse-trap", "claw-catch", "fishing", "ice-fishing", "seagull-snatch", "egg-catcher", "yarn-chase"] },
    { id: "find", ico: "🧠", color: "#6b4dff", games: ["egg-shuffle", "puzzle-reveal", "magic-hats", "peekaboo-park", "glove-hunt", "alien-twins", "spot-imposter", "light-up-night", "shadow-puppets", "junk-jumble", "copy-me", "ghost-hunt", "pachinko"] },
  ];
  // A section heading (also the target of its jump button), with ▶️ PLAY ALL THESE! beside it when given the group's `games`.
  function gridHead(id, ico, name, color, games) {
    const head = document.createElement("h2");
    head.className = "grid-head";
    head.id = `grp-${id}`;
    head.style.setProperty("--gc", color);
    head.textContent = `${ico} ${name}`;
    if (games) {
      const row = document.createElement("div"), all = document.createElement("button");
      row.className = "grp-row";
      all.className = "grp-all";
      all.dataset.group = id; // (js/wipe.js: this one opens a pop-up)
      all.textContent = `▶️ ${T.playAll}`;
      all.setAttribute("aria-label", T.playAllLabel(name));
      all.addEventListener("click", () => { state.groupPick = games.map((g) => g.id); askWatch("group"); });
      row.append(head, all);
      els.practiceGrid.appendChild(row);
    } else els.practiceGrid.appendChild(head);
    const chip = document.createElement("button");
    chip.className = "grp-chip";
    chip.style.setProperty("--gc", color);
    chip.textContent = ico;
    chip.setAttribute("aria-label", name);
    chip.title = name;
    chip.addEventListener("click", () => { C.unlock(); C.sfx.tone(660, 0.06); head.style.scrollMarginTop = `${els.groupBar.offsetHeight + 30}px`; /* (clear of the sticky bar, however many rows it has) */ head.scrollIntoView({ behavior: "smooth", block: "start" }); });
    els.groupBar.appendChild(chip);
  }
  function showPractice(kind = state.picker) {
    clearRound();
    state.phase = "idle";
    state.picker = kind;
    const tut = kind === "tutorial";
    setTheme(tut ? 5 : 2);
    els.pickerTitle.textContent = tut ? T.tutorials : T.practice;
    els.pickerNote.textContent = tut ? T.pickTutorial : T.pickGame;
    els.practiceGrid.innerHTML = "";
    els.groupBar.innerHTML = "";
    const playable = C.MICROGAMES.filter((g) => !state.broken.has(g.id) && allowed(g) && listsFor(g).length && (!tut || g.tutorial));
    const byName = (a, b) => nameFor(a).localeCompare(nameFor(b));
    const placed = new Set();
    const sections = GAME_GROUPS.map((grp) => {
      const games = playable.filter((g) => grp.games.includes(g.id)).sort(byName);
      games.forEach((g) => placed.add(g.id));
      return { ...grp, name: T.gameGroups[grp.id], games };
    });
    sections.push({ id: "more", ico: "🎮", color: "#888", name: T.gameGroups.more, games: playable.filter((g) => !placed.has(g.id)).sort(byName) });
    sections.filter((sec) => sec.games.length).forEach((sec) => {
      gridHead(sec.id, sec.ico, sec.name, sec.color, tut ? null : sec.games);
      sec.games.forEach((game) => addCard(game));
    });
    function addCard(game) {
      const b = document.createElement("button");
      b.className = "game-card";
      const ico = document.createElement("span");
      ico.className = "ico";
      ico.setAttribute("aria-hidden", "true");
      ico.textContent = game.icon || "🎮";
      const name = document.createElement("span");
      name.textContent = nameFor(game);
      b.append(ico, name);
      b.addEventListener("click", () => (tut ? watchTutorial(game) : showHowTo(game)));
      els.practiceGrid.appendChild(b);
    }
    // PICK A GAME: a Boss Battle section, one card per boss, straight into that boss's final battle.
    if (!tut && window.Boss) {
      gridHead("boss", "👑", T.bossSection.replace(/^👑\s*/, ""), "#c4161c");
      window.Boss.IDS.forEach((id) => {
        const B = window.Boss.BOSSES[id];
        const b = document.createElement("button");
        b.className = "game-card boss-card";
        b.style.setProperty("--bc", B.color);
        const ico = window.Boss.el(id, 64);
        ico.classList.add("mini");
        const name = document.createElement("span");
        name.textContent = B.name;
        b.append(ico, name);
        b.dataset.boss = id; // (js/wipe.js: this one opens a pop-up)
        b.addEventListener("click", () => { state.bossPick = id; askWatch("boss"); }); // (👀 Watch first? like PLAY: the stage games can show their tutorials)
        els.practiceGrid.appendChild(b);
      });
    }
    showScreen("practice");
  }

  // Play a game's tutorial right now (Tutorials menu, or 👀 WATCH on the How to play card),
  // then let the child carry on with it in Practice. ✕ goes back to the grid it came from.
  function watchTutorial(game) {
    C.unlock();
    state.practiceGame = game.id;
    state.forceDemo = game.id;
    startMode("practice");
  }

  function showHowTo(game) {
    clearRound();
    state.phase = "idle";
    state.practiceGame = game.id;
    const list = listsFor(game)[0];
    const howTo = howToFor(game, list) || { steps: [["👀", instructionFor(game, list).replace(/\n/g, " ")]] };
    els.howtoIcon.textContent = game.icon || "🎮";
    els.howtoName.textContent = nameFor(game);
    els.howtoSteps.innerHTML = "";
    (howTo.steps || []).forEach(([icon, text]) => {
      const li = document.createElement("li");
      const ico = document.createElement("span");
      ico.className = "ico";
      ico.setAttribute("aria-hidden", "true");
      ico.textContent = icon;
      const txt = document.createElement("span");
      txt.textContent = text;
      li.append(ico, txt);
      els.howtoSteps.appendChild(li);
    });
    const tips = howTo.tips || [];
    els.howtoTipsBox.hidden = !tips.length;
    els.howtoTips.innerHTML = "";
    tips.forEach((tip) => {
      const li = document.createElement("li");
      li.textContent = tip;
      els.howtoTips.appendChild(li);
    });
    els.howtoWatchBtn.hidden = !game.tutorial;
    renderDiff();
    showScreen("howto");
  }


  // ---------- Practice difficulty: three speeds from Challenge mode ----------
  function renderDiff() {
    els.diffRow.setAttribute("aria-label", T.diffLabel);
    els.diffRow.innerHTML = "";
    T.diff.forEach((d) => {
      const b = document.createElement("button");
      b.className = "diff-btn";
      b.setAttribute("aria-pressed", String(d.speed === state.practiceSpeed));
      b.innerHTML = `<span class="ico" aria-hidden="true">${d.icon}</span><span></span>`;
      b.lastChild.textContent = d.name;
      b.addEventListener("click", () => {
        C.unlock();
        state.practiceSpeed = d.speed;
        C.storage.set(PRACTICE_SPEED_KEY, d.speed);
        C.sfx.tone(440 + d.speed * 160, 0.08);
        renderDiff();
      });
      els.diffRow.appendChild(b);
    });
  }
  function quitPlay() {
    if (state.adv && window.Adventure) { clearRound(); window.Adventure.open(state.adv.island); return; } // 🗺️ back to the map
    if (isPractice() || state.mode.id === "group" || (isBoss() && state.boss.picked)) showPractice("practice"); else goTitle();
  }
  function practiceHelp() {
    const game = C.MICROGAMES.find((g) => g.id === state.practiceGame);
    if (game) showHowTo(game); else showPractice();
  }

  // Leaving the tab mid-round cancels that round (no penalty); it's replayed on return.
  document.addEventListener("visibilitychange", () => {
    if (state.screen !== "play") return;
    if (document.hidden) {
      if (state.phase === "transition" || state.phase === "playing" || state.phase === "demo") {
        state.boxItem = state.itemNow || (state.current && state.current.item) || state.boxItem; state.itemNow = null; // 🎁 (its item isn't lost)
        clearRound();
        if (state.round > state.results.length) {
          state.round--;
          if (state.mode.id === "group") state.played.delete(state.lastGame); // (▶️ PLAY ALL: that game still gets its turn)
        }
        state.phase = "paused";
      }
    } else if (state.phase === "paused") {
      C.unlock(); // iOS may have suspended audio
      state.phase = "transition";
      later(nextRound, 400);
    }
  });

  els.game.addEventListener("pointerdown", hideCoach, true); // the first touch clears the in-game hint
  // Any tap unlocks (or resumes) audio: iOS needs a real tap, and can suspend audio in the background.
  document.addEventListener("pointerdown", () => C.unlock(), { capture: true });
  els.funBtn.addEventListener("click", () => chooseContent("fun"));
  els.bossBtn.addEventListener("click", () => { if (window.Mascot && !window.Mascot.chosen()) return window.Mascot.openPicker({ onDone: () => { renderCharBtn(); els.bossBtn.click(); } }); clearRound(); window.Explore.open(); }); // 🏘️ EXPLORE replaced Boss Battle (js/explore.js) // the full run, with a random boss
  els.challengeBtn.addEventListener("click", () => chooseContent("challenge"));
  els.practiceBtn.addEventListener("click", () => chooseContent("practice"));
  els.versusBtn.addEventListener("click", () => chooseContent("versus")); // ⚔️ two players, side by side (js/versus.js)
  els.coopBtn.addEventListener("click", () => chooseContent("coop")); // 🤝 Team Up (js/versus.js)
  els.adventureBtn.addEventListener("click", () => chooseContent("adventure")); // 🗺️ the map (js/adventure.js)
  els.contentGoBtn.addEventListener("click", contentGo);
  els.watchYes.addEventListener("click", () => answerWatch(true));
  els.retryBtn.addEventListener("click", () => answerRetry(true));
  els.skipBtn.addEventListener("click", () => answerRetry(false));
  els.watchNo.addEventListener("click", () => answerWatch(false));
  els.contentBackBtn.addEventListener("click", goTitle);
  els.practiceBackBtn.addEventListener("click", () => (listParam || state.picker === "tutorial" ? goTitle() : chooseContent("practice")));
  els.tutorialsBtn.addEventListener("click", () => { C.unlock(); showPractice("tutorial"); });
  els.howtoWatchBtn.addEventListener("click", () => {
    const game = C.MICROGAMES.find((g) => g.id === state.practiceGame);
    if (game) watchTutorial(game);
  });
  els.howtoPlayBtn.addEventListener("click", () => startMode("practice"));
  els.howtoBackBtn.addEventListener("click", () => showPractice());
  els.helpBtn.addEventListener("click", practiceHelp);
  // ---------- Settings: music on/off and volume, listening games on/off ----------
  const musicBtn = $("#musicBtn"), musicVol = $("#musicVol"), listeningBtn = $("#listeningBtn"), rhymeBtn = $("#rhymeBtn"), spellBtn = $("#spellBtn");
  function renderSettings() {
    const musicOn = !(window.Music && Music.muted);
    musicBtn.setAttribute("aria-pressed", String(musicOn));
    musicBtn.textContent = musicOn ? T.on : T.off;
    musicVol.value = String(Math.round((window.Music ? Music.volume : 0.4) * 100));
    musicVol.disabled = !musicOn;
    listeningBtn.setAttribute("aria-pressed", String(state.listening));
    listeningBtn.textContent = state.listening ? T.on : T.off;
    [["rhyme", rhymeBtn], ["spell", spellBtn]].forEach(([k, b]) => { b.setAttribute("aria-pressed", String(skillOn(k))); b.textContent = skillOn(k) ? T.on : T.off; });
    if (window.Players) window.Players.renderManager(els.playersBox, renderCharBtn);
    const io = !window.Items || window.Items.on();
    els.itemsBtn.setAttribute("aria-pressed", String(io)); els.itemsBtn.textContent = io ? T.on : T.off;
    renderMyWordsSetting();
  }
  musicBtn.addEventListener("click", () => {
    C.unlock();
    if (window.Music) Music.setMuted(!Music.muted);
    C.sfx.tone(660, 0.08);
    renderSettings();
  });
  musicVol.addEventListener("input", () => { if (window.Music) Music.setVolume(Number(musicVol.value) / 100); });
  listeningBtn.addEventListener("click", () => {
    state.listening = !state.listening;
    C.storage.set(LISTENING_KEY, state.listening);
    C.sfx.tone(state.listening ? 660 : 440, 0.08);
    renderSettings();
  });
  [["rhyme", rhymeBtn], ["spell", spellBtn]].forEach(([k, b]) => b.addEventListener("click", () => {
    C.unlock();
    C.sfx.tone(flipSkill(k) ? 660 : 440, 0.08);
    renderSettings();
  }));
  els.settingsBtn.addEventListener("click", () => { renderSettings(); showScreen("settings"); });
  // 📊 TRACKING (js/tracking.js): each player's right/wrong per item, as a colour grid per content type
  els.trackingBtn.addEventListener("click", () => { if (window.Tracking) Tracking.render(els.trackingBox); showScreen("tracking"); });
  els.trackingBackBtn.addEventListener("click", () => showScreen("title"));
  // ---------- Characters (js/mascot.js) ----------
  // The title menu's 👤 button shows your character; tap it to choose another.
  function renderCharBtn() {
    if (!window.Mascot) return;
    // The title menu's player chip: who's playing (tap to switch). Only when there's more than one save.
    if (window.Players) {
      const p = window.Players.active();
      els.playerBtn.hidden = !p; // (always: it's also how a new player is added)
      if (p) {
        const fig = els.playerBtn.querySelector(".fig");
        fig.innerHTML = "";
        fig.appendChild(window.Mascot.el(34));
        els.playerBtn.querySelector(".nm").textContent = p.name;
      }
    }
    const mini = els.charBtn.querySelector(".char-mini");
    mini.innerHTML = "";
    mini.appendChild(window.Mascot.el(38));
    // ...and dashing past the logo, cheering, kicking up dust
    els.logoRunner.innerHTML = '<span class="dust d1"></span><span class="dust d2"></span><span class="dust d3"></span>';
    const run = window.Mascot.el(Math.round(Math.min(110, Math.max(64, innerWidth * 0.09))));
    window.Mascot.mood(run, "cheer");
    els.logoRunner.appendChild(run);
  }
  // ---------- The title screen: ENGLISH DASH! logo and floating letters (2026-12-08 brush-up) ----------
  (function buildTitle() {
    const COLS = ["#ff2e88", "#1e6bff", "#1fd65f", "#ff8a00", "#9c4dff", "#00c2d4"];
    [...T.titleMain].forEach((ch, i) => {
      const sp = document.createElement("span");
      sp.className = "lc";
      sp.textContent = ch;
      sp.style.setProperty("--i", i);
      sp.style.setProperty("--c", COLS[i % COLS.length]);
      els.logoMain.appendChild(sp);
    });
    // Big soft letters drifting up behind the menu (capitals and lowercase, a mix of colours)
    const LET = "AaBbCcDdEeFfGgHhKkMmPpSsTt";
    for (let i = 0; i < 16; i++) {
      const sp = document.createElement("span");
      sp.textContent = LET[Math.floor(Math.random() * LET.length)];
      sp.style.left = `${(i / 16) * 100 + Math.random() * 4}%`;
      sp.style.fontSize = `${3 + Math.random() * 4}rem`;
      sp.style.color = COLS[i % COLS.length];
      sp.style.animationDuration = `${14 + Math.random() * 12}s`;
      sp.style.animationDelay = `${-Math.random() * 26}s`;
      sp.style.setProperty("--r", `${Math.round(Math.random() * 60 - 30)}deg`);
      els.titleDeco.appendChild(sp);
    }
  })();
  // ---------- 🧸 FUN / 🔥 CHALLENGE play style (the teacher's idea; per player, asked on startup and in Settings) ----------
  function funStyle() { return state.style === "fun"; }
  function funRetry(token) {
    const c = state.current;
    if (c.retrying) return;
    c.retrying = true;
    if (window.Tracking && c.script) Tracking.record(c.list, c.script.answer, false); // 📊 a FUN-style wrong answer still counts as a miss
    const now = performance.now();
    const left = Math.max(FUN_RETRY_MIN_MS, c.timeLimit - elapsedOf(c, now));
    c.frozenAt = now; cancelAnimationFrame(state.timerRaf);   // the clock waits while the "nope" plays
    els.game.classList.add("locked");
    hideCoach();
    // Then a choice (the teacher's idea): 🔁 TRY AGAIN (the same game, with the time that was left) or ⏭️ SKIP on.
    later(() => {
      if (token !== state.token) return;
      state.retryAsk = { token, retry: () => {
        state.replay = { game: c.game, list: c.list, quick: true, timeLeft: left };
        state.itemNow = c.item; // (its item still works on the second try)
        endGame(); state.round--;
        later(nextRound, 300);
      }, skip: () => { c.skipped = true; report(token, false); } };
      els.askRetry.hidden = false;
      restartAnim(els.askRetry.querySelector(".ask-card"));
      C.say(T.spoken.askRetry);
    }, FUN_NOPE_MS);
  }
  function answerRetry(again) {
    const a = state.retryAsk;
    if (els.askRetry.hidden || !a) return;
    els.askRetry.hidden = true;
    state.retryAsk = null;
    if (a.token !== state.token) return;
    C.unlock();
    (again ? a.retry : a.skip)();
  }
  function loadStyle() {
    const s = C.storage.get(STYLE_KEY, null);
    state.style = s === "challenge" ? s : "fun"; // (a new player starts on FUN, recommended for younger players)
  }
  function setStyle(s) {
    state.style = s;
    C.storage.set(STYLE_KEY, s);
  }
  // 🧸 FUN / 🔥 CHALLENGE: a switch at the top of WHAT TO PLAY? (2026-12-08; it used to be a pop-up on every
  // startup and a Settings toggle). Saved per player. Tap either side to choose it.
  function renderStyleSwitch() {
    const chal = state.style === "challenge";
    els.styleSwitch.classList.toggle("chal", chal);
    els.swFun.setAttribute("aria-pressed", String(!chal));
    els.swChal.setAttribute("aria-pressed", String(chal));
    els.styleHint.textContent = chal ? T.styleChallengeNote : T.styleFunNote;
  }
  function pickStyle(s) {
    C.unlock();
    if (state.style === s) return;
    setStyle(s);
    C.sfx.tone(s === "fun" ? 660 : 880, 0.1, "triangle", 0.1);
    C.say(s === "fun" ? T.spoken.styleFun : T.spoken.styleChallenge);
    renderStyleSwitch();
  }
  els.swFun.addEventListener("click", () => pickStyle("fun"));
  els.swChal.addEventListener("click", () => pickStyle("challenge"));
  // 🎁 For the tray: the item working now; ❤️ Extra Heart lands on the HUD as the box opens.
  if (window.Items) window.Items.bind(els.itemBar, {
    now: () => state.itemNow || (state.current && state.current.item) || null,
    instant(id) { if (id === "heart" && state.mode && state.mode.lives) { state.lives = Math.min(state.lives + 1, maxLives()); renderHud(); } },
  });
  els.playerBtn.addEventListener("click", () => { C.unlock(); window.Players.openPicker({ onDone: playerReady }); });
  // After WHO'S PLAYING?: their character on the menu, and their FUN / CHALLENGE choice (the switch on WHAT TO PLAY?).
  // (A brand-new player picks a character the first time they choose a game mode: chooseContent. The teacher moved it
  // there: at startup it was one screen too many.)
  function playerReady() {
    renderCharBtn();
    loadStyle();
  }
  els.charBtn.addEventListener("click", () => { C.unlock(); window.Mascot.openPicker({ onDone: renderCharBtn }); });
  els.resetCharsBtn.addEventListener("click", () => { // Settings: start the characters over (unlocks and the choice)
    window.Mascot.reset();
    renderCharBtn();
    els.resetCharsBtn.textContent = T.resetCharsDone;
    later(() => { els.resetCharsBtn.textContent = T.resetChars; }, 1800);
  });
  els.backBtn.addEventListener("click", () => showScreen("title"));
  els.quitBtn.addEventListener("click", quitPlay);
  els.againBtn.addEventListener("click", () => (state.mode.id === "practice" ? startMode("practice") : askWatch(state.mode.id)));
  // (🗺️ Adventure: MAP goes back to the map instead)
  // (back to the island's own map; Adventure.open still goes to the world map after a boss is beaten, to sail on)
  els.menuBtn.addEventListener("click", () => { if (state.adv && window.Adventure) { clearRound(); window.Adventure.open(state.adv.island); } else if (state.mode.id === "group") showPractice("practice"); else goTitle(); });
  els.nextBtn.addEventListener("click", () => { if (state.adv && window.Adventure) { clearRound(); C.unlock(); window.Adventure.playNext(state.adv); } });


  // ---------- No accidental zooming ----------
  // iPad Safari ignores user-scalable=no, so block its pinch gestures, double-tap zoom and
  // two-finger zoom in code (touch-action: manipulation in the CSS covers the rest).
  ["gesturestart", "gesturechange", "gestureend"].forEach((t) => document.addEventListener(t, (e) => e.preventDefault(), { passive: false }));
  document.addEventListener("dblclick", (e) => e.preventDefault(), { passive: false });
  document.addEventListener("touchmove", (e) => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  let lastTouchEnd = 0;
  document.addEventListener("touchend", (e) => {
    const now = Date.now();
    if (now - lastTouchEnd < 300 && !e.target.closest("input, select, textarea")) e.preventDefault(); // a quick second tap: no zoom
    lastTouchEnd = now;
  }, { passive: false });
  // ---------- Boot: load the games listed in games/manifest.js ----------
  function ready() {
    els.loading.hidden = true;
    if (!C.MICROGAMES.length) {
      els.loading.textContent = T.noGames;
      els.loading.hidden = false;
      return;
    }
    els.funBtn.disabled = els.bossBtn.disabled = els.challengeBtn.disabled = els.practiceBtn.disabled = els.tutorialsBtn.disabled = els.versusBtn.disabled = els.adventureBtn.disabled = els.coopBtn.disabled = false;
    // WHO'S PLAYING? when the iPad has more than one save; a new player (or the very first run) picks a character.
    if (window.Players && window.Players.list().length > 1) window.Players.openPicker({ onDone: playerReady });
    else playerReady();
  }
  const files = window.GAME_FILES || [];
  let pending = files.length;
  if (!pending) ready();
  files.forEach((name) => {
    const s = document.createElement("script");
    s.src = `games/${name}.js`;
    s.async = false; // keep manifest order
    s.onload = s.onerror = (e) => {
      if (e.type === "error") console.error("load game:", s.src);
      if (--pending === 0) ready();
    };
    document.body.appendChild(s);
  });
  // For js/versus.js: what to play, and the screens.
  window.FrameAPI = {
    pendingMode: () => state.pendingMode, // (js/wipe.js)
    listsInPlay, allowed, inMix, prepItems, showScreen, setTheme, goTitle, renderCharBtn,
    // 🗺️ Adventure: play a level (3 of the island's games) or its boss (that boss's final battle).
    playLevel: (adv) => { state.adv = adv; state.bossPick = null; state.showdownPick = null; startMode("adventure"); },
    playBoss: (adv) => { state.adv = adv; state.bossPick = adv.boss; state.showdownPick = null; askWatch("boss"); }, // (👀 Watch first?, as in PICK A GAME)
    playShowdown: (adv) => { state.adv = adv; state.bossPick = null; state.showdownPick = adv.showdown; askWatch("boss"); },
    canSpeak: () => C.canSpeak && state.listening,
    hideAll: () => { document.body.classList.remove("on-title"); ["title", "settings", "content", "words", "practice", "howto", "play", "results"].forEach((n) => { els[n].hidden = true; }); state.screen = "versus"; updateScrollbar(); },
  };
  showScreen("title");
})();
