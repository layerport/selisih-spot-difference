# Selisih — Cari Perbedaan

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/layerport/selisih-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/layerport/selisih-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

**Selisih** is an original spot-the-difference game, built for the
[make.fun bounty "Make the best spot the difference game"](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).
Two near-identical pictures side by side — find every difference before the
clock runs out.

## Play it

No build step, no network, no downloads. Serve `game/` with any static
server, or run the included one:

```sh
node serve.ts
# open http://localhost:8080
```

## The game

Three hand-drawn scenes (every picture is drawn by the game's own canvas
code — no image files, no copied art), with rising difficulty:

| Level | Scene | Differences | Time |
|------:|-------|------------:|-----:|
| 1 | Pasar Pagi — a morning market stall | 7 | 2:30 |
| 2 | Taman Bunga — a flower garden with a pond | 8 | 2:15 |
| 3 | Perpustakaan — a quiet library | 9 | 2:00 |

- **Click a difference** in either picture to mark it with a green circle
  and check mark (+100 points, combo bonus for streaks).
- **Wrong clicks** cost 25 points and 3 seconds, and break your combo.
- **Hint button** (or `H`) spotlights one unfound difference for a few
  seconds (−50 points, 3 per level).
- **Timer** with a time bar that turns red under 15 seconds; clearing a
  level earns +5 points per second left, and up to 3 stars.
- **Keyboard play:** arrow keys move the crosshair, `Enter`/`Space` clicks,
  `Tab` switches pictures, `H` hint, `M` mute, `R` restart level.
- **Sounds** are all synthesised with WebAudio — no audio files.
- Best score is kept in `localStorage`.

## Structure

```
game/
  index.html      page shell, HUD, overlay card
  style.css       layout, HUD, overlay styling
  game.js         level flow, render loop, mouse + keyboard input
  scenes.js       the three scenes: art + difference definitions
  differences.js  found state and hit-testing
  markers.js      found markers, hint ring, wrong-click X, crosshair
  timer.js        countdown, time bar, formatting
  audio.js        WebAudio synth sounds (no audio files)
  hints.js        hint budget and spotlight timing
  score.js        points, combo, penalties, stars
  ui.js           HUD updates and overlay screens
main.ts           hand-in program: copies game/ + screenshots/ to /output
                  and writes /output/dossier.json (Node 22, stdlib only)
vendor/
  makefun-game.ts the kit's dossier library, unchanged
screenshots/     renders of the game in a real browser
```

## Entry

`main.ts` is the entrypoint: `MAKEFUN_OUTPUT_DIR=out node main.ts` copies
`game/` and `screenshots/` into the output directory and writes
`dossier.json` with `buildDossier`. It never removes the output directory
itself (the grader mounts it), only its contents, and resolves every path
from its own file location.

## License

MIT — see [LICENSE](LICENSE).
