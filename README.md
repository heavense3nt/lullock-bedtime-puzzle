# Lullock — the bedtime puzzle that dims you to sleep

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![make.fun · rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![make.fun · reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A complete, original, playable bedtime puzzle for desktop Chrome. One
slow session, no score, no timer, no fail state, no fast action.

## How to play

Serve `game/` with any static HTTP server and open `index.html`:

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

Three rings turn around a crescent moon. Drag a ring — or click it and
use the arrow keys — until its bright guide dot meets the moonbeam above
the moon. The ring settles with a soft chime, a star lights up, the room
dims a little and the music quiets a little. When the third ring settles,
the room is almost dark and a slow breathing cue closes the session:
breathe in for four seconds, out for six, three breaths, then good night.

- `1` `2` `3` select a ring · `M` mute · `R` start over
- Everything is procedural: the art is drawn on canvas, the pad and the
  chimes are synthesized with WebAudio. No network, no files besides the
  ones in `game/`.

## Files

- `game/index.html` — the page shell
- `game/src/config.js` — palette, timings, dim steps, ring definitions
- `game/src/rings.js` — the rotating puzzle: turning, alignment, locking
- `game/src/render.js` — the night scene: sky, moon, rings, cat, lamp
- `game/src/audio.js` — the soft pad, the chimes, the breath of air
- `game/src/breathing.js` — the closing breathing cue
- `game/src/input.js` — mouse drag and keyboard, both slow on purpose
- `game/src/shots.js` — deterministic shots (`?shot=start|play|dimmed|breath&seed=1`)
- `game/src/main.js` — the session: play → breath → good night
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` and
  writes `dossier.json` with the vendored make.fun library

## License

MIT — see `LICENSE`.
