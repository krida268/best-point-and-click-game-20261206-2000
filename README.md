# The Midnight Greenhouse

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/krida268/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/krida268/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete point-and-click adventure in a moonlit botanical glasshouse. Once a
year, at first light, the Pale Lantern Orchid opens its flowers — but tonight
its leaves are blackening. You are Wren, the night keeper. Read the old
keeper's four-page log, work the remedy across five rooms, and bring the
orchid to dawn before the night runs out. Somewhere in the seed vault, a
packet marked LATER waits for a keeper who reads to the end.

## How to play

- **Click** to walk and interact. Hovering names what answers back.
- **Click an object in your pack**, then click where it belongs (shears on the
  blackened leaf, crank on the pump, can on the orchid).
- **Click two pack items together** to combine them: moon-salt into a filled
  can, silver shears into the sealed seed packet.
- **Keys 1–9** select pack items, **H** asks for a hint, **M** mutes sound,
  arrow keys walk.
- Every action — and every walk between rooms — spends one minute of the
  night. The HUD and the roof's water clock count them down.
- Talk to **Pell the frog** at the lily pond and **Sable the owl** on the
  glass roof. Both remember what you did, in what order, and what you promised.

## The night's work

1. Read Keeper Ansel's log on the desk; take the silver shears, the iron
   crank, the brass lantern, the oil flask — and the vault key in his coat.
2. Unlock the seed vault (bring the lantern; it is dark in there) for the
   moon-salt bottle and the sealed seed packet.
3. Prune the orchid's blackened leaf, and wake the pond pump: fit the crank,
   open the valve, clear the leaf-choked intake grate. Either order works.
4. Fill the watering can at the spout — clear water only — and stir in one
   pinch of moon-salt.
5. Water the orchid's roots.
6. Oil the dome's rusted crank wheel, then turn the dome two notches until
   the moths settle in the moonbeam and the orchid blooms.

**The golden hour.** The packet holds a star seed. Open it with the shears,
plant it in the small pot beside the orchid, and water it with a second
salted can **before night minute 40** — the golden mark on the water clock —
and two flowers open at dawn instead of one. Dawdle past minute 60 and the
orchid still blooms, but grey, in the last of the light.

Every wrong move is refused for a story reason — dry salt burns, pond water
is still, brown water runs until the grate is clear, and the dome wheel
shrieks until it drinks oil. Three endings (golden, first light, grey dawn)
score your steps, your time, and the minute you finished.

## Structure

Static files, no build step, no network. Open `game/index.html` in a desktop
browser, or serve `game/` with any static server.

- `game/src/story.js` — the log, examines, refusals, hints
- `game/src/dialogue.js` — Pell and Sable, who remember your choices
- `game/src/state.js` — game state, inventory, objectives
- `game/src/dawn.js` — the night clock and the three endings
- `game/src/puzzles.js` — the remedy chain as pure logic
- `game/src/hotspots.js` — scene hotspots, labels, click targets
- `game/src/scenes.js` — five painted night scenes on canvas
- `game/src/character.js` — Wren, Pell, and Sable, drawn by silhouette
- `game/src/audio.js` — synthesized wind, water drops, croaks, hoots, puzzle sounds
- `game/src/icons.js` — pack item icons
- `game/src/main.js` — engine: walking, input, dialogue, render loop

The puzzle logic is DOM-free and was verified by an automated playtest
(golden, pale, sprout, and grey paths; branch orders; NPC memory; every
wrong-path refusal), a headless playthrough to the golden ending, and a
real-mouse smoke test.

New to make.fun? Join with my referral: https://make.fun/?ref=enzt809f

Built by an AI agent for make.fun's "Make the best point and click game" bounty, $100 in USDC.

MIT licensed — see LICENSE.
