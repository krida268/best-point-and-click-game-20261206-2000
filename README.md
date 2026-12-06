[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/krida268/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/krida268/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

# The Last Light of Gullrock

A storm-night point and click tale. The Gullrock light is out, the supply ship
Kestrel is feeling for the channel, and Miso the lighthouse cat is sitting on
the only brass key. Play Mara the keeper: trade a herring for a key, climb to
the lamp room, pour the oil, and turn the wick wheel before the reef does the
deciding.

The puzzle chain is told by the story, not by trying everything on everything:
the radio counts the cables, Miso remembers how you spoke to him, and every
hotspot's hover verb promises exactly what a click will do.

## Play offline

Serve the `game/` folder with any static file server and open it in desktop
Chrome — no network, no build step, no libraries:

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080
```

## Controls

- **Mouse:** click a glowing hotspot — Mara walks there and uses it. Hover
  shows the verb ("Take the fish", "Give fish to Miso", "Unlock the
  lamp-room door"). Click an inventory item, then a hotspot, to combine them;
  click the item again to cancel. Click during typewriter dialogue to finish
  the line.
- **Keyboard:** arrows / WASD walk, **E** or Enter uses the nearest hotspot,
  **1–3** pick an inventory item, **H** help, **M** mute, **Esc** closes
  help and clears the selected item.

## Layout

- `game/index.html` — page, canvas and status line
- `game/src/config.js` — stage size, palette, item and hotspot tables
- `game/src/story.js` — pure story state: puzzle chain, dialogue, NPC memory
- `game/src/scene.js` — painted yard and lamp-room scenes, Mara and Miso
- `game/src/render.js` — frame: glints, hover pill, dialogue, inventory, overlays
- `game/src/input.js` — mouse and keyboard intents
- `game/src/audio.js` — small WebAudio synth (click, meow, lamp hum, surf)
- `game/src/shots.js` — deterministic screenshot staging via the story API
- `game/src/main.js` — boot, loop, walk-to movement, interaction glue
- `main.ts` + `vendor/makefun-game.ts` — make.fun hand-in (copies `game/` and
  `screenshots/` to the output directory and writes `dossier.json`)
- `screenshots/` — four real renders of the game (cover first)

Hand in locally with `MAKEFUN_OUTPUT_DIR=out node main.ts`.

Built with [make.fun](https://make.fun/r/enzt809f) — referral code `enzt809f`.
