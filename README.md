# Double Take — Postcard Pairs

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/ukyo9k/spot-the-difference-dec16/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/ukyo9k/spot-the-difference-dec16/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A spot-the-difference game built for the make.fun bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

Three postcards — **Harbour at Dawn**, **Market Street** and **Forest Camp** —
were each painted twice, and seven things changed in the copy. Find them all
before the clock runs out.

![Double Take gameplay](screenshots/1-harbour.jpg)

## How to play

- **Click either picture** where the two postcards disagree. A gold ring with a
  check badge marks the find on *both* panels, and the big counter drops.
- A **wrong click** costs one of three hearts and 8 seconds. Lose all three
  hearts (or run out of time) and the postcard restarts.
- **Hints:** three for the whole trip. A hint shimmers a dashed ring around one
  unfound difference on the twin panel and costs 50 points.
- **Score:** 100 per find, plus a streak bonus for consecutive finds, plus
  time and hearts bonuses at the end of each postcard.
- **Keyboard:** arrow keys (or WASD) move the hunting ring, **Tab** swaps
  picture, **Enter/Space** marks, **H** = hint, **P** = pause. Shift = fine move.
- Sound is synthesised live with WebAudio oscillators — no audio files.

## About the art

Every scene is painted procedurally on a `<canvas>` from code in
[`game/src/paint.js`](game/src/paint.js) — no image assets at all. A seeded
generator places the waves, stars, cobbles and grass identically on both
panels, so the only differences are the seven planted ones listed in
[`game/src/scenes.js`](game/src/scenes.js) (a dark lighthouse lamp, a repainted
sail, a missing gull, a clock telling two times, an owl with its eyes shut…).
Water shimmers, flags wave, the campfire flickers and fireflies drift while
you hunt.

## Run it

Static files, no build step, no network:

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

or open `game/index.html` through any static file server. A demo state is
built in for screenshots, e.g. `?level=2&found=3&hint=1&freeze=4.2` opens
mid-hunt on the market postcard.

## Handing in

`main.ts` copies `game/` and `screenshots/` to `/output` (or
`MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with `buildDossier` from
`vendor/makefun-game.ts`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` + `game/styles.css` — page, HUD, panels
- `game/src/main.js` — game state, input, timer, markers, overlays
- `game/src/paint.js` — the three procedural postcard painters
- `game/src/scenes.js` — scene list and the seven differences per postcard
- `game/src/audio.js` — WebAudio sound kit
- `screenshots/` — real renders of the game (first is the cover)
- `main.ts`, `vendor/makefun-game.ts` — make.fun hand-in

MIT licensed — see [LICENSE](LICENSE).
