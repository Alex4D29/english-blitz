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
