// BOSS BATTLE: the three bosses (drawn in CSS, big and silly), what each one fights with, and the
// cut-scenes the frame plays between rounds (the boss appearing, the showdown score, the boss being
// hit or laughing, the final defeat or gloat). The round loop itself lives in js/frame.js.
//
// A run: 10 normal levels → 💥 a random boss appears → SHOWDOWN: best of 3 rounds of a game the boss
// plays too, inside the game (its own boat, pads, hoop…: beat the game before time runs out and it gets there) → win 2 and it's
// the FINAL BATTLE: the boss has 3 HP and you have 3 hearts; each stage is a different battle game
// (faster each time), a stage won knocks off an HP, a stage lost costs a heart and is replayed.
(function () {
  const TEXT = {
    warning: "WARNING!",
    appears: "A BOSS APPEARS!",
    showdown: (n) => `SHOWDOWN ${n}`,
    finalBattle: "FINAL BATTLE!",
    stage: (n) => `STAGE ${n}!`,
    you: "YOU",
    haha: "HA HA HA!",
    ouch: ["OUCH!", "OOF!", "ARGH!"],
    bossWins: "BOSS WINS!",
    who: "WHO'S THAT\nBOSS?",              // the mystery silhouette at the start of a run
    whoSub: "???",
    whoSay: "Who is the boss? Beat ten levels to find out!",
    grr: "GRRR!",
    miss: ["OOPS!", "NOO!", "MISSED!", "ARGH!"],   // the boss's tries in a showdown game
    done: "I WIN!",                                // …and when it gets there first
  };

  // Battle stages: each a list of games to choose from (the first one that can use the content in play).
  const BOSSES = {
    banana: {
      id: "banana", icon: "🍌", name: "BANANA NINJA", color: "#ffd000", dark: "#a87b00",
      intro: "Hi-yah! I am Banana Ninja! You can't slice me!",
      taunt: "Ha ha ha! Too slow!",
      angry: "Grr! Lucky shot!",
      battleLine: "Slice me if you can!",
      defeatLine: "Nooo! I'm a banana split!",
      defeatWord: "SLICED!",
      hitWord: "SLICE!",
      // Fight the boss itself: slice banana clones, throw shurikens at flying bananas, and the finale, Shield
      // Breaker: smash its banana shields and slice it in two (the teacher's design).
      stages: [["samurai-slice", "shuriken-toss"], ["shuriken-toss", "whack-a-mole", "samurai-slice"], ["shield-breaker", "whack-a-mole"]],
    },
    baby: {
      id: "baby", icon: "👶", name: "BUSINESS BABY", color: "#ff9ccf", dark: "#b0457e",
      intro: "Waaah! I am Business Baby! I want my milk... NOW!",
      taunt: "Waaah ha ha! Chop chop!",
      angry: "Waaah! Not fair!",
      battleLine: "Find my milk! Chop chop!",
      defeatLine: "Yawn... meeting over... night night.",
      defeatWord: "SHHH... ZZZ",
      hitWord: "GULP!",
      // Hungry → hungrier → sleepy (the teacher's story): ghosts have stolen its milk (Ghost Hunt), then it
      // wants its baby food (Feed Me: spoons into its mouth), then Rock-a-Bye (Bongo Bash in a nursery: rock it
      // to sleep). It's never hurt: each game draws the baby itself (bossArt).
      instruction: ["FIND THE\nMILK! 🍼", "FEED THE\nBABY! 🥄", "ROCK-A-\nBYE! 🌙"], // one per stage
      stages: [["ghost-hunt", "window-wiper"], ["feed-me", "egg-shuffle"], ["bongo-bash"]],
    },
    robot: {
      id: "robot", icon: "🤖", name: "DISCO ROBOT", color: "#7fd3ff", dark: "#2d6f99",
      intro: "Beep boop! I am Disco Robot! Dance battle!",
      taunt: "Boogie boogie! Ha ha ha!",
      angry: "Error! Error!",
      battleLine: "Dance battle! Beep boop!",
      defeatLine: "Beep... boop... you win!",
      defeatWord: "KA-BOOM!",
      hitWord: "BZZT!",
      instruction: ["DANCE\nBATTLE!", null, null], // one per stage (Boxing and the wires keep their own)
      // A dance battle, then box the robot (Boxing is a listening game: Dance Off again if those are off), then
      // the finale: cut the wires plugged into it until it blows up (Wire Cut's robot version; the teacher's design).
      stages: [["dance-off"], ["monster-boxing", "dance-off"], ["wire-cut", "dance-off"]],
    },
    gorilla: {
      id: "gorilla", icon: "🦍", name: "GORILLA WRESTLER", color: "#c9a27a", dark: "#5a3b22",
      intro: "Ooh ooh! I am Gorilla Wrestler! Champion of the jungle!",
      taunt: "Ooh ooh! Ha ha ha!",
      angry: "Grrr! Not fair!",
      battleLine: "Strength contest! Ooh ooh!",
      defeatLine: "Waaah! My gold banana!",
      defeatWord: "BYE BYE, BANANA!",
      hitWord: "OOF!",
      // A jungle strongman (the teacher's design): a strength contest (Test Your Strength: he rings the bell
      // first), a race up the vines to the GOLD BANANA (Monkey Swing, 3 sections), then Tug of War: pull him
      // face-first into the mud. Each stage won brings a gold banana; at the end he cries in the mud as his own flies away.
      instruction: ["STRENGTH\nCONTEST! 💪", "RACE TO THE\nGOLD BANANA!", "TUG OF\nWAR! 🪢"],
      stages: [["strength-test"], ["monkey-swing"], ["tug-of-war"]],
    },
    kitty: {
      id: "kitty", icon: "🐱", name: "PRINCESS KITTY", color: "#ffa94d", dark: "#b35a12",
      intro: "Meow! I am Princess Kitty! Feed me! Play with me! Now!",
      taunt: "Meow ha ha! Silly servant!",
      angry: "Hiss! Not fair!",
      battleLine: "Meow! Catch me some fish!",
      defeatLine: "Hee hee hee! Stop! Hic! Hic! Bleh!",
      defeatWord: "HAIRBALL!",
      hitWord: "PURR!",
      // A spoiled kitten (the teacher's idea): hungry → playful → tickle time. Catch 3 fish for its bowl
      // (Gone Fishing), chase the yarn (Yarn Ball Chase, a longer version), then rub its tummy without getting
      // scratched (Tickle Tummy) until it laughs so hard it coughs up a hairball. Never hurt: it gets happy (purrs).
      instruction: ["FEED THE\nKITTY! 🐟", "CHASE THE\nYARN! 🧶", "TICKLE THE\nTUMMY! 🤭"],
      stages: [["fishing"], ["yarn-chase"], ["tickle-tummy"]],
    },
    // The three added 2026-12-05 (to make 8). Their games draw them in (bossArt: ["octopus"] / ["alien"] / ["snowman"]).
    octopus: {
      id: "octopus", icon: "🐙", name: "PIRATE OCTOPUS", color: "#c77dff", dark: "#5a1f85",
      intro: "Arrr! I am Pirate Octopus! The treasure is MINE!",
      taunt: "Arrr! Blub blub! Ha ha ha!",
      angry: "Blub! Not fair!",
      battleLine: "Catch me if you can! Blub blub!",
      defeatLine: "Hee hee hee! Stop! Ahh... ahh... SPLOOSH!",
      defeatWord: "SPLOOSH!",
      hitWord: "BLUB!",
      // He grabbed the sea's treasure: dive down for it, wipe off his ink, then tickle all eight arms until he
      // giggles so hard he squirts ink everywhere and swims off. Never hurt: he gets giggly.
      instruction: ["DIVE FOR THE\nTREASURE! 💰", "WIPE OFF\nTHE INK! 🐙", "TICKLE HIS\nARMS! 🤭"],
      stages: [["dolphin-dive", "treasure-dig"], ["window-wiper", "ghost-hunt"], ["tickle-tummy"]],
    },
    alien: {
      id: "alien", icon: "👽", name: "ASTRONAUT ALIEN", color: "#8de04a", dark: "#2a5e12",
      intro: "Zorp zorp! I am Astronaut Alien! I am taking your toys to my planet!",
      taunt: "Zorp! Ha ha ha!",
      angry: "Zorp! Not fair!",
      battleLine: "You can't catch me! Zorp!",
      defeatLine: "Waaah! I want my mummy! Zorp... bye bye!",
      defeatWord: "ZORP... BYE!",
      hitWord: "ZAP!",
      // He escapes in his UFO while you fix your rocket (Rocket Fix), his bomb-carrying aliens get beamed up into
      // his UFO and blow up in it (Alien Twins), then a space battle against his one big UFO (Space Blitz);
      // beaten, he cries and blasts off home. Each game draws him in (bossArt: ["alien"]).
      instruction: ["FIX THE\nROCKET! 🚀", "BEAM UP\nTHE TWINS! 💣", "SPACE\nBATTLE! 🛸"],
      stages: [["rocket-fix", "robot-repair"], ["alien-twins", "spot-imposter"], ["space-blitz", "beam-knight"]],
    },
    snowman: {
      id: "snowman", icon: "⛄", name: "SNOWMAN WIZARD", color: "#9fdcff", dark: "#2d6f99",
      intro: "Brrr! I am Snowman Wizard! I froze the sunshine! Winter forever!",
      taunt: "Brrr ha ha ha!",
      angry: "Grrr! You're making me melt!",
      battleLine: "Snow way you can beat my magic!",
      defeatLine: "Oh no... the sunshine... I'm melting!",
      defeatWord: "MELTY!",
      hitWord: "DRIP!",
      // A snowball fight (build your snowman; a wrong piece and he knocks it down, finish it and it pelts him),
      // a race down the hill (every fish gets your penguin closer, then BONK, off his sled), then free the sunshine
      // he froze in a block of ice (it bursts out and he starts melting). Each game draws him in (bossArt: ["snowman"]).
      // Beaten, the sunshine comes back and he melts into a puddle with his hat and carrot on top.
      instruction: ["SNOWBALL\nFIGHT! ⛄", "CATCH\nHIM! 🐧", "FREE THE\nSUN! ☀️"],
      stages: [["snowman"], ["penguin-slide", "rail-grind"], ["ice-sculptor", "glove-hunt"]],
    },
    // The two added 2026-12-09 (10 in all), for the islands that were waiting: Sunny Sands and Sports Stadium.
    crab: {
      id: "crab", icon: "🦀", name: "CRAB KING", color: "#ff6b4a", dark: "#a3301a",
      intro: "Snip snap! I am Crab King! This beach is MINE!",
      taunt: "Snip snap! Ha ha ha!",
      angry: "Snip! Not fair!",
      battleLine: "You'll never get my ice cream! Snip snap!",
      defeatLine: "Waaah! My castle! The sea took my castle!",
      defeatWord: "WASHED AWAY!",
      hitWord: "CRUMBLE!",
      // A grumpy hermit crab who lives in a wobbly sandcastle instead of a shell (Claude's idea, 2026-12-09). He
      // buried the ice cream: dig it up, knock down his castle, then splash him; beaten, the tide comes in, his
      // castle melts away and he scuttles off sideways, crying.
      instruction: ["DIG IT\nUP! 🍦", "KNOCK IT\nDOWN! 🏰", "SPLASH\nHIM! 💦"],
      stages: [["treasure-dig", "fossil-dig"], ["sling-smash", "whack-a-mole"], ["belly-flop", "dolphin-dive"]],
    },
    walrus: {
      id: "walrus", icon: "🦭", name: "COACH WALRUS", color: "#4a90e2", dark: "#1d3f7a",
      intro: "PHWEEET! I am Coach Walrus! Nobody beats my team!",
      taunt: "PHWEEET! Ha ha ha!",
      angry: "Foul! Not fair!",
      battleLine: "Game on! PHWEEET!",
      defeatLine: "PHWEEEEET... pfffft! Whoa whoa whoa!",
      defeatWord: "PFFFFT!",
      hitWord: "OOF!",
      // A big bossy walrus coach in a tracksuit, with a whistle, a giant moustache and a clipboard (Claude's idea,
      // 2026-12-09). He isn't a cheat, just bossy. A different sport each stage; beaten, he blows his whistle so hard
      // he deflates and whizzes round the stadium like a balloon.
      instruction: ["SCORE A\nGOAL! ⚽", "SHOOT\nHOOPS! 🏀", "HIT A HOME\nRUN! ⚾"],
      stages: [["penalty-kick", "archery"], ["hoop-shot", "monster-golf"], ["baseball-bash", "strength-test"]],
    },
  };
  const IDS = Object.keys(BOSSES);
  // Games the boss plays alongside you in the showdown, drawn into the game itself (each has `bossRival`:
  // see rival() below). It never really scores: it only gets there first if you run out of time.
  const SHOWDOWN = ["fishing", "froggy-hop", "monkey-swing", "archery", "hoop-shot", "track-switch", "bunny-burrow",
    "snowman", "pizza-chef", "whack-a-mole", "monster-golf", "shuriken-toss", "pachinko", "dance-off", "treasure-dig",
    "cowboy-shoot", "fossil-dig", "burger-stack", "bubblegum-blow", "robot-repair"]; // (2026-12-01: the last five)
  const SPEED = { showdown: 1.25, stages: [1.5, 1.75, 2] };
  const HP = 3, HEARTS = 3, LEVELS = 10;

  const CSS = `
  /* ---------- A boss (size --bs) ---------- */
  .bx-boss { --bw:max(2px, calc(var(--bs) * .028)); position:relative; width:var(--bs); height:var(--bs); flex:none; }
  .bx-boss * { box-sizing:border-box; }
  .bx-in { position:absolute; inset:0; animation:bx-bob 1.1s ease-in-out infinite alternate; transform-origin:50% 100%; }
  .bx-boss.laugh .bx-in { animation:bx-laugh .2s ease-in-out infinite alternate; }
  .bx-boss.hurt .bx-in { animation:bx-hurt .09s linear 8; filter:brightness(1.8) saturate(.4); }
  .bx-boss.angry .bx-in { animation:bx-angry .07s linear infinite; filter:hue-rotate(-25deg) saturate(1.6); }
  .bx-boss.mini .bx-in { animation:none; }
  .bx-seat { position:absolute; right:4px; top:4px; z-index:15; display:flex; flex-direction:column; align-items:center; gap:3px; padding:4px 6px 6px;
    background:rgba(255,255,255,.88); border:4px solid #111; border-radius:16px; box-shadow:0 4px 0 #111; pointer-events:none; }
  .bx-race { display:flex; gap:3px; }
  .bx-race span { width:15px; height:12px; border:3px solid #111; border-radius:4px; background:#e6e6e6; transition:background .2s; }
  .bx-race span.on { background:#ff4d6d; }
  .bx-want { font-size:15px; line-height:1; }
  .bx-carrier { position:absolute; left:50%; top:0; transform:translate(-50%, -58%); z-index:-1; pointer-events:none; }
  .bx-boss.dead .bx-in { animation:none; }
  .bx-rival { pointer-events:none; }
  .bx-bub { position:absolute; left:50%; bottom:96%; transform:translateX(-50%); z-index:40; white-space:nowrap; pointer-events:none;
    font-size:max(12px, calc(var(--bs) * .2)); line-height:1; padding:.25em .45em; color:#111; background:#fff; border:3px solid #111;
    border-radius:.6em; box-shadow:0 3px 0 #111; animation:bx-bub .25s cubic-bezier(.2,1.8,.4,1) both; }
  @keyframes bx-bub { from { transform:translateX(-50%) scale(0); } to { transform:translateX(-50%) scale(1); } }
  .bx-eye { position:absolute; width:22%; height:22%; border-radius:50%; background:#fff; border:var(--bw) solid #111; overflow:hidden; z-index:3; }
  .bx-eye i { position:absolute; left:30%; top:30%; width:46%; height:46%; border-radius:50%; background:#111; animation:bx-roll 1.6s ease-in-out infinite alternate; }
  .bx-eye.big { width:27%; height:27%; }
  .bx-eye.big i { animation-duration:1.1s; animation-direction:alternate-reverse; }
  .bx-brow { position:absolute; width:22%; height:6%; background:#111; border-radius:99px; z-index:4; }
  .bx-mouth { position:absolute; left:50%; width:44%; height:20%; transform:translateX(-50%); background:#5a0f1e; border:var(--bw) solid #111;
    border-radius:10% 10% 50% 50% / 14% 14% 86% 86%; overflow:hidden; z-index:3; }
  .bx-mouth::before { content:""; position:absolute; left:6%; right:6%; top:0; height:30%; background:repeating-linear-gradient(90deg, #fff 0 22%, #ddd 22% 25%); }
  .bx-mouth::after { content:""; position:absolute; left:28%; width:44%; bottom:-14%; height:48%; border-radius:50%; background:#ff6f91; }
  .bx-boss.laugh .bx-mouth { height:28%; }
  .bx-word { position:absolute; left:50%; top:50%; transform:translate(-50%, -50%); font-size:2.6rem; color:#fff; -webkit-text-stroke:2px #111;
    text-shadow:0 5px 0 #111; white-space:nowrap; pointer-events:none; z-index:30; animation:bx-word .9s ease-out forwards; }
  .bx-word.bad { color:#ff4d6d; }
  .bx-word.big { font-size:3.4rem; animation-duration:2.4s; }

  /* Banana Boss: a curvy banana with a crown, angry brows and flexing arms */
  .bx-banana .bx-body { position:absolute; left:24%; top:10%; width:52%; height:84%; transform:rotate(14deg); border:var(--bw) solid #111;
    background:linear-gradient(90deg, #ffe866, #ffd000 55%, #e3a800); border-radius:50% 50% 46% 46% / 62% 62% 38% 38%; box-shadow:inset calc(var(--bs) * -.06) 0 0 rgba(0,0,0,.08); }
  .bx-banana .bx-body::before { content:""; position:absolute; left:40%; top:-9%; width:18%; height:12%; background:#6b4a1f; border:var(--bw) solid #111; border-radius:30% 30% 10% 10%; }
  .bx-banana .bx-body::after { content:""; position:absolute; left:40%; bottom:-4%; width:20%; height:6%; background:#4a2f10; border-radius:50%; }
  .bx-banana .bx-eye.l { left:30%; top:30%; } .bx-banana .bx-eye.r { left:52%; top:27%; }
  .bx-banana .bx-brow.l { left:28%; top:23%; transform:rotate(22deg); } .bx-banana .bx-brow.r { left:54%; top:20%; transform:rotate(-14deg); }
  .bx-banana .bx-mouth { left:52%; top:54%; transform:translateX(-50%) rotate(10deg); }
  .bx-banana .bx-crown { position:absolute; left:46%; top:-6%; font-size:calc(var(--bs) * .26); line-height:1; transform:rotate(16deg); z-index:5; }
  .bx-banana .bx-arm { position:absolute; top:46%; width:22%; height:9%; background:#ffd000; border:var(--bw) solid #111; border-radius:99px; z-index:2; }
  .bx-banana .bx-arm::after { content:""; position:absolute; top:-60%; width:52%; height:210%; border-radius:50%; background:#fff; border:var(--bw) solid #111; }
  .bx-banana .bx-arm.l { left:8%; transform:rotate(-35deg); } .bx-banana .bx-arm.l::after { left:-30%; }
  .bx-banana .bx-arm.r { right:6%; transform:rotate(30deg); } .bx-banana .bx-arm.r::after { right:-30%; }

  /* Baby Boss: a giant crying baby with one curl, a bib and streaming tears */
  .bx-baby .bx-body { position:absolute; left:28%; top:66%; width:44%; height:32%; background:#8fd3ff; border:var(--bw) solid #111; border-radius:40% 40% 30% 30%; }
  .bx-baby .bx-body::after { content:""; position:absolute; left:20%; top:-6%; width:60%; height:52%; background:#fff; border:var(--bw) solid #111; border-radius:10% 10% 50% 50%; }
  .bx-baby .bx-head { position:absolute; left:10%; top:2%; width:80%; height:70%; background:#ffd6b8; border:var(--bw) solid #111; border-radius:50%; z-index:2; }
  .bx-baby .bx-head::before { content:""; position:absolute; left:42%; top:-10%; width:18%; height:18%; border:var(--bw) solid #111; border-color:#111 #111 transparent transparent; border-radius:50%; transform:rotate(-30deg); }
  .bx-baby .bx-ear { position:absolute; top:28%; width:14%; height:18%; background:#ffd6b8; border:var(--bw) solid #111; border-radius:50%; z-index:1; }
  .bx-baby .bx-ear.l { left:4%; } .bx-baby .bx-ear.r { right:4%; }
  .bx-baby .bx-eye.l { left:24%; top:22%; } .bx-baby .bx-eye.r { left:52%; top:20%; }
  .bx-baby .bx-mouth { left:50%; top:46%; width:30%; height:22%; border-radius:50%; animation:bx-wail .3s ease-in-out infinite alternate; }
  .bx-baby .bx-mouth::before { display:none; }
  .bx-baby .bx-cheek { position:absolute; top:42%; width:13%; height:9%; border-radius:50%; background:#ff9ab1; z-index:3; }
  .bx-baby .bx-cheek.l { left:16%; } .bx-baby .bx-cheek.r { right:16%; }
  .bx-baby .bx-tear { position:absolute; top:38%; width:6%; height:0; background:#5ec8ff; border-radius:0 0 99px 99px; z-index:4; animation:bx-tear .5s linear infinite; }
  .bx-baby .bx-tear.l { left:26%; } .bx-baby .bx-tear.r { left:68%; animation-delay:.25s; }
  /* Happy (fed): no tears, a big smile, a little bounce. Sleepy (being rocked): heavy eyelids, a yawn, no tears. */
  .bx-baby.happy .bx-tear, .bx-baby.sleepy .bx-tear { display:none; }
  .bx-baby.happy .bx-mouth { animation:none; width:34%; height:16%; top:48%; border-radius:4px 4px 99px 99px; }
  .bx-baby.happy .bx-in { animation:bx-laugh .3s ease-in-out infinite alternate; }
  .bx-baby.sleepy .bx-eye { height:13%; top:26%; border-radius:0 0 99px 99px; }
  .bx-baby.sleepy .bx-eye i { top:0; }
  .bx-baby.sleepy .bx-mouth { animation:none; width:16%; height:14%; border-radius:50%; }
  .bx-baby.sleepier .bx-eye { height:7%; top:30%; }
  .bx-baby.sleepier .bx-in { animation:bx-sleep 2.4s ease-in-out infinite alternate; }
  .bx-baby.calm .bx-tear { display:none; }
  .bx-baby.calm .bx-mouth { width:16%; height:8%; border-radius:0 0 99px 99px; animation:none; background:#111; }
  .bx-baby.calm .bx-eye { height:4%; top:30%; border-radius:99px; background:#111; }
  .bx-baby.calm .bx-eye i { display:none; }
  .bx-baby.calm .bx-in { animation:bx-sleep 2.4s ease-in-out infinite alternate; }

  /* Robot Boss: a tin robot with an antenna, googly eyes in yellow sockets and a grille grin */
  .bx-robot .bx-body { position:absolute; left:26%; top:62%; width:48%; height:34%; background:linear-gradient(90deg, #b8c4cf, #8a98a6); border:var(--bw) solid #111; border-radius:12%; }
  .bx-robot .bx-body::after { content:""; position:absolute; left:20%; top:22%; width:60%; height:30%; border-radius:8px; border:var(--bw) solid #111;
    background:radial-gradient(circle at 20% 50%, #ff4d6d 14%, transparent 16%), radial-gradient(circle at 50% 50%, #ffd400 14%, transparent 16%), radial-gradient(circle at 80% 50%, #4dd36b 14%, transparent 16%), #333;
    animation:bx-blink .5s steps(2) infinite; }
  .bx-robot .bx-head { position:absolute; left:14%; top:12%; width:72%; height:52%; z-index:2; border:var(--bw) solid #111; border-radius:16%;
    background:radial-gradient(circle at 8% 12%, #555 3%, transparent 4%), radial-gradient(circle at 92% 12%, #555 3%, transparent 4%), radial-gradient(circle at 8% 88%, #555 3%, transparent 4%), radial-gradient(circle at 92% 88%, #555 3%, transparent 4%), linear-gradient(180deg, #e2e9ef, #9eacb8); }
  .bx-robot .bx-head::before { content:""; position:absolute; left:47%; top:-26%; width:6%; height:26%; background:#555; border:var(--bw) solid #111; border-bottom:0; }
  .bx-robot .bx-head::after { content:""; position:absolute; left:39%; top:-44%; width:22%; height:22%; border-radius:50%; background:#ff4d6d; border:var(--bw) solid #111; animation:bx-blink .7s steps(2) infinite; }
  .bx-robot .bx-eye { border-color:#ffd400; outline:var(--bw) solid #111; }
  .bx-robot .bx-eye.l { left:26%; top:24%; } .bx-robot .bx-eye.r { left:52%; top:22%; }
  .bx-robot .bx-mouth { top:46%; width:46%; height:14%; border-radius:6px 6px 40% 40%; background:repeating-linear-gradient(90deg, #fff 0 14%, #111 14% 18%); }
  .bx-robot .bx-mouth::before, .bx-robot .bx-mouth::after { display:none; }
  .bx-robot .bx-arm { position:absolute; top:66%; width:20%; height:8%; background:#8a98a6; border:var(--bw) solid #111; border-radius:99px; z-index:1; transform-origin:100% 50%; }
  .bx-robot .bx-arm.l { left:10%; animation:bx-dance-l .4s ease-in-out infinite alternate; }
  .bx-robot .bx-arm.r { right:10%; transform-origin:0 50%; animation:bx-dance-r .4s ease-in-out infinite alternate; }

  /* Gorilla Boss: a huge silverback show-off: a jutting unibrow over googly eyes, a toothy grin, flexing arms
     and a gold champion's belt with a 🍌 buckle. Moods add "cry" (tears) and the class "muddy" (mud splotches). */
  .bx-gorilla .bx-body { position:absolute; left:16%; right:16%; top:36%; bottom:0; background:#3d3d48; border:var(--bw) solid #111; border-radius:44% 44% 26% 26%; }
  .bx-gorilla .bx-body::after { content:""; position:absolute; left:22%; right:22%; top:12%; height:40%; background:#6a6a78; border-radius:50% 50% 40% 40%; }   /* chest */
  .bx-gorilla .bx-belt { position:absolute; left:18%; right:18%; top:74%; height:12%; z-index:2; background:linear-gradient(#ffe066, #e6b800); border:var(--bw) solid #111; border-radius:6px;
    display:flex; align-items:center; justify-content:center; font-size:calc(var(--bs) * .09); line-height:1; }
  .bx-gorilla .bx-arm { position:absolute; top:40%; width:24%; height:40%; background:#3d3d48; border:var(--bw) solid #111; border-radius:99px; z-index:1; transform-origin:50% 10%;
    animation:bx-flex .6s ease-in-out infinite alternate; }
  .bx-gorilla .bx-arm::after { content:""; position:absolute; left:-12%; right:-12%; bottom:-6%; height:32%; background:#2a2a32; border:var(--bw) solid #111; border-radius:50%; }   /* fists */
  .bx-gorilla .bx-arm.l { left:2%; --r:16deg; } .bx-gorilla .bx-arm.r { right:2%; --r:-16deg; animation-delay:-.3s; }
  .bx-gorilla .bx-head { position:absolute; left:24%; right:24%; top:2%; height:44%; z-index:2; background:#3d3d48; border:var(--bw) solid #111; border-radius:46% 46% 40% 40%; }
  .bx-gorilla .bx-face { position:absolute; left:30%; right:30%; top:16%; height:30%; z-index:3; background:#c9a27a; border:var(--bw) solid #111; border-radius:42% 42% 48% 48%; }
  .bx-gorilla .bx-brow.uni { left:27%; width:46%; top:13%; height:7%; background:#1c1c22; transform:none; z-index:5; }
  .bx-gorilla .bx-eye { width:17%; height:17%; z-index:4; } .bx-gorilla .bx-eye.l { left:31%; top:17%; } .bx-gorilla .bx-eye.r { left:52%; top:18%; width:14%; height:14%; }
  .bx-gorilla .bx-nose { position:absolute; left:43%; top:33%; width:14%; height:5%; z-index:4;
    background:radial-gradient(circle at 25% 50%, #111 0 30%, transparent 34%), radial-gradient(circle at 75% 50%, #111 0 30%, transparent 34%); }
  .bx-gorilla .bx-mouth { top:36%; width:30%; height:11%; z-index:4; }
  .bx-gorilla .bx-tear { position:absolute; top:28%; width:5%; height:0; background:#5ec8ff; border-radius:0 0 99px 99px; z-index:6; display:none; }
  .bx-gorilla .bx-tear.l { left:34%; } .bx-gorilla .bx-tear.r { left:60%; }
  .bx-gorilla.cry .bx-tear { display:block; animation:bx-tear .5s linear infinite; } .bx-gorilla.cry .bx-tear.r { animation-delay:.25s; }
  .bx-gorilla.cry .bx-mouth { animation:bx-wail .3s ease-in-out infinite alternate; border-radius:50%; }
  .bx-gorilla.cry .bx-mouth::before { display:none; }
  .bx-gorilla .bx-mud { position:absolute; inset:0; z-index:7; pointer-events:none; display:none;
    background:radial-gradient(circle at 30% 20%, #6b4320 0 7%, transparent 8%), radial-gradient(circle at 62% 30%, #6b4320 0 9%, transparent 10%), radial-gradient(circle at 44% 58%, #6b4320 0 11%, transparent 12%),
      radial-gradient(circle at 75% 70%, #6b4320 0 9%, transparent 10%), radial-gradient(circle at 22% 78%, #6b4320 0 8%, transparent 9%), radial-gradient(circle at 52% 88%, #6b4320 0 10%, transparent 11%); }
  .bx-gorilla.muddy .bx-mud { display:block; }
  /* Kitty Boss: a huge, fluffy, spoiled ginger kitten with a jewelled collar (the teacher's idea) */
  /* (the tail grows out from behind the body's lower right and curls up; it swishes from where it joins, so it
     never floats: the teacher spotted it hanging in the air) */
  .bx-kitty .bx-tail { position:absolute; left:60%; top:42%; width:36%; height:46%; z-index:0; border:calc(var(--bs) * .07) solid #111; border-color:transparent #111 #111 transparent;
    border-radius:50%; transform-origin:15% 85%; animation:bx-swish .8s ease-in-out infinite alternate; }
  .bx-kitty .bx-tail::after { content:""; position:absolute; inset:calc(var(--bs) * -.045); border:calc(var(--bs) * .035) solid #ffa94d; border-color:transparent #ffa94d #ffa94d transparent; border-radius:50%; }
  .bx-kitty .bx-body { position:absolute; left:20%; right:20%; top:50%; bottom:0; background:#ffa94d; border:var(--bw) solid #111; border-radius:46% 46% 30% 30%; }
  .bx-kitty .bx-body::after { content:""; position:absolute; left:26%; right:26%; top:18%; bottom:8%; background:#fff3dc; border-radius:50%; }   /* fluffy tummy */
  .bx-kitty .bx-paw { position:absolute; bottom:0; width:16%; height:11%; z-index:2; background:#fff3dc; border:var(--bw) solid #111; border-radius:50% 50% 40% 40%; }
  .bx-kitty .bx-paw.l { left:30%; } .bx-kitty .bx-paw.r { right:30%; }
  .bx-kitty .bx-ear { position:absolute; top:0; width:26%; height:26%; z-index:1; background:#111; clip-path:polygon(50% 0, 100% 100%, 0 100%); }
  .bx-kitty .bx-ear::after { content:""; position:absolute; inset:calc(var(--bs) * .025) calc(var(--bs) * .035) 0; background:#ffa94d; clip-path:polygon(50% 0, 100% 100%, 0 100%); }
  .bx-kitty .bx-ear i { position:absolute; left:30%; right:30%; top:40%; bottom:4%; z-index:1; background:#ff9cc0; clip-path:polygon(50% 0, 100% 100%, 0 100%); }
  .bx-kitty .bx-ear.l { left:12%; transform:rotate(-14deg); } .bx-kitty .bx-ear.r { right:12%; transform:rotate(14deg); }
  .bx-kitty .bx-head { position:absolute; left:10%; right:10%; top:10%; height:50%; z-index:2; background:#ffa94d; border:var(--bw) solid #111; border-radius:50% 50% 46% 46%;
    overflow:hidden; }
  .bx-kitty .bx-head::before { content:""; position:absolute; left:34%; right:34%; top:0; height:26%; background:repeating-linear-gradient(90deg, #d9731f 0 14%, transparent 14% 28%); }  /* tabby stripes */
  .bx-kitty .bx-head::after { content:""; position:absolute; left:22%; right:22%; bottom:-10%; height:46%; background:#fff3dc; border-radius:50%; }   /* white muzzle */
  .bx-kitty .bx-eye { width:26%; height:26%; z-index:4; } .bx-kitty .bx-eye.l { left:20%; top:20%; } .bx-kitty .bx-eye.r { right:20%; top:21%; width:22%; height:22%; }
  .bx-kitty .bx-nose { position:absolute; left:45%; top:42%; width:10%; height:5%; z-index:5; background:#ff6f91; border:calc(var(--bw) * .7) solid #111; border-radius:20% 20% 50% 50%; }
  .bx-kitty .bx-mouth { top:47%; width:20%; height:9%; z-index:5; }
  .bx-kitty .bx-mouth::before { left:8%; right:auto; width:22%; height:36%; background:#fff; clip-path:polygon(0 0, 100% 0, 50% 100%); }   /* little fangs */
  .bx-kitty .bx-mouth::after { left:auto; right:8%; width:22%; top:0; bottom:auto; height:36%; background:#fff; border-radius:0; clip-path:polygon(0 0, 100% 0, 50% 100%); }
  .bx-kitty .bx-whisk { position:absolute; top:42%; width:24%; height:9%; z-index:6; border-top:calc(var(--bw) * .6) solid #111; border-bottom:calc(var(--bw) * .6) solid #111; }
  .bx-kitty .bx-whisk.l { left:2%; transform:rotate(8deg); } .bx-kitty .bx-whisk.r { right:2%; transform:rotate(-8deg); }
  .bx-kitty .bx-collar { position:absolute; left:28%; right:28%; top:56%; height:7%; z-index:3; background:#e8173c; border:var(--bw) solid #111; border-radius:99px;
    display:flex; justify-content:center; align-items:center; font-size:calc(var(--bs) * .1); line-height:1; }
  .bx-kitty .bx-collar span { translate:0 45%; }
  .bx-kitty.happy .bx-eye { height:8%; background:none; border-color:#111; border-bottom-color:transparent; border-left-color:transparent; border-right-color:transparent; border-radius:50% 50% 0 0; overflow:visible; }
  .bx-kitty.happy .bx-eye.l { top:26%; } .bx-kitty.happy .bx-eye.r { top:26%; height:8%; }
  .bx-kitty.happy .bx-eye i { display:none; }
  .bx-kitty.happy .bx-in { animation:bx-purr .12s linear infinite alternate; }
  .bx-kitty.angry .bx-ear.l { transform:rotate(-55deg) translate(-10%, 20%); } .bx-kitty.angry .bx-ear.r { transform:rotate(55deg) translate(10%, 20%); }
  .bx-kitty.angry .bx-mouth, .bx-kitty.laugh .bx-mouth { height:14%; width:26%; }
  .bx-kitty.angry .bx-tail { animation-duration:.2s; }
  .bx-hairball { position:absolute; left:50%; top:50%; width:var(--hb); height:var(--hb); margin:calc(var(--hb) / -2) 0 0 calc(var(--hb) / -2); z-index:20; border-radius:50%;
    background:radial-gradient(circle at 35% 35%, #a67c52, #6b4a2b 70%); border:3px solid #111;
    box-shadow:inset 6px -4px 0 rgba(0,0,0,.2), 0 0 0 3px #6b4a2b, 4px -3px 0 3px #111; }
  @keyframes bx-swish { from { transform:rotate(-12deg); } to { transform:rotate(16deg); } }
  @keyframes bx-purr { from { transform:translate(-1%, 0); } to { transform:translate(1%, -1%); } }
  @keyframes bx-flex { from { transform:rotate(var(--r)); } to { transform:rotate(calc(var(--r) * -.4)) translateY(-6%); } }
  /* The gold banana: the prize for every stage won against Gorilla Boss */
  .bx-gold { filter:sepia(1) saturate(4) hue-rotate(-12deg) brightness(1.15) drop-shadow(0 0 10px #ffd400); }

  /* Octopus Boss: a huge purple octopus with a sailor's cap, big googly eyes, pink cheeks and eight wiggly arms
     covered in suckers (2026-12-05). Moods add "happy" (closed eyes, giggly wiggle). */
  .bx-octopus .bx-tent { position:absolute; top:50%; width:13%; height:46%; z-index:1; background:radial-gradient(circle at 50% 30%, #f7c6ff 0 9%, transparent 11%) 0 0 / 100% 22%, #b45ad9;
    border:var(--bw) solid #111; border-radius:40% 40% 60% 60% / 20% 20% 80% 80%; transform-origin:50% 0; animation:bx-tent .7s ease-in-out infinite alternate; }
  .bx-octopus .bx-tent:nth-child(1) { left:4%; --r:28deg; } .bx-octopus .bx-tent:nth-child(2) { left:15%; --r:16deg; animation-delay:-.1s; }
  .bx-octopus .bx-tent:nth-child(3) { left:27%; --r:6deg; animation-delay:-.2s; } .bx-octopus .bx-tent:nth-child(4) { left:38%; --r:-2deg; animation-delay:-.3s; }
  .bx-octopus .bx-tent:nth-child(5) { left:49%; --r:2deg; animation-delay:-.4s; } .bx-octopus .bx-tent:nth-child(6) { left:60%; --r:-6deg; animation-delay:-.5s; }
  .bx-octopus .bx-tent:nth-child(7) { left:72%; --r:-16deg; animation-delay:-.6s; } .bx-octopus .bx-tent:nth-child(8) { left:83%; --r:-28deg; animation-delay:-.7s; }
  .bx-octopus .bx-head { position:absolute; left:12%; right:12%; top:8%; height:58%; z-index:2; background:radial-gradient(circle at 30% 25%, #e6a3ff, #b45ad9 60%, #8a3db0);
    border:var(--bw) solid #111; border-radius:50% 50% 42% 42% / 60% 60% 40% 40%; }
  .bx-octopus .bx-cap { position:absolute; left:32%; right:32%; top:0; height:14%; z-index:3; background:#fff; border:var(--bw) solid #111; border-radius:50% 50% 10% 10%;
    box-shadow:inset 0 calc(var(--bs) * -.03) 0 #2f6fe0; transform:rotate(-10deg); }
  .bx-octopus .bx-eye.l { left:24%; top:26%; } .bx-octopus .bx-eye.r { left:52%; top:24%; }
  .bx-octopus .bx-cheek { position:absolute; top:46%; width:12%; height:7%; border-radius:50%; background:#ff8fc8; z-index:3; }
  .bx-octopus .bx-cheek.l { left:18%; } .bx-octopus .bx-cheek.r { right:18%; }
  .bx-octopus .bx-mouth { top:48%; width:20%; height:11%; border-radius:50%; }
  .bx-octopus .bx-mouth::before { display:none; }
  .bx-octopus.angry .bx-tent { animation-duration:.2s; }
  @keyframes bx-tent { from { transform:rotate(var(--r)); } to { transform:rotate(calc(var(--r) * -1)) scaleY(.92); } }

  /* Alien Boss: a lime-green alien with a huge head, THREE googly eyes, two bobbly antennae, a silver
     space suit and a ray gun (2026-12-05). Moods add "cry" (tears). */
  .bx-alien .bx-body { position:absolute; left:30%; right:30%; top:62%; bottom:0; background:linear-gradient(90deg, #e2e9ef, #a9b6c2); border:var(--bw) solid #111; border-radius:40% 40% 20% 20%; }
  .bx-alien .bx-body::after { content:"★"; position:absolute; left:0; right:0; top:14%; text-align:center; color:#ff4d6d; font-size:calc(var(--bs) * .1); line-height:1; }
  .bx-alien .bx-arm { position:absolute; top:66%; width:18%; height:8%; background:#8de04a; border:var(--bw) solid #111; border-radius:99px; z-index:1; }
  .bx-alien .bx-arm.l { left:16%; transform:rotate(25deg); } .bx-alien .bx-arm.r { right:14%; transform:rotate(-30deg); }
  .bx-alien .bx-gun { position:absolute; right:2%; top:56%; width:14%; height:9%; z-index:2; background:#ff4d6d; border:var(--bw) solid #111; border-radius:30% 60% 60% 30%; transform:rotate(-30deg); }
  .bx-alien .bx-ant { position:absolute; top:0; width:4%; height:20%; z-index:1; background:#111; border-radius:99px; transform-origin:50% 100%; animation:bx-tent .5s ease-in-out infinite alternate; }
  .bx-alien .bx-ant::after { content:""; position:absolute; left:-150%; top:-30%; width:400%; height:40%; border-radius:50%; background:#ffe14d; border:var(--bw) solid #111; }
  .bx-alien .bx-ant.l { left:32%; --r:-18deg; } .bx-alien .bx-ant.r { right:32%; --r:18deg; animation-delay:-.25s; }
  .bx-alien .bx-head { position:absolute; left:6%; right:6%; top:12%; height:56%; z-index:2; background:radial-gradient(circle at 35% 30%, #c4ff8a, #8de04a 60%, #5aa82a);
    border:var(--bw) solid #111; border-radius:50% 50% 46% 46% / 56% 56% 44% 44%; }
  .bx-alien .bx-eye { width:20%; height:20%; } .bx-alien .bx-eye.l { left:18%; top:30%; } .bx-alien .bx-eye.r { right:18%; top:31%; }
  .bx-alien .bx-eye.mid { left:39%; top:17%; width:22%; height:22%; }
  .bx-alien .bx-mouth { top:51%; width:34%; height:12%; }
  .bx-alien .bx-tear { position:absolute; top:46%; width:5%; height:0; background:#5ec8ff; border-radius:0 0 99px 99px; z-index:6; display:none; }
  .bx-alien .bx-tear.l { left:24%; } .bx-alien .bx-tear.r { left:70%; }
  .bx-alien.cry .bx-tear { display:block; animation:bx-tear .5s linear infinite; } .bx-alien.cry .bx-tear.r { animation-delay:.25s; }
  .bx-alien.cry .bx-mouth { animation:bx-wail .3s ease-in-out infinite alternate; border-radius:50%; width:20%; }
  .bx-alien.cry .bx-mouth::before { display:none; }

  /* Snowman Boss: a giant grumpy snowman with a top hat, a GIANT carrot nose, coal buttons, a stripy scarf
     and stick arms (2026-12-05). Moods add "melt" (squished into a puddle). */
  .bx-snowman .bx-body { position:absolute; left:14%; right:14%; top:46%; bottom:0; background:radial-gradient(circle at 35% 30%, #fff, #dbeaf5 70%); border:var(--bw) solid #111; border-radius:50%; }
  .bx-snowman .bx-body::after { content:""; position:absolute; left:46%; top:22%; width:8%; height:56%;
    background:radial-gradient(circle, #111 0 40%, transparent 44%) 0 0 / 100% 33%; }   /* coal buttons */
  .bx-snowman .bx-arm { position:absolute; top:52%; width:26%; height:3%; z-index:0; background:#6b4320; border-radius:99px; }
  .bx-snowman .bx-arm::after { content:""; position:absolute; top:-180%; width:30%; height:100%; background:#6b4320; border-radius:99px; }
  .bx-snowman .bx-arm.l { left:0; transform:rotate(-30deg); transform-origin:100% 50%; animation:bx-dance-l .5s ease-in-out infinite alternate; } .bx-snowman .bx-arm.l::after { left:10%; transform:rotate(40deg); }
  .bx-snowman .bx-arm.r { right:0; transform:rotate(30deg); transform-origin:0 50%; animation:bx-dance-r .5s ease-in-out infinite alternate; } .bx-snowman .bx-arm.r::after { right:10%; transform:rotate(-40deg); }
  .bx-snowman .bx-head { position:absolute; left:24%; right:24%; top:14%; height:40%; z-index:2; background:radial-gradient(circle at 35% 30%, #fff, #dbeaf5 70%); border:var(--bw) solid #111; border-radius:50%; }
  .bx-snowman .bx-hat { position:absolute; left:32%; right:32%; top:0; height:18%; z-index:4; background:linear-gradient(#222 0 62%, #e8173c 62% 78%, #222 78%); border:var(--bw) solid #111; border-radius:6% 6% 0 0; }
  .bx-snowman .bx-hat::after { content:""; position:absolute; left:-30%; right:-30%; bottom:calc(var(--bw) * -1 - var(--bs) * .03); height:calc(var(--bs) * .04); background:#222; border:var(--bw) solid #111; border-radius:99px; }
  .bx-snowman .bx-eye { width:16%; height:16%; z-index:4; } .bx-snowman .bx-eye.l { left:32%; top:22%; } .bx-snowman .bx-eye.r { left:52%; top:21%; width:13%; height:13%; }
  .bx-snowman .bx-brow { width:14%; height:4%; z-index:5; } .bx-snowman .bx-brow.l { left:32%; top:19%; transform:rotate(18deg); } .bx-snowman .bx-brow.r { left:52%; top:18%; transform:rotate(-18deg); }
  .bx-snowman .bx-nose { position:absolute; left:48%; top:31%; width:40%; height:10%; z-index:5; background:linear-gradient(180deg, #ffa53a, #e86a00);
    clip-path:polygon(0 0, 100% 50%, 0 100%); transform-origin:0 50%; animation:bx-nose 1s ease-in-out infinite alternate; }
  .bx-snowman .bx-mouth { top:41%; width:22%; height:9%; z-index:4; }
  .bx-snowman .bx-scarf { position:absolute; left:26%; right:26%; top:50%; height:8%; z-index:3; border:var(--bw) solid #111; border-radius:99px;
    background:repeating-linear-gradient(90deg, #e8173c 0 14%, #fff 14% 28%); }
  .bx-snowman .bx-scarf::after { content:""; position:absolute; right:12%; top:80%; width:22%; height:260%; border:var(--bw) solid #111; border-radius:4px; transform:rotate(-8deg);
    background:repeating-linear-gradient(180deg, #e8173c 0 25%, #fff 25% 50%); }
  .bx-snowman .bx-drip { position:absolute; top:60%; width:5%; height:0; background:#9fdcff; border-radius:0 0 99px 99px; z-index:6; display:none; }
  .bx-snowman .bx-drip.l { left:26%; } .bx-snowman .bx-drip.r { left:68%; }
  .bx-snowman.hurt .bx-drip, .bx-snowman.melt .bx-drip { display:block; animation:bx-tear .5s linear infinite; } .bx-snowman .bx-drip.r { animation-delay:.25s; }
  @keyframes bx-nose { from { transform:rotate(-4deg); } to { transform:rotate(6deg) scaleX(1.06); } }
  .bx-melt { position:absolute; left:2%; right:2%; bottom:0; height:16%; z-index:0; background:radial-gradient(ellipse at 50% 40%, #e9f7ff, #9fdcff 70%); border:3px solid #111; border-radius:50%; }

  /* Crabby Boss: a grumpy red hermit crab living in a wobbly sandcastle (its shell), googly eyes up on stalks,
     angry brows, a toothy scowl, huge snappy claws and little legs (2026-12-09). Moods add "cry" (tears). */
  .bx-crab .bx-castle { position:absolute; left:20%; right:20%; top:6%; height:46%; z-index:0; transform-origin:50% 100%; animation:bx-wobble 1.4s ease-in-out infinite alternate;
    filter:drop-shadow(var(--bw) 0 0 #111) drop-shadow(calc(var(--bw) * -1) 0 0 #111) drop-shadow(0 calc(var(--bw) * -1) 0 #111); }
  .bx-crab .bx-castle::before { content:""; position:absolute; inset:0; background:radial-gradient(ellipse at 50% 100%, #8a5a1f 0 13%, transparent 14%) 0 0 / 100% 100%,
      radial-gradient(circle, #c98d3a 0 7%, transparent 8%) 0 0 / 22% 26%, linear-gradient(#f7d58a, #e2ae55);
    clip-path:polygon(0 100%, 0 16%, 14% 16%, 14% 0, 30% 0, 30% 16%, 42% 16%, 42% 0, 58% 0, 58% 16%, 70% 16%, 70% 0, 86% 0, 86% 16%, 100% 16%, 100% 100%); }
  .bx-crab .bx-flag { position:absolute; left:49%; top:-10%; width:2.4%; height:17%; z-index:0; background:#6b4320; border-radius:99px; }
  .bx-crab .bx-flag::after { content:""; position:absolute; left:100%; top:0; width:420%; height:42%; background:#ff4d6d; clip-path:polygon(0 0, 100% 50%, 0 100%); animation:bx-flap .4s ease-in-out infinite alternate; transform-origin:0 50%; }
  .bx-crab .bx-stalk { position:absolute; top:22%; width:6.5%; height:26%; z-index:1; background:#e8452a; border:calc(var(--bw) * .8) solid #111; border-radius:99px; }
  .bx-crab .bx-stalk.l { left:33%; } .bx-crab .bx-stalk.r { left:62%; }
  .bx-crab .bx-eye { width:21%; height:21%; } .bx-crab .bx-eye.l { left:26%; top:9%; } .bx-crab .bx-eye.r { left:53%; top:7%; width:24%; height:24%; }
  .bx-crab .bx-brow { width:18%; height:5%; } .bx-crab .bx-brow.l { left:27%; top:5%; transform:rotate(20deg); } .bx-crab .bx-brow.r { left:56%; top:3%; transform:rotate(-20deg); }
  .bx-crab .bx-body { position:absolute; left:20%; right:20%; top:42%; height:38%; z-index:2; background:radial-gradient(circle at 35% 30%, #ff9a7a, #ff5a3c 55%, #d23a1f);
    border:var(--bw) solid #111; border-radius:50% 50% 44% 44% / 62% 62% 38% 38%; }
  .bx-crab .bx-cheek { position:absolute; top:56%; width:10%; height:6%; border-radius:50%; background:#ffb3c7; z-index:3; }
  .bx-crab .bx-cheek.l { left:26%; } .bx-crab .bx-cheek.r { right:26%; }
  .bx-crab .bx-mouth { top:57%; width:30%; height:13%; }
  .bx-crab .bx-claw { position:absolute; top:30%; width:30%; height:32%; z-index:3; }
  .bx-crab .bx-claw.l { left:-2%; } .bx-crab .bx-claw.r { right:-2%; transform:scaleX(-1); }
  .bx-crab .bx-claw i { position:absolute; background:radial-gradient(circle at 40% 30%, #ff9a7a, #e8452a 70%); border:var(--bw) solid #111; }
  .bx-crab .bx-claw i.a { left:0; top:0; width:92%; height:58%; border-radius:60% 60% 30% 70% / 70% 70% 30% 50%; transform-origin:85% 95%; animation:bx-snap .5s ease-in-out infinite alternate; }
  .bx-crab .bx-claw i.b { left:8%; top:56%; width:72%; height:36%; border-radius:50% 40% 50% 60%; }
  .bx-crab .bx-claw i.c { left:62%; top:46%; width:46%; height:30%; border-radius:99px; transform:rotate(30deg); }   /* the arm, into the body */
  .bx-crab.angry .bx-claw i.a { animation-duration:.12s; }
  .bx-crab .bx-leg { position:absolute; top:62%; width:20%; height:7.5%; z-index:1; background:#e8452a; border:calc(var(--bw) * .8) solid #111; border-radius:99px; }
  .bx-crab .bx-leg.l { left:8%; transform-origin:100% 50%; } .bx-crab .bx-leg.r { right:8%; transform-origin:0 50%; }   /* (inner ends tucked under the body) */
  .bx-crab .bx-leg.l.a { transform:rotate(-10deg); } .bx-crab .bx-leg.l.b { top:68%; transform:rotate(-24deg); } .bx-crab .bx-leg.l.c { top:73%; transform:rotate(-40deg); }
  .bx-crab .bx-leg.r.a { transform:rotate(10deg); } .bx-crab .bx-leg.r.b { top:68%; transform:rotate(24deg); } .bx-crab .bx-leg.r.c { top:73%; transform:rotate(40deg); }
  .bx-crab .bx-tear { position:absolute; top:28%; width:5%; height:0; background:#5ec8ff; border-radius:0 0 99px 99px; z-index:6; display:none; }
  .bx-crab .bx-tear.l { left:30%; } .bx-crab .bx-tear.r { left:62%; }
  .bx-crab.cry .bx-tear { display:block; animation:bx-tear .5s linear infinite; } .bx-crab.cry .bx-tear.r { animation-delay:.25s; }
  .bx-crab.cry .bx-mouth { animation:bx-wail .3s ease-in-out infinite alternate; border-radius:50%; width:20%; }
  .bx-crab.cry .bx-mouth::before { display:none; }
  @keyframes bx-wobble { from { transform:rotate(-2.5deg); } to { transform:rotate(2.5deg); } }
  @keyframes bx-flap { from { transform:scaleY(1); } to { transform:scaleY(.6) skewY(8deg); } }
  @keyframes bx-snap { from { transform:rotate(-14deg); } to { transform:rotate(8deg); } }

  /* Coach Walrus: a big bossy walrus in a blue tracksuit and a red cap, a GIANT moustache over two tusks, a
     whistle on a red cord and a clipboard under his flipper (2026-12-09). Moods add "cry" (tears). */
  .bx-walrus .bx-body { position:absolute; left:12%; right:12%; top:46%; bottom:0; border:var(--bw) solid #111; border-radius:46% 46% 18% 18%;
    background:linear-gradient(90deg, #2f6fe0 0 9%, #fff 9% 14%, #2f6fe0 14% 86%, #fff 86% 91%, #2f6fe0 91%); }
  .bx-walrus .bx-body::after { content:""; position:absolute; left:48.5%; width:3%; top:22%; bottom:0; background:#cfd8e3; }   /* zip */
  .bx-walrus .bx-arm { position:absolute; top:56%; width:24%; height:13%; z-index:1; background:#8a6a55; border:var(--bw) solid #111; border-radius:99px; }
  .bx-walrus .bx-arm.l { left:2%; transform:rotate(28deg); }
  .bx-walrus .bx-arm.r { right:0; transform-origin:0 50%; animation:bx-dance-r .5s ease-in-out infinite alternate; }
  .bx-walrus .bx-clip { position:absolute; left:2%; top:60%; width:19%; height:27%; z-index:2; background:#a0703a; border:var(--bw) solid #111; border-radius:8%; transform:rotate(-8deg); }
  .bx-walrus .bx-clip::before { content:""; position:absolute; inset:16% 12% 10%; background:repeating-linear-gradient(#fff 0 22%, #9bb 22% 28%); }
  .bx-walrus .bx-clip::after { content:""; position:absolute; left:30%; right:30%; top:-6%; height:16%; background:#cfd8e3; border:calc(var(--bw) * .7) solid #111; border-radius:3px; }
  .bx-walrus .bx-head { position:absolute; left:17%; right:17%; top:7%; height:50%; z-index:2; background:radial-gradient(circle at 35% 30%, #c49c80, #9b7a62 55%, #7d5d48);
    border:var(--bw) solid #111; border-radius:50% 50% 44% 44%; }
  .bx-walrus .bx-cap { position:absolute; left:27%; right:27%; top:0; height:15%; z-index:4; background:#e8173c; border:var(--bw) solid #111; border-radius:55% 55% 6% 6%; }
  .bx-walrus .bx-cap::after { content:""; position:absolute; left:-12%; right:-12%; bottom:calc(var(--bs) * -.03); height:calc(var(--bs) * .05); background:#b30f2c; border:var(--bw) solid #111; border-radius:50%; }
  .bx-walrus .bx-eye { width:15%; height:15%; z-index:4; } .bx-walrus .bx-eye.l { left:32%; top:19%; } .bx-walrus .bx-eye.r { left:53%; top:18%; width:17%; height:17%; }
  .bx-walrus .bx-brow { width:15%; height:5%; z-index:5; background:#4a3122; } .bx-walrus .bx-brow.l { left:31%; top:16%; transform:rotate(12deg); } .bx-walrus .bx-brow.r { left:54%; top:14%; transform:rotate(-12deg); }
  .bx-walrus .bx-nose { position:absolute; left:43%; top:31%; width:14%; height:6%; z-index:6; background:#3a241a; border-radius:50%; }
  .bx-walrus .bx-stache { position:absolute; left:23%; right:23%; top:34%; height:14%; z-index:5; background:#5a3b28; border:var(--bw) solid #111;
    border-radius:50% 50% 40% 40% / 75% 75% 25% 25%; animation:bx-stache .6s ease-in-out infinite alternate; transform-origin:50% 0; }
  .bx-walrus .bx-tusk { position:absolute; top:44%; width:7%; height:21%; z-index:4; background:#fffbe8; border:var(--bw) solid #111; border-radius:30% 30% 50% 50% / 10% 10% 90% 90%; }
  .bx-walrus .bx-tusk.l { left:36%; transform:rotate(6deg); } .bx-walrus .bx-tusk.r { left:57%; transform:rotate(-6deg); }
  .bx-walrus .bx-mouth { top:47%; width:13%; height:9%; z-index:3; }
  .bx-walrus .bx-mouth::before { display:none; }
  .bx-walrus .bx-cord { position:absolute; left:35%; right:35%; top:55%; height:13%; z-index:3; border:calc(var(--bw) * .9) solid #e8173c; border-top:0; border-radius:0 0 50% 50%; }
  .bx-walrus .bx-cord::after { content:""; position:absolute; left:34%; bottom:-50%; width:32%; height:62%; background:linear-gradient(#f4f7fa, #a9b6c2); border:var(--bw) solid #111; border-radius:30% 30% 40% 40%; }
  .bx-walrus .bx-tear { position:absolute; top:30%; width:5%; height:0; background:#5ec8ff; border-radius:0 0 99px 99px; z-index:7; display:none; }
  .bx-walrus .bx-tear.l { left:36%; } .bx-walrus .bx-tear.r { left:60%; }
  .bx-walrus.cry .bx-tear { display:block; animation:bx-tear .5s linear infinite; } .bx-walrus.cry .bx-tear.r { animation-delay:.25s; }
  .bx-walrus.cry .bx-mouth { animation:bx-wail .3s ease-in-out infinite alternate; border-radius:50%; }
  .bx-walrus.laugh .bx-mouth { height:14%; }
  @keyframes bx-stache { from { transform:scaleX(1); } to { transform:scaleX(1.08) rotate(2deg); } }

  /* ---------- Costumes (2026-12-11, your idea: every boss is two nouns, like Coach Walrus) ----------
     Every part touches the body it belongs to. Games that move parts by class still find them (.bx-hat, .bx-castle). */
  /* Banana Ninja: a red ninja mask across the eyes, its two tails flapping out behind (no crown any more) */
  .bx-banana .bx-mask { position:absolute; left:20%; top:28%; width:68%; height:17%; z-index:2; background:#e8173c; border:var(--bw) solid #111; border-radius:40% 50% 40% 50%; transform:rotate(-6deg); }
  .bx-banana .bx-mask::before, .bx-banana .bx-mask::after { content:""; position:absolute; left:94%; top:4%; width:34%; height:44%; z-index:-1; background:#e8173c; border:var(--bw) solid #111;
    border-radius:0 99px 99px 0; transform-origin:0 50%; animation:bx-tails .35s ease-in-out infinite alternate; }
  .bx-banana .bx-mask::after { top:46%; width:28%; animation-delay:-.17s; --t:30deg; }
  @keyframes bx-tails { from { transform:rotate(calc(var(--t, 8deg) - 10deg)); } to { transform:rotate(calc(var(--t, 8deg) + 18deg)); } }
  /* Business Baby: a navy suit, a white shirt and a red tie (no bib), and a briefcase */
  .bx-baby .bx-body { background:#2b3a67; }
  .bx-baby .bx-body::after { left:30%; width:40%; top:-4%; height:62%; background:#fff; border:0; border-radius:0; clip-path:polygon(0 0, 100% 0, 50% 100%); }
  .bx-baby .bx-tie { position:absolute; left:43%; width:14%; top:14%; height:66%; z-index:1; background:#e8173c; border:calc(var(--bw) * .7) solid #111; border-radius:20% 20% 50% 50% / 10% 10% 30% 30%; }
  .bx-baby .bx-case { position:absolute; left:70%; top:80%; width:22%; height:17%; z-index:3; background:linear-gradient(#a0703a 0 45%, #8a5a2b 45% 55%, #a0703a 55%); border:var(--bw) solid #111; border-radius:12%; }
  .bx-baby .bx-case::before { content:""; position:absolute; left:30%; right:30%; top:-38%; height:38%; border:var(--bw) solid #111; border-bottom:0; border-radius:8px 8px 0 0; }
  .bx-baby .bx-case::after { content:""; position:absolute; left:44%; top:38%; width:12%; height:24%; background:#ffd000; border-radius:2px; }
  /* Disco Robot: a mirror-ball head (and antenna ball), glinting, and a sparkly purple sequin body */
  .bx-robot .bx-head { background:radial-gradient(circle at 26% 22%, #fff 0 5%, transparent 6%),
      repeating-linear-gradient(0deg, rgba(50,50,80,.5) 0 2.5%, transparent 2.5% 14%), repeating-linear-gradient(90deg, rgba(50,50,80,.5) 0 2.5%, transparent 2.5% 14%),
      linear-gradient(135deg, #f7f9ff, #bfc8da 35%, #ffd6f2 55%, #bfe8ff 75%, #eef2f7); }
  .bx-robot .bx-head::after { background:radial-gradient(circle at 35% 30%, #fff 0 14%, transparent 16%), repeating-linear-gradient(0deg, #777 0 10%, transparent 10% 30%), repeating-linear-gradient(90deg, #777 0 10%, transparent 10% 30%), #d9e0ea; animation:bx-spin 2s linear infinite; }
  .bx-robot .bx-body { background:radial-gradient(circle, #ffd6ff 0 16%, transparent 22%) 0 0 / 16% 22%, linear-gradient(90deg, #a24ad9, #7a2fb5); }
  .bx-robot .bx-arm { background:#a24ad9; }
  .bx-robot .bx-glint { position:absolute; z-index:3; width:12%; height:12%; background:#fff; clip-path:polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%);
    animation:bx-glint .8s ease-in-out infinite alternate; }
  .bx-robot .bx-glint.a { left:10%; top:8%; } .bx-robot .bx-glint.b { left:77%; top:44%; width:9%; height:9%; animation-delay:-.4s; }
  @keyframes bx-glint { from { transform:scale(.3) rotate(0); opacity:.4; } to { transform:scale(1.1) rotate(45deg); opacity:1; } }
  /* Gorilla Wrestler: a red wrestling mask (white trim round the face, a white stripe, gold flashes) and a red singlet with straps */
  .bx-gorilla .bx-head { background:#e8173c; overflow:hidden; }
  .bx-gorilla .bx-head::before { content:""; position:absolute; left:42%; width:16%; top:-2%; height:40%; background:#fff; clip-path:polygon(0 0, 100% 0, 80% 100%, 50% 70%, 20% 100%); }
  .bx-gorilla .bx-head::after { content:""; position:absolute; inset:20% -4% 0; background:radial-gradient(ellipse at 6% 60%, #ffd000 0 14%, transparent 15%), radial-gradient(ellipse at 94% 60%, #ffd000 0 14%, transparent 15%); }
  .bx-gorilla .bx-face { box-shadow:0 0 0 calc(var(--bs) * .018) #fff, 0 0 0 calc(var(--bs) * .018 + var(--bw)) #111; }
  .bx-gorilla .bx-suit { position:absolute; left:22%; right:22%; top:42%; bottom:0; z-index:1; filter:drop-shadow(var(--bw) 0 0 #111) drop-shadow(calc(var(--bw) * -1) 0 0 #111) drop-shadow(0 calc(var(--bw) * -1) 0 #111); }
  .bx-gorilla .bx-suit::before { content:""; position:absolute; inset:0; background:#e8173c;
    clip-path:polygon(0 100%, 2% 38%, 16% 30%, 20% 0, 32% 0, 32% 30%, 68% 30%, 68% 0, 80% 0, 84% 30%, 98% 38%, 100% 100%); }
  /* Princess Kitty: a gold tiara with a pink jewel between her ears, and a pink royal cape with a spotty white trim */
  .bx-kitty .bx-tiara { position:absolute; left:34%; right:34%; top:3%; height:11%; z-index:3; filter:drop-shadow(var(--bw) 0 0 #111) drop-shadow(calc(var(--bw) * -1) 0 0 #111) drop-shadow(0 calc(var(--bw) * -1) 0 #111); }
  .bx-kitty .bx-tiara::before { content:""; position:absolute; inset:0; background:radial-gradient(circle at 50% 62%, #ff4fa3 0 13%, transparent 15%), linear-gradient(#ffe066, #e6b800);
    clip-path:polygon(0 100%, 4% 30%, 25% 62%, 50% 0, 75% 62%, 96% 30%, 100% 100%); }
  .bx-kitty .bx-cape { position:absolute; left:12%; right:12%; top:52%; bottom:0; z-index:0; background:linear-gradient(transparent 82%, #fff 82%), #ff7ac0;
    border:var(--bw) solid #111; border-radius:30% 30% 12% 12%; }
  .bx-kitty .bx-cape::after { content:""; position:absolute; left:0; right:0; bottom:2%; height:14%; background:radial-gradient(circle, #111 0 18%, transparent 22%) 0 0 / 14% 100%; }
  /* Pirate Octopus: a black pirate hat with a skull and gold trim, an eye patch, and a hook on one arm */
  .bx-octopus .bx-cap { left:20%; right:20%; top:0; height:19%; background:none; border:0; border-radius:0; box-shadow:none; transform:rotate(-6deg); filter:drop-shadow(var(--bw) 0 0 #111) drop-shadow(calc(var(--bw) * -1) 0 0 #111) drop-shadow(0 calc(var(--bw) * -1) 0 #111); }
  .bx-octopus .bx-cap::before { content:""; position:absolute; inset:0; background:linear-gradient(#222 0 80%, #ffd000 80%);
    clip-path:polygon(0 100%, 8% 34%, 30% 48%, 50% 0, 70% 48%, 92% 34%, 100% 100%); }
  .bx-octopus .bx-cap::after { content:""; position:absolute; left:43%; top:38%; width:14%; height:30%; border-radius:50% 50% 40% 40%;
    background:radial-gradient(circle at 32% 45%, #222 0 16%, transparent 18%), radial-gradient(circle at 68% 45%, #222 0 16%, transparent 18%), #fff; }
  .bx-octopus .bx-patch { position:absolute; left:53%; top:25%; width:20%; height:20%; z-index:5; background:#1b1b22; border:var(--bw) solid #111; border-radius:40% 40% 50% 50%; }
  .bx-octopus .bx-patch::before { content:""; position:absolute; left:-120%; right:-60%; top:-30%; height:16%; background:#1b1b22; transform:rotate(-24deg); transform-origin:60% 50%; z-index:-1; }
  .bx-octopus .bx-tent:nth-child(8)::after { content:""; position:absolute; left:6%; bottom:-22%; width:80%; height:26%; border:calc(var(--bs) * .02) solid #c9d1d9; border-top:0; border-left-color:transparent;
    border-radius:0 0 60% 60%; filter:drop-shadow(0 0 1px #111) drop-shadow(0 0 1px #111); }
  .bx-octopus .bx-tent:nth-child(8)::before { content:""; position:absolute; left:4%; right:4%; bottom:-6%; height:10%; background:#8a5a2b; border:calc(var(--bw) * .7) solid #111; border-radius:4px; }
  /* Astronaut Alien: a round glass space helmet over the head (antennae inside), with a grey collar ring */
  .bx-alien .bx-helmet { position:absolute; left:0; right:0; top:-8%; height:82%; z-index:8; pointer-events:none; border:var(--bw) solid #111; border-radius:50%;
    background:radial-gradient(ellipse at 28% 20%, rgba(255,255,255,.85) 0 7%, transparent 8%), radial-gradient(ellipse at 76% 30%, rgba(255,255,255,.5) 0 3%, transparent 4%), rgba(190,235,255,.18);
    box-shadow:inset 0 0 0 calc(var(--bs) * .012) rgba(255,255,255,.55); }
  .bx-alien .bx-ant { top:4%; height:15%; }   /* (shorter, so the bobbles stay inside the helmet) */
  .bx-alien .bx-helmet::after { content:""; position:absolute; left:27%; right:27%; bottom:-6%; height:10%; background:linear-gradient(#e2e9ef, #8a98a6); border:var(--bw) solid #111; border-radius:99px; }
  /* Snowman Wizard: a tall purple starry wizard hat (still .bx-hat, so the games knock it off) and a magic wand in his twig hand */
  .bx-snowman .bx-hat { left:30%; right:30%; top:-4%; height:24%; background:none; border:0; border-radius:0; transform:rotate(8deg); transform-origin:50% 100%; filter:drop-shadow(var(--bw) 0 0 #111) drop-shadow(calc(var(--bw) * -1) 0 0 #111) drop-shadow(0 calc(var(--bw) * -1) 0 #111); }
  .bx-snowman .bx-hat::before { content:""; position:absolute; left:8%; right:8%; top:0; bottom:10%; clip-path:polygon(56% 0, 100% 100%, 0 100%);
    background:radial-gradient(circle at 38% 70%, #ffe14d 0 5%, transparent 6%), radial-gradient(circle at 64% 48%, #ffe14d 0 4%, transparent 5%), radial-gradient(circle at 56% 84%, #fff 0 3%, transparent 4%), linear-gradient(90deg, #7a3fd1, #5a2aa8); }
  .bx-snowman .bx-hat::after { left:-22%; right:-22%; bottom:0; height:calc(var(--bs) * .045); background:#5a2aa8; border:0; }
  .bx-snowman .bx-wand { position:absolute; left:84%; bottom:40%; width:calc(var(--bs) * .028); height:calc(var(--bs) * .2); background:linear-gradient(#fff 0 18%, #222 18%); border:calc(var(--bw) * .6) solid #111; border-radius:99px; transform:rotate(14deg); transform-origin:50% 100%; }
  .bx-snowman .bx-wand::after { content:""; position:absolute; left:50%; top:calc(var(--bs) * -.06); width:calc(var(--bs) * .1); height:calc(var(--bs) * .1); margin-left:calc(var(--bs) * -.05); background:#ffe14d;
    clip-path:polygon(50% 0, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%); animation:bx-glint .6s ease-in-out infinite alternate; }
  /* Crab King: a gold crown on his head between the eye stalks, and a royal purple flag on his castle */
  .bx-crab .bx-crown { position:absolute; left:40%; width:21%; top:30%; height:14%; z-index:3; filter:drop-shadow(var(--bw) 0 0 #111) drop-shadow(calc(var(--bw) * -1) 0 0 #111) drop-shadow(0 calc(var(--bw) * -1) 0 #111); }
  .bx-crab .bx-crown::before { content:""; position:absolute; inset:0;
    background:radial-gradient(circle at 50% 66%, #2f6fe0 0 12%, transparent 14%), radial-gradient(circle at 20% 72%, #ff4d6d 0 9%, transparent 11%), radial-gradient(circle at 80% 72%, #ff4d6d 0 9%, transparent 11%), linear-gradient(#ffe066, #e6b800);
    clip-path:polygon(0 100%, 0 20%, 22% 52%, 50% 0, 78% 52%, 100% 20%, 100% 100%); }
  .bx-crab .bx-flag::after { background:#8a3db0; }

  /* Happy (closed, smiling eyes) for the new bosses */
  .bx-octopus.happy .bx-eye, .bx-alien.happy .bx-eye, .bx-snowman.happy .bx-eye, .bx-crab.happy .bx-eye, .bx-walrus.happy .bx-eye { height:7%; background:none; border-bottom-color:transparent; border-left-color:transparent; border-right-color:transparent; border-radius:50% 50% 0 0; }
  .bx-octopus.happy .bx-eye i, .bx-alien.happy .bx-eye i, .bx-snowman.happy .bx-eye i, .bx-crab.happy .bx-eye i, .bx-walrus.happy .bx-eye i { display:none; }
  .bx-octopus.happy .bx-in { animation:bx-laugh .25s ease-in-out infinite alternate; }

  /* Dead: X eyes */
  .bx-boss.dead .bx-eye { background:#fff; }
  .bx-boss.dead .bx-eye i { left:12%; top:42%; width:76%; height:16%; border-radius:2px; transform:rotate(45deg); animation:none; box-shadow:none; }
  .bx-boss.dead .bx-eye::after { content:""; position:absolute; left:12%; top:42%; width:76%; height:16%; background:#111; transform:rotate(-45deg); }
  .bx-baby.calm.dead .bx-eye::after { display:none; }

  /* ---------- A cut-scene over the game area ---------- */
  .bx-scene { position:absolute; inset:0; z-index:20; overflow:hidden; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px;
    background:radial-gradient(circle at 50% 45%, var(--bc) 0, var(--bd) 55%, #1a0d2e 100%); border-radius:18px; }
  .bx-scene::before { content:""; position:absolute; inset:-50%; background:repeating-conic-gradient(rgba(255,255,255,.12) 0 10deg, transparent 10deg 20deg); animation:bx-spin 14s linear infinite; }
  .bx-scene > * { position:relative; }
  .bx-scene .bx-stagewrap { position:relative; }
  .bx-scene.bx-dark { background:radial-gradient(circle at 50% 50%, #3a3a5a 0, #15152a 45%, #05050f 100%); }   /* the mystery boss: a spotlight in the dark */
  .bx-shadow { filter:brightness(0) drop-shadow(0 0 14px rgba(255,255,255,.55)); }
  .bx-sub { font-size:clamp(2rem, 9vw, 3.4rem); color:#ffd400; -webkit-text-stroke:2px #111; text-shadow:0 5px 0 #111; animation:bx-qq .6s steps(2) infinite; }
  @keyframes bx-qq { 50% { opacity:.35; } }
  .bx-name { white-space:pre-line; }
  .bx-name { font-size:clamp(1.6rem, 7vw, 2.6rem); color:#fff; -webkit-text-stroke:2px #111; text-shadow:0 5px 0 #111; letter-spacing:1px; text-align:center; }
  .bx-warn { position:absolute; left:-10%; right:-10%; height:46px; display:flex; align-items:center; justify-content:center; font-size:1.7rem; color:#111;
    background:repeating-linear-gradient(-45deg, #ffd400 0 22px, #111 22px 44px); border-block:4px solid #111; z-index:2; }
  .bx-warn span { background:#ffd400; padding:0 12px; border:4px solid #111; border-radius:10px; animation:bx-flash .3s steps(2) infinite; }
  .bx-warn.top { top:6%; } .bx-warn.bot { bottom:6%; }
  .bx-drop { animation:bx-drop .7s cubic-bezier(.5,0,.75,.6) both; }
  .bx-hp { display:flex; align-items:center; gap:8px; padding:6px 10px; background:#fff; border:4px solid #111; border-radius:14px; box-shadow:0 5px 0 #111; z-index:3; }
  .bx-hp .seg { width:clamp(34px, 9vw, 52px); height:22px; border:3px solid #111; border-radius:6px; background:var(--hc, #e01b3c); box-shadow:inset 0 -6px 0 rgba(0,0,0,.18); transition:background .3s, transform .3s; }
  .bx-hp .seg.gone { background:#ddd; transform:scale(.8); }
  .bx-hp .seg.hit { animation:bx-seg .6s ease-out forwards; }
  .bx-hp .ico { font-size:1.4rem; }
  /* Yours and the boss's are easy to tell apart (the teacher found them confusing): the boss's bar is in ITS colour, at the
     top, with its icon; your red hearts are in a white YOU panel with your monster's face, at the bottom, well apart */
  .bx-hp .lbl, .bx-you .lbl { font-size:1rem; letter-spacing:1px; }
  .bx-you { display:flex; align-items:center; gap:10px; margin-top:16px; padding:6px 14px; background:#fff; border:4px solid #111; border-radius:16px; box-shadow:0 5px 0 #111; z-index:3; }
  .bx-you .ms { flex:none; }
  .bx-hearts { display:flex; gap:6px; font-size:1.9rem; z-index:3; }
  .bx-hearts .broke { animation:bx-broke .6s ease-out; }
  .bx-score { display:flex; align-items:center; gap:14px; padding:8px 16px; background:#fff; border:5px solid #111; border-radius:18px; box-shadow:0 6px 0 #111; font-size:2.4rem; z-index:3; }
  .bx-score .side { display:flex; flex-direction:column; align-items:center; font-size:.9rem; gap:2px; }
  .bx-score .pips { display:flex; gap:4px; }
  .bx-score .pip { width:22px; height:22px; border-radius:50%; border:3px solid #111; background:#eee; }
  .bx-score .pip.on { background:#4dd36b; } .bx-score .side.boss .pip.on { background:#ff4d6d; }
  .bx-score .pip.new { animation:bx-pip .5s ease-out; }
  .bx-slash { position:absolute; left:50%; top:50%; width:150%; height:12px; margin:-6px 0 0 -75%; background:#fff; border-radius:99px; box-shadow:0 0 18px #fff, 0 0 4px #9ff;
    transform:rotate(-30deg) scaleX(0); animation:bx-slash .35s ease-out forwards; z-index:6; }
  .bx-fly { position:absolute; left:50%; top:50%; font-size:var(--fs, 2rem); line-height:1; pointer-events:none; z-index:7; transform:translate(-50%, -50%); }
  .bx-half { position:absolute; inset:0; }

  @keyframes bx-bob { from { transform:translateY(0) scale(1, 1); } to { transform:translateY(-4%) scale(.97, 1.03); } }
  @keyframes bx-laugh { from { transform:translateY(0) rotate(-6deg) scale(1.02); } to { transform:translateY(-6%) rotate(6deg) scale(1.1); } }
  @keyframes bx-hurt { 0%, 100% { transform:translateX(0); } 25% { transform:translateX(-6%) rotate(-4deg); } 75% { transform:translateX(6%) rotate(4deg); } }
  @keyframes bx-angry { 0%, 100% { transform:translate(0, 0); } 25% { transform:translate(-2%, 1%); } 75% { transform:translate(2%, -1%); } }
  @keyframes bx-sleep { from { transform:rotate(-3deg); } to { transform:rotate(3deg) translateY(2%); } }
  @keyframes bx-roll { 0% { transform:translate(-30%, -20%); } 50% { transform:translate(30%, 10%); } 100% { transform:translate(0, 30%); } }
  @keyframes bx-wail { from { transform:translateX(-50%) scale(1, .85); } to { transform:translateX(-50%) scale(1.1, 1.15); } }
  @keyframes bx-tear { 0% { height:0; opacity:1; } 80% { height:46%; opacity:1; } 100% { height:50%; opacity:0; } }
  @keyframes bx-blink { 50% { filter:brightness(1.8); } }
  @keyframes bx-dance-l { from { transform:rotate(-40deg); } to { transform:rotate(30deg); } }
  @keyframes bx-dance-r { from { transform:rotate(40deg); } to { transform:rotate(-30deg); } }
  @keyframes bx-word { from { opacity:1; transform:translate(-50%, -50%) rotate(-8deg) scale(.4); } 25% { transform:translate(-50%, -60%) rotate(-8deg) scale(1.15); }
    75% { opacity:1; } to { opacity:0; transform:translate(-50%, -90%) rotate(-8deg) scale(1); } }
  @keyframes bx-spin { to { transform:rotate(360deg); } }
  @keyframes bx-flash { 50% { background:#ff4d6d; color:#fff; } }
  @keyframes bx-drop { 0% { transform:translateY(-160%) scale(.6); } 75% { transform:translateY(0) scale(1.15, .85); } 100% { transform:none; } }
  @keyframes bx-seg { 0% { transform:scale(1.3); background:#fff; } 100% { transform:scale(.8); background:#ddd; } }
  @keyframes bx-broke { 0% { transform:scale(1.6) rotate(-20deg); } 100% { transform:none; } }
  @keyframes bx-pip { 0% { transform:scale(2); } 100% { transform:none; } }
  @keyframes bx-slash { 60% { transform:rotate(-30deg) scaleX(1); opacity:1; } 100% { transform:rotate(-30deg) scaleX(1); opacity:0; } }
  @media (prefers-reduced-motion: reduce) { .bx-in, .bx-scene::before, .bx-eye i, .bx-tear, .bx-drop, .bx-robot .bx-arm { animation:none !important; } }
  `;
  let cssDone = false;
  function injectCss() {
    if (cssDone) return;
    cssDone = true;
    const s = document.createElement("style");
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  const PARTS = {
    banana: '<div class="bx-arm l"></div><div class="bx-arm r"></div><div class="bx-body"></div><div class="bx-mask"></div>' +
      '<div class="bx-brow l"></div><div class="bx-brow r"></div><div class="bx-eye l"><i></i></div><div class="bx-eye r big"><i></i></div><div class="bx-mouth"></div>',
    baby: '<div class="bx-body"><i class="bx-tie"></i></div><div class="bx-case"></div><div class="bx-ear l"></div><div class="bx-ear r"></div><div class="bx-head"></div>' +
      '<div class="bx-eye l big"><i></i></div><div class="bx-eye r"><i></i></div><div class="bx-cheek l"></div><div class="bx-cheek r"></div>' +
      '<div class="bx-mouth"></div><div class="bx-tear l"></div><div class="bx-tear r"></div>',
    robot: '<div class="bx-arm l"></div><div class="bx-arm r"></div><div class="bx-body"></div><div class="bx-head"></div><div class="bx-glint a"></div><div class="bx-glint b"></div>' +
      '<div class="bx-eye l big"><i></i></div><div class="bx-eye r"><i></i></div><div class="bx-mouth"></div>',
    gorilla: '<div class="bx-arm l"></div><div class="bx-arm r"></div><div class="bx-body"></div><div class="bx-suit"></div><div class="bx-belt">🍌</div><div class="bx-head"></div>' +
      '<div class="bx-face"></div><div class="bx-brow uni"></div><div class="bx-eye l big"><i></i></div><div class="bx-eye r"><i></i></div>' +
      '<div class="bx-nose"></div><div class="bx-mouth"></div><div class="bx-tear l"></div><div class="bx-tear r"></div><div class="bx-mud"></div>',
    kitty: '<div class="bx-cape"></div><div class="bx-tail"></div><div class="bx-body"></div><div class="bx-paw l"></div><div class="bx-paw r"></div><div class="bx-ear l"><i></i></div><div class="bx-ear r"><i></i></div>' +
      '<div class="bx-head"></div><div class="bx-eye l big"><i></i></div><div class="bx-eye r"><i></i></div><div class="bx-nose"></div><div class="bx-mouth"></div>' +
      '<div class="bx-whisk l"></div><div class="bx-whisk r"></div><div class="bx-collar"><span>💎</span></div><div class="bx-tiara"></div>',
    octopus: '<div class="bx-tent"></div>'.repeat(8) + '<div class="bx-head"></div><div class="bx-cap"></div>' +
      '<div class="bx-eye l big"><i></i></div><div class="bx-eye r"><i></i></div><div class="bx-patch"></div><div class="bx-cheek l"></div><div class="bx-cheek r"></div><div class="bx-mouth"></div>',
    alien: '<div class="bx-ant l"></div><div class="bx-ant r"></div><div class="bx-arm l"></div><div class="bx-arm r"></div><div class="bx-body"></div><div class="bx-gun"></div><div class="bx-head"></div>' +
      '<div class="bx-eye l"><i></i></div><div class="bx-eye mid big"><i></i></div><div class="bx-eye r"><i></i></div><div class="bx-mouth"></div><div class="bx-tear l"></div><div class="bx-tear r"></div><div class="bx-helmet"></div>',
    snowman: '<div class="bx-arm l"></div><div class="bx-arm r"><i class="bx-wand"></i></div><div class="bx-body"></div><div class="bx-head"></div><div class="bx-scarf"></div><div class="bx-hat"></div>' +
      '<div class="bx-brow l"></div><div class="bx-brow r"></div><div class="bx-eye l big"><i></i></div><div class="bx-eye r"><i></i></div><div class="bx-nose"></div><div class="bx-mouth"></div>' +
      '<div class="bx-drip l"></div><div class="bx-drip r"></div>',
    crab: '<div class="bx-flag"></div><div class="bx-castle"></div>' + ["l a", "l b", "l c", "r a", "r b", "r c"].map((c) => `<div class="bx-leg ${c}"></div>`).join("") +
      '<div class="bx-stalk l"></div><div class="bx-stalk r"></div><div class="bx-body"></div><div class="bx-crown"></div><div class="bx-claw l"><i class="c"></i><i class="b"></i><i class="a"></i></div>' +
      '<div class="bx-claw r"><i class="c"></i><i class="b"></i><i class="a"></i></div><div class="bx-brow l"></div><div class="bx-brow r"></div>' +
      '<div class="bx-eye l"><i></i></div><div class="bx-eye r big"><i></i></div><div class="bx-cheek l"></div><div class="bx-cheek r"></div><div class="bx-mouth"></div><div class="bx-tear l"></div><div class="bx-tear r"></div>',
    walrus: '<div class="bx-arm l"></div><div class="bx-arm r"></div><div class="bx-body"></div><div class="bx-clip"></div><div class="bx-head"></div><div class="bx-cord"></div><div class="bx-cap"></div>' +
      '<div class="bx-brow l"></div><div class="bx-brow r"></div><div class="bx-eye l"><i></i></div><div class="bx-eye r big"><i></i></div>' +
      '<div class="bx-tusk l"></div><div class="bx-tusk r"></div><div class="bx-mouth"></div><div class="bx-stache"></div><div class="bx-nose"></div><div class="bx-tear l"></div><div class="bx-tear r"></div>',
  };
  // A boss character, `size` px square (a number), or any CSS length ("1.3em", "var(--mz)").
  function el(id, size) {
    injectCss();
    const d = document.createElement("div");
    d.className = `bx-boss bx-${id}`;
    d.style.setProperty("--bs", typeof size === "number" ? `${Math.round(size)}px` : size);
    d.innerHTML = `<div class="bx-in">${PARTS[id]}</div>`;
    d.setAttribute("aria-hidden", "true");
    return d;
  }
  // A little boss holding up a game's sign or target (Boss versions of the battle games): it sits behind
  // the sign (z-index -1 in the target's stacking context), with its head above it.
  function carrier(id, size) {
    const b = el(id, size);
    b.classList.add("bx-carrier");
    return b;
  }
  // The boss version of a battle game is on (the game draws the boss itself): the boss's id in the final
  // battle. (Baby Boss is never hit: its games feed it and rock it to sleep.)
  function fighting(ctx) {
    return ctx && ctx.boss && ctx.boss.phase === "battle" ? ctx.boss.id : null;
  }
  function setMood(b, mood) {
    b.classList.remove("laugh", "hurt", "angry", "dead", "happy", "cry");
    if (mood) { void b.offsetWidth; b.classList.add(mood); }
  }

  // ---------- The boss's seat: the boss in the corner of the game while you play ----------
  // race: true (the showdown) — it plays the same game: its bar fills a third at a time (a hop and a
  // ding each time it "gets one"), and full means it got there first (that's the time limit).
  // race: false (a battle game that doesn't draw the boss itself, e.g. Baby Boss's milk hunt) — it just
  // watches, wailing; find the answer and a 🍼 flies to it.
  function seat(parent, id, race, sfx) {
    injectCss();
    const s = document.createElement("div");
    s.className = "bx-seat" + (race ? " race" : "");
    s.setAttribute("aria-hidden", "true");
    const b = el(id, 62);
    s.appendChild(b);
    const segs = [];
    if (race) {
      const bar = document.createElement("div");
      bar.className = "bx-race";
      for (let i = 0; i < 3; i++) { const g = document.createElement("span"); bar.appendChild(g); segs.push(g); }
      s.appendChild(bar);
    } else if (id === "baby") {
      s.insertAdjacentHTML("beforeend", '<div class="bx-want">🍼❓</div>');
    }
    parent.appendChild(s);
    let filled = 0, over = false;
    return {
      // f: how far through the time limit (0..1)
      progress(f) {
        if (!race || over) return;
        const n = Math.min(3, Math.floor(f * 3 + 1e-6));
        while (filled < n) {
          segs[filled].classList.add("on");
          filled++;
          b.animate([{ transform: "translateY(0)" }, { transform: "translateY(-14px)" }, { transform: "translateY(0)" }], { duration: 300 });
          if (filled < 3) { sfx.tone(660 + filled * 110, 0.06, "square", 0.05); sfx.tone(990 + filled * 110, 0.08, "square", 0.04, 0.06); }
        }
      },
      result(won) {
        over = true;
        if (id === "baby" && won && !race) {
          const m = document.createElement("div");
          m.className = "bx-fly"; m.textContent = "🍼"; m.style.setProperty("--fs", "34px");
          s.appendChild(m);
          m.animate([{ transform: "translate(-50%, 120px) scale(1.4)" }, { transform: "translate(-50%, -60%) scale(.8)" }], { duration: 500, easing: "ease-out", fill: "forwards" });
          setTimeout(() => { b.classList.add("calm"); m.remove(); const w = s.querySelector(".bx-want"); if (w) w.textContent = "😋"; }, 520);
          return;
        }
        setMood(b, won ? "angry" : "laugh");
      },
      remove() { s.remove(); },
    };
  }

  // ---------- The boss as a rival inside a showdown game ----------
  // Showdown games (`bossRival: true`) draw the boss into their own scene, playing the same game beside
  // you: fishing from its own boat, hopping its own pads, shooting and missing. It never really scores
  // and never gets in your way; its tries all miss until time runs out, and then it gets there first
  // (each game's onTimeUp: the boss pulls up a fish, finishes its snowman…). Returns null outside the
  // showdown (and in tutorials).
  //   const rv = Boss.rival(ctx);
  //   rv.el(size)            the boss character (Boss.el), size a px number or CSS length
  //   rv.frac()              how far through the time limit, 0..1 (pace the boss on this)
  //   rv.loop(fn)            fn(frac) every frame until the round ends
  //   rv.tries(n, fn)        fn(i) n times, evenly spread through the time limit (its misses)
  //   rv.onTimeUp(fn)        time ran out: the boss's winning move
  //   rv.mood(m), rv.bubble(text, ms)   a mood on every boss drawn; a speech bubble over the first
  // Its reaction to the result is automatic: angry if you win, laughing if you don't.
  // `opts.battle`: in the final battle too (Gorilla Boss races you up the vines to the gold banana).
  function rival(ctx, opts = {}) {
    if (!ctx || !ctx.boss || ctx.demo) return null;
    if (ctx.boss.phase !== "showdown" && !(opts.battle && ctx.boss.phase === "battle")) return null;
    injectCss();
    const id = ctx.boss.id, bosses = [], timeUp = [];
    const r = {
      id, info: BOSSES[id], bosses,
      el(size) { const b = el(id, size); b.classList.add("bx-rival"); bosses.push(b); return b; },
      frac: () => (ctx.timeFrac ? ctx.timeFrac() : 0),
      loop(fn) {
        const step = () => { if (ctx.ended) return; fn(r.frac()); ctx.raf(step); };
        ctx.raf(step);
      },
      tries(n, fn) {
        let i = 0;
        r.loop((f) => { while (i < n && f >= (i + 1) / (n + 1)) fn(i++); });
      },
      onTimeUp(fn) { timeUp.push(fn); },
      mood(m) { bosses.forEach((b) => setMood(b, m)); },
      bubble(text, ms = 900) {
        const b = bosses[0];
        if (!b) return;
        const old = b.querySelector(".bx-bub");
        if (old) old.remove();
        const s = document.createElement("div");
        s.className = "bx-bub";
        s.textContent = text;
        b.appendChild(s);
        ctx.later(() => s.remove(), ms);
      },
    };
    ctx.onEnd((won, timedOut) => {
      if (timedOut) timeUp.forEach((fn) => { try { fn(); } catch (err) { console.error("boss rival:", err); } });
      r.mood(won ? "angry" : "laugh");
      if (!timedOut) r.bubble(won ? TEXT.grr : TEXT.haha, 1400);
    });
    return r;
  }

  // ---------- Cut-scenes ----------
  // Each builds a scene inside `root` (#game, which the frame empties between rounds) and returns how
  // long it lasts in ms. `env`: { later, sfx, say, confetti }.
  function scene(root, boss) {
    injectCss();
    const s = document.createElement("div");
    s.className = "bx-scene";
    s.style.setProperty("--bc", boss.color);
    s.style.setProperty("--bd", boss.dark);
    root.appendChild(s);
    const W = root.clientWidth || 360, H = root.clientHeight || 500;
    return { s, W, H, size: Math.max(140, Math.min(W * 0.62, H * 0.5, 280)) };
  }
  function word(parent, text, cls, at) {
    const w = document.createElement("div");
    w.className = "bx-word" + (cls ? ` ${cls}` : "");
    w.textContent = text;
    if (at) { w.style.left = at.x; w.style.top = at.y; }
    parent.appendChild(w);
    return w;
  }
  function hpBar(boss, hp, hitNow) {
    const d = document.createElement("div");
    d.className = "bx-hp";
    d.style.setProperty("--hc", boss.color); // (the boss's own colour: never mixed up with your red hearts)
    d.innerHTML = `<span class="ico">${boss.icon}</span>` + [...Array(HP)].map((_, i) =>
      `<span class="seg${i >= hp ? (hitNow && i === hp ? " hit" : " gone") : ""}"></span>`).join("");
    return d;
  }
  // Your hearts, in a white YOU panel with your monster's face (js/mascot.js).
  function hearts(n, brokeNow) {
    const p = document.createElement("div");
    p.className = "bx-you";
    if (window.Mascot) p.appendChild(window.Mascot.el(44));
    p.insertAdjacentHTML("beforeend", `<span class="lbl">${TEXT.you}</span>`);
    const d = document.createElement("div");
    d.className = "bx-hearts";
    d.innerHTML = [...Array(HEARTS)].map((_, i) => `<span class="${brokeNow && i === n ? "broke" : ""}">${i < n ? "❤️" : "🖤"}</span>`).join("");
    p.appendChild(d);
    return p;
  }
  function fly(parent, emoji, from, to, ms, env, size = "2.4rem") {
    const f = document.createElement("div");
    f.className = "bx-fly"; f.textContent = emoji; f.style.setProperty("--fs", size);
    parent.appendChild(f);
    f.animate([{ transform: `translate(calc(-50% + ${from.x}px), calc(-50% + ${from.y}px)) rotate(0)` },
      { transform: `translate(calc(-50% + ${to.x}px), calc(-50% + ${to.y}px)) rotate(${to.spin === false ? 0 : (Math.random() - 0.5) * 720}deg)`, opacity: to.fade ? 0 : 1 }],
      { duration: ms, easing: to.ease || "ease-in-out", fill: "forwards" });
    return f;
  }

  // The start of a run: the boss you'll face later, as a mysterious black silhouette in a spotlight (the
  // teacher's idea, like a fighting game's character reveal). Who could it be?
  function tease(root, boss, env) {
    const { s, size } = scene(root, boss);
    s.classList.add("bx-dark");
    const b = el(boss.id, size);
    b.classList.add("bx-shadow");
    const q = document.createElement("div");
    q.className = "bx-name"; q.textContent = TEXT.who;
    const sub = document.createElement("div");
    sub.className = "bx-sub"; sub.textContent = TEXT.whoSub;
    s.append(q, b, sub);
    b.animate([{ transform: "scale(.2)", opacity: 0 }, { transform: "scale(1.08)", opacity: 1, offset: 0.7 }, { transform: "scale(1)" }], { duration: 700, easing: "ease-out" });
    const { tone } = env.sfx;
    [196, 233, 277, 330].forEach((f, i) => tone(f, 0.35, "triangle", 0.1, i * 0.22)); // dun dun dun DUN
    tone(98, 0.8, "sawtooth", 0.06, 0.9);
    env.say(TEXT.whoSay);
    return 3000;
  }

  // 💥 The boss appears after level 10: warning stripes and a siren, it drops in, says who it is.
  function intro(root, boss, env) {
    const { s, size } = scene(root, boss);
    const { tone, sweep } = env.sfx;
    s.insertAdjacentHTML("beforeend", `<div class="bx-warn top"><span>⚠️ ${TEXT.warning} ⚠️</span></div><div class="bx-warn bot"><span>⚠️ ${TEXT.warning} ⚠️</span></div>`);
    for (let i = 0; i < 4; i++) sweep(500, 900, 0.3, "square", 0.06, i * 0.35); // the siren
    const b = el(boss.id, size);
    b.style.visibility = "hidden";
    const name = document.createElement("div");
    name.className = "bx-name"; name.textContent = TEXT.appears;
    s.append(b, name);
    env.later(() => {
      b.style.visibility = ""; b.classList.add("bx-drop");
      sweep(1400, 200, 0.6, "sine", 0.08);
    }, 1300);
    env.later(() => {
      tone(70, 0.3, "square", 0.18); env.sfx.noise(0.3, "lowpass", 500, 80, 0.8); // THUD
      s.animate([{ transform: "translate(0,0)" }, { transform: "translate(-8px,4px)" }, { transform: "translate(8px,-4px)" }, { transform: "translate(0,0)" }], { duration: 240, iterations: 2 });
      name.textContent = boss.name;
      setMood(b, "laugh");
      env.say(boss.intro);
    }, 2000);
    return 4400;
  }

  // The showdown score after each round: the boss laughs if it took the round, gets angry if you did.
  function score(root, boss, you, them, youWon, env) {
    const { s, size } = scene(root, boss);
    const b = el(boss.id, size * 0.8);
    const sc = document.createElement("div");
    sc.className = "bx-score";
    const pips = (n, isNew) => [0, 1].map((i) => `<span class="pip${i < n ? " on" : ""}${isNew && i === n - 1 ? " new" : ""}"></span>`).join("");
    sc.innerHTML = `<div class="side"><span>${TEXT.you}</span><div class="pips">${pips(you, youWon)}</div></div><span>VS</span>` +
      `<div class="side boss"><span>${boss.icon}</span><div class="pips">${pips(them, !youWon)}</div></div>`;
    s.append(b, sc);
    setMood(b, youWon ? "angry" : "laugh");
    if (youWon) { env.say(boss.angry); env.sfx.tone(140, 0.4, "sawtooth", 0.1); }
    else { env.say(boss.taunt); [0, 0.15, 0.3].forEach((t) => env.sfx.tone(330, 0.1, "square", 0.08, t)); word(s, TEXT.haha, "bad", { x: "50%", y: "18%" }); }
    return 2300;
  }

  // FINAL BATTLE! The boss gets angry; its HP bar and your hearts appear.
  function battleStart(root, boss, env) {
    const { s, size } = scene(root, boss);
    const b = el(boss.id, size * 0.85);
    const name = document.createElement("div");
    name.className = "bx-name"; name.textContent = TEXT.finalBattle;
    s.append(hpBar(boss, HP), b, name, hearts(HEARTS));
    setMood(b, "angry");
    [196, 233, 262, 311].forEach((f, i) => env.sfx.tone(f, 0.18, "sawtooth", 0.1, i * 0.16));
    env.say(boss.battleLine);
    return 2800;
  }

  // A stage won: the boss takes a hit (sliced / gulps milk / shorts out), and loses an HP.
  function hit(root, boss, hp, stageNext, env) {
    const { s, size } = scene(root, boss);
    const wrap = document.createElement("div");
    wrap.className = "bx-stagewrap";
    const b = el(boss.id, size * 0.85);
    wrap.appendChild(b);
    const name = document.createElement("div");
    name.className = "bx-name"; name.textContent = boss.name; // (STAGE n follows on the round banner)
    name.style.visibility = "hidden";
    s.append(hpBar(boss, hp, true), wrap, name);
    const { tone, noise, sweep } = env.sfx;
    if (boss.id === "kitty") {
      // Never hurt: a 🐟 (after stage 1) or a 🧶 (after stage 2) flies in and it purrs, happy… for now.
      fly(wrap, stageNext >= 3 ? "🧶" : "🐟", { x: 0, y: size * 0.9 }, { x: 0, y: size * 0.05, fade: true }, 600, env, `${size * 0.25}px`);
      env.later(() => {
        setMood(b, "happy");
        for (let i = 0; i < 10; i++) noise(0.07, "lowpass", 180, 120, 0.5, i * 0.09); // purrrrr
        word(wrap, boss.hitWord, "", null);
        for (let i = 0; i < 5; i++) fly(wrap, "💖", { x: 0, y: 0 }, { x: (Math.random() - 0.5) * size, y: -size * 0.7, fade: true }, 900, env, `${size * 0.12}px`);
      }, 550);
      env.later(() => { name.style.visibility = ""; setMood(b, "angry"); env.say(stageNext >= 3 ? "Hiss! Now tickle me!" : "Hiss! More! Play with me!"); }, 1500);
      return 2600;
    }
    if (boss.id === "banana") {
      const sl = document.createElement("div"); sl.className = "bx-slash"; wrap.appendChild(sl);
      noise(0.2, "highpass", 3000, 6000, 0.3); sweep(1600, 400, 0.2, "sawtooth", 0.08);
    } else if (boss.id === "baby") {
      fly(wrap, stageNext >= 3 ? "🥄" : "🍼", { x: 0, y: size * 0.9 }, { x: 0, y: -size * 0.05, fade: true }, 600, env, `${size * 0.25}px`); // milk after stage 1, baby food after stage 2
      env.later(() => { [0, 0.18, 0.36].forEach((t) => tone(300, 0.1, "sine", 0.1, t)); b.classList.add("calm"); }, 550);
      env.later(() => b.classList.remove("calm"), 1300);
    } else if (boss.id === "gorilla") {
      // The prize for every stage won: a gold banana pops out of its belt and flies off to you.
      const g = fly(wrap, "🍌", { x: 0, y: size * 0.25 }, { x: -size * 0.9, y: size * 0.7 }, 900, env, `${size * 0.3}px`);
      g.classList.add("bx-gold");
      [0, 0.1, 0.2].forEach((t, i) => tone(1047 + i * 260, 0.12, "triangle", 0.08, t)); // ting ting ting
      for (let i = 0; i < 5; i++) fly(wrap, "✨", { x: 0, y: size * 0.25 }, { x: (Math.random() - 0.6) * size, y: (Math.random() - 0.2) * size, fade: true }, 700, env, `${size * 0.12}px`);
    } else if (boss.id === "octopus") {
      // Giggles: bubbles fly and he wiggles, happy (never hurt), then gets cross again.
      for (let i = 0; i < 8; i++) fly(wrap, "🫧", { x: 0, y: size * 0.1 }, { x: (Math.random() - 0.5) * size * 1.2, y: -size * 0.7, fade: true }, 800, env, `${size * 0.14}px`);
      for (let i = 0; i < 6; i++) tone(500 + Math.random() * 500, 0.06, "sine", 0.08, i * 0.08); // blub blub
      setMood(b, "happy");
      word(wrap, boss.hitWord, "", null);
      env.later(() => { name.style.visibility = ""; setMood(b, "angry"); env.say(stageNext >= 3 ? "Blub! Don't tickle me!" : "Blub! You won't get my treasure!"); }, 1500);
      return 2500;
    } else if (boss.id === "alien") {
      for (let i = 0; i < 8; i++) {
        const a = Math.random() * 6.28;
        fly(wrap, "⭐", { x: 0, y: 0 }, { x: Math.cos(a) * size * 0.7, y: Math.sin(a) * size * 0.7, fade: true }, 600, env, `${size * 0.14}px`);
      }
      sweep(1800, 300, 0.3, "square", 0.08);
    } else if (boss.id === "snowman") {
      for (let i = 0; i < 8; i++) fly(wrap, "❄️", { x: 0, y: -size * 0.1 }, { x: (Math.random() - 0.5) * size * 1.3, y: (Math.random() - 0.3) * size, fade: true }, 700, env, `${size * 0.13}px`);
      noise(0.25, "highpass", 2000, 5000, 0.3); // crunch
    } else if (boss.id === "crab") {
      // A chunk of his sandcastle crumbles off, with a splash.
      for (let i = 0; i < 8; i++) fly(wrap, i % 2 ? "💦" : "🟫", { x: 0, y: -size * 0.2 }, { x: (Math.random() - 0.5) * size * 1.3, y: (Math.random() - 0.1) * size, fade: true }, 700, env, `${size * 0.11}px`);
      noise(0.3, "lowpass", 1200, 300, 0.4);
    } else if (boss.id === "walrus") {
      // His whistle squeaks and stars fly.
      sweep(2600, 900, 0.25, "square", 0.06);
      for (let i = 0; i < 8; i++) {
        const a = Math.random() * 6.28;
        fly(wrap, i % 2 ? "⭐" : "💦", { x: 0, y: -size * 0.1 }, { x: Math.cos(a) * size * 0.7, y: Math.sin(a) * size * 0.7, fade: true }, 650, env, `${size * 0.13}px`);
      }
    } else {
      for (let i = 0; i < 8; i++) {
        const a = Math.random() * 6.28;
        fly(wrap, "⚡", { x: 0, y: 0 }, { x: Math.cos(a) * size * 0.7, y: Math.sin(a) * size * 0.7, fade: true }, 600, env, `${size * 0.16}px`);
      }
      for (let i = 0; i < 6; i++) tone(200 + Math.random() * 1600, 0.05, "square", 0.07, i * 0.06);
    }
    setMood(b, "hurt");
    tone(110, 0.25, "square", 0.12, 0.1);
    word(wrap, boss.hitWord, "", null);
    env.later(() => { word(wrap, TEXT.ouch[hp % 3], "bad", { x: "50%", y: "10%" }); env.say(TEXT.ouch[hp % 3].toLowerCase()); }, 500);
    env.later(() => { name.style.visibility = ""; setMood(b, "angry"); env.sfx.whoosh && env.sfx.whoosh(); }, 1300);
    return 2300;
  }

  // A stage lost: the boss laughs and you lose a heart; the stage is played again.
  function miss(root, boss, hp, heartsLeft, env) {
    const { s, size } = scene(root, boss);
    const b = el(boss.id, size * 0.85);
    s.append(hpBar(boss, hp), b, hearts(heartsLeft, true));
    setMood(b, "laugh");
    word(s, TEXT.haha, "bad", { x: "50%", y: "22%" });
    [0, 0.15, 0.3, 0.45].forEach((t) => { env.sfx.tone(330, 0.1, "square", 0.09, t); env.sfx.tone(262, 0.1, "square", 0.07, t + 0.07); });
    env.say(boss.taunt);
    return 2200;
  }

  // Banana Boss sliced in two: two halves (cut along a diagonal) of a `size` px boss fall apart inside
  // `wrap` (a positioned box the boss's size). `ms` 0 puts them straight where they end up.
  const HALVES = [["polygon(0 0, 100% 0, 100% 22%, 0 80%)", -1], ["polygon(0 80%, 100% 22%, 100% 100%, 0 100%)", 1]];
  function split(wrap, id, size, ms = 900) {
    return HALVES.map(([clip, dir]) => {
      const h = el(id, size); h.classList.add("dead", "bx-half"); h.style.clipPath = clip;
      wrap.appendChild(h);
      const end = `translate(${dir * size * 0.5}px, ${dir * size * 0.35}px) rotate(${dir * 35}deg)`;
      if (ms) h.animate([{ transform: "none" }, { transform: end, opacity: 0.9 }], { duration: ms, easing: "ease-in", fill: "forwards" });
      else { h.style.transform = end; h.style.opacity = "0.9"; }
      return h;
    });
  }

  // The boss is beaten: Banana Boss is sliced in two, Baby Boss drinks its milk and falls asleep,
  // Robot Boss shorts out and explodes. Confetti either way. `opts.sliced`: Banana Boss was already
  // sliced in two in the game (Shield Breaker's finale), so its halves are lying there already. Likewise `opts.finished` for
  // Robot Boss: it already blew up in the game (its Wire Cut), so only its nuts and bolts are left.
  function defeat(root, boss, env, opts = {}) {
    const { s, size, W, H } = scene(root, boss);
    const wrap = document.createElement("div");
    wrap.className = "bx-stagewrap";
    wrap.style.width = wrap.style.height = `${size}px`;
    const b = el(boss.id, size);
    b.classList.add("dead");
    wrap.appendChild(b);
    s.append(hpBar(boss, 0), wrap);
    const { tone, noise, sweep } = env.sfx;
    const burst = (n = 120) => env.confetti(s, W / 2, H * 0.45, { count: n });
    if (boss.id === "banana" && (opts.sliced || opts.finished)) {
      b.remove();
      split(wrap, boss.id, size, 0);
      tone(90, 0.3, "square", 0.15); burst();
      for (let i = 0; i < 10; i++) fly(s, "🍌", { x: 0, y: 0 }, { x: (Math.random() - 0.5) * W, y: (Math.random() - 0.7) * H, fade: true }, 1100, env, "2rem");
    } else if (boss.id === "kitty") {
      // Tickled silly: it rolls about giggling, hiccups twice, then coughs up a hairball (the ending: silly).
      b.classList.remove("dead");
      setMood(b, "happy");
      const roll = b.animate([{ transform: "rotate(0)" }, { transform: "rotate(-25deg) translateX(-8%)" }, { transform: "rotate(25deg) translateX(8%)" }, { transform: "rotate(0)" }],
        { duration: 600, iterations: 2 });
      for (let i = 0; i < 8; i++) tone(700 + (i % 2) * 200, 0.07, "triangle", 0.08, i * 0.12); // hee hee hee
      word(s, "HEE HEE!", "", { x: "50%", y: "16%" });
      [1300, 1800].forEach((t) => env.later(() => {
        b.animate([{ transform: "translateY(0)" }, { transform: "translateY(-14%)" }, { transform: "translateY(0)" }], { duration: 260 });
        tone(520, 0.08, "square", 0.1); tone(780, 0.06, "square", 0.08, 0.05);
        word(s, "HIC!", "", { x: `${40 + Math.random() * 20}%`, y: "24%" });
      }, t));
      env.later(() => {
        setMood(b, null);
        b.animate([{ transform: "scale(1)" }, { transform: "scale(1.12, .88)" }, { transform: "scale(.94, 1.08)" }, { transform: "scale(1)" }], { duration: 500 });
        noise(0.35, "lowpass", 600, 150, 0.7); sweep(300, 120, 0.4, "sawtooth", 0.1); // BLEH
        const hb = document.createElement("div");
        hb.className = "bx-hairball";
        hb.style.setProperty("--hb", `${size * 0.3}px`);
        word(wrap, "BLEH!", "bad", { x: "78%", y: "20%" });
        wrap.appendChild(hb);
        hb.animate([{ transform: `translate(0, ${-size * 0.08}px) scale(.3)` }, { transform: `translate(${size * 0.3}px, ${-size * 0.35}px) scale(1)`, offset: 0.45 },
          { transform: `translate(${size * 0.48}px, ${size * 0.36}px) scale(1, .8)`, offset: 0.85 }, { transform: `translate(${size * 0.5}px, ${size * 0.34}px) scale(1)` }], { duration: 900, easing: "ease-out", fill: "forwards" });
        env.later(() => { setMood(b, "happy"); burst(110); tone(90, 0.2, "square", 0.12); }, 900);
      }, 2400);
      void roll;
    } else if (boss.id === "gorilla") {
      // In the mud, crying, as his gold banana flies away (the teacher's choice for the ending).
      b.classList.remove("dead");
      b.classList.add("muddy");
      setMood(b, "cry");
      const nana = fly(wrap, "🍌", { x: 0, y: size * 0.28 }, { x: size * 0.15, y: -H * 0.75, ease: "cubic-bezier(.5,0,.7,1)" }, 2200, env, `${size * 0.3}px`);
      nana.classList.add("bx-gold");
      for (let i = 0; i < 8; i++) env.later(() => fly(wrap, "✨", { x: (Math.random() - 0.5) * size * 0.4, y: size * 0.2 - i * size * 0.12 }, { x: (Math.random() - 0.5) * size, y: -size * 0.6 - i * size * 0.1, fade: true }, 800, env, `${size * 0.12}px`), 200 + i * 220);
      [0, 0.12, 0.24].forEach((t, i) => tone(1047 + i * 260, 0.14, "triangle", 0.08, 0.1 + t)); // whoosh, away it goes
      sweep(400, 1400, 1.2, "sine", 0.05, 0.2);
      for (let i = 0; i < 4; i++) env.later(() => sweep(700, 380, 0.35, "triangle", 0.07), 500 + i * 650); // waaah
      burst(100);
    } else if (boss.id === "octopus") {
      // Tickled silly: he giggles and wiggles, then SPLOOSH, a huge cloud of ink, and he's gone, the treasure left behind.
      b.classList.remove("dead");
      setMood(b, "happy");
      for (let i = 0; i < 10; i++) tone(700 + (i % 2) * 220, 0.07, "triangle", 0.08, i * 0.12); // hee hee hee
      word(s, "HEE HEE!", "", { x: "50%", y: "16%" });
      env.later(() => {
        noise(0.6, "lowpass", 900, 120, 0.8); sweep(500, 90, 0.5, "sawtooth", 0.1);
        const ink = document.createElement("div");
        ink.style.cssText = `position:absolute; left:50%; top:50%; width:${size}px; height:${size}px; margin:${-size / 2}px; border-radius:50%; background:radial-gradient(#1a0d2e 55%, transparent 70%); z-index:20;`;
        wrap.appendChild(ink);
        ink.animate([{ transform: "scale(.2)", opacity: 1 }, { transform: "scale(2.2)", opacity: 1, offset: 0.5 }, { transform: "scale(2.6)", opacity: 0 }], { duration: 1800, fill: "forwards" });
        env.later(() => { b.remove(); fly(wrap, "🐚", { x: 0, y: size * 0.3 }, { x: 0, y: 0, spin: false }, 500, env, `${size * 0.35}px`); burst(); }, 900);
      }, 1900);
    } else if (boss.id === "alien") {
      // Crying, he blasts off home in a little rocket.
      b.classList.remove("dead");
      setMood(b, "cry");
      for (let i = 0; i < 4; i++) env.later(() => sweep(800, 420, 0.35, "triangle", 0.07), i * 500); // waaah
      env.later(() => {
        const r = fly(wrap, "🚀", { x: 0, y: size * 0.55 }, { x: 0, y: size * 0.45, spin: false }, 300, env, `${size * 0.4}px`);
        env.later(() => {
          sweep(200, 1600, 1, "sawtooth", 0.08);
          [b, r].forEach((x) => x.animate([{ translate: "0 0" }, { translate: `0 ${-H}px` }], { duration: 1200, easing: "ease-in", fill: "forwards" }));
          for (let i = 0; i < 6; i++) env.later(() => fly(wrap, "💨", { x: (Math.random() - 0.5) * size * 0.3, y: size * 0.5 }, { x: (Math.random() - 0.5) * size, y: size * 0.8, fade: true }, 800, env, `${size * 0.16}px`), i * 120);
          burst();
        }, 500);
      }, 1500);
    } else if (boss.id === "snowman") {
      // The sunshine comes back and he melts into a puddle, with his wand and carrot on top.
      b.classList.remove("dead");
      setMood(b, "hurt");
      b.classList.add("melt");
      const sun = fly(s, "☀️", { x: 0, y: -H * 0.6 }, { x: 0, y: -H * 0.32, spin: false }, 900, env, `${size * 0.4}px`);
      sun.animate([{ rotate: "0deg" }, { rotate: "360deg" }], { duration: 4000, iterations: Infinity });
      env.later(() => {
        sweep(900, 200, 1.6, "sine", 0.08);
        b.querySelector(".bx-in").animate([{ transform: "scale(1)" }, { transform: "scale(1.15, .1)", opacity: 0.6 }], { duration: 1600, easing: "ease-in", fill: "forwards" });
        env.later(() => {
          const p = document.createElement("div"); p.className = "bx-melt"; wrap.appendChild(p);
          fly(wrap, "🪄", { x: -size * 0.15, y: size * 0.1 }, { x: -size * 0.15, y: size * 0.36, spin: false }, 400, env, `${size * 0.22}px`);
          fly(wrap, "🥕", { x: size * 0.15, y: size * 0.1 }, { x: size * 0.15, y: size * 0.4, spin: false }, 400, env, `${size * 0.2}px`);
          burst();
        }, 1500);
      }, 900);
    } else if (boss.id === "crab") {
      // The tide comes in: a wave washes over, his sandcastle melts away, and he scuttles off sideways, crying.
      // The ice cream is left behind.
      b.classList.remove("dead");
      setMood(b, "cry");
      for (let i = 0; i < 4; i++) env.later(() => sweep(800, 420, 0.35, "triangle", 0.07), i * 500); // waaah
      const wave = document.createElement("div");
      wave.style.cssText = `position:absolute; left:${-W}px; bottom:${-H * 0.1}px; width:${W * 1.2}px; height:${H * 0.55}px; z-index:12; border-top:6px solid #fff;
        background:linear-gradient(#5ec8ff, #1f9ed1); border-radius:40% 40% 0 0 / 30% 30% 0 0; pointer-events:none;`;
      s.appendChild(wave);
      env.later(() => {
        noise(1.4, "lowpass", 900, 200, 0.5); sweep(300, 120, 1.2, "sine", 0.06); // whoosh of the tide
        wave.animate([{ transform: "translateX(0)" }, { transform: `translateX(${W * 1.1}px)`, offset: 0.55 }, { transform: `translateX(${W * 2.3}px)` }], { duration: 1800, easing: "ease-in-out", fill: "forwards" });
        const cas = b.querySelector(".bx-castle"), flag = b.querySelector(".bx-flag");
        env.later(() => [cas, flag].forEach((x) => x.animate([{ transform: "none", opacity: 1 }, { transform: "scale(1.2, .05)", opacity: 0 }], { duration: 700, fill: "forwards" })), 700);
        env.later(() => {
          b.animate([{ translate: "0 0" }, { translate: `${size * 0.15}px -4%` }, { translate: `${size * 0.3}px 0` }, { translate: `${W}px 0` }], { duration: 1600, easing: "ease-in", fill: "forwards" });
          for (let i = 0; i < 8; i++) tone(900 + (i % 2) * 200, 0.04, "square", 0.05, i * 0.1); // scuttle scuttle
          fly(wrap, "🍦", { x: 0, y: -size * 0.6 }, { x: 0, y: size * 0.1, spin: false }, 600, env, `${size * 0.4}px`);
          burst();
        }, 1500);
      }, 1200);
    } else if (boss.id === "walrus") {
      // He blows his whistle SO hard he puffs up, then deflates and whizzes round the stadium like a balloon,
      // and flops down at the bottom, crying. The trophy comes back.
      b.classList.remove("dead");
      setMood(b, "angry");
      word(s, "PHWEEEEET!", "", { x: "50%", y: "14%" });
      sweep(2200, 2600, 0.9, "square", 0.07);
      b.animate([{ scale: "1" }, { scale: "1.35" }], { duration: 900, easing: "ease-out", fill: "forwards" });
      env.later(() => {
        setMood(b, "cry");
        sweep(900, 120, 1.9, "sawtooth", 0.07); // pfffffft
        const P = [[0, 0], [-0.3, -0.35], [0.35, -0.3], [0.3, 0.2], [-0.35, 0.15], [-0.1, -0.2], [0, 0.32]];
        b.animate(P.map(([x, y], i) => ({ translate: `${x * W}px ${y * H}px`, rotate: `${i * 180}deg`, scale: `${1.35 - i * 0.12}` })), { duration: 1900, easing: "linear", fill: "forwards" });
        for (let i = 0; i < 10; i++) env.later(() => fly(s, "💨", { x: 0, y: 0 }, { x: (Math.random() - 0.5) * W * 0.8, y: (Math.random() - 0.5) * H * 0.7, fade: true }, 700, env, `${size * 0.14}px`), i * 170);
        env.later(() => { tone(90, 0.25, "square", 0.12); fly(s, "🏆", { x: 0, y: -H * 0.6 }, { x: 0, y: -size * 0.15, spin: false }, 700, env, `${size * 0.42}px`); burst(); }, 1950);
      }, 950);
    } else if (boss.id === "robot" && opts.finished) {
      b.remove();
      [["🔩", -0.3, 0.3], ["⚙️", 0.05, 0.38], ["🔧", 0.32, 0.28], ["⚙️", -0.12, 0.12], ["🔩", 0.22, 0.05]].forEach(([e, x, y]) => {
        const p = document.createElement("div");
        p.className = "bx-fly"; p.textContent = e; p.style.setProperty("--fs", `${size * 0.2}px`);
        p.style.transform = `translate(calc(-50% + ${x * size}px), calc(-50% + ${y * size}px)) rotate(${Math.round(Math.random() * 80 - 40)}deg)`;
        wrap.appendChild(p);
      });
      for (let i = 0; i < 5; i++) env.later(() => fly(wrap, "💨", { x: (Math.random() - 0.5) * size * 0.5, y: size * 0.2 }, { x: (Math.random() - 0.5) * size * 0.6, y: -size * 0.6, fade: true, ease: "ease-out" }, 1200, env, `${size * 0.18}px`), i * 250);
      tone(90, 0.3, "square", 0.12); burst();
    } else if (boss.id === "banana") {
      const sl = document.createElement("div"); sl.className = "bx-slash"; wrap.appendChild(sl);
      noise(0.25, "highpass", 3000, 6000, 0.35);
      env.later(() => {
        // Two halves cut along the slash fall apart.
        b.remove();
        split(wrap, boss.id, size);
        tone(90, 0.3, "square", 0.15); burst();
        for (let i = 0; i < 10; i++) fly(s, "🍌", { x: 0, y: 0 }, { x: (Math.random() - 0.5) * W, y: (Math.random() - 0.7) * H, fade: true }, 1100, env, "2rem");
      }, 400);
    } else if (boss.id === "baby" && opts.finished) {
      // Rock-a-Bye already sent it to sleep: it's snoozing, with a lullaby and 💤.
      b.classList.add("calm", "dead");
      [523, 659, 784, 659, 523].forEach((f, i) => tone(f, 0.3, "sine", 0.08, i * 0.32));
      for (let i = 0; i < 5; i++) env.later(() => fly(wrap, "💤", { x: size * 0.3, y: -size * 0.2 }, { x: size * 0.55, y: -size * 0.75, fade: true, ease: "ease-out" }, 1400, env, `${size * 0.16}px`), i * 450);
      for (let i = 0; i < 6; i++) fly(s, "💖", { x: (Math.random() - 0.5) * size, y: size * 0.2 }, { x: (Math.random() - 0.5) * W * 0.8, y: -H * 0.45, fade: true }, 1600, env, "1.8rem");
      burst(80);
    } else if (boss.id === "baby") {
      b.classList.remove("dead");
      fly(wrap, "🍼", { x: 0, y: size * 0.9 }, { x: 0, y: size * 0.02 }, 700, env, `${size * 0.3}px`);
      env.later(() => { for (let i = 0; i < 5; i++) tone(320, 0.1, "sine", 0.1, i * 0.22); }, 700); // gulp gulp gulp
      env.later(() => {
        b.classList.add("calm", "dead");
        wrap.querySelector(".bx-fly").remove();
        [523, 659, 784, 659, 523].forEach((f, i) => tone(f, 0.3, "sine", 0.08, i * 0.32)); // lullaby
        for (let i = 0; i < 4; i++) env.later(() => fly(wrap, "💤", { x: size * 0.3, y: -size * 0.2 }, { x: size * 0.55, y: -size * 0.75, fade: true, ease: "ease-out" }, 1400, env, `${size * 0.16}px`), i * 450);
        for (let i = 0; i < 6; i++) fly(s, "💖", { x: (Math.random() - 0.5) * size, y: size * 0.2 }, { x: (Math.random() - 0.5) * W * 0.8, y: -H * 0.45, fade: true }, 1600, env, "1.8rem");
        burst(80);
      }, 1900);
    } else {
      for (let i = 0; i < 14; i++) env.later(() => {
        const a = Math.random() * 6.28;
        fly(wrap, "⚡", { x: 0, y: 0 }, { x: Math.cos(a) * size * 0.6, y: Math.sin(a) * size * 0.6, fade: true }, 400, env, `${size * 0.14}px`);
        tone(300 + Math.random() * 1800, 0.05, "square", 0.07);
      }, i * 90);
      setMood(b, "angry");
      env.later(() => {
        b.animate([{ transform: "scale(1)" }, { transform: "scale(1.4)", opacity: 1 }, { transform: "scale(0)", opacity: 0 }], { duration: 400, fill: "forwards" });
        noise(0.8, "lowpass", 1500, 100, 0.9); tone(60, 0.5, "square", 0.18);
        burst(160);
        for (let i = 0; i < 12; i++) fly(s, ["🔩", "⚙️", "🔧"][i % 3], { x: 0, y: 0 }, { x: (Math.random() - 0.5) * W, y: (Math.random() - 0.6) * H, fade: true }, 1200, env, "2rem");
        s.animate([{ transform: "translate(0,0)" }, { transform: "translate(-10px,5px)" }, { transform: "translate(10px,-5px)" }, { transform: "translate(0,0)" }], { duration: 200, iterations: 3 });
      }, 1300);
    }
    if (boss.id === "kitty") { // (its line is the giggles and the BLEH, so it starts with them; HAIRBALL! once it is out)
      env.say(boss.defeatLine);
      env.later(() => word(s, boss.defeatWord, "big", { x: "50%", y: "82%" }), 3300);
      return 6000;
    }
    env.later(() => { word(s, boss.defeatWord, "big", { x: "50%", y: "82%" }); env.say(boss.defeatLine); }, boss.id === "baby" ? 2000 : 1400);
    return 5200;
  }

  // You lost: the boss towers over you, laughing.
  function gloat(root, boss, env) {
    const { s, size } = scene(root, boss);
    const b = el(boss.id, size * 1.1);
    s.appendChild(b);
    setMood(b, "laugh");
    word(s, TEXT.haha, "bad big", { x: "50%", y: "16%" });
    for (let i = 0; i < 6; i++) { env.sfx.tone(330, 0.1, "square", 0.1, i * 0.15); env.sfx.tone(262, 0.1, "square", 0.08, i * 0.15 + 0.07); }
    env.say(boss.taunt);
    return 2800;
  }

  window.Boss = { TEXT, BOSSES, IDS, SHOWDOWN, SPEED, HP, HEARTS, LEVELS, el, carrier, fighting, seat, rival, split, setMood, injectCss, tease, intro, score, battleStart, hit, miss, defeat, gloat };
})();
