// Every piece of UI text the frame shows or says, keyed so a Japanese (`ja`)
// version can be added later. Microgames keep their own TEXT objects.
// Static markup gets its text from `data-text="key"` (and aria labels from `data-label="key"`).
window.TEXT = {
  title: "ENGLISH DASH!",               // (was ENGLISH BLITZ until 2026-12-08; the title screen builds its logo from titleTop / titleMain)
  titleTop: "ENGLISH",
  titleMain: "DASH!",
  // What to play? The FUN / CHALLENGE switch at the top, and the two columns of content
  styleSwitch: "Play style",
  contentLeft: "🔤 LETTERS & SOUNDS",
  contentRight: "📖 READING WORDS",
  fun: "QUICK\nPLAY",                   // (was FUN MODE: renamed when FUN became the easy play style; the code still says fun)
  challenge: "ENDLESS\nMODE",           // (was CHALLENGE MODE; the code still says challenge)
  boss: "BOSS\nBATTLE",
  explore: "EXPLORE",
  exploreDesc: "Six places to explore: towns, a farm, a lake, a city and a desert!",
  practice: "PICK A GAME",              // (Practice mode in the code)
  versus: "VERSUS",                    // ⚔️ two players side by side (js/versus.js)
  // One line under each title-menu button
  funDesc: "10 games, no pressure",
  challengeDesc: "4 lives. How far can you go?",
  versusDesc: "2 players, side by side!",
  itemsLabel: "Items",                  // 🎁 item boxes in Endless and Versus (Settings)
  coop: "TEAM UP",                       // 🤝 two players working together (js/versus.js)
  coopDesc: "2 players, work together!",
  bossDesc: "10 games, then beat a boss!",
  practiceDesc: "Play one game you like",
  tutorialsDesc: "Watch how each game works",
  tutorials: "TUTORIALS",
  trackingBtn: "TRACKING",               // 📊 js/tracking.js (for grown-ups: how each player is doing)
  tracking: {
    known: "got it", close: "getting there", weak: "struggling", fresh: "not seen",
    legend: [["known", "Got it! (over 80%, 3+ tries)"], ["close", "Getting there"], ["weak", "Struggling (under 50%)"], ["new", "Not seen yet"]],
    tapHint: "Tap a tile to see the numbers.",
    empty: "Nothing played yet with this one. Play some games and come back!",
    notSeen: (t) => `${t}: not seen yet`,
    detail: (t, ok, n, rok, rn, when) => `${t}: ${ok}/${n} right · last ${rn}: ${rok}/${rn} · ${when}`,
    justNow: "just now", minsAgo: (m) => `${m} min ago`, hoursAgo: (h) => (h === 1 ? "1 hour ago" : `${h} hours ago`), daysAgo: (d) => (d === 1 ? "yesterday" : `${d} days ago`),
  },
  // Characters (js/mascot.js): pick one the first time; change it from the title menu
  character: "CHARACTER",
  pickChar: "CHOOSE YOUR\nCHARACTER!",
  letsGo: "LET'S GO!",
  newChar: "NEW CHARACTER!",
  newCharSay: "New character!",
  yay: "YAY!",
  resetCharsLabel: "Characters",
  playersLabel: "Players",
  playersNote: "Up to 10 players. Each has their own characters, bosses and adventure map. Tap a name to change it; 🗑️ twice to delete.",
  resetChars: "RESET",
  resetCharsDone: "Characters reset!",
  pickTutorial: "Pick a game to watch!",
  pickGame: "Tap a game to play it!",
  bossSection: "👑 BOSS BATTLE",
  playAll: "PLAY ALL THESE!",            // PICK A GAME: beside each group's heading
  playAllLabel: (group) => `Play all these: ${group}`,
  // PICK A GAME / TUTORIALS groups (what you DO in the game)
  gameGroups: { shoot: "SHOOT & HIT", sports: "SPORTS", slice: "SLICE & CUT", trace: "TRACE LETTERS", write: "WRITE LETTERS", rub: "RUB & DIG", run: "RUN & FLY",
    hop: "HOP & EXPLORE", rhythm: "MUSIC & DANCE", build: "BUILD & FIX", food: "COOK & FEED", sneak: "SNEAK & CATCH", rhyme: "RHYMING", spell: "SPELLING", match: "MATCH & SORT", find: "FIND & REMEMBER", more: "MORE GAMES" },       // PICK A GAME: a section with one card per boss (its final battle)
  whatToPlay: "WHAT TO PLAY?",
  pickContent: "Tap to pick one or more!",
  // Content picker: one toggle per list type, in this order.
  content: {
    letter: { name: "ABC", sample: "A b C", label: "Letters" },
    phonics: { name: "PHONICS", sample: "a 🍎", label: "First sounds" },
    cvc: { name: "CVC", sample: "cat 🐱", label: "CVC words" },
    hfw: { name: "SIGHT", sample: "the", label: "Sight words" },
    sounds: { name: "SOUNDS", sample: "sh 🚢", label: "sh, ee, magic e" },
    vocab: { name: "VOCAB", sample: "dog 🐶", label: "Animals, home, school…" },
  },
  // ⭐ MY WORDS (Word of the Week, the teacher's idea): every target comes from the words you choose
  myWords: { name: "MY WORDS", sample: "⭐", label: "Only the words you choose" },
  myWordsOn: "Playing MY WORDS: the targets are only your words.",
  myWordsLabel: "My words",
  editWords: "CHOOSE WORDS",
  wordsTitle: "MY WORDS",
  wordsNote: "Tap to add or remove. Start with a few new ones, then add more week by week!",
  wordsCount: (n) => (n === 1 ? "1 chosen" : `${n} chosen`),
  wordsClear: "CLEAR ALL",
  wordsDone: "DONE",
  wordsNone: "Choose some words first!",
  wordsSections: { letter: "ABC + PHONICS (letters)", cvc: "CVC WORDS", hfw: "SIGHT WORDS", sounds: "SOUNDS (sh, ee, magic e…)", vocab: "VOCAB (picture words)" },
  wordsNoPic: "(no picture: used in word games only)",
  // Quick sets in the word chooser: one tap adds a whole group (the teacher asked for each of these).
  // A set picks words by `letters` (starting with), `vowel` (CVC words with that middle vowel) or `words` (any list).
  wordsSetGroups: [
    { head: "TRICKY SOUNDS (for Japanese learners)", sets: [
      { name: "L vs R", letters: ["L", "R"] }, { name: "B vs V", letters: ["B", "V"] }, { name: "F vs H", letters: ["F", "H"] }] },
    { head: "WORD GROUPS", sets: [
      { name: "🔢 Numbers", words: ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"] },
      { name: "🎨 Colours", words: ["red", "blue", "yellow", "green", "orange", "pink", "purple", "brown", "black", "white", "grey", "gold", "silver"] },
      { name: "🏃 Action words", words: ["go", "come", "see", "look", "play", "run", "jump", "eat", "make", "help", "ride", "walk", "sing", "sleep",
        "draw", "drink", "wash", "find", "take", "give", "think", "say", "laugh", "fly", "call", "tell", "work", "want", "like", "sit", "hop", "dig", "hug"] },
      { name: "🏠 Things", words: ["day", "school", "house", "water", "friend"] },
      { name: "🙋 Pronouns", words: ["he", "she", "we", "me", "you", "they", "them", "her", "his", "my", "your", "our", "it"] },
      { name: "✨ Describing words", words: ["good", "new", "old", "little", "funny", "pretty", "small", "fast", "cold", "long", "big", "hot", "sad", "mad", "wet", "fat"] },
      { name: "❓ Question words", words: ["what", "when", "where", "who", "why", "how", "which"] },
      { name: "📍 Position words", words: ["in", "on", "up", "down", "under", "over", "into", "out", "off", "around", "here", "there"] }] },
    { head: "CVC BY VOWEL", sets: [
      { name: "_a_", vowel: "a" }, { name: "_e_", vowel: "e" }, { name: "_i_", vowel: "i" }, { name: "_o_", vowel: "o" }, { name: "_u_", vowel: "u" }] },
  ],

  // 🧸 / 🔥 How do you want to play? (on startup and in Settings; saved per player): FUN = toddler-friendly
  // (lots of time, a wrong answer just tries again), CHALLENGE = the full game.
  askStyle: "HOW DO YOU\nWANT TO PLAY?",
  styleFun: "FUN",
  styleFunNote: "Lots of time, and no wrong answers: just try again! Recommended for younger players.",
  styleChallenge: "CHALLENGE",
  styleChallengeNote: "Beat the clock! Wrong answers count.",
  styleLabel: "Play style",
  styleNote: "FUN: about 3 times longer for each game, and a wrong answer just starts the game again (only running out of time loses). Recommended for younger players. CHALLENGE: the normal game. Saved for each player.",
  retryBtn: "TRY AGAIN",   // FUN style: after a wrong answer, try the same game again...
  skipBtn: "SKIP",          // ...or skip on to the next one (the teacher's idea)
  skipped: "SKIP!",
  retryTitle: "OOPS!",      // the TRY AGAIN / SKIP pop-up's heading
  oneMore: "TRY\nAGAIN!",   // FUN style: after a wrong answer, before the same game starts again
  // 👀 Watch first? pop-up after PLAY in Fun and Challenge.
  askWatch: "WATCH\nFIRST?",
  watchYes: "WATCH FIRST",
  watchNo: "JUST PLAY",
  watch: "WATCH!",                    // banner before a game's tutorial
  watchPill: "👀 TUTORIAL 👀",         // fills the top bar while the game plays itself
  yourTurn: "YOUR\nTURN!",             // banner after it
  skipDemo: "⏭ SKIP",                  // the small hold-to-skip button in the corner during a tutorial
  skipDemoHold: "HOLD ⏭",              // what it says after a quick tap (it needs a hold)
  howToPlay: "HOW TO PLAY",
  tips: "Tips",
  play: "PLAY",
  helpLabel: "How to play",
  practiceScore: (won, played) => `✅ ${won} / ${played}`,
  practiceScoreLabel: (won, played) => `${won} cleared out of ${played}`,
  // Practice difficulty (speeds from Challenge mode: it starts at 1× and tops out at 2.5×)
  diffLabel: "How fast?",
  diff: [
    { icon: "🐢", name: "EASY", speed: 1 },
    { icon: "🐇", name: "MEDIUM", speed: 1.75 },
    { icon: "🚀", name: "HARD", speed: 2.5 },
  ],
  settings: "SETTINGS",
  musicLabel: "Music",
  musicVolLabel: "Music volume",
  listeningLabel: "Listening games",
  listeningNote: "Off: games where you only hear the answer (Treasure Dig, Penalty Kick, Monster Boxing, Baseball Bash, Polly's Crackers, Doorbell Dash, Light Up the Night) are left out, and the other games show the answer instead of only saying it. Good for a noisy room or no speakers.",
  rhymeLabel: "Rhyming games",
  spellLabel: "Spelling games",
  skillNote: "Whether these come up in the game mix. They start OFF in 🧸 FUN and ON in 🔥 CHALLENGE. You can always play them from PICK A GAME.",
  on: "ON",
  off: "OFF",
  back: "BACK",
  loading: "Loading…",
  noGames: "No games found 😢",
  quit: "Back to menu",

  round: (n) => `ROUND\n${n}`,
  roundPill: (n) => `🏁 ${n}`,
  // Endless mode: the banner between games counts points instead of rounds (the teacher: rounds counted the misses too)
  points: (n) => {
    const W = ["ZERO", "ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT", "NINE", "TEN", "ELEVEN", "TWELVE", "THIRTEEN", "FOURTEEN",
      "FIFTEEN", "SIXTEEN", "SEVENTEEN", "EIGHTEEN", "NINETEEN", "TWENTY"];
    return `${W[n] || n}\n${n === 1 ? "POINT" : "POINTS"}!`;
  },
  tryAgain: "TRY\nAGAIN!",
  getReady: "GET\nREADY!",
  pointsPill: (n) => `⭐ ${n}`,
  speedUp: "SPEED\nUP!",
  finish: "FINISH!",
  gameOver: "GAME\nOVER!",
  correct: "YES!",
  wrong: "NOPE!",
  timeout: "TOO\nSLOW!",
  livesLabel: (n) => `${n} lives left`,
  progressLabel: (n, total) => `Game ${n} of ${total}`,
  // Shown under each game's instruction so kids know whether to tap or drag.
  input: { tap: "TAP!", drag: "DRAG!", slice: "SLICE!" },
  inputIcon: "👆",

  again: "PLAY AGAIN",
  menu: "MENU",
  funTitle: { 1: "GOOD\nTRY!", 2: "GREAT!", 3: "AMAZING!" },
  // 🗺️ Adventure
  map: "MAP",
  next: "NEXT LEVEL",
  advRetry: "TRY\nAGAIN!",
  adventure: "ADVENTURE",
  adventureDesc: "Explore the islands, beat the bosses!",
  challengeTitle: "WELL\nDONE!",
  newRecord: "NEW HIGH SCORE!",
  starsLabel: (n) => `${n} of 3 stars`,
  stats: { cleared: "Cleared", accuracy: "Accuracy", speed: "Speed", best: "Best", levels: "Levels", showdown: "Showdown", bosses: "Bosses beaten" },
  // Boss Battle (js/boss.js has the bosses' own lines)
  bossWin: "BOSS\nBEATEN!",
  bossLose: "THE BOSS\nWINS!",
  bossResWin: (name) => `YOU BEAT\n${name}!`,
  bossResLose: "SO\nCLOSE!",
  bossWinsStamp: "BOSS\nWINS!",
  bossShowdownLabel: (you, them) => `You ${you}, boss ${them}`,
  bossBattleLabel: (hearts, hp) => `${hearts} hearts left, boss has ${hp} left`,
  bossYou: "YOU",                       // on your hearts in the final battle's top bar

  spoken: {
    ready: "Let's go!",
    watch: "Watch me!",
    yourTurn: "Your turn!",
    askWatch: "Do you want to watch first?",
    askRetry: "Try again, or skip?",
    askStyle: "How do you want to play? Fun, or challenge?",
    styleFun: "Fun!", styleChallenge: "Challenge!",   // the FUN / CHALLENGE switch on WHAT TO PLAY?
    cheer: "Hooray!",            // the victory cheer at the end of every run
    stars: { 1: "Good try!", 2: "Great job!", 3: "Amazing!" },
    advRetry: "So close! Try again!",
    done: "Well done!",
    record: "New high score!", // not "new record": TTS stresses "record" like the verb
    bossWin: "You beat the boss! Amazing!",
    bossLose: "So close! Try again!",
  },
};
