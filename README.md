# Bioskop Terakhir — Bioskop Rex, 1938

[![make.fun](https://make.fun/badge/competition/best-point-and-click-game-20261206-2000)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node 22](https://img.shields.io/badge/Node-22-green.svg)](https://nodejs.org/)

A complete, original point and click game for the [best point and click game bounty](https://make.fun/c/best-point-and-click-game-20261206-2000) on make.fun.

## The game

Nara, 17, granddaughter of the projectionist Pak Darma, has one night to screen the last film — *"Senja di Pelabuhan"* — before Bioskop Rex closes forever at midnight. The projector is broken, the film reel is locked in the storage room, the generator is dead, and the cinema cat is hungry.

- **7 scenes**: the street front, the velvet lobby, Studio 1, the projection room, the film storage, the archive, and the boiler room.
- **13-step puzzle chain** from the story, not from combining everything with everything: find Bu Sinta's glasses, return Pak Darma's watch, crack the 1938 safe, clean the bulb, splice the reel, feed Moli the cat, start the generator.
- **3 item combinations**, 3 side quests, 4 lore items, and NPCs who remember what you did — Pak Darma in 4 stages, Bu Sinta in 3, Dimas in 2, Moli in 2.
- **Walk-to-click** movement, a cursor that answers back, a midnight countdown with a time bonus, hints, pause, and LocalStorage saves.
- **Real sound effects** (generated with earshot) plus a synthesized A-minor waltz on the Web Audio API. All art is drawn in code; no image files, no network requests.

## Play it

```sh
node serve.ts   # then open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser. Click things — Nara walks over first. Click one inventory item, then another, to combine them.

## Tests

```sh
node tests/playthrough.mjs   # full 13-step chain in Node: win, score 1625
```

## Structure

`game/src/` holds one job per file, named for what it does: `config.js` (tuning + scoring), `random.js` (seeded RNG), `audio.js` (real SFX + synth waltz), `input.js` (mouse/touch + walk-to-click), `items.js` (inventory + recipes), `dialogue.js` (every spoken line), `scenes.js` (rooms + hotspots), `art.js` (all painted art, drawn in code), `world.js` (story state + puzzle logic), `render.js` (one frame), `shots.js` (screenshot staging), `main.js` (boot + HUD + state machine).

`main.ts` (Node 22, standard library only) hands the game in: it copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json` with the vendored make.fun library.
