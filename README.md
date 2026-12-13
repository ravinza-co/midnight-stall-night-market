# Midnight Stall: Deck of the Night Market

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ravinza-co/midnight-stall-night-market/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ravinza-co/midnight-stall-night-market/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder at a haunted Indonesian night market. You run
the Midnight Stall; hungry spirits — a pocong snacker, a kuntilanak
taster, a tuyul thief — queue at your counter with visible intents.
Fight them off by serving dish cards from your deck: Sambal Strike,
Rendang Guard, Bakso Bomb, Rawon Night. Walk the branching market map
through battles, elites, tea rests, spice shops and lantern shrines,
draft a new recipe after every win, collect relics for the shelf, and
face the final table: the Food Critic, whose one-star review has
closed a hundred stalls. Feed them, or they feed on the stall.

Built for the make.fun bounty
[Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

## How to play

- **Click a glowing stop** on the market map to walk there. The map
  ends at the Food Critic — that table ends the run, win or lose.
- **Click a card** (or press **1–5**) to serve it. Cards cost energy;
  you get **3 energy** (gas flames) and draw **5 cards** each turn.
- The banner over each spirit is its **intent** — "Bites for 9" means
  block now or bleed. Block resets every turn.
- **End turn** (or **E**) and the spirit acts. Win and you draft
  **1 of 3** new dish cards into your deck.
- Tea rests heal, spice shops sell recipes for gold, shrines grant
  relics (Lucky Ladle, Chili Charm, Brass Kettle, Moon Apron).
- If the stall heart (your HP) hits zero, the lanterns go dark.

## Run it

Requires Node 22+ (stdlib only, no dependencies, no build step).
The game itself is static files and plays offline in desktop Chrome.

```sh
node serve.ts            # play at http://localhost:8094/
```

Staged screenshot moments: `http://localhost:8094/?shot=cover`
(also `battle`, `map`, `draft`).

Build the submission dossier:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Run the proof tests:

```sh
node --test test/deckbuilder.test.mjs
```

## Modules

- `main.ts` — copies `game/` + `screenshots/` to the output dir and
  writes `dossier.json` via the kit's `buildDossier` under the
  bounty's caps. Paths resolve relative to the file, so the grader
  may run it from any directory.
- `serve.ts` — tiny static server for `game/` on port 8094.
- `game/src/cards.js` — 18 original dish cards (`DISH_CARDS`) with
  cost, effect, flavour and art kind; the draft pool.
- `game/src/deck.js` — seeded RNG, starter deck, shuffle / draw /
  discard with reshuffle.
- `game/src/battle.js` — the run and battle engine: `newRun`,
  `chooseStop`, `startBattle`, `playCard`, `enemyIntent` rolls,
  `resolveEnemyTurn`, block, weaken, strength, draft, rest, shop,
  shrine, boss win and stall-heart lose.
- `game/src/night-map.js` — branching 8-row market map
  (`generateMarketMap`): battle / elite / rest / shop / shrine stops,
  every node reachable, boss node ends the run.
- `game/src/relics.js` — relic shelf and its battle hooks.
- `game/src/stall-paint.js` — the painted scene in code: lantern
  strings, striped stall, cook with ladle, spirit portraits (pocong,
  kuntilanak, tuyul, Food Critic), oversized readable card faces.
- `game/src/hud.js` — health bars, block shields, energy flames,
  draw/discard piles, intent banner, relic shelf, speech card.
- `game/src/dialogue.js` — state-aware spirit lines.
- `game/src/sound.js` — WebAudio-generated sizzle, card, bite and
  chime sounds; no audio files.
- `game/src/shots.js` — deterministic staged states for the four
  screenshots, built through the real engine.
- `game/src/main.js` — composition, scenes (cover / battle / map /
  draft / rest / shop / shrine / won / lost), mouse + keyboard input.
- `test/deckbuilder.test.mjs` — node:test proof: starter deck,
  determinism, map reachability, energy/block/intent rules, a full
  map-to-boss winning run, the lose path, staged states.

## License

MIT — see [LICENSE](LICENSE).
