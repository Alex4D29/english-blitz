ENGLISH DASH MUSIC
==================

Drop MP3 files in this folder. The file name decides where it plays.

FOLDERS (2026-12-15): island-... go in adventure/, boss-... in boss/, explore-... in explore/, a game's own
tune (dance-off.mp3, go-kart.mp3 ...) in games/. menu.mp3, streak.mp3, lullaby.mp3 and style-... stay here.
Files whose name starts with original- are your full-quality copies: they stay on your computer and are
not uploaded (.gitignore).
If there's no file, the game plays its own chiptune as before, so you can add them one at a time.

The files loop, so make them loop cleanly (no fade-out at the end).
(A second or two of quiet at the very end is fine: the game skips it when it loops.)

KEEP THEM SMALL: export at 96 kbps (or 128 at most). The iPad has to download each file before it can
play it, and on mobile data a 2 MB file takes about 10 seconds. 96 kbps is about 0.7 MB a minute.
In Audacity: File > Export > Export as MP3, Bit Rate Mode "Constant", Quality "96 kbps".
menu.mp3 starts downloading as soon as the game opens. Any other file that's still downloading after
about a second gets the old chiptune as a stand-in, and the MP3 fades in when it arrives.
They follow the Music volume and mute in Settings, and get quieter while the voice speaks.
If an MP3 sounds too loud or too quiet next to the chiptune, change FILE_GAIN near the top of js/music.js.


RUN TUNES (2026-12-11: ONE track plays through a whole run, without stopping between games)
---------
streak.mp3            Quick Play, Endless and Versus
island-sands.mp3      Adventure: Sunny Sands (also island-jungle, island-ninja, island-funfair,
                      island-nursery, island-cottage, island-sea, island-space, island-frosty,
                      island-stadium)
                      A boss fight plays boss-<name>.mp3 (below) all the way through.
It gets a little faster (and a little higher) at every SPEED UP, so energetic tunes work best.
The game files and style files below are now only used in PICK A GAME (one game, over and over).


STAR GAMES (2026-12-12: these interrupt the run's tune with their own, for that one game)
----------
go-kart.mp3  space-blitz.mp3  jungle-run.mp3  dance-off.mp3  monster-boxing.mp3  bongo-bash.mp3
(dragon-quest.mp3 too.) No file yet = the run's tune just keeps playing. Short loops (30-60 s) are fine.
In a boss run the boss's tune keeps playing, except:
lullaby.mp3           Business Baby's Rock-a-Bye finale (Bongo Bash in the nursery). It doesn't speed up.


MAIN TUNES
----------
menu.mp3              Title menu, Adventure maps, Versus menus, the Explore map
dragon-quest.mp3      Dragon Quest battle

explore-abc.mp3       ABC Town
explore-lake.mp3      3 Letter Lake
explore-village.mp3   Vocabulary Village
explore-sands.mp3     Sound Sands
explore-city.mp3      Sight City
explore-farm.mp3      Phonics Farm


STYLES (one file covers every game in that style)
------
style-bouncy.mp3      happy and bouncy   (Balloon Pop, Feed Me, Froggy Hop, Dance Off, ...)
style-sporty.mp3      fast and punchy    (Hoop Shot, Penalty Kick, Monster Boxing, Tug of War, ...)
style-sneaky.mp3      sneaky, tiptoeing  (Wire Cut, Samurai Slice, Maze Run, Snake Snack, ...)
style-spooky.mp3      silly-spooky       (Ghost Hunt, Trace Monster, Pumpkin Carver, ...)
style-pirate.mp3      pirate jig         (Treasure Dig, Monkey Swing, Gem Miner, ...)
style-chill.mp3       calm and gentle    (Gone Fishing, Snowman, Lake Leap, ...)
style-march.mp3       marching, busy     (Train Builder, Pizza Chef, Space Blitz, ...)

(Which game uses which style: GAME_STYLE in js/music.js.)


BOSS BATTLES (fall back to their style if missing)
------------
boss-gorilla.mp3  boss-banana.mp3  boss-robot.mp3  boss-baby.mp3  boss-kitty.mp3
boss-octopus.mp3  boss-alien.mp3   boss-snowman.mp3  boss-crab.mp3  boss-walrus.mp3


ONE GAME ONLY (beats its style file)
-------------
Name it the same as the game's file in games/, e.g. balloon-pop.mp3, whack-a-mole.mp3, snake-snack.mp3.
