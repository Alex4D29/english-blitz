// Background music: an MP3 from music/ when there is one (see music/README.txt), otherwise chiptune made in code with Web Audio: a hand-written menu theme,
// and a loop for every game, generated from a style that suits it (sporty, sneaky, spooky, pirate,
// chill, march, bouncy) plus its own key, tempo and melody worked out from its id. So every game sounds
// different, and the same game always sounds the same.
//
// It's kept quiet (the listening games need the voice to be heard): its own volume and mute (Settings,
// saved in localStorage), and it ducks to a quarter while the voice is speaking.
//
// Music.play("menu" | gameId | null), Music.setVolume(0..1), Music.setMuted(bool), Music.volume, Music.muted.
//
// During a run (2026-12-11, your call): ONE track plays all the way through, without stopping between games:
// "island-<id>" on an Adventure island, "boss-<id>" in a boss fight, "streak" in Quick Play / Endless / Versus
// (frame.js `runTrack`; PICK A GAME practice still plays the game's own loop). The jingle between rounds plays
// over it with the loop dipped (`JINGLE_DIP`), and Music.setRate(r) speeds the loop up a little at each SPEED UP.
(function () {
  "use strict";
  const C = window.Core;
  const VOL_KEY = "wwe.music.vol", MUTE_KEY = "wwe.music.muted";
  const MAX_GAIN = 0.16;          // the loudest the music can be (volume 100%), far under the sound effects
  const DUCK = 0.25;              // while the voice speaks
  const JINGLE_DIP = 0.3;         // the loop's level under the "get ready" jingle between rounds
  const JINGLE_MS = 1300;
  const LOOKAHEAD = 0.15;         // seconds of notes scheduled ahead

  let volume = Number(C.storage.get(VOL_KEY, 0.4));
  if (!(volume >= 0 && volume <= 1)) volume = 0.4;
  let muted = C.storage.get(MUTE_KEY, false) === true;

  // ---------- Small helpers ----------
  const midiHz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  function hash(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { // mulberry32
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const SCALES = {
    major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10],
    majPent: [0, 2, 4, 7, 9], minPent: [0, 3, 5, 7, 10], mixo: [0, 2, 4, 5, 7, 9, 10],
  };
  // A pattern string per bar of 16 steps: x = hit, . = rest.
  const pat = (s) => s.replace(/\s/g, "").split("").map((c) => c !== ".");

  // ---------- Styles ----------
  // prog: scale degrees (0-based) of each bar's chord. lead: which 16th steps play a melody note
  // (per bar, cycled). bass: steps the bass plays (root, with the 5th on "f"). drums: kick/snare/hat.
  const STYLES = {
    bouncy: { bpm: 132, scale: "major", prog: [0, 4, 5, 3], lead: ["x.x.x..xx.x.x...", "x.x.x.x.x..xx..."], bass: "x...x.f.x...x.f.",
      kick: "x.......x.......", snare: "....x.......x...", hat: "..x...x...x...x.", leadWave: "square", arp: true },
    sporty: { bpm: 150, scale: "mixo", prog: [0, 3, 4, 3], lead: ["x.xxx.x.x.xxx...", "xx..x.x.xx..x.x."], bass: "x.x.x.x.x.x.x.x.",
      kick: "x...x...x...x...", snare: "....x.......x.x.", hat: "x.x.x.x.x.x.x.x.", leadWave: "square", arp: false },
    sneaky: { bpm: 118, scale: "minPent", prog: [0, 5, 6, 0], lead: ["x..x..x...x..x..", "x.x...x..x.x...."], bass: "x..x..x.x..x..x.",
      kick: "x.....x...x.....", snare: "....x.......x...", hat: ".x.x.x.x.x.x.x.x", leadWave: "square", arp: false, stacc: true },
    spooky: { bpm: 96, scale: "minor", prog: [0, 3, 4, 0], lead: ["x.....x...x.....", "x...x.....x..x.."], bass: "x.......x.......",
      kick: "x.......x.......", snare: "............x...", hat: "..x...x...x...x.", leadWave: "triangle", arp: true },
    pirate: { bpm: 140, scale: "minor", prog: [0, 6, 5, 6], lead: ["x..x..x.x..x..x.", "x..x..xxx..x...."], bass: "x..x..x.x..x..x.",
      kick: "x.....x.x.....x.", snare: "...x.....x....x.", hat: "x.xx.xx.xx.xx.x.", leadWave: "square", arp: false },
    chill: { bpm: 108, scale: "majPent", prog: [0, 2, 3, 4], lead: ["x...x.x...x.....", "x.x...x...x.x..."], bass: "x.......x...x...",
      kick: "x.......x.......", snare: "....x.......x...", hat: "..x...x...x...x.", leadWave: "triangle", arp: true },
    march: { bpm: 126, scale: "major", prog: [0, 3, 0, 4], lead: ["x...x...x.x.x...", "x.x.x...x...x..."], bass: "x...f...x...f...",
      kick: "x...x...x...x...", snare: "..x...x...x...x.", hat: "x.x.x.x.x.x.x.x.", leadWave: "square", arp: false },
  };
  const GAME_STYLE = {
    "balloon-pop": "bouncy", "wire-cut": "sneaky", "feed-me": "bouncy", "train-builder": "march", "trace-monster": "spooky",
    "whack-a-mole": "sporty", "find-my-baby": "chill", "shuriken-toss": "sneaky", "claw-catch": "bouncy", "fishing": "chill",
    "egg-shuffle": "sneaky", "clean-room": "chill", "samurai-slice": "sneaky", "ghost-hunt": "spooky", "puzzle-reveal": "chill",
    "stop-sneeze": "bouncy", "spot-imposter": "sneaky", "window-wiper": "chill", "sack-man": "spooky", "pachinko": "bouncy",
    "mouse-trap": "sneaky", "froggy-hop": "bouncy", "monkey-swing": "pirate", "snowman": "chill", "track-switch": "march",
    "bunny-burrow": "bouncy", "pizza-chef": "march", "treasure-dig": "pirate", "hoop-shot": "sporty", "penalty-kick": "sporty",
    "monster-boxing": "sporty", "archery": "march", "monster-golf": "chill", "strength-test": "sporty", "maze-run": "sneaky", "dance-off": "bouncy", "shield-breaker": "march", "bongo-bash": "bouncy",
    "boss-banana": "pirate", "boss-baby": "spooky", "boss-robot": "march", "boss-gorilla": "sporty", "boss-kitty": "bouncy", "boss-octopus": "pirate", "boss-alien": "spooky", "boss-snowman": "chill", "boss-crab": "bouncy", "boss-walrus": "sporty", "yarn-chase": "sneaky", "tickle-tummy": "bouncy", "fossil-dig": "chill", "robot-repair": "march", "burger-stack": "bouncy", "rocket-fix": "march", "bridge-builder": "chill", "cookie-cutter": "bouncy", "chicken-banana": "bouncy", "six-seven-seesaw": "bouncy", "tug-of-war": "sporty", "lake-leap": "chill", "baseball-bash": "sporty", "chicken-choir": "bouncy", "polly-crackers": "pirate",
    "snake-charmer": "sneaky", "word-doctor": "bouncy", "jam-toast": "bouncy", "ant-trail": "march", "abracadabra": "sneaky", "spell-book": "spooky", "robot-wakeup": "march", "crop-circles": "spooky", "wave-goodbye": "chill", "three-legged": "sporty", "tattoo-shop": "sneaky", "waggy-tail": "bouncy", "silly-soup": "spooky", "smelly-teeth": "bouncy", "balloon-hair": "bouncy", "mole-rescue": "sneaky", "carrot-tug": "bouncy", "karate-chop": "sneaky", "timber": "chill", "snip-string": "bouncy", "piano-cat": "chill", "dj-sloth": "bouncy", "musical-chairs": "chill", "monster-band": "chill", "rhyme-bubbles": "chill", "splash-slides": "bouncy", "letter-swap": "sneaky", "spelling-sheep": "bouncy", "ketchup-splat": "bouncy", "muddy-pups": "bouncy", "sausage-chop": "sneaky", "pie-fight": "march", "genie-lamp": "sneaky", "school-photo": "bouncy", "rhyme-smoothie": "bouncy", "duck-shoot": "march", "hungry-frog": "chill", "dino-twins": "sneaky", "wrecking-ball": "march", "sushi-train": "bouncy", "sumo-smash": "march", "fire-rescue": "march", "vacuum-monster": "bouncy", "roll-over": "chill", "toilet-paper": "bouncy", "star-path": "chill", "rhyme-rap": "bouncy", "count-aboard": "pirate", "smelly-socks": "bouncy", "bubblegum-blow": "chill", "conga-line": "bouncy", "doorbell-dash": "march", "light-up-night": "chill", "shadow-puppets": "sneaky", "bowling": "sporty", "tennis-rally": "sporty", "surfs-up": "sporty", "seagull-snatch": "bouncy", "ice-cream-tower": "bouncy", "ice-fishing": "chill", "igloo-builder": "chill", "snowball-fight": "chill", "belly-flop": "sporty", "dangerous-dentist": "spooky",
    "scratch-sniff": "chill", "shopping-sweep": "sneaky", "spider-swing": "sneaky", "chicken-flap": "bouncy", "dolphin-dive": "chill", "cowboy-shoot": "bouncy", "spaghetti-slurp": "bouncy", "plug-it-in": "march", "flying-kites": "chill", "post-office": "march", "space-blitz": "march", "beam-knight": "march", "sneaky-thief": "sneaky", "lunch-lady": "bouncy", "recycling-robot": "march", "skateboard-dash": "sporty", "ninja-rooftops": "sneaky", "penguin-slide": "chill", "magic-hats": "sneaky", "peekaboo-park": "bouncy", "alien-twins": "spooky", "glove-hunt": "chill", "ice-sculptor": "chill", "gem-miner": "pirate", "cartoon-saw": "sneaky", "laser-rescue": "march", "pumpkin-carver": "spooky", "yeti-haircut": "bouncy", "sleeping-giant": "sneaky", "choo-choo-letters": "march", "firework-fuse": "chill", "cake-squirt": "bouncy", "monster-maker": "spooky", "puzzle-runes": "spooky", "police-sketch": "sneaky", "lower-case-lovers": "chill", "captain-capital": "march", "party-cake": "bouncy", "egg-catcher": "bouncy", "snake-snack": "sneaky",
    // Run tracks: one loop for a whole streak (see the top). Sunny Sands has a hand-written tune (CUSTOM).
    streak: "bouncy", "island-jungle": "pirate", "island-ninja": "sneaky", "island-funfair": "march", "island-nursery": "bouncy",
    "island-cottage": "chill", "island-sea": "pirate", "island-space": "spooky", "island-frosty": "chill", "island-stadium": "sporty",
  };

  // ---------- The menu theme (hand-written) ----------
  // 8th notes per bar ("-" holds the last note, "." rests), C major, I–vi–IV–V.
  const MENU = {
    bpm: 126,
    lead: ["E5 G5 C6 - B5 G5 A5 G5", "E5 - C5 E5 A5 - G5 E5", "F5 A5 C6 A5 G5 - E5 C5", "D5 E5 F5 G5 B5 - G5 ."],
    bass: [36, 45, 41, 43], // C, A, F, G
    style: "bouncy",
  };
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const noteMidi = (n) => { const m = /^([A-G])(#?)(\d)$/.exec(n); return m ? 12 * (Number(m[3]) + 1) + NOTE[m[1]] + (m[2] ? 1 : 0) : null; };

  // A song: { stepDur, length (steps), events: per step [{ ch, midi, len (steps) }] }.
  function buildMenu() {
    const st = STYLES[MENU.style], steps = 64, ev = [...Array(steps)].map(() => []);
    MENU.lead.forEach((bar, b) => {
      const toks = bar.split(/\s+/);
      toks.forEach((t, i) => {
        if (t === "-" || t === ".") return;
        let len = 2; for (let j = i + 1; j < toks.length && toks[j] === "-"; j++) len += 2;
        ev[b * 16 + i * 2].push({ ch: "lead", midi: noteMidi(t), len });
      });
      for (let s = 0; s < 16; s++) {
        const root = MENU.bass[b];
        if (pat(st.bass)[s]) ev[b * 16 + s].push({ ch: "bass", midi: st.bass[s] === "f" ? root + 7 : root, len: 1 });
        if (s % 2 === 0) ev[b * 16 + s].push({ ch: "arp", midi: root + 24 + [0, 4, 7, 12][(s / 2) % 4] + (b === 1 ? -1 : 0), len: 1 });
      }
    });
    drums(st, ev);
    return { stepDur: 60 / MENU.bpm / 4, length: steps, events: ev, wave: st.leadWave };
  }

  // A game's loop: its style, plus a key, tempo and melody from its id.
  function buildGame(id) {
    const r = rng(hash(id));
    const st = STYLES[GAME_STYLE[id]] || STYLES[Object.keys(STYLES)[hash(id) % Object.keys(STYLES).length]];
    const scale = SCALES[st.scale];
    const root = [57, 58, 60, 62, 63, 65][Math.floor(r() * 6)];       // A3..F4
    const bpm = st.bpm + Math.round((r() - 0.5) * 12);
    const steps = 64, ev = [...Array(steps)].map(() => []);
    const deg = (d) => { const o = Math.floor(d / scale.length); return root + 12 * o + scale[((d % scale.length) + scale.length) % scale.length]; };
    // Melody: a random walk over the scale that leans on each bar's chord tones, ending on the root.
    let cur = 7 + Math.floor(r() * 3);
    for (let b = 0; b < 4; b++) {
      const chord = st.prog[b], rhythm = pat(st.lead[(b + Math.floor(r() * 2)) % st.lead.length]);
      for (let s = 0; s < 16; s++) {
        if (!rhythm[s]) continue;
        const strong = s % 4 === 0;
        if (strong && r() < 0.6) {
          const tones = [chord, chord + 2, chord + 4].map((d) => d + 7);
          cur = tones.reduce((a, t) => (Math.abs(t - cur) < Math.abs(a - cur) ? t : a), tones[0]);
        } else cur += [-2, -1, -1, 1, 1, 2, 0][Math.floor(r() * 7)];
        cur = Math.max(4, Math.min(13, cur));
        let len = 1; while (s + len < 16 && !rhythm[s + len] && len < 4) len++;
        if (st.stacc) len = 1;
        const last = b === 3 && s >= 12;
        ev[b * 16 + s].push({ ch: "lead", midi: deg(last ? 7 : cur), len });
      }
      for (let s = 0; s < 16; s++) {
        const p = st.bass[s];
        if (p !== ".") ev[b * 16 + s].push({ ch: "bass", midi: deg(chord) - 24 + (p === "f" ? 7 : 0), len: 1 });
        if (st.arp && s % 2 === 0) ev[b * 16 + s].push({ ch: "arp", midi: deg(chord + [0, 2, 4, 7][(s / 2) % 4]) + 12, len: 1 });
      }
    }
    drums(st, ev);
    return { stepDur: 60 / bpm / 4, length: steps, events: ev, wave: st.leadWave };
  }
  function drums(st, ev) {
    const k = pat(st.kick), sn = pat(st.snare), h = pat(st.hat);
    for (let s = 0; s < ev.length; s++) {
      const i = s % 16;
      if (k[i]) ev[s].push({ ch: "kick" });
      if (sn[i]) ev[s].push({ ch: "snare" });
      if (h[i]) ev[s].push({ ch: "hat" });
    }
  }

  // ---------- Dragon Quest battle theme (hand-written; "dragon-quest" game) ----------
  // A rousing 2-bar trumpet fanfare intro (the dragon lands during it), then an 8-bar A minor loop: a galloping
  // bass, driving drums and a heroic lead. `loopFrom` keeps the intro from playing again.
  const QUEST_BPM = 148, QUEST_INTRO = 32;
  function buildQuest() {
    const n = (s) => noteMidi(s);
    const ev = [...Array(QUEST_INTRO + 128)].map(() => []);
    const add = (s, e) => ev[s].push(e);
    // ---- intro: ta-ta-TAAA, answer, then a rising run into the downbeat
    [[0, "E5", 2], [2, "E5", 2], [4, "A5", 6], [10, "G5", 2], [12, "E5", 2], [14, "C5", 2],
      [16, "F5", 2], [18, "F5", 2], [20, "A5", 4], [24, "G5", 2], [26, "B5", 2], [28, "D6", 4]].forEach(([s, note, len]) => {
      add(s, { ch: "lead", midi: n(note), len });
      add(s, { ch: "lead", midi: n(note) - 7, len });
    });
    for (let s = 0; s < 32; s += 2) add(s, { ch: "bass", midi: s < 16 ? 45 : s < 24 ? 41 : 43, len: 1 });
    for (let s = 0; s < 32; s += 4) add(s, { ch: "kick" });
    add(0, { ch: "crash" });
    for (let s = 24; s < 32; s++) add(s, { ch: "snare" }); // the roll
    // ---- loop
    const LEAD = [
      "A5 - E5 A5 C6 - B5 A5", "A5 - F5 A5 C6 - A5 F5", "G5 - D5 G5 B5 - A5 G5", "A5 G5 E5 C5 B4 - E5 .",
      "C6 - A5 - F5 A5 C6 -", "D6 - B5 - G5 B5 D6 -", "E6 - C6 A5 C6 - E6 -", "D6 C6 B5 A5 G5 - E5 .",
    ];
    const ROOT = [45, 41, 43, 45, 41, 43, 45, 40];
    const CHORD = [[0, 3, 7], [0, 4, 7], [0, 4, 7], [0, 3, 7], [0, 4, 7], [0, 4, 7], [0, 3, 7], [0, 7, 12]];
    const GALLOP = [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15];
    for (let b = 0; b < 8; b++) {
      const base = QUEST_INTRO + b * 16;
      const toks = LEAD[b].split(/\s+/);
      toks.forEach((t, i) => {
        if (t === "-" || t === ".") return;
        let len = 2; for (let j = i + 1; j < toks.length && toks[j] === "-"; j++) len += 2;
        add(base + i * 2, { ch: "lead", midi: n(t), len });
      });
      GALLOP.forEach((s) => add(base + s, { ch: "bass", midi: ROOT[b] + (s === 7 || s === 15 ? 12 : 0), len: 1 }));
      for (let s = 0; s < 16; s += 2) add(base + s, { ch: "arp", midi: ROOT[b] + 24 + CHORD[b][(s / 2) % 3], len: 1 });
      [0, 6, 8, 14].forEach((s) => add(base + s, { ch: "kick" }));
      [4, 12].forEach((s) => add(base + s, { ch: "snare" }));
      if (b === 3 || b === 7) [13, 14, 15].forEach((s) => add(base + s, { ch: "snare" })); // fills
      for (let s = 0; s < 16; s += 2) add(base + s, { ch: "hat" });
      if (b === 0 || b === 4) add(base, { ch: "crash" });
    }
    return { stepDur: 60 / QUEST_BPM / 4, length: ev.length, events: ev, wave: "square", loopFrom: QUEST_INTRO };
  }
  // ---------- Explore: one hand-written tune per place (2026-12-01: the teacher asked for their own music) ----------
  // spec: { bpm, wave, lead: [8 eighth-note tokens per bar], bass: [root midi per bar], bassPat, arp: [[chord semitones]…] | null,
  // kick/snare/hat patterns }. 8 bars, then it loops.
  function buildHand(sp) {
    const steps = sp.lead.length * 16, ev = [...Array(steps)].map(() => []);
    sp.lead.forEach((bar, b) => {
      const toks = bar.split(/\s+/);
      toks.forEach((t, i) => {
        if (t === "-" || t === ".") return;
        let len = 2; for (let j = i + 1; j < toks.length && toks[j] === "-"; j++) len += 2;
        ev[b * 16 + i * 2].push({ ch: "lead", midi: noteMidi(t), len });
      });
      const root = sp.bass[b], bp = sp.bassPat;
      for (let s = 0; s < 16; s++) {
        if (bp[s] === "x") ev[b * 16 + s].push({ ch: "bass", midi: root, len: 1 });
        else if (bp[s] === "f") ev[b * 16 + s].push({ ch: "bass", midi: root + 7, len: 1 });
        if (sp.arp && s % 2 === 0) { const ch = sp.arp[b]; ev[b * 16 + s].push({ ch: "arp", midi: root + 24 + ch[(s / 2) % ch.length], len: 1 }); }
      }
    });
    drums({ kick: sp.kick, snare: sp.snare, hat: sp.hat }, ev);
    return { stepDur: 60 / sp.bpm / 4, length: steps, events: ev, wave: sp.wave };
  }
  const MAJ = [0, 4, 7, 12], MIN = [0, 3, 7, 12];
  // 🏘️ ABC Town: a bright, strolling major tune (C–F–G–C, A minor)
  const TUNE_ABC = { bpm: 114, wave: "square", bassPat: "x...x...x...x...", arp: [MAJ, MAJ, MAJ, MAJ, MIN, MAJ, MAJ, MAJ], bass: [36, 41, 43, 36, 45, 41, 43, 36],
    lead: ["E5 - G5 E5 C5 E5 G5 -", "A5 - F5 A5 C6 A5 F5 -", "G5 - B5 G5 D5 G5 B5 -", "C6 B5 A5 G5 E5 - C5 -",
      "A5 - C6 A5 E5 A5 C6 -", "F5 A5 C6 A5 F5 - A5 -", "G5 B5 D6 B5 G5 - F5 D5", "C6 - G5 - E5 - C5 -"],
    kick: "x.......x.......", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.x." };
  // 🏞️ 3 Letter Lake: slow and watery, a soft triangle melody over rippling arpeggios (F–Dm–B♭–C)
  const TUNE_LAKE = { bpm: 88, wave: "triangle", bassPat: "x.......x.......", arp: [MAJ, MIN, MAJ, MAJ, MAJ, MIN, MAJ, MAJ], bass: [41, 38, 46, 36, 41, 38, 46, 36],
    lead: ["A5 - C6 - A5 G5 F5 -", "D5 - F5 A5 G5 - F5 D5", "D6 - C6 - A5 - F5 -", "G5 - A5 G5 E5 - C5 .",
      "A5 - C6 D6 C6 - A5 -", "F5 A5 D6 - C6 A5 F5 -", "D6 - F6 - D6 C6 A5 -", "G5 - E5 - D5 - C5 -"],
    kick: "x.......x.......", snare: "................", hat: "..x.......x....." };
  // 🏡 Vocabulary Village: a jolly oom-pah polka in G
  const TUNE_VILLAGE = { bpm: 136, wave: "square", bassPat: "x.f.x.f.x.f.x.f.", arp: null, bass: [43, 48, 50, 43, 43, 48, 50, 43],
    lead: ["B5 D6 B5 G5 B5 - D6 -", "C6 E6 C6 G5 C6 - E6 -", "A5 - F#5 A5 D6 - A5 F#5", "B5 G5 D5 G5 B5 - G5 .",
      "D6 - B5 D6 G6 - D6 B5", "E6 - C6 E6 G6 - E6 C6", "D6 C6 B5 A5 F#5 - A5 .", "G6 - D6 - B5 - G5 -"],
    kick: "x...x...x...x...", snare: "..x...x...x...x.", hat: "x.x.x.x.x.x.x.x." };
  // 🏜️ Sound Sands: a camel-trot desert tune (D with a flat 2nd and a sharp 3rd: D–E♭–Gm–D, then C), a 3+3+2 bass
  const TUNE_SANDS = { bpm: 104, wave: "square", bassPat: "x..x..x.x..x..x.", arp: [MAJ, MAJ, MIN, MAJ, MAJ, MAJ, MAJ, MAJ], bass: [38, 39, 43, 38, 38, 39, 36, 38],
    lead: ["D5 D#5 F#5 - G5 F#5 D#5 D5", "D#5 - G5 A#5 A5 - G5 -", "G5 A#5 D6 - C6 A#5 A5 G5", "F#5 - A5 G5 F#5 D#5 D5 -",
      "A5 - A#5 A5 G5 A5 F#5 -", "G5 F#5 D#5 - F#5 G5 A5 -", "G5 - E5 G5 C6 A#5 A5 G5", "F#5 G5 F#5 D#5 D5 - - ."],
    kick: "x.....x.x.....x.", snare: "....x.......x...", hat: "..x...x...x...x." };
  // 🏙️ Sight City: a bouncy city groove in F (a syncopated bass, busy hats)
  const TUNE_CITY = { bpm: 118, wave: "square", bassPat: "x..xx.x.x..xx.x.", arp: null, bass: [41, 41, 46, 46, 43, 48, 41, 48],
    lead: ["A5 - C6 A5 - F5 G5 A5", "A5 - C6 D6 - C6 A5 -", "D6 - D6 C6 A#5 - A5 G5", "A5 - - F5 G5 - A5 -",
      "C6 - C6 A5 C6 D6 F6 -", "D6 - C6 A#5 A5 - G5 -", "G5 A5 A#5 - D6 C6 A#5 G5", "F5 - A5 C6 F6 - - ."],
    kick: "x..x..x.x..x..x.", snare: "....x.......x...", hat: "x.xxx.xxx.xxx.x." };
  // 🚜 Phonics Farm: a plucky barn-dance hoedown in G (G–C–D, a boom-chick bass)
  const TUNE_FARM = { bpm: 132, wave: "square", bassPat: "x.f.x.f.x.f.x.f.", arp: null, bass: [43, 43, 48, 43, 43, 50, 48, 43],
    lead: ["D5 G5 G5 A5 B5 - G5 -", "B5 D6 D6 B5 A5 - G5 -", "C6 - E6 C6 B5 - G5 -", "A5 B5 A5 G5 E5 - D5 .",
      "D5 G5 G5 A5 B5 - D6 -", "E6 - D6 B5 A5 - F#5 -", "E5 G5 C6 - B5 A5 G5 E5", "D5 - F#5 A5 G5 - - ."],
    kick: "x...x...x...x...", snare: "..x...x...x...x.", hat: "x.xxx.xxx.xxx.xx" };
  const CUSTOM = { "dragon-quest": buildQuest, "explore-farm": () => buildHand(TUNE_FARM), "explore-city": () => buildHand(TUNE_CITY), "explore-abc": () => buildHand(TUNE_ABC), "explore-lake": () => buildHand(TUNE_LAKE), "explore-village": () => buildHand(TUNE_VILLAGE), "explore-vocab": () => buildHand(TUNE_VILLAGE),
    "explore-sands": () => buildHand(TUNE_SANDS), "island-sands": () => buildHand(TUNE_SANDS) };

  // ---------- Hand-written one-shots: a victory fanfare and a defeat sting ----------
  // lead/bass entries: [step (16th), semitones above the key, length in steps]; drums: [step, "k"|"s"|"c"].
  const FANFARE = {
    bpm: 152, wave: "square", key: 72,
    lead: [[0, 0, 1], [1, 4, 1], [2, 7, 1], [3, 12, 4], [8, 5, 1], [9, 9, 1], [10, 12, 1], [11, 17, 4],
      [16, 7, 1], [17, 11, 1], [18, 14, 1], [19, 19, 4], [24, 12, 2], [26, 16, 2], [28, 19, 2], [30, 24, 12]],
    bass: [[0, 0, 8], [8, 5, 8], [16, 7, 8], [24, 0, 18]],
    drums: [[0, "k"], [3, "k"], [8, "k"], [11, "k"], [16, "k"], [19, "k"], [24, "k"], [30, "c"], [30, "k"], [4, "s"], [12, "s"], [20, "s"], [26, "s"], [28, "s"]],
  };
  const SADTUNE = {
    bpm: 84, wave: "triangle", key: 62,
    lead: [[0, 7, 5], [6, 6, 5], [12, 5, 5], [18, 3, 3], [22, 2, 3], [26, 0, 14]],
    bass: [[0, -12, 12], [12, -14, 12], [24, -12, 16]],
    drums: [[0, "k"], [12, "k"], [24, "k"]],
  };
  function playScore(sc) {
    if (!ensure() || ac.state !== "running") return;
    const sd = 60 / sc.bpm / 4, t0 = ac.currentTime + 0.03;
    const bus = ac.createGain();
    bus.gain.value = MAX_GAIN * 1.7 * (muted ? 0.3 : Math.max(0.3, volume));
    bus.connect(ac.destination);
    for (const [s, semi, len] of sc.lead) {
      tone(sc.wave, sc.key + semi, t0 + s * sd, len * sd * 0.95, 0.34, bus);
      tone(sc.wave, sc.key + semi - 12, t0 + s * sd, len * sd * 0.95, 0.12, bus);
    }
    for (const [s, semi, len] of sc.bass) tone("triangle", sc.key + semi - 24, t0 + s * sd, len * sd * 0.95, 0.5, bus);
    for (const [s, d] of sc.drums) {
      const t = t0 + s * sd;
      if (d === "k") kick(t, bus);
      else if (d === "s") noise(t, 0.12, "bandpass", 1800, 0.4, bus);
      else noise(t, 0.9, "highpass", 5000, 0.3, bus);
    }
  }

  // ---------- Playing ----------
  let ac = null, out = null, noiseBuf = null, fileBus = null, src = null;
  let song = null, current = null, wanted = null, step = 0, nextTime = 0;
  let rate = 1;                   // tempo: 1 normal, up to about 1.15 at top speed (Music.setRate)
  let dipUntil = 0;               // performance.now() until which the loop is dipped under the jingle

  // ---------- MP3 files (music/README.txt) ----------
  // Music.play(id) first looks for music/<id>.mp3 (menu.mp3, balloon-pop.mp3, boss-gorilla.mp3…), then, for a
  // game, its style's file (music/style-bouncy.mp3…), and only then plays the chiptune. A file loops and goes
  // through the same volume, mute and voice ducking as the chiptune. A missing file is a 404 once, then remembered.
  const FILE_GAIN = 1.5;          // an MP3's loudness against the chiptune: raise or lower to match
  const files = {};               // url → Promise<AudioBuffer | null>
  const bytes = {};               // url → Promise<ArrayBuffer | null> (downloading doesn't need the audio to be unlocked)
  function fetchBytes(url) {
    if (!bytes[url]) bytes[url] = fetch(url).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
    return bytes[url];
  }
  function loadFile(url) {
    if (!files[url]) files[url] = fetchBytes(url)
      .then((b) => b && new Promise((res) => ac.decodeAudioData(b, res, () => res(null))))
      .catch(() => null);
    return files[url];
  }
  // The menu tune starts downloading as soon as the page opens, while the title screen waits for the first tap
  // (on slow mobile data a 2 MB file took about 10 s when it only started at the first tap).
  fetchBytes("music/menu.mp3");
  // Where a tune lives (2026-12-15, you sorted them into folders): island-… and adventure-… (the world map) in adventure/, boss-… in boss/,
  // explore-… in explore/, one game's own tune in games/; menu, streak, lullaby and style-… stay in music/.
  const ROOT_FILES = new Set(["menu", "streak", "lullaby"]);
  function urlOf(name) {
    const dir = name.startsWith("island-") || name.startsWith("adventure-") ? "adventure/" : name.startsWith("boss-") ? "boss/" : name.startsWith("explore-") ? "explore/"
      : ROOT_FILES.has(name) || name.startsWith("style-") ? "" : "games/";
    return `music/${dir}${name}.mp3`;
  }
  const BRIDGE_MS = 1200;         // a file still downloading after this long: play the chiptune until it arrives
  function styleOf(id) {
    if (id === "menu" || CUSTOM[id]) return null;
    const keys = Object.keys(STYLES);
    return GAME_STYLE[id] || keys[hash(id) % keys.length];
  }
  async function findFile(id) {
    const st = styleOf(id);
    for (const name of st ? [id, `style-${st}`] : [id]) {
      const buf = await loadFile(urlOf(name));
      if (buf) return buf;
    }
    return null;
  }
  // Loop only the part with sound in it: a track that fades out or ends with a second of quiet (and the little
  // silence MP3 encoders add at the start) would otherwise leave a gap every time it goes round. Worked out once.
  const QUIET = 0.03, TAIL = 0.08; // below this level counts as silence; keep this much of the ring-out (s)
  function loopPoints(buf) {
    if (!buf._loop) {
      const sr = buf.sampleRate, n = buf.length, chans = [];
      for (let c = 0; c < buf.numberOfChannels; c++) chans.push(buf.getChannelData(c));
      const loud = (i) => chans.some((d) => Math.abs(d[i]) > QUIET);
      let a = 0, z = n - 1;
      while (a < n && !loud(a)) a++;
      while (z > a && !loud(z)) z--;
      const start = Math.max(0, a / sr - 0.005), end = Math.min(n / sr, z / sr + TAIL);
      buf._loop = end - start > 2 ? [start, end] : [0, n / sr]; // (a nearly silent file: leave it alone)
    }
    return buf._loop;
  }
  function stopFile() {
    if (src) { try { src.stop(); } catch (e) { /* already stopped */ } src.disconnect(); src = null; }
  }

  function ensure() {
    const a = C.audioCtx && C.audioCtx();
    if (!a) return null;
    if (a !== ac) {
      ac = a;
      out = ac.createGain();
      out.gain.value = 0;
      out.connect(ac.destination);
      fileBus = ac.createGain();
      fileBus.gain.value = FILE_GAIN;
      fileBus.connect(out);
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.3, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return ac;
  }
  function tone(type, midi, t, dur, gain, dst = out) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.value = midiHz(midi);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.006);
    g.gain.setValueAtTime(gain * 0.8, t + Math.max(0.01, dur * 0.6));
    g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g); g.connect(dst);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(t, dur, filterType, freq, gain, dst = out) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = filterType; f.frequency.value = freq;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(dst);
    s.start(t); s.stop(t + dur + 0.02);
  }
  function kick(t, dst = out) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    o.connect(g); g.connect(dst);
    o.start(t); o.stop(t + 0.16);
  }
  function playStep(evs, t, sd, wave) {
    for (const e of evs) {
      if (e.ch === "lead") tone(wave, e.midi, t, e.len * sd * 0.92, 0.32);
      else if (e.ch === "bass") tone("triangle", e.midi, t, sd * 0.9, 0.55);
      else if (e.ch === "arp") tone("square", e.midi, t, sd * 0.5, 0.08);
      else if (e.ch === "kick") kick(t);
      else if (e.ch === "snare") noise(t, 0.12, "bandpass", 1800, 0.35);
      else if (e.ch === "hat") noise(t, 0.035, "highpass", 7000, 0.18);
      else if (e.ch === "crash") noise(t, 0.6, "highpass", 4500, 0.4);
    }
  }
  function startWanted() {
    if (!wanted || !ensure()) return;
    const id = wanted;
    current = id;
    stopFile();
    const chiptune = (bridge) => {
      song = id === "menu" ? buildMenu() : CUSTOM[id] ? CUSTOM[id]() : buildGame(id);
      song.bridge = bridge;
      step = 0;
      nextTime = ac.currentTime + 0.06;
    };
    let settled = false;
    // Slow download: the chiptune fills the silence, and the file fades in over it once it's here.
    setTimeout(() => { if (!settled && wanted === id && current === id && !song) chiptune(true); }, BRIDGE_MS);
    findFile(id).then((buf) => {
      settled = true;
      if (wanted !== id || current !== id) return; // moved on while it loaded
      if (song && !(buf && song.bridge)) return;
      if (buf) {
        const fade = !!song; // (swapping over from the stand-in chiptune)
        song = null;
        src = ac.createBufferSource();
        src.buffer = buf; src.loop = true; src.playbackRate.value = rate;
        const [ls, le] = loopPoints(buf); src.loopStart = ls; src.loopEnd = le;
        src.connect(fileBus);
        if (fade) { fileBus.gain.setValueAtTime(0, ac.currentTime); fileBus.gain.linearRampToValueAtTime(FILE_GAIN, ac.currentTime + 1.2); }
        else fileBus.gain.setValueAtTime(FILE_GAIN, ac.currentTime);
        src.start();
        song = { file: true };
        return;
      }
      chiptune(false);
    });
  }
  function tick() {
    if (!song && wanted && current !== wanted) startWanted();
    if (!ac || !out) return;
    const level = muted || document.hidden || !song ? 0
      : MAX_GAIN * volume * (C.isSpeaking && C.isSpeaking() ? DUCK : 1) * (performance.now() < dipUntil ? JINGLE_DIP : 1);
    out.gain.setTargetAtTime(level, ac.currentTime, 0.08);
    if (!song || song.file || document.hidden || ac.state !== "running") return;
    if (nextTime < ac.currentTime - 0.5) nextTime = ac.currentTime + 0.05; // after a pause, don't rush to catch up
    const sd = song.stepDur / rate;
    while (nextTime < ac.currentTime + LOOKAHEAD) {
      playStep(song.events[step], nextTime, sd, song.wave);
      nextTime += sd;
      step = step + 1 >= song.length ? (song.loopFrom || 0) : step + 1;
    }
  }
  setInterval(tick, 30);

  // ---------- The "get ready" jingle between rounds (Fun and Challenge) ----------
  // About a second of snappy chiptune at 168 bpm, on its own output (so the loop's ducking doesn't touch
  // it). Three patterns and three keys take turns, so it stays fresh. It follows the music volume, and
  // still plays quietly with the music off, because it's the signal to get ready.
  // Steps are 16ths: [step, semitones above the key's C, length in steps]; drums: [step, "k"|"s"|"c"].
  const JINGLES = [
    { lead: [[0, 0, 1], [1, 4, 1], [2, 7, 1], [3, 12, 1], [5, 7, 1], [6, 12, 4]], drums: [[0, "k"], [2, "s"], [3, "k"], [5, "s"], [6, "c"]] }, // up to a ding
    { lead: [[0, 7, 1], [1, 7, 1], [2, 7, 1], [3, 12, 5]], drums: [[0, "k"], [1, "k"], [2, "k"], [3, "c"]] },                                // ta-ta-ta-TAA
    { lead: [[0, 0, 1], [1, 2, 1], [2, 4, 1], [3, 5, 1], [4, 7, 1], [5, 9, 1], [6, 11, 1], [7, 12, 4]], drums: [[0, "k"], [4, "s"], [7, "c"]] }, // a quick run up
  ];
  function jingle(n = 0) {
    if (!ensure() || ac.state !== "running") return;
    dipUntil = performance.now() + JINGLE_MS; // the run's loop keeps going underneath, quieter
    const j = JINGLES[n % JINGLES.length], key = 72 + [0, 2, 5][Math.floor(n / JINGLES.length) % 3];
    const sd = 60 / 168 / 4, t0 = ac.currentTime + 0.03;
    const bus = ac.createGain();
    bus.gain.value = MAX_GAIN * 1.6 * (muted ? 0.3 : Math.max(0.3, volume));
    bus.connect(ac.destination);
    for (const [s, semi, len] of j.lead) {
      tone("square", key + semi, t0 + s * sd, len * sd * 0.95, 0.34, bus);
      tone("square", key + semi - 12, t0 + s * sd, len * sd * 0.95, 0.12, bus); // an octave below, for weight
    }
    for (const [s, d] of j.drums) {
      const t = t0 + s * sd;
      if (d === "k") kick(t, bus);
      else if (d === "s") noise(t, 0.12, "bandpass", 1800, 0.4, bus);
      else noise(t, 0.5, "highpass", 5000, 0.3, bus); // crash
    }
  }

  function setRate(r) {
    r = Math.max(0.5, Math.min(1.5, Number(r) || 1));
    if (r === rate) return;
    rate = r;
    if (src && ac) src.playbackRate.setTargetAtTime(rate, ac.currentTime, 0.25); // a quick ramp, not a jump
  }

  window.Music = {
    // "menu", a game id, or null (silence). The same song keeps playing without restarting.
    play(id) {
      if (!id || id === "menu" || /^explore-/.test(id)) setRate(1); // (back to normal speed off the play screen)
      wanted = id || null;
      if (wanted === current) return;
      song = null; current = null;
      stopFile();
      if (wanted) startWanted();
    },
    // Promise<bool>: is there anything special to play for this id (a hand-written tune or music/<id>.mp3)?
    has(id) { return CUSTOM[id] ? Promise.resolve(true) : fetchBytes(urlOf(id)).then((b) => !!b); },
    // The quick "get ready" jingle between rounds (n: the round number, to vary it).
    jingle,
    // Dragon Quest: a victory fanfare and a defeat sting (they play over silence: call play(null) first).
    fanfare() { playScore(FANFARE); },
    defeat() { playScore(SADTUNE); },
    // Tempo for SPEED UP: 1 = normal. An MP3 gets a little higher too, like a record spun faster.
    setRate,
    setVolume(v) { volume = Math.max(0, Math.min(1, v)); C.storage.set(VOL_KEY, volume); },
    setMuted(m) { muted = !!m; C.storage.set(MUTE_KEY, muted); },
    get volume() { return volume; },
    get muted() { return muted; },
    // What's playing: "file", "bridge" (the chiptune while a file downloads), "chiptune" or null (for testing).
    get playing() { return song ? (song.file ? "file" : song.bridge ? "bridge" : "chiptune") : null; },
  };
})();
