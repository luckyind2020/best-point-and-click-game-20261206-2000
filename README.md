# best-point-and-click-game-20261206-2000

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/luckyind2020/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/luckyind2020/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

Play the bounty: [make.fun — Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Clockwork Lighthouse

[![make.fun](https://img.shields.io/badge/make.fun-bounty-ff7a1a)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node](https://img.shields.io/badge/Node-%3E%3D22-brightgreen)](https://nodejs.org/)

A point-and-click adventure for the [make.fun "Make the best point and click game" bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000). Wren, keeper of the Clockwork Lighthouse, has one night to relight the great lamp before the ship *Meridian* sails past the rocks: take the brass winding key from the workbench, take the flask of lamp oil from the cupboard, wind the clockwork, oil the lamp — and light it.

One lamplit room, painted by hand on canvas: a dusk sea through the arched window, the great lamp with its Fresnel lens, Wren and her lantern, four hotspots that glow when you hover them, a dialogue bar, and a satchel strip with your two objects. Every sound — the ratchet of the clockwork, the pour of the oil, the catch of the flame, the sea wind — is synthesized live with WebAudio. Nothing is downloaded: the game is plain static files and plays offline.

## The puzzle

1. Click the **brass winding key** on the workbench (left).
2. Click the **flask of lamp oil** in the cupboard (right).
3. Click the **clockwork winder** at the foot of the lamp — it needs the key.
4. Click the **great lamp** to pour the oil in, then click it again to light it.

Wrong orders don't fail you — Wren just tells you what is missing. Right-click (or `L`) looks at a hotspot instead of using it; `H` asks for a hint. The win screen records your best time in the browser.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network request: `game/` is plain static files, and every sound is synthesized. `?shot=start|play|puzzle|end` stages the screenshot scenes.

## Controls

| Key / mouse | Does |
| --- | --- |
| Click | Use a hotspot, or pick a satchel item |
| Right-click / `L` | Look at a hotspot |
| `Tab` | Cycle the hotspots |
| `Enter` / `Space` | Use the focused hotspot / start |
| `1` / `2` | Pick a satchel item |
| `H` | Hint |
| `R` | Restart |
| `M` | Sound on/off |
| `Esc` | Back to the title screen |

## Screenshots

`1-start.jpg` is the title screen, `2-play.jpg` the room mid-puzzle (key and oil in the satchel, lamp focused), `3-puzzle.jpg` the clockwork wound and the lamp oiled, `4-end.jpg` the lamp lit and the beam sweeping the sea — all real renders of the game, staged by `game/src/stage.js` driving the real game state to each moment.

---

<sub>Entered on [make.fun](https://make.fun/?ref=lucknut&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
