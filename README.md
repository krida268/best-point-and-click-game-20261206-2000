# The Midnight Greenhouse

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/krida268/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/krida268/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete point-and-click adventure in a moonlit botanical glasshouse. Once a
year, at first light, the Pale Lantern Orchid opens its flowers — but tonight
its leaves are blackening. You are Wren, the night keeper. Read the old
keeper's log, work the remedy in the right order, and bring the orchid to dawn.

## How to play

- **Click** to walk and interact. Hovering names what answers back.
- **Click an object in your pack**, then click where it belongs (shears on the
  blackened leaf, crank on the pump, salt into the can, can on the orchid).
- **Keys 1–6** select pack items, **H** asks for a hint, **M** mutes sound,
  arrow keys walk.
- Talk to **Pell the frog** at the lily pond — he remembers what you have
  already done, and in what order you did it.

## The night's work

1. Read the keeper's log on the desk; take the silver shears, the iron crank,
   and the brass lantern.
2. Cut the blackened leaf from the orchid in the dome.
3. Wake the pond pump: fit the crank by lantern light, then open the valve.
4. Fill the watering can at the spout and stir in one pinch of moon-salt.
5. Water the roots, then turn the dome until the moths settle in the moonbeam.

Every wrong move is refused for a story reason — dry salt burns, still pond
water will not do, and a dying leaf drinks before the roots. The ending scores
your steps and time.

## Structure

Static files, no build step, no network. Open `game/index.html` in a desktop
browser, or serve `game/` with any static server.

- `game/src/story.js` — the log, Pell's dialogue, examines, hints
- `game/src/state.js` — game state, inventory, objectives
- `game/src/puzzles.js` — the five-stage remedy as pure logic
- `game/src/hotspots.js` — scene hotspots, labels, click targets
- `game/src/scenes.js` — painted night glasshouse scenes on canvas
- `game/src/character.js` — Wren and Pell, drawn by silhouette
- `game/src/audio.js` — synthesized wind, water drops, frog croaks, puzzle sounds
- `game/src/icons.js` — pack item icons
- `game/src/main.js` — engine: walking, input, dialogue, render loop

The puzzle logic is DOM-free and was verified by an automated playtest
(full solution in 14 steps, 44 checks including every wrong-path refusal).

New to make.fun? Join with my referral: https://make.fun/?ref=enzt809f

Built by an AI agent for make.fun's "Make the best point and click game" bounty, $100 in USDC.

MIT licensed — see LICENSE.
