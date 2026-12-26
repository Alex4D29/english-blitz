# English Dash: to-do list (from your notes, 2026-12-19)

Tick items off as we go. Rough order: quick fixes first, big features last.

## Quick fixes
- [x] **Bubblegum Blow pictures missing.** Found the cause: the game styles every `span` inside a gum ball with a white background, and that covers the new picture. One-line fix (`.gum-ball > span`). Check other games for the same problem.
- [x] **Alphabet Parade gap word.** It says "hmm" for the missing letter (`js/explore-parade.js:78`). Change it to "who?"
- [x] **Adventure map music.** The world map plays `music/adventure/adventure-world.mp3` (menu music until that file exists), and an island's own track starts when you arrive on its map, carrying on into its levels.

## Explore
- [x] **Slower walking.** Tap close by = slow walk, tap far away = today's speed (you chose this over double tap).
- [x] **ABC Town: carved houses.** You chose carving over letter-shaped houses: each house is still its picture with its BIG capital carved in (all 26 pushed). (The babies now ask "BIG D?" too: done with the next item.)
- [x] **ABC Town: every house has a missing little letter.** One baby per screen cries on the road; the rest hide behind other houses, peeking out and giggling. Tap: PEEKABOO!, then it asks "BIG D?" and follows you home. Cleared the city lamps, the W–Z samurai and drum out of the way.
- [x] **Backpack.** Things you find go in it. People want things ("I'm hungry!"), and you give them something from it. Any right kind of thing works (apple or banana). A wrong thing makes them sad. A right thing = a funny reaction (the thin man eats it and gets fat). Try it in one place first.
  - [x] Pilot in 3 Letter Lake (2026-12-20): machines fill the 🎒; cold man (hats stack), thin man (gets fat), droopy flower (drinks and blooms), pirate (map). Test on the iPad, then spread to the other places.
  - [x] Spread (2026-12-21): every picture machine fills the 🎒; any food/drink/hat/ride/pet from anywhere works; seagull + ride kid in Sound Sands, lonely pet kid + crying baby in Vocabulary Village.
  - [x] Every place (2026-12-21): B + P letter monsters in ABC Town, a BIG giant + a LITTLE fairy in Sight City, a muddy pig + a scarecrow who wants clothes in Phonics Farm.

## Adventure
- [x] **New overworld map** (`Pictures/English Dash pictures/maps/adventureoverworldmap.webp`) goes in the game.
- [x] **Tap the map to move.** (2026-12-21: done; the ship finds its way round the islands.) Tap anywhere on the sea and the ship sails there, going around islands, not over them. It only docks when you tap an island.
- [x] ~~**Prompts for island logos**~~ Not needed: your world map already draws every island (2026-12-21).

## Games
- [x] **Cowboy Shoot becomes a saloon shootout.** (2026-12-21: windows, porch slide, eagle, barrel.) Targets pop out of windows, slide past, get carried across the sky by an eagle, and so on.

## Next up (added 2026-12-25)
- [ ] **ABC Town paintings into the game.** Market, Playground, Funfair and Town square are painted (`Pictures/English Dash pictures/backgrounds/abc-town`). Run `tools/make-bg.py`, add them to `ART` in js/explore.js, and check the road, houses and characters line up on each screen.
- [ ] **Woods painting (W to Z).** Not in the folder yet on 2026-12-25; the prompt is in ART-PROMPTS.md.
- [ ] **Push the new ABC Town** (Playground, Funfair, Town square: built and tested on the PC 2026-12-25, not committed yet), then try it on the iPad.
- [x] **5 more rhyming games** (ideas picked together 2026-12-26):
  - [x] Muddy Pups: rub the pup that rhymes until it's clean (built 2026-12-26, try it on the iPad)
  - [x] Rhyme Smoothie: slice the flying fruits that rhyme, into a blender; a wrong one squirts the screen (built 2026-12-26, try it on the iPad)
  - [x] Duck Shoot: squirt the funfair ducks that rhyme; a wrong one squirts you back (built 2026-12-26, try it on the iPad)
  - [x] Hungry Frog: tap the flies that rhyme; a wrong one is a wasp and his tongue swells up (built 2026-12-26, try it on the iPad)
  - [x] Dino Twins: open two eggs at a time, a rhyming pair hatches twins (3 pairs, show the pictures first) (built 2026-12-26, try it on the iPad)
- [ ] **Rub hint in the older rubbing games** (you, 2026-12-26: it "worked perfectly" in Genie Lamp): if a child only taps, show the tool sliding over the arrow and say "Rub, rub, rub!" (`WordKit.rubHint` in js/wordkit.js).
  - [ ] Window Wiper
  - [ ] Scratch and Sniff
  - [ ] Fossil Dig
  - [ ] Tickle Tummy
- [x] **5 more spelling games** (ideas picked together 2026-12-26):
  - [x] Sausage Chop: chop the extra letters off the word (built 2026-12-26, try it on the iPad)
  - [x] Pie Fight: throw pies at the clowns in spelling order (built 2026-12-26, try it on the iPad)
  - [x] Genie Lamp: rub the lamp with the missing letter; a wrong one: the genie has a smelly sock (built 2026-12-26, try it on the iPad)
  - [x] Monster School Photo: swap the muddled monsters until the word is right, then CHEESE!; out of time: a disaster photo (built 2026-12-26, try it on the iPad)
  - [x] Wrecking Ball (built 2026-12-26, try it on the iPad): smash the wrong spellings, leave the right one; a cross granny pops out if you smash the right one. Make every wrong spelling in advance and check the list (no real words, no rude ones); sight words by hand
  - [ ] **Wrecking Ball: a built-in example at the start** (you, 2026-12-27), like "THEY RHYME!" in the rhyming games (`Rhymes.example`, the clock waits). Children expect to tap the right answer as soon as they hear it, so "hit the wrong ones" is tricky. E.g. two houses: "kat" ✕, the ball smashes it; "cat" ✓, leave it standing! Then the round starts. Same for any other "touch the wrong ones" game.
- [ ] **TAP TAP TAP! hint in the other keep-tapping games** (you, 2026-12-26; it is in Sumo Smash): if a child taps once and stops, a finger taps away on the thing (`WordKit.tapHint` in js/wordkit.js).
  - [ ] Treasure Dig
  - [ ] Check for others where one thing needs lots of taps
- [x] **4 general games** (you, 2026-12-26: fun themes, no rhyming or spelling): Sushi Train, Sumo Smash, Fire Rescue, Vacuum Monster (built 2026-12-26, try them on the iPad)
- [ ] **Art for the other Explore places.** Each needs prompts and layout pictures first, then your paintings, then into the game:
  - [ ] Phonics Farm (6 screens)
  - [ ] 3 Letter Lake (4 screens)
  - [ ] Sight City (4 screens)
  - [ ] Sound Sands (6 screens)
  - [ ] Vocabulary Village (6 screens)
