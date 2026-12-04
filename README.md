[![u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/didinska21/letterforge-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/didinska21/letterforge-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# LETTERFORGE — forge words from falling letters: 2,108-word dictionary, 3 rounds, 9 forge trials, 12 gold power tiles, combo ladder to ×4, practice mode, how-to-play on screen

LETTERFORGE is a small, offline canvas word game about seeing patterns while the tray fills. Letters fall into an 8-column by 5-row forge tray. Connect neighboring tiles in any of the eight directions, with no tile used twice, and strike the anvil to turn the path into points. Open `game/index.html` through any static server; there is no install, build, network, or asset download.

## The game

- **Forge the path.** A word needs at least three letters and must be in the embedded 2,108-word dictionary (every entry is lowercase, unique, and 3–8 letters). Valid words disappear in a hammer flash; invalid words fizzle and reset the combo.
- **Read the twist.** The falling tray makes spatial spelling the challenge: every word is a path, not a rearrangement. The best line can be worth more than the first word you spot.
- **Build a chain.** Letter values are multiplied by length bonus and the combo ladder: ×1, ×1.5, ×2, ×2.5, ×3, ×3.5, up to ×4. One miss or timeout cools the chain.
- **Chase trials.** Three 5–7 letter trial words appear each round. Forge one for a +100 bonus; there are nine trials across the run.
- **Find gold.** Gold ★ tiles are the only power tiles. Their letter value counts twice. Twelve can appear in a game, four seeded into each round.
- **Survive the heat.** Meet 150 points in round 1, 220 in round 2, and 300 in round 3 before each timer ends. A quota win pays +2 points per second left. A full tray or timeout ends the run.
- **Practice.** Practice mode is endless, slower, has no timer or quota, and shows the same mechanics so you can learn the forge without pressure.

The how-to panel is part of the game itself. Press **H** or choose **HOW TO PLAY** on the title screen for the rules, the unusual path mechanic, gold tiles, trial bonuses, and controls.

## Controls

| Input | Action |
| --- | --- |
| Mouse click | Select an adjacent tile, then click **FORGE** |
| Arrow keys | Move the keyboard tile cursor |
| Space | Select the cursor tile |
| Enter | Forge the current path |
| Escape | Clear the current path |
| H | Toggle how-to-play |
| P | Pause / resume |
| M | Mute / unmute WebAudio synth |
| R | Restart the current mode |

## Layout

- `game/index.html` — fixed 1280×720 canvas page and accessible status line.
- `game/src/config.js` — field geometry, palette, scoring, rounds, trials, and tuning numbers.
- `game/src/words.js` — 2,108 lowercase words, `WORD_SET`, and prefix-pruning set.
- `game/src/random.js` — Mulberry32 seedable RNG and weighted vowel-friendly letter draw.
- `game/src/tray.js` — falling tile stacks, adjacency paths, selection, and removal model.
- `game/src/game.js` — title/play/results state machine, score, combo, timers, and best score.
- `game/src/pilot.js` — DFS autopilot with prefix pruning that plays real forge rules.
- `game/src/shots.js` — deterministic `?shot=cover|howto|play|results&seed=N` staging.
- `game/src/render.js` — all canvas art: forge, tray, HUD, trials, particles, and screens.
- `game/src/audio.js` — guarded WebAudio synth for clicks, clangs, fizzles, ticks, and fanfare.
- `game/src/input.js` — mouse, keyboard, pause, mute, restart, and screen controls.
- `game/src/main.js` — bootstrap, fixed logical canvas scaling, accessible status updates, loop, and staging hook.
- `screenshots/` — four browser renders, ordered with the cover first.
- `main.ts` — Node 22 standard-library hand-in program and dossier writer.
- `serve.ts` — tiny development server for `game/`.
- `vendor/makefun-game.ts` — unchanged make.fun dossier library.

## Screenshots

The four scenes are deterministic real renders of the game. `1-forge.jpg` is a practice-mode run (seed 11) with a full tray, a seven-letter EARLIER path selected, the combo at ×3, a STEEL trial completed for +100, and the hammer flash armed. `2-howto.jpg` opens the game's own how-to panel over a live run in progress. `3-play.jpg` is round 2 (seed 7): round 1 was honestly played to its quota, then round 2 fills completely and leaves a five-letter THIRD path selected. `4-results.jpg` uses seed 3 and plays until the first round quota is honestly met, showing the round results screen.

## Competition

Built for the [make.fun Build a Word Game People Want to Play bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## License

MIT. See [`LICENSE`](LICENSE).
