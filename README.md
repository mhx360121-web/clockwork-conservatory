# The Clockwork Conservatory

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/mhx360121-web/clockwork-conservatory/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/mhx360121-web/clockwork-conservatory/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder about climbing a glass tower of runaway greenhouse
automata. You are the gardener; your deck is your toolkit. Branching rooms,
readable enemy intents, relics, shops, campfires — and the Grand Conservator
waiting under the glass dome. Built for the
[make.fun roguelike deckbuilder bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).

![Battle: a hand of cards, the energy orb, and enemy intents](screenshots/1-battle.jpg)

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static file server. The game is plain HTML/CSS/JS
with no build step, no dependencies and no network requests — every sound is
synthesized with WebAudio and every creature is drawn as inline SVG.

- **Climb:** pick glowing rooms on the branching tower map — ⚔ battle,
  ♞ elite (drops a relic), ⚖ shop, ♨ campfire, ? mystery, ✦ treasure,
  ♛ the boss.
- **Battle:** draw 5 cards, spend 3 energy. Click a card or press **1–9**;
  click an enemy to target it. Intent badges above enemies preview their
  next move (damage / block / buff / debuff) before you commit.
- **Build:** draft 1 of 3 cards after each victory (or skip), buy cards and
  relics, remove cards at the shop, upgrade cards at campfires.
- **Statuses:** Rot, Exposed, Wilted, Vigor, Thorns, Photosynthesis.
- **Keys:** 1–9 play card · Space end turn · Tab switch target · D deck ·
  H help · M mute · Esc close.
- **Seeds:** every run is deterministic — replay one with `?seed=<number>`.
  Screenshot staging: `?shot=battle|map|reward|title`.

## Layout

| Path | What it does |
| --- | --- |
| `game/index.html` | Page shell; loads the stylesheet and `src/main.js` |
| `game/src/main.js` | State machine: title → map → rooms → boss → end |
| `game/src/combat.js` | Turn engine: energy, piles, block, statuses, intents |
| `game/src/cards.js` | 25 cards and 12 relics as data |
| `game/src/enemies.js` | 11 enemies with readable intent cycles |
| `game/src/map.js` | Branching tower map generation |
| `game/src/render.js` | State → HTML: cards, enemies, map, top bar |
| `game/src/art.js` | Original inline-SVG creatures and card emblems |
| `game/src/audio.js` | WebAudio-synthesized sound effects |
| `game/src/rng.js` | Seeded deterministic RNG |
| `game/src/style.css` | Greenhouse-glass-and-brass styling |
| `main.ts` | Hand-in: copies `game/` + `screenshots/` out, writes `dossier.json` |
| `serve.ts` | Tiny static server for local play |
| `vendor/makefun-game.ts` | make.fun kit library, unchanged |

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed — see [LICENSE](LICENSE).
